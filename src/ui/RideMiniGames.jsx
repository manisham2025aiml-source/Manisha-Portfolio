import { useState } from 'react';
import { Award, Car, Cpu, FastForward, HelpCircle, Sparkles, TrainFront, Trophy } from 'lucide-react';
import { experienceData } from '../data/experience';
import { useGameStore } from '../game/store';
import { playSound } from '../utils/soundEngine';

const QUIZ_QUESTIONS = [
  {
    q: 'Which hardware microcontroller + RFID reader powers VARNAM?',
    options: ['Arduino + Ultrasonic', 'ESP32 + RC522 RFID', 'Raspberry Pi + NFC'],
    answer: 1,
  },
  {
    q: 'Which library powers real-time hand landmark tracking in SignBridge?',
    options: ['MediaPipe Hands', 'OpenCV Haar Cascade', 'YOLO v8'],
    answer: 0,
  },
  {
    q: 'Where did Manisha complete her Web Development Internship?',
    options: ['Infosys', 'InAmigos Foundation (via Internshala)', 'NVIDIA'],
    answer: 1,
  },
];

export default function RideMiniGames() {
  const activeRideGame = useGameStore((s) => s.activeRideGame);
  const monorailStop = useGameStore((s) => s.monorailStop);
  const soundEnabled = useGameStore((s) => s.soundEnabled);
  const setMonorailStop = useGameStore((s) => s.setMonorailStop);
  const finishRideGame = useGameStore((s) => s.finishRideGame);
  const cancelRideGame = useGameStore((s) => s.cancelRideGame);

  const [coasterRings, setCoasterRings] = useState(0);
  const [quizIdx, setQuizIdx] = useState(0);
  const [chipsCollected, setChipsCollected] = useState(0);
  const [kartProgress, setKartProgress] = useState(0);

  if (!activeRideGame) return null;

  const unlock = (badgeId) => {
    playSound('checkpoint', soundEnabled);
    setCoasterRings(0);
    setQuizIdx(0);
    setChipsCollected(0);
    setKartProgress(0);
    finishRideGame(badgeId);
  };

  return (
    <div className="pointer-events-none fixed inset-x-0 bottom-4 z-40 flex justify-center p-3 sm:p-5">
      <div className="pointer-events-auto glass-card w-full max-w-xl rounded-3xl p-5 sm:p-6">
        {activeRideGame === 'monorail' && (
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase text-[#7C3AED]">
                <TrainFront className="h-4 w-4 text-[#EC4899]" />
                Express Monorail · Stop {monorailStop + 1} / 3
              </span>
              <button type="button" onClick={() => unlock('monorail')} className="btn-secondary rounded-lg px-3 py-1 font-mono text-xs">
                Complete &amp; Open Full Panel
              </button>
            </div>
            <h3 className="mt-2 font-serifDisplay text-lg font-bold text-[#2E1065]">
              {experienceData.role} — {experienceData.organization}
            </h3>
            <h4 className="mt-1 font-heading text-base font-bold text-[#7C3AED]">
              {experienceData.missions[monorailStop]?.title}
            </h4>
            <p className="mt-1.5 text-sm text-[#2E1065]">
              {experienceData.missions[monorailStop]?.summary}
            </p>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={monorailStop === 0}
                  onClick={() => setMonorailStop(Math.max(0, monorailStop - 1))}
                  className="btn-secondary rounded-xl px-3.5 py-2 font-heading text-xs font-bold uppercase disabled:opacity-40"
                >
                  Prev Stop
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (monorailStop < 2) setMonorailStop(monorailStop + 1);
                    else unlock('monorail');
                  }}
                  className="btn-primary rounded-xl px-4 py-2 font-heading text-xs font-bold uppercase"
                >
                  {monorailStop < 2 ? 'Next Stop' : 'Finish Ride & Unlock'}
                </button>
              </div>
              <button type="button" onClick={cancelRideGame} className="font-mono text-xs font-semibold text-[#7C3AED] underline">
                Exit Ride
              </button>
            </div>
          </div>
        )}

        {activeRideGame === 'coaster' && (
          <div>
            <div className="flex items-center justify-between">
              <span className="badge-gold inline-flex items-center gap-2 rounded-full px-3 py-0.5 font-mono text-xs font-bold uppercase">
                <Trophy className="h-3.5 w-3.5" />
                Achievement Coaster · Rings: {coasterRings} / 5
              </span>
              <button type="button" onClick={() => unlock('coaster')} className="btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-1 font-mono text-xs">
                <FastForward className="h-3 w-3" />
                Skip
              </button>
            </div>
            <h3 className="mt-2 font-serifDisplay text-lg font-bold text-[#2E1065]">
              Steer Through 5 Glowing Coaster Rings!
            </h3>
            <p className="mt-1 text-xs text-[#2E1065]">
              Click each ring below as the coaster climbs and loops to unlock your medal.
            </p>
            <div className="mt-4 flex flex-wrap justify-center gap-2.5">
              {[0, 1, 2, 3, 4].map((idx) => (
                <button
                  key={idx}
                  type="button"
                  disabled={idx !== coasterRings}
                  onClick={() => {
                    playSound('checkpoint', soundEnabled);
                    if (coasterRings + 1 >= 5) unlock('coaster');
                    else setCoasterRings(coasterRings + 1);
                  }}
                  className={`flex h-12 w-12 items-center justify-center rounded-full border-2 font-mono text-xs font-bold transition ${idx < coasterRings
                    ? 'badge-gold'
                    : idx === coasterRings
                      ? 'btn-primary animate-bounce'
                      : 'border-[#7C3AED]/30 bg-[#FFFAF5] text-[#2E1065] opacity-50'
                    }`}
                >
                  {idx < coasterRings ? '✓' : `#${idx + 1}`}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeRideGame === 'droptower' && (
          <div>
            <div className="flex items-center justify-between">
              <span className="badge-gold inline-flex items-center gap-2 rounded-full px-3 py-0.5 font-mono text-xs font-bold uppercase">
                <HelpCircle className="h-3.5 w-3.5" />
                Drop Tower Quiz · Question {quizIdx + 1} / 3
              </span>
              <button type="button" onClick={() => unlock('droptower')} className="btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-1 font-mono text-xs">
                <FastForward className="h-3 w-3" />
                Skip
              </button>
            </div>
            <h3 className="mt-2 font-serifDisplay text-base font-bold text-[#2E1065]">
              {QUIZ_QUESTIONS[quizIdx].q}
            </h3>
            <div className="mt-3 space-y-2">
              {QUIZ_QUESTIONS[quizIdx].options.map((opt, idx) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => {
                    if (idx === QUIZ_QUESTIONS[quizIdx].answer) {
                      playSound('checkpoint', soundEnabled);
                      if (quizIdx + 1 >= QUIZ_QUESTIONS.length) unlock('droptower');
                      else setQuizIdx(quizIdx + 1);
                    }
                  }}
                  className="block w-full rounded-xl border border-[#7C3AED]/30 bg-[#FFFAF5] px-4 py-2.5 text-left text-xs font-semibold text-[#2E1065] transition hover:border-[#EC4899] hover:bg-[#F5F0FF]"
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>
        )}

        {activeRideGame === 'bumper' && (
          <div>
            <div className="flex items-center justify-between">
              <span className="badge-gold inline-flex items-center gap-2 rounded-full px-3 py-0.5 font-mono text-xs font-bold uppercase">
                <Cpu className="h-3.5 w-3.5" />
                Robot Bumper Arena · Chips: {chipsCollected} / 4
              </span>
              <button type="button" onClick={() => unlock('bumper')} className="btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-1 font-mono text-xs">
                <FastForward className="h-3 w-3" />
                Skip
              </button>
            </div>
            <h3 className="mt-2 font-serifDisplay text-lg font-bold text-[#2E1065]">
              Collect 4 Glowing AI Chips in the Arena!
            </h3>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {[0, 1, 2, 3].map((i) => (
                <button
                  key={i}
                  type="button"
                  disabled={i < chipsCollected}
                  onClick={() => {
                    playSound('checkpoint', soundEnabled);
                    if (chipsCollected + 1 >= 4) unlock('bumper');
                    else setChipsCollected(chipsCollected + 1);
                  }}
                  className={`flex flex-col items-center rounded-xl border p-3 font-mono text-xs font-bold ${i < chipsCollected ? 'badge-gold' : 'btn-primary'
                    }`}
                >
                  <Sparkles className="mb-1 h-4 w-4" />
                  <span>{i < chipsCollected ? 'Collected' : `Chip ${i + 1}`}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {activeRideGame === 'gokart' && (
          <div>
            <div className="flex items-center justify-between">
              <span className="badge-gold inline-flex items-center gap-2 rounded-full px-3 py-0.5 font-mono text-xs font-bold uppercase">
                <Car className="h-3.5 w-3.5" />
                Go-Kart Lap · {Math.min(100, kartProgress)}%
              </span>
              <button type="button" onClick={() => unlock('gokart')} className="btn-secondary inline-flex items-center gap-1 rounded-lg px-3 py-1 font-mono text-xs">
                <FastForward className="h-3 w-3" />
                Skip
              </button>
            </div>
            <h3 className="mt-2 font-serifDisplay text-lg font-bold text-[#2E1065]">
              Boost Around the Track to Finish 1 Lap!
            </h3>
            <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-[#F5F0FF] border border-[#7C3AED]/30">
              <div
                style={{ width: `${kartProgress}%` }}
                className="h-full bg-gradient-to-r from-[#7C3AED] via-[#EC4899] to-[#FBBF24] transition-all"
              />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  playSound('jump', soundEnabled);
                  const next = kartProgress + 34;
                  if (next >= 100) unlock('gokart');
                  else setKartProgress(next);
                }}
                className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 font-heading text-xs font-bold uppercase"
              >
                <Award className="h-4 w-4" />
                Accelerate Checkpoint!
              </button>
              <button type="button" onClick={cancelRideGame} className="font-mono text-xs font-semibold text-[#7C3AED] underline">
                Exit Track
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
