import { profileData } from '../data/profile';

export default function Footer() {
  const scrollTo = (id) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <footer className="border-t border-[#7C3AED]/30 bg-[#F5F0FF]/60 py-10">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 text-center sm:px-6 md:flex-row md:text-left lg:px-8">
        <div>
          <div className="flex items-center justify-center gap-2.5 md:justify-start">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#7C3AED]/30 bg-white font-display text-xs font-extrabold text-[#2E1065]">
              {profileData.initials}
            </span>
            <span className="font-display text-sm font-bold tracking-widest text-[#2E1065]">
              {profileData.name}
            </span>
          </div>
          <p className="mt-2 font-mono text-[11px] text-[#2E1065]">
            Original fan-inspired interactive visuals. No official affiliation or endorsement implied.
          </p>
        </div>

        <div className="flex flex-wrap justify-center gap-5 font-heading text-xs font-semibold uppercase tracking-wider text-[#2E1065]">
          {['home', 'about', 'skills', 'projects', 'experience', 'achievements', 'contact'].map(
            (id) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollTo(id)}
                className="transition hover:text-[#7C3AED]"
              >
                {id}
              </button>
            )
          )}
        </div>
      </div>
    </footer>
  );
}
