export interface SiteNavProps {
  readonly brand: string;
}

const LINKS = [
  { href: '#projects', label: 'Work' },
  { href: '#about', label: 'About' },
  { href: '#skills', label: 'Skills' },
  { href: '#contact', label: 'Contact' },
] as const;

export function SiteNav({ brand }: SiteNavProps) {
  return (
    <header className="site-nav">
      <a className="site-nav__brand" href="#top">
        {brand}
      </a>
      <nav aria-label="Primary">
        <ul className="site-nav__links">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href}>{link.label}</a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
