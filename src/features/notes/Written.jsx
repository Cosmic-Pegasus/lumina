import React, { useLayoutEffect, useRef, useState } from 'react';
import { LETTERS, write } from '../../components/journey/letters';
import './notes.css';

const PACE = 2.6; // points of line a millisecond
const wide = (word) => [...word].reduce((sum, c) => sum + (Array.isArray(c) ? c : LETTERS[c])[0], 0);
const f = (n) => n.toFixed(1);
/** From p, `far` along the way the pen is going there. */
const ahead = (p, q, far) => {
  const long = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  return `${f(p[0] + ((q[0] - p[0]) / long) * far)} ${f(p[1] + ((q[1] - p[1]) / long) * far)}`;
};
/** A Q whose tail runs well below the line, so it is not taken for an O. */
const Q = [1.75, [[0, 0.1], [0.24, 1.1], [0.8, 2.1], [0.32, 1.3], [0.46, 0.14], [0.92, 0.05], [1.36, 1.1], [1.02, 2.05], [0.8, 2.1], [1.14, 1.9], [1.4, 1], [1.12, 0.3], [0.72, 0.42], [0.98, 0.3], [1.36, -0.34], [1.75, 0.2]]];

/**
 * The line comes in from the left of the screen, writes the words and leaves on the right.
 * `given`: a score to write instead.
 * On a phone it comes round again for the second word, so both can be large. `brief`: always one line, and smaller.
 */
function lay(root, given, brief) {
  const { left, width } = root.getBoundingClientRect();
  const screen = document.documentElement.clientWidth;
  const rows = given || (width < 620 && !brief ? [[Q, ...'uick'], 'summary'] : [[Q, ...'uick summary']]);
  const unit = Math.min(brief ? 34 : 66, (width * (rows.length > 1 ? 0.97 : 0.9)) / Math.max(...rows.map(wide)));
  const high = unit * 1.06;
  let wait = 0;
  let y = high * 2.35;
  const strokes = [];
  const marks = [];
  rows.forEach((word, i) => {
    if (i) y += high * 2.75;
    const x = unit * 0.1;
    const got = write(word, x, y, wide(word) * unit, high, 9);
    const { pts, lifts } = got; // numbers are not joined up
    const [start, end] = [pts[0], pts[pts.length - 1]];
    const [from, to] = [-left - 12, screen - left + 12];
    const gap = to - end[0];
    let long = start[0] - from;
    const at = pts.map((p, k) => (long += k ? Math.hypot(p[0] - pts[k - 1][0], p[1] - pts[k - 1][1]) : 0));
    long += gap;
    // the line runs into a word and out of it, but stops on either side of a number, which would be misread with a tail
    const [near, past] = [start[0] - unit * 0.55, Math.max(...pts.map((p) => p[0])) + unit * 0.5];
    const d = (given ? `M${f(from)} ${f(y)}L${f(Math.max(from, near))} ${f(y)}M${f(start[0])} ${f(start[1])}` : `M${f(from)} ${f(y)}C${f(from + (start[0] - from) * 0.5)} ${f(y)} ${ahead(start, pts[1], -unit * 0.35)} ${f(start[0])} ${f(start[1])}`)
      + pts.slice(1).map((p, k) => `${lifts.includes(k + 1) ? 'M' : 'L'}${f(p[0])} ${f(p[1])}`).join('')
      + (given ? `M${f(past)} ${f(y)}L${f(Math.max(past, to))} ${f(y)}` : `C${ahead(end, pts[pts.length - 2], -unit * 0.7)} ${f(end[0] + Math.min(gap * 0.6, unit * 2.4))} ${f(y)} ${f(to)} ${f(y)}`);
    strokes.push({ d, take: long / PACE, wait });
    got.marks.forEach((m) => marks.push({ d: m.d, wait: wait + at[m.at] / PACE + 120 }));
    wait += long / PACE;
  });
  // the tail of the last y hangs below the line
  return { strokes, marks, take: wait, high: y + high * 1.3, pen: Math.max(brief ? 2.4 : 3.4, unit * 0.105) };
}

/** "Quick summary", or the `rows` given, written by hand as the page opens. journey/pen.js reads the strokes to take them back when it closes. */
export default function Written({ rows, brief }) {
  const root = useRef(null);
  const [plan, setPlan] = useState(null);
  useLayoutEffect(() => {
    const fit = () => root.current && setPlan(lay(root.current, rows, brief));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(root.current);
    return () => ro.disconnect();
  // eslint-disable-next-line react-hooks/exhaustive-deps -- the words do not change while they are on the page
  }, []);
  return (
    <div ref={root} className="qs-written" aria-hidden="true" style={plan && { height: plan.high, '--pen': `${plan.pen}px` }}>
      {plan && (
        <svg>
          {plan.strokes.map((s, i) => <path key={i} className="qs-stroke" pathLength="1" d={s.d} style={{ '--take': `${s.take}ms`, '--wait': `${s.wait}ms` }} />)}
          {plan.marks.map((m, i) => <path key={i} className="qs-dot" d={m.d} style={{ '--wait': `${m.wait}ms` }} />)}
        </svg>
      )}
    </div>
  );
}

const loops = write('eee', 1, 17, 33, 9, 5).pts;
/** The mark on the button: a few loops from the same pen. */
export const Scribble = () => (
  <svg className="qs-scribble" width="44" height="22" viewBox="0 0 44 22" aria-hidden="true">
    <path pathLength="1" d={`M${loops.map((p) => p.map(f).join(' ')).join('L')}L42 17`} />
  </svg>
);
