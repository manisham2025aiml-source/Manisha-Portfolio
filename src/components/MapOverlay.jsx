import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowUpDown,
  Car,
  Check,
  Compass,
  DoorOpen,
  Eye,
  Flag,
  Gamepad2,
  Ghost,
  MapPin,
  Music,
  Sparkles,
  Sun,
  TrainFront,
  X,
  Zap,
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { STEP4_ATTRACTIONS } from '../game/step4Attractions';

const ICONS = {
  Sparkles,
  Compass,
  Gamepad2,
  Sun,
  TrainFront,
  Music,
  Eye,
  Zap,
  ArrowUpDown,
  Car,
  Flag,
  Ghost,
  DoorOpen,
};

export default function MapOverlay() {
  const screen = useGameStore((s) => s.screen);
  const badges = useGameStore((s) => s.badges);
  const playerPos = useGameStore((s) => s.playerPos);
  const fastTravel = useGameStore((s) => s.fastTravel);
  const toggleMap = useGameStore((s) => s.toggleMap);

  const px = Math.max(5, Math.min(95, 50 + (playerPos[0] / 46) * 44));
  const pz = Math.max(5, Math.min(95, 52 + (playerPos[2] / 62) * 44));

  return (
    <AnimatePresence>
      {screen === 'map' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#2E1065]/30 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.96, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.96, y: 12 }}
            className="glass-card flex max-h-[90vh] w-full max-w-5xl flex-col overflow-hidden rounded-3xl border-2 border-[#7C3AED]/45 p-5 sm:p-7"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#7C3AED]/20 pb-4">
              <div>
                <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#EC4899]">
                  Fast Travel Park Map (Press M)
                </p>
                <h2 className="font-serifDisplay text-2xl font-extrabold text-[#2E1065]">
                  Amusement Park Overview • Explorer {badges.length}/12
                </h2>
              </div>
              <button
                type="button"
                onClick={toggleMap}
                className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-heading text-xs font-bold"
              >
                <X className="h-4 w-4 text-[#EC4899]" />
                <span>Close</span>
              </button>
            </div>

            {/* Interactive Visual Map + Quick Attraction Grid */}
            <div className="mt-4 grid flex-1 gap-5 overflow-y-auto lg:grid-cols-[1.2fr_1fr]">
              {/* Left: Top-Down Interactive Park Schematic */}
              <div className="relative min-h-[340px] overflow-hidden rounded-2xl border-2 border-[#7C3AED]/30 bg-gradient-to-b from-[#2E1065]/10 via-[#F5F0FF] to-[#FDBA74]/25 p-4">
                <span className="absolute left-3 top-2.5 rounded-full bg-[#FFFAF5]/90 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#2E1065]">
                  North Hill ↑
                </span>
                <span className="absolute bottom-2.5 left-3 rounded-full bg-[#FFFAF5]/90 px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#7C3AED]">
                  South Gate ↓
                </span>

                {/* Player Live Pin */}
                <div
                  style={{ left: `${px}%`, top: `${pz}%` }}
                  className="pointer-events-none absolute z-20 flex -translate-x-1/2 -translate-y-1/2 flex-col items-center"
                >
                  <span className="h-4 w-4 animate-ping rounded-full bg-[#22D3EE]/60" />
                  <span className="-mt-4 h-3.5 w-3.5 rounded-full border-2 border-[#FFFAF5] bg-[#22D3EE] shadow" />
                  <span className="mt-0.5 rounded bg-[#2E1065] px-1.5 text-[9px] font-bold text-white">
                    YOU
                  </span>
                </div>

                {/* Clickable Map Pins for All 13 Attractions */}
                {STEP4_ATTRACTIONS.map((attr) => {
                  const Icon = ICONS[attr.icon] || MapPin;
                  const visited = badges.includes(attr.id);
                  return (
                    <button
                      key={attr.id}
                      type="button"
                      onClick={() => fastTravel(attr.id)}
                      style={{ left: `${attr.mapX}%`, top: `${attr.mapY}%` }}
                      className="group absolute z-10 -translate-x-1/2 -translate-y-1/2 transition-transform hover:z-30 hover:scale-110"
                    >
                      <div
                        style={{ borderColor: attr.color }}
                        className={`flex items-center gap-1 rounded-full border-2 px-2 py-1 shadow-md ${
                          visited
                            ? 'bg-[#FBBF24] text-[#2E1065]'
                            : 'bg-[#FFFAF5]/95 text-[#2E1065]'
                        }`}
                      >
                        <Icon className="h-3 w-3 shrink-0" style={{ color: visited ? '#2E1065' : attr.color }} />
                        <span className="whitespace-nowrap font-heading text-[10px] font-bold">
                          {attr.name}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Right: Scrollable Fast-Travel Directory */}
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-1">
                {STEP4_ATTRACTIONS.map((attr) => {
                  const Icon = ICONS[attr.icon] || MapPin;
                  const visited = badges.includes(attr.id);
                  return (
                    <button
                      key={attr.id}
                      type="button"
                      onClick={() => fastTravel(attr.id)}
                      className="flex items-center justify-between rounded-2xl border border-[#7C3AED]/25 bg-[#FFFAF5]/90 px-3.5 py-2.5 text-left transition hover:border-[#EC4899] hover:bg-[#F5F0FF]"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          style={{ backgroundColor: `${attr.color}22`, color: attr.color }}
                          className="flex h-8 w-8 items-center justify-center rounded-xl"
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div>
                          <p className="font-heading text-xs font-bold text-[#2E1065]">
                            {attr.name}
                          </p>
                          <p className="font-mono text-[10px] text-[#7C3AED]">
                            Click to Fast-Travel
                          </p>
                        </div>
                      </div>
                      {visited ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#FBBF24]/25 px-2 py-0.5 font-mono text-[10px] font-bold text-[#2E1065]">
                          <Check className="h-3 w-3 text-[#7C3AED]" />
                          Badge
                        </span>
                      ) : attr.countsForBadge ? (
                        <span className="rounded-full bg-[#EC4899]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#EC4899]">
                          Explore
                        </span>
                      ) : (
                        <span className="rounded-full bg-[#14B8A6]/15 px-2 py-0.5 font-mono text-[10px] font-bold text-[#14B8A6]">
                          Portal
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
