import { motion, AnimatePresence } from 'framer-motion';
import { Download, Gamepad2, LayoutList, Sparkles, Volume2 } from 'lucide-react';
import { siteConfig } from '../data/config';
import { useGameStore } from '../game/store';
import { playSound } from '../utils/soundEngine';

export default function StartScreen() {
  const screen = useGameStore((s) => s.screen);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const startPlaying = useGameStore((s) => s.startPlaying);
  const switchToClassic = useGameStore((s) => s.switchToClassic);
  const enableSound = useGameStore((s) => s.enableSound);

  return (
    <AnimatePresence>
      {screen === 'start' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#2E1065]/20 p-4 backdrop-blur-[3px]"
        >
          <div className="glass-card w-full max-w-3xl rounded-3xl p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="badge-gold inline-flex items-center gap-2 rounded-full px-3.5 py-1 font-mono text-xs font-bold">
                <Sparkles className="h-3.5 w-3.5 text-[#7C3AED]" />
                <span>MANISHA M&apos;S AMUSEMENT UNIVERSE</span>
              </div>
              {!soundEnabled && (
                <button
                  type="button"
                  onClick={() => {
                    enableSound();
                    playSound('checkpoint', true);
                  }}
                  className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-mono text-xs font-semibold"
                >
                  <Volume2 className="h-3.5 w-3.5 text-[#EC4899]" />
                  <span>Enable Sound</span>
                </button>
              )}
            </div>

            <h1 className="mt-4 font-serifDisplay text-2xl font-extrabold tracking-tight text-[#2E1065] sm:text-4xl">
              HELLO, I&apos;M <span className="text-gradient-cosmic">MANISHA M</span>
            </h1>
            <p className="mt-1.5 font-heading text-base font-semibold text-[#2E1065] sm:text-lg">
              Computer Science Student | AI &amp; ML Enthusiast | Creative Developer
            </p>
            <p className="mt-2 font-mono text-xs font-semibold text-[#7C3AED]">
              &ldquo;Building the future, one line of code at a time.&rdquo;
            </p>

            <div className="mt-5 grid grid-cols-2 gap-2.5 rounded-2xl border border-[#7C3AED]/25 bg-[#F5F0FF] p-4 text-xs sm:grid-cols-4">
              <div>
                <span className="block font-mono font-bold text-[#7C3AED]">Left Click / Tap</span>
                <span className="text-[#2E1065]">Click Anywhere to Web!</span>
              </div>
              <div>
                <span className="block font-mono font-bold text-[#EC4899]">WASD + Space</span>
                <span className="text-[#2E1065]">Move, Shift Sprint, Jump</span>
              </div>
              <div>
                <span className="block font-mono font-bold text-[#14B8A6]">Right-Drag / Touch</span>
                <span className="text-[#2E1065]">Orbit Camera</span>
              </div>
              <div>
                <span className="block font-mono font-bold text-[#9333EA]">E / M / F</span>
                <span className="text-[#2E1065]">Interact / Map / Light</span>
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  if (soundEnabled) playSound('checkpoint', true);
                  startPlaying();
                }}
                className="btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3.5 font-heading text-sm font-bold uppercase tracking-wider"
              >
                <Gamepad2 className="h-4 w-4" />
                <span>Start Playing</span>
              </button>

              <button
                type="button"
                onClick={switchToClassic}
                className="btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3.5 font-heading text-sm font-bold uppercase tracking-wider"
              >
                <LayoutList className="h-4 w-4 text-[#7C3AED]" />
                <span>Classic Portfolio Mode</span>
              </button>

              <a
                href={siteConfig.resumePath}
                download={siteConfig.resumeFileName}
                className="btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3.5 font-heading text-sm font-bold uppercase tracking-wider"
              >
                <Download className="h-4 w-4 text-[#EC4899]" />
                <span>Download Resume</span>
              </a>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
