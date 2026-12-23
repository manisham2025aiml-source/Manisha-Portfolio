import { Car, Clock, Cpu, FastForward } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { achievementsData } from '../data/achievements';
import AchievementUnlockCard from './AchievementUnlockCard';

export default function BumperArenaHUD() {
  const screen = useGameStore((s) => s.screen);
  const bumperPhase = useGameStore((s) => s.bumperPhase);
  const bumperChips = useGameStore((s) => s.bumperChips);
  const bumperTotalChips = useGameStore((s) => s.bumperTotalChips);
  const bumperTimeLeft = useGameStore((s) => s.bumperTimeLeft);
  const skipBumperArena = useGameStore((s) => s.skipBumperArena);
  const startBumperArena = useGameStore((s) => s.startBumperArena);
  const exitBumperArena = useGameStore((s) => s.exitBumperArena);

  if (screen !== 'bumper_ride') return null;

  const medal = achievementsData.medals[2];

  return (
    <>
      {bumperPhase === 'playing' && (
        <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="glass-card pointer-events-auto flex flex-wrap items-center gap-4 rounded-2xl border-2 border-[#14B8A6] px-4 py-2.5">
              <div className="flex items-center gap-2 font-heading text-xs font-extrabold text-[#2E1065] sm:text-sm">
                <Cpu className="h-4 w-4 text-[#14B8A6]" />
                <span>Chips: {bumperChips} / {bumperTotalChips}</span>
              </div>
              <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-[#EC4899]">
                <Clock className="h-4 w-4" />
                <span>{bumperTimeLeft}s</span>
              </div>
            </div>

            <button
              type="button"
              onClick={skipBumperArena}
              className="btn-primary pointer-events-auto inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-heading text-xs font-bold uppercase tracking-wider"
            >
              <FastForward className="h-3.5 w-3.5" />
              <span>Skip</span>
            </button>
          </div>

          <div className="flex justify-center">
            <div className="glass-card inline-flex items-center gap-2 rounded-full px-5 py-2 text-xs font-medium text-[#2E1065]">
              <Car className="h-4 w-4 text-[#14B8A6]" />
              <span>
                Drive with <strong>W / A / S / D</strong> or Arrows — bump AI cars &amp; collect 8 glowing chips!
              </span>
            </div>
          </div>
        </div>
      )}

      {bumperPhase === 'finished' && (
        <AchievementUnlockCard
          badgeLabel={`BUMPER ARENA · ACHIEVEMENT ${medal.number}`}
          revealText={medal.revealText}
          extraLine={`Chips Collected: ${bumperChips} / ${bumperTotalChips} • Explorer Badge Unlocked!`}
          replayLabel="Play Again"
          onReplay={startBumperArena}
          onExit={exitBumperArena}
        />
      )}
    </>
  );
}
