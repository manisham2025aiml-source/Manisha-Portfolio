import { useState } from 'react';
import { motion } from 'framer-motion';
import { Brain, Cpu, Lightbulb, Sparkles } from 'lucide-react';
import { profileData } from '../data/profile';
import { siteConfig } from '../data/config';

const ICON_MAP = {
  '01': Brain,
  '02': Sparkles,
  '03': Lightbulb,
};

function TiltCard({ card, index }) {
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const Icon = ICON_MAP[card.id] || Brain;

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rotateX: -y * 10, rotateY: x * 10 });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.25 }}
      transition={{ duration: 0.5, delay: index * 0.12 }}
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rotateX: 0, rotateY: 0 })}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rotateX}deg) rotateY(${tilt.rotateY}deg)`,
        transition: 'transform 0.18s ease-out',
      }}
      className="glass-card glass-card-hover group relative overflow-hidden rounded-2xl p-6"
    >
      <div className="relative z-10 flex items-start justify-between">
        <span className="inline-flex items-center rounded-lg border border-[#EC4899]/50 bg-[#F5F0FF] px-2.5 py-1 font-mono text-xs font-bold tracking-widest text-[#2E1065]">
          {card.id}
        </span>
        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#7C3AED]/30 bg-[#FFFAF5] text-[#7C3AED] transition group-hover:scale-105">
          <Icon className="h-5 w-5" />
        </div>
      </div>

      <h3 className="relative z-10 mt-5 font-display text-xl font-bold tracking-wide text-[#2E1065]">
        {card.title}
      </h3>
      <p className="relative z-10 mt-2.5 text-sm leading-relaxed text-[#2E1065]">
        {card.description}
      </p>
    </motion.div>
  );
}

const LAVENDER_DOTS = Array.from({ length: 14 }, (_, i) => ({
  id: i,
  left: `${6 + ((i * 19) % 88)}%`,
  top: `${10 + ((i * 23) % 80)}%`,
  delay: (i % 5) * 0.45,
  size: i % 3 === 0 ? 7 : 5,
}));

export default function About() {
  return (
    <section id="about" className="relative overflow-hidden py-24 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(237,228,251,0.75),transparent_62%)]"
      />
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        {LAVENDER_DOTS.map((dot) => (
          <motion.span
            key={dot.id}
            animate={{ y: [0, -14, 0], opacity: [0.35, 0.75, 0.35] }}
            transition={{ duration: 4.5, repeat: Infinity, delay: dot.delay, ease: 'easeInOut' }}
            style={{ left: dot.left, top: dot.top, width: dot.size, height: dot.size }}
            className="absolute rounded-full bg-[#EC4899]/70"
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.55 }}
          className="mb-12"
        >
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#7C3AED]">
            01 // Core Identity
          </span>
          <h2 className="mt-2 font-serifDisplay text-3xl font-extrabold tracking-wide text-[#2E1065] sm:text-4xl">
            {profileData.about.heading}
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="glass-card relative overflow-hidden rounded-3xl p-6 sm:p-8 lg:col-span-8"
          >
            <div className="space-y-4 text-base leading-relaxed text-[#2E1065] sm:text-lg">
              {profileData.about.paragraphs.map((para, idx) => (
                <p key={idx}>{para}</p>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#7C3AED]/30 pt-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#EC4899]/50 bg-[#F5F0FF] px-3.5 py-1.5 font-mono text-xs font-medium text-[#2E1065]">
                <Cpu className="h-3.5 w-3.5 text-[#7C3AED]" />
                Software + Hardware (ESP32 / RFID)
              </span>
              <span className="inline-flex items-center rounded-full border border-[#EC4899] bg-[#F5F0FF] px-3.5 py-1.5 font-mono text-xs font-medium text-[#2E1065]">
                Sri Eshwar College of Engineering · 2025–2029
              </span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="flex items-center justify-center lg:col-span-4"
          >
            <div className="relative flex h-60 w-60 items-center justify-center sm:h-64 sm:w-64">
              <div className="animate-spin-slow absolute inset-0 rounded-full border-2 border-dashed border-[#EC4899]" />
              <div className="animate-spin-reverse absolute inset-4 rounded-full border border-[#EC4899]" />
              <div className="animate-pulse-ring absolute inset-8 rounded-full border border-[#F5F0FF] bg-[#F5F0FF]/50" />

              {siteConfig.photoUrl ? (
                <img
                  src={siteConfig.photoUrl}
                  alt="Manisha M"
                  className="relative z-10 h-40 w-40 rounded-full border-2 border-[#7C3AED] object-cover shadow-soft-purple"
                />
              ) : (
                <div className="relative z-10 flex h-40 w-40 flex-col items-center justify-center rounded-full border-2 border-[#7C3AED]/30 bg-white text-center shadow-soft-purple">
                  <span className="font-display text-3xl font-extrabold tracking-widest text-[#2E1065]">
                    MM
                  </span>
                  <span className="mt-1 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#7C3AED]">
                    AI &amp; ML · IoT
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
          {profileData.about.cards.map((card, idx) => (
            <TiltCard key={card.id} card={card} index={idx} />
          ))}
        </div>
      </div>
    </section>
  );
}
