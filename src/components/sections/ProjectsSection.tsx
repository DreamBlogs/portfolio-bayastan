import type { ProjectEntry } from '../../types/portfolio.ts';

export interface ProjectsSectionProps {
  readonly projects: readonly ProjectEntry[];
}

export function ProjectsSection({ projects }: ProjectsSectionProps) {
  return (
    <section
      id="projects"
      aria-labelledby="projects-heading"
      className="portfolio-section content-column"
    >
      <header className="portfolio-section__header">
        <span className="section-index">04 // PROJECTS</span>
        <h2 id="projects-heading" className="section-title">
          Projects
        </h2>
      </header>

      <div className="projects-list">
        {projects.map((project, index) => (
          <article key={project.slug} className="project-entry">
            <div className="project-entry__meta">
              <span className="ascii-marker">
                [{String(index + 1).padStart(2, '0')}]
              </span>
              <span className="project-entry__slug">{project.slug}</span>
              <span className="project-entry__year">{project.year}</span>
            </div>

            <h3 className="project-entry__title">{project.title}</h3>

            <p className="prose-paragraph project-entry__summary">
              {project.summary}
            </p>

            <p className="project-entry__stack" aria-label="Technologies used">
              <span className="ascii-tree" aria-hidden="true">
                stack //{' '}
              </span>
              {project.stack.join(' · ')}
            </p>

            {project.repoUrl || project.liveUrl ? (
              <div className="project-entry__links">
                {project.repoUrl ? (
                  <a
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="endpoint-link"
                  >
                    -&gt; source
                  </a>
                ) : null}
                {project.liveUrl ? (
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="endpoint-link"
                  >
                    -&gt; live
                  </a>
                ) : null}
              </div>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}
