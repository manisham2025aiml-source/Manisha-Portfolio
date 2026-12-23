import { motion } from 'framer-motion';
import { Award, GraduationCap, MapPin } from 'lucide-react';
import { educationData } from '../data/education';

export default function Education() {
  return (
    <section id="education" className="relative overflow-hidden py-24 sm:py-28">
      <div className="relative z-10 mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mb-12"
        >
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#7C3AED]">
            05 // Academic Timeline
          </span>
          <h2 className="mt-2 font-serifDisplay text-3xl font-extrabold tracking-wide text-[#2E1065] sm:text-4xl">
            {educationData.heading}
          </h2>
        </motion.div>

        <div className="relative pl-8 sm:pl-12">
          <motion.div
            initial={{ scaleY: 0 }}
            whileInView={{ scaleY: 1 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.9, ease: 'easeOut' }}
            style={{ transformOrigin: 'top' }}
            aria-hidden="true"
            className="absolute bottom-4 left-3 top-2 w-0.5 bg-gradient-to-b from-[#7C3AED] via-[#EC4899] to-[#EC4899] sm:left-5"
          />

          <div className="space-y-8">
            {educationData.milestones.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.5, delay: idx * 0.14 }}
                className="relative"
              >
                <span className="absolute -left-[29px] top-6 flex h-6 w-6 items-center justify-center rounded-full border-2 border-[#7C3AED] bg-white sm:-left-[37px]">
                  <span className="h-2 w-2 rounded-full bg-[#7C3AED]" />
                </span>

                <div className="glass-card glass-card-hover rounded-3xl p-6 sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#EC4899]/50 bg-[#F5F0FF] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-wider text-[#2E1065]">
                        <GraduationCap className="h-3.5 w-3.5 text-[#7C3AED]" />
                        {item.period}
                      </span>
                      <h3 className="mt-3 font-serifDisplay text-xl font-bold text-[#2E1065] sm:text-2xl">
                        {item.degree}
                      </h3>
                    </div>

                    <span className="rounded-xl border border-[#7C3AED]/30 bg-[#FFFAF5] px-3 py-1.5 font-mono text-xs font-medium text-[#2E1065]">
                      {item.status}
                    </span>
                  </div>

                  <p className="mt-3 flex items-center gap-2 text-sm font-medium text-[#2E1065]">
                    <MapPin className="h-4 w-4 shrink-0 text-[#7C3AED]" />
                    <span>{item.institution}</span>
                  </p>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F5F0FF] pt-4">
                    <p className="text-sm text-[#2E1065]">{item.detail}</p>
                    {item.score && (
                      <span className="inline-flex items-center gap-1.5 rounded-xl border border-[#FBBF24] bg-[#F5F0FF] px-3.5 py-1.5 font-mono text-xs font-bold text-[#2E1065]">
                        <Award className="h-3.5 w-3.5 text-[#FBBF24]" />
                        Score: {item.score}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
