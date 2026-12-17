import type { ProjectEntry } from '../../types/portfolio.ts';

export interface ProjectsListProps {
  readonly projects: readonly ProjectEntry[];
}

export function ProjectsList({ projects }: ProjectsListProps) {
  return (
    <>
      <header className="section-head">
        <p className="eyebrow">Development</p>
        <h2 id="projects-heading" className="section-title">
          Selected work
        </h2>
      </header>

      <ol className="projects">
        {projects.map((project, index) => (
          <li key={project.slug} className="project">
            <div className="project__meta">
              <span className="project__index">
                {String(index + 1).padStart(2, '0')}
              </span>
              <span className="project__year">{project.year}</span>
            </div>
            <h3 className="project__title">{project.title}</h3>
            <p className="project__summary">{project.summary}</p>
            <ul className="project__stack" aria-label="Technology stack">
              {project.stack.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </ul>
            {project.repoUrl || project.liveUrl ? (
              <div className="project__links">
                {project.repoUrl ? (
                  <a
                    className="text-link"
                    href={project.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub <span aria-hidden="true">↗</span>
                  </a>
                ) : null}
                {project.liveUrl ? (
                  <a
                    className="text-link"
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Live demo <span aria-hidden="true">↗</span>
                  </a>
                ) : null}
              </div>
            ) : null}
          </li>
        ))}
      </ol>
    </>
  );
}
