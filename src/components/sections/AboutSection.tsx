import {
  isConfiguredValue,
  tField,
  type Locale,
  type UiStrings,
} from '../../i18n/translations.ts';
import type { ProfileData } from '../../types/portfolio.ts';

export interface AboutSectionProps {
  readonly profile: ProfileData;
  readonly locale: Locale;
  readonly ui: UiStrings;
}

export function AboutSection({ profile, locale, ui }: AboutSectionProps) {
  const showProfessionalIntro = isConfiguredValue(
    profile.professionalIntro,
    locale
  );

  return (
    <section id="about" className="section" aria-labelledby="about-heading">
      <div className="section__inner section__inner--split">
        <header className="section-head">
          <p className="eyebrow">{ui.aboutEyebrow}</p>
          <h2 id="about-heading" className="section-title">
            {ui.aboutTitle}
          </h2>
        </header>

        <div>
          <div className="profile-identity">
            <p className="profile-identity__name">
              {tField(profile.ownerName, locale)}
            </p>
            <p className="profile-identity__role">
              {tField(profile.roleTagline, locale)}
            </p>
            {showProfessionalIntro && profile.professionalIntro ? (
              <p className="profile-identity__intro">
                {tField(profile.professionalIntro, locale)}
              </p>
            ) : null}
          </div>

          <p className="lede">{tField(profile.introSummary, locale)}</p>
          <div className="prose">
            {profile.aboutParagraphs.map((paragraph, i) => (
              <p key={i}>{tField(paragraph, locale)}</p>
            ))}
          </div>

          {profile.facts.length > 0 ? (
            <dl className="facts">
              {profile.facts.map((fact) => (
                <div key={fact.id} className="facts__row">
                  <dt>{tField(fact.label, locale)}</dt>
                  <dd>{tField(fact.value, locale)}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </div>
    </section>
  );
}
