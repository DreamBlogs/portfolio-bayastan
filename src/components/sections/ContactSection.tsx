import type { ProfileData } from '../../types/portfolio.ts';

export interface ContactSectionProps {
  readonly profile: ProfileData;
}

export function ContactSection({ profile }: ContactSectionProps) {
  return (
    <section
      id="contact"
      aria-labelledby="contact-heading"
      className="portfolio-section content-column"
    >
      <header className="portfolio-section__header">
        <span className="section-index">05 // CONTACT</span>
        <h2 id="contact-heading" className="section-title">
          Contact
        </h2>
      </header>

      <ul className="contact-list">
        {profile.contacts.map((endpoint) => (
          <li key={endpoint.id} className="contact-list__item">
            <span className="prompt-caret" aria-hidden="true">
              &gt;{' '}
            </span>
            <span className="contact-list__label">{endpoint.label}</span>
            <span className="ascii-tree" aria-hidden="true">
              -&gt;{' '}
            </span>
            <a
              href={endpoint.href}
              target={endpoint.external ? '_blank' : undefined}
              rel={endpoint.external ? 'noopener noreferrer' : undefined}
              className="endpoint-link"
            >
              {endpoint.value}
            </a>
          </li>
        ))}
      </ul>

      <footer className="site-eof">
        <span className="muted-line">
          EOF // {profile.ownerName} // pure static monospace build
        </span>
      </footer>
    </section>
  );
}
