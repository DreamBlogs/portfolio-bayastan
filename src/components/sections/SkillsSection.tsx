import type { SkillGroup } from '../../types/portfolio.ts';

export interface SkillsSectionProps {
  readonly skills: readonly SkillGroup[];
}

export function SkillsSection({ skills }: SkillsSectionProps) {
  return (
    <section id="skills" className="section" aria-labelledby="skills-heading">
      <div className="section__inner section__inner--split">
        <header className="section-head">
          <p className="eyebrow">Toolkit</p>
          <h2 id="skills-heading" className="section-title">
            Skills
          </h2>
        </header>

        <div className="skills">
          {skills.map((group) => (
            <div key={group.id} className="skills__group">
              <h3 className="skills__title">{group.category}</h3>
              <ul className="skills__items">
                {group.items.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
