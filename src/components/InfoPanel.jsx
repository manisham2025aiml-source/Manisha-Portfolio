import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Code2,
  Cpu,
  Download,
  ExternalLink,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Phone,
  Send,
  Sparkles,
  TrainFront,
  Trophy,
  X,
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { profileData } from '../data/profile';
import { skillsData } from '../data/skills';
import { experienceData } from '../data/experience';
import { educationData } from '../data/education';
import { certificationsData } from '../data/certifications';
import { achievementsData } from '../data/achievements';
import { siteConfig } from '../data/config';

function AnimatedCounter({ value, suffix = '' }) {
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    let rafId = 0;
    const duration = 900;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplay(Math.round(eased * value));
      if (t < 1) rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [value]);

  return (
    <span>
      {display}
      {suffix}
    </span>
  );
}

function GatePanelContent({ onJump }) {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#7C3AED]/25 bg-[#F5F0FF] p-5">
        <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#EC4899]">
          {profileData.greeting}
        </p>
        <h3 className="mt-1 font-serifDisplay text-2xl font-extrabold text-[#2E1065] sm:text-3xl">
          {profileData.name}
        </h3>
        <p className="mt-1 font-heading text-sm font-bold text-[#7C3AED]">
          {profileData.title}
        </p>
        <p className="mt-3 rounded-xl border border-[#EC4899]/25 bg-[#FFFAF5] px-4 py-2.5 font-mono text-xs font-semibold text-[#2E1065]">
          &ldquo;{profileData.tagline}&rdquo;
        </p>
        <p className="mt-3 text-sm leading-relaxed text-[#2E1065]/90">
          {profileData.heroSummary}
        </p>
      </div>

      <div className="flex flex-wrap gap-2.5">
        <button
          type="button"
          onClick={() => onJump('plaza')}
          className="btn-primary rounded-xl px-4 py-2.5 font-heading text-xs font-bold uppercase tracking-wider"
        >
          Visit About Plaza
        </button>
        <a
          href={siteConfig.resumePath}
          download={siteConfig.resumeFileName}
          className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 font-heading text-xs font-bold uppercase tracking-wider"
        >
          <Download className="h-3.5 w-3.5 text-[#EC4899]" />
          <span>Download Resume</span>
        </a>
      </div>
    </div>
  );
}

function AboutPanelContent() {
  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#7C3AED]/20 bg-[#F5F0FF]/85 p-4">
        <h3 className="font-heading text-sm font-extrabold uppercase tracking-wider text-[#7C3AED]">
          {profileData.about.heading}
        </h3>
        <div className="mt-2 space-y-2.5 text-sm leading-relaxed text-[#2E1065]/90">
          {profileData.about.paragraphs.map((p, idx) => (
            <p key={idx}>{p}</p>
          ))}
        </div>
      </div>

      <div className="grid gap-3 sm:grid-cols-3">
        {profileData.about.cards.map((card) => (
          <div
            key={card.id}
            className="rounded-2xl border border-[#7C3AED]/25 bg-[#FFFAF5] p-3.5 shadow-sm"
          >
            <span className="font-mono text-[10px] font-bold text-[#EC4899]">
              CARD {card.id}
            </span>
            <h4 className="mt-1 font-heading text-sm font-extrabold text-[#2E1065]">
              {card.title}
            </h4>
            <p className="mt-1.5 text-xs leading-relaxed text-[#2E1065]/80">
              {card.description}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}

function SkillsPanelContent({ initialCategory }) {
  const [tab, setTab] = useState(initialCategory || 'all');

  useEffect(() => {
    setTab(initialCategory || 'all');
  }, [initialCategory]);

  const showResume = tab === 'all' || skillsData.resumeGroup.categories.some((c) => c.id === tab);
  const showProjects = tab === 'all' || tab === 'projects';

  const visibleCategories =
    tab === 'all'
      ? skillsData.resumeGroup.categories
      : skillsData.resumeGroup.categories.filter((c) => c.id === tab);

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#7C3AED]/20 bg-[#F5F0FF] p-3.5">
        <h3 className="font-heading text-sm font-extrabold uppercase tracking-wider text-[#7C3AED]">
          {skillsData.heading}
        </h3>
        <p className="mt-1 text-xs text-[#2E1065]/80">
          Tip: Left-click / web-swing directly onto any rotating Ferris Wheel gondola to inspect its category!
        </p>

        {/* Gondola Category Tabs */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setTab('all')}
            className={`rounded-full px-3 py-1 font-heading text-[11px] font-bold transition ${
              tab === 'all'
                ? 'bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white'
                : 'border border-[#7C3AED]/25 bg-[#FFFAF5] text-[#2E1065]'
            }`}
          >
            All Gondolas
          </button>
          {skillsData.resumeGroup.categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setTab(cat.id)}
              className={`rounded-full px-3 py-1 font-heading text-[11px] font-bold transition ${
                tab === cat.id
                  ? 'bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white'
                  : 'border border-[#7C3AED]/25 bg-[#FFFAF5] text-[#2E1065]'
              }`}
            >
              {cat.title}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setTab('projects')}
            className={`rounded-full px-3 py-1 font-heading text-[11px] font-bold transition ${
              tab === 'projects'
                ? 'bg-gradient-to-r from-[#7C3AED] to-[#EC4899] text-white'
                : 'border border-[#7C3AED]/25 bg-[#FFFAF5] text-[#2E1065]'
            }`}
          >
            Used in Projects
          </button>
        </div>
      </div>

      {/* Group 1: FROM RESUME */}
      {showResume && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#7C3AED] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
              {skillsData.resumeGroup.label}
            </span>
            <span className="text-xs font-semibold text-[#2E1065]/75">
              {skillsData.resumeGroup.badge}
            </span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {visibleCategories.map((cat) => (
              <div
                key={cat.id}
                style={{ borderColor: `${cat.color}55` }}
                className="rounded-2xl border-2 bg-[#FFFAF5] p-3.5"
              >
                <p
                  style={{ color: cat.color }}
                  className="font-heading text-xs font-extrabold uppercase tracking-wider"
                >
                  {cat.title}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {cat.items.map((item) => (
                    <span
                      key={item}
                      className="rounded-lg border border-[#7C3AED]/20 bg-[#F5F0FF] px-2.5 py-1 text-xs font-medium text-[#2E1065]"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Group 2: USED IN PROJECTS */}
      {showProjects && (
        <div className="space-y-2.5">
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-[#EC4899] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
              USED IN PROJECTS
            </span>
            <span className="text-xs font-semibold text-[#2E1065]/75">
              {skillsData.projectGroup.badge}
            </span>
          </div>
          <div className="rounded-2xl border border-[#EC4899]/35 bg-[#FFFAF5] p-3.5">
            <div className="flex flex-wrap gap-2">
              {skillsData.projectGroup.items.map((tech) => (
                <span
                  key={tech.name}
                  style={{ borderColor: `${tech.color}66` }}
                  className="inline-flex items-center gap-1.5 rounded-xl border bg-[#F5F0FF] px-3 py-1 text-xs font-semibold text-[#2E1065]"
                >
                  <Cpu className="h-3 w-3" style={{ color: tech.color }} />
                  <span>{tech.name}</span>
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ExperiencePanelContent({ onBoardTrain }) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#FBBF24] bg-gradient-to-r from-[#FFFAF5] via-[#F5F0FF] to-[#FFFAF5] p-4">
        <div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#7C3AED] px-2.5 py-0.5 font-mono text-[10px] font-bold text-white">
            <Briefcase className="h-3 w-3" />
            {experienceData.duration}
          </span>
          <h3 className="mt-1.5 font-heading text-base font-extrabold text-[#2E1065]">
            {experienceData.role} — {experienceData.organization}
          </h3>
          <p className="mt-1 text-xs text-[#2E1065]/80">{experienceData.selectionNote}</p>
        </div>

        <button
          type="button"
          onClick={onBoardTrain}
          className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-heading text-xs font-bold uppercase tracking-wider"
        >
          <TrainFront className="h-4 w-4" />
          <span>Board Express Train (3 Stops)</span>
        </button>
      </div>

      {/* 3 Missions */}
      <div className="space-y-2.5">
        {experienceData.missions.map((m) => (
          <div
            key={m.id}
            style={{ borderColor: `${m.accent}55` }}
            className="rounded-2xl border-2 bg-[#FFFAF5] p-3.5"
          >
            <div className="flex items-center justify-between">
              <span
                style={{ color: m.accent }}
                className="font-mono text-[11px] font-bold"
              >
                {m.id}
              </span>
            </div>
            <h4 className="mt-0.5 font-heading text-sm font-extrabold text-[#2E1065]">
              {m.title}
            </h4>
            <p className="mt-1 text-xs leading-relaxed text-[#2E1065]/85">{m.summary}</p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {m.tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[#F5F0FF] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-[#7C3AED]"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-[#14B8A6]/40 bg-[#F5F0FF] p-3.5 text-xs font-medium text-[#2E1065]">
        <strong>Also delivered:</strong> {experienceData.additionalDelivery}
      </div>
    </div>
  );
}

function EducationPanelContent() {
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#7C3AED]">
        <GraduationCap className="h-4 w-4 text-[#EC4899]" />
        <span>{educationData.heading}</span>
      </div>

      {educationData.milestones.map((ed) => (
        <div
          key={ed.id}
          style={{ borderColor: `${ed.accent}55` }}
          className="rounded-2xl border-2 bg-[#FFFAF5] p-4 shadow-sm"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span
              style={{ backgroundColor: `${ed.accent}18`, color: ed.accent }}
              className="rounded-full px-2.5 py-0.5 font-mono text-[11px] font-bold"
            >
              {ed.period}
            </span>
            <span className="rounded-full bg-[#F5F0FF] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#2E1065]">
              {ed.score ? `Score: ${ed.score}` : ed.status}
            </span>
          </div>
          <h3 className="mt-2 font-heading text-base font-extrabold text-[#2E1065]">
            {ed.degree}
          </h3>
          <p className="mt-0.5 text-xs font-semibold text-[#7C3AED]">{ed.institution}</p>
          <p className="mt-1.5 text-xs text-[#2E1065]/80">{ed.detail}</p>
        </div>
      ))}
    </div>
  );
}

function CertificationsPanelContent() {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#7C3AED]">
        <Sparkles className="h-4 w-4 text-[#EC4899]" />
        <span>{certificationsData.heading} • Crystal Ball Floating Cards</span>
      </div>

      {/* Floating Certification Cards */}
      <div className="space-y-2.5">
        {certificationsData.certifications.map((cert, idx) => (
          <motion.div
            key={cert.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.07 }}
            style={{ borderColor: `${cert.accent}55` }}
            className="rounded-2xl border-2 bg-[#FFFAF5] p-3.5 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                style={{ color: cert.accent }}
                className="font-mono text-[10px] font-bold uppercase"
              >
                {cert.type}
              </span>
              <span className="text-[11px] font-semibold text-[#7C3AED]">
                {cert.issuer}
              </span>
            </div>
            <h4 className="mt-1 font-heading text-sm font-extrabold text-[#2E1065]">
              {cert.title}
            </h4>
            {cert.modules?.length > 0 && (
              <ul className="mt-2 space-y-1 border-t border-[#7C3AED]/15 pt-2">
                {cert.modules.map((mod) => (
                  <li key={mod} className="flex items-start gap-1.5 text-xs text-[#2E1065]/85">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#14B8A6]" />
                    <span>{mod}</span>
                  </li>
                ))}
              </ul>
            )}
          </motion.div>
        ))}
      </div>

      {/* Trainings & Courses */}
      <div className="rounded-2xl border border-[#7C3AED]/25 bg-[#F5F0FF] p-3.5">
        <div className="flex items-center gap-1.5 font-heading text-xs font-extrabold uppercase tracking-wider text-[#2E1065]">
          <BookOpen className="h-3.5 w-3.5 text-[#EC4899]" />
          <span>Training &amp; Courses</span>
        </div>
        <div className="mt-2.5 grid gap-2 sm:grid-cols-2">
          {certificationsData.trainings.map((tr) => (
            <div
              key={tr.id}
              className="rounded-xl border border-[#7C3AED]/20 bg-[#FFFAF5] px-3 py-2"
            >
              <p className="font-heading text-xs font-bold text-[#2E1065]">{tr.title}</p>
              <p className="font-mono text-[10px] font-semibold text-[#7C3AED]">{tr.issuer}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ArcadeCodingProfilesContent() {
  const { codingProfiles } = achievementsData;
  const lcUrl = siteConfig.codingProfiles.leetcode;
  const srUrl = siteConfig.codingProfiles.skillrack;

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#7C3AED]">
        <Trophy className="h-4 w-4 text-[#FBBF24]" />
        <span>{codingProfiles.heading} • Retro Arcade Cabinets</span>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2">
        {/* Retro LeetCode Cabinet */}
        <div className="rounded-2xl border-2 border-[#FBBF24] bg-gradient-to-b from-[#2E1065] to-[#4C1D95] p-4 text-white shadow-lg">
          <div className="flex items-center justify-between border-b border-white/15 pb-2">
            <span className="font-heading text-sm font-extrabold text-[#FBBF24]">
              {codingProfiles.leetcode.name}
            </span>
            <Code2 className="h-4 w-4 text-[#22D3EE]" />
          </div>
          <div className="mt-4 space-y-2">
            {codingProfiles.leetcode.stats.map((s) => (
              <div key={s.label} className="rounded-xl bg-white/10 p-3 text-center">
                <p className="font-display text-3xl font-extrabold text-[#22D3EE]">
                  <AnimatedCounter value={s.value} suffix={s.suffix} />
                </p>
                <p className="mt-0.5 font-mono text-[11px] uppercase tracking-wider text-white/85">
                  {s.label}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-3">
            {lcUrl ? (
              <a
                href={lcUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#FBBF24] px-3 py-2 font-heading text-xs font-bold text-[#2E1065]"
              >
                <span>Open Profile</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <span className="block rounded-xl border border-white/20 px-3 py-2 text-center font-mono text-[10px] text-white/75">
                Profile URL pending in src/data/config.js
              </span>
            )}
          </div>
        </div>

        {/* Retro SkillRack Cabinet */}
        <div className="rounded-2xl border-2 border-[#EC4899] bg-gradient-to-b from-[#2E1065] to-[#4C1D95] p-4 text-white shadow-lg">
          <div className="flex items-center justify-between border-b border-white/15 pb-2">
            <span className="font-heading text-sm font-extrabold text-[#EC4899]">
              {codingProfiles.skillrack.name}
            </span>
            <Award className="h-4 w-4 text-[#FBBF24]" />
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2">
            {codingProfiles.skillrack.stats.map((s) => (
              <div
                key={s.label}
                className="flex items-center justify-between rounded-xl bg-white/10 px-3 py-2"
              >
                <span className="font-mono text-[11px] uppercase text-white/85">
                  {s.label}
                </span>
                <span className="font-display text-lg font-extrabold text-[#FBBF24]">
                  <AnimatedCounter value={s.value} suffix={s.suffix} />
                </span>
              </div>
            ))}
          </div>
          <div className="mt-3">
            {srUrl ? (
              <a
                href={srUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#EC4899] px-3 py-2 font-heading text-xs font-bold text-white"
              >
                <span>Open Profile</span>
                <ExternalLink className="h-3.5 w-3.5" />
              </a>
            ) : (
              <span className="block rounded-xl border border-white/20 px-3 py-2 text-center font-mono text-[10px] text-white/75">
                Profile URL pending in src/data/config.js
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ContactPortalContent() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [openedMailto, setOpenedMailto] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(form.subject || `Portfolio Inquiry from ${form.name || 'Visitor'}`);
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`
    );
    window.location.href = `mailto:${siteConfig.contact.email}?subject=${subject}&body=${body}`;
    setOpenedMailto(true);
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-[#7C3AED]/25 bg-[#F5F0FF] p-4">
        <h3 className="font-heading text-sm font-extrabold uppercase tracking-wider text-[#7C3AED]">
          {profileData.contactSection.heading}
        </h3>
        <p className="mt-1.5 text-sm text-[#2E1065]/90">
          {profileData.contactSection.subtitle}
        </p>

        {/* Direct Verified Links */}
        <div className="mt-3 flex flex-wrap gap-2">
          <a
            href={`mailto:${siteConfig.contact.email}`}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold"
          >
            <Mail className="h-3.5 w-3.5 text-[#EC4899]" />
            <span>{siteConfig.contact.email}</span>
          </a>

          <a
            href={siteConfig.contact.linkedin}
            target="_blank"
            rel="noreferrer"
            className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold"
          >
            <Linkedin className="h-3.5 w-3.5 text-[#7C3AED]" />
            <span>LinkedIn</span>
          </a>

          {siteConfig.showPhone && siteConfig.contact.phone && (
            <a
              href={`tel:${siteConfig.contact.phone.replace(/\s+/g, '')}`}
              className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold"
            >
              <Phone className="h-3.5 w-3.5 text-[#14B8A6]" />
              <span>{siteConfig.contact.phone}</span>
            </a>
          )}
        </div>
      </div>

      {/* Mailto Pre-filled Contact Form */}
      <form onSubmit={handleSubmit} className="space-y-2.5 rounded-2xl border border-[#7C3AED]/25 bg-[#FFFAF5] p-4">
        <div className="grid gap-2.5 sm:grid-cols-2">
          <input
            type="text"
            required
            placeholder="Your Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="rounded-xl border border-[#7C3AED]/25 bg-[#F5F0FF]/60 px-3 py-2 text-xs text-[#2E1065] outline-none focus:border-[#EC4899]"
          />
          <input
            type="email"
            required
            placeholder="Your Email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            className="rounded-xl border border-[#7C3AED]/25 bg-[#F5F0FF]/60 px-3 py-2 text-xs text-[#2E1065] outline-none focus:border-[#EC4899]"
          />
        </div>
        <input
          type="text"
          required
          placeholder="Subject"
          value={form.subject}
          onChange={(e) => setForm({ ...form, subject: e.target.value })}
          className="w-full rounded-xl border border-[#7C3AED]/25 bg-[#F5F0FF]/60 px-3 py-2 text-xs text-[#2E1065] outline-none focus:border-[#EC4899]"
        />
        <textarea
          rows={3}
          required
          placeholder="Your message..."
          value={form.message}
          onChange={(e) => setForm({ ...form, message: e.target.value })}
          className="w-full rounded-xl border border-[#7C3AED]/25 bg-[#F5F0FF]/60 px-3 py-2 text-xs text-[#2E1065] outline-none focus:border-[#EC4899]"
        />
        <p className="font-mono text-[10px] text-[#7C3AED]">
          Note: Submitting opens a pre-filled <code>mailto:</code> draft in your email app (no message is sent automatically without your confirmation).
        </p>

        {openedMailto && (
          <p className="rounded-xl bg-[#14B8A6]/15 px-3 py-1.5 text-xs font-semibold text-[#2E1065]">
            Opened email draft addressed to {siteConfig.contact.email}.
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <a
            href={siteConfig.resumePath}
            download={siteConfig.resumeFileName}
            className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-heading text-xs font-bold uppercase tracking-wider"
          >
            <Download className="h-3.5 w-3.5 text-[#EC4899]" />
            <span>Resume PDF</span>
          </a>

          <button
            type="submit"
            className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-5 py-2 font-heading text-xs font-bold uppercase tracking-wider"
          >
            <Send className="h-3.5 w-3.5" />
            <span>Compose Email</span>
          </button>
        </div>
      </form>
    </div>
  );
}

function AchievementsWallPanelContent({ unlocked, onPlayRide }) {
  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-[#FBBF24]/50 bg-[#F5F0FF] p-3.5 text-xs font-semibold text-[#2E1065]">
        Collected Gold Trophies: <strong>{unlocked.length} / 4</strong>. Complete any ride (or press Skip) to unlock its medal on the Plaza Trophy Wall!
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {achievementsData.medals.map((m) => {
          const isUnlocked = unlocked.includes(m.id);
          return (
            <div
              key={m.id}
              style={{ borderColor: isUnlocked ? '#FBBF24' : `${m.color}44` }}
              className="flex flex-col justify-between rounded-2xl border-2 bg-[#FFFAF5] p-3.5"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span style={{ color: m.color }} className="font-mono text-[10px] font-bold">
                    ACHIEVEMENT {m.number}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                      isUnlocked ? 'bg-[#FBBF24] text-[#2E1065]' : 'bg-[#F5F0FF] text-[#7C3AED]'
                    }`}
                  >
                    {isUnlocked ? 'GOLD MEDAL' : 'LOCKED'}
                  </span>
                </div>
                <h4 className="mt-1 font-heading text-sm font-extrabold text-[#2E1065]">
                  {m.title}
                </h4>
                <p className="mt-1 text-xs text-[#2E1065]/80">
                  {isUnlocked ? m.revealText : `Ride: ${m.rideName} to reveal!`}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onPlayRide(m.id)}
                className="btn-secondary mt-3 rounded-xl px-3 py-1.5 font-heading text-[11px] font-bold uppercase tracking-wider"
              >
                {isUnlocked ? `Replay ${m.rideName}` : `Play ${m.rideName}`}
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function InfoPanel() {
  const screen = useGameStore((s) => s.screen);
  const activeAttr = useGameStore((s) => s.activePanelAttraction);
  const selectedSkillCategory = useGameStore((s) => s.selectedSkillCategory);
  const badges = useGameStore((s) => s.badges);
  const unlockedAchievements = useGameStore((s) => s.unlockedAchievements);
  const closeInfoPanel = useGameStore((s) => s.closeInfoPanel);
  const toggleMap = useGameStore((s) => s.toggleMap);
  const startTrainRide = useGameStore((s) => s.startTrainRide);
  const openInfoPanel = useGameStore((s) => s.openInfoPanel);
  const fastTravel = useGameStore((s) => s.fastTravel);

  const visited = activeAttr ? badges.includes(activeAttr.id) : false;

  return (
    <AnimatePresence>
      {screen === 'panel' && activeAttr && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-40 flex items-center justify-center bg-[#2E1065]/30 p-4 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.94, y: 14 }}
            animate={{ scale: 1, y: 0 }}
            exit={{ scale: 0.94, y: 14 }}
            className="glass-card flex max-h-[86vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border-2 border-[#EC4899]/40 p-6 sm:p-7"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[#7C3AED]/20 pb-4">
              <div>
                <div className="inline-flex items-center gap-1.5 rounded-full bg-[#F5F0FF] px-3 py-1 font-mono text-[11px] font-bold text-[#7C3AED]">
                  <MapPin className="h-3.5 w-3.5 text-[#EC4899]" />
                  <span>ATTRACTION #{activeAttr.order}</span>
                  {visited && (
                    <span className="ml-1 inline-flex items-center gap-0.5 text-[#FBBF24]">
                      <Award className="h-3.5 w-3.5" />
                      BADGE EARNED
                    </span>
                  )}
                </div>
                <h2 className="mt-2 font-serifDisplay text-2xl font-extrabold text-[#2E1065] sm:text-3xl">
                  {activeAttr.name}
                </h2>
              </div>

              <button
                type="button"
                onClick={closeInfoPanel}
                aria-label="Close panel"
                className="btn-secondary rounded-xl p-2"
              >
                <X className="h-5 w-5 text-[#2E1065]" />
              </button>
            </div>

            {/* Scroll Area */}
            <div className="mt-4 flex-1 overflow-y-auto pr-1">
              {activeAttr.id === 'gate' && (
                <GatePanelContent onJump={(id) => fastTravel(id)} />
              )}
              {activeAttr.id === 'plaza' && <AboutPanelContent />}
              {activeAttr.id === 'ferris' && (
                <SkillsPanelContent initialCategory={selectedSkillCategory} />
              )}
              {activeAttr.id === 'train' && (
                <ExperiencePanelContent onBoardTrain={startTrainRide} />
              )}
              {activeAttr.id === 'carousel' && <EducationPanelContent />}
              {activeAttr.id === 'fortune' && <CertificationsPanelContent />}
              {activeAttr.id === 'arcade' && <ArcadeCodingProfilesContent />}
              {activeAttr.id === 'exit' && <ContactPortalContent />}
              {activeAttr.id === 'achievements_wall' && (
                <AchievementsWallPanelContent
                  unlocked={unlockedAchievements}
                  onPlayRide={(id) => openInfoPanel(id)}
                />
              )}

              {![
                'gate',
                'plaza',
                'ferris',
                'train',
                'carousel',
                'fortune',
                'arcade',
                'exit',
                'achievements_wall',
              ].includes(
                activeAttr.id
              ) && (
                <div className="rounded-2xl border border-[#7C3AED]/20 bg-[#F5F0FF]/80 p-4 text-sm leading-relaxed text-[#2E1065]/90">
                  <div className="flex items-center gap-2 font-heading text-xs font-bold uppercase tracking-wider text-[#7C3AED]">
                    <Sparkles className="h-4 w-4 text-[#EC4899]" />
                    <span>Upcoming Portfolio Ride Attraction</span>
                  </div>
                  <p className="mt-2">{activeAttr.placeholderText}</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="mt-5 flex flex-wrap items-center justify-end gap-3 border-t border-[#7C3AED]/20 pt-4">
              <button
                type="button"
                onClick={toggleMap}
                className="btn-secondary rounded-xl px-4 py-2.5 font-heading text-xs font-bold uppercase tracking-wider"
              >
                Open Map
              </button>
              <button
                type="button"
                onClick={closeInfoPanel}
                className="btn-primary rounded-xl px-5 py-2.5 font-heading text-xs font-bold uppercase tracking-wider"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
