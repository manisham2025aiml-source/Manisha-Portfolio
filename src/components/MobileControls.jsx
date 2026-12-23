import { useEffect, useRef, useState } from 'react';
import { Flashlight, Hand, Sparkles, ArrowUp } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { mobileInput } from '../game/mobileInput';

export default function MobileControls() {
  const screen = useGameStore((s) => s.screen);
  const zone = useGameStore((s) => s.zone);
  const flashlightOn = useGameStore((s) => s.flashlightOn);
  const isHiding = useGameStore((s) => s.isHiding);
  const nearbyAttraction = useGameStore((s) => s.nearbyAttraction);
  const hauntedNearbyAction = useGameStore((s) => s.hauntedNearbyAction);
  const playerTrapState = useGameStore((s) => s.playerTrapState);

  const toggleFlashlight = useGameStore((s) => s.toggleFlashlight);
  const openInfoPanel = useGameStore((s) => s.openInfoPanel);
  const collectProjectCard = useGameStore((s) => s.collectProjectCard);
  const pullHauntedLever = useGameStore((s) => s.pullHauntedLever);
  const toggleInteriorDoor = useGameStore((s) => s.toggleInteriorDoor);
  const enterHidingSpot = useGameStore((s) => s.enterHidingSpot);
  const exitHidingSpot = useGameStore((s) => s.exitHidingSpot);
  const leaveHauntedHouse = useGameStore((s) => s.leaveHauntedHouse);
  const mashStruggle = useGameStore((s) => s.mashStruggle);

  const [isMobileView, setIsMobileView] = useState(false);
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const joyBaseRef = useRef(null);
  const activeTouchId = useRef(null);

  useEffect(() => {
    const checkCoarse = () => {
      const coarse =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(pointer: coarse)').matches;
      if (coarse) setIsMobileView(true);
      else setIsMobileView(false);
    };
    const onFirstTouch = () => setIsMobileView(true);

    checkCoarse();
    window.addEventListener('resize', checkCoarse);
    window.addEventListener('touchstart', onFirstTouch, { once: true, passive: true });
    return () => {
      window.removeEventListener('resize', checkCoarse);
      window.removeEventListener('touchstart', onFirstTouch);
    };
  }, []);

  if (screen !== 'playing' || !isMobileView) return null;

  const MAX_RADIUS = 38;

  const updateStick = (clientX, clientY) => {
    if (!joyBaseRef.current) return;
    const rect = joyBaseRef.current.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(MAX_RADIUS, dist);
    const angle = Math.atan2(dy, dx);
    const kx = Math.cos(angle) * clamped;
    const ky = Math.sin(angle) * clamped;

    setKnobOffset({ x: kx, y: ky });
    mobileInput.moveX = kx / MAX_RADIUS;
    mobileInput.moveY = -ky / MAX_RADIUS;
    mobileInput.sprint = clamped >= MAX_RADIUS * 0.84;
  };

  const resetStick = () => {
    activeTouchId.current = null;
    setKnobOffset({ x: 0, y: 0 });
    mobileInput.moveX = 0;
    mobileInput.moveY = 0;
    mobileInput.sprint = false;
  };

  const handleInteract = (e) => {
    e.stopPropagation();
    if (zone === 'haunted') {
      if (playerTrapState === 'STRUGGLE') {
        mashStruggle(16, false);
      } else if (isHiding) {
        exitHidingSpot();
      } else if (hauntedNearbyAction) {
        if (hauntedNearbyAction.type === 'card') collectProjectCard(hauntedNearbyAction.id);
        else if (hauntedNearbyAction.type === 'lever') pullHauntedLever();
        else if (hauntedNearbyAction.type === 'hide' && hauntedNearbyAction.spot) {
          enterHidingSpot(hauntedNearbyAction.spot);
        } else if (hauntedNearbyAction.type === 'door') {
          toggleInteriorDoor(hauntedNearbyAction.id, hauntedNearbyAction.pos);
        } else if (hauntedNearbyAction.type === 'exit' && hauntedNearbyAction.unlocked) {
          leaveHauntedHouse(true);
        }
      }
    } else if (nearbyAttraction) {
      openInfoPanel(nearbyAttraction);
    }
  };

  const canInteract =
    Boolean(nearbyAttraction) ||
    Boolean(hauntedNearbyAction) ||
    isHiding ||
    playerTrapState === 'STRUGGLE';

  return (
    <div
      data-testid="mobile-controls"
      className="pointer-events-none fixed inset-x-0 bottom-4 z-30 flex items-end justify-between px-4 sm:px-6"
    >
      {/* Left Virtual Thumbstick */}
      <div
        ref={joyBaseRef}
        onPointerDown={(e) => {
          e.stopPropagation();
          e.currentTarget.setPointerCapture?.(e.pointerId);
          activeTouchId.current = e.pointerId;
          updateStick(e.clientX, e.clientY);
        }}
        onPointerMove={(e) => {
          if (activeTouchId.current !== e.pointerId) return;
          e.stopPropagation();
          updateStick(e.clientX, e.clientY);
        }}
        onPointerUp={(e) => {
          if (activeTouchId.current !== e.pointerId) return;
          e.stopPropagation();
          resetStick();
        }}
        onPointerCancel={resetStick}
        className="pointer-events-auto relative flex h-28 w-28 touch-none items-center justify-center rounded-full border-2 border-[#7C3AED]/50 bg-[#FFFAF5]/70 shadow-lg backdrop-blur-md"
      >
        <div
          style={{ transform: `translate(${knobOffset.x}px, ${knobOffset.y}px)` }}
          className="h-12 w-12 rounded-full bg-gradient-to-br from-[#7C3AED] to-[#EC4899] shadow-md ring-2 ring-[#FFFAF5]"
        />
      </div>

      {/* Right Action Buttons: Interact, Flashlight (Haunted), Jump */}
      <div className="pointer-events-auto flex items-end gap-2.5">
        {zone === 'haunted' && (
          <button
            type="button"
            aria-label="Toggle Flashlight"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              toggleFlashlight();
            }}
            className={`flex h-14 w-14 flex-col items-center justify-center rounded-full border-2 shadow-lg backdrop-blur-md ${flashlightOn
                ? 'border-[#FBBF24] bg-[#FEF3C7]/90 text-[#92400E]'
                : 'border-[#7C3AED]/40 bg-[#FFFAF5]/85 text-[#2E1065]'
              }`}
          >
            <Flashlight className="h-5 w-5" />
            <span className="mt-0.5 text-[9px] font-bold uppercase">Light</span>
          </button>
        )}

        <button
          type="button"
          aria-label="Interact"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={handleInteract}
          disabled={!canInteract}
          className={`flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 shadow-lg transition ${canInteract
              ? 'border-[#FFFAF5] bg-gradient-to-br from-[#EC4899] to-[#7C3AED] text-white'
              : 'border-[#7C3AED]/30 bg-[#FFFAF5]/65 text-[#2E1065]/45'
            }`}
        >
          {playerTrapState === 'STRUGGLE' ? (
            <Sparkles className="h-5 w-5" />
          ) : (
            <Hand className="h-5 w-5" />
          )}
          <span className="mt-0.5 text-[10px] font-extrabold uppercase">
            {playerTrapState === 'STRUGGLE' ? 'Mash' : 'Use'}
          </span>
        </button>

        <button
          type="button"
          aria-label="Jump"
          onPointerDown={(e) => {
            e.stopPropagation();
            mobileInput.jumpQueued = true;
          }}
          onClick={(e) => e.stopPropagation()}
          className="flex h-16 w-16 flex-col items-center justify-center rounded-full border-2 border-[#22D3EE] bg-[#FFFAF5]/90 text-[#2E1065] shadow-lg active:scale-95"
        >
          <ArrowUp className="h-5 w-5 text-[#14B8A6]" />
          <span className="mt-0.5 text-[10px] font-extrabold uppercase">Jump</span>
        </button>
      </div>
    </div>
  );
}
