import React from 'react';
import { setMotion, useUnasked } from '../utils/motion';
import useSiteTheme from './useSiteTheme';
import './site.css';

/** Shown once to a student whose device asks for less motion, because the site moves all the same. */
export default function MotionNote() {
  const [mode] = useSiteTheme();
  if (!useUnasked()) return null;
  return (
    <aside className="sk mn" data-mode={mode} aria-label="Animations">
      <p>Your device has animations turned off. Lumina teaches with them, so they play here.</p>
      <div>
        <button type="button" onClick={() => setMotion(true)}>Keep them on</button>
        <button type="button" onClick={() => setMotion(false)}>Turn them off</button>
      </div>
    </aside>
  );
}
