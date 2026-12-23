import { useState } from 'react';
import { motion } from 'framer-motion';
import { Cpu, Database, Layers, Network, Sparkles } from 'lucide-react';
import { skillsData } from '../data/skills';

const HUB_NODES = [
  { id: 'core', label: 'Core & AI/ML', x: 50, y: 18, color: '#7C3AED' },
  { id: 'web', label: 'Web', x: 82, y: 36, color: '#3B1F6B' },
  { id: 'libraries', label: 'ML Libraries', x: 76, y: 74, color: '#A78BFA' },
  { id: 'framework', label: 'Framework', x: 24, y: 74, color: '#D4A85A' },
  { id: 'database', label: 'Database', x: 18, y: 36, color: '#C9A87C' },
];

export default function Skills() {
  const [activeCategory, setActiveCategory] = useState(null);
  const [hoveredProjectTech, setHoveredProjectTech] = useState(null);

  const selectedCat =
    skillsData.resumeGroup.categories.find((c) => c.id === activeCategory) || null;

  return (
    <section id="skills" className="relative overflow-hidden py-24 sm:py-28">
      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.55 }}
          className="mb-12"
        >
          <span className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#7C3AED]">
            02 // Connected Tech Web
          </span>
          <h2 className="mt-2 font-serifDisplay text-3xl font-extrabold tracking-wide text-[#3B1F6B] sm:text-4xl">
            {skillsData.heading}
          </h2>
          <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#5B3E8C] sm:text-base">
            {skillsData.subtitle}
          </p>
        </motion.div>

        <div className="glass-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#E8D5B7] pb-5">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#A78BFA]/50 bg-[#EDE4FB] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#3B1F6B]">
                <Network className="h-3.5 w-3.5 text-[#7C3AED]" />
                {skillsData.resumeGroup.label}
              </span>
              <h3 className="mt-2 font-heading text-xl font-bold text-[#3B1F6B] sm:text-2xl">
                {skillsData.resumeGroup.badge}
              </h3>
              <p className="mt-1 text-sm text-[#5B3E8C]">{skillsData.resumeGroup.description}</p>
            </div>
            {activeCategory && (
              <button
                type="button"
                onClick={() => setActiveCategory(null)}
                className="btn-secondary rounded-lg px-3 py-1.5 font-mono text-xs font-semibold"
              >
                Show All Nodes
              </button>
            )}
          </div>

          <div className="mt-8 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            {/* Pastel Interactive Node Web */}
            <div className="relative mx-auto w-full max-w-md lg:col-span-5">
              <div className="relative aspect-square w-full rounded-2xl border border-[#E8D5B7] bg-[#FFFBF5] p-4">
                <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
                  <defs>
                    <radialGradient id="webGlowLight" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="rgba(167,139,250,0.3)" />
                      <stop offset="100%" stopColor="rgba(255,251,245,0)" />
                    </radialGradient>
                  </defs>

                  <circle cx="50" cy="50" r="44" fill="url(#webGlowLight)" />

                  {[16, 28, 39].map((r) => (
                    <circle
                      key={r}
                      cx="50"
                      cy="50"
                      r={r}
                      fill="none"
                      stroke="rgba(167,139,250,0.35)"
                      strokeWidth="0.4"
                      strokeDasharray="2 1.5"
                    />
                  ))}

                  {HUB_NODES.map((node, i) => {
                    const next = HUB_NODES[(i + 1) % HUB_NODES.length];
                    return (
                      <line
                        key={`ring-${node.id}`}
                        x1={node.x}
                        y1={node.y}
                        x2={next.x}
                        y2={next.y}
                        stroke="rgba(201,168,124,0.45)"
                        strokeWidth="0.45"
                      />
                    );
                  })}

                  {HUB_NODES.map((node) => {
                    const isHighlighted = !activeCategory || activeCategory === node.id;
                    return (
                      <g key={`strand-${node.id}`}>
                        <line
                          x1="50"
                          y1="50"
                          x2={node.x}
                          y2={node.y}
                          stroke={node.color}
                          strokeWidth={isHighlighted ? '0.85' : '0.35'}
                          strokeOpacity={isHighlighted ? 0.85 : 0.25}
                        />
                        <circle r="0.95" fill={node.color}>
                          <animateMotion
                            dur="2.8s"
                            repeatCount="indefinite"
                            path={`M50,50 L${node.x},${node.y}`}
                          />
                        </circle>
                      </g>
                    );
                  })}
                </svg>

                <button
                  type="button"
                  onClick={() => setActiveCategory(null)}
                  className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 flex-col items-center justify-center rounded-full border-2 border-[#7C3AED] bg-white text-center shadow-soft-purple transition hover:scale-105"
                >
                  <span className="font-display text-xs font-extrabold text-[#3B1F6B]">MM</span>
                  <span className="font-mono text-[8px] font-bold uppercase tracking-wider text-[#7C3AED]">
                    CORE
                  </span>
                </button>

                {HUB_NODES.map((node) => {
                  const isActive = activeCategory === node.id;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setActiveCategory(isActive ? null : node.id)}
                      onMouseEnter={() => setActiveCategory(node.id)}
                      style={{
                        left: `${node.x}%`,
                        top: `${node.y}%`,
                        borderColor: isActive ? '#7C3AED' : '#E8D5B7',
                      }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-xl border bg-white px-2.5 py-1.5 text-center shadow-sm transition hover:scale-105 focus:outline-none"
                    >
                      <span className="block whitespace-nowrap font-heading text-[11px] font-bold tracking-wide text-[#3B1F6B] sm:text-xs">
                        {node.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-center font-mono text-[11px] text-[#5B3E8C]">
                Hover or click a web node to spotlight its verified skills
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
              {skillsData.resumeGroup.categories.map((cat, idx) => {
                const isDimmed = Boolean(selectedCat && selectedCat.id !== cat.id);
                return (
                  <motion.div
                    key={cat.id}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.2 }}
                    transition={{ duration: 0.4, delay: idx * 0.06 }}
                    onMouseEnter={() => setActiveCategory(cat.id)}
                    onMouseLeave={() => setActiveCategory(null)}
                    className={`rounded-2xl border bg-[#FFFBF5] p-4 transition-all duration-300 ${isDimmed ? 'border-[#EDE4FB] opacity-55' : 'border-[#A78BFA] opacity-100 shadow-soft-purple'
                      }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-heading text-sm font-bold uppercase tracking-wider text-[#3B1F6B]">
                        {cat.title}
                      </span>
                      <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: cat.color }} />
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2">
                      {cat.items.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg border border-[#E8D5B7] bg-white px-2.5 py-1 text-xs font-medium text-[#3B1F6B]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.55 }}
          className="glass-card mt-8 rounded-3xl p-6 sm:p-8"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E8D5B7] pb-5">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#C9A87C] bg-[#F3E7D3] px-3 py-1 font-mono text-[11px] font-semibold uppercase tracking-widest text-[#3B1F6B]">
                <Layers className="h-3.5 w-3.5 text-[#7C3AED]" />
                {skillsData.projectGroup.badge}
              </span>
              <h3 className="mt-2 font-heading text-xl font-bold text-[#3B1F6B] sm:text-2xl">
                {skillsData.projectGroup.label}
              </h3>
              <p className="mt-1 text-sm text-[#5B3E8C]">{skillsData.projectGroup.description}</p>
            </div>
            <div className="hidden items-center gap-2 rounded-xl border border-[#E8D5B7] bg-[#FFFBF5] px-3 py-2 font-mono text-xs text-[#3B1F6B] sm:flex">
              <Cpu className="h-4 w-4 text-[#7C3AED]" />
              <span>{hoveredProjectTech || 'Hover a node to inspect role'}</span>
            </div>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {skillsData.projectGroup.items.map((item, idx) => (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, scale: 0.94 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, delay: idx * 0.03 }}
                onMouseEnter={() => setHoveredProjectTech(`${item.name} · ${item.category}`)}
                onMouseLeave={() => setHoveredProjectTech(null)}
                className="group relative flex flex-col justify-between rounded-2xl border border-[#EDE4FB] bg-white p-3.5 shadow-sm transition hover:-translate-y-1 hover:border-[#7C3AED]"
              >
                <div className="flex items-center justify-between">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <Sparkles className="h-3.5 w-3.5 text-[#C9A87C] transition group-hover:text-[#7C3AED]" />
                </div>
                <div className="mt-3">
                  <span className="block font-heading text-sm font-bold text-[#3B1F6B]">
                    {item.name}
                  </span>
                  <span className="mt-0.5 block font-mono text-[10px] uppercase tracking-wider text-[#5B3E8C]">
                    {item.category}
                  </span>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-5 flex items-center gap-2 font-mono text-[11px] text-[#5B3E8C]">
            <Database className="h-3.5 w-3.5 text-[#7C3AED]" />
            <span>
              Core resume competencies and project-applied technologies are intentionally separated with no artificial proficiency bars.
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
