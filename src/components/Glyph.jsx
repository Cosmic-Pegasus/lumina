import React from 'react';
import { BOX, DETAILS, LINES } from './lines';

/** A subject's line as a still picture. `details` adds the faint second layer. */
export default function Glyph({ subject, details = false, className = '' }) {
  return (
    <svg className={`gl ${className}`} viewBox={`0 0 ${BOX.w} ${BOX.h}`} aria-hidden="true">
      {details && DETAILS[subject].map((d) => <path key={d} d={d} className="gl-detail" />)}
      <path d={LINES[subject]} pathLength="1" className="gl-line" />
    </svg>
  );
}
