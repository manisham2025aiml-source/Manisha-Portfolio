import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Eye, Navigation, X } from 'lucide-react';
import { PARK_ATTRACTIONS } from '../data/parkData';
import { useGameStore } from '../game/store';

export default function MapOverlay() {
  const screen = useGameStore((s) => s.screen);
  const badges = useGameStore((s) => s.badges);
  const playerPos = useGameStore((s) => s.playerPos);
  const toggleMap = useGameStore((s) => s.toggleMap);
  const teleportTo = useGameStore((s) => s.teleportTo);
  const openInfoPanel = useGameStore((s) => s.openInfoPanel);
  const approachHauntedHouse = useGameStore((s) => s.approachHauntedHouse);

  if (screen !== 'map') return null;

  const px = Math.max(6, Math.min(94, 50 + (playerPos[0] / 48) * 44));
  const pz = Math.max(6, Math.min(94, 52 + (playerPos[2] / 52) * 42));

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#2E1065]/30 p-4 backdrop-blur-md"
      >
        <motion.div
          initial={{ scale: 0.94, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="glass-card relative max-h-[90vh] w-full max-w-6xl overflow-y-auto rounded-3xl p-5 sm:p-8"
        >
          <button
            type="button"
            onClick={toggleMap}
            aria-label="Close Park Map"
            className="btn-secondary absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full"
          >
            <X className="h-4 w-4" />
          </button>

          <span className="font-mono text-xs font-semibold uppercase tracking-[0.25em] text-[#7C3AED]">
            FAST-TRAVEL PARK DIRECTORY
          </span>
          <h2 className="mt-1 font-serifDisplay text-2xl font-extrabold text-gradient-cosmic sm:text-3xl">
            MANISHA M&apos;S AMUSEMENT PARK MAP
          </h2>
          <p className="mt-1 text-xs text-[#2E1065] sm:text-sm">
            Teleport instantly to any attraction in 3D, or open its portfolio section directly.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl border-2 border-[#7C3AED]/30 bg-[#FFFAF5] hud-grid lg:col-span-5">
              <div className="absolute bottom-[8%] left-1/2 top-[8%] w-2 -translate-x-1/2 rounded-full bg-[#F5F0FF]" />
              <div className="absolute left-[15%] right-[15%] top-1/2 h-2 -translate-y-1/2 rounded-full bg-[#FDBA74]/40" />

              <div
                style={{ left: `${px}%`, top: `${pz}%` }}
                className="absolute z-20 -translate-x-1/2 -translate-y-1/2"
                title="You are here"
              >
                <span className="block h-4 w-4 animate-ping rounded-full bg-[#EC4899]/50" />
                <span className="absolute inset-0 block h-4 w-4 rounded-full border-2 border-white bg-[#7C3AED]" />
              </div>

              {PARK_ATTRACTIONS.map((a) => {
                const done = badges.includes(a.id);
                return (
                  <button
                    key={a.id}
                    type="button"
                    onClick={() => teleportTo(a.id)}
                    style={{ left: `${a.mapX}%`, top: `${a.mapY}%` }}
                    className="group absolute z-10 -translate-x-1/2 -translate-y-1/2 text-center"
                  >
                    <span
                      style={{ backgroundColor: done ? '#FBBF24' : '#7C3AED', color: done ? '#2E1065' : '#FFFFFF' }}
                      className="mx-auto flex h-5 w-5 items-center justify-center rounded-full border-2 border-white text-[9px] font-bold shadow transition group-hover:scale-125"
                    >
                      {a.order}
                    </span>
                    <span className="mt-0.5 block whitespace-nowrap rounded border border-[#7C3AED]/30 bg-[#FFFAF5] px-1 font-mono text-[8px] font-semibold text-[#2E1065]">
                      {a.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:col-span-7">
              {PARK_ATTRACTIONS.map((a) => {
                const done = badges.includes(a.id);
                return (
                  <div
                    key={a.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#7C3AED]/20 bg-[#FFFAF5] p-3 shadow-sm"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="font-mono text-[10px] font-bold uppercase text-[#7C3AED]">
                          {a.order}. {a.portfolioSection}
                        </span>
                        <h3 className="font-display text-sm font-bold text-[#2E1065]">{a.name}</h3>
                      </div>
                      {done && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#14B8A6]" />}
                    </div>

                    <div className="mt-2.5 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => teleportTo(a.id)}
                        className="btn-secondary inline-flex flex-1 items-center justify-center gap-1 rounded-lg px-2 py-1.5 font-mono text-[10px] font-semibold"
                      >
                        <Navigation className="h-3 w-3 text-[#EC4899]" />
                        Teleport
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          a.id === 'haunted' ? approachHauntedHouse() : openInfoPanel(a.id)
                        }
                        className="btn-primary inline-flex flex-1 items-center justify-center gap-1 rounded-lg px-2 py-1.5 font-mono text-[10px] font-semibold"
                      >
                        <Eye className="h-3 w-3" />
                        Open Info
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
