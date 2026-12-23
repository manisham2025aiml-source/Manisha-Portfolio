import { PARK_ATTRACTIONS } from '../data/parkData';
import { useGameStore } from './store';

export default function Minimap() {
  const playerPos = useGameStore((s) => s.playerPos);
  const zone = useGameStore((s) => s.zone);
  const badges = useGameStore((s) => s.badges);

  if (zone === 'haunted') {
    const px = Math.max(8, Math.min(92, 50 + (playerPos[0] / 20) * 42));
    const pz = Math.max(8, Math.min(92, 50 + (playerPos[2] / 20) * 42));
    return (
      <div className="glass-card relative h-28 w-28 overflow-hidden rounded-2xl border-2 border-[#34D399] bg-[#2E1065]/90 p-1">
        <span className="absolute left-1.5 top-1 font-mono text-[8px] font-bold text-[#FFFAF5]">
          MANOR RADAR
        </span>
        <span
          style={{ left: `${px}%`, top: `${pz}%` }}
          className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#FFFAF5] bg-[#FBBF24]"
        />
      </div>
    );
  }

  const px = Math.max(6, Math.min(94, 50 + (playerPos[0] / 48) * 44));
  const pz = Math.max(6, Math.min(94, 52 + (playerPos[2] / 52) * 42));

  return (
    <div className="glass-card relative hidden h-28 w-28 overflow-hidden rounded-2xl sm:block">
      <div className="absolute inset-0 hud-grid opacity-80" />
      {PARK_ATTRACTIONS.map((a) => (
        <span
          key={a.id}
          style={{ left: `${a.mapX}%`, top: `${a.mapY}%` }}
          className={`absolute h-1.5 w-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full ${badges.includes(a.id) ? 'bg-[#FBBF24]' : 'bg-[#EC4899]'
            }`}
        />
      ))}
      <span
        style={{ left: `${px}%`, top: `${pz}%` }}
        className="absolute h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#FFFAF5] bg-[#7C3AED] shadow"
      />
    </div>
  );
}
