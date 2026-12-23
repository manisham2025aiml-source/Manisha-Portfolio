import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, Github, Sparkles, X } from 'lucide-react';
import { ALL_PORTFOLIO_PROJECTS } from '../data/projects';
import { useGameStore } from '../store/gameStore';

export function ProjectDetailCardBody({ project }) {
  if (!project) return null;
  const githubUrl = project.links?.githubUrl || '';
  const demoUrl = project.links?.demoUrl || '';
  const isCompleted = project.status === 'Completed';

  return (
    <div className="rounded-2xl border border-[#7C3AED]/20 bg-[#FFFAF5] p-5 text-[#2E1065] shadow-sm">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          {project.code && (
            <p className="font-mono text-[11px] font-bold uppercase tracking-widest text-[#7C3AED]">
              {project.code}
            </p>
          )}
          <h3 className="font-serifDisplay text-2xl font-extrabold text-[#2E1065]">
            {project.title}
          </h3>
          {project.subtitle && (
            <p className="mt-0.5 font-heading text-xs font-semibold text-[#7C3AED]">
              {project.subtitle}
            </p>
          )}
        </div>

        <span
          className={`rounded-full border px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider ${
            isCompleted
              ? 'border-[#14B8A6]/50 bg-[#F0FDFA] text-[#0F766E]'
              : 'border-[#FBBF24]/60 bg-[#FFFBEB] text-[#B45309]'
          }`}
        >
          {project.status}
        </span>
      </div>

      <p className="mt-3 text-sm leading-relaxed text-[#2E1065]/90">{project.description}</p>

      {project.uniqueAspect && (
        <div className="mt-3 rounded-xl border border-[#EC4899]/25 bg-[#F5F0FF] px-3.5 py-2.5 text-xs text-[#2E1065]/90">
          <span className="font-bold text-[#EC4899]">Highlight: </span>
          {project.uniqueAspect}
        </div>
      )}

      {Array.isArray(project.features) && project.features.length > 0 && (
        <div className="mt-4">
          <p className="font-heading text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
            Key Features
          </p>
          <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
            {project.features.map((feat, idx) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-[#2E1065]/90">
                <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#EC4899]" />
                <span>{feat}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="mt-4">
        <p className="font-heading text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
          Tech Stack
        </p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {project.tech.map((t) => (
            <span
              key={t}
              className="rounded-lg border border-[#7C3AED]/20 bg-[#F5F0FF] px-2.5 py-1 font-mono text-[11px] font-semibold text-[#2E1065]"
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2.5 border-t border-[#7C3AED]/15 pt-4">
        {githubUrl ? (
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2 font-heading text-xs font-bold"
          >
            <Github className="h-4 w-4 text-[#2E1065]" />
            <span>GitHub Repo</span>
          </a>
        ) : (
          <button
            type="button"
            disabled
            className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-[#7C3AED]/20 bg-[#F5F0FF]/80 px-4 py-2 font-heading text-xs font-bold text-[#2E1065]/50"
          >
            <Github className="h-4 w-4" />
            <span>GitHub • Coming soon</span>
          </button>
        )}

        {demoUrl ? (
          <a
            href={demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 font-heading text-xs font-bold"
          >
            <ExternalLink className="h-4 w-4" />
            <span>Live Demo</span>
          </a>
        ) : (
          <button
            type="button"
            disabled
            className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-[#EC4899]/20 bg-[#FFF1F2]/70 px-4 py-2 font-heading text-xs font-bold text-[#2E1065]/50"
          >
            <ExternalLink className="h-4 w-4" />
            <span>Live Demo • Coming soon</span>
          </button>
        )}
      </div>
    </div>
  );
}

export default function ProjectCardPanel() {
  const screen = useGameStore((s) => s.screen);
  const activeProjectCard = useGameStore((s) => s.activeProjectCard);
  const collectedCards = useGameStore((s) => s.collectedCards);
  const closeProjectCardPanel = useGameStore((s) => s.closeProjectCardPanel);

  const project = ALL_PORTFOLIO_PROJECTS.find((p) => p.id === activeProjectCard);

  return (
    <AnimatePresence>
      {screen === 'panel' && project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#2E1065]/35 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.94, y: 14 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, y: 14 }}
            className="flex max-h-[88vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border-2 border-[#7C3AED]/35 bg-[#FFFAF5] text-[#2E1065] shadow-[0_24px_60px_rgba(46,16,101,0.3)]"
          >
            <div className="flex items-center justify-between border-b border-[#7C3AED]/15 bg-[#F5F0FF] px-6 py-4">
              <div className="flex items-center gap-2.5">
                <Sparkles className="h-5 w-5 text-[#FBBF24]" />
                <span className="font-heading text-sm font-extrabold text-[#2E1065]">
                  Project Memory Card Unlocked ({collectedCards.length}/6)
                </span>
              </div>
              <button
                type="button"
                aria-label="Close Project Card"
                onClick={closeProjectCardPanel}
                className="rounded-xl border border-[#7C3AED]/20 bg-[#FFFAF5] p-2 text-[#2E1065] hover:border-[#EC4899]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              <ProjectDetailCardBody project={project} />
            </div>

            <div className="flex items-center justify-between border-t border-[#7C3AED]/15 bg-[#F5F0FF]/80 px-6 py-3.5">
              <span className="text-xs font-medium text-[#2E1065]/75">
                {collectedCards.length >= 6
                  ? 'All 6 cards found! Follow the gold arrow to the Entrance Hall Exit.'
                  : `Find ${6 - collectedCards.length} more card(s) to unlock the Gold Exit.`}
              </span>
              <button
                type="button"
                onClick={closeProjectCardPanel}
                className="btn-primary rounded-xl px-5 py-2 font-heading text-xs font-bold uppercase tracking-wider"
              >
                Continue Exploring
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
