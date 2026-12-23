import { motion, AnimatePresence } from 'framer-motion';
import { Download, Mail, Sparkles, Trophy } from 'lucide-react';
import { siteConfig } from '../data/config';
import { useGameStore } from '../game/store';

export default function VictoryModal() {
  const screen = useGameStore((s) => s.screen);
  const startPlaying = useGameStore((s) => s.startPlaying);
  const openInfoPanel = useGameStore((s) => s.openInfoPanel);

  return (
    <AnimatePresence>
      {screen === 'victory' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#2E1065]/35 p-4 backdrop-blur-md"
        >
          <div className="glass-card relative w-full max-w-lg overflow-hidden rounded-3xl p-7 text-center">
            <div className="badge-gold mx-auto flex h-16 w-16 items-center justify-center rounded-full">
              <Trophy className="h-8 w-8 text-[#2E1065]" />
            </div>

            <div className="badge-gold mt-3 inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-mono text-xs font-bold">
              <Sparkles className="h-3.5 w-3.5" />
              <span>12 / 12 PARK EXPLORER BADGES COLLECTED</span>
            </div>

            <h2 className="mt-3 font-serifDisplay text-3xl font-extrabold text-gradient-cosmic">
              Thanks for Visiting!
            </h2>
            <p className="mt-2 text-sm text-[#2E1065]">
              You explored every attraction in Manisha M&apos;s Magical Carnival Universe! Let&apos;s connect and build something meaningful together.
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => openInfoPanel('portal')}
                className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-3 font-heading text-xs font-bold uppercase"
              >
                <Mail className="h-4 w-4" />
                Contact Manisha
              </button>
              <a
                href={siteConfig.resumePath}
                download={siteConfig.resumeFileName}
                className="btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3 font-heading text-xs font-bold uppercase"
              >
                <Download className="h-4 w-4 text-[#EC4899]" />
                Download Resume
              </a>
            </div>

            <button
              type="button"
              onClick={startPlaying}
              className="mt-4 font-mono text-xs font-semibold text-[#7C3AED] underline"
            >
              Keep Exploring Park
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
