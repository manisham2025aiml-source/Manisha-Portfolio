import { AnimatePresence, motion } from 'framer-motion';
import { FastForward, Flag, Trophy } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { achievementsData } from '../data/achievements';
import AchievementUnlockCard from './AchievementUnlockCard';

export default function GoKartHUD() {
  const screen = useGameStore((s) => s.screen);
  const gokartPhase = useGameStore((s) => s.gokartPhase);
  const gokartCountdown = useGameStore((s) => s.gokartCountdown);
  const gokartCheckpoint = useGameStore((s) => s.gokartCheckpoint);
  const gokartPlace = useGameStore((s) => s.gokartPlace);
  const skipGoKartRace = useGameStore((s) => s.skipGoKartRace);
  const startGoKartRace = useGameStore((s) => s.startGoKartRace);
  const exitGoKartRace = useGameStore((s) => s.exitGoKartRace);

  if (screen !== 'gokart_ride') return null;

  const medal = achievementsData.medals[3];

  return (
    <>
      {gokartPhase !== 'finished' && (
        <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="glass-card pointer-events-auto flex flex-wrap items-center gap-4 rounded-2xl border-2 border-[#FBBF24] px-4 py-2.5">
              <div className="flex items-center gap-2 font-heading text-xs font-extrabold text-[#2E1065] sm:text-sm">
                <Flag className="h-4 w-4 text-[#EC4899]" />
                <span>Checkpoints: {gokartCheckpoint} / 4</span>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-[#7C3AED]">
                <Trophy className="h-4 w-4 text-[#FBBF24]" />
                <span>Position: #{gokartPlace} / 4</span>
              </div>
            </div>

            <button
              type="button"
              onClick={skipGoKartRace}
              className="btn-primary pointer-events-auto inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-heading text-xs font-bold uppercase tracking-wider"
            >
              <FastForward className="h-3.5 w-3.5" />
              <span>Skip</span>
            </button>
          </div>

          <AnimatePresence>
            {gokartPhase === 'countdown' && (
              <motion.div
                key={gokartCountdown}
                initial={{ scale: 0.65, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 1.35, opacity: 0 }}
                className="mx-auto text-center"
              >
                <div className="glass-card rounded-3xl border-2 border-[#FBBF24] px-10 py-6">
                  <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#EC4899]">
                    1-Lap Go-Kart Race • Rev Engines!
                  </p>
                  <p className="mt-1 font-display text-6xl font-black text-gradient-sunset">
                    {gokartCountdown > 0 ? gokartCountdown : 'GO!'}
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex justify-center">
            <div className="glass-card rounded-full px-5 py-2 text-xs font-medium text-[#2E1065]">
              Drive with <strong>W / A / S / D</strong> or Arrows • Pass through all 4 glowing checkpoints to finish!
            </div>
          </div>
        </div>
      )}

      {gokartPhase === 'finished' && (
        <AchievementUnlockCard
          badgeLabel={`GO-KART TRACK · ACHIEVEMENT ${medal.number}`}
          revealText={medal.revealText}
          extraLine={`Finished Position #${gokartPlace} • Explorer Badge Unlocked!`}
          replayLabel="Race Again"
          onReplay={startGoKartRace}
          onExit={exitGoKartRace}
        />
      )}
    </>
  );
}
