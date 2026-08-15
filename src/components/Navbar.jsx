import { useEffect, useState } from 'react';
import { Menu, X } from 'lucide-react';
import { SITE_NAME } from '../data/songs';

const LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'Songs', href: '#songs' },
  { label: 'Artists', href: '#artists' },
  { label: 'Favorites', href: '#favorites' },
  { label: 'Recently Played', href: '#recent' },
  { label: 'About', href: '#about' },
];

export default function Navbar({ settings }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const siteName = settings?.siteName || SITE_NAME;
  const logo = settings?.logo || '/images/logo.svg';

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
      <nav className="container navbar__inner" aria-label="Main navigation">
        <a href="#home" className="navbar__brand" onClick={() => setOpen(false)}>
          <img src={logo} alt={`${siteName} logo`} className="navbar__logo" />
          <span className="navbar__name">{siteName}</span>
        </a>

        <button
          type="button"
          className="navbar__toggle"
          aria-label="Toggle menu"
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X size={26} /> : <Menu size={26} />}
        </button>

        <ul className={`navbar__links ${open ? 'navbar__links--open' : ''}`}>
          {LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} onClick={() => setOpen(false)}>
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
