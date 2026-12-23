import { useEffect, useRef, useState } from 'react';
import { motion, useInView } from 'framer-motion';
import { Award, Code2, ExternalLink, Lock, Terminal } from 'lucide-react';
import { achievementsData } from '../data/achievements';
import { siteConfig } from '../data/config';

function AnimatedCounter({ value, suffix = '' }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, amount: 0.5 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setDisplay(value);
      return;
    }

    let rafId;
    const duration = 1100;
    const start = performance.now();

    const step = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * value));
      if (progress < 1) rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value]);

  return (
    <span ref={ref} className="font-display text-3xl font-extrabold text-[#2E1065] sm:text-4xl">
      {display}
      <span className="text-[#7C3AED]">{suffix}</span>
    </span>
  );
}

export default function CodingProfiles() {
  const { codingProfiles } = achievementsData;
  const leetcodeUrl = siteConfig.codingProfiles.leetcode;
  const skillrackUrl = siteConfig.codingProfiles.skillrack;

  return (
    <section id="coding-profiles" className="relative overflow-hidden py-24 sm:py-28">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mb-12"
        >
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#7C3AED]">
            08 // Training Ground Metrics
          </span>
          <h2 className="mt-2 font-serifDisplay text-3xl font-extrabold tracking-wide text-[#2E1065] sm:text-4xl">
            {codingProfiles.heading}
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5 }}
            className="glass-card glass-card-hover flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-5"
          >
            <div>
              <div className="flex items-center gap-3">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#FBBF24] bg-[#F5F0FF] text-[#2E1065]">
                  <Code2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-serifDisplay text-xl font-bold text-[#2E1065]">
                    {codingProfiles.leetcode.name}
                  </h3>
                  <span className="font-mono text-xs text-[#2E1065]">
                    Algorithmic Problem Solving
                  </span>
                </div>
              </div>

              <div className="mt-8 rounded-2xl border border-[#7C3AED]/30 bg-[#FFFAF5] p-6">
                {codingProfiles.leetcode.stats.map((stat) => (
                  <div key={stat.label}>
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                    <span className="mt-1 block font-mono text-xs uppercase tracking-widest text-[#2E1065]">
                      {stat.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 border-t border-[#F5F0FF] pt-5">
              {leetcodeUrl ? (
                <a
                  href={leetcodeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-heading text-xs font-bold uppercase tracking-wider"
                >
                  <span>Open LeetCode Profile</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  title="Editable in src/data/config.js"
                  className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-[#7C3AED]/30 bg-[#F5F0FF]/60 px-4 py-2.5 font-mono text-xs text-[#2E1065]"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Profile link coming soon</span>
                </button>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="glass-card glass-card-hover flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-7"
          >
            <div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#EC4899]/50 bg-[#F5F0FF] text-[#7C3AED]">
                    <Terminal className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-serifDisplay text-xl font-bold text-[#2E1065]">
                      {codingProfiles.skillrack.name}
                    </h3>
                    <span className="font-mono text-xs text-[#2E1065]">
                      Daily Coding Practice &amp; Certifications
                    </span>
                  </div>
                </div>
                <Award className="hidden h-6 w-6 text-[#FBBF24] sm:block" />
              </div>

              <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
                {codingProfiles.skillrack.stats.map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-[#7C3AED]/30 bg-[#FFFAF5] p-5"
                  >
                    <AnimatedCounter value={stat.value} suffix={stat.suffix} />
                    <span className="mt-1 block font-mono text-[11px] uppercase tracking-wider text-[#2E1065]">
                      {stat.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 border-t border-[#F5F0FF] pt-5">
              {skillrackUrl ? (
                <a
                  href={skillrackUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-heading text-xs font-bold uppercase tracking-wider"
                >
                  <span>Open SkillRack Profile</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              ) : (
                <button
                  type="button"
                  disabled
                  title="Editable in src/data/config.js"
                  className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-[#7C3AED]/30 bg-[#F5F0FF]/60 px-4 py-2.5 font-mono text-xs text-[#2E1065]"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Profile link coming soon</span>
                </button>
              )}
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
