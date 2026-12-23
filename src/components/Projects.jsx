import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, ExternalLink, Github, Lock, Sparkles, X } from 'lucide-react';
import { featuredProjects, moreProjects } from '../data/projects';
import ProjectCard from './ProjectCard';
import ProjectVisuals from './ProjectVisuals';

export default function Projects() {
  const [selectedProject, setSelectedProject] = useState(null);

  return (
    <section id="projects" className="relative overflow-hidden py-24 sm:py-28">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mb-12 flex flex-col justify-between gap-4 md:flex-row md:items-end"
        >
          <div>
            <span className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#7C3AED]">
              03 // Multiverse Gateways
            </span>
            <h2 className="mt-2 font-serifDisplay text-3xl font-extrabold tracking-wide text-[#2E1065] sm:text-4xl">
              PROJECTS FROM MY MULTIVERSE
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#2E1065] sm:text-base">
              Real-world IoT hardware, accessibility engineering, campus systems, and React productivity tools.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 self-start rounded-full border border-[#FBBF24] bg-[#F5F0FF] px-4 py-2 font-mono text-xs font-semibold text-[#2E1065]">
            <span className="h-2 w-2 rounded-full bg-[#7C3AED]" />
            <span>4 Featured Builds · 2 Additional Projects</span>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 gap-7 lg:grid-cols-2">
          {featuredProjects.map((project, idx) => (
            <ProjectCard
              key={project.id}
              project={project}
              index={idx}
              onInspect={setSelectedProject}
            />
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.5 }}
          className="mt-14"
        >
          <div className="mb-6 flex items-center gap-3">
            <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#EC4899] to-transparent" />
            <h3 className="font-display text-sm font-bold uppercase tracking-[0.25em] text-[#7C3AED]">
              MORE PROJECTS
            </h3>
            <span className="h-px flex-1 bg-gradient-to-r from-transparent via-[#EC4899] to-transparent" />
          </div>

          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {moreProjects.map((item) => {
              const hasGithub = Boolean(item.links?.githubUrl);
              const hasDemo = Boolean(item.links?.demoUrl);
              return (
                <div
                  key={item.id}
                  className="glass-card glass-card-hover flex flex-col justify-between rounded-2xl p-6"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-serifDisplay text-lg font-bold text-[#2E1065]">{item.title}</h4>
                      <span className="rounded-full border border-[#EC4899]/50 bg-[#F5F0FF] px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase text-[#2E1065]">
                        {item.status}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-relaxed text-[#2E1065]">
                      {item.description}
                    </p>
                    <div className="mt-4 flex flex-wrap gap-1.5">
                      {item.tech.map((t) => (
                        <span
                          key={t}
                          className="rounded-lg border border-[#7C3AED]/30 bg-[#FFFAF5] px-2.5 py-1 font-mono text-[11px] font-medium text-[#2E1065]"
                        >
                          {t}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-2.5 border-t border-[#F5F0FF] pt-4">
                    {hasGithub ? (
                      <a
                        href={item.links.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-primary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs"
                      >
                        <Github className="h-3.5 w-3.5" />
                        GitHub
                      </a>
                    ) : (
                      <button
                        type="button"
                        disabled
                        className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-lg border border-[#7C3AED]/30 bg-[#F5F0FF]/60 px-3 py-1.5 font-mono text-[11px] text-[#2E1065]"
                      >
                        <Lock className="h-3 w-3" />
                        GitHub: Coming soon
                      </button>
                    )}
                    {hasDemo && (
                      <a
                        href={item.links.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-xs"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        Live Demo
                      </a>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>

      <AnimatePresence>
        {selectedProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#2E1065]/25 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.25 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-card relative max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-[#7C3AED]/30 p-6 sm:p-8"
            >
              <button
                type="button"
                onClick={() => setSelectedProject(null)}
                aria-label="Close project details"
                className="btn-secondary absolute right-5 top-5 flex h-9 w-9 items-center justify-center rounded-full"
              >
                <X className="h-4 w-4" />
              </button>

              <span className="font-mono text-xs font-bold uppercase tracking-[0.25em] text-[#7C3AED]">
                {selectedProject.code} · {selectedProject.status}
              </span>
              <h3 className="mt-2 font-serifDisplay text-2xl font-extrabold text-[#2E1065] sm:text-3xl">
                {selectedProject.title}
              </h3>
              <p className="mt-1 font-heading text-sm font-semibold text-[#2E1065]">
                {selectedProject.subtitle}
              </p>

              <div className="mt-5">
                <ProjectVisuals
                  type={selectedProject.visualType}
                  accent={selectedProject.accent}
                />
              </div>

              <p className="mt-5 text-sm leading-relaxed text-[#2E1065]">
                {selectedProject.description}
              </p>

              {selectedProject.uniqueAspect && (
                <div className="mt-4 rounded-2xl border border-[#FBBF24] bg-[#F5F0FF]/70 p-3.5 text-xs leading-relaxed text-[#2E1065]">
                  <span className="font-mono font-bold uppercase tracking-wider text-[#7C3AED]">
                    Unique Aspect:{' '}
                  </span>
                  {selectedProject.uniqueAspect}
                </div>
              )}

              <div className="mt-5">
                <h4 className="font-heading text-sm font-bold uppercase tracking-wider text-[#7C3AED]">
                  Key Features
                </h4>
                <ul className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {selectedProject.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2 text-xs text-[#2E1065]">
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7C3AED]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-5">
                <h4 className="font-heading text-sm font-bold uppercase tracking-wider text-[#2E1065]">
                  Technology Stack
                </h4>
                <div className="mt-2 flex flex-wrap gap-2">
                  {selectedProject.tech.map((t) => (
                    <span
                      key={t}
                      className="inline-flex items-center gap-1 rounded-lg border border-[#7C3AED]/30 bg-[#FFFAF5] px-2.5 py-1 font-mono text-xs font-medium text-[#2E1065]"
                    >
                      <Sparkles className="h-3 w-3 text-[#7C3AED]" />
                      {t}
                    </span>
                  ))}
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[#F5F0FF] pt-5">
                {selectedProject.links?.githubUrl ? (
                  <a
                    href={selectedProject.links.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-heading text-xs font-bold uppercase tracking-wider"
                  >
                    <Github className="h-4 w-4" />
                    View GitHub
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-[#7C3AED]/30 bg-[#F5F0FF]/60 px-4 py-2.5 font-mono text-xs text-[#2E1065]"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    GitHub: Coming soon
                  </button>
                )}

                {selectedProject.links?.demoUrl ? (
                  <a
                    href={selectedProject.links.demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-heading text-xs font-bold uppercase tracking-wider"
                  >
                    <ExternalLink className="h-4 w-4" />
                    Live Demo
                  </a>
                ) : (
                  <button
                    type="button"
                    disabled
                    className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-[#7C3AED]/30 bg-[#F5F0FF]/60 px-4 py-2.5 font-mono text-xs text-[#2E1065]"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    Live Demo: Coming soon
                  </button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
