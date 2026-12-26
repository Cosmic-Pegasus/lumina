import React, { useEffect, useRef, useState } from 'react';
import { useCalm } from '../../../utils/motion';
import { RotateCcw } from 'lucide-react';
import { T } from '../ChemBits';
import { leaveGhost } from '../flow';

/* Moving pictures for the warm-up. Each one plays once when it comes into view, then waits for the student. */

export const lerp = (a, b, t) => a + (b - a) * t;
/** How far through its own part of the run something is: 0 before `a`, 1 after `b`, smooth between. */
export const part = (t, a, b) => {
  const k = Math.min(1, Math.max(0, (t - a) / (b - a)));
  return k * k * (3 - 2 * k);
};

function useSeen(ref) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    if (!('IntersectionObserver' in window)) {
      setSeen(true);
      return undefined;
    }
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setSeen(true), { threshold: 0.6 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref]);
  return seen;
}

/** Runs 0 → 1 each time `turn` changes, once the picture has been seen. */
function useRun(turn, seen, ms) {
  const reduce = useCalm();
  const [{ t, of }, set] = useState({ t: 0, of: turn });
  useEffect(() => {
    const setT = (v) => set({ t: v, of: turn });
    if (reduce) {
      setT(1);
      return undefined;
    }
    setT(0);
    if (!seen) return undefined;
    let raf;
    let start;
    const tick = (now) => {
      start ??= now;
      const k = Math.min(1, Math.max(0, (now - start - 350) / ms));
      setT(k);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [turn, seen, ms, reduce]);
  return of === turn ? t : 0; // never one frame of the new case at its end
}

const Chips = ({ options, value, onChange, label }) => (
  <div className="wm-chips" role="group" aria-label={label}>
    {options.map((o, i) => <button key={o} type="button" aria-pressed={i === value} onClick={() => onChange(i)}><T>{o}</T></button>)}
  </div>
);

export const Stage = ({ box = '0 0 360 150', label, own, children }) => <svg data-own={own ? '' : undefined} className="wm-svg" viewBox={box} role="img" aria-label={label}>{children}</svg>;

/** One or more cases that play from start to end. `draw(t, i)` returns the drawing. */
export function Play({ cases = [''], says, label, draw, box, ms = 1900, pick = 'Choose one', first = 0 }) {
  const ref = useRef(null);
  const [{ i, turn }, setRun] = useState({ i: first, turn: 0 });
  const t = useRun(turn, useSeen(ref), ms);
  const go = (n) => {
    leaveGhost(ref.current.querySelector('.wm-stage > svg:not([data-ghost])')); // the last picture melts into the first of the new run
    setRun((r) => ({ i: n, turn: r.turn + 1 }));
  };
  return (
    <figure ref={ref} className="wm">
      <div className={`wm-top ${cases.length > 1 ? '' : 'is-bare'}`}>
        {cases.length > 1 && <Chips options={cases} value={i} onChange={go} label={pick} />}
        <button type="button" className="wm-again" onClick={() => go(i)} aria-label="Play again" title="Play again"><RotateCcw size={16} aria-hidden="true" /></button>
      </div>
      <div className="wm-stage"><Stage own box={box} label={label}>{draw(t, i)}</Stage></div>
      <Says list={says} i={i} />
    </figure>
  );
}

/** A value the student drags. */
export function Dial({ min, max, step = 1, start, name, show, says, label, draw, box }) {
  const [v, setV] = useState(start);
  return (
    <figure className="wm">
      <label className="wm-dial">
        <span>{name}</span>
        <input type="range" min={min} max={max} step={step} value={v} onChange={(e) => setV(Number(e.target.value))} aria-valuetext={show(v)} />
        <output><T>{show(v)}</T></output>
      </label>
      <Stage box={box} label={label}>{draw(v)}</Stage>
      <Says list={[says(v)]} i={0} />
    </figure>
  );
}

/** Every caption holds its place, so nothing jumps when the case changes. */
const Says = ({ list, i }) => (
  <figcaption className="wm-says" aria-live="polite">
    {list.map((s, k) => <span key={k} className={k === i ? 'is-on' : ''} aria-hidden={k !== i}><T>{s}</T></span>)}
  </figcaption>
);

/* ── Small drawn parts ────────────────────────────────────────────────── */

export const Txt = ({ x, y, children, c = '', a = 'middle', s, o }) => (
  <text className={`wm-t ${c}`} x={x} y={y} textAnchor={a} fontSize={s} opacity={o}>{children}</text>
);

/** "R–{sub:3}": text runs with small lowered or raised parts. Write H_3 and Cu^2+. */
export function F({ x, y, children, c = '', a = 'middle', s = 15, o }) {
  let at = 0;
  const runs = String(children).split(/(_\d+|\^−\d|\^[0-9]*[+−])/).filter(Boolean);
  return (
    <text className={`wm-t ${c}`} x={x} y={y} textAnchor={a} fontSize={s} opacity={o}>
      {runs.map((r, i) => {
        const want = r[0] === '_' ? s * 0.24 : r[0] === '^' ? -s * 0.38 : 0;
        const dy = want - at;
        at = want;
        return <tspan key={i} dy={dy || undefined} fontSize={want ? s * 0.7 : undefined}>{want ? r.slice(1) : r}</tspan>;
      })}
    </text>
  );
}

export const Beak = ({ x, y, w, h, top, hue, children }) => (
  <g>
    <path className={hue ? `wm-hue hue-${hue}` : 'wm-liquid'} d={`M${x} ${top} H${x + w} V${y + h - 10} Q${x + w} ${y + h} ${x + w - 10} ${y + h} H${x + 10} Q${x} ${y + h} ${x} ${y + h - 10} Z`} />
    {children}
    <path className="wm-glass" d={`M${x} ${y} V${y + h - 10} Q${x} ${y + h} ${x + 10} ${y + h} H${x + w - 10} Q${x + w} ${y + h} ${x + w} ${y + h - 10} V${y}`} />
  </g>
);

/** Bubbles rising through a liquid, placed by time so they stop when the run stops. */
export const Bubbles = ({ t, x, w, from, to, n = 9, c = '' }) => Array.from({ length: n }, (_, i) => {
  const k = (t * 2.2 + i * 0.37) % 1;
  return t > 0.04 ? <circle key={i} className={`wm-bubble ${c}`} cx={x + ((i * 47) % 100) / 100 * w + Math.sin(k * 7 + i) * 2} cy={lerp(from, to, k)} r={2 + (i % 3)} opacity={Math.min(1, (1 - k) * 3)} /> : null;
});
