import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import SiteFooter from '../components/SiteFooter';
import useSiteTheme, { usePageColour } from '../components/useSiteTheme';
import { LIVE_SUBJECTS } from '../data/catalogue';
import '../components/site.css';
import '../features/notes/notes.css';

/** An address that leads nowhere: a mistyped link, or a page that was never here. */
export default function MissingPage() {
  const page = useRef(null);
  const [mode] = useSiteTheme();
  usePageColour(page, [mode]);
  return (
    <div ref={page} className="sk pg nt-page" data-mode={mode} data-subject="english">
      <main className="wr nt">
        <header className="nt-top">
          <h1>This page is not here.</h1>
          <p>The address may be mistyped. Your lessons are under their subjects.</p>
        </header>
        <ul className="nt-ways">{LIVE_SUBJECTS.map((s) => <li key={s.id}><Link to={s.to}>{s.name}</Link></li>)}</ul>
      </main>
      <SiteFooter />
    </div>
  );
}
