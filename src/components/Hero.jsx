import { motion } from 'framer-motion';
import { ArrowDown, Compass, Download, Mail, Sparkles } from 'lucide-react';
import ThreeScene from './ThreeScene';
import { profileData } from '../data/profile';
import { siteConfig } from '../data/config';

export default function Hero() {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center overflow-hidden pt-24 pb-16 sm:pt-28"
    >
      <div aria-hidden="true" className="hud-grid pointer-events-none absolute inset-0 opacity-65" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-32 top-24 h-96 w-96 rounded-full bg-[#F5F0FF] blur-[110px]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-24 bottom-12 h-96 w-96 rounded-full bg-[#F5F0FF] blur-[110px]"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:gap-8 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, ease: 'easeOut' }}
          className="relative z-20 rounded-3xl border border-[#7C3AED]/30 bg-white/75 p-6 backdrop-blur-md sm:p-8 lg:col-span-7 lg:border-none lg:bg-transparent lg:p-0 lg:backdrop-blur-none"
        >
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.15, duration: 0.5 }}
            className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#EC4899]/50 bg-[#F5F0FF] px-4 py-1.5"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#7C3AED]" />
            <span className="font-mono text-xs font-semibold tracking-[0.22em] text-[#2E1065]">
              {profileData.greeting}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.6 }}
            className="font-serifDisplay text-4xl font-extrabold tracking-tight text-[#2E1065] sm:text-5xl md:text-6xl lg:text-7xl"
          >
            <span className="text-gradient-cosmic">{profileData.name}</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35, duration: 0.55 }}
            className="mt-4 font-heading text-lg font-semibold tracking-wide text-[#2E1065] sm:text-xl md:text-2xl"
          >
            {profileData.title}
          </motion.p>

          <motion.p
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.45, duration: 0.55 }}
            className="mt-5 max-w-2xl text-base leading-relaxed text-[#2E1065] sm:text-lg"
          >
            {profileData.heroSummary}
          </motion.p>

          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.55, duration: 0.5 }}
            className="mt-4 inline-flex items-center gap-2 border-l-2 border-[#FBBF24] pl-3 font-mono text-xs font-medium tracking-wide text-[#2E1065] sm:text-sm"
          >
            &ldquo;{profileData.tagline}&rdquo;
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65, duration: 0.55 }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <button
              type="button"
              onClick={() => scrollTo('projects')}
              className="btn-primary group inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 font-heading text-sm font-bold uppercase tracking-wider"
            >
              <Compass className="h-4 w-4 transition-transform group-hover:rotate-45" />
              <span>Explore My Universe</span>
            </button>

            <a
              href={siteConfig.resumePath}
              download={siteConfig.resumeFileName}
              className="btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-3.5 font-heading text-sm font-bold uppercase tracking-wider"
            >
              <Download className="h-4 w-4 text-[#7C3AED]" />
              <span>Download Resume</span>
            </a>

            <button
              type="button"
              onClick={() => scrollTo('contact')}
              className="inline-flex items-center gap-2 rounded-xl border border-[#EC4899]/50 bg-[#F5F0FF] px-5 py-3.5 font-heading text-sm font-bold uppercase tracking-wider text-[#2E1065] transition hover:bg-white"
            >
              <Mail className="h-4 w-4 text-[#7C3AED]" />
              <span>Let&apos;s Connect</span>
            </button>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.78, duration: 0.5 }}
            className="mt-8 grid max-w-xl grid-cols-3 gap-3 border-t border-[#7C3AED]/30 pt-5"
          >
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-widest text-[#2E1065]">
                Degree
              </span>
              <span className="mt-0.5 block font-heading text-xs font-semibold text-[#2E1065] sm:text-sm">
                B.E. CSE (AI &amp; ML)
              </span>
            </div>
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-widest text-[#2E1065]">
                Experience
              </span>
              <span className="mt-0.5 block font-heading text-xs font-semibold text-[#7C3AED] sm:text-sm">
                InAmigos Intern
              </span>
            </div>
            <div>
              <span className="block font-mono text-[10px] uppercase tracking-widest text-[#2E1065]">
                Focus
              </span>
              <span className="mt-0.5 block font-heading text-xs font-semibold text-[#2E1065] sm:text-sm">
                AI/ML · IoT · React
              </span>
            </div>
          </motion.div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.25, duration: 0.8 }}
          className="relative flex h-[340px] items-center justify-center sm:h-[420px] lg:col-span-5 lg:h-[500px]"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-3 rounded-3xl border border-[#7C3AED]/30 bg-white/45 shadow-soft-purple"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-5 top-5 hidden items-center gap-2 rounded-lg border border-[#F5F0FF] bg-white/90 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-widest text-[#7C3AED] sm:flex"
          >
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#7C3AED]" />
            <span>CORE // INTERACTIVE 3D</span>
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-5 right-5 hidden rounded-lg border border-[#7C3AED]/30 bg-white/90 px-3 py-1.5 font-mono text-[10px] font-semibold tracking-widest text-[#2E1065] sm:block"
          >
            SECE · 2025–2029
          </div>

          <div className="h-full w-full">
            <ThreeScene />
          </div>
        </motion.div>
      </div>

      <motion.button
        type="button"
        onClick={() => scrollTo('about')}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1, y: [0, 7, 0] }}
        transition={{ delay: 1, duration: 2, repeat: Infinity }}
        aria-label="Scroll to About section"
        className="absolute bottom-6 left-1/2 z-20 hidden -translate-x-1/2 flex-col items-center gap-1.5 text-[#2E1065] transition hover:text-[#7C3AED] sm:flex"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.25em]">Scroll</span>
        <ArrowDown className="h-4 w-4" />
      </motion.button>
    </section>
  );
}
