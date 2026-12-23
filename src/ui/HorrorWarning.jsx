import { motion, AnimatePresence } from 'framer-motion';
import { AlertTriangle, Eye, ShieldCheck, Skull } from 'lucide-react';
import { useGameStore } from '../game/store';
import { playSound } from '../utils/soundEngine';

export default function HorrorWarning() {
  const screen = useGameStore((s) => s.screen);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const enterHauntedHouse = useGameStore((s) => s.enterHauntedHouse);
  const skipHorrorToGallery = useGameStore((s) => s.skipHorrorToGallery);
  const switchToPark = useGameStore((s) => s.switchToPark);

  return (
    <AnimatePresence>
      {screen === 'horror_warning' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2E1065]/55 p-4 backdrop-blur-md"
        >
          <div className="glass-card w-full max-w-lg rounded-3xl p-6 text-center sm:p-8">
            <div className="badge-gold mx-auto flex h-14 w-14 items-center justify-center rounded-2xl">
              <AlertTriangle className="h-7 w-7 text-[#2E1065]" />
            </div>

            <span className="mt-4 block font-mono text-xs font-bold uppercase tracking-[0.22em] text-[#7C3AED]">
              THE HAUNTED HOUSE // PROJECTS LEVEL
            </span>
            <h2 className="mt-2 font-serifDisplay text-2xl font-extrabold text-gradient-cosmic">
              Content Advisory
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#2E1065]">
              This attraction contains horror effects (flashing lights, loud sounds, jump scares). Find all 6 hidden Project Memory Cards to unlock the exit!
            </p>

            <div className="mt-6 flex flex-col gap-3">
              <button
                type="button"
                onClick={() => {
                  playSound('spookyChime', soundEnabled, false);
                  enterHauntedHouse(false);
                }}
                className="btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-heading text-sm font-bold uppercase"
              >
                <Skull className="h-4 w-4" />
                <span>Enter (Full Horror Experience)</span>
              </button>

              <button
                type="button"
                onClick={() => enterHauntedHouse(true)}
                className="btn-secondary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-heading text-sm font-bold uppercase"
              >
                <ShieldCheck className="h-4 w-4 text-[#14B8A6]" />
                <span>Reduce Scares (No Flashes / Jump Scares)</span>
              </button>

              <button
                type="button"
                onClick={skipHorrorToGallery}
                className="btn-secondary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-heading text-sm font-bold uppercase"
              >
                <Eye className="h-4 w-4 text-[#EC4899]" />
                <span>Skip Horror (Calm Gallery of Projects)</span>
              </button>

              <button
                type="button"
                onClick={switchToPark}
                className="mt-1 font-mono text-xs font-semibold text-[#7C3AED] underline hover:text-[#EC4899]"
              >
                Return to Sunset Park
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
