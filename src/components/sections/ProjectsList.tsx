import { useState } from 'react';
import {
  tField,
  type Locale,
  type UiStrings,
} from '../../i18n/translations.ts';
import {
  evaluateProjectCapabilities,
  type ProjectCapabilities,
} from '../../i18n/contentGuards.ts';
import type { ProjectEntry } from '../../types/portfolio.ts';

export { evaluateProjectCapabilities, type ProjectCapabilities };

export interface ProjectsListProps {
  readonly projects: readonly ProjectEntry[];
  readonly locale: Locale;
  readonly ui: UiStrings;
}

export function ProjectsList({ projects, locale, ui }: ProjectsListProps) {
  const [expandedSlugs, setExpandedSlugs] = useState<Record<string, boolean>>(
    {}
  );
  const [mobilePreviewSlugs, setMobilePreviewSlugs] = useState<
    Record<string, boolean>
  >({});
  const [brokenPreviewSlugs, setBrokenPreviewSlugs] = useState<
    Record<string, boolean>
  >({});
  const [hoveredSlug, setHoveredSlug] = useState<string | null>(null);

  const toggleExpanded = (slug: string) => {
    setExpandedSlugs((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  const toggleMobilePreview = (slug: string) => {
    setMobilePreviewSlugs((prev) => ({ ...prev, [slug]: !prev[slug] }));
  };

  const markPreviewBroken = (slug: string) => {
    setBrokenPreviewSlugs((prev) => ({ ...prev, [slug]: true }));
  };

  return (
    <>
      <header className="section-head">
        <p className="eyebrow">{ui.workEyebrow}</p>
        <h2 id="projects-heading" className="section-title">
          {ui.workTitle}
        </h2>
      </header>

      <ol className="projects">
        {projects.map((project, index) => {
          const caps = evaluateProjectCapabilities(
            project,
            locale,
            Boolean(brokenPreviewSlugs[project.slug])
          );
          const isExpanded = Boolean(expandedSlugs[project.slug]);
          const isMobilePreviewOpen = Boolean(
            mobilePreviewSlugs[project.slug]
          );
          const isHoverOrFocus = hoveredSlug === project.slug;
          const detailsId = `project-details-${project.slug}`;
          const previewId = `project-preview-${project.slug}`;

          return (
            <li
              key={project.slug}
              className={`project${isHoverOrFocus ? ' project--active' : ''}`}
              onMouseEnter={() => setHoveredSlug(project.slug)}
              onMouseLeave={() =>
                setHoveredSlug((curr) =>
                  curr === project.slug ? null : curr
                )
              }
              onFocus={() => setHoveredSlug(project.slug)}
              onBlur={(e) => {
                if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                  setHoveredSlug((curr) =>
                    curr === project.slug ? null : curr
                  );
                }
              }}
            >
              <div className="project__meta">
                <span className="project__index">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <div className="project__meta-right">
                  {caps.hasStatus && project.status ? (
                    <span className="project__status">
                      {tField(project.status, locale)}
                    </span>
                  ) : null}
                  <span className="project__year">{project.year}</span>
                </div>
              </div>

              <h3 className="project__title">
                {tField(project.title, locale)}
              </h3>
              <p className="project__summary">
                {tField(project.summary, locale)}
              </p>

              <ul className="project__stack" aria-label={ui.stackAria}>
                {project.stack.map((tech) => (
                  <li key={tech}>{tech}</li>
                ))}
              </ul>

              {caps.hasRepoUrl ||
              caps.hasLiveUrl ||
              caps.hasExpandableDetails ||
              caps.hasPreviewImage ? (
                <div className="project__actions">
                  {caps.hasExpandableDetails ? (
                    <button
                      type="button"
                      className="project__action-btn"
                      aria-expanded={isExpanded}
                      aria-controls={detailsId}
                      onClick={() => toggleExpanded(project.slug)}
                    >
                      {isExpanded ? ui.collapseDetails : ui.expandDetails}
                      <span aria-hidden="true">{isExpanded ? '−' : '+'}</span>
                    </button>
                  ) : null}

                  {caps.hasPreviewImage ? (
                    <button
                      type="button"
                      className="project__action-btn project__preview-toggle"
                      aria-expanded={isMobilePreviewOpen}
                      aria-controls={previewId}
                      onClick={() => toggleMobilePreview(project.slug)}
                    >
                      {isMobilePreviewOpen ? ui.hidePreview : ui.showPreview}
                    </button>
                  ) : null}

                  {caps.hasRepoUrl && project.repoUrl ? (
                    <a
                      className="text-link"
                      href={project.repoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {ui.githubLink} <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}

                  {caps.hasLiveUrl && project.liveUrl ? (
                    <a
                      className="text-link"
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {ui.liveDemoLink} <span aria-hidden="true">↗</span>
                    </a>
                  ) : null}
                </div>
              ) : null}

              {caps.hasPreviewImage && project.previewImage ? (
                <figure
                  id={previewId}
                  className={`project__preview${
                    isHoverOrFocus ? ' project__preview--desktop-open' : ''
                  }${
                    isMobilePreviewOpen || isExpanded
                      ? ' project__preview--tap-open'
                      : ''
                  }`}
                >
                  <img
                    src={project.previewImage.src}
                    alt={tField(project.previewImage.alt, locale)}
                    loading="lazy"
                    decoding="async"
                    onError={() => markPreviewBroken(project.slug)}
                  />
                </figure>
              ) : null}

              {caps.hasExpandableDetails ? (
                <div
                  id={detailsId}
                  className="project__details"
                  hidden={!isExpanded}
                >
                  {caps.hasDetailedDescription &&
                  project.detailedDescription ? (
                    <p className="project__detail-text">
                      {tField(project.detailedDescription, locale)}
                    </p>
                  ) : null}

                  {caps.hasContribution && project.contribution ? (
                    <div className="project__contribution">
                      <span className="project__contribution-label">
                        {ui.contributionLabel}
                      </span>
                      <p className="project__contribution-text">
                        {tField(project.contribution, locale)}
                      </p>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
    </>
  );
}
