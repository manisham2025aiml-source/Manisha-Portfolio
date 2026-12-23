import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  CheckCircle2,
  Download,
  ExternalLink,
  Github,
  GraduationCap,
  Lock,
  Mail,
  Map as MapIcon,
  Phone,
  Send,
  TrainFront,
  Trophy,
  X,
} from 'lucide-react';
import { useGameStore } from '../game/store';
import { profileData } from '../data/profile';
import { skillsData } from '../data/skills';
import { featuredProjects, moreProjects } from '../data/projects';
import { experienceData } from '../data/experience';
import { educationData } from '../data/education';
import { certificationsData } from '../data/certifications';
import { achievementsData } from '../data/achievements';
import { siteConfig } from '../data/config';
import ProjectVisuals from '../components/ProjectVisuals';

function ProjectDetailBlock({ project }) {
  const { githubUrl, demoUrl } = project.links || {};
  return (
    <div className="rounded-2xl border border-[#7C3AED]/25 bg-[#FFFAF5] p-5 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold uppercase text-[#7C3AED]">
          {project.code || 'PROJECT'} · {project.status}
        </span>
        {project.subtitle && (
          <span className="badge-gold rounded-full px-3 py-0.5 font-mono text-[10px] font-bold">
            {project.subtitle}
          </span>
        )}
      </div>
      <h3 className="mt-2 font-serifDisplay text-2xl font-extrabold text-[#2E1065]">{project.title}</h3>
      {project.visualType && (
        <div className="mt-3">
          <ProjectVisuals type={project.visualType} />
        </div>
      )}
      <p className="mt-3 text-sm leading-relaxed text-[#2E1065]">{project.description}</p>
      {project.features && (
        <ul className="mt-3 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
          {project.features.map((f) => (
            <li key={f} className="flex items-start gap-2 text-xs text-[#2E1065]">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#EC4899]" />
              <span>{f}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 flex flex-wrap gap-1.5">
        {project.tech.map((t) => (
          <span key={t} className="rounded-lg border border-[#7C3AED]/25 bg-[#F5F0FF] px-2.5 py-1 font-mono text-[11px] font-medium text-[#2E1065]">
            {t}
          </span>
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-2 border-t border-[#7C3AED]/15 pt-3">
        {githubUrl ? (
          <a href={githubUrl} target="_blank" rel="noopener noreferrer" className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-mono text-xs">
            <Github className="h-3.5 w-3.5" />
            GitHub
          </a>
        ) : (
          <button type="button" disabled className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-xl border border-[#7C3AED]/20 bg-[#F5F0FF] px-3.5 py-2 font-mono text-xs text-[#2E1065]/70">
            <Lock className="h-3.5 w-3.5" />
            GitHub: Coming soon
          </button>
        )}
        {demoUrl ? (
          <a href={demoUrl} target="_blank" rel="noopener noreferrer" className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-mono text-xs">
            <ExternalLink className="h-3.5 w-3.5" />
            Live Demo
          </a>
        ) : (
          <button type="button" disabled className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-xl border border-[#7C3AED]/20 bg-[#F5F0FF] px-3.5 py-2 font-mono text-xs text-[#2E1065]/70">
            <Lock className="h-3.5 w-3.5" />
            Live Demo: Coming soon
          </button>
        )}
      </div>
    </div>
  );
}

function ContactBlock() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sentDraft, setSentDraft] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(form.subject || `Portfolio Inquiry from ${form.name}`);
    const body = encodeURIComponent(`Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`);
    window.location.href = `mailto:${siteConfig.contact.email}?subject=${subject}&body=${body}`;
    setSentDraft(true);
  };

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
      <div className="space-y-3 md:col-span-5">
        <p className="text-sm text-[#2E1065]">{profileData.contactSection.subtitle}</p>
        <a href={`mailto:${siteConfig.contact.email}`} className="flex items-center gap-3 rounded-xl border border-[#7C3AED]/25 bg-[#FFFAF5] p-3 text-xs font-medium text-[#2E1065]">
          <Mail className="h-4 w-4 text-[#7C3AED]" />
          <span className="truncate">{siteConfig.contact.email}</span>
        </a>
        <a href={siteConfig.contact.linkedin} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl border border-[#7C3AED]/25 bg-[#FFFAF5] p-3 text-xs font-medium text-[#2E1065]">
          <ExternalLink className="h-4 w-4 text-[#EC4899]" />
          <span className="truncate">LinkedIn Profile</span>
        </a>
        {siteConfig.showPhone && (
          <a href={`tel:${siteConfig.contact.phone.replace(/\s+/g, '')}`} className="flex items-center gap-3 rounded-xl border border-[#7C3AED]/25 bg-[#FFFAF5] p-3 text-xs font-medium text-[#2E1065]">
            <Phone className="h-4 w-4 text-[#14B8A6]" />
            <span>{siteConfig.contact.phone}</span>
          </a>
        )}
        <a href={siteConfig.resumePath} download={siteConfig.resumeFileName} className="btn-secondary flex items-center justify-center gap-2 rounded-xl p-3 font-heading text-xs font-bold uppercase">
          <Download className="h-4 w-4 text-[#7C3AED]" />
          Download Resume PDF
        </a>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 md:col-span-7">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <input type="text" required placeholder="Your Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="rounded-xl border border-[#7C3AED]/30 bg-white px-3.5 py-2.5 text-sm text-[#2E1065]" />
          <input type="email" required placeholder="Your Email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="rounded-xl border border-[#7C3AED]/30 bg-white px-3.5 py-2.5 text-sm text-[#2E1065]" />
        </div>
        <input type="text" required placeholder="Subject" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} className="w-full rounded-xl border border-[#7C3AED]/30 bg-white px-3.5 py-2.5 text-sm text-[#2E1065]" />
        <textarea rows={4} required placeholder="Message..." value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} className="w-full resize-none rounded-xl border border-[#7C3AED]/30 bg-white px-3.5 py-2.5 text-sm text-[#2E1065]" />
        <button type="submit" className="btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 font-heading text-xs font-bold uppercase">
          <Send className="h-4 w-4" />
          Open Pre-Filled Email Draft (mailto)
        </button>
        {sentDraft && (
          <p className="font-mono text-[11px] font-semibold text-[#7C3AED]">
            Email draft opened in your default mail client (no backend server used).
          </p>
        )}
      </form>
    </div>
  );
}

export default function InfoPanel() {
  const screen = useGameStore((s) => s.screen);
  const activePanel = useGameStore((s) => s.activePanel);
  const closeInfoPanel = useGameStore((s) => s.closeInfoPanel);
  const toggleMap = useGameStore((s) => s.toggleMap);
  const startRideGame = useGameStore((s) => s.startRideGame);
  const switchToClassic = useGameStore((s) => s.switchToClassic);

  if (screen !== 'panel' || !activePanel) return null;

  const allProjects = [...featuredProjects, ...moreProjects];
  const matchedProject = allProjects.find((p) => p.id === activePanel);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#2E1065]/30 p-3 backdrop-blur-md sm:p-6"
      >
        <motion.div
          initial={{ scale: 0.94, y: 18, opacity: 0 }}
          animate={{ scale: 1, y: 0, opacity: 1 }}
          className="glass-card relative max-h-[90vh] w-full max-w-4xl overflow-y-auto rounded-3xl p-5 sm:p-8"
        >
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[#7C3AED]/20 pb-4">
            <div>
              <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.22em] text-[#7C3AED]">
                PORTFOLIO BRIEFING
              </span>
              <h2 className="mt-1 font-serifDisplay text-xl font-extrabold text-gradient-cosmic sm:text-2xl">
                {matchedProject ? matchedProject.title : activePanel.toUpperCase()}
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button type="button" onClick={toggleMap} className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-2 font-mono text-xs font-semibold">
                <MapIcon className="h-3.5 w-3.5 text-[#7C3AED]" />
                Park Map
              </button>
              <button type="button" onClick={closeInfoPanel} className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-heading text-xs font-bold uppercase">
                <X className="h-4 w-4" />
                Close
              </button>
            </div>
          </div>

          {matchedProject && <ProjectDetailBlock project={matchedProject} />}

          {activePanel === 'haunted_gallery' && (
            <div className="space-y-5">
              <p className="text-sm text-[#2E1065]">
                Calm Project Gallery — all 6 projects presented cleanly with zero horror effects.
              </p>
              {allProjects.map((p) => (
                <ProjectDetailBlock key={p.id} project={p} />
              ))}
            </div>
          )}

          {activePanel === 'gate' && (
            <div className="space-y-4">
              <h3 className="font-serifDisplay text-2xl font-bold text-[#2E1065]">{profileData.name}</h3>
              <p className="font-heading text-lg font-semibold text-[#7C3AED]">{profileData.title}</p>
              <p className="text-sm leading-relaxed text-[#2E1065]">{profileData.heroSummary}</p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button type="button" onClick={closeInfoPanel} className="btn-primary rounded-xl px-5 py-2.5 font-heading text-xs font-bold uppercase">Back to Park</button>
                <button type="button" onClick={switchToClassic} className="btn-secondary rounded-xl px-5 py-2.5 font-heading text-xs font-bold uppercase">Classic Mode</button>
                <a href={siteConfig.resumePath} download={siteConfig.resumeFileName} className="btn-secondary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 font-heading text-xs font-bold uppercase">
                  <Download className="h-4 w-4 text-[#EC4899]" />
                  Download Resume
                </a>
              </div>
            </div>
          )}

          {activePanel === 'plaza' && (
            <div className="space-y-5">
              {profileData.about.paragraphs.map((p, i) => (
                <p key={i} className="text-sm leading-relaxed text-[#2E1065] sm:text-base">{p}</p>
              ))}
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {profileData.about.cards.map((c) => (
                  <div key={c.id} className="rounded-2xl border border-[#7C3AED]/25 bg-[#FFFAF5] p-4">
                    <span className="badge-gold rounded px-2 py-0.5 font-mono text-xs font-bold">{c.id}</span>
                    <h4 className="mt-2 font-display text-lg font-bold text-[#2E1065]">{c.title}</h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#2E1065]">{c.description}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activePanel === 'ferris' && (
            <div className="space-y-5">
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#7C3AED]">
                {skillsData.resumeGroup.label}
              </span>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {skillsData.resumeGroup.categories.map((cat) => (
                  <div key={cat.id} className="rounded-2xl border border-[#7C3AED]/25 bg-[#FFFAF5] p-4">
                    <h4 className="font-heading text-sm font-bold uppercase text-[#2E1065]">{cat.title}</h4>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {cat.items.map((s) => (
                        <span key={s} className="rounded-lg border border-[#7C3AED]/20 bg-[#F5F0FF] px-2.5 py-1 text-xs font-medium text-[#2E1065]">{s}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
              <div>
                <span className="font-mono text-xs font-bold uppercase tracking-widest text-[#2E1065]">
                  {skillsData.projectGroup.label}
                </span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {skillsData.projectGroup.items.map((item) => (
                    <span key={item.name} className="rounded-xl border border-[#EC4899]/40 bg-[#FFFAF5] px-3 py-1.5 font-mono text-xs font-semibold text-[#2E1065]">
                      {item.name}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activePanel === 'monorail' && (
            <div className="space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#7C3AED]/25 bg-[#F5F0FF] p-4">
                <div>
                  <h3 className="font-serifDisplay text-xl font-bold text-[#2E1065]">{experienceData.role}</h3>
                  <p className="font-heading text-sm font-semibold text-[#7C3AED]">{experienceData.organization} · {experienceData.duration}</p>
                  <p className="mt-1 text-xs text-[#2E1065]">{experienceData.selectionNote}</p>
                </div>
                <button type="button" onClick={() => startRideGame('monorail')} className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-heading text-xs font-bold uppercase">
                  <TrainFront className="h-4 w-4" />
                  Ride Monorail
                </button>
              </div>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                {experienceData.missions.map((m) => (
                  <div key={m.id} className="rounded-2xl border border-[#7C3AED]/25 bg-[#FFFAF5] p-4 shadow-sm">
                    <span className="font-mono text-xs font-bold text-[#EC4899]">{m.id}</span>
                    <h4 className="mt-1 font-display text-base font-bold text-[#2E1065]">{m.title}</h4>
                    <p className="mt-2 text-xs text-[#2E1065]">{m.summary}</p>
                  </div>
                ))}
              </div>
              <p className="rounded-xl border border-[#14B8A6]/40 bg-[#FFFAF5] p-3 text-xs font-medium text-[#2E1065]">
                Also delivered: {experienceData.additionalDelivery}
              </p>
            </div>
          )}

          {activePanel === 'carousel' && (
            <div className="space-y-4">
              {educationData.milestones.map((m) => (
                <div key={m.id} className="rounded-2xl border border-[#7C3AED]/25 bg-[#FFFAF5] p-5">
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[#7C3AED]">
                    <GraduationCap className="h-4 w-4" />
                    {m.period} · {m.status}
                  </span>
                  <h3 className="mt-2 font-serifDisplay text-xl font-bold text-[#2E1065]">{m.degree}</h3>
                  <p className="mt-1 text-sm text-[#2E1065]">{m.institution}</p>
                  {m.score && (
                    <span className="badge-gold mt-3 inline-block rounded-lg px-3 py-1 font-mono text-xs font-bold">
                      Score: {m.score}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {activePanel === 'fortune' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {certificationsData.certifications.map((c) => (
                  <div key={c.id} className="rounded-2xl border border-[#7C3AED]/25 bg-[#FFFAF5] p-4 shadow-sm">
                    <span className="font-mono text-[10px] font-bold uppercase text-[#EC4899]">{c.type}</span>
                    <h4 className="mt-1 font-display text-base font-bold text-[#2E1065]">{c.title}</h4>
                    <p className="mt-1 text-xs text-[#7C3AED]">{c.issuer}</p>
                    {c.modules.length > 0 && (
                      <ul className="mt-2 space-y-1 border-t border-[#7C3AED]/15 pt-2 text-[11px] text-[#2E1065]">
                        {c.modules.map((mod) => <li key={mod}>• {mod}</li>)}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                {certificationsData.trainings.map((t) => (
                  <div key={t.id} className="rounded-xl border border-[#7C3AED]/20 bg-[#F5F0FF] p-3">
                    <span className="block font-heading text-sm font-bold text-[#2E1065]">{t.title}</span>
                    <span className="font-mono text-[11px] text-[#7C3AED]">{t.issuer}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {(activePanel === 'coaster' || activePanel === 'droptower' || activePanel === 'bumper' || activePanel === 'gokart') && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-2xl border-2 border-[#7C3AED] bg-[#F5F0FF] p-5">
                <Trophy className="h-9 w-9 shrink-0 text-[#FBBF24]" />
                <div>
                  <span className="badge-gold rounded-full px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase">GOLD MEDAL UNLOCKED</span>
                  <h3 className="mt-1 font-serifDisplay text-xl font-bold text-[#2E1065]">
                    {activePanel === 'coaster' && achievementsData.achievements[0].title}
                    {activePanel === 'droptower' && achievementsData.achievements[1].title}
                    {activePanel === 'bumper' && achievementsData.achievements[2].title}
                    {activePanel === 'gokart' && 'Hackathon Participation'}
                  </h3>
                  <p className="mt-1 text-sm text-[#2E1065]">
                    {activePanel === 'coaster' && achievementsData.achievements[0].detail}
                    {activePanel === 'droptower' && achievementsData.achievements[1].detail}
                    {activePanel === 'bumper' && achievementsData.achievements[2].detail}
                    {activePanel === 'gokart' && 'Self-E Hackathon & Internal Hackathon, Tech Sprit (GDG).'}
                  </p>
                </div>
              </div>
              <button type="button" onClick={() => startRideGame(activePanel)} className="btn-secondary rounded-xl px-4 py-2 font-heading text-xs font-bold uppercase">
                Replay This Ride
              </button>
            </div>
          )}

          {activePanel === 'arcade' && (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="rounded-2xl border border-[#7C3AED]/25 bg-[#FFFAF5] p-5">
                <h4 className="font-serifDisplay text-lg font-bold text-[#2E1065]">LeetCode</h4>
                <p className="mt-1 font-display text-3xl font-extrabold text-gradient-cosmic">100+ Problems Solved</p>
                <span className="mt-2 block font-mono text-xs text-[#2E1065]">
                  {siteConfig.codingProfiles.leetcode || 'Profile URL editable in src/data/config.js'}
                </span>
              </div>
              <div className="rounded-2xl border border-[#7C3AED]/25 bg-[#FFFAF5] p-5">
                <h4 className="font-serifDisplay text-lg font-bold text-[#2E1065]">SkillRack</h4>
                <p className="mt-1 font-display text-2xl font-extrabold text-gradient-cosmic">700+ Problems · 6 Certs · 209 Bronze</p>
                <span className="mt-2 block font-mono text-xs text-[#2E1065]">
                  {siteConfig.codingProfiles.skillrack || 'Profile URL editable in src/data/config.js'}
                </span>
              </div>
              <div className="flex items-center gap-2 rounded-2xl border border-[#7C3AED]/20 bg-[#F5F0FF] p-4 text-xs text-[#2E1065] md:col-span-2">
                <Award className="h-4 w-4 text-[#FBBF24]" />
                <span>Hackathons: Self-E Hackathon · Internal Hackathon, Tech Sprit (GDG)</span>
              </div>
            </div>
          )}

          {activePanel === 'portal' && <ContactBlock />}
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
