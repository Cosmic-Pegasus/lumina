import React, { useLayoutEffect, useRef, useState } from 'react';
import { glide } from '../../components/journey/glide';
import Words from './Words';

/** One step: its heading, which stays beside what is being read, and its parts. */
export function Step({ id, where, title, note, wide, aside, className = '', children }) {
  const head = useRef(null);
  // a heading with a tall picture scrolls until its end is in view, and only then stays (guided.css)
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => e.target.style.setProperty('--tall', `${Math.ceil(e.target.offsetHeight)}px`));
    ro.observe(head.current);
    return () => ro.disconnect();
  }, []);
  return (
    <article className={`gd-wr gd-step ${wide ? 'is-wide' : ''} ${className}`}>
      <header ref={head} className="gd-head" data-keep={`head-${id}`}>
        {where && <p className="gd-where">{where}</p>}
        <h1><Words text={title} /></h1>
        {note && <p className="gd-note-top"><Words text={note} /></p>}
        {aside}
      </header>
      <div className="gd-parts">{children}</div>
    </article>
  );
}

/** Scrolls only as far as it takes to see a part whole, or its beginning if it is long. */
function seePart(i) {
  const r = document.querySelectorAll('.gd-stage .gd-part')[i]?.getBoundingClientRect();
  if (!r) return;
  const y = Math.min(r.top - 118, r.bottom - (window.innerHeight - 128));
  if (y > 0) window.scrollBy({ top: y, behavior: 'instant' });
}

/** Opens part number `at` of the step on show. `from` is the button whose words become the part's heading. */
export const openPart = (at, swap, from) => glide({ way: 'down', from, swap, settle: () => seePart(at) });

/** Moves between the questions of one step. What is asked about stays beside them. */
export const slide = (way, swap, from) => glide({ way, part: '.gd-parts', from, swap, settle: () => {
  const r = document.querySelector('.gd-parts')?.getBoundingClientRect();
  if (r && (r.top < 80 || window.innerWidth >= 820)) window.scrollBy({ top: window.innerWidth >= 820 ? -window.scrollY : r.top - 128, behavior: 'instant' });
} });

/** Which parts are open. A step already done opens whole. `card` tells apart the cards of one step. */
export function useParts(total, done, card = 0) {
  const [open, setOpen] = useState({});
  const shown = Math.min(open[card] || (done ? 99 : 1), Math.max(1, total));
  return { shown, more: shown < total, next: (from) => openPart(shown, () => setOpen((o) => ({ ...o, [card]: shown + 1 })), from) };
}

/** The parts of a step, threaded on one drawn line that runs on as each part opens. */
export function Parts({ parts, shown }) {
  const threaded = parts.length > 1;
  return parts.slice(0, shown).map((p, i) => (
    <section key={p.key} className={`gd-part ${threaded ? 'is-threaded' : ''} ${i === shown - 1 ? 'is-last' : ''} ${p.full ? 'is-full' : ''}`}>
      {threaded && (
        <span className="gd-pen" aria-hidden="true">
          <svg viewBox="0 0 30 36"><path pathLength="1" d="M5 0C5 11 8 19 16 19C24 19 26 7 18 6C9 5 5 17 5 36" /></svg>
          <i />
        </span>
      )}
      {threaded && p.label && <h2><Words text={p.label} /></h2>}
      <div className="gd-body">{p.node}</div>
    </section>
  ));
}

/** Where you are among a few cards that lie side by side. */
export function Pips({ total, at, noun, onPick }) {
  if (total < 2) return null;
  return (
    <div className="gd-pips">
      <p>{noun} {at + 1} of {total}</p>
      <div>
        {Array.from({ length: total }, (_, i) => (
          <button key={i} type="button" className={i <= at ? 'is-on' : ''} aria-current={i === at ? 'true' : undefined} aria-label={`${noun} ${i + 1}`} onClick={() => onPick(i)} />
        ))}
      </div>
    </div>
  );
}

/** Lets a finger pull the next or the last card in. Give the result to the element that holds the card. */
export function swipes(onMove) {
  let at = null;
  return {
    onTouchStart: (e) => { at = [e.touches[0].clientX, e.touches[0].clientY]; },
    onTouchEnd: (e) => {
      if (!at) return;
      const x = e.changedTouches[0].clientX - at[0];
      const y = e.changedTouches[0].clientY - at[1];
      at = null;
      if (Math.abs(x) > 56 && Math.abs(x) > Math.abs(y) * 1.8) onMove(x < 0 ? 1 : -1);
    },
  };
}
