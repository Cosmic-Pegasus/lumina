/**
 * The parts every moving picture is built from.
 * A picture is drawn on a 360-wide sheet, so its words stay readable on a phone.
 * Colours mean the same thing everywhere: amber = field, green = force, rose = positive, blue = negative.
 */
import React, { useEffect, useId, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Fit, Tex } from '../../chemistry/ChemBits';

export const C = {
  field: 'var(--lumina-svg-field)',
  force: 'var(--lumina-svg-force)',
  pos: 'var(--lumina-svg-pos)',
  neg: 'var(--lumina-svg-neg)',
  ink: 'var(--lumina-svg-ink)',
  soft: 'var(--lumina-svg-muted)',
  line: 'var(--lumina-svg-border)',
  metal: 'var(--lumina-svg-metal)',
  bg: 'var(--lumina-svg-bg)',
};

/** \pos{} \neg{} \fld{} \frc{} in the data become inline colours; physicsShow.css swaps in the theme's shade. */
export const paint = (s) =>
  String(s)
    .replace(/\\pos(?=\{)/g, '\\textcolor{#d9777f}')
    .replace(/\\neg(?=\{)/g, '\\textcolor{#6b9ec9}')
    .replace(/\\fld(?=\{)/g, '\\textcolor{#d6a65c}')
    .replace(/\\frc(?=\{)/g, '\\textcolor{#5ec293}');

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const sign = (s) => (s > 0 ? '+' : '-');
/** 0.00351 → "3.5\times10^{-3}", 12.4 → "12.4" */
export function sci(x, digits = 2) {
  if (!x) return '0';
  const e = Math.floor(Math.log10(Math.abs(x)) + 1e-9);
  if (e >= -2 && e < 4) return String(Number(x.toPrecision(Math.max(digits, e + 1))));
  const m = Number((x / 10 ** e).toPrecision(digits));
  return `${m}\\times10^{${e}}`;
}

/** Fires once, when the picture is properly on screen. */
function useSeen(ref) {
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setSeen(true);
        io.disconnect();
      }
    }, { threshold: 0.4 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref]);
  return seen;
}

/** Seconds since the picture appeared. Stops off screen, and holds `rest` when motion is turned off. */
export function useClock(ref, rest = 1) {
  const reduce = useReducedMotion();
  const [t, setT] = useState(rest);
  useEffect(() => {
    if (reduce) {
      setT(rest);
      return undefined;
    }
    let raf = 0;
    let last;
    let sum = 0;
    const tick = (now) => {
      if (last !== undefined) sum += Math.min(0.05, (now - last) / 1000);
      last = now;
      setT(sum);
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = undefined;
      if (e.isIntersecting) raf = requestAnimationFrame(tick);
    }, { threshold: 0.15 });
    io.observe(ref.current);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, [ref, reduce, rest]);
  return t;
}

/**
 * The number behind a slider. The first time it is seen it moves through `tour` by itself,
 * which shows what the slider does; one touch and it belongs to the reader.
 */
export function useDial(ref, home, tour = []) {
  const reduce = useReducedMotion();
  const seen = useSeen(ref);
  const [v, setV] = useState(home);
  const held = useRef(false);
  const stops = useRef([home, ...tour, home]);
  useEffect(() => {
    if (!seen || reduce || !tour.length) return undefined;
    const p = stops.current;
    const each = 1100;
    let raf;
    let t0;
    const tick = (now) => {
      if (held.current) return;
      t0 ??= now + 350;
      const s = clamp((now - t0) / each, 0, p.length - 1);
      const i = Math.min(p.length - 2, Math.floor(s));
      const k = s - i;
      setV(p[i] + (p[i + 1] - p[i]) * (k * k * (3 - 2 * k)));
      if (s < p.length - 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [seen, reduce, tour.length]);
  return [v, (x) => { held.current = true; setV(x); }];
}

export const Scene = React.forwardRef(function Scene({ h = 200, label, read = [], note, controls, children }, ref) {
  return (
    <figure className="pl" ref={ref}>
      <svg viewBox={`0 0 360 ${h}`} role="img" aria-label={label}>{children}</svg>
      <div className="pl-under">
        {controls && <div className="pl-ctl">{controls}</div>}
        {read.length > 0 && <div className="pl-read">{read.filter(Boolean).map((l, i) => <Fit as="span" least={0.6} key={i}><Tex>{paint(l)}</Tex></Fit>)}</div>}
        {note && <figcaption>{note}</figcaption>}
      </div>
    </figure>
  );
});

export function Slider({ label, value, min, max, step = 0.01, show, onChange }) {
  const id = useId();
  return (
    <div className="pl-slider">
      <label htmlFor={id}>{label}</label>
      <output htmlFor={id}>{show}</output>
      <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={typeof show === 'string' ? show : undefined} style={{ '--at': `${((value - min) / (max - min)) * 100}%` }} onChange={(e) => onChange(Number(e.target.value))} />
    </div>
  );
}

export function Pick({ label, value, options, onChange }) {
  return (
    <div className="pl-pick" role="group" aria-label={label}>
      <span>{label}</span>
      <div>{options.map(([v, text]) => <button key={String(v)} type="button" aria-pressed={v === value} onClick={() => onChange(v)}>{text}</button>)}</div>
    </div>
  );
}

/* ── Drawn parts ──────────────────────────────────────────────────────── */

export function Arrow({ x, y, dx, dy, c = C.field, w = 2.4, o = 1 }) {
  const L = Math.hypot(dx, dy);
  if (L < 2.5) return null;
  const s = Math.min(9, L * 0.55);
  const [ux, uy] = [dx / L, dy / L];
  const [tx, ty] = [x + dx, y + dy];
  const [bx, by] = [tx - ux * s, ty - uy * s];
  return (
    <g opacity={o}>
      <line x1={x} y1={y} x2={bx} y2={by} stroke={c} strokeWidth={w} strokeLinecap="round" />
      <path d={`M${tx},${ty}L${bx - uy * s * 0.45},${by + ux * s * 0.45}L${bx + uy * s * 0.45},${by - ux * s * 0.45}Z`} fill={c} />
    </g>
  );
}

/** A charge: a filled disc with its sign cut out of it. */
export function Ball({ x, y, s = 1, r = 12, o = 1 }) {
  const k = r * 0.48;
  const c = s === 0 ? C.soft : s > 0 ? C.pos : C.neg;
  return (
    <g opacity={o}>
      <circle cx={x} cy={y} r={r} fill={c} />
      {s !== 0 && <path d={`M${x - k},${y}H${x + k}${s > 0 ? `M${x},${y - k}V${y + k}` : ''}`} stroke={C.bg} strokeWidth={Math.max(1.6, r * 0.19)} strokeLinecap="round" />}
    </g>
  );
}

export function Say({ x, y, children, c = C.soft, size = 14, at = 'middle', math = false }) {
  return (
    <text x={x} y={y} fill={c} fontSize={size} textAnchor={at} fontFamily={math ? 'KaTeX_Main, Georgia, serif' : 'inherit'} fontStyle={math ? 'italic' : 'normal'} stroke={C.bg} strokeWidth={3.5} paintOrder="stroke" strokeLinejoin="round">
      {children}
    </text>
  );
}

export const Dash = ({ d, c = C.soft, w = 1.3, o = 1 }) => <path d={d} fill="none" stroke={c} strokeWidth={w} strokeDasharray="4 4" opacity={o} />;

/** A field line with a dot running along it, the way the field points. */
export function Flow({ d, len = 120, i = 0, move = true, c = C.field, w = 1.5, o = 0.65 }) {
  const reduce = useReducedMotion();
  const dur = `${Math.max(1.4, len / 48).toFixed(2)}s`;
  const begin = `${((i * 0.37) % 1.5).toFixed(2)}s`;
  return (
    <>
      <path d={d} fill="none" stroke={c} strokeWidth={w} opacity={o} strokeLinecap="round" />
      {move && !reduce && (
        <circle r={2.5} fill={c} opacity={0}>
          <animateMotion path={d} dur={dur} begin={begin} repeatCount="indefinite" />
          <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.15;0.85;1" dur={dur} begin={begin} repeatCount="indefinite" />
        </circle>
      )}
    </>
  );
}
