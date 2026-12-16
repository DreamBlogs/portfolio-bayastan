import type { SkillGroup } from '../../types/portfolio.ts';

export interface SkillsSectionProps {
  readonly skills: readonly SkillGroup[];
}

export function SkillsSection({ skills }: SkillsSectionProps) {
  return (
    <section
      id="skills"
      aria-labelledby="skills-heading"
      className="portfolio-section content-column"
    >
      <header className="portfolio-section__header">
        <span className="section-index">03 // SKILLS</span>
        <h2 id="skills-heading" className="section-title">
          Skills
        </h2>
      </header>

      <div className="skills-list">
        {skills.map((group, groupIndex) => (
          <div key={group.id} className="skills-group">
            <h3 className="skills-group__title">
              <span className="ascii-marker" aria-hidden="true">
                [{String(groupIndex + 1).padStart(2, '0')}]{' '}
              </span>
              {group.category}
            </h3>
            <ul className="skills-group__items">
              {group.items.map((item, itemIndex) => {
                const isLast = itemIndex === group.items.length - 1;
                const branch = isLast ? '└──' : '├──';
                return (
                  <li key={item} className="skills-group__item">
                    <span className="ascii-tree" aria-hidden="true">
                      {branch}{' '}
                    </span>
                    <span>{item}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
