import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { LIVE_SUBJECTS, soonAt, subjectOf } from '../data/catalogue';
import Glyph from './Glyph';
import useSiteTheme, { usePageSubject } from './useSiteTheme';
import './site.css';
import './Navbar.css';

// Study, practice and test screens bring their own header, so the site bar steps aside there
const OWN_HEADER = [
  /^\/subjects\/[^/]+\/chapters\/[^/]+/,
  /^\/subjects\/english\/writing\/[^/]+/,
];

export default function Navbar({ pathname }) {
  const [mode, toggleTheme] = useSiteTheme();
  const homeSubject = usePageSubject();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const rootRef = useRef(null);
  const toggleRef = useRef(null);
  const hidden = OWN_HEADER.some((r) => r.test(pathname)) && !soonAt(pathname);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [pathname]);

  useEffect(() => {
    if (!open) return undefined;
    const wide = window.matchMedia('(min-width: 820px)');
    const onWide = () => wide.matches && setOpen(false);
    const onKey = (e) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      toggleRef.current?.focus();
    };
    document.body.style.overflow = 'hidden';
    wide.addEventListener('change', onWide);
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = '';
      wide.removeEventListener('change', onWide);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  if (hidden) return null;

  const search = () => {
    setOpen(false);
    window.dispatchEvent(new CustomEvent('open-search'));
  };

  const current = (id) => (subjectOf(pathname) === id ? 'page' : undefined);

  return (
    <>
      <header
        ref={rootRef}
        data-mode={mode}
        data-subject={(pathname === '/' ? homeSubject : subjectOf(pathname)) || undefined}
        className={`nv sk ${pathname === '/' ? 'is-home' : ''} ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}
        onBlur={(e) => {
          if (open && e.relatedTarget && !rootRef.current.contains(e.relatedTarget)) setOpen(false);
        }}
      >
        <div className="nv-bar">
          <Link to="/" className="nv-logo" aria-label="Lumina home">
            <svg viewBox="0 0 34 20" width="34" height="20" aria-hidden="true">
              <path d="M1 15h5C11 15 15 2 11.5 2S9 15 14 15s8-9 5.5-9-2.5 9 2.5 9 5-6 7.5-6 1.5 6 3.5 6" />
            </svg>
            Lumina
          </Link>

          <nav className="nv-links" aria-label="Subjects">
            {LIVE_SUBJECTS.map((s) => (
              <Link key={s.id} to={s.to} data-subject={s.id} aria-current={current(s.id)}>
                {s.tab || s.name}
              </Link>
            ))}
            <Link to="/subjects" aria-current={pathname === '/subjects' ? 'page' : undefined}>
              All subjects
            </Link>
          </nav>

          <div className="nv-actions">
            <button type="button" className="nv-search" onClick={search} aria-label="Search chapters" aria-keyshortcuts="Control+K" title="Search (Ctrl K)">
              <span>Search</span>
              <svg viewBox="0 0 98 30" aria-hidden="true">
                <path pathLength="1" d="M18.7 18.7A8 8 0 1 0 18.6 18.8C21 21.5 23 26 29 26H96" />
              </svg>
              <svg viewBox="0 0 30 30" aria-hidden="true">
                <path pathLength="1" d="M18.7 18.7A8 8 0 1 0 18.6 18.8L25.5 25.5" />
              </svg>
            </button>
            <button type="button" className="nv-icon" onClick={toggleTheme} aria-label={mode === 'paper' ? 'Use dark theme' : 'Use light theme'}>
              <span key={mode}>{mode === 'paper' ? <Moon size={19} strokeWidth={1.8} /> : <Sun size={19} strokeWidth={1.8} />}</span>
            </button>
            <button
              ref={toggleRef}
              type="button"
              className="nv-toggle"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="site-menu"
              aria-label={open ? 'Close menu' : 'Open menu'}
            >
              {open ? <X size={20} strokeWidth={1.8} /> : <Menu size={20} strokeWidth={1.8} />}
            </button>
          </div>
        </div>

        {open && (
          <nav id="site-menu" className="nv-menu" aria-label="Site menu" data-lenis-prevent>
            {LIVE_SUBJECTS.map((s) => (
              <Link key={s.id} to={s.to} className="nv-big" data-subject={s.id} aria-current={current(s.id)}>
                {s.name}
                <Glyph subject={s.id} />
              </Link>
            ))}
            <div className="nv-small">
              <Link to="/">Home</Link>
              <Link to="/subjects">All subjects</Link>
              <Link to="/creator">About the creator</Link>
            </div>
          </nav>
        )}
      </header>

      <div className="nv-space" aria-hidden="true" />
    </>
  );
}
