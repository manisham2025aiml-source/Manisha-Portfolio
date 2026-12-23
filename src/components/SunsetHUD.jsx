import { useEffect, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Compass,
  Crosshair,
  DoorOpen,
  Flashlight,
  Map as MapIcon,
  Navigation,
  Pause,
  ShieldCheck,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { BADGE_ATTRACTIONS, STEP4_ATTRACTIONS } from '../game/step4Attractions';
import { HAUNTED_EXIT_POS } from '../game/haunted/hauntedLayout';

export default function SunsetHUD() {
  const screen = useGameStore((s) => s.screen);
  const zone = useGameStore((s) => s.zone);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const playerPos = useGameStore((s) => s.playerPos);
  const playerAnim = useGameStore((s) => s.playerAnim);
  const badges = useGameStore((s) => s.badges);
  const recentBadge = useGameStore((s) => s.recentBadge);
  const nearbyAttraction = useGameStore((s) => s.nearbyAttraction);
  const hoverTarget = useGameStore((s) => s.hoverTarget);
  const fastTravelingName = useGameStore((s) => s.fastTravelingName);

  const hauntedRoomName = useGameStore((s) => s.hauntedRoomName);
  const collectedCards = useGameStore((s) => s.collectedCards);
  const flashlightOn = useGameStore((s) => s.flashlightOn);
  const reduceScares = useGameStore((s) => s.reduceScares);
  const hauntedNearbyAction = useGameStore((s) => s.hauntedNearbyAction);
  const stamina = useGameStore((s) => s.stamina);
  const isHiding = useGameStore((s) => s.isHiding);
  const hidingSpot = useGameStore((s) => s.hidingSpot);
  const ghostDebug = useGameStore((s) => s.ghostDebug);
  const ghostStatesSummary = useGameStore((s) => s.ghostStatesSummary);
  const ghostWhisper = useGameStore((s) => s.ghostWhisper);
  const lastScareEvent = useGameStore((s) => s.lastScareEvent);
  const webStunCooldownUntil = useGameStore((s) => s.webStunCooldownUntil);
  const flashCooldownUntil = useGameStore((s) => s.flashCooldownUntil);
  const fear = useGameStore((s) => s.fear);
  const playerTrapState = useGameStore((s) => s.playerTrapState);
  const trappedType = useGameStore((s) => s.trappedType);
  const struggleProgress = useGameStore((s) => s.struggleProgress);
  const speedBoostUntil = useGameStore((s) => s.speedBoostUntil);
  const scareFlashActive = useGameStore((s) => s.scareFlashActive);
  const checkpointNotice = useGameStore((s) => s.checkpointNotice);

  const enableSound = useGameStore((s) => s.enableSound);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const toggleMap = useGameStore((s) => s.toggleMap);
  const togglePause = useGameStore((s) => s.togglePause);
  const openInfoPanel = useGameStore((s) => s.openInfoPanel);
  const clearRecentBadge = useGameStore((s) => s.clearRecentBadge);
  const toggleFlashlight = useGameStore((s) => s.toggleFlashlight);
  const toggleReduceScares = useGameStore((s) => s.toggleReduceScares);
  const leaveHauntedHouse = useGameStore((s) => s.leaveHauntedHouse);
  const collectProjectCard = useGameStore((s) => s.collectProjectCard);
  const pullHauntedLever = useGameStore((s) => s.pullHauntedLever);
  const toggleGhostDebug = useGameStore((s) => s.toggleGhostDebug);
  const triggerFlashBurst = useGameStore((s) => s.triggerFlashBurst);
  const toggleInteriorDoor = useGameStore((s) => s.toggleInteriorDoor);
  const enterHidingSpot = useGameStore((s) => s.enterHidingSpot);
  const exitHidingSpot = useGameStore((s) => s.exitHidingSpot);
  const setGhostWhisper = useGameStore((s) => s.setGhostWhisper);
  const mashStruggle = useGameStore((s) => s.mashStruggle);
  const setCheckpointNotice = useGameStore((s) => s.setCheckpointNotice);

  useEffect(() => {
    if (!ghostWhisper) return;
    const t = setTimeout(() => setGhostWhisper(null), 3200);
    return () => clearTimeout(t);
  }, [ghostWhisper, setGhostWhisper]);

  useEffect(() => {
    if (!checkpointNotice) return;
    const t = setTimeout(() => setCheckpointNotice(null), 2400);
    return () => clearTimeout(t);
  }, [checkpointNotice, setCheckpointNotice]);

  useEffect(() => {
    if (!recentBadge) return;
    const t = setTimeout(() => clearRecentBadge(), 2600);
    return () => clearTimeout(t);
  }, [recentBadge, clearRecentBadge]);

  const currentLocation = useMemo(() => {
    if (zone === 'haunted') return `Haunted House • ${hauntedRoomName}`;
    if (nearbyAttraction) return nearbyAttraction.name;
    let closest = null;
    let bestD = Infinity;
    for (const a of STEP4_ATTRACTIONS) {
      const d = Math.hypot(a.signPos[0] - playerPos[0], a.signPos[2] - playerPos[2]);
      if (d < bestD) {
        bestD = d;
        closest = a;
      }
    }
    return bestD < 18 && closest ? `${closest.name} Area` : 'Grand Sunset Promenade';
  }, [zone, hauntedRoomName, nearbyAttraction, playerPos]);

  const nextAttraction = useMemo(
    () =>
      BADGE_ATTRACTIONS.find((a) => !badges.includes(a.id)) ||
      STEP4_ATTRACTIONS.find((a) => a.id === 'exit'),
    [badges]
  );

  // Compute compass arrow bearing toward next attraction (0 deg = Up / North -Z)
  const compassDeg = useMemo(() => {
    if (zone === 'haunted') {
      const dx = HAUNTED_EXIT_POS[0] - playerPos[0];
      const dz = HAUNTED_EXIT_POS[2] - playerPos[2];
      return (Math.atan2(dx, -dz) * 180) / Math.PI;
    }
    if (!nextAttraction) return 0;
    const dx = nextAttraction.spawnPos[0] - playerPos[0];
    const dz = nextAttraction.spawnPos[2] - playerPos[2];
    return (Math.atan2(dx, -dz) * 180) / Math.PI;
  }, [zone, nextAttraction, playerPos]);

  const minimapPx = Math.max(6, Math.min(94, 50 + (playerPos[0] / 46) * 44));
  const minimapPz = Math.max(6, Math.min(94, 52 + (playerPos[2] / 62) * 44));

  return (
    <>
      {/* Fast-Travel Smooth Transition Banner */}
      <AnimatePresence>
        {fastTravelingName && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-gradient-to-br from-[#7C3AED]/35 via-[#EC4899]/25 to-[#FBBF24]/25 backdrop-blur-sm"
          >
            <div className="glass-card rounded-full border-2 border-[#EC4899]/60 px-6 py-3 font-heading text-sm font-bold text-[#2E1065]">
              Fast-traveling to {fastTravelingName}...
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Badge Earned Celebration Toast */}
      <AnimatePresence>
        {recentBadge && (
          <motion.div
            initial={{ opacity: 0, y: -24, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.92 }}
            className="pointer-events-none fixed left-1/2 top-20 z-40 -translate-x-1/2"
          >
            <div className="flex items-center gap-3 rounded-2xl border-2 border-[#FBBF24] bg-gradient-to-r from-[#FFFAF5]/95 via-[#F5F0FF]/95 to-[#FFFAF5]/95 px-5 py-3 shadow-[0_10px_30px_rgba(236,72,153,0.3)] backdrop-blur-md">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#EC4899] text-[#FBBF24]">
                <Award className="h-5 w-5" />
              </span>
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#EC4899]">
                  Explorer Badge Earned! ({recentBadge.count}/12)
                </p>
                <p className="font-heading text-sm font-extrabold text-[#2E1065]">
                  {recentBadge.name}
                </p>
              </div>
              <Sparkles className="h-4 w-4 animate-pulse text-[#FBBF24]" />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {screen === 'playing' && (
        <>
          {/* Cursor Crosshair Overlay */}
          {hoverTarget && (
            <div
              style={{
                left: `${hoverTarget.screenX}px`,
                top: `${hoverTarget.screenY}px`,
                transform: 'translate(-50%, -50%)',
              }}
              className="pointer-events-none fixed z-30 flex flex-col items-center"
            >
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-full border-2 transition-transform duration-100 ${hoverTarget.inRange
                  ? 'scale-100 border-[#EC4899] bg-[#FBBF24]/15 shadow-[0_0_16px_rgba(236,72,153,0.55)]'
                  : 'scale-90 border-[#2E1065]/35 bg-[#FFFAF5]/15 opacity-40'
                  }`}
              >
                <Crosshair
                  className={`h-4 w-4 ${hoverTarget.inRange ? 'text-[#FBBF24]' : 'text-[#2E1065]/60'
                    }`}
                />
              </div>
              <div
                className={`mt-1.5 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider backdrop-blur-sm ${hoverTarget.inRange
                  ? 'border border-[#EC4899]/50 bg-[#FFFAF5]/90 text-[#2E1065]'
                  : 'bg-[#FFFAF5]/45 text-[#2E1065]/55 opacity-60'
                  }`}
              >
                {hoverTarget.inRange
                  ? hoverTarget.attractionId
                    ? 'Click Sign to Enter'
                    : `${hoverTarget.dist}m • ${hoverTarget.mode}${hoverTarget.isAssisted ? ' (AUTO)' : ''}`
                  : 'Out of Range'}
              </div>
            </div>
          )}

          {/* Main HUD Overlay */}
          <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-5">
            {/* Top Bar */}
            <div className="flex items-start justify-between gap-3">
              {/* Top-Left: Light Glass Minimap + Location + Next Compass */}
              <div className="pointer-events-auto flex items-start gap-3">
                {/* Gradient-bordered Minimap */}
                <div className="rounded-2xl bg-gradient-to-br from-[#7C3AED] via-[#EC4899] to-[#FBBF24] p-[2px] shadow-lg">
                  <div className="relative h-24 w-24 overflow-hidden rounded-[14px] bg-[#FFFAF5]/92 backdrop-blur-md sm:h-28 sm:w-28">
                    <div className="hud-grid absolute inset-0 opacity-75" />
                    {STEP4_ATTRACTIONS.map((a) => {
                      const isDone = badges.includes(a.id);
                      const isNext = nextAttraction?.id === a.id;
                      return (
                        <span
                          key={a.id}
                          style={{ left: `${a.mapX}%`, top: `${a.mapY}%` }}
                          className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full ${isNext
                            ? 'h-2.5 w-2.5 animate-pulse bg-[#22D3EE] ring-2 ring-[#EC4899]'
                            : isDone
                              ? 'h-2 w-2 bg-[#FBBF24]'
                              : 'h-1.5 w-1.5 bg-[#EC4899]'
                            }`}
                        />
                      );
                    })}
                    {/* Live Player Dot */}
                    <span
                      style={{ left: `${minimapPx}%`, top: `${minimapPz}%` }}
                      className="absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#FFFAF5] bg-[#7C3AED] shadow"
                    />
                  </div>
                </div>

                {/* Location & Next Compass Card */}
                <div className="rounded-2xl bg-gradient-to-r from-[#7C3AED]/60 via-[#EC4899]/50 to-[#FBBF24]/50 p-[1.5px] shadow-md">
                  <div className="rounded-[14px] bg-[#FFFAF5]/90 px-3.5 py-2.5 backdrop-blur-md">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#7C3AED]">
                      Location
                    </p>
                    <p className="font-heading text-xs font-extrabold text-[#2E1065] sm:text-sm">
                      {currentLocation}
                    </p>

                    {zone === 'haunted' ? (
                      <div className="mt-1.5 flex items-center gap-1.5 border-t border-[#7C3AED]/15 pt-1.5">
                        <Navigation
                          style={{ transform: `rotate(${compassDeg}deg)` }}
                          className="h-3.5 w-3.5 shrink-0 text-[#FBBF24] transition-transform duration-150"
                        />
                        <span className="font-mono text-[11px] font-bold text-[#2E1065]">
                          {collectedCards.length >= 6
                            ? 'Exit Unlocked: Entrance Hall South'
                            : `Find Project Cards (${collectedCards.length}/6)`}
                        </span>
                      </div>
                    ) : (
                      nextAttraction && (
                        <div className="mt-1.5 flex items-center gap-1.5 border-t border-[#7C3AED]/15 pt-1.5">
                          <Navigation
                            style={{ transform: `rotate(${compassDeg}deg)` }}
                            className="h-3.5 w-3.5 shrink-0 text-[#EC4899] transition-transform duration-150"
                          />
                          <span className="font-mono text-[11px] font-bold text-[#2E1065]">
                            Next: {nextAttraction.name}
                          </span>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>

              {/* Top-Right: Badge / Cards Counter + Flashlight + Sound Toggle + Map + Pause */}
              <div className="pointer-events-auto flex flex-wrap items-center justify-end gap-2">
                {zone === 'haunted' && (
                  <>
                    <div className="rounded-2xl bg-gradient-to-r from-[#14B8A6] via-[#7C3AED] to-[#FBBF24] p-[1.5px] shadow-md">
                      <div className="flex items-center gap-1.5 rounded-[14px] bg-[#FFFAF5]/95 px-3 py-2 backdrop-blur-md">
                        <Sparkles className="h-4 w-4 text-[#7C3AED]" />
                        <span className="font-heading text-xs font-extrabold text-[#2E1065]">
                          Cards {collectedCards.length}/6
                        </span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={toggleFlashlight}
                      className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 font-heading text-xs font-bold"
                    >
                      <Flashlight
                        className={`h-3.5 w-3.5 ${flashlightOn ? 'text-[#FBBF24]' : 'text-[#2E1065]/40'}`}
                      />
                      <span className="hidden sm:inline">
                        {flashlightOn ? 'Light On (F)' : 'Light Off (F)'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={triggerFlashBurst}
                      disabled={performance.now() < flashCooldownUntil}
                      className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 font-heading text-xs font-bold disabled:opacity-55"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#22D3EE]" />
                      <span className="hidden sm:inline">Flash Burst (Q)</span>
                    </button>

                    <button
                      type="button"
                      onClick={toggleGhostDebug}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 font-heading text-xs font-bold transition ${ghostDebug
                        ? 'border-[#EC4899] bg-[#FCE7F3] text-[#9D174D]'
                        : 'border-[#7C3AED]/25 bg-[#FFFAF5]/90 text-[#2E1065]'
                        }`}
                    >
                      <Compass className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Debug (G)</span>
                    </button>

                    <button
                      type="button"
                      onClick={toggleReduceScares}
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 font-heading text-xs font-bold transition ${reduceScares
                        ? 'border-[#14B8A6] bg-[#CCFBF1] text-[#0F766E]'
                        : 'border-[#7C3AED]/25 bg-[#FFFAF5]/90 text-[#2E1065]'
                        }`}
                    >
                      <ShieldCheck className="h-3.5 w-3.5" />
                      <span className="hidden sm:inline">Reduce Scares</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => leaveHauntedHouse(false)}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#FB7185]/45 bg-[#FFF1F2] px-3 py-2 font-heading text-xs font-bold text-[#2E1065] hover:border-[#EC4899]"
                    >
                      <DoorOpen className="h-3.5 w-3.5 text-[#EC4899]" />
                      <span>Leave House</span>
                    </button>
                  </>
                )}

                <div className="rounded-2xl bg-gradient-to-r from-[#7C3AED] via-[#EC4899] to-[#FBBF24] p-[1.5px] shadow-md">
                  <div className="flex items-center gap-2 rounded-[14px] bg-[#FFFAF5]/92 px-3.5 py-2 backdrop-blur-md">
                    <Award className="h-4 w-4 text-[#FBBF24]" />
                    <span className="font-heading text-xs font-extrabold text-[#2E1065]">
                      Park Explorer {badges.length}/12
                    </span>
                  </div>
                </div>

                {ghostDebug && (
                  <span className="glass-card hidden rounded-xl px-2.5 py-2 font-mono text-[10px] font-bold uppercase text-[#7C3AED] md:inline-block">
                    Anim: {playerAnim}
                  </span>
                )}

                <button
                  type="button"
                  onClick={soundEnabled ? toggleSound : enableSound}
                  className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 font-heading text-xs font-bold"
                >
                  {soundEnabled ? (
                    <>
                      <Volume2 className="h-3.5 w-3.5 text-[#14B8A6]" />
                      <span className="hidden sm:inline">Sound On</span>
                    </>
                  ) : (
                    <>
                      <VolumeX className="h-3.5 w-3.5 text-[#EC4899]" />
                      <span className="hidden sm:inline">Enable Sound</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={toggleMap}
                  className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 font-heading text-xs font-bold"
                >
                  <MapIcon className="h-3.5 w-3.5 text-[#7C3AED]" />
                  <span>Map (M)</span>
                </button>

                <button
                  type="button"
                  onClick={togglePause}
                  className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-heading text-xs font-bold"
                >
                  <Pause className="h-3.5 w-3.5" />
                  <span>Pause</span>
                </button>
              </div>
            </div>

            {/* Brief Scare Cutscene Screen Flash (Removed in Reduce Scares) */}
            {scareFlashActive && !reduceScares && (
              <div className="pointer-events-none fixed inset-0 z-50 bg-[#FCE7F3]/75" />
            )}

            {/* Haunted Whisper / Fear / Struggle / Debug Telemetry Overlay */}
            {zone === 'haunted' && (
              <div className="pointer-events-none flex flex-col items-start gap-2">
                {/* Sprint Stamina, Fear Meter & Web-Stun Status Strip */}
                <div className="glass-card pointer-events-auto flex flex-wrap items-center gap-3 rounded-2xl px-4 py-2 text-xs text-[#2E1065]">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold uppercase text-[#7C3AED]">
                      Stamina
                    </span>
                    <div className="h-2 w-20 overflow-hidden rounded-full bg-[#2E1065]/15">
                      <div
                        style={{ width: `${stamina}%` }}
                        className={`h-full transition-all duration-100 ${stamina < 25 ? 'bg-[#FB7185]' : 'bg-gradient-to-r from-[#14B8A6] to-[#22D3EE]'
                          }`}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[10px] font-bold uppercase text-[#EC4899]">
                      Fear
                    </span>
                    <div className="h-2 w-20 overflow-hidden rounded-full bg-[#2E1065]/15">
                      <div
                        style={{ width: `${fear}%` }}
                        className={`h-full transition-all duration-150 ${fear > 65 ? 'bg-[#EF4444]' : fear > 30 ? 'bg-[#F59E0B]' : 'bg-[#A855F7]'
                          }`}
                      />
                    </div>
                  </div>

                  <span className="font-mono text-[10px] font-bold uppercase text-[#EC4899]">
                    {performance.now() < webStunCooldownUntil
                      ? 'Web Stun Cooldown'
                      : 'Left-Click Ghost: Web Stun Ready'}
                  </span>

                  {performance.now() < speedBoostUntil && (
                    <span className="rounded-full bg-[#FEF3C7] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#B45309]">
                      Escaped! Speed Boost (3s)
                    </span>
                  )}

                  {isHiding && (
                    <span className="rounded-full bg-[#F0FDFA] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0F766E]">
                      Hiding ({hidingSpot?.label || 'Cover'})
                    </span>
                  )}
                </div>

                {/* STRUGGLE Escape Bar (Mash E or Tap Rapidly, or Click Glowing Anchor) */}
                {(playerTrapState === 'STRUGGLE' || playerTrapState === 'TRAPPED') && (
                  <div className="pointer-events-auto flex flex-col gap-2 rounded-2xl border-2 border-[#EC4899] bg-[#FFFAF5]/95 p-4 text-[#2E1065] shadow-xl">
                    <div className="flex items-center justify-between gap-4">
                      <span className="font-heading text-xs font-extrabold uppercase tracking-wider text-[#EC4899]">
                        Trapped ({trappedType?.replace('_', ' ') || 'snare'}) • Mash E or Web Anchor!
                      </span>
                      <span className="font-mono text-xs font-bold">{struggleProgress}%</span>
                    </div>
                    <div className="h-3 w-64 overflow-hidden rounded-full bg-[#2E1065]/15">
                      <div
                        style={{ width: `${struggleProgress}%` }}
                        className="h-full bg-gradient-to-r from-[#EC4899] via-[#7C3AED] to-[#14B8A6] transition-all duration-75"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => mashStruggle(16, false)}
                      className="btn-primary rounded-xl px-4 py-2 font-heading text-xs font-extrabold uppercase tracking-wider"
                    >
                      Tap / Mash E to Struggle Free!
                    </button>
                  </div>
                )}

                {checkpointNotice && (
                  <div className="rounded-2xl border border-[#FBBF24] bg-[#FFFBEB]/95 px-4 py-1.5 text-xs font-bold text-[#92400E] shadow">
                    Safe Candle ({checkpointNotice.room}) • Fear Reset &amp; Checkpoint Saved!
                  </div>
                )}

                {ghostWhisper && (
                  <div className="rounded-2xl border border-[#14B8A6]/50 bg-[#1E1B4B]/88 px-4 py-2 text-xs text-[#E0F2FE] shadow-lg backdrop-blur-md">
                    <span className="font-mono font-bold text-[#5EEAD4]">{ghostWhisper.ghostName}: </span>
                    <span className="italic">&ldquo;{ghostWhisper.text}&rdquo;</span>
                  </div>
                )}

                {lastScareEvent && performance.now() - lastScareEvent.ts < 3200 && (
                  <div className="rounded-2xl border-2 border-[#EC4899] bg-[#FFFAF5]/95 px-4 py-2 text-xs font-bold text-[#2E1065] shadow-lg">
                    SCARE! {lastScareEvent.ghostName} startled you — respawned safely at checkpoint with all cards!
                  </div>
                )}

                {ghostDebug && (
                  <div className="glass-card pointer-events-auto rounded-2xl border border-[#EC4899]/50 px-3.5 py-2.5 text-[11px] text-[#2E1065]">
                    <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#EC4899]">
                      Ghost AI Debug (Key G) • State: {playerTrapState}
                    </p>
                    <div className="mt-1 space-y-0.5 font-mono text-[11px]">
                      {ghostStatesSummary.map((g) => (
                        <div key={g.id} className="flex items-center justify-between gap-4">
                          <span className="font-semibold">{g.name}</span>
                          <span className="text-[#7C3AED]">
                            {g.state} ({g.dist}m)
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Bottom Prompt + Control Hints */}
            <div className="flex flex-col items-center gap-2.5">
              {/* Interactive Zone Enter Banner */}
              <AnimatePresence>
                {zone === 'haunted' && hauntedNearbyAction && (
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    onClick={() => {
                      if (hauntedNearbyAction.type === 'unhide') {
                        exitHidingSpot();
                      } else if (hauntedNearbyAction.type === 'card') {
                        collectProjectCard(hauntedNearbyAction.id);
                      } else if (hauntedNearbyAction.type === 'lever') {
                        pullHauntedLever();
                      } else if (hauntedNearbyAction.type === 'hide' && hauntedNearbyAction.spot) {
                        enterHidingSpot(hauntedNearbyAction.spot);
                      } else if (hauntedNearbyAction.type === 'door') {
                        toggleInteriorDoor(hauntedNearbyAction.id, hauntedNearbyAction.pos);
                      } else if (hauntedNearbyAction.type === 'exit' && hauntedNearbyAction.unlocked) {
                        leaveHauntedHouse(true);
                      }
                    }}
                    className="btn-primary pointer-events-auto inline-flex items-center gap-2 rounded-full border-2 border-[#FFFAF5] px-6 py-2.5 font-heading text-xs font-extrabold uppercase tracking-wider shadow-lg"
                  >
                    <Sparkles className="h-4 w-4 text-[#FBBF24]" />
                    <span>{hauntedNearbyAction.label}</span>
                  </motion.button>
                )}

                {zone === 'park' && nearbyAttraction && (
                  <motion.button
                    type="button"
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    onClick={() => openInfoPanel(nearbyAttraction)}
                    className="btn-primary pointer-events-auto inline-flex items-center gap-2 rounded-full border-2 border-[#FFFAF5] px-6 py-2.5 font-heading text-xs font-extrabold uppercase tracking-wider shadow-lg"
                  >
                    <Sparkles className="h-4 w-4 text-[#FBBF24]" />
                    <span>
                      {nearbyAttraction.id === 'coaster'
                        ? 'Press E / Tap to Board Roller Coaster'
                        : nearbyAttraction.id === 'droptower'
                          ? 'Press E / Tap to Enter Drop Tower Quiz'
                          : nearbyAttraction.id === 'bumper'
                            ? 'Press E / Tap to Enter Bumper Arena'
                            : nearbyAttraction.id === 'gokart'
                              ? 'Press E / Tap to Start Go-Kart Race'
                              : `Press E / Tap to enter ${nearbyAttraction.name}`}
                    </span>
                  </motion.button>
                )}
              </AnimatePresence>

              {/* Control Hints (desktop) */}
              <div className="glass-card pointer-events-auto hidden flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-full px-5 py-2 text-[11px] font-medium text-[#2E1065] md:inline-flex">
                <Compass className="h-3.5 w-3.5 text-[#EC4899]" />
                <span>
                  <strong>Left-Click</strong> {zone === 'haunted' ? 'Stun Ghost / Zip Beams' : 'Shoot Web'} •{' '}
                  <strong>WASD</strong> Move • <strong>Shift</strong> Sprint • <strong>Space</strong> Jump •{' '}
                  {zone === 'haunted' && (
                    <>
                      <strong>F</strong> Flashlight • <strong>Q</strong> Flash Burst • <strong>G</strong> AI Debug •{' '}
                    </>
                  )}
                  <strong>E</strong> Interact • <strong>M</strong> Map •{' '}
                  <strong>Esc</strong> Pause
                </span>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
