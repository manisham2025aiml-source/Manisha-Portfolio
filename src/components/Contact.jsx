import { useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Github, Info, Linkedin, Lock, Mail, Phone, Send } from 'lucide-react';
import { profileData } from '../data/profile';
import { siteConfig } from '../data/config';

export default function Contact() {
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [openedNotice, setOpenedNotice] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const subject = encodeURIComponent(
      form.subject.trim() || `Portfolio Inquiry from ${form.name.trim() || 'Visitor'}`
    );
    const body = encodeURIComponent(
      `Name: ${form.name}\nEmail: ${form.email}\n\n${form.message}`
    );
    window.location.href = `mailto:${siteConfig.contact.email}?subject=${subject}&body=${body}`;
    setOpenedNotice(true);
  };

  return (
    <section id="contact" className="relative overflow-hidden py-24 sm:py-28">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 flex h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 items-center justify-center opacity-50"
      >
        <div className="animate-spin-slow absolute inset-0 rounded-full border-2 border-dashed border-[#FBBF24]/60" />
        <div className="animate-spin-reverse absolute inset-10 rounded-full border border-[#EC4899]/60" />
        <div className="animate-pulse-ring absolute inset-24 rounded-full border border-[#7C3AED]/30 bg-[#F5F0FF]/40" />
      </div>

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mb-12 text-center"
        >
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#7C3AED]">
            09 // Open The Portal
          </span>
          <h2 className="mt-2 font-serifDisplay text-3xl font-extrabold tracking-wide text-[#2E1065] sm:text-4xl">
            {profileData.contactSection.heading}
          </h2>
          <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-[#2E1065] sm:text-base">
            {profileData.contactSection.subtitle}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="glass-card flex flex-col justify-between rounded-3xl p-6 sm:p-8 lg:col-span-5"
          >
            <div>
              <h3 className="font-serifDisplay text-xl font-bold text-[#2E1065]">Direct Channels</h3>
              <p className="mt-2 text-sm text-[#2E1065]">
                Reach out directly for internships, collaborative projects, or technical discussions.
              </p>

              <div className="mt-6 space-y-4">
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="flex items-center gap-4 rounded-2xl border border-[#7C3AED]/30 bg-[#FFFAF5] p-4 transition hover:border-[#7C3AED]"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EC4899]/50 bg-[#F5F0FF] text-[#7C3AED]">
                    <Mail className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="block font-mono text-[10px] uppercase tracking-widest text-[#2E1065]">
                      Email
                    </span>
                    <span className="block truncate text-sm font-medium text-[#2E1065]">
                      {siteConfig.contact.email}
                    </span>
                  </div>
                </a>

                <a
                  href={siteConfig.contact.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-4 rounded-2xl border border-[#7C3AED]/30 bg-[#FFFAF5] p-4 transition hover:border-[#7C3AED]"
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EC4899]/50 bg-[#F5F0FF] text-[#7C3AED]">
                    <Linkedin className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <span className="block font-mono text-[10px] uppercase tracking-widest text-[#2E1065]">
                      LinkedIn
                    </span>
                    <span className="block truncate text-sm font-medium text-[#2E1065]">
                      linkedin.com/in/manisha-mani-943302382
                    </span>
                  </div>
                </a>

                {siteConfig.showPhone && (
                  <a
                    href={`tel:${siteConfig.contact.phone.replace(/\s+/g, '')}`}
                    className="flex items-center gap-4 rounded-2xl border border-[#7C3AED]/30 bg-[#FFFAF5] p-4 transition hover:border-[#7C3AED]"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#FBBF24] bg-[#F5F0FF] text-[#2E1065]">
                      <Phone className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="block font-mono text-[10px] uppercase tracking-widest text-[#2E1065]">
                        Phone
                      </span>
                      <span className="block text-sm font-medium text-[#2E1065]">
                        {siteConfig.contact.phone}
                      </span>
                    </div>
                  </a>
                )}

                {siteConfig.contact.github ? (
                  <a
                    href={siteConfig.contact.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 rounded-2xl border border-[#7C3AED]/30 bg-[#FFFAF5] p-4 transition hover:border-[#7C3AED]"
                  >
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EC4899]/50 bg-[#F5F0FF] text-[#2E1065]">
                      <Github className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <span className="block font-mono text-[10px] uppercase tracking-widest text-[#2E1065]">
                        GitHub
                      </span>
                      <span className="block truncate text-sm font-medium text-[#2E1065]">
                        {siteConfig.contact.github}
                      </span>
                    </div>
                  </a>
                ) : (
                  <div className="flex items-center gap-4 rounded-2xl border border-[#7C3AED]/30 bg-[#F5F0FF]/50 p-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#EC4899] bg-white text-[#2E1065]">
                      <Lock className="h-4 w-4" />
                    </div>
                    <div>
                      <span className="block font-mono text-[10px] uppercase tracking-widest text-[#2E1065]">
                        GitHub
                      </span>
                      <span className="block text-xs text-[#2E1065]">
                        Coming soon (editable in config)
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-6 border-t border-[#F5F0FF] pt-5">
              <a
                href={siteConfig.resumePath}
                download={siteConfig.resumeFileName}
                className="btn-secondary flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3.5 font-heading text-sm font-bold uppercase tracking-wider"
              >
                <Download className="h-4 w-4 text-[#7C3AED]" />
                <span>Download Resume (PDF)</span>
              </a>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.55 }}
            className="glass-card rounded-3xl p-6 sm:p-8 lg:col-span-7"
          >
            <h3 className="font-serifDisplay text-xl font-bold text-[#2E1065]">Send a Message</h3>
            <p className="mt-1.5 flex items-start gap-2 text-xs leading-relaxed text-[#2E1065]">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#7C3AED]" />
              <span>
                Note: This portfolio runs purely on the frontend without a mail server. Submitting opens your default email app with a pre-filled draft to{' '}
                <span className="font-semibold text-[#7C3AED]">{siteConfig.contact.email}</span>.
              </span>
            </p>

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[#2E1065]"
                  >
                    Name
                  </label>
                  <input
                    id="contact-name"
                    name="name"
                    type="text"
                    required
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Your name"
                    className="w-full rounded-xl border border-[#7C3AED]/30 bg-white px-4 py-3 text-sm text-[#2E1065] placeholder-[#2E1065]/50 transition focus:border-[#7C3AED] focus:outline-none"
                  />
                </div>
                <div>
                  <label
                    htmlFor="contact-email"
                    className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[#2E1065]"
                  >
                    Email
                  </label>
                  <input
                    id="contact-email"
                    name="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#7C3AED]/30 bg-white px-4 py-3 text-sm text-[#2E1065] placeholder-[#2E1065]/50 transition focus:border-[#7C3AED] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-subject"
                  className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[#2E1065]"
                >
                  Subject
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  required
                  value={form.subject}
                  onChange={handleChange}
                  placeholder="Internship / Collaboration / Project Inquiry"
                  className="w-full rounded-xl border border-[#7C3AED]/30 bg-white px-4 py-3 text-sm text-[#2E1065] placeholder-[#2E1065]/50 transition focus:border-[#7C3AED] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="mb-1.5 block font-mono text-xs uppercase tracking-wider text-[#2E1065]"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  name="message"
                  rows={5}
                  required
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Tell me about your idea or opportunity..."
                  className="w-full resize-none rounded-xl border border-[#7C3AED]/30 bg-white px-4 py-3 text-sm text-[#2E1065] placeholder-[#2E1065]/50 transition focus:border-[#7C3AED] focus:outline-none"
                />
              </div>

              <button
                type="submit"
                className="btn-primary inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3.5 font-heading text-sm font-bold uppercase tracking-wider"
              >
                <Send className="h-4 w-4" />
                <span>Open Pre-Filled Email Draft</span>
              </button>

              {openedNotice && (
                <p className="rounded-xl border border-[#EC4899]/50 bg-[#F5F0FF] px-4 py-3 font-mono text-xs text-[#2E1065]">
                  Your mailto: draft has been triggered in your email client. Please click send there to complete delivery.
                </p>
              )}
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
