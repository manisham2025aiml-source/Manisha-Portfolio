import { create } from 'zustand';
import { detectQualityPreset } from '../theme';
import { playSound, setGlobalMute, setWindRush, syncAmbience } from '../utils/soundEngine';
import { STEP4_ATTRACTIONS } from '../game/step4Attractions';

const initialDetectedQuality = detectQualityPreset();
const initialReducedMotion =
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export const useGameStore = create((set, get) => ({
  // 'loading' | 'start' | 'playing' | 'paused' | 'panel' | 'map' | 'victory'
  // | 'horror_warning' | 'haunted_gallery'
  // | 'train_ride' | 'coaster_ride' | 'droptower_ride' | 'bumper_ride' | 'gokart_ride' | 'classic'
  screen: 'loading',
  zone: 'park', // 'park' | 'haunted'
  detectedQuality: initialDetectedQuality,
  quality: initialDetectedQuality,
  soundEnabled: false,
  reduceMotion: initialReducedMotion,

  // Step 8 Haunted House State
  reduceScares: false,
  flashlightOn: true,
  collectedCards: [],
  activeProjectCard: null,
  hauntedRoomName: 'Entrance Hall',
  hauntedNearbyAction: null,
  hauntedLeverPulled: false,
  hauntedDoorSlammed: false,

  // Step 9 Ghost AI & Escape Tools State
  stamina: 100,
  isHiding: false,
  hidingSpot: null, // { id, label, pos, exitPos }
  closedDoors: {}, // { doorId: true/false }
  webStunCooldownUntil: 0,
  flashBurstUntil: 0,
  flashCooldownUntil: 0,
  ghostDebug: false,
  ghostWhisper: null, // { ghostName, text, ts }
  ghostStatesSummary: [], // [{ id, name, state, dist }]
  lastScareEvent: null, // { ghostId, ghostName, ts } (hook for Step 10 cutscenes)
  playerNoiseEvent: null, // { pos, strength, ts }
  trapSlowUntil: 0,

  // Step 10 Trap -> Scare -> Escape State Machine & Fear System
  playerTrapState: 'FREE', // 'FREE' | 'TRAPPED' | 'STRUGGLE' | 'ESCAPED' | 'CAUGHT' | 'RESPAWN'
  trappedType: null,
  trappedAnchorPos: null,
  struggleProgress: 0,
  speedBoostUntil: 0,
  fear: 0,
  scaredRooms: {},
  scareCutscene: null, // { ghostId, ghostName, ts }
  scareFlashActive: false,
  safeCheckpointPos: [0, 1.6, 20],
  checkpointNotice: null,
  ghostResetSignal: 0,

  // Character & Click-to-Web telemetry
  playerPos: [0, 1.6, 54],
  playerAnim: 'idle',
  lastCheckpoint: [0, 1.6, 54],
  webCommand: null,
  hoverTarget: null,

  // Game UI & Explorer Progression
  badges: [],
  recentBadge: null,
  nearbyAttraction: null,
  activePanelAttraction: null,
  selectedSkillCategory: null,
  trainStop: 0,
  teleportTarget: null,
  fastTravelingName: null,
  victoryShown: false,

  // Achievements Wall Tracker ('coaster' | 'droptower' | 'bumper' | 'gokart')
  unlockedAchievements: [],

  // Step 6 Roller Coaster State
  coasterPhase: 'idle',
  coasterCountdown: 3,
  coasterProgress: 0,
  coasterSpeed: 0,
  coasterCamera: 'first',
  coasterRingsCollected: 0,
  coasterTotalRings: 16,
  coasterAchievementUnlocked: false,
  coasterRunId: 0,

  // Step 7A Drop Tower + Quiz State
  dropPhase: 'idle', // 'idle' | 'quiz' | 'dropping' | 'finished'
  dropRunId: 0,

  // Step 7B Bumper Arena State
  bumperPhase: 'idle', // 'idle' | 'playing' | 'finished'
  bumperChips: 0,
  bumperTotalChips: 8,
  bumperTimeLeft: 60,
  bumperRunId: 0,

  // Step 7C Go-Kart Race State
  gokartPhase: 'idle', // 'idle' | 'countdown' | 'racing' | 'finished'
  gokartCountdown: 3,
  gokartCheckpoint: 0,
  gokartPlace: 1,
  gokartRunId: 0,

  finishLoading: () => set({ screen: 'start' }),
  startPlaying: () => set({ screen: 'playing' }),
  backToStart: () => {
    setWindRush(false, 0, false);
    set({
      screen: 'start',
      hoverTarget: null,
      activePanelAttraction: null,
      coasterPhase: 'idle',
      dropPhase: 'idle',
      bumperPhase: 'idle',
      gokartPhase: 'idle',
    });
  },
  openClassicMode: () => {
    setWindRush(false, 0, false);
    set({
      screen: 'classic',
      hoverTarget: null,
      activePanelAttraction: null,
      coasterPhase: 'idle',
      dropPhase: 'idle',
      bumperPhase: 'idle',
      gokartPhase: 'idle',
    });
  },
  setQuality: (quality) => set({ quality }),
  toggleReduceMotion: () => set((s) => ({ reduceMotion: !s.reduceMotion })),

  enableSound: () => {
    setGlobalMute(false);
    const { zone, reduceScares } = get();
    syncAmbience(true, zone, reduceScares);
    set({ soundEnabled: true });
  },

  toggleSound: () => {
    const next = !get().soundEnabled;
    const { zone, reduceScares } = get();
    setGlobalMute(!next);
    syncAmbience(next, zone, reduceScares);
    if (!next) setWindRush(false, 0, false);
    set({ soundEnabled: next });
  },

  setPlayerState: (playerPos, playerAnim) => set({ playerPos, playerAnim }),
  setLastCheckpoint: (lastCheckpoint) => set({ lastCheckpoint }),

  triggerWebTo: (cmd) =>
    set({
      webCommand: {
        ...cmd,
        id: performance.now(),
      },
    }),
  clearWebCommand: () => set({ webCommand: null }),
  setHoverTarget: (hoverTarget) => set({ hoverTarget }),
  setNearbyAttraction: (nearbyAttraction) => set({ nearbyAttraction }),
  setSelectedSkillCategory: (selectedSkillCategory) => set({ selectedSkillCategory }),

  markBadgeVisited: (id) => {
    const state = get();
    const attr = STEP4_ATTRACTIONS.find((a) => a.id === id);
    if (!attr || !attr.countsForBadge) return;
    if (state.badges.includes(id)) return;

    const nextBadges = [...state.badges, id];
    playSound('checkpoint', state.soundEnabled);
    set({
      badges: nextBadges,
      recentBadge: { id: attr.id, name: attr.name, count: nextBadges.length, ts: Date.now() },
    });

    if (nextBadges.length >= 12 && !state.victoryShown && state.screen === 'playing') {
      setTimeout(() => {
        const cur = get();
        if (!cur.victoryShown && cur.screen === 'playing') {
          set({ screen: 'victory', victoryShown: true });
        }
      }, 950);
    }
  },

  unlockAchievement: (id) => {
    const s = get();
    const list = s.unlockedAchievements.includes(id)
      ? s.unlockedAchievements
      : [...s.unlockedAchievements, id];
    set({ unlockedAchievements: list });
    get().markBadgeVisited(id);
  },

  clearRecentBadge: () => set({ recentBadge: null }),

  openInfoPanel: (idOrAttr, skillCategory = null) => {
    if (idOrAttr === 'achievements_wall' || idOrAttr?.id === 'achievements_wall') {
      playSound('panelOpen', get().soundEnabled);
      set({
        screen: 'panel',
        activePanelAttraction: { id: 'achievements_wall', order: '★', name: 'Achievements Wall' },
        hoverTarget: null,
      });
      return;
    }

    const attr =
      typeof idOrAttr === 'string'
        ? STEP4_ATTRACTIONS.find((a) => a.id === idOrAttr)
        : idOrAttr;
    if (!attr) return;

    if (attr.id === 'coaster') {
      get().boardCoaster();
      return;
    }
    if (attr.id === 'droptower') {
      get().startDropTower();
      return;
    }
    if (attr.id === 'bumper') {
      get().startBumperArena();
      return;
    }
    if (attr.id === 'gokart') {
      get().startGoKartRace();
      return;
    }
    if (attr.id === 'haunted') {
      get().enterHauntedWarning();
      return;
    }

    get().markBadgeVisited(attr.id);
    playSound('panelOpen', get().soundEnabled);
    set({
      screen: 'panel',
      activePanelAttraction: attr,
      selectedSkillCategory: skillCategory,
      hoverTarget: null,
    });
  },

  closeInfoPanel: () => {
    const state = get();
    if (state.activeProjectCard) {
      set({
        screen: 'playing',
        activeProjectCard: null,
      });
      return;
    }
    if (state.badges.length >= 12 && !state.victoryShown) {
      set({
        screen: 'victory',
        activePanelAttraction: null,
        selectedSkillCategory: null,
        victoryShown: true,
      });
    } else {
      set({
        screen: 'playing',
        activePanelAttraction: null,
        selectedSkillCategory: null,
      });
    }
  },

  // Step 5 Express Train
  startTrainRide: () => {
    get().markBadgeVisited('train');
    playSound('checkpoint', get().soundEnabled);
    set({
      screen: 'train_ride',
      activePanelAttraction: null,
      trainStop: 0,
      hoverTarget: null,
    });
  },
  setTrainStop: (trainStop) => {
    playSound('panelOpen', get().soundEnabled);
    set({ trainStop });
  },
  exitTrainRide: () => set({ screen: 'playing' }),

  // Step 6 Roller Coaster
  boardCoaster: () => {
    const nextRun = get().coasterRunId + 1;
    playSound('panelOpen', get().soundEnabled);
    set({
      screen: 'coaster_ride',
      activePanelAttraction: null,
      hoverTarget: null,
      coasterPhase: 'countdown',
      coasterCountdown: 3,
      coasterProgress: 0,
      coasterSpeed: 0,
      coasterCamera: 'first',
      coasterRingsCollected: 0,
      coasterRunId: nextRun,
    });
  },
  setCoasterPhase: (coasterPhase) => set({ coasterPhase }),
  setCoasterCountdown: (coasterCountdown) => set({ coasterCountdown }),
  setCoasterTelemetry: (coasterProgress, coasterSpeed) => set({ coasterProgress, coasterSpeed }),
  incrementCoasterRing: () => {
    playSound('ringCollect', get().soundEnabled);
    set((s) => ({ coasterRingsCollected: s.coasterRingsCollected + 1 }));
  },
  toggleCoasterCamera: () =>
    set((s) => ({
      coasterCamera: s.coasterCamera === 'first' ? 'chase' : 'first',
    })),
  completeCoasterRide: () => {
    setWindRush(false, 0, false);
    const s = get();
    playSound('victoryFanfare', s.soundEnabled);
    playSound('crowdCheer', s.soundEnabled);
    set({
      coasterPhase: 'finished',
      coasterProgress: 1,
      coasterSpeed: 0,
      coasterAchievementUnlocked: true,
    });
    get().unlockAchievement('coaster');
  },
  skipCoasterRide: () => get().completeCoasterRide(),
  exitCoasterRide: () => {
    setWindRush(false, 0, false);
    const state = get();
    set({
      screen: state.badges.length >= 12 && !state.victoryShown ? 'victory' : 'playing',
      victoryShown: state.badges.length >= 12 ? true : state.victoryShown,
      coasterPhase: 'idle',
      coasterProgress: 0,
      coasterSpeed: 0,
    });
  },

  // Step 7A Drop Tower + Quiz Booth
  startDropTower: () => {
    playSound('panelOpen', get().soundEnabled);
    set((s) => ({
      screen: 'droptower_ride',
      activePanelAttraction: null,
      hoverTarget: null,
      dropPhase: 'quiz',
      dropRunId: s.dropRunId + 1,
    }));
  },
  beginDropFall: () => {
    playSound('crowdCheer', get().soundEnabled);
    set({ dropPhase: 'dropping' });
  },
  finishDropTower: () => {
    setWindRush(false, 0, false);
    const s = get();
    playSound('victoryFanfare', s.soundEnabled);
    set({ dropPhase: 'finished' });
    get().unlockAchievement('droptower');
  },
  skipDropTower: () => get().finishDropTower(),
  exitDropTower: () => {
    setWindRush(false, 0, false);
    const state = get();
    set({
      screen: state.badges.length >= 12 && !state.victoryShown ? 'victory' : 'playing',
      victoryShown: state.badges.length >= 12 ? true : state.victoryShown,
      dropPhase: 'idle',
    });
  },

  // Step 7B Bumper Arena
  startBumperArena: () => {
    playSound('panelOpen', get().soundEnabled);
    set((s) => ({
      screen: 'bumper_ride',
      activePanelAttraction: null,
      hoverTarget: null,
      bumperPhase: 'playing',
      bumperChips: 0,
      bumperTimeLeft: 60,
      bumperRunId: s.bumperRunId + 1,
    }));
  },
  collectBumperChip: () => {
    const nextCount = get().bumperChips + 1;
    playSound('ringCollect', get().soundEnabled);
    set({ bumperChips: nextCount });
    if (nextCount >= get().bumperTotalChips) {
      get().finishBumperArena();
    }
  },
  setBumperTimeLeft: (bumperTimeLeft) => set({ bumperTimeLeft }),
  finishBumperArena: () => {
    const s = get();
    playSound('victoryFanfare', s.soundEnabled);
    playSound('crowdCheer', s.soundEnabled);
    set({ bumperPhase: 'finished' });
    get().unlockAchievement('bumper');
  },
  skipBumperArena: () => get().finishBumperArena(),
  exitBumperArena: () => {
    const state = get();
    set({
      screen: state.badges.length >= 12 && !state.victoryShown ? 'victory' : 'playing',
      victoryShown: state.badges.length >= 12 ? true : state.victoryShown,
      bumperPhase: 'idle',
    });
  },

  // Step 7C Go-Kart Race
  startGoKartRace: () => {
    playSound('panelOpen', get().soundEnabled);
    set((s) => ({
      screen: 'gokart_ride',
      activePanelAttraction: null,
      hoverTarget: null,
      gokartPhase: 'countdown',
      gokartCountdown: 3,
      gokartCheckpoint: 0,
      gokartPlace: 4,
      gokartRunId: s.gokartRunId + 1,
    }));
  },
  setGoKartPhase: (gokartPhase) => set({ gokartPhase }),
  setGoKartCountdown: (gokartCountdown) => set({ gokartCountdown }),
  setGoKartTelemetry: (gokartCheckpoint, gokartPlace) => set({ gokartCheckpoint, gokartPlace }),
  finishGoKartRace: () => {
    const s = get();
    playSound('victoryFanfare', s.soundEnabled);
    playSound('crowdCheer', s.soundEnabled);
    set({ gokartPhase: 'finished' });
    get().unlockAchievement('gokart');
  },
  skipGoKartRace: () => get().finishGoKartRace(),
  exitGoKartRace: () => {
    const state = get();
    set({
      screen: state.badges.length >= 12 && !state.victoryShown ? 'victory' : 'playing',
      victoryShown: state.badges.length >= 12 ? true : state.victoryShown,
      gokartPhase: 'idle',
    });
  },

  toggleMap: () => {
    const s = get().screen;
    if (['coaster_ride', 'droptower_ride', 'bumper_ride', 'gokart_ride'].includes(s)) return;
    if (s === 'playing' || s === 'paused' || s === 'panel') {
      set({ screen: 'map', hoverTarget: null });
    } else if (s === 'map') {
      set({ screen: 'playing' });
    }
  },

  togglePause: () => {
    const s = get().screen;
    if (s === 'playing') {
      set({ screen: 'paused', hoverTarget: null });
    } else if (s === 'paused') {
      set({ screen: 'playing' });
    } else if (s === 'panel') {
      get().closeInfoPanel();
    } else if (s === 'train_ride') {
      get().exitTrainRide();
    } else if (s === 'coaster_ride' && get().coasterPhase === 'finished') {
      get().exitCoasterRide();
    } else if (s === 'droptower_ride' && get().dropPhase === 'finished') {
      get().exitDropTower();
    } else if (s === 'bumper_ride' && get().bumperPhase === 'finished') {
      get().exitBumperArena();
    } else if (s === 'gokart_ride' && get().gokartPhase === 'finished') {
      get().exitGoKartRace();
    } else if (s === 'horror_warning') {
      set({ screen: 'playing' });
    } else if (s === 'haunted_gallery') {
      get().closeHauntedGallery();
    } else if (s === 'map' || s === 'victory') {
      set({ screen: 'playing' });
    }
  },

  // Step 8 Haunted House Actions
  enterHauntedWarning: () => {
    const { screen, soundEnabled } = get();
    if (screen === 'horror_warning') return;
    playSound('panelOpen', soundEnabled);
    set({
      screen: 'horror_warning',
      activePanelAttraction: null,
      hoverTarget: null,
    });
  },
  enterHauntedInterior: (reduceFlag) => {
    const nextReduce = typeof reduceFlag === 'boolean' ? reduceFlag : get().reduceScares;
    const { soundEnabled } = get();
    if (soundEnabled && !nextReduce) {
      playSound('horrorStinger', soundEnabled);
    } else {
      playSound('panelOpen', soundEnabled);
    }
    syncAmbience(soundEnabled, 'haunted', nextReduce);
    set({
      zone: 'haunted',
      screen: 'playing',
      reduceScares: nextReduce,
      flashlightOn: true,
      hauntedRoomName: 'Entrance Hall',
      hauntedNearbyAction: null,
      nearbyAttraction: null,
      activePanelAttraction: null,
      activeProjectCard: null,
      hoverTarget: null,
      stamina: 100,
      isHiding: false,
      hidingSpot: null,
      closedDoors: {},
      ghostWhisper: null,
      lastScareEvent: null,
      playerTrapState: 'FREE',
      trappedType: null,
      trappedAnchorPos: null,
      struggleProgress: 0,
      speedBoostUntil: 0,
      fear: 0,
      scaredRooms: {},
      scareCutscene: null,
      scareFlashActive: false,
      safeCheckpointPos: [0, 1.6, 20],
      checkpointNotice: null,
      playerPos: [0, 1.6, 20],
      teleportTarget: { pos: [0, 1.6, 20], ts: Date.now() },
      lastCheckpoint: [0, 1.6, 20],
    });
  },
  skipHorrorToGallery: () => {
    get().markBadgeVisited('haunted');
    playSound('panelOpen', get().soundEnabled);
    set({
      zone: 'park',
      screen: 'haunted_gallery',
      activePanelAttraction: null,
      activeProjectCard: null,
      hoverTarget: null,
    });
  },
  closeHauntedGallery: () => {
    const state = get();
    if (state.badges.length >= 12 && !state.victoryShown) {
      set({ screen: 'victory', victoryShown: true });
    } else {
      set({ screen: 'playing' });
    }
  },
  leaveHauntedHouse: (completedExit = false) => {
    const state = get();
    if (completedExit) {
      state.markBadgeVisited('haunted');
      playSound('victoryFanfare', state.soundEnabled);
    } else {
      playSound('panelOpen', state.soundEnabled);
    }
    syncAmbience(state.soundEnabled, 'park', false);
    const updated = get();
    const shouldWin = completedExit && updated.badges.length >= 12 && !updated.victoryShown;
    set({
      zone: 'park',
      screen: shouldWin ? 'victory' : 'playing',
      victoryShown: shouldWin ? true : updated.victoryShown,
      activeProjectCard: null,
      hauntedNearbyAction: null,
      nearbyAttraction: null,
      hoverTarget: null,
      isHiding: false,
      hidingSpot: null,
      ghostWhisper: null,
      playerTrapState: 'FREE',
      trappedType: null,
      trappedAnchorPos: null,
      struggleProgress: 0,
      fear: 0,
      scareCutscene: null,
      scareFlashActive: false,
      playerPos: [0, 1.8, -51],
      teleportTarget: { pos: [0, 1.8, -51], ts: Date.now() },
      lastCheckpoint: [0, 1.8, -51],
    });
  },
  toggleReduceScares: () =>
    set((s) => {
      const next = !s.reduceScares;
      syncAmbience(s.soundEnabled, s.zone, next);
      return { reduceScares: next };
    }),
  toggleFlashlight: () =>
    set((s) => {
      playSound('panelOpen', s.soundEnabled);
      return { flashlightOn: !s.flashlightOn };
    }),
  setHauntedRoomName: (hauntedRoomName) => set({ hauntedRoomName }),
  setHauntedNearbyAction: (hauntedNearbyAction) => set({ hauntedNearbyAction }),
  pullHauntedLever: () => {
    const { soundEnabled, hauntedLeverPulled } = get();
    if (hauntedLeverPulled) return;
    playSound('checkpoint', soundEnabled);
    set({ hauntedLeverPulled: true });
  },
  triggerHauntedDoorSlam: () => {
    const s = get();
    if (s.hauntedDoorSlammed) return;
    if (!s.reduceScares) playSound('horrorStinger', s.soundEnabled);
    set({ hauntedDoorSlammed: true });
  },
  collectProjectCard: (projectId) => {
    const s = get();
    const exists = s.collectedCards.includes(projectId);
    const nextCards = exists ? s.collectedCards : [...s.collectedCards, projectId];
    playSound('spookyChime', s.soundEnabled);
    if (!exists && nextCards.length >= 6) {
      setTimeout(() => playSound('checkpoint', get().soundEnabled), 320);
    }
    set({
      collectedCards: nextCards,
      activeProjectCard: projectId,
      screen: 'panel',
      hoverTarget: null,
    });
  },
  openProjectCardModal: (projectId) => {
    playSound('panelOpen', get().soundEnabled);
    set({
      activeProjectCard: projectId,
      screen: 'panel',
      hoverTarget: null,
    });
  },
  closeProjectCardPanel: () => set({ activeProjectCard: null, screen: 'playing' }),

  // Step 9 Haunted Escape & Ghost AI Actions
  setStamina: (stamina) => set({ stamina }),
  toggleGhostDebug: () => set((s) => ({ ghostDebug: !s.ghostDebug })),
  setGhostStatesSummary: (ghostStatesSummary) => set({ ghostStatesSummary }),
  setGhostWhisper: (ghostWhisper) => set({ ghostWhisper }),
  triggerPlayerNoise: (pos, strength = 1) =>
    set({ playerNoiseEvent: { pos, strength, ts: performance.now() } }),
  triggerTrapSlow: () => {
    const s = get();
    playSound('horrorStinger', s.soundEnabled, s.reduceScares);
    set({ trapSlowUntil: performance.now() + 1600 });
  },
  toggleInteriorDoor: (doorId, doorPos) => {
    const s = get();
    const nextClosed = !s.closedDoors[doorId];
    playSound(nextClosed ? 'doorSlam' : 'doorCreak', s.soundEnabled);
    set({
      closedDoors: { ...s.closedDoors, [doorId]: nextClosed },
      playerNoiseEvent: nextClosed && doorPos ? { pos: doorPos, strength: 1.5, ts: performance.now() } : s.playerNoiseEvent,
    });
  },
  enterHidingSpot: (spot) => {
    const s = get();
    playSound('doorCreak', s.soundEnabled);
    set({
      isHiding: true,
      hidingSpot: spot,
      playerPos: spot.pos,
      teleportTarget: { pos: spot.pos, ts: Date.now() },
    });
  },
  exitHidingSpot: () => {
    const s = get();
    if (!s.isHiding) return;
    const exitPos = s.hidingSpot?.exitPos || [s.playerPos[0], s.playerPos[1], s.playerPos[2]];
    playSound('doorCreak', s.soundEnabled);
    set({
      isHiding: false,
      hidingSpot: null,
      playerPos: exitPos,
      teleportTarget: { pos: exitPos, ts: Date.now() },
    });
  },
  triggerFlashBurst: () => {
    const s = get();
    const now = performance.now();
    if (now < s.flashCooldownUntil || s.zone !== 'haunted') return false;
    playSound('webShoot', s.soundEnabled);
    set({
      flashlightOn: true,
      flashBurstUntil: now + 950,
      flashCooldownUntil: now + 8000,
    });
    return true;
  },
  canUseWebStun: () => performance.now() >= get().webStunCooldownUntil,
  recordWebStunShot: () => {
    const s = get();
    const now = performance.now();
    playSound('webStun', s.soundEnabled);
    set({ webStunCooldownUntil: now + 6000 });
  },
  triggerGhostScare: (ghostId, ghostName) => {
    const s = get();
    if (s.playerTrapState === 'CAUGHT' || s.playerTrapState === 'RESPAWN') return;
    const room = s.hauntedRoomName || 'Haunted Manor';

    // Limit to one jump scare per room OR disabled completely in Reduce Scares!
    if (s.scaredRooms[room] || s.reduceScares) {
      if (!s.reduceScares) {
        playSound('horrorStinger', s.soundEnabled, s.reduceScares);
      } else {
        playSound('spookyChime', s.soundEnabled);
      }
      set({
        lastScareEvent: { ghostId, ghostName, ts: performance.now(), limited: true },
        playerTrapState: 'FREE',
        trappedType: null,
        trappedAnchorPos: null,
        struggleProgress: 0,
        isHiding: false,
        hidingSpot: null,
        ghostResetSignal: Date.now(),
      });
      return;
    }

    playSound('ghostScream', s.soundEnabled, s.reduceScares);
    const now = performance.now();
    set({
      playerTrapState: 'CAUGHT',
      trappedType: null,
      trappedAnchorPos: null,
      struggleProgress: 0,
      isHiding: false,
      hidingSpot: null,
      scaredRooms: { ...s.scaredRooms, [room]: true },
      scareCutscene: { ghostId, ghostName, ts: now },
      scareFlashActive: !s.reduceScares,
      lastScareEvent: { ghostId, ghostName, ts: now },
    });

    // Clear screen flash after 280ms
    setTimeout(() => {
      if (get().scareFlashActive) set({ scareFlashActive: false });
    }, 280);

    // After short 1.65s SCARE cutscene -> RESPAWN at last safe point, keep cards, reset ghosts to PATROL
    setTimeout(() => {
      const cur = get();
      if (cur.zone !== 'haunted' || cur.playerTrapState !== 'CAUGHT') return;
      const safe = cur.safeCheckpointPos || [0, 1.6, 20];
      set({
        playerTrapState: 'RESPAWN',
        scareCutscene: null,
        scareFlashActive: false,
        fear: 20,
        playerPos: safe,
        teleportTarget: { pos: safe, ts: Date.now() },
        ghostResetSignal: Date.now(),
      });
      setTimeout(() => {
        if (get().playerTrapState === 'RESPAWN') {
          set({ playerTrapState: 'FREE' });
        }
      }, 450);
    }, 1650);
  },

  // Step 10 Trap -> Struggle -> Escaped & Fear Actions
  setFear: (fear) => set({ fear }),
  setCheckpointNotice: (checkpointNotice) => set({ checkpointNotice }),
  resetFearCheckpoint: (roomName, safePos) => {
    const s = get();
    playSound('spookyChime', s.soundEnabled);
    set({
      fear: 0,
      safeCheckpointPos: safePos,
      lastCheckpoint: safePos,
      checkpointNotice: { room: roomName, ts: Date.now() },
    });
  },
  enterTrapHold: (kind, anchorPos, trapPos) => {
    const s = get();
    if (s.playerTrapState !== 'FREE' || s.isHiding) return;
    playSound('trapSnap', s.soundEnabled, s.reduceScares);
    set({
      playerTrapState: 'STRUGGLE',
      trappedType: kind,
      trappedAnchorPos: anchorPos,
      struggleProgress: 0,
      fear: Math.min(100, s.fear + 22),
      playerNoiseEvent: { pos: trapPos, strength: 2.4, ts: performance.now() },
    });
  },
  mashStruggle: (amount = 15, isWebRip = false) => {
    const s = get();
    if (s.playerTrapState !== 'STRUGGLE') return;
    const next = Math.min(100, s.struggleProgress + amount);
    if (isWebRip) {
      playSound('webStun', s.soundEnabled);
    } else {
      playSound('doorCreak', s.soundEnabled);
    }
    const now = performance.now();
    // Struggling creates noise that attracts ghosts (risk/reward)
    if (next < 100) {
      set({
        struggleProgress: next,
        playerNoiseEvent: { pos: s.playerPos, strength: 2.0, ts: now },
      });
      return;
    }
    // ESCAPED -> 3 seconds of speed boost + ghost switches to SEARCH
    playSound('ringCollect', s.soundEnabled);
    set({
      playerTrapState: 'ESCAPED',
      trappedType: null,
      trappedAnchorPos: null,
      struggleProgress: 100,
      speedBoostUntil: now + 3000,
      lastEscapeTs: now,
    });
    setTimeout(() => {
      const cur = get();
      if (cur.playerTrapState === 'ESCAPED' && performance.now() >= cur.speedBoostUntil) {
        set({ playerTrapState: 'FREE', struggleProgress: 0 });
      }
    }, 3100);
  },

  fastTravel: (id) => {
    const attr = STEP4_ATTRACTIONS.find((a) => a.id === id);
    if (!attr) return;

    const { zone, soundEnabled } = get();
    if (zone === 'haunted') {
      syncAmbience(soundEnabled, 'park', false);
    }
    playSound('checkpoint', soundEnabled);
    set({
      zone: 'park',
      screen: 'playing',
      activePanelAttraction: null,
      activeProjectCard: null,
      hauntedNearbyAction: null,
      selectedSkillCategory: null,
      nearbyAttraction: attr,
      hoverTarget: null,
      fastTravelingName: attr.name,
      teleportTarget: {
        pos: attr.spawnPos,
        ts: Date.now(),
      },
      lastCheckpoint: attr.spawnPos,
    });

    get().markBadgeVisited(attr.id);
    setTimeout(() => {
      if (get().fastTravelingName === attr.name) {
        set({ fastTravelingName: null });
      }
    }, 950);
  },

  clearTeleportTarget: () => set({ teleportTarget: null }),
  openVictory: () => set({ screen: 'victory', victoryShown: true, hoverTarget: null }),
  closeVictory: () => set({ screen: 'playing' }),
}));
