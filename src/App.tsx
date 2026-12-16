import { portfolioData } from './data/index.ts';
import { LilyStage } from './components/lily/LilyStage.tsx';

export function App() {
  const { profile, quotes } = portfolioData;

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        skip to content
      </a>
      <main id="main-content">
        <LilyStage profile={profile} quotes={quotes} />
      </main>
    </div>
  );
}
