import { AnimatePresence, motion } from 'framer-motion';
import { BookOpen, Sparkles, X } from 'lucide-react';
import { ALL_PORTFOLIO_PROJECTS } from '../data/projects';
import { useGameStore } from '../store/gameStore';
import { ProjectDetailCardBody } from './ProjectCardPanel';

export default function HauntedGalleryModal() {
  const screen = useGameStore((s) => s.screen);
  const closeHauntedGallery = useGameStore((s) => s.closeHauntedGallery);
  const enterHauntedInterior = useGameStore((s) => s.enterHauntedInterior);

  return (
    <AnimatePresence>
      {screen === 'haunted_gallery' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#2E1065]/30 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.94, y: 14 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, y: 14 }}
            className="flex max-h-[88vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border-2 border-[#7C3AED]/35 bg-[#FFFAF5] text-[#2E1065] shadow-[0_24px_60px_rgba(46,16,101,0.3)]"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#7C3AED]/15 bg-[#F5F0FF] px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-[#7C3AED] to-[#EC4899] text-white">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#7C3AED]">
                    Calm Projects Gallery (Horror Skipped)
                  </p>
                  <h2 className="font-serifDisplay text-2xl font-extrabold text-[#2E1065]">
                    All 6 Featured &amp; Additional Projects
                  </h2>
                </div>
              </div>
              <button
                type="button"
                aria-label="Close Projects Gallery"
                onClick={closeHauntedGallery}
                className="rounded-xl border border-[#7C3AED]/20 bg-[#FFFAF5] p-2 text-[#2E1065] hover:border-[#EC4899]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 space-y-5 overflow-y-auto bg-[#F5F0FF]/55 p-6">
              {ALL_PORTFOLIO_PROJECTS.map((project) => (
                <ProjectDetailCardBody key={project.id} project={project} />
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#7C3AED]/15 bg-[#FFFAF5] px-6 py-3.5">
              <button
                type="button"
                onClick={() => enterHauntedInterior(true)}
                className="btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2 font-heading text-xs font-bold"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#14B8A6]" />
                <span>Explore 3D Manor (Reduce Scares)</span>
              </button>
              <button
                type="button"
                onClick={closeHauntedGallery}
                className="btn-primary rounded-xl px-5 py-2 font-heading text-xs font-bold uppercase tracking-wider"
              >
                Back to Park
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
