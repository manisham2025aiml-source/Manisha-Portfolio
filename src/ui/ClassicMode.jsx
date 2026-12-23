import { Gamepad2 } from 'lucide-react';
import { useGameStore } from '../game/store';
import Navbar from '../components/Navbar';
import Hero from '../components/Hero';
import About from '../components/About';
import Skills from '../components/Skills';
import Projects from '../components/Projects';
import Experience from '../components/Experience';
import Education from '../components/Education';
import Certifications from '../components/Certifications';
import Achievements from '../components/Achievements';
import CodingProfiles from '../components/CodingProfiles';
import Contact from '../components/Contact';
import Footer from '../components/Footer';

export default function ClassicMode() {
  const switchToPark = useGameStore((s) => s.switchToPark);

  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <About />
        <Skills />
        <Projects />
        <Experience />
        <Education />
        <Certifications />
        <Achievements />
        <CodingProfiles />
        <Contact />
      </main>
      <Footer />

      <button
        type="button"
        onClick={() => {
          window.scrollTo({ top: 0, behavior: 'auto' });
          switchToPark();
        }}
        className="btn-primary fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full px-4 py-2.5 font-heading text-xs font-bold uppercase tracking-wider"
      >
        <Gamepad2 className="h-4 w-4" />
        <span>Play 3D Park Mode</span>
      </button>
    </>
  );
}
