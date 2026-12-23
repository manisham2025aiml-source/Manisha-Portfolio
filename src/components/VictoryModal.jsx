import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Mail, Sparkles, Trophy, X } from 'lucide-react';
import { SUNSET_COLORS } from '../theme';
import { useGameStore } from '../store/gameStore';

const FIREWORK_COLORS = [
  SUNSET_COLORS.royalPurple,
  SUNSET_COLORS.sunnyGold,
  SUNSET_COLORS.cyan,
  SUNSET_COLORS.hotPink,
];

function FireworksCanvas() {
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
        const speed = 2.0 + Math.random() * 4.5;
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
    const interval = setInterval(spawnBurst, 620);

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
        ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      clearInterval(interval);
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-0" />;
}

export default function VictoryModal() {
  const screen = useGameStore((s) => s.screen);
  const closeVictory = useGameStore((s) => s.closeVictory);
  const openInfoPanel = useGameStore((s) => s.openInfoPanel);

  return (
    <AnimatePresence>
      {screen === 'victory' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2E1065]/40 p-4 backdrop-blur-sm"
        >
          <FireworksCanvas />

          <motion.div
            initial={{ scale: 0.9, y: 18 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.9, y: 18 }}
            className="glass-card relative z-10 w-full max-w-lg rounded-3xl border-2 border-[#FBBF24] p-7 text-center"
          >
            <button
              type="button"
              onClick={closeVictory}
              aria-label="Close celebration"
              className="btn-secondary absolute right-4 top-4 rounded-xl p-1.5"
            >
              <X className="h-4 w-4 text-[#2E1065]" />
            </button>

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7C3AED] via-[#EC4899] to-[#FBBF24] text-white shadow-lg">
              <Trophy className="h-8 w-8" />
            </div>

            <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-[#FBBF24]/25 px-3 py-1 font-mono text-xs font-bold text-[#2E1065]">
              <Sparkles className="h-3.5 w-3.5 text-[#7C3AED]" />
              <span>PARK EXPLORER 12/12 COMPLETE</span>
            </div>

            <h2 className="mt-3 font-serifDisplay text-3xl font-extrabold text-[#2E1065] sm:text-4xl">
              Thanks for visiting
            </h2>
            <p className="mt-2 text-sm text-[#2E1065]/80">
              You explored all 12 attractions across Manisha M&apos;s Amusement Universe! Jump into Contact or download the Resume below.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => openInfoPanel('exit')}
                className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 font-heading text-xs font-bold uppercase tracking-wider"
              >
                <Mail className="h-4 w-4" />
                <span>Contact</span>
              </button>

              <a
                href="/resume.pdf"
                download="Manisha_M_Resume.pdf"
                className="btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3 font-heading text-xs font-bold uppercase tracking-wider"
              >
                <Download className="h-4 w-4 text-[#EC4899]" />
                <span>Resume</span>
              </a>

              <button
                type="button"
                onClick={closeVictory}
                className="btn-secondary rounded-xl px-4 py-3 font-heading text-xs font-bold uppercase tracking-wider"
              >
                Keep Exploring
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
