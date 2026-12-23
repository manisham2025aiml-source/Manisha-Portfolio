import { useEffect, useRef, useState } from 'react';
import { PARK_ATTRACTIONS } from '../data/parkData';
import { useGameStore } from '../game/store';

function Joystick({ onMove }) {
  const baseRef = useRef(null);
  const [knob, setKnob] = useState({ x: 0, y: 0 });
  const dragging = useRef(false);

  const update = (cx, cy) => {
    const r = baseRef.current?.getBoundingClientRect();
    if (!r) return;
    const maxR = r.width * 0.36;
    let dx = cx - (r.left + r.width / 2);
    let dy = cy - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy);
    if (d > maxR) {
      dx = (dx / d) * maxR;
      dy = (dy / d) * maxR;
    }
    setKnob({ x: dx, y: dy });
    onMove(dx / maxR, dy / maxR);
  };

  const reset = () => {
    dragging.current = false;
    setKnob({ x: 0, y: 0 });
    onMove(0, 0);
  };

  return (
    <div
      ref={baseRef}
      onPointerDown={(e) => {
        dragging.current = true;
        e.currentTarget.setPointerCapture(e.pointerId);
        update(e.clientX, e.clientY);
      }}
      onPointerMove={(e) => dragging.current && update(e.clientX, e.clientY)}
      onPointerUp={reset}
      onPointerCancel={reset}
      className="relative flex h-24 w-24 touch-none items-center justify-center rounded-full border-2 border-[#7C3AED] bg-[#FFFAF5]/85 backdrop-blur-md"
    >
      <div
        style={{ transform: `translate(${knob.x}px, ${knob.y}px)` }}
        className="h-10 w-10 rounded-full border-2 border-white bg-gradient-to-br from-[#7C3AED] to-[#EC4899] shadow"
      />
    </div>
  );
}

export default function MobileControls() {
  const [show, setShow] = useState(false);
  const setMobileMove = useGameStore((s) => s.setMobileMove);
  const setMobileButton = useGameStore((s) => s.setMobileButton);
  const nearbyTarget = useGameStore((s) => s.nearbyTarget);
  const openInfoPanel = useGameStore((s) => s.openInfoPanel);
  const approachHauntedHouse = useGameStore((s) => s.approachHauntedHouse);
  const startRideGame = useGameStore((s) => s.startRideGame);

  useEffect(() => {
    const check = () => setShow(window.innerWidth < 1024 || 'ontouchstart' in window);
    check();
    window.addEventListener('resize', check, { passive: true });
    return () => window.removeEventListener('resize', check);
  }, []);

  if (!show) return null;

  const handleInteract = () => {
    if (!nearbyTarget) return;
    if (nearbyTarget === 'haunted') approachHauntedHouse();
    else if (['monorail', 'coaster', 'droptower', 'bumper', 'gokart'].includes(nearbyTarget)) {
      startRideGame(nearbyTarget);
    } else {
      const exists = PARK_ATTRACTIONS.some((a) => a.id === nearbyTarget);
      if (exists) openInfoPanel(nearbyTarget);
    }
  };

  return (
    <div className="pointer-events-auto flex items-end gap-2">
      <Joystick onMove={setMobileMove} />
      <div className="flex flex-col gap-2">
        <button
          type="button"
          onPointerDown={() => setMobileButton('jump', true)}
          className="btn-secondary rounded-xl px-3.5 py-2 font-heading text-xs font-bold uppercase"
        >
          Jump
        </button>
        <button
          type="button"
          disabled={!nearbyTarget}
          onClick={handleInteract}
          className="btn-primary rounded-xl px-3.5 py-2 font-heading text-xs font-bold uppercase disabled:opacity-40"
        >
          Enter
        </button>
      </div>
    </div>
  );
}
