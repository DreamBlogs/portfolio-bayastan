import {
  tField,
  type Locale,
  type UiStrings,
} from '../../i18n/translations.ts';
import type { SkillGroup } from '../../types/portfolio.ts';

export interface SkillsSectionProps {
  readonly skills: readonly SkillGroup[];
  readonly locale: Locale;
  readonly ui: UiStrings;
}

export function SkillsSection({ skills, locale, ui }: SkillsSectionProps) {
  return (
    <section id="skills" className="section" aria-labelledby="skills-heading">
      <div className="section__inner section__inner--split">
        <header className="section-head">
          <p className="eyebrow">{ui.skillsEyebrow}</p>
          <h2 id="skills-heading" className="section-title">
            {ui.skillsTitle}
          </h2>
        </header>

        <div className="skills">
          {skills.map((group) => (
            <div key={group.id} className="skills__group">
              <h3 className="skills__title">
                {tField(group.category, locale)}
              </h3>
              <ul className="skills__items">
                {group.items.map((item, idx) => {
                  const text = tField(item, locale);
                  return <li key={`${group.id}-${idx}`}>{text}</li>;
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
