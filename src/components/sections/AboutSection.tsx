import type { ProfileData } from '../../types/portfolio.ts';

export interface AboutSectionProps {
  readonly profile: ProfileData;
}

export function AboutSection({ profile }: AboutSectionProps) {
  return (
    <section
      id="about"
      aria-labelledby="about-heading"
      className="portfolio-section content-column"
    >
      <header className="portfolio-section__header">
        <span className="section-index">02 // ABOUT ME</span>
        <h2 id="about-heading" className="section-title">
          About Me
        </h2>
      </header>

      <div className="prose-stack">
        {profile.aboutParagraphs.map((paragraph, index) => (
          <p key={index} className="prose-paragraph">
            {paragraph}
          </p>
        ))}
      </div>

      {profile.facts.length > 0 ? (
        <dl className="facts-list" aria-label="Key profile facts">
          {profile.facts.map((fact) => (
            <div key={fact.label} className="facts-list__row">
              <dt className="facts-list__term">{fact.label}</dt>
              <dd className="facts-list__value">
                <span className="ascii-marker" aria-hidden="true">
                  ::{' '}
                </span>
                {fact.value}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
    </section>
  );
}
