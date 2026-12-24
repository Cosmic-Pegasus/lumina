import React from 'react';
import { Link } from 'react-router-dom';
import { LIVE_SUBJECTS } from '../data/catalogue';
import { setMotion, useCalm } from '../utils/motion';
import SiteName from './SiteName';

export default function SiteFooter() {
  const calm = useCalm();
  return (
    <footer className="ft">
      <div className="wr ft-name"><SiteName /></div>
      <div className="wr">
        <p>Vesper, for CBSE Class 12</p>
        <nav aria-label="Footer">
          {LIVE_SUBJECTS.map((s) => <Link key={s.id} to={s.to}>{s.name}</Link>)}
          <Link to="/creator">Creator</Link>
        </nav>
        <button type="button" onClick={() => setMotion(calm)}>{calm ? 'Turn animations on' : 'Turn animations off'}</button>
      </div>
    </footer>
  );
}
