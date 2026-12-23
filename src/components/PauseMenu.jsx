import { AnimatePresence, motion } from 'framer-motion';
import { DoorOpen, LayoutList, Map as MapIcon, Play, ShieldCheck, Sliders, Volume2, VolumeX } from 'lucide-react';
import { QUALITY_PRESETS } from '../theme';
import { useGameStore } from '../store/gameStore';

const PRESET_KEYS = ['low', 'medium', 'high'];

export default function PauseMenu() {
  const screen = useGameStore((s) => s.screen);
  const zone = useGameStore((s) => s.zone);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const quality = useGameStore((s) => s.quality);
  const reduceScares = useGameStore((s) => s.reduceScares);
  const togglePause = useGameStore((s) => s.togglePause);
  const toggleMap = useGameStore((s) => s.toggleMap);
  const toggleSound = useGameStore((s) => s.toggleSound);
  const enableSound = useGameStore((s) => s.enableSound);
  const setQuality = useGameStore((s) => s.setQuality);
  const openClassicMode = useGameStore((s) => s.openClassicMode);
  const leaveHauntedHouse = useGameStore((s) => s.leaveHauntedHouse);
  const toggleReduceScares = useGameStore((s) => s.toggleReduceScares);

  return (
    <AnimatePresence>
      {screen === 'paused' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#2E1065]/30 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.95, y: 12 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.95, y: 12 }}
            className="glass-card w-full max-w-md rounded-3xl border-2 border-[#7C3AED]/40 p-7 text-center"
          >
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#EC4899]">
              Game Paused (Esc)
            </p>
            <h2 className="mt-1 font-serifDisplay text-3xl font-extrabold text-[#2E1065]">
              Park Pause Menu
            </h2>

            <div className="mt-6 flex flex-col gap-3">
              {/* 1. Resume */}
              <button
                type="button"
                onClick={togglePause}
                className="btn-primary flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-heading text-sm font-bold uppercase tracking-wider"
              >
                <Play className="h-4 w-4" />
                <span>Resume</span>
              </button>

              {zone === 'haunted' && (
                <>
                  <button
                    type="button"
                    onClick={toggleReduceScares}
                    className={`flex items-center justify-center gap-2 rounded-xl border-2 px-5 py-3 font-heading text-sm font-bold uppercase tracking-wider transition ${reduceScares
                        ? 'border-[#14B8A6] bg-[#CCFBF1] text-[#0F766E]'
                        : 'border-[#7C3AED]/30 bg-[#F5F0FF] text-[#2E1065]'
                      }`}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    <span>Reduce Scares: {reduceScares ? 'On' : 'Off'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => leaveHauntedHouse(false)}
                    className="flex items-center justify-center gap-2 rounded-xl border-2 border-[#EC4899]/60 bg-[#FFF1F2] px-5 py-3 font-heading text-sm font-bold uppercase tracking-wider text-[#2E1065] transition hover:border-[#EC4899] hover:bg-[#FFE4E6]"
                  >
                    <DoorOpen className="h-4 w-4 text-[#EC4899]" />
                    <span>Leave House</span>
                  </button>
                </>
              )}

              {/* 2. Map */}
              <button
                type="button"
                onClick={toggleMap}
                className="btn-secondary flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-heading text-sm font-bold uppercase tracking-wider"
              >
                <MapIcon className="h-4 w-4 text-[#7C3AED]" />
                <span>Map</span>
              </button>

              {/* 3. Sound */}
              <button
                type="button"
                onClick={soundEnabled ? toggleSound : enableSound}
                className="btn-secondary flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-heading text-sm font-bold uppercase tracking-wider"
              >
                {soundEnabled ? (
                  <>
                    <Volume2 className="h-4 w-4 text-[#14B8A6]" />
                    <span>Sound: On</span>
                  </>
                ) : (
                  <>
                    <VolumeX className="h-4 w-4 text-[#EC4899]" />
                    <span>Sound: Off</span>
                  </>
                )}
              </button>

              {/* 4. Quality */}
              <div className="rounded-2xl border border-[#7C3AED]/25 bg-[#F5F0FF] p-3">
                <div className="flex items-center justify-center gap-1.5 text-xs font-bold text-[#2E1065]">
                  <Sliders className="h-3.5 w-3.5 text-[#7C3AED]" />
                  <span>Quality</span>
                </div>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {PRESET_KEYS.map((key) => {
                    const active = quality === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setQuality(key)}
                        className={`rounded-xl py-1.5 font-heading text-xs font-bold transition ${active
                          ? 'bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white'
                          : 'bg-[#FFFAF5] text-[#2E1065] hover:border-[#EC4899]'
                          }`}
                      >
                        {QUALITY_PRESETS[key].label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 5. Classic Mode */}
              <button
                type="button"
                onClick={openClassicMode}
                className="btn-secondary flex items-center justify-center gap-2 rounded-xl px-5 py-3 font-heading text-sm font-bold uppercase tracking-wider"
              >
                <LayoutList className="h-4 w-4 text-[#EC4899]" />
                <span>Classic Mode</span>
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
