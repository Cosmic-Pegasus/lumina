import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { play } from '../../utils/sound';

/** Small pieces shared by the guided lessons. */

/** Something worth keeping: the one filled block on a page. */
export function Note({ title, action, children }) {
  return (
    <div className="gd-note">
      {(title || action) && <div className="gd-note-head"><h3>{title}</h3>{action}</div>}
      <div>{children}</div>
    </div>
  );
}

export function Ticks({ items = [] }) {
  return <ul className="gd-ticks">{items.map((t, i) => <li key={i}><Check size={18} aria-hidden="true" /><span>{t}</span></li>)}</ul>;
}

/** A line the student ticks. A stroke is drawn through its box. */
export function Tick({ on, onClick, children }) {
  return (
    <button type="button" className="gd-tick" aria-pressed={on} onClick={(e) => { if (!on) play('line'); onClick(e); }}>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path pathLength="1" d="M4 13C7 15 8 18 9.5 19.5C12 12 16 7 22 3" /></svg>
      <span>{children}</span>
    </button>
  );
}

/** A list to tick that is not saved. The page holds the ticks while the lesson is open. */
export function TickList({ id, items = [], ticks, onToggle, end }) {
  const all = items.length > 0 && items.every((_, i) => ticks[`${id}-${i}`]);
  return (
    <>
      <div className="gd-list">{items.map((t, i) => <Tick key={i} on={Boolean(ticks[`${id}-${i}`])} onClick={() => onToggle(`${id}-${i}`)}>{t}</Tick>)}</div>
      <p className="gd-small" role="status">{all ? end : ''}</p>
    </>
  );
}

export function CopyLine({ text }) {
  const [done, setDone] = useState(false);
  const copy = () => navigator.clipboard?.writeText(text).then(() => {
    setDone(true);
    setTimeout(() => setDone(false), 1600);
  }, () => {});
  return <button type="button" className="gd-copy" onClick={copy}>{done ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}{done ? 'Copied' : 'Copy'}</button>;
}
