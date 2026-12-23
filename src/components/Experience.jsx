import { useState } from 'react';
import { motion } from 'framer-motion';
import { Briefcase, Calendar, FileCheck2, ShieldCheck, Terminal } from 'lucide-react';
import { experienceData } from '../data/experience';

export default function Experience() {
  const [activeMission, setActiveMission] = useState(0);

  return (
    <section id="experience" className="relative overflow-hidden py-24 sm:py-28">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mb-12"
        >
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#7C3AED]">
            04 // Innovation Lab
          </span>
          <h2 className="mt-2 font-serifDisplay text-3xl font-extrabold tracking-wide text-[#2E1065] sm:text-4xl">
            {experienceData.heading}
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.6 }}
          className="glass-card relative overflow-hidden rounded-3xl border border-[#7C3AED]/30 p-6 sm:p-8"
        >
          <div className="flex flex-col justify-between gap-4 border-b border-[#F5F0FF] pb-6 md:flex-row md:items-center">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#FBBF24] bg-[#F5F0FF] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#2E1065]">
                <Briefcase className="h-3.5 w-3.5 text-[#7C3AED]" />
                <span>Verified Internship</span>
              </div>
              <h3 className="mt-3 font-serifDisplay text-2xl font-extrabold text-[#2E1065] sm:text-3xl">
                {experienceData.role}
              </h3>
              <p className="mt-1 font-heading text-base font-semibold text-[#7C3AED]">
                {experienceData.organization}
              </p>
            </div>

            <div className="flex flex-col items-start gap-2 md:items-end">
              <span className="inline-flex items-center gap-2 rounded-xl border border-[#EC4899] bg-[#FFFAF5] px-4 py-2 font-mono text-xs font-semibold text-[#2E1065]">
                <Calendar className="h-4 w-4 text-[#7C3AED]" />
                {experienceData.duration}
              </span>
              <span className="font-mono text-[11px] text-[#2E1065]">
                Selection via Certification Process
              </span>
            </div>
          </div>

          <p className="mt-5 text-sm leading-relaxed text-[#2E1065] sm:text-base">
            {experienceData.selectionNote}
          </p>

          <div className="mt-7 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {experienceData.missions.map((mission, idx) => {
              const isSelected = activeMission === idx;
              return (
                <motion.button
                  key={mission.id}
                  type="button"
                  onClick={() => setActiveMission(idx)}
                  whileHover={{ y: -4 }}
                  className={`group flex flex-col justify-between rounded-2xl border p-5 text-left transition-all duration-300 ${isSelected
                    ? 'border-[#7C3AED] bg-[#F5F0FF]/70 shadow-soft-purple'
                    : 'border-[#7C3AED]/30 bg-[#FFFAF5] hover:border-[#EC4899]'
                    }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold tracking-widest text-[#7C3AED]">
                        {mission.id}
                      </span>
                      <Terminal className="h-4 w-4 text-[#7C3AED] transition-transform group-hover:scale-110" />
                    </div>
                    <h4 className="mt-3 font-display text-lg font-bold text-[#2E1065]">
                      {mission.title}
                    </h4>
                    <p className="mt-2.5 text-sm leading-relaxed text-[#2E1065]">
                      {mission.summary}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-1.5 border-t border-[#7C3AED]/30 pt-3.5">
                    {mission.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md border border-[#7C3AED]/30 bg-white px-2 py-0.5 font-mono text-[10px] font-medium text-[#2E1065]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </motion.button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#7C3AED]/30 bg-[#F5F0FF]/60 p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <FileCheck2 className="mt-0.5 h-5 w-5 shrink-0 text-[#7C3AED]" />
              <p className="text-xs leading-relaxed text-[#2E1065] sm:text-sm">
                <span className="font-semibold text-[#7C3AED]">Also Delivered: </span>
                {experienceData.additionalDelivery}
              </p>
            </div>
            <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-[#EC4899]/50 bg-[#F5F0FF] px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#2E1065] sm:self-center">
              <ShieldCheck className="h-3.5 w-3.5 text-[#7C3AED]" />
              HTML/CSS Package
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
