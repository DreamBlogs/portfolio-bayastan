import { portfolioData } from './data/index.ts';
import { LilyStage } from './components/lily/LilyStage.tsx';
import { Terminal } from './components/terminal/Terminal.tsx';
import { AboutSection } from './components/sections/AboutSection.tsx';
import { SkillsSection } from './components/sections/SkillsSection.tsx';
import { ProjectsSection } from './components/sections/ProjectsSection.tsx';
import { ContactSection } from './components/sections/ContactSection.tsx';

export function App() {
  const { profile, quotes, skills, projects } = portfolioData;

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        skip to content
      </a>
      <main id="main-content">
        <LilyStage profile={profile} quotes={quotes} />
        <Terminal data={portfolioData} />
        <AboutSection profile={profile} />
        <SkillsSection skills={skills} />
        <ProjectsSection projects={projects} />
        <ContactSection profile={profile} />
      </main>
    </div>
  );
}
