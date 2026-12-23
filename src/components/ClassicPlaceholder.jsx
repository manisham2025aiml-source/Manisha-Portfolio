import { useState } from 'react';
import {
  ArrowLeft,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Code2,
  Download,
  ExternalLink,
  GraduationCap,
  Image as ImageIcon,
  Linkedin,
  Mail,
  Phone,
  Send,
  Sparkles,
  Trophy,
} from 'lucide-react';
import { useGameStore } from '../store/gameStore';
import { profileData } from '../data/profile';
import { skillsData } from '../data/skills';
import { ALL_PORTFOLIO_PROJECTS } from '../data/projects';
import { experienceData } from '../data/experience';
import { educationData } from '../data/education';
import { certificationsData } from '../data/certifications';
import { achievementsData } from '../data/achievements';
import { siteConfig } from '../data/config';
import { ProjectDetailCardBody } from './ProjectCardPanel';

const NAV_LINKS = [
  { id: 'about', label: 'About' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'experience', label: 'Experience' },
  { id: 'education', label: 'Education' },
  { id: 'certifications', label: 'Certifications' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'coding', label: 'Coding' },
  { id: 'contact', label: 'Contact' },
];

export default function ClassicPlaceholder() {
  const backToStart = useGameStore((s) => s.backToStart);
  const [senderName, setSenderName] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');

  const handleMailto = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(`Portfolio Inquiry from ${senderName || 'Visitor'}`);
    const body = encodeURIComponent(
      `Name: ${senderName || 'Visitor'}\nEmail: ${senderEmail || 'N/A'}\n\n${message}`
    );
    window.location.href = `mailto:${siteConfig.contact.email}?subject=${subject}&body=${body}`;
  };

  return (
    <div className="min-h-screen bg-[#F5F0FF] text-[#2E1065]">
      {/* Sticky Sunset Glass Top Nav */}
      <header className="sticky top-0 z-30 border-b border-[#7C3AED]/20 bg-[#FFFAF5]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#EC4899] font-heading text-xs font-extrabold text-white">
              {profileData.initials}
            </span>
            <div>
              <p className="font-serifDisplay text-sm font-extrabold text-[#2E1065]">
                {profileData.name}
              </p>
              <p className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#7C3AED]">
                Classic Portfolio Mode
              </p>
            </div>
          </div>

          <nav className="hidden flex-wrap items-center gap-4 text-xs font-semibold text-[#2E1065]/80 lg:flex">
            {NAV_LINKS.map((link) => (
              <a
                key={link.id}
                href={`#${link.id}`}
                className="transition hover:text-[#EC4899]"
              >
                {link.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <a
              href={siteConfig.resumePath}
              download={siteConfig.resumeFileName}
              className="btn-secondary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-heading text-xs font-bold"
            >
              <Download className="h-3.5 w-3.5 text-[#EC4899]" />
              <span className="hidden sm:inline">Resume</span>
            </a>

            <button
              type="button"
              onClick={backToStart}
              className="btn-primary inline-flex items-center gap-1.5 rounded-xl px-4 py-2 font-heading text-xs font-bold"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>3D Sunset Park</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl space-y-14 px-4 py-10 sm:px-6">
        {/* HERO SECTION */}
        <section className="glass-card rounded-3xl p-6 sm:p-10">
          <div className="grid items-center gap-8 md:grid-cols-[1fr_auto]">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[#7C3AED]/25 bg-[#FFFAF5] px-4 py-1 text-xs font-bold text-[#7C3AED]">
                <Sparkles className="h-3.5 w-3.5 text-[#EC4899]" />
                <span>{profileData.greeting}</span>
              </div>
              <h1 className="mt-4 font-serifDisplay text-4xl font-extrabold tracking-tight text-[#2E1065] sm:text-5xl">
                {profileData.name}
              </h1>
              <p className="mt-2 font-heading text-base font-bold text-[#7C3AED] sm:text-lg">
                {profileData.title}
              </p>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#2E1065]/90">
                {profileData.heroSummary}
              </p>
              <p className="mt-2 font-mono text-xs font-bold text-[#EC4899]">
                &ldquo;{profileData.tagline}&rdquo;
              </p>

              <div className="mt-6 flex flex-wrap gap-2.5">
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-heading text-xs font-bold"
                >
                  <Mail className="h-4 w-4" />
                  <span>{siteConfig.contact.email}</span>
                </a>
                <a
                  href={siteConfig.contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-heading text-xs font-bold"
                >
                  <Linkedin className="h-4 w-4 text-[#7C3AED]" />
                  <span>LinkedIn</span>
                </a>
                <a
                  href={siteConfig.resumePath}
                  download={siteConfig.resumeFileName}
                  className="btn-secondary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-heading text-xs font-bold"
                >
                  <Download className="h-4 w-4 text-[#EC4899]" />
                  <span>Download Resume</span>
                </a>
              </div>
            </div>

            {/* Profile Photo / MM Emblem */}
            <div className="flex flex-col items-center">
              {siteConfig.photoUrl ? (
                <img
                  src={siteConfig.photoUrl}
                  alt={profileData.name}
                  className="h-40 w-40 rounded-3xl border-4 border-[#FFFAF5] object-cover shadow-xl ring-2 ring-[#EC4899]/40"
                />
              ) : (
                <div className="flex h-40 w-40 flex-col items-center justify-center rounded-3xl border-4 border-[#FFFAF5] bg-gradient-to-br from-[#7C3AED] via-[#EC4899] to-[#FBBF24] text-white shadow-xl">
                  <span className="font-serifDisplay text-4xl font-extrabold">
                    {profileData.initials}
                  </span>
                  <span className="mt-1 font-mono text-[10px] uppercase tracking-widest text-white/90">
                    Photo Slot
                  </span>
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ABOUT SECTION */}
        <section id="about" className="scroll-mt-20 space-y-5">
          <h2 className="font-serifDisplay text-2xl font-extrabold text-[#2E1065] sm:text-3xl">
            {profileData.about.heading}
          </h2>
          <div className="rounded-3xl border border-[#7C3AED]/20 bg-[#FFFAF5] p-6 shadow-sm">
            <div className="space-y-3 text-sm leading-relaxed text-[#2E1065]/90">
              {profileData.about.paragraphs.map((p, idx) => (
                <p key={idx}>{p}</p>
              ))}
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              {profileData.about.cards.map((card) => (
                <div
                  key={card.id}
                  className="rounded-2xl border border-[#7C3AED]/20 bg-[#F5F0FF] p-4"
                >
                  <span className="font-mono text-xs font-bold text-[#EC4899]">{card.id}</span>
                  <h3 className="mt-1 font-heading text-base font-extrabold text-[#2E1065]">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#2E1065]/85">
                    {card.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SKILLS SECTION */}
        <section id="skills" className="scroll-mt-20 space-y-5">
          <div>
            <h2 className="font-serifDisplay text-2xl font-extrabold text-[#2E1065] sm:text-3xl">
              {skillsData.heading}
            </h2>
            <p className="mt-1 text-sm text-[#2E1065]/80">{skillsData.subtitle}</p>
          </div>

          <div className="rounded-3xl border border-[#7C3AED]/20 bg-[#FFFAF5] p-6 shadow-sm">
            <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#7C3AED]">
              {skillsData.resumeGroup.label}
            </p>
            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {skillsData.resumeGroup.categories.map((cat) => (
                <div
                  key={cat.id}
                  className="rounded-2xl border border-[#7C3AED]/15 bg-[#F5F0FF]/80 p-4"
                >
                  <h3 className="font-heading text-sm font-extrabold text-[#2E1065]">
                    {cat.title}
                  </h3>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {cat.items.map((item) => (
                      <span
                        key={item}
                        className="rounded-lg border border-[#7C3AED]/20 bg-[#FFFAF5] px-2.5 py-1 text-xs font-semibold text-[#2E1065]"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-6 border-t border-[#7C3AED]/15 pt-5">
              <p className="font-mono text-xs font-bold uppercase tracking-widest text-[#EC4899]">
                {skillsData.projectGroup.label}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                {skillsData.projectGroup.items.map((item) => (
                  <span
                    key={item.name}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#7C3AED]/20 bg-[#F5F0FF] px-3 py-1.5 text-xs font-bold text-[#2E1065]"
                  >
                    <span>{item.name}</span>
                    <span className="font-mono text-[10px] text-[#7C3AED]">{item.category}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* PROJECTS SECTION */}
        <section id="projects" className="scroll-mt-20 space-y-5">
          <div>
            <h2 className="font-serifDisplay text-2xl font-extrabold text-[#2E1065] sm:text-3xl">
              Featured &amp; Additional Projects
            </h2>
            <p className="mt-1 text-sm text-[#2E1065]/80">
              All 6 software, AI/ML, and IoT systems built by Manisha M.
            </p>
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            {ALL_PORTFOLIO_PROJECTS.map((project) => (
              <div key={project.id} className="space-y-3">
                {project.links?.screenshotUrl ? (
                  <img
                    src={project.links.screenshotUrl}
                    alt={`${project.title} screenshot`}
                    className="h-44 w-full rounded-2xl border border-[#7C3AED]/20 object-cover"
                  />
                ) : (
                  <div className="flex h-24 items-center justify-center gap-2 rounded-2xl border border-dashed border-[#7C3AED]/30 bg-[#FFFAF5]/70 text-xs font-semibold text-[#7C3AED]/80">
                    <ImageIcon className="h-4 w-4" />
                    <span>{project.title} Screenshot Slot (src/data/config.js)</span>
                  </div>
                )}
                <ProjectDetailCardBody project={project} />
              </div>
            ))}
          </div>
        </section>

        {/* EXPERIENCE SECTION */}
        <section id="experience" className="scroll-mt-20 space-y-5">
          <div className="flex items-center gap-2.5">
            <Briefcase className="h-6 w-6 text-[#EC4899]" />
            <h2 className="font-serifDisplay text-2xl font-extrabold text-[#2E1065] sm:text-3xl">
              {experienceData.heading}
            </h2>
          </div>
          <div className="rounded-3xl border border-[#7C3AED]/20 bg-[#FFFAF5] p-6 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="font-heading text-lg font-extrabold text-[#2E1065]">
                  {experienceData.role}
                </h3>
                <p className="text-sm font-semibold text-[#7C3AED]">
                  {experienceData.organization}
                </p>
              </div>
              <span className="rounded-full bg-[#F5F0FF] px-3.5 py-1 font-mono text-xs font-bold text-[#2E1065]">
                {experienceData.duration}
              </span>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-[#2E1065]/85">
              {experienceData.selectionNote} {experienceData.additionalDelivery}
            </p>
            <div className="mt-5 grid gap-4 md:grid-cols-3">
              {experienceData.missions.map((m) => (
                <div key={m.id} className="rounded-2xl border border-[#7C3AED]/15 bg-[#F5F0FF] p-4">
                  <p className="font-mono text-[11px] font-bold text-[#EC4899]">{m.id}</p>
                  <h4 className="mt-1 font-heading text-sm font-extrabold text-[#2E1065]">
                    {m.title}
                  </h4>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#2E1065]/85">{m.summary}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {m.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-md bg-[#FFFAF5] px-2 py-0.5 font-mono text-[10px] font-bold text-[#7C3AED]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* EDUCATION SECTION */}
        <section id="education" className="scroll-mt-20 space-y-5">
          <div className="flex items-center gap-2.5">
            <GraduationCap className="h-6 w-6 text-[#7C3AED]" />
            <h2 className="font-serifDisplay text-2xl font-extrabold text-[#2E1065] sm:text-3xl">
              {educationData.heading}
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {educationData.milestones.map((ed) => (
              <div
                key={ed.id}
                className="rounded-3xl border border-[#7C3AED]/20 bg-[#FFFAF5] p-6 shadow-sm"
              >
                <span className="font-mono text-xs font-bold text-[#EC4899]">{ed.period}</span>
                <h3 className="mt-1 font-heading text-base font-extrabold text-[#2E1065]">
                  {ed.degree}
                </h3>
                <p className="mt-0.5 text-xs font-semibold text-[#7C3AED]">{ed.institution}</p>
                <p className="mt-2 text-xs text-[#2E1065]/85">
                  {ed.detail} {ed.score ? `• Score: ${ed.score}` : ''}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* CERTIFICATIONS SECTION */}
        <section id="certifications" className="scroll-mt-20 space-y-5">
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-6 w-6 text-[#14B8A6]" />
            <h2 className="font-serifDisplay text-2xl font-extrabold text-[#2E1065] sm:text-3xl">
              {certificationsData.heading}
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            {certificationsData.certifications.map((cert) => (
              <div
                key={cert.id}
                className="rounded-2xl border border-[#7C3AED]/20 bg-[#FFFAF5] p-5 shadow-sm"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] font-bold uppercase text-[#EC4899]">
                    {cert.type}
                  </span>
                  <span className="text-xs font-semibold text-[#7C3AED]">{cert.issuer}</span>
                </div>
                <h3 className="mt-1 font-heading text-sm font-extrabold text-[#2E1065]">
                  {cert.title}
                </h3>
                {cert.modules?.length > 0 && (
                  <ul className="mt-2 space-y-1 text-xs text-[#2E1065]/85">
                    {cert.modules.map((m) => (
                      <li key={m} className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#14B8A6]" />
                        <span>{m}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            ))}
          </div>

          <div className="rounded-3xl border border-[#7C3AED]/20 bg-[#FFFAF5] p-5">
            <p className="font-heading text-xs font-extrabold uppercase tracking-wider text-[#7C3AED]">
              Trainings &amp; Courses
            </p>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {certificationsData.trainings.map((tr) => (
                <div key={tr.id} className="rounded-xl border border-[#7C3AED]/15 bg-[#F5F0FF] p-3">
                  <p className="font-heading text-xs font-bold text-[#2E1065]">{tr.title}</p>
                  <p className="font-mono text-[10px] font-semibold text-[#7C3AED]">{tr.issuer}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ACHIEVEMENTS & HACKATHONS SECTION */}
        <section id="achievements" className="scroll-mt-20 space-y-5">
          <div className="flex items-center gap-2.5">
            <Award className="h-6 w-6 text-[#FBBF24]" />
            <h2 className="font-serifDisplay text-2xl font-extrabold text-[#2E1065] sm:text-3xl">
              {achievementsData.heading}
            </h2>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {achievementsData.achievements.map((ach) => (
              <div
                key={ach.id}
                className="rounded-2xl border border-[#7C3AED]/20 bg-[#FFFAF5] p-5 shadow-sm"
              >
                <span className="font-mono text-[10px] font-bold uppercase text-[#EC4899]">
                  {ach.badge}
                </span>
                <h3 className="mt-1 font-heading text-sm font-extrabold text-[#2E1065]">
                  {ach.title}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-[#2E1065]/85">{ach.detail}</p>
              </div>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {achievementsData.hackathons.map((h) => (
              <div key={h.id} className="rounded-2xl border border-[#FBBF24]/40 bg-[#FFFBEB] p-4">
                <h4 className="font-heading text-sm font-extrabold text-[#2E1065]">{h.title}</h4>
                <p className="font-mono text-xs font-semibold text-[#B45309]">{h.organizer}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CODING PROFILES SECTION */}
        <section id="coding" className="scroll-mt-20 space-y-5">
          <div className="flex items-center gap-2.5">
            <Trophy className="h-6 w-6 text-[#22D3EE]" />
            <h2 className="font-serifDisplay text-2xl font-extrabold text-[#2E1065] sm:text-3xl">
              {achievementsData.codingProfiles.heading}
            </h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            {[
              {
                key: 'leetcode',
                profile: achievementsData.codingProfiles.leetcode,
                url: siteConfig.codingProfiles.leetcode,
              },
              {
                key: 'skillrack',
                profile: achievementsData.codingProfiles.skillrack,
                url: siteConfig.codingProfiles.skillrack,
              },
            ].map(({ key, profile, url }) => (
              <div
                key={key}
                className="rounded-3xl border border-[#7C3AED]/25 bg-[#FFFAF5] p-6 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-heading text-lg font-extrabold text-[#2E1065]">
                    {profile.name}
                  </h3>
                  <Code2 className="h-5 w-5 text-[#7C3AED]" />
                </div>
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {profile.stats.map((st) => (
                    <div key={st.label} className="rounded-xl bg-[#F5F0FF] p-3 text-center">
                      <p className="font-display text-2xl font-extrabold text-[#7C3AED]">
                        {st.value}
                        {st.suffix}
                      </p>
                      <p className="font-mono text-[10px] font-bold uppercase text-[#2E1065]/80">
                        {st.label}
                      </p>
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  {url ? (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn-primary inline-flex items-center gap-2 rounded-xl px-4 py-2 font-heading text-xs font-bold"
                    >
                      <ExternalLink className="h-3.5 w-3.5" />
                      <span>Open {profile.name} Profile</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      disabled
                      className="inline-flex cursor-not-allowed items-center gap-2 rounded-xl border border-[#7C3AED]/20 bg-[#F5F0FF] px-4 py-2 font-heading text-xs font-bold text-[#2E1065]/50"
                    >
                      <span>{profile.name} URL • Coming soon</span>
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* CONTACT SECTION */}
        <section id="contact" className="scroll-mt-20 space-y-5">
          <div className="rounded-3xl border-2 border-[#7C3AED]/25 bg-[#FFFAF5] p-6 sm:p-8 shadow-sm">
            <h2 className="font-serifDisplay text-2xl font-extrabold text-[#2E1065] sm:text-3xl">
              {profileData.contactSection.heading}
            </h2>
            <p className="mt-1.5 text-sm text-[#2E1065]/85">
              {profileData.contactSection.subtitle}
            </p>

            <div className="mt-6 grid gap-6 md:grid-cols-2">
              <div className="space-y-3 text-xs">
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="flex items-center gap-3 rounded-2xl border border-[#7C3AED]/20 bg-[#F5F0FF] p-4 font-bold text-[#2E1065] hover:border-[#EC4899]"
                >
                  <Mail className="h-4 w-4 text-[#EC4899]" />
                  <span>{siteConfig.contact.email}</span>
                </a>
                {siteConfig.showPhone && (
                  <a
                    href={`tel:${siteConfig.contact.phone}`}
                    className="flex items-center gap-3 rounded-2xl border border-[#7C3AED]/20 bg-[#F5F0FF] p-4 font-bold text-[#2E1065] hover:border-[#EC4899]"
                  >
                    <Phone className="h-4 w-4 text-[#14B8A6]" />
                    <span>{siteConfig.contact.phone}</span>
                  </a>
                )}
                <a
                  href={siteConfig.contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 rounded-2xl border border-[#7C3AED]/20 bg-[#F5F0FF] p-4 font-bold text-[#2E1065] hover:border-[#EC4899]"
                >
                  <Linkedin className="h-4 w-4 text-[#7C3AED]" />
                  <span>LinkedIn Profile</span>
                </a>
              </div>

              <form onSubmit={handleMailto} className="space-y-3">
                <input
                  type="text"
                  placeholder="Your Name"
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  className="w-full rounded-xl border border-[#7C3AED]/25 bg-[#F5F0FF] px-3.5 py-2.5 text-xs text-[#2E1065] outline-none focus:border-[#EC4899]"
                />
                <input
                  type="email"
                  placeholder="Your Email"
                  value={senderEmail}
                  onChange={(e) => setSenderEmail(e.target.value)}
                  className="w-full rounded-xl border border-[#7C3AED]/25 bg-[#F5F0FF] px-3.5 py-2.5 text-xs text-[#2E1065] outline-none focus:border-[#EC4899]"
                />
                <textarea
                  rows={3}
                  placeholder="Your message..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full rounded-xl border border-[#7C3AED]/25 bg-[#F5F0FF] px-3.5 py-2.5 text-xs text-[#2E1065] outline-none focus:border-[#EC4899]"
                />
                <button
                  type="submit"
                  className="btn-primary inline-flex items-center gap-2 rounded-xl px-5 py-2.5 font-heading text-xs font-bold uppercase tracking-wider"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>Send Email</span>
                </button>
              </form>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
