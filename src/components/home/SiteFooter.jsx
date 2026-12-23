import React from 'react';
import { Link } from 'react-router-dom';
import { LIVE_SUBJECTS } from '../../data/catalogue';

export default function SiteFooter() {
  return (
    <footer className="lm-foot">
      <div className="lm-wrap">
        <p>Lumina, for CBSE Class 12 boards</p>
        <nav aria-label="Footer">
          {LIVE_SUBJECTS.map((s) => <Link key={s.id} to={s.to}>{s.name}</Link>)}
          <Link to="/creator">Creator</Link>
        </nav>
      </div>
    </footer>
  );
}
