import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, TrainFront, X } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { experienceData } from '../data/experience';

export default function TrainRideOverlay() {
  const screen = useGameStore((s) => s.screen);
  const trainStop = useGameStore((s) => s.trainStop);
  const setTrainStop = useGameStore((s) => s.setTrainStop);
  const exitTrainRide = useGameStore((s) => s.exitTrainRide);
  const openInfoPanel = useGameStore((s) => s.openInfoPanel);

  const mission = experienceData.missions[trainStop] || experienceData.missions[0];

  return (
    <AnimatePresence>
      {screen === 'train_ride' && (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 18 }}
          className="pointer-events-none fixed inset-x-0 bottom-5 z-40 flex justify-center px-4"
        >
          <div className="glass-card pointer-events-auto w-full max-w-2xl rounded-3xl border-2 border-[#FBBF24] p-5 shadow-2xl">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-[#7C3AED] px-3 py-1 font-mono text-[11px] font-bold text-white">
                <TrainFront className="h-3.5 w-3.5 text-[#FBBF24]" />
                <span>
                  EXPRESS TRAIN • STOP {trainStop + 1}/3 ({mission.id})
                </span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => openInfoPanel('train')}
                  className="btn-secondary rounded-xl px-3 py-1.5 font-heading text-xs font-bold"
                >
                  Full Report
                </button>
                <button
                  type="button"
                  onClick={exitTrainRide}
                  className="btn-primary inline-flex items-center gap-1 rounded-xl px-3 py-1.5 font-heading text-xs font-bold"
                >
                  <X className="h-3.5 w-3.5" />
                  <span>Exit Train</span>
                </button>
              </div>
            </div>

            <div className="mt-3">
              <p className="font-mono text-[11px] font-bold text-[#EC4899]">
                {experienceData.role} • {experienceData.organization} • {experienceData.duration}
              </p>
              <h3 className="mt-0.5 font-serifDisplay text-xl font-extrabold text-[#2E1065]">
                {mission.title}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#2E1065]/90">
                {mission.summary}
              </p>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#7C3AED]/15 pt-3">
              <button
                type="button"
                disabled={trainStop === 0}
                onClick={() => setTrainStop(Math.max(0, trainStop - 1))}
                className="btn-secondary inline-flex items-center gap-1 rounded-xl px-3.5 py-1.5 font-heading text-xs font-bold disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                <span>Prev Stop</span>
              </button>

              <div className="flex items-center gap-1.5">
                {[0, 1, 2].map((i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setTrainStop(i)}
                    className={`h-2.5 rounded-full transition-all ${
                      trainStop === i ? 'w-7 bg-[#EC4899]' : 'w-2.5 bg-[#7C3AED]/30'
                    }`}
                  />
                ))}
              </div>

              <button
                type="button"
                onClick={() => {
                  if (trainStop < 2) setTrainStop(trainStop + 1);
                  else exitTrainRide();
                }}
                className="btn-primary inline-flex items-center gap-1 rounded-xl px-4 py-1.5 font-heading text-xs font-bold"
              >
                <span>{trainStop < 2 ? 'Next Stop' : 'Complete Tour'}</span>
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
