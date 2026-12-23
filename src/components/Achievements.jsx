import { motion } from 'framer-motion';
import { Flame, MapPin, Medal, Shield, Trophy } from 'lucide-react';
import { achievementsData } from '../data/achievements';

export default function Achievements() {
  return (
    <section id="achievements" className="relative overflow-hidden py-24 sm:py-28">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mb-12"
        >
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#7C3AED]">
            07 // Hall of Honor
          </span>
          <h2 className="mt-2 font-serifDisplay text-3xl font-extrabold tracking-wide text-[#2E1065] sm:text-4xl">
            {achievementsData.heading}
          </h2>
          <p className="mt-3 max-w-2xl text-sm text-[#2E1065] sm:text-base">
            {achievementsData.subtitle}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {achievementsData.achievements.map((item, idx) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className={`glass-card glass-card-hover relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 ${
                item.highlight ? 'border-[#FBBF24]' : 'border-[#7C3AED]/30'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-widest ${
                      item.highlight
                        ? 'border-[#FBBF24] bg-[#F5F0FF] text-[#2E1065]'
                        : 'border-[#EC4899]/50 bg-[#F5F0FF] text-[#2E1065]'
                    }`}
                  >
                    {item.highlight ? (
                      <Trophy className="h-3.5 w-3.5 text-[#FBBF24]" />
                    ) : (
                      <Shield className="h-3.5 w-3.5 text-[#7C3AED]" />
                    )}
                    {item.badge}
                  </span>

                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-full border ${
                      item.highlight
                        ? 'border-[#FBBF24] bg-[#F5F0FF] text-[#2E1065]'
                        : 'border-[#EC4899]/50 bg-[#F5F0FF] text-[#7C3AED]'
                    }`}
                  >
                    <Medal className="h-5 w-5" />
                  </div>
                </div>

                <h3 className="mt-5 font-serifDisplay text-xl font-bold text-[#2E1065]">{item.title}</h3>
                <p className="mt-2 flex items-center gap-1.5 font-mono text-xs font-medium text-[#7C3AED]">
                  <MapPin className="h-3.5 w-3.5 shrink-0" />
                  <span>{item.venue}</span>
                </p>
                <p className="mt-3 text-sm leading-relaxed text-[#2E1065]">{item.detail}</p>
              </div>
            </motion.div>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="glass-card mt-8 rounded-3xl border border-[#7C3AED]/30 p-6 sm:p-7"
        >
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#FBBF24] bg-[#F5F0FF] text-[#2E1065]">
                <Flame className="h-5 w-5 text-[#7C3AED]" />
              </div>
              <div>
                <h3 className="font-display text-lg font-bold tracking-wide text-[#2E1065]">
                  HACKATHON PARTICIPATION
                </h3>
                <p className="text-xs text-[#2E1065]">
                  Collaborative problem-solving &amp; rapid prototyping events
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {achievementsData.hackathons.map((hack) => (
                <div
                  key={hack.id}
                  className="rounded-2xl border border-[#7C3AED]/30 bg-[#FFFAF5] px-4 py-2.5"
                >
                  <span className="block font-heading text-sm font-bold text-[#2E1065]">
                    {hack.title}
                  </span>
                  <span className="block font-mono text-[10px] font-medium text-[#7C3AED]">
                    {hack.organizer}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
