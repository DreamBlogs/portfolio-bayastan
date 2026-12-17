import type { ProfileData } from '../../types/portfolio.ts';

export interface AboutSectionProps {
  readonly profile: ProfileData;
}

export function AboutSection({ profile }: AboutSectionProps) {
  return (
    <section id="about" className="section" aria-labelledby="about-heading">
      <div className="section__inner section__inner--split">
        <header className="section-head">
          <p className="eyebrow">Profile</p>
          <h2 id="about-heading" className="section-title">
            About
          </h2>
        </header>

        <div>
          <p className="lede">{profile.introSummary}</p>
          <div className="prose">
            {profile.aboutParagraphs.map((paragraph, i) => (
              <p key={i}>{paragraph}</p>
            ))}
          </div>

          {profile.facts.length > 0 ? (
            <dl className="facts">
              {profile.facts.map((fact) => (
                <div key={fact.label} className="facts__row">
                  <dt>{fact.label}</dt>
                  <dd>{fact.value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </div>
    </section>
  );
}
