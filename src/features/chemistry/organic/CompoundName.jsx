/**
 * A compound's name with a fine line under it. Tap it and its structure is drawn in the page, under the same sentence.
 * Tap another and the two stand side by side.
 */
import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import './compoundName.css';

const load = () => import('./CompoundSketch');
const Sketch = lazy(load);

/** Things to press, headings, captions of a drawing, and practice questions, where a structure could be the answer. */
const PLAIN = 'button, a, label, summary, h1, h2, h3, h4, th, figcaption, svg, .cp-ask, .gd-choices, .om-bars, .om-arrow, [aria-hidden="true"]';

/** "p-nitrophenol": the p is slanted, and "1-ol" is never split between two lines. */
export const NameText = ({ children }) =>
  children.replace(/\u2011/g, '-').replace(/(\d-)(?=(?:ol|al|one)\b)|((?<![A-Za-z])[ompnN]-)/g, '$&\u2060').split(/((?<![A-Za-z])(?:[ompnN]|tert|sec)(?=[-,]))/).map((x, i) => (i % 2 ? <i key={i}>{x}</i> : x));

export function CompoundName({ children, open, onToggle }) {
  const ref = useRef(null);
  const [live, setLive] = useState(false);
  useEffect(() => { if (!ref.current.closest(PLAIN)) setLive(true); }, []);
  const words = <NameText>{children}</NameText>;
  if (!live) return <span ref={ref}>{words}</span>;
  const press = (e) => { e.stopPropagation(); onToggle(); };
  return (
    <span
      ref={ref}
      className="cn"
      role="button"
      tabIndex={0}
      aria-expanded={open}
      title={open ? undefined : 'See its structure'}
      onPointerEnter={load}
      onFocus={load}
      onClick={press}
      onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); press(e); } }}
    >
      {words}
    </span>
  );
}

/** The structures opened from one run of text: [[key, name as written], …]. */
export function CompoundShelf({ list, onClose }) {
  return (
    <span className="cn-shelf">
      <Suspense fallback={<span className="cn-wait" />}>
        {list.map(([id, name]) => <Sketch key={id} id={id} name={name} onClose={() => onClose(id)} />)}
      </Suspense>
    </span>
  );
}
