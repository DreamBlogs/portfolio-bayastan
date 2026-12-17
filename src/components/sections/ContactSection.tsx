import { useEffect, useState } from 'react';
import {
  isConfiguredValue,
  tField,
  type Locale,
  type UiStrings,
} from '../../i18n/translations.ts';
import { filterConfiguredContacts } from '../../i18n/contentGuards.ts';
import type { ProfileData } from '../../types/portfolio.ts';

export { filterConfiguredContacts };

export interface ContactSectionProps {
  readonly profile: ProfileData;
  readonly locale: Locale;
  readonly ui: UiStrings;
}

export function ContactSection({ profile, locale, ui }: ContactSectionProps) {
  const [resumeAvailable, setResumeAvailable] = useState(false);

  const resumeUrl = profile.resumePdfUrl;
  const hasConfiguredResume = isConfiguredValue(resumeUrl);

  useEffect(() => {
    if (!hasConfiguredResume || !resumeUrl) {
      setResumeAvailable(false);
      return undefined;
    }

    let cancelled = false;
    fetch(resumeUrl, { method: 'HEAD' })
      .then((res) => {
        if (cancelled) return;
        const contentType = (res.headers.get('content-type') ?? '').toLowerCase();
        // Vite dev server returns 200 text/html SPA fallback for missing paths; reject HTML
        const isPdfOrBinary = res.ok && !contentType.includes('text/html');
        setResumeAvailable(isPdfOrBinary);
      })
      .catch(() => {
        if (!cancelled) setResumeAvailable(false);
      });

    return () => {
      cancelled = true;
    };
  }, [hasConfiguredResume, resumeUrl]);

  const visibleContacts = filterConfiguredContacts(profile.contacts);

  return (
    <section id="contact" className="section" aria-labelledby="contact-heading">
      <div className="section__inner section__inner--split">
        <header className="section-head">
          <p className="eyebrow">{ui.contactEyebrow}</p>
          <h2 id="contact-heading" className="section-title">
            {ui.contactTitle}
          </h2>
          {resumeAvailable && resumeUrl ? (
            <div className="resume-download">
              <a
                className="resume-download__link"
                href={resumeUrl}
                download
                target="_blank"
                rel="noopener noreferrer"
              >
                {ui.downloadResume} <span aria-hidden="true">↓</span>
              </a>
            </div>
          ) : null}
        </header>

        {visibleContacts.length > 0 ? (
          <ul className="contacts">
            {visibleContacts.map((c) => (
              <li key={c.id} className="contacts__row">
                <span className="contacts__label">
                  {tField(c.label, locale)}
                </span>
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
        ) : null}
      </div>

      <footer className="site-footer">
        <span>{profile.heroWordmark}</span>
        <a className="text-link" href="#top">
          {ui.backToTop} <span aria-hidden="true">↑</span>
        </a>
      </footer>
    </section>
  );
}
