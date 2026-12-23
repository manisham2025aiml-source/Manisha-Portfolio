import { useEffect, useState } from 'react';
import { ArrowDown, FastForward, HelpCircle, Sparkles } from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { achievementsData } from '../data/achievements';
import { playSound } from '../utils/soundEngine';
import AchievementUnlockCard from './AchievementUnlockCard';

export default function DropTowerHUD() {
  const screen = useGameStore((s) => s.screen);
  const dropPhase = useGameStore((s) => s.dropPhase);
  const dropRunId = useGameStore((s) => s.dropRunId);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const beginDropFall = useGameStore((s) => s.beginDropFall);
  const skipDropTower = useGameStore((s) => s.skipDropTower);
  const startDropTower = useGameStore((s) => s.startDropTower);
  const exitDropTower = useGameStore((s) => s.exitDropTower);

  const [qIndex, setQIndex] = useState(0);
  const [pickedOption, setPickedOption] = useState(null);

  useEffect(() => {
    setQIndex(0);
    setPickedOption(null);
  }, [dropRunId]);

  if (screen !== 'droptower_ride') return null;

  const questions = achievementsData.dropTowerQuiz;
  const medal = achievementsData.medals[1];
  const currentQ = questions[qIndex];

  const handleSelectOption = (optIdx) => {
    if (pickedOption !== null) return;
    setPickedOption(optIdx);
    playSound('checkpoint', soundEnabled);

    setTimeout(() => {
      if (qIndex + 1 < questions.length) {
        setQIndex((prev) => prev + 1);
        setPickedOption(null);
      } else {
        beginDropFall();
      }
    }, 450);
  };

  return (
    <>
      {dropPhase === 'quiz' && currentQ && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#2E1065]/30 p-4 backdrop-blur-sm">
          <div className="glass-card w-full max-w-xl rounded-3xl border-2 border-[#22D3EE]/60 p-6 sm:p-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F0FF] px-3 py-1 font-mono text-xs font-bold text-[#7C3AED]">
                <HelpCircle className="h-3.5 w-3.5 text-[#22D3EE]" />
                <span>DROP TOWER QUIZ • QUESTION {qIndex + 1} / {questions.length}</span>
              </div>

              <button
                type="button"
                onClick={skipDropTower}
                className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 font-heading text-xs font-bold"
              >
                <FastForward className="h-3.5 w-3.5 text-[#EC4899]" />
                <span>Skip</span>
              </button>
            </div>

            <h3 className="mt-4 font-serifDisplay text-xl font-extrabold text-[#2E1065]">
              {currentQ.question}
            </h3>
            <p className="mt-1 font-mono text-[11px] font-semibold text-[#7C3AED]">
              Pick any option to advance and release the free-fall tower!
            </p>

            <div className="mt-4 space-y-2.5">
              {currentQ.options.map((opt, idx) => {
                const isPicked = pickedOption === idx;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelectOption(idx)}
                    className={`w-full rounded-2xl border-2 px-4 py-3 text-left font-heading text-sm font-bold transition ${
                      isPicked
                        ? 'border-[#22D3EE] bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white'
                        : 'border-[#7C3AED]/25 bg-[#FFFAF5] text-[#2E1065] hover:border-[#EC4899]'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {dropPhase === 'dropping' && (
        <div className="pointer-events-none fixed inset-0 z-30 flex flex-col items-center justify-between p-5">
          <div className="glass-card pointer-events-auto flex items-center gap-4 rounded-2xl border-2 border-[#EC4899] px-5 py-2.5">
            <div className="flex items-center gap-2 font-heading text-sm font-extrabold text-[#2E1065]">
              <ArrowDown className="h-5 w-5 animate-bounce text-[#EC4899]" />
              <span>FREE-FALL DROP IN PROGRESS!</span>
            </div>
            <button
              type="button"
              onClick={skipDropTower}
              className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-1.5 font-heading text-xs font-bold"
            >
              <FastForward className="h-3.5 w-3.5" />
              <span>Skip</span>
            </button>
          </div>
          <div className="glass-card rounded-full px-4 py-1.5 font-mono text-xs font-bold text-[#7C3AED]">
            <Sparkles className="mr-1.5 inline h-3.5 w-3.5 text-[#FBBF24]" />
            Hang tight — magnetic brakes engaged near base!
          </div>
        </div>
      )}

      {dropPhase === 'finished' && (
        <AchievementUnlockCard
          badgeLabel={`DROP TOWER · ACHIEVEMENT ${medal.number}`}
          revealText={medal.revealText}
          extraLine="Tech Quiz Completed • Explorer Badge Unlocked!"
          replayLabel="Ride Again"
          onReplay={startDropTower}
          onExit={exitDropTower}
        />
      )}
    </>
  );
}
