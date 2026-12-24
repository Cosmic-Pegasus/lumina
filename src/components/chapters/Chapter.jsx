import React from 'react';
import { Link } from 'react-router-dom';

export const noteOf = (c) => (!c.ready ? 'Coming soon' : c.done ? `${c.done} ${c.done === 1 ? 'step' : 'steps'} done` : c.note);

/** The way into one chapter. What stands around the name is up to the layout. */
export default function Chapter({ c, i, seen, lit, over, className = '', style, children }) {
  return (
    <li data-i={i} className={`cw ${className} ${c.ready ? 'is-ready' : 'is-soon'} ${seen ? 'is-seen' : ''} ${lit ? 'is-lit' : ''}`} style={style}>
      <Link to={c.to} {...over}>
        {children}
        <span className="cw-text">
          <span className="cw-name">{c.name}</span>
          <span className="cw-note">{noteOf(c)}</span>
        </span>
      </Link>
    </li>
  );
}
