import { motion } from 'framer-motion';
import { Award, BookOpen, CheckCircle2, Sparkles } from 'lucide-react';
import { certificationsData } from '../data/certifications';

export default function Certifications() {
  return (
    <section id="certifications" className="relative overflow-hidden py-24 sm:py-28">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mb-12"
        >
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#7C3AED]">
            06 // Knowledge Archive
          </span>
          <h2 className="mt-2 font-serifDisplay text-3xl font-extrabold tracking-wide text-[#2E1065] sm:text-4xl">
            {certificationsData.heading}
          </h2>
        </motion.div>

        <div>
          <h3 className="mb-5 flex items-center gap-2 font-heading text-lg font-bold uppercase tracking-widest text-[#2E1065]">
            <Award className="h-5 w-5 text-[#7C3AED]" />
            <span>Certifications</span>
          </h3>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {certificationsData.certifications.map((cert, idx) => (
              <motion.div
                key={cert.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.08 }}
                className="glass-card glass-card-hover relative overflow-hidden rounded-3xl p-6"
              >
                <div className="relative z-10 flex items-start justify-between gap-3">
                  <span className="rounded-full border border-[#EC4899]/50 bg-[#F5F0FF] px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider text-[#2E1065]">
                    {cert.type}
                  </span>
                  <Sparkles className="h-4 w-4 text-[#FBBF24]" />
                </div>

                <h4 className="relative z-10 mt-4 font-serifDisplay text-lg font-bold leading-snug text-[#2E1065]">
                  {cert.title}
                </h4>
                <p className="relative z-10 mt-1.5 font-heading text-sm font-semibold text-[#7C3AED]">
                  {cert.issuer}
                </p>

                {cert.modules.length > 0 && (
                  <ul className="relative z-10 mt-4 space-y-2 border-t border-[#F5F0FF] pt-4">
                    {cert.modules.map((mod) => (
                      <li key={mod} className="flex items-start gap-2 text-xs text-[#2E1065]">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7C3AED]" />
                        <span>{mod}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </motion.div>
            ))}
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="mt-12"
        >
          <h3 className="mb-5 flex items-center gap-2 font-heading text-lg font-bold uppercase tracking-widest text-[#2E1065]">
            <BookOpen className="h-5 w-5 text-[#7C3AED]" />
            <span>Training &amp; Courses</span>
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {certificationsData.trainings.map((course, idx) => (
              <motion.div
                key={course.id}
                initial={{ opacity: 0, scale: 0.96 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.05 }}
                className="glass-card glass-card-hover flex flex-col justify-between rounded-2xl p-5"
              >
                <h4 className="font-heading text-base font-bold text-[#2E1065]">{course.title}</h4>
                <p className="mt-2 font-mono text-xs font-semibold text-[#7C3AED]">{course.issuer}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
