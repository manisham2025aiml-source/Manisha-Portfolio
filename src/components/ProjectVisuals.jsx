import { motion } from 'framer-motion';

/**
 * Light Lavender, White & Sandal animated project illustrations:
 * VARNAM, QueueLess, SignBridge, and PulseWorks AI.
 */
export default function ProjectVisuals({ type }) {
  if (type === 'varnam') {
    return (
      <div className="relative flex h-56 w-full items-center justify-center overflow-hidden rounded-2xl border border-[#7C3AED]/30 bg-[#FFFAF5] p-4">
        <div
          aria-hidden="true"
          className="absolute h-44 w-44 rounded-full bg-[#F5F0FF] blur-2xl"
        />
        <motion.div
          animate={{ scale: [0.9, 1.08, 0.9], opacity: [0.45, 0.85, 0.45] }}
          transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
          className="absolute h-44 w-44 rounded-full border border-dashed border-[#EC4899]"
        />
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
          className="absolute h-36 w-36 rounded-full border border-[#EC4899]/50 border-t-[#7C3AED]"
        />

        <svg viewBox="0 0 180 140" className="relative z-10 h-40 w-48">
          <defs>
            <linearGradient id="potGradLight" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="55%" stopColor="#EC4899" />
              <stop offset="100%" stopColor="#7C3AED" />
            </linearGradient>
          </defs>
          <ellipse cx="90" cy="116" rx="46" ry="9" fill="none" stroke="#EC4899" strokeWidth="1.5" />
          <ellipse cx="90" cy="116" rx="30" ry="5" fill="rgba(253,186,116,0.45)" />

          <path
            d="M72 34 L108 34 L102 48 C120 58 124 88 106 108 L74 108 C56 88 60 58 78 48 Z"
            fill="url(#potGradLight)"
            fillOpacity="0.88"
            stroke="#2E1065"
            strokeWidth="1.4"
          />
          <path d="M67 74 Q90 83 113 74" fill="none" stroke="#FFFFFF" strokeWidth="1.5" strokeDasharray="3 2" />
          <path d="M68 85 Q90 94 112 85" fill="none" stroke="#F5F0FF" strokeWidth="1.3" />

          <rect x="126" y="48" width="26" height="36" rx="4" fill="#FFFFFF" stroke="#7C3AED" strokeWidth="1.5" />
          <circle cx="139" cy="60" r="3" fill="#7C3AED" />
          <path d="M132 70 H146 M132 75 H142" stroke="#EC4899" strokeWidth="1.4" />
          <motion.path
            d="M116 58 Q121 66 116 74"
            fill="none"
            stroke="#7C3AED"
            strokeWidth="1.6"
            animate={{ opacity: [0.25, 1, 0.25] }}
            transition={{ duration: 1.4, repeat: Infinity }}
          />
        </svg>

        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between font-mono text-[10px] font-semibold text-[#2E1065]">
          <span>ESP32 · RC522 UID</span>
          <span className="rounded border border-[#EC4899] bg-[#F5F0FF] px-2 py-0.5">
            AUTH RING ACTIVE
          </span>
        </div>
      </div>
    );
  }

  if (type === 'queueless') {
    return (
      <div className="relative flex h-56 w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#F5F0FF] bg-[#FFFAF5] p-4">
        <div className="relative z-10 flex items-center justify-between">
          <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#7C3AED]">
            CAMPUS QUEUE HUD
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EC4899]/50 bg-[#F5F0FF] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#2E1065]">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#7C3AED]" />
            TOKEN SYNC
          </span>
        </div>

        <div className="relative z-10 my-auto grid grid-cols-12 items-center gap-3">
          <div className="col-span-7 space-y-2">
            {[
              { token: 'T-042', service: 'Fees Counter', state: 'Now Serving' },
              { token: 'T-043', service: 'Doc Verify', state: 'Next Up' },
              { token: 'T-044', service: 'Canteen', state: 'Queued' },
            ].map((row, idx) => (
              <motion.div
                key={row.token}
                animate={{ x: [0, idx === 0 ? 4 : 0, 0] }}
                transition={{ duration: 2.5, repeat: Infinity, delay: idx * 0.3 }}
                className={`flex items-center justify-between rounded-xl border px-2.5 py-1.5 text-[11px] ${idx === 0
                    ? 'border-[#7C3AED] bg-[#F5F0FF] text-[#2E1065]'
                    : 'border-[#7C3AED]/30 bg-white text-[#2E1065]'
                  }`}
              >
                <span className="font-mono font-bold">{row.token}</span>
                <span className="truncate px-1 text-[10px] text-[#2E1065]">{row.service}</span>
                <span className="font-mono text-[9px] font-semibold text-[#7C3AED]">{row.state}</span>
              </motion.div>
            ))}
          </div>

          <div className="col-span-5 flex flex-col items-center justify-center">
            <div className="relative flex h-24 w-24 items-center justify-center">
              <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
                <circle cx="50" cy="50" r="40" fill="none" stroke="#F5F0FF" strokeWidth="6" />
                <motion.circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#7C3AED"
                  strokeWidth="6"
                  strokeLinecap="round"
                  strokeDasharray="251"
                  animate={{ strokeDashoffset: [180, 70, 180] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                />
              </svg>
              <div className="absolute text-center">
                <span className="block font-display text-sm font-bold text-[#2E1065]">#042</span>
                <span className="block font-mono text-[8px] font-semibold text-[#7C3AED]">QR + OTP</span>
              </div>
            </div>
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between font-mono text-[10px] text-[#2E1065]">
          <span>Priority Routing</span>
          <span>PWA Ready</span>
        </div>
      </div>
    );
  }

  if (type === 'signbridge') {
    const landmarks = [
      [88, 102],
      [74, 92],
      [66, 80],
      [58, 68],
      [52, 56],
      [80, 68],
      [78, 50],
      [77, 36],
      [76, 24],
      [90, 66],
      [90, 46],
      [90, 32],
      [90, 20],
      [100, 68],
      [102, 50],
      [103, 37],
      [104, 26],
      [109, 75],
      [114, 60],
      [118, 49],
      [121, 39],
    ];

    const bones = [
      [0, 1], [1, 2], [2, 3], [3, 4],
      [0, 5], [5, 6], [6, 7], [7, 8],
      [0, 9], [9, 10], [10, 11], [11, 12],
      [0, 13], [13, 14], [14, 15], [15, 16],
      [0, 17], [17, 18], [18, 19], [19, 20],
      [5, 9], [9, 13], [13, 17],
    ];

    return (
      <div className="relative flex h-56 w-full items-center justify-center overflow-hidden rounded-2xl border border-[#F5F0FF] bg-[#FFFAF5] p-4">
        <svg viewBox="0 0 180 125" className="relative z-10 h-44 w-full">
          <circle cx="92" cy="64" r="46" fill="#F5F0FF" fillOpacity="0.45" stroke="#EC4899" strokeDasharray="4 3" />
          {bones.map(([a, b], i) => (
            <line
              key={i}
              x1={landmarks[a][0]}
              y1={landmarks[a][1]}
              x2={landmarks[b][0]}
              y2={landmarks[b][1]}
              stroke="#7C3AED"
              strokeWidth="1.6"
              strokeOpacity="0.75"
            />
          ))}
          {landmarks.map(([x, y], i) => (
            <motion.circle
              key={i}
              cx={x}
              cy={y}
              r={i === 0 ? 3.2 : 2.3}
              fill={i % 2 === 0 ? '#2E1065' : '#FBBF24'}
              animate={{ opacity: [0.65, 1, 0.65] }}
              transition={{ duration: 1.8, repeat: Infinity, delay: i * 0.05 }}
            />
          ))}

          <g transform="translate(132, 22)">
            <rect width="34" height="22" rx="5" fill="#FFFFFF" stroke="#7C3AED" />
            <text x="17" y="14" textAnchor="middle" fill="#2E1065" fontSize="8" fontFamily="monospace">
              A·B·C
            </text>
          </g>
          <g transform="translate(14, 22)">
            <rect width="38" height="22" rx="5" fill="#F5F0FF" stroke="#EC4899" />
            <text x="19" y="14" textAnchor="middle" fill="#2E1065" fontSize="8" fontFamily="monospace">
              TEXT⇄
            </text>
          </g>
        </svg>

        <div className="absolute bottom-2.5 left-3 right-3 flex items-center justify-between font-mono text-[10px] font-semibold text-[#2E1065]">
          <span>MediaPipe 21-Point Landmarks</span>
          <span>SVG Glyphs</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-56 w-full flex-col justify-between overflow-hidden rounded-2xl border border-[#7C3AED]/30 bg-[#FFFAF5] p-4">
      <div className="relative z-10 flex items-center justify-between">
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-[#7C3AED]">
          PULSEWORKS WORKSPACE
        </span>
        <span className="rounded-full border border-[#EC4899] bg-[#F5F0FF] px-2 py-0.5 font-mono text-[9px] font-semibold text-[#2E1065]">
          ERROR BOUNDARY SAFE
        </span>
      </div>

      <div className="relative z-10 my-auto grid grid-cols-12 items-end gap-3">
        <div className="col-span-6 space-y-2">
          {['Task Pipeline', 'Axios Allowlist', 'Analytics View'].map((task, i) => (
            <motion.div
              key={task}
              animate={{ opacity: [0.75, 1, 0.75] }}
              transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.4 }}
              className="flex items-center justify-between rounded-lg border border-[#F5F0FF] bg-white px-2.5 py-1.5 text-[10px] font-medium text-[#2E1065]"
            >
              <span>{task}</span>
              <span className="h-1.5 w-1.5 rounded-full bg-[#7C3AED]" />
            </motion.div>
          ))}
        </div>
        <div className="col-span-6 flex h-24 items-end justify-around rounded-xl border border-[#7C3AED]/30 bg-[#F5F0FF]/60 px-2 pb-2 pt-4">
          {[45, 72, 58, 88, 66].map((h, i) => (
            <motion.div
              key={i}
              initial={{ height: '25%' }}
              animate={{ height: [`${h - 14}%`, `${h}%`, `${h - 10}%`] }}
              transition={{ duration: 2.8, repeat: Infinity, delay: i * 0.2 }}
              className="w-2.5 rounded-t bg-gradient-to-t from-[#7C3AED] to-[#EC4899]"
            />
          ))}
        </div>
      </div>

      <div className="relative z-10 flex items-center justify-between font-mono text-[10px] text-[#2E1065]">
        <span>React Router · Axios</span>
        <span>Multi-Page UI</span>
      </div>
    </div>
  );
}
