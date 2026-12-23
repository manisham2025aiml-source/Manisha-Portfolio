import {
  Compass,
  Crosshair,
  Flashlight,
  LayoutList,
  Map as MapIcon,
  Pause,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { PARK_ATTRACTIONS } from '../data/parkData';
import { BADGE_LIST, useGameStore } from '../game/store';
import Minimap from '../game/Minimap';
import MobileControls from './MobileControls';
import { playSound } from '../utils/soundEngine';

export default function HUD() {
  const screen = useGameStore((s) => s.screen);
  const zone = useGameStore((s) => s.zone);
  const quality = useGameStore((s) => s.quality);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const badges = useGameStore((s) => s.badges);
  const collectedProjectCards = useGameStore((s) => s.collectedProjectCards);
  const nearbyTarget = useGameStore((s) => s.nearbyTarget);
  const playerPos = useGameStore((s) => s.playerPos);
  const playerYaw = useGameStore((s) => s.playerYaw);
  const hoverTarget = useGameStore((s) => s.hoverTarget);
  const trappedState = useGameStore((s) => s.trappedState);
  const isHiding = useGameStore((s) => s.isHiding);
  const flashlightOn = useGameStore((s) => s.flashlightOn);
  const activeRideGame = useGameStore((s) => s.activeRideGame);

  const toggleMap = useGameStore((s) => s.toggleMap);
  const togglePause = useGameStore((s) => s.togglePause);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const enableSound = useGameStore((s) => s.enableSound);
  const switchToClassic = useGameStore((s) => s.switchToClassic);
  const setQuality = useGameStore((s) => s.setQuality);
  const openInfoPanel = useGameStore((s) => s.openInfoPanel);
  const approachHauntedHouse = useGameStore((s) => s.approachHauntedHouse);
  const startRideGame = useGameStore((s) => s.startRideGame);
  const toggleFlashlight = useGameStore((s) => s.toggleFlashlight);
  const setHiding = useGameStore((s) => s.setHiding);
  const struggleTrap = useGameStore((s) => s.struggleTrap);

  if ((screen !== 'playing' && screen !== 'haunted') || activeRideGame) return null;

  const nextAttr =
    PARK_ATTRACTIONS.find((a) => !badges.includes(a.id)) || PARK_ATTRACTIONS[PARK_ATTRACTIONS.length - 1];
  const dx = nextAttr.position[0] - playerPos[0];
  const dz = nextAttr.position[2] - playerPos[2];
  const distToNext = Math.round(Math.hypot(dx, dz));
  const worldAngle = Math.atan2(-dx, -dz);
  const relDeg = ((worldAngle - playerYaw) * 180) / Math.PI;
  const nearbyObj = PARK_ATTRACTIONS.find((a) => a.id === nearbyTarget);

  const cycleQuality = () => {
    const order = ['low', 'medium', 'high'];
    setQuality(order[(order.indexOf(quality) + 1) % order.length]);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-3 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="pointer-events-auto flex items-start gap-2.5">
          <Minimap />
          <div className="glass-card rounded-2xl px-3.5 py-2.5">
            <span className="block font-display text-xs font-extrabold tracking-wider text-[#2E1065]">
              {zone === 'haunted' ? 'THE HAUNTED HOUSE' : 'MANISHA M'}
            </span>
            <span className="badge-gold mt-1 inline-block rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold">
              Park Explorer {badges.length}/{BADGE_LIST.length}
            </span>
            {zone === 'haunted' && (
              <span className="mt-1 block font-mono text-[10px] font-bold text-[#7C3AED]">
                Memory Cards: {collectedProjectCards.length}/6
              </span>
            )}
          </div>
        </div>

        {zone === 'park' && (
          <div className="pointer-events-auto glass-card hidden items-center gap-3 rounded-2xl px-4 py-2 md:flex">
            <div
              style={{ transform: `rotate(${relDeg}deg)` }}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-[#7C3AED] bg-[#FBBF24] text-[#2E1065] transition-transform duration-100"
            >
              <Compass className="h-4 w-4" />
            </div>
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-widest text-[#7C3AED]">
                Next ({distToNext}m)
              </span>
              <span className="block font-heading text-xs font-bold text-[#2E1065]">
                {nextAttr.name} — {nextAttr.portfolioSection}
              </span>
            </div>
          </div>
        )}

        <div className="pointer-events-auto flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={toggleMap}
            className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 font-heading text-xs font-bold uppercase"
          >
            <MapIcon className="h-4 w-4" />
            <span className="hidden sm:inline">Map (M)</span>
          </button>

          <button
            type="button"
            onClick={switchToClassic}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 font-heading text-xs font-bold uppercase"
          >
            <LayoutList className="h-4 w-4 text-[#7C3AED]" />
            <span className="hidden sm:inline">Classic</span>
          </button>

          <button
            type="button"
            onClick={cycleQuality}
            title="Graphics quality preset"
            className="glass-card rounded-xl px-2.5 py-2 font-mono text-[11px] font-bold uppercase text-[#2E1065]"
          >
            {quality}
          </button>

          <button
            type="button"
            onClick={() => (soundEnabled ? toggleSound() : enableSound())}
            className="glass-card inline-flex items-center gap-1 rounded-xl px-2.5 py-2 font-mono text-[11px] font-semibold text-[#2E1065]"
          >
            {soundEnabled ? <Volume2 className="h-4 w-4 text-[#EC4899]" /> : <VolumeX className="h-4 w-4 text-[#7C3AED]" />}
            <span className="hidden md:inline">{soundEnabled ? 'Sound On' : 'Enable Sound'}</span>
          </button>

          {zone === 'haunted' && (
            <button
              type="button"
              onClick={toggleFlashlight}
              className="glass-card flex h-9 w-9 items-center justify-center rounded-xl text-[#2E1065]"
              title="Toggle Flashlight [F]"
            >
              <Flashlight className={`h-4 w-4 ${flashlightOn ? 'text-[#FBBF24]' : 'text-[#2E1065]'}`} />
            </button>
          )}

          <button
            type="button"
            onClick={togglePause}
            aria-label="Pause"
            className="glass-card flex h-9 w-9 items-center justify-center rounded-xl text-[#2E1065]"
          >
            <Pause className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="pointer-events-none flex flex-col items-center justify-center gap-1">
        <Crosshair className={`h-5 w-5 ${hoverTarget ? 'text-[#EC4899]' : 'text-[#2E1065]/40'}`} />
        {hoverTarget && (
          <span className="rounded-full border border-[#7C3AED] bg-[#FFFAF5]/95 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#2E1065] shadow-sm">
            {hoverTarget.label} · {hoverTarget.dist}m
          </span>
        )}
      </div>

      <div className="flex items-end justify-between gap-3">
        <MobileControls />

        <div className="pointer-events-auto mx-auto flex flex-col items-center gap-2 text-center">
          {trappedState && (
            <button
              type="button"
              onClick={() => {
                struggleTrap();
                playSound('webShoot', soundEnabled);
              }}
              className="animate-pulse rounded-2xl border-2 border-[#EC4899] bg-[#FFFAF5] px-6 py-3 font-heading text-sm font-bold text-[#2E1065] shadow-sunset-glow"
            >
              TRAPPED BY {trappedState.trapName.toUpperCase()}! Mash [E] or Tap ({trappedState.progress}%)
            </button>
          )}

          {isHiding && (
            <button
              type="button"
              onClick={() => setHiding(false)}
              className="btn-primary rounded-2xl px-5 py-2.5 font-heading text-xs font-bold uppercase"
            >
              Hidden in Wardrobe — Press [E] or Click to Exit
            </button>
          )}

          {nearbyObj && !trappedState && (
            <button
              type="button"
              onClick={() => {
                if (nearbyObj.id === 'haunted') approachHauntedHouse();
                else if (['monorail', 'coaster', 'droptower', 'bumper', 'gokart'].includes(nearbyObj.id)) {
                  startRideGame(nearbyObj.id);
                } else {
                  playSound('panelOpen', soundEnabled);
                  openInfoPanel(nearbyObj.id);
                }
              }}
              className="btn-primary inline-flex items-center gap-2 rounded-2xl px-5 py-2.5 font-heading text-sm font-bold tracking-wider"
            >
              <Sparkles className="h-4 w-4" />
              <span>Press [E] or Click: {nearbyObj.name}</span>
            </button>
          )}

          <div className="glass-card rounded-full px-4 py-1 font-mono text-[10px] font-semibold text-[#2E1065]">
            Click anywhere in 3D to shoot web &amp; travel · Right-drag to orbit · [M] Map
          </div>
        </div>

        <div className="hidden lg:block lg:w-28" />
      </div>
    </div>
  );
}
