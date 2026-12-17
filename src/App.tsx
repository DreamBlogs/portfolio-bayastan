import { portfolioData } from './data/index.ts';
import { useLocale } from './hooks/useLocale.ts';
import { useActiveSection } from './hooks/useActiveSection.ts';
import { SiteNav } from './components/layout/SiteNav.tsx';
import { EvolutionStage } from './components/evolution/EvolutionStage.tsx';
import { AboutSection } from './components/sections/AboutSection.tsx';
import { SkillsSection } from './components/sections/SkillsSection.tsx';
import { ContactSection } from './components/sections/ContactSection.tsx';

export function App() {
  const { profile, lilyStages, projects, skills } = portfolioData;
  const { locale, setLocale, ui } = useLocale(profile.seo);
  const activeSection = useActiveSection();

  return (
    <div className="app-shell">
      <a className="skip-link" href="#projects">
        {ui.skipToWork}
      </a>
      <SiteNav
        brand={profile.heroWordmark}
        locale={locale}
        onSelectLocale={setLocale}
        ui={ui}
        activeSection={activeSection}
      />
      <main>
        <EvolutionStage
          profile={profile}
          stages={lilyStages}
          projects={projects}
          locale={locale}
          ui={ui}
        />
        <AboutSection profile={profile} locale={locale} ui={ui} />
        <SkillsSection skills={skills} locale={locale} ui={ui} />
        <ContactSection profile={profile} locale={locale} ui={ui} />
      </main>
    </div>
  );
}
