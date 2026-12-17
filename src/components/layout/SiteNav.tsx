import { useCallback, useEffect, useRef, useState } from 'react';
import type { Locale, UiStrings } from '../../i18n/translations.ts';
import type { NavSectionId } from '../../hooks/useActiveSection.ts';

export interface SiteNavProps {
  readonly brand: string;
  readonly locale: Locale;
  readonly onSelectLocale: (next: Locale) => void;
  readonly ui: UiStrings;
  readonly activeSection: NavSectionId | null;
}

const MOBILE_MENU_BREAKPOINT_PX = 680;

export function SiteNav({
  brand,
  locale,
  onSelectLocale,
  ui,
  activeSection,
}: SiteNavProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
  }, []);

  useEffect(() => {
    if (!menuOpen) return undefined;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const header = headerRef.current;
      if (header && e.target instanceof Node && !header.contains(e.target)) {
        setMenuOpen(false);
      }
    };

    const onResize = () => {
      if (window.innerWidth > MOBILE_MENU_BREAKPOINT_PX) {
        setMenuOpen(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('resize', onResize);
    };
  }, [menuOpen]);

  const links: readonly { id: NavSectionId; href: string; label: string }[] = [
    { id: 'projects', href: '#projects', label: ui.nav.work },
    { id: 'about', href: '#about', label: ui.nav.about },
    { id: 'skills', href: '#skills', label: ui.nav.skills },
    { id: 'contact', href: '#contact', label: ui.nav.contact },
  ];

  return (
    <header
      ref={headerRef}
      className={`site-nav${menuOpen ? ' site-nav--open' : ''}`}
    >
      <a className="site-nav__brand" href="#top" onClick={closeMenu}>
        {brand}
      </a>

      <div className="site-nav__controls">
        <nav
          id="primary-navigation"
          className={`site-nav__menu${menuOpen ? ' site-nav__menu--open' : ''}`}
          aria-label={ui.primaryNavAria}
        >
          <ul className="site-nav__links">
            {links.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <li key={link.id}>
                  <a
                    href={link.href}
                    className={isActive ? 'is-active' : undefined}
                    aria-current={isActive ? 'true' : undefined}
                    onClick={closeMenu}
                  >
                    {link.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div
          className="site-nav__lang"
          role="group"
          aria-label={ui.languageSwitchAria}
        >
          <button
            type="button"
            className={`site-nav__lang-btn${locale === 'en' ? ' is-active' : ''}`}
            aria-pressed={locale === 'en'}
            onClick={() => onSelectLocale('en')}
          >
            EN
          </button>
          <span className="site-nav__lang-sep" aria-hidden="true">
            /
          </span>
          <button
            type="button"
            className={`site-nav__lang-btn${locale === 'ru' ? ' is-active' : ''}`}
            aria-pressed={locale === 'ru'}
            onClick={() => onSelectLocale('ru')}
          >
            RU
          </button>
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          className="site-nav__toggle"
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          {menuOpen ? ui.menuClose : ui.menuOpen}
        </button>
      </div>
    </header>
  );
}
