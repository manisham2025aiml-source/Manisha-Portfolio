import { AnimatePresence, motion } from 'framer-motion';
import { Download, Gamepad2, LayoutList, Sliders, Sparkles, Volume2, VolumeX } from 'lucide-react';
import { QUALITY_PRESETS } from '../theme';
import { useGameStore } from '../store/gameStore';

const PRESET_KEYS = ['low', 'medium', 'high'];

export default function StartScreen() {
  const screen = useGameStore((s) => s.screen);
  const quality = useGameStore((s) => s.quality);
  const detectedQuality = useGameStore((s) => s.detectedQuality);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const startPlaying = useGameStore((s) => s.startPlaying);
  const openClassicMode = useGameStore((s) => s.openClassicMode);
  const setQuality = useGameStore((s) => s.setQuality);
  const enableSound = useGameStore((s) => s.enableSound);
  const toggleSound = useGameStore((s) => s.toggleSound);

  return (
    <AnimatePresence>
      {screen === 'start' && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#2E1065]/18 p-4 backdrop-blur-[3px]"
        >
          <div className="glass-card w-full max-w-3xl rounded-3xl p-6 sm:p-9">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#7C3AED]/30 bg-[#F5F0FF] px-4 py-1.5 text-xs font-bold text-[#2E1065]">
                <Sparkles className="h-3.5 w-3.5 text-[#EC4899]" />
                <span>MANISHA M • 3D WEB-SLINGER PARK &amp; CLASSIC PORTFOLIO</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {!soundEnabled ? (
                  <button
                    type="button"
                    onClick={enableSound}
                    className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold"
                  >
                    <Volume2 className="h-3.5 w-3.5 text-[#EC4899]" />
                    <span>Enable Sound</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={toggleSound}
                    className="btn-secondary inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 text-xs font-bold"
                  >
                    <VolumeX className="h-3.5 w-3.5 text-[#7C3AED]" />
                    <span>Sound On</span>
                  </button>
                )}

                {/* Quality Preset Selector (Auto-detected) */}
                <div className="flex items-center gap-1.5 rounded-full border border-[#7C3AED]/25 bg-[#FFFAF5] px-3 py-1">
                  <Sliders className="h-3.5 w-3.5 text-[#7C3AED]" />
                  <span className="mr-1 text-[11px] font-semibold text-[#2E1065]/80">
                    Quality (Auto: {QUALITY_PRESETS[detectedQuality].label}):
                  </span>
                  {PRESET_KEYS.map((key) => {
                    const active = quality === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setQuality(key)}
                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold transition ${active
                          ? 'bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white'
                          : 'text-[#2E1065] hover:bg-[#F5F0FF]'
                          }`}
                      >
                        {QUALITY_PRESETS[key].label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <h1 className="mt-5 font-serifDisplay text-3xl font-extrabold tracking-tight text-[#2E1065] sm:text-4xl">
              MANISHA M&apos;S{' '}
              <span className="text-gradient-sunset">AMUSEMENT UNIVERSE</span>
            </h1>

            <p className="mt-2 font-heading text-base font-semibold text-[#2E1065] sm:text-lg">
              First-Year B.E. CSE (AI &amp; ML) • IoT, Full-Stack &amp; Creative 3D Developer
            </p>
            <p className="mt-1.5 text-sm text-[#2E1065]/80">
              Click anywhere on tall poles, walls, platforms, or the plaza to fire a glowing web line
              and swing across the golden-hour sunset park.
            </p>

            {/* Quick Controls Grid */}
            <div className="mt-5 grid grid-cols-2 gap-2.5 rounded-2xl border border-[#7C3AED]/20 bg-[#F5F0FF] p-4 text-xs sm:grid-cols-4">
              <div>
                <span className="block font-mono font-bold text-[#EC4899]">Left Click / Tap</span>
                <span className="text-[#2E1065]">Shoot Web &amp; Travel</span>
              </div>
              <div>
                <span className="block font-mono font-bold text-[#7C3AED]">WASD + Shift</span>
                <span className="text-[#2E1065]">Run &amp; Sprint</span>
              </div>
              <div>
                <span className="block font-mono font-bold text-[#14B8A6]">Space</span>
                <span className="text-[#2E1065]">Jump / Swing Release</span>
              </div>
              <div>
                <span className="block font-mono font-bold text-[#9333EA]">Right-Drag / Scroll</span>
                <span className="text-[#2E1065]">Orbit &amp; Zoom</span>
              </div>
            </div>

            {/* Primary Actions */}
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={startPlaying}
                className="btn-primary inline-flex items-center gap-2 rounded-xl px-6 py-3.5 font-heading text-sm font-bold uppercase tracking-wider"
              >
                <Gamepad2 className="h-4 w-4" />
                <span>Start Playing</span>
              </button>

              <button
                type="button"
                onClick={openClassicMode}
                className="btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3.5 font-heading text-sm font-bold uppercase tracking-wider"
              >
                <LayoutList className="h-4 w-4 text-[#7C3AED]" />
                <span>Classic Portfolio Mode</span>
              </button>

              <a
                href="/resume.pdf"
                download="Manisha_M_Resume.pdf"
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
