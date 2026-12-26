import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Star } from './marks';
import { loopRow, scrawl } from './loops';

/** The things on the desk: the ruled sheet, the line that counts the words, and the mark a teacher leaves. */

const count = (text) => (String(text || '').trim().match(/\S+/g) || []).length;
export const wordsIn = count;

/** How wide an element is, kept up to date. */
export function useWidth() {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const look = () => setW(ref.current.clientWidth);
    look();
    const ro = new ResizeObserver(look);
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

/** One loop for every word written (or for every three, in a long answer). The loops stand tall where the length is right. */
function WordLine({ words, range: [low, high] }) {
  const [box, w] = useWidth();
  const each = high > 60 ? 3 : 1;
  const total = Math.ceil(high / each);
  const d = useMemo(() => (w ? loopRow(Array.from({ length: total }, (_, i) => ((i + 1) * each >= low ? 27 : 11)), w - 8, 33, 12) : ''), [w, total, each, low]);
  const far = Math.min(1, words / high);
  const say = !words ? `Aim for ${low} to ${high} words` : words < low ? `${words} words, ${low - words} more to go` : words > high ? `${words} words, ${words - high} over` : `${words} words, a good length`;
  return (
    <div className={`pr-count ${words >= low && words <= high ? 'is-good' : ''}`}>
      <div ref={box} aria-hidden="true">
        {d && (
          <>
            <svg><path d={d} /></svg>
            <svg className="pr-written" style={{ clipPath: `inset(-10px ${((1 - far) * 100).toFixed(2)}% -10px 0)` }}><path d={d} /></svg>
            <i style={{ transform: `translateX(${(far * (w - 8)).toFixed(1)}px)` }}><svg viewBox="-6 -24 24 26"><path d="M0 0L2.6 -8.4C5 -9.8 6.4 -12.6 11 -20L15 -17.6C10.8 -10.2 8.6 -7.8 8.6 -5Z" /></svg></i>
          </>
        )}
      </div>
      <p>{say}</p>
    </div>
  );
}

/** A ruled answer sheet to write on. */
export function Sheet({ value, onChange, range, rows, placeholder, label = 'Your answer' }) {
  const area = useRef(null);
  const line = useRef(null);
  // it grows with the answer; browsers that know field-sizing do this themselves
  useLayoutEffect(() => {
    const el = area.current;
    if (window.CSS?.supports?.('field-sizing', 'content')) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, [value]);
  return (
    <>
      <div className="pr-sheet">
        <textarea ref={area} style={{ '--rows': rows }} rows={rows} value={value} aria-label={label} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} onFocus={() => window.innerWidth > 819 && line.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })} />
      </div>
      {range && <div ref={line} className="pr-under"><WordLine words={count(value)} range={range} /></div>}
    </>
  );
}

/** Text that is written out word by word, in the lines it was laid out in. */
export function Inked({ text, laidOut, fresh }) {
  const lines = (laidOut ? String(text).split(/\n/) : [String(text).replace(/\s*\n\s*/g, ' ')]).map((l) => l.trim());
  const gap = Math.min(45, 1500 / count(text));
  let at = 0;
  return lines.map((l, i) => (
    <p key={i}>
      {fresh ? l.split(/\s+/).map((w, k) => { at += 1; return <React.Fragment key={k}>{k > 0 && ' '}<span className="gd-ink" style={{ animationDelay: `${Math.round(320 + at * gap)}ms` }}>{w}</span></React.Fragment>; }) : l}
    </p>
  ));
}

/** The score in the corner of an answer, by hand. The ring is drawn once every point is there. */
export function Mark({ got, of, unit }) {
  const { d, w } = useMemo(() => scrawl(`${got}/${of}`, 22), [got, of]);
  const full = got === of;
  return (
    <p className={`pr-mark ${full ? 'is-full' : ''}`}>
      <svg viewBox={`${-34} -72 ${w + 68} 100`} aria-hidden="true">
        <path key={d} className="pr-num" pathLength="1" d={d} />
        {full && <path className="pr-ring" pathLength="1" transform={`translate(${w / 2} -22) scale(${(w + 40) / 40} 1.9)`} d="M10 -17C-2 -24 -20 -16 -20 0C-20 17 -4 22 7 17C21 10 23 -9 8 -17C2 -20 -7 -18 -12 -13" />}
      </svg>
      <span role="status">{full ? `All ${of} ${unit}` : `${got} of ${of} ${unit}`}</span>
    </p>
  );
}

const YEARS = new Intl.ListFormat('en', { type: 'conjunction' });
const TIMES = ['', 'Asked', 'Asked twice', 'Asked three times'];

/** What a question is worth, how often it comes, and in which other words the board has asked it. */
export function About({ task, marks, note }) {
  const [open, setOpen] = useState(false);
  const { refs, years, alsoAsked, priority } = task;
  const more = refs.length > 0 || alsoAsked.length > 0;
  return (
    <div className="pr-about">
      <p>{marks}{note && <>, {note}</>}</p>
      {priority === 'high' && <p className="pr-key"><Star />Important for the exam</p>}
      {more && (
        <>
          <button type="button" className="gd-text-btn" aria-expanded={open} onClick={() => setOpen(!open)}>
            {years.length ? `${TIMES[refs.length] || `Asked ${refs.length} times`} by the board, ${YEARS.format(years)}` : 'Other ways it is asked'}
          </button>
          {open && (
            <div className="gd-body pr-asked">
              {refs.length > 0 && <ul>{refs.map((r) => <li key={r}>CBSE {r}</li>)}</ul>}
              {alsoAsked.length > 0 && <><h3>The same question, in other words</h3>{alsoAsked.map((a) => <p key={a}>{a}</p>)}</>}
            </div>
          )}
        </>
      )}
    </div>
  );
}
