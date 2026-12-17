import type { ProfileData } from '../../types/portfolio.ts';

export interface ContactSectionProps {
  readonly profile: ProfileData;
}

export function ContactSection({ profile }: ContactSectionProps) {
  return (
    <section id="contact" className="section" aria-labelledby="contact-heading">
      <div className="section__inner section__inner--split">
        <header className="section-head">
          <p className="eyebrow">Get in touch</p>
          <h2 id="contact-heading" className="section-title">
            Contact
          </h2>
        </header>

        <ul className="contacts">
          {profile.contacts.map((c) => (
            <li key={c.id} className="contacts__row">
              <span className="contacts__label">{c.label}</span>
              <a
                className="contacts__link"
                href={c.href}
                target={c.external ? '_blank' : undefined}
                rel={c.external ? 'noopener noreferrer' : undefined}
              >
                {c.value}
              </a>
            </li>
          ))}
        </ul>
      </div>

      <footer className="site-footer">
        <span>{profile.heroWordmark}</span>
        <a className="text-link" href="#top">
          Back to top <span aria-hidden="true">↑</span>
        </a>
      </footer>
    </section>
  );
}
