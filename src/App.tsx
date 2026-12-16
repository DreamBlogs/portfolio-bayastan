import { portfolioData } from './data/index.ts';
import { LilySvg } from './components/lily/LilySvg.tsx';

export function App() {
  const { profile } = portfolioData;

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        skip to content
      </a>
      <main id="main-content" className="content-column scaffold-header">
        <span className="section-index">01 // INTRODUCTION</span>
        <h1 className="section-title">{profile.ownerName}</h1>
        <p>{profile.roleTagline}</p>
        <p className="muted-line">&gt; {profile.introSummary}</p>
        <LilySvg initialProgress={0} />
      </main>
    </div>
  );
}
