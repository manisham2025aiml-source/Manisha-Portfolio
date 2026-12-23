import { useState } from 'react';
import { motion } from 'framer-motion';
import { Eye, ExternalLink, Github, Lock, Sparkles } from 'lucide-react';
import ProjectVisuals from './ProjectVisuals';

export default function ProjectCard({ project, index, onInspect }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const { githubUrl, demoUrl, screenshotUrl } = project.links || {};

  const handleMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 7;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * -7;
    setTilt({ x: y, y: x });
  };

  const isCompleted = project.status === 'Completed';

  return (
    <motion.article
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.55, delay: index * 0.08 }}
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ x: 0, y: 0 })}
      style={{
        transform: `perspective(1000px) rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        transition: 'transform 0.18s ease-out',
      }}
      className="glass-card glass-card-hover group relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 sm:p-7"
    >
      <div className="relative z-10">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-bold uppercase tracking-[0.22em] text-[#7C3AED]">
            {project.code}
          </span>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-[10px] font-bold uppercase tracking-wider ${isCompleted
              ? 'border-[#A78BFA] bg-[#EDE4FB] text-[#3B1F6B]'
              : 'border-[#D4A85A] bg-[#F3E7D3] text-[#3B1F6B]'
              }`}
          >
            <span
              className={`h-1.5 w-1.5 rounded-full ${isCompleted ? 'bg-[#7C3AED]' : 'animate-pulse bg-[#D4A85A]'
                }`}
            />
            {project.status}
          </span>
        </div>

        {screenshotUrl ? (
          <div className="overflow-hidden rounded-2xl border border-[#E8D5B7]">
            <img
              src={screenshotUrl}
              alt={`${project.title} preview`}
              className="h-56 w-full object-cover transition duration-500 group-hover:scale-105"
            />
          </div>
        ) : (
          <ProjectVisuals type={project.visualType} accent={project.accent} />
        )}

        <h3 className="mt-5 font-serifDisplay text-2xl font-extrabold tracking-wide text-[#3B1F6B]">
          {project.title}
        </h3>
        <p className="mt-1 font-heading text-sm font-semibold tracking-wide text-[#7C3AED]">
          {project.subtitle}
        </p>

        <p className="mt-3 text-sm leading-relaxed text-[#3B1F6B]">{project.description}</p>

        <ul className="mt-4 space-y-1.5">
          {project.features.slice(0, 4).map((feat) => (
            <li key={feat} className="flex items-start gap-2 text-xs text-[#5B3E8C]">
              <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7C3AED]" />
              <span>{feat}</span>
            </li>
          ))}
        </ul>

        <div className="mt-5 flex flex-wrap gap-1.5">
          {project.tech.map((t) => (
            <span
              key={t}
              className="rounded-lg border border-[#E8D5B7] bg-[#FFFBF5] px-2.5 py-1 font-mono text-[11px] font-medium text-[#3B1F6B]"
            >
              {t}
            </span>
          ))}
        </div>
      </div>

      <div className="relative z-10 mt-6 flex flex-wrap items-center gap-2.5 border-t border-[#EDE4FB] pt-5">
        <button
          type="button"
          onClick={() => onInspect(project)}
          className="btn-primary inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 font-heading text-xs font-bold uppercase tracking-wider"
        >
          <Eye className="h-3.5 w-3.5" />
          <span>View Project</span>
        </button>

        {githubUrl ? (
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 font-heading text-xs font-semibold uppercase tracking-wider"
          >
            <Github className="h-3.5 w-3.5" />
            <span>GitHub</span>
          </a>
        ) : (
          <button
            type="button"
            disabled
            title="GitHub URL configurable in src/data/config.js"
            className="inline-flex cursor-not-allowed items-center justify-center gap-1.5 rounded-xl border border-[#E8D5B7] bg-[#F3E7D3]/60 px-3.5 py-2.5 font-mono text-[11px] text-[#5B3E8C]"
          >
            <Lock className="h-3 w-3" />
            <span>Coming soon</span>
          </button>
        )}

        {demoUrl ? (
          <a
            href={demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2.5 font-heading text-xs font-semibold uppercase tracking-wider"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            <span>Live Demo</span>
          </a>
        ) : null}
      </div>
    </motion.article>
  );
}
