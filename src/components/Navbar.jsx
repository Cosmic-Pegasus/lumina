import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, Moon, Sun, X } from 'lucide-react';
import { LIVE_SUBJECTS, soonAt, subjectOf } from '../data/catalogue';
import Glyph from './Glyph';
import NavLine from './NavLine';
import SoundButton from './SoundButton';
import useSiteTheme, { usePageSubject } from './useSiteTheme';
import { play } from '../utils/sound';
import './site.css';
import './Navbar.css';

// Study, practice and test screens bring their own header, so the site bar steps aside there
const OWN_HEADER = [
  /^\/subjects\/[^/]+\/chapters\/[^/]+(?!.*\/questions$)/,
  /^\/subjects\/english\/writing\/[^/]+/,
];

export default function Navbar({ pathname }) {
  const [mode, toggleTheme] = useSiteTheme();
  const homeSubject = usePageSubject();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [past, setPast] = useState(false); // on the home page the subjects come into the bar once their own list has gone by
  const [over, setOver] = useState(null);
  const rootRef = useRef(null);
  const toggleRef = useRef(null);
  const hidden = OWN_HEADER.some((r) => r.test(pathname)) && !soonAt(pathname);

  useEffect(() => {
    setOpen(false);
    setOver(null);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 12);
      const list = document.querySelector('.st');
      setPast(Boolean(list) && list.getBoundingClientRect().bottom < 80);
    };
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

  const signName = () => {
    play('sign', { ms: 760 });
    setTimeout(() => play('star'), 900);
  };
  const search = () => {
    setOpen(false);
    window.dispatchEvent(new CustomEvent('open-search'));
  };

  const current = (id) => (subjectOf(pathname) === id ? 'page' : undefined);
  const away = pathname === '/' && !past;
  const here = pathname === '/subjects' ? 'all' : subjectOf(pathname);
  const point = (id) => ({
    onPointerEnter: (e) => e.pointerType === 'mouse' && setOver(id),
    onFocus: (e) => e.target.matches(':focus-visible') && setOver(id),
    onBlur: () => setOver(null),
  });

  return (
    <>
      <header
        ref={rootRef}
        data-mode={mode}
        data-subject={(pathname === '/' ? homeSubject : subjectOf(pathname)) || undefined}
        className={`nv sk ${away ? 'is-home' : ''} ${scrolled ? 'is-scrolled' : ''} ${open ? 'is-open' : ''}`}
        onBlur={(e) => {
          if (open && e.relatedTarget && !rootRef.current.contains(e.relatedTarget)) setOpen(false);
        }}
      >
        <NavLine aim={away ? null : over || here} pathname={pathname} />
        <div className="nv-bar">
          <Link to="/" className="nv-logo" aria-label="Vesper home" onClick={signName} />

          <nav className="nv-links" aria-label="Subjects" onPointerLeave={() => setOver(null)}>
            {LIVE_SUBJECTS.map((s) => (
              <Link key={s.id} to={s.to} data-subject={s.id} aria-current={current(s.id)} onClick={() => play(s.id)} {...point(s.id)}>
                {s.tab || s.name}
              </Link>
            ))}
            <Link to="/subjects" aria-current={pathname === '/subjects' ? 'page' : undefined} {...point('all')}>
              All subjects
            </Link>
          </nav>

          <div className="nv-actions">
            <button type="button" className="nv-search" onClick={search} aria-label="Search chapters" aria-keyshortcuts="Control+K" title="Search (Ctrl K)">
              <span>Search</span>
            </button>
            <SoundButton className="nv-icon" size={19} />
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
            {LIVE_SUBJECTS.map((s, i) => (
              <Link key={s.id} to={s.to} className="nv-big" style={{ '--i': i }} data-subject={s.id} aria-current={current(s.id)} onClick={() => play(s.id)}>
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
