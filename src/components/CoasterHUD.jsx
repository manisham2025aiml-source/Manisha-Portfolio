import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Camera,
  Crosshair,
  EyeOff,
  FastForward,
  Medal,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { SUNSET_COLORS } from '../theme';
import { useGameStore } from '../store/gameStore';

const FIREWORK_COLORS = [
  SUNSET_COLORS.royalPurple,
  SUNSET_COLORS.sunnyGold,
  SUNSET_COLORS.cyan,
  SUNSET_COLORS.hotPink,
];

function CoasterFireworks() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let rafId = 0;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles = [];
    const spawnBurst = () => {
      const cx = (0.15 + Math.random() * 0.7) * canvas.width;
      const cy = (0.15 + Math.random() * 0.45) * canvas.height;
      const color = FIREWORK_COLORS[Math.floor(Math.random() * FIREWORK_COLORS.length)];
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2 + Math.random() * 0.15;
        const speed = 2.2 + Math.random() * 4.5;
        particles.push({
          x: cx,
          y: cy,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          life: 1.0,
          color,
        });
      }
    };

    spawnBurst();
    const timer = setInterval(spawnBurst, 550);

    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.045;
        p.life -= 0.018;
        if (p.life <= 0) {
          particles.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3.3, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      clearInterval(timer);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0" />;
}

function SpeedLinesOverlay({ speed }) {
  const intensity = Math.max(0, Math.min(1, (speed - 11) / 16));
  if (intensity <= 0.05) return null;

  return (
    <div
      style={{ opacity: intensity * 0.65 }}
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
    >
      {Array.from({ length: 18 }).map((_, i) => {
        const deg = (i / 18) * 360;
        return (
          <div
            key={i}
            style={{
              transform: `rotate(${deg}deg) translateY(-42vh)`,
            }}
            className="absolute left-1/2 top-1/2 h-24 w-[2px] -translate-x-1/2 bg-gradient-to-t from-[#22D3EE] via-[#FFFAF5] to-transparent"
          />
        );
      })}
    </div>
  );
}

export default function CoasterHUD() {
  const screen = useGameStore((s) => s.screen);
  const coasterPhase = useGameStore((s) => s.coasterPhase);
  const coasterCountdown = useGameStore((s) => s.coasterCountdown);
  const coasterProgress = useGameStore((s) => s.coasterProgress);
  const coasterSpeed = useGameStore((s) => s.coasterSpeed);
  const coasterCamera = useGameStore((s) => s.coasterCamera);
  const coasterRingsCollected = useGameStore((s) => s.coasterRingsCollected);
  const coasterTotalRings = useGameStore((s) => s.coasterTotalRings);
  const reduceMotion = useGameStore((s) => s.reduceMotion);
  const soundEnabled = useGameStore((s) => s.soundEnabled);

  const toggleCoasterCamera = useGameStore((s) => s.toggleCoasterCamera);
  const toggleReduceMotion = useGameStore((s) => s.toggleReduceMotion);
  const skipCoasterRide = useGameStore((s) => s.skipCoasterRide);
  const boardCoaster = useGameStore((s) => s.boardCoaster);
  const exitCoasterRide = useGameStore((s) => s.exitCoasterRide);
  const enableSound = useGameStore((s) => s.enableSound);
  const toggleSound = useGameStore((s) => s.toggleSound);

  const [cursor, setCursor] = useState({ x: 640, y: 360 });

  useEffect(() => {
    if (screen !== 'coaster_ride') return;
    const onMove = (e) => setCursor({ x: e.clientX, y: e.clientY });
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, [screen]);

  if (screen !== 'coaster_ride') return null;

  return (
    <>
      {/* Speed Lines during High-Speed Drops (disabled by Reduce Motion) */}
      {coasterPhase === 'riding' && !reduceMotion && <SpeedLinesOverlay speed={coasterSpeed} />}

      {/* Aiming Crosshair while Riding to Shoot Webs at Gold Rings */}
      {coasterPhase === 'riding' && (
        <div
          style={{
            left: `${cursor.x}px`,
            top: `${cursor.y}px`,
            transform: 'translate(-50%, -50%)',
          }}
          className="pointer-events-none fixed z-30 flex flex-col items-center"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-[#FBBF24] bg-[#EC4899]/20 shadow-[0_0_18px_rgba(251,191,36,0.65)]">
            <Crosshair className="h-5 w-5 text-[#FBBF24]" />
          </div>
          <span className="mt-1 rounded-full bg-[#2E1065]/80 px-2 py-0.5 font-mono text-[9px] font-bold uppercase text-[#FBBF24]">
            Click to Web Ring
          </span>
        </div>
      )}

      {/* Top Coaster Telemetry & Controls */}
      {coasterPhase !== 'finished' && (
        <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Ring Counter & Ride Progress Bar */}
            <div className="glass-card pointer-events-auto flex flex-wrap items-center gap-4 rounded-2xl border-2 border-[#FBBF24]/60 px-4 py-2.5">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-[#FBBF24]" />
                <span className="font-heading text-xs font-extrabold text-[#2E1065]">
                  Rings: {coasterRingsCollected} / {coasterTotalRings}
                </span>
              </div>

              <div className="w-40 sm:w-52">
                <div className="flex justify-between font-mono text-[10px] font-bold text-[#7C3AED]">
                  <span>RIDE PROGRESS</span>
                  <span>{Math.round(coasterProgress * 100)}%</span>
                </div>
                <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-[#F5F0FF]">
                  <div
                    style={{ width: `${Math.round(coasterProgress * 100)}%` }}
                    className="h-full rounded-full bg-gradient-to-r from-[#7C3AED] via-[#EC4899] to-[#FBBF24]"
                  />
                </div>
              </div>
            </div>

            {/* Camera (C), Reduce Motion, Sound & Skip Ride */}
            <div className="pointer-events-auto flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={toggleCoasterCamera}
                className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-heading text-xs font-bold"
              >
                <Camera className="h-3.5 w-3.5 text-[#7C3AED]" />
                <span>
                  Camera (C): {coasterCamera === 'first' ? 'First-Person' : 'Chase'}
                </span>
              </button>

              <button
                type="button"
                onClick={toggleReduceMotion}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 font-heading text-xs font-bold transition ${
                  reduceMotion
                    ? 'border-[#14B8A6] bg-[#14B8A6] text-white'
                    : 'btn-secondary'
                }`}
              >
                <EyeOff className="h-3.5 w-3.5" />
                <span>{reduceMotion ? 'Motion Reduced' : 'Reduce Motion'}</span>
              </button>

              <button
                type="button"
                onClick={soundEnabled ? toggleSound : enableSound}
                className="btn-secondary rounded-xl p-2"
                aria-label="Toggle sound"
              >
                {soundEnabled ? (
                  <Volume2 className="h-4 w-4 text-[#14B8A6]" />
                ) : (
                  <VolumeX className="h-4 w-4 text-[#EC4899]" />
                )}
              </button>

              <button
                type="button"
                onClick={skipCoasterRide}
                className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-heading text-xs font-bold uppercase tracking-wider"
              >
                <FastForward className="h-3.5 w-3.5" />
                <span>Skip Ride</span>
              </button>
            </div>
          </div>

          {/* 3-2-1 Countdown Overlay */}
          <AnimatePresence>
            {coasterPhase === 'countdown' && (
              <motion.div
                key={coasterCountdown}
                initial={{ scale: 0.6, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.4, opacity: 0 }}
                className="mx-auto text-center"
              >
                <div className="glass-card rounded-3xl border-2 border-[#FBBF24] px-10 py-6">
                  <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#EC4899]">
                    Lap Bars Locked • Brace Yourself!
                  </p>
                  <p className="mt-1 font-display text-6xl font-black text-gradient-sunset">
                    {coasterCountdown > 0 ? coasterCountdown : 'GO!'}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex justify-center">
            <div className="glass-card rounded-full px-5 py-2 text-xs font-medium text-[#2E1065]">
              Move Mouse &amp; <strong>Click</strong> to shoot webs at gold rings • Press{' '}
              <strong>C</strong> to switch camera view
            </div>
          </div>
        </div>
      )}

      {/* Fireworks + Gold Medal Achievement Unlock Panel */}
      <AnimatePresence>
        {coasterPhase === 'finished' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2E1065]/40 p-4 backdrop-blur-sm"
          >
            <CoasterFireworks />

            <motion.div
              initial={{ scale: 0.9, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              className="glass-card relative z-10 w-full max-w-lg rounded-3xl border-2 border-[#FBBF24] p-7 text-center"
            >
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#FBBF24] via-[#EC4899] to-[#7C3AED] text-white shadow-lg">
                <Medal className="h-9 w-9" />
              </div>

              <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#FBBF24]/25 px-3.5 py-1 font-mono text-xs font-bold text-[#2E1065]">
                <Sparkles className="h-3.5 w-3.5 text-[#7C3AED]" />
                <span>ROLLER COASTER · ACHIEVEMENT 01</span>
              </div>

              <h2 className="mt-3 font-serifDisplay text-xl font-extrabold leading-snug text-[#2E1065] sm:text-2xl">
                ACHIEVEMENT UNLOCKED – 1st Place, &apos;Who&apos;s the Hero&apos; event at Sri Eshwar
                College of Engineering (team).
              </h2>

              <p className="mt-3 rounded-2xl border border-[#7C3AED]/20 bg-[#F5F0FF] px-4 py-2.5 font-mono text-xs font-bold text-[#7C3AED]">
                Bonus Rings Collected: {coasterRingsCollected} / {coasterTotalRings} • Explorer Badge
                Unlocked!
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={boardCoaster}
                  className="btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3 font-heading text-xs font-bold uppercase tracking-wider"
                >
                  <RotateCcw className="h-4 w-4 text-[#EC4899]" />
                  <span>Ride Again</span>
                </button>

                <button
                  type="button"
                  onClick={exitCoasterRide}
                  className="btn-primary rounded-xl px-6 py-3 font-heading text-xs font-bold uppercase tracking-wider"
                >
                  Return to Park
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
