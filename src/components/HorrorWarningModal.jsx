import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, BookOpen, Flashlight, ShieldCheck, X } from 'lucide-react';
import { useGameStore } from '../store/gameStore';

export default function HorrorWarningModal() {
  const screen = useGameStore((s) => s.screen);
  const togglePause = useGameStore((s) => s.togglePause);
  const enterHauntedInterior = useGameStore((s) => s.enterHauntedInterior);
  const skipHorrorToGallery = useGameStore((s) => s.skipHorrorToGallery);

  return (
    <AnimatePresence>
      {screen === 'horror_warning' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#180A2E]/70 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ scale: 0.94, y: 14 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, y: 14 }}
            className="w-full max-w-lg rounded-3xl border-2 border-[#EC4899] bg-[#FFFAF5] p-7 text-[#2E1065] shadow-[0_24px_60px_rgba(46,16,101,0.45)]"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#EC4899] text-white shadow">
                  <AlertTriangle className="h-6 w-6" />
                </div>
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#EC4899]">
                    Haunted House • 6 Project Cards
                  </p>
                  <h2 className="font-serifDisplay text-2xl font-extrabold text-[#2E1065]">
                    Enter If You Dare
                  </h2>
                </div>
              </div>
              <button
                type="button"
                aria-label="Back to Park"
                onClick={togglePause}
                className="rounded-xl border border-[#7C3AED]/20 p-2 text-[#2E1065]/70 transition hover:bg-[#F5F0FF] hover:text-[#2E1065]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 rounded-2xl border border-[#FB7185]/45 bg-[#FFF1F2] p-4">
              <p className="text-sm font-semibold leading-relaxed text-[#2E1065]">
                This attraction contains horror effects (flashing lights, loud sounds, jump scares).
              </p>
              <p className="mt-1.5 text-xs text-[#2E1065]/75">
                Explore the dark Victorian mansion with your flashlight (press <strong>F</strong>)
                to uncover all 6 portfolio project cards, or inspect every project calmly in the
                Projects Gallery.
              </p>
            </div>

            <div className="mt-6 flex flex-col gap-2.5 sm:flex-row">
              <button
                type="button"
                onClick={() => enterHauntedInterior(false)}
                className="btn-primary flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 font-heading text-xs font-extrabold uppercase tracking-wider"
              >
                <Flashlight className="h-4 w-4" />
                <span>Enter</span>
              </button>

              <button
                type="button"
                onClick={skipHorrorToGallery}
                className="btn-secondary flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 font-heading text-xs font-extrabold uppercase tracking-wider"
              >
                <BookOpen className="h-4 w-4 text-[#7C3AED]" />
                <span>Skip Horror</span>
              </button>

              <button
                type="button"
                onClick={() => enterHauntedInterior(true)}
                className="flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[#14B8A6]/60 bg-[#F0FDFA] px-4 py-3 font-heading text-xs font-extrabold uppercase tracking-wider text-[#0F766E] transition hover:border-[#14B8A6] hover:bg-[#CCFBF1]"
              >
                <ShieldCheck className="h-4 w-4" />
                <span>Reduce Scares</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
