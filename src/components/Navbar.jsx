import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, Search, X } from 'lucide-react';
import { LIVE_SUBJECTS } from '../data/catalogue';
import './Navbar.css';

// Study, practice and test screens bring their own header, so the site bar steps aside there
const OWN_HEADER = [
  /^\/lumina/,
  /^\/physics\//,
  /^\/subjects\/[^/]+\/chapters\/[^/]+\/(notes|practice|questions|graphs|derivations|revision)/,
  /^\/subjects\/english\/unseen\/passage\//,
  /^\/subjects\/english\/writing\/(?!instructions$)[^/]+/,
  /^\/questions/,
  /^\/mocks?(\/|$)/,
];

export default function Navbar() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const rootRef = useRef(null);
  const toggleRef = useRef(null);
  const hidden = OWN_HEADER.some((r) => r.test(pathname));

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
    window.dispatchEvent(new CustomEvent('open-search-modal'));
  };

  const current = (match) => (pathname.startsWith(match) ? 'page' : undefined);

  return (
    <>
      <header
        ref={rootRef}
        className={`nv ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}
        onBlur={(e) => {
          if (open && e.relatedTarget && !rootRef.current.contains(e.relatedTarget)) setOpen(false);
        }}
      >
        <div className="nv-bar">
          <Link to="/" className="nv-logo" aria-label="Lumina home">
            <svg viewBox="0 0 28 24" width="26" height="22" aria-hidden="true">
              <path d="M1 15.5 9.6 12" className="nv-ray" />
              <path d="M14 2.5 23 20H5Z" className="nv-prism" />
              <path d="M18 10 27 5.8" data-subject="english" />
              <path d="M18.6 11.4 27 10" data-subject="physics" />
              <path d="M19.2 12.9 27 14.2" data-subject="chemistry" />
              <path d="M19.9 14.4 27 18.4" data-subject="mathematics" />
              <path d="M20.7 16 27 22.4" data-subject="physical-education" />
            </svg>
            Lumina
          </Link>

          <nav className="nv-links" aria-label="Subjects">
            {LIVE_SUBJECTS.map((s) => (
              <Link key={s.id} to={s.to} data-subject={s.id} aria-current={current(s.match)}>
                {s.tab || s.name}
              </Link>
            ))}
            <Link to="/subjects" aria-current={pathname === '/subjects' ? 'page' : undefined}>
              All subjects
            </Link>
          </nav>

          <div className="nv-actions">
            <button type="button" className="nv-search" onClick={search} aria-label="Search chapters">
              <Search size={16} strokeWidth={1.8} />
              <span>Search</span>
              <kbd>Ctrl K</kbd>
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
              <Link key={s.id} to={s.to} className="nv-big" data-subject={s.id} aria-current={current(s.match)}>
                {s.name}
                <span>{s.short}</span>
              </Link>
            ))}
            <div className="nv-small">
              <Link to="/">Home</Link>
              <Link to="/subjects">All subjects</Link>
              <Link to="/subjects/english/literature">Literature</Link>
              <Link to="/subjects/english/writing">Writing skills</Link>
              <Link to="/creator">About the creator</Link>
            </div>
          </nav>
        )}
      </header>

      {/* The homepage draws its light right up to the top edge; every other page starts below the bar */}
      {pathname !== '/' && <div className={`nv-space ${pathname === '/creator' ? 'is-black' : ''}`} aria-hidden="true" />}
    </>
  );
}
