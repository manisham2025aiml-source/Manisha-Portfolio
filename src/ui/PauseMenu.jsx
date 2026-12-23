import { motion, AnimatePresence } from 'framer-motion';
import { Download, LayoutList, Map as MapIcon, Play, Volume2, VolumeX } from 'lucide-react';
import { siteConfig } from '../data/config';
import { useGameStore } from '../game/store';

export default function PauseMenu() {
  const screen = useGameStore((s) => s.screen);
  const quality = useGameStore((s) => s.quality);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const togglePause = useGameStore((s) => s.togglePause);
  const toggleMap = useGameStore((s) => s.toggleMap);
  const switchToClassic = useGameStore((s) => s.switchToClassic);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const enableSound = useGameStore((s) => s.enableSound);
  const setQuality = useGameStore((s) => s.setQuality);

  if (screen !== 'paused') return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#2E1065]/30 p-4 backdrop-blur-md"
      >
        <div className="glass-card w-full max-w-md rounded-3xl p-6 text-center sm:p-8">
          <h2 className="font-serifDisplay text-2xl font-bold text-gradient-cosmic">GAME PAUSED</h2>
          <p className="mt-1 font-mono text-xs text-[#2E1065]">
            Manisha M&apos;s Web-Slinger Amusement Park
          </p>

          <div className="mt-6 flex flex-col gap-3">
            <button type="button" onClick={togglePause} className="btn-primary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-heading text-sm font-bold uppercase">
              <Play className="h-4 w-4" />
              Resume Playing
            </button>

            <button type="button" onClick={toggleMap} className="btn-secondary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-heading text-sm font-bold uppercase">
              <MapIcon className="h-4 w-4 text-[#7C3AED]" />
              Open Park Map
            </button>

            <button type="button" onClick={switchToClassic} className="btn-secondary inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-heading text-sm font-bold uppercase">
              <LayoutList className="h-4 w-4 text-[#EC4899]" />
              Classic Portfolio Mode
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => (soundEnabled ? toggleSound() : enableSound())}
                className="btn-secondary inline-flex items-center justify-center gap-1.5 rounded-xl px-3 py-2.5 font-mono text-xs font-semibold"
              >
                {soundEnabled ? <Volume2 className="h-4 w-4 text-[#EC4899]" /> : <VolumeX className="h-4 w-4 text-[#7C3AED]" />}
                {soundEnabled ? 'Sound On' : 'Enable Sound'}
              </button>

              <button
                type="button"
                onClick={() => {
                  const list = ['low', 'medium', 'high'];
                  setQuality(list[(list.indexOf(quality) + 1) % list.length]);
                }}
                className="btn-secondary rounded-xl px-3 py-2.5 font-mono text-xs font-semibold uppercase"
              >
                Quality: {quality}
              </button>
            </div>

            <a
              href={siteConfig.resumePath}
              download={siteConfig.resumeFileName}
              className="badge-gold inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-heading text-sm font-bold uppercase"
            >
              <Download className="h-4 w-4 text-[#2E1065]" />
              Download Resume PDF
            </a>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
