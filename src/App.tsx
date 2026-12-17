import { portfolioData } from './data/index.ts';
import { SiteNav } from './components/layout/SiteNav.tsx';
import { EvolutionStage } from './components/evolution/EvolutionStage.tsx';
import { AboutSection } from './components/sections/AboutSection.tsx';
import { SkillsSection } from './components/sections/SkillsSection.tsx';
import { ContactSection } from './components/sections/ContactSection.tsx';

export function App() {
  const { profile, lilyStages, projects, skills } = portfolioData;

  return (
    <div className="app-shell">
      <a className="skip-link" href="#projects">
        Skip to selected work
      </a>
      <SiteNav brand={profile.heroWordmark} />
      <main>
        <EvolutionStage profile={profile} stages={lilyStages} projects={projects} />
        <AboutSection profile={profile} />
        <SkillsSection skills={skills} />
        <ContactSection profile={profile} />
      </main>
    </div>
  );
}
