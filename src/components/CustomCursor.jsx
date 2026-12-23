import { useEffect, useRef, useState } from 'react';

export default function CustomCursor() {
  const [enabled, setEnabled] = useState(false);
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const trailRef = useRef(null);
  const pos = useRef({ x: -100, y: -100 });
  const ringPos = useRef({ x: -100, y: -100 });
  const trailPos = useRef({ x: -100, y: -100 });
  const isPointer = useRef(false);

  useEffect(() => {
    const mediaFine = window.matchMedia('(hover: hover) and (pointer: fine)');
    const mediaReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
    const evaluate = () => setEnabled(mediaFine.matches && !mediaReduce.matches);
    evaluate();
    mediaFine.addEventListener('change', evaluate);
    mediaReduce.addEventListener('change', evaluate);
    return () => {
      mediaFine.removeEventListener('change', evaluate);
      mediaReduce.removeEventListener('change', evaluate);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    let rafId;
    const handleMove = (e) => {
      pos.current.x = e.clientX;
      pos.current.y = e.clientY;
      isPointer.current = Boolean(
        e.target?.closest?.('a, button, input, textarea, [role="button"], .cursor-interactive')
      );
    };

    const tick = () => {
      ringPos.current.x += (pos.current.x - ringPos.current.x) * 0.22;
      ringPos.current.y += (pos.current.y - ringPos.current.y) * 0.22;
      trailPos.current.x += (ringPos.current.x - trailPos.current.x) * 0.14;
      trailPos.current.y += (ringPos.current.y - trailPos.current.y) * 0.14;

      if (dotRef.current) dotRef.current.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0)`;
      if (ringRef.current) {
        const scale = isPointer.current ? 1.45 : 1;
        ringRef.current.style.transform = `translate3d(${ringPos.current.x}px, ${ringPos.current.y}px, 0) scale(${scale})`;
        ringRef.current.style.borderColor = isPointer.current ? '#EC4899' : '#7C3AED';
      }
      if (trailRef.current) trailRef.current.style.transform = `translate3d(${trailPos.current.x}px, ${trailPos.current.y}px, 0)`;
      rafId = requestAnimationFrame(tick);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    rafId = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      cancelAnimationFrame(rafId);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[90] overflow-hidden">
      <div ref={trailRef} className="fixed -left-5 -top-5 h-10 w-10 rounded-full bg-[#EC4899]/20 blur-md will-change-transform" />
      <div ref={ringRef} className="fixed -left-3.5 -top-3.5 h-7 w-7 rounded-full border-2 border-[#7C3AED] transition-[border-color] duration-200 will-change-transform" />
      <div ref={dotRef} className="fixed -left-1 -top-1 h-2 w-2 rounded-full bg-[#EC4899] will-change-transform" />
    </div>
  );
}
