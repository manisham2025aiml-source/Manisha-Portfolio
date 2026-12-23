import { create } from 'zustand';
import { PARK_ATTRACTIONS } from '../data/parkData';

export const BADGE_LIST = [
  { id: 'gate', name: 'Park Gate', section: 'Hero & Intro' },
  { id: 'plaza', name: 'Welcome Plaza', section: 'About Me' },
  { id: 'ferris', name: 'Ferris Wheel', section: 'Skills' },
  { id: 'monorail', name: 'Express Monorail', section: 'Experience' },
  { id: 'carousel', name: 'Carousel', section: 'Education' },
  { id: 'fortune', name: 'Fortune Tent', section: 'Certifications' },
  { id: 'coaster', name: 'Roller Coaster', section: "Who's the Hero (1st)" },
  { id: 'droptower', name: 'Drop Tower Quiz', section: "VARNAM'26 Quiz" },
  { id: 'bumper', name: 'Robot Bumper Arena', section: 'NVIDIA AI PC Day' },
  { id: 'gokart', name: 'Go-Kart Track', section: 'Hackathons' },
  { id: 'arcade', name: 'Arcade Hall', section: 'Coding Profiles' },
  { id: 'portal', name: 'Exit Portal', section: 'Contact & Resume' },
];

export const PROJECT_CARDS_LIST = [
  'varnam',
  'queueless',
  'signbridge',
  'pulseworks',
  'zero-waste-kitchen',
  'ai-career-mentor',
];

function detectInitialQuality() {
  if (typeof window === 'undefined') return 'medium';
  if (window.innerWidth < 768) return 'low';
  if (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) return 'medium';
  return 'high';
}

export const useGameStore = create((set, get) => ({
  // Screen & mode state: 'loading' | 'start' | 'playing' | 'panel' | 'map' | 'paused' | 'classic' | 'horror_warning' | 'haunted' | 'victory'
  screen: 'start',
  zone: 'park', // 'park' | 'haunted'
  quality: detectInitialQuality(), // 'low' | 'medium' | 'high'
  soundEnabled: false, // Strictly OFF until user clicks "Enable Sound"

  // Horror safety settings
  reduceScares: false,
  flashlightOn: true,
  isHiding: false,

  // Active modals & rides
  activePanel: null, // badge id or project id or 'haunted_gallery'
  activeRideGame: null, // null | 'monorail' | 'coaster' | 'droptower' | 'bumper' | 'gokart'
  monorailStop: 0,
  nearbyTarget: null,

  // Exploration & Badges (12 Park Badges + 6 Haunted Project Cards)
  badges: ['gate'],
  collectedProjectCards: [],
  visitedAttractions: ['gate'],

  // Player live telemetry & Click-to-Web state
  playerPos: [0, 2, 34],
  playerYaw: Math.PI,
  lastCheckpoint: [0, 2.2, 34],
  teleportTarget: null,
  hoverTarget: null, // { point, normal, dist, kind, id, label, valid }
  webCommand: null, // { point, normal, kind, id, ts }
  stunnedGhosts: {}, // { ghostId: untilTimestamp }
  trappedState: null, // null | { trapName, progress, ghostDist }
  scareFlash: false,

  // Mobile inputs
  mobileInput: { moveX: 0, moveY: 0, jump: false, interact: false },

  setScreen: (screen) => set({ screen }),
  setQuality: (quality) => set({ quality }),
  enableSound: () => set({ soundEnabled: true }),
  toggleSound: () => set((s) => ({ soundEnabled: !s.soundEnabled })),

  startPlaying: () => set({ screen: 'playing', zone: 'park', activePanel: null }),
  switchToClassic: () => set({ screen: 'classic', activePanel: null, activeRideGame: null }),
  switchToPark: () => set({ screen: 'playing', zone: 'park', activePanel: null, activeRideGame: null }),

  openInfoPanel: (id) => {
    const badges = get().badges;
    const isBadge = BADGE_LIST.some((b) => b.id === id);
    const nextBadges = isBadge && !badges.includes(id) ? [...badges, id] : badges;
    const isCard = PROJECT_CARDS_LIST.includes(id);
    const cards = get().collectedProjectCards;
    const nextCards = isCard && !cards.includes(id) ? [...cards, id] : cards;

    set({
      screen: 'panel',
      activePanel: id,
      badges: nextBadges,
      collectedProjectCards: nextCards,
    });
  },

  closeInfoPanel: () => {
    const { zone, badges } = get();
    if (badges.length >= BADGE_LIST.length && zone === 'park') {
      set({ screen: 'victory', activePanel: null });
      return;
    }
    set({ screen: zone === 'haunted' ? 'haunted' : 'playing', activePanel: null });
  },

  awardBadge: (id) => {
    const badges = get().badges;
    if (badges.includes(id)) return;
    const nextBadges = [...badges, id];
    set({ badges: nextBadges });
  },

  collectProjectCard: (id) => {
    const cards = get().collectedProjectCards;
    const next = cards.includes(id) ? cards : [...cards, id];
    set({ collectedProjectCards: next, screen: 'panel', activePanel: id });
  },

  // Haunted House transitions
  approachHauntedHouse: () => set({ screen: 'horror_warning' }),
  enterHauntedHouse: (reduceScares = false) =>
    set({
      zone: 'haunted',
      screen: 'haunted',
      reduceScares,
      flashlightOn: true,
      isHiding: false,
      trappedState: null,
      teleportTarget: { pos: [0, 1.8, 16], ts: Date.now() },
      lastCheckpoint: [0, 1.8, 16],
    }),
  skipHorrorToGallery: () =>
    set({
      screen: 'panel',
      activePanel: 'haunted_gallery',
      collectedProjectCards: [...PROJECT_CARDS_LIST],
    }),
  exitHauntedHouse: () =>
    set({
      zone: 'park',
      screen: 'playing',
      isHiding: false,
      trappedState: null,
      teleportTarget: { pos: [20, 2.2, 2], ts: Date.now() },
      lastCheckpoint: [20, 2.2, 2],
    }),

  toggleFlashlight: () => set((s) => ({ flashlightOn: !s.flashlightOn })),
  setHiding: (isHiding) => set({ isHiding }),

  // Ride mini-games
  startRideGame: (rideId) =>
    set({
      activeRideGame: rideId,
      monorailStop: 0,
      screen: 'playing',
      activePanel: null,
    }),
  setMonorailStop: (monorailStop) => set({ monorailStop }),
  finishRideGame: (badgeId) => {
    const badges = get().badges;
    const nextBadges = badgeId && !badges.includes(badgeId) ? [...badges, badgeId] : badges;
    set({
      activeRideGame: null,
      badges: nextBadges,
      screen: 'panel',
      activePanel: badgeId,
    });
  },
  cancelRideGame: () => set({ activeRideGame: null }),

  // Map & Teleport
  toggleMap: () =>
    set((s) => {
      if (s.screen === 'map') return { screen: s.zone === 'haunted' ? 'haunted' : 'playing' };
      return { screen: 'map', activePanel: null };
    }),
  togglePause: () =>
    set((s) => {
      if (s.screen === 'panel' || s.screen === 'map') {
        return { screen: s.zone === 'haunted' ? 'haunted' : 'playing', activePanel: null };
      }
      if (s.screen === 'paused') return { screen: s.zone === 'haunted' ? 'haunted' : 'playing' };
      if (s.screen === 'playing' || s.screen === 'haunted') return { screen: 'paused' };
      return {};
    }),

  teleportTo: (id) => {
    if (id === 'haunted') {
      set({ screen: 'horror_warning', activeRideGame: null });
      return;
    }
    const attr = PARK_ATTRACTIONS.find((a) => a.id === id);
    const pos = attr?.spawnPos || [0, 2.2, 30];
    set({
      zone: 'park',
      screen: 'playing',
      activePanel: null,
      activeRideGame: null,
      teleportTarget: { pos, ts: Date.now() },
      lastCheckpoint: pos,
    });
  },
  clearTeleport: () => set({ teleportTarget: null }),

  // Click-to-Web & Combat/Traps
  setHoverTarget: (hoverTarget) => set({ hoverTarget }),
  triggerWebTo: (target) => set({ webCommand: { ...target, ts: Date.now() } }),
  clearWebCommand: () => set({ webCommand: null }),
  stunGhost: (ghostId) =>
    set((s) => ({
      stunnedGhosts: { ...s.stunnedGhosts, [ghostId]: performance.now() + 3000 },
    })),

  setTrapped: (trapName) =>
    set((s) => (s.trappedState ? {} : { trappedState: { trapName, progress: 0 } })),
  struggleTrap: () =>
    set((s) => {
      if (!s.trappedState) return {};
      const next = s.trappedState.progress + 22;
      if (next >= 100) return { trappedState: null };
      return { trappedState: { ...s.trappedState, progress: next } };
    }),
  clearTrap: () => set({ trappedState: null }),
  triggerScareFlash: () => {
    if (get().reduceScares) return;
    set({ scareFlash: true });
    setTimeout(() => set({ scareFlash: false }), 450);
  },

  setNearbyTarget: (nearbyTarget) => set({ nearbyTarget }),
  setPlayerTelemetry: (playerPos, playerYaw) => set({ playerPos, playerYaw }),
  setLastCheckpoint: (lastCheckpoint) => set({ lastCheckpoint }),
  setMobileMove: (moveX, moveY) =>
    set((s) => ({ mobileInput: { ...s.mobileInput, moveX, moveY } })),
  setMobileButton: (key, val) =>
    set((s) => ({ mobileInput: { ...s.mobileInput, [key]: val } })),
}));
