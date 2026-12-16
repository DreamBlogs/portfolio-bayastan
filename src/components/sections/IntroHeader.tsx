import type { RefObject } from 'react';
import type { ProfileData } from '../../types/portfolio.ts';

export interface IntroHeaderProps {
  readonly profile: ProfileData;
  readonly reducedMotion: boolean;
  readonly progressReadoutRef: RefObject<HTMLSpanElement | null>;
}

const SECTION_NAV = [
  { href: '#terminal', label: 'terminal' },
  { href: '#about', label: 'about' },
  { href: '#skills', label: 'skills' },
  { href: '#projects', label: 'projects' },
  { href: '#contact', label: 'contact' },
] as const;

export function IntroHeader({
  profile,
  reducedMotion,
  progressReadoutRef,
}: IntroHeaderProps) {
  return (
    <header className="stage-topbar">
      <div className="stage-topbar__identity">
        <span className="section-index stage-topbar__index">
          01 // INTRODUCTION
        </span>
        <h1 id="intro-heading" className="stage-topbar__title">
          <span className="prompt-caret" aria-hidden="true">
            &gt;{' '}
          </span>
          {profile.ownerName}{' '}
          <span className="stage-topbar__role">// {profile.roleTagline}</span>
        </h1>
        <p className="stage-topbar__summary">{profile.introSummary}</p>
      </div>

      <div className="stage-topbar__right">
        <nav aria-label="Portfolio sections" className="stage-nav">
          <ul className="stage-nav__list">
            {SECTION_NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="stage-nav__link">
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="stage-topbar__telemetry" aria-hidden="true">
          <span ref={progressReadoutRef} className="stage-progress-readout">
            {reducedMotion ? '[bloom 100%]' : '[bloom 000%]'}
          </span>
        </div>
      </div>
    </header>
  );
}
