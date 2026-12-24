import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { T } from '../MathBits';
import { Dial } from './Picture';
import { area, compile } from './expr';
import Plot from './Plot';

const say = (v) => (!Number.isFinite(v) ? '' : (Math.abs(v) < 0.005 ? '0' : v.toFixed(2)).replace('-', '−'));

/** A window tall enough for the curve, but not for the places where it runs away to infinity. */
export function viewOf(list, dom, { zero = true, pi = false } = {}) {
  const ys = [];
  list.forEach((f) => { for (let i = 0; i <= 240; i += 1) { const y = f(dom[0] + ((dom[1] - dom[0]) * i) / 240); if (Number.isFinite(y)) ys.push(y); } });
  ys.sort((a, b) => a - b);
  const cut = ys.length > 20 && ys[ys.length - 1] - ys[0] > 14 ? 0.06 : 0;
  let low = ys[Math.floor(ys.length * cut)] ?? -1;
  let high = ys[Math.min(ys.length - 1, Math.floor(ys.length * (1 - cut)))] ?? 1;
  if (zero) { low = Math.min(low, 0); high = Math.max(high, 0); }
  const pad = Math.max(0.15, (high - low) * 0.12);
  return { x: dom, y: [low < 0 || !zero ? low - pad : -pad * 0.4, high + pad], pi };
}

/**
 * The answer above, the question below, on one x. Wherever you stand, the slope of the upper curve is the height of
 * the lower one: that is all an integral says.
 */
export default function Twin({ f, F, dom, pi, names, start }) {
  const reduce = useReducedMotion();
  const [x, setX] = useState(dom[0] + (dom[1] - dom[0]) * 0.02);
  const touched = useRef(false);
  const box = useRef(null);
  const rest = start ?? dom[0] + (dom[1] - dom[0]) * 0.68;
  const views = useMemo(() => [viewOf([F], dom, { zero: false, pi }), viewOf([f], dom, { pi })], [f, F, dom, pi]);

  // it walks once by itself, so the student sees what to look at
  useEffect(() => {
    if (reduce) { setX(rest); return undefined; }
    let raf;
    let t0;
    const from = dom[0] + (dom[1] - dom[0]) * 0.02;
    const walk = (t) => {
      t0 ??= t;
      if (touched.current) return;
      const k = Math.min(1, (t - t0) / 3200);
      setX(from + (rest - from) * (k * k * (3 - 2 * k)));
      if (k < 1) raf = requestAnimationFrame(walk);
    };
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { io.disconnect(); raf = requestAnimationFrame(walk); } }, { threshold: 0.3 });
    io.observe(box.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const move = (v) => { touched.current = true; setX(v); };
  const [y, m] = [F(x), f(x)];
  const ok = Number.isFinite(y) && Number.isFinite(m);
  const arm = (dom[1] - dom[0]) * 0.13 / Math.sqrt(1 + (m * (dom[1] - dom[0]) / (views[0].y[1] - views[0].y[0]) / 2.6) ** 2);
  return (
    <figure ref={box} className="mt-twin">
      <p className="mt-twin-say tone-b"><span><T>{names?.F || 'The answer'}</T></span>{ok && <b>slope {say(m)}</b>}</p>
      <Plot low probe={false} onAt={move} view={views[0]} label="The answer, with its slope at one point" layers={[
        { k: 'curve', f: F, dom, tone: 'b', bold: true },
        ...(ok ? [{ k: 'curve', f: (t) => y + m * (t - x), dom: [x - arm, x + arm], tone: 'c', bold: true }, { k: 'dot', x, y, tone: 'c' }] : []),
      ]} />
      <p className="mt-twin-say tone-a"><span><T>{names?.f || 'The question'}</T></span>{ok && <b>height {say(m)}</b>}</p>
      <Plot low probe={false} onAt={move} view={views[1]} label="The question, with its height at the same point" layers={[
        { k: 'curve', f, dom, tone: 'a', bold: true },
        ...(ok ? [{ k: 'v', x, to: m, solid: true, tone: 'c' }, { k: 'dot', x, y: m, tone: 'c' }] : []),
      ]} />
      <Dial dial={{ name: 'Move along', min: dom[0], max: dom[1], step: (dom[1] - dom[0]) / 200 }} v={x} set={move} show={`$x = ${say(x).replace('−', '-')}$`} />
      <figcaption>The slope of the answer is the height of the question, everywhere.</figcaption>
    </figure>
  );
}

/** The value of a definite integral, as the area it is. Above the axis counts up, below counts down. */
export function Area({ f, a, b, pi, name, answer }) {
  const reduce = useReducedMotion();
  const [k, setK] = useState(reduce ? 1 : 0);
  useEffect(() => {
    if (reduce) return undefined;
    let raf;
    let t0;
    const run = (t) => { t0 ??= t; const p = Math.min(1, (t - t0 - 500) / 1900); setK(Math.max(0, p)); if (p < 1) raf = requestAnimationFrame(run); };
    raf = requestAnimationFrame(run);
    return () => cancelAnimationFrame(raf);
  }, [reduce]);
  const wide = (b - a) * 0.18;
  const dom = useMemo(() => [a - wide, b + wide], [a, b, wide]);
  // tall enough for the part that counts; outside the limits the curve may leave the picture
  const view = useMemo(() => ({ ...viewOf([f], [a, b], { pi }), x: dom }), [f, a, b, dom, pi]);
  const at = a + (b - a) * k;
  const total = area(f, a, at, 400);
  return (
    <figure className="mt-area">
      <Plot view={view} label="The area between the limits" layers={[
        { k: 'area', f: (x) => Math.max(0, f(x)), dom: [a, at], tone: 'a' },
        { k: 'area', f: (x) => Math.min(0, f(x)), dom: [a, at], tone: 'neg' },
        { k: 'v', x: a, solid: true, tone: 'q' }, { k: 'v', x: b, solid: true, tone: 'q' },
        { k: 'curve', f, dom, tone: 'a', bold: true },
      ]} />
      <p className="mt-area-say"><span><T>{name || 'Area so far'}</T></span><b>{say(total)}</b></p>
      {answer && <figcaption><T>{answer}</T></figcaption>}
    </figure>
  );
}

/** One integral, cut in two at any c. The two parts always add up to the whole. */
function Cut() {
  const [c, setC] = useState(1.6);
  const f = (x) => 0.5 * x * x - x + 1.4;
  const [p, q] = [area(f, 0, c), area(f, c, 3)];
  return (
    <figure className="mt-area">
      <Plot view={{ x: [-0.4, 3.4], y: [-0.3, 3.4] }} onAt={(x) => setC(Math.min(3, Math.max(0, x)))} probe={false} label="An area cut into two parts" layers={[
        { k: 'area', f, dom: [0, c], tone: 'a' }, { k: 'area', f, dom: [c, 3], tone: 'b' }, { k: 'v', x: c, solid: true, tone: 'c' },
        { k: 'curve', f, dom: [-0.4, 3.4], tone: 'q', bold: true },
        { k: 'dot', x: 0, y: 0, label: '$a$', below: true, side: 'c' }, { k: 'dot', x: 3, y: 0, label: '$b$', below: true, side: 'c' }, { k: 'dot', x: c, y: 0, tone: 'c', label: '$c$', below: true, side: 'c' },
      ]} />
      <Dial dial={{ name: 'Move the cut', min: 0, max: 3, step: 0.02 }} v={c} set={setC} show={`$c = ${say(c)}$`} />
      <p className="mt-area-say"><span className="tone-a">{say(p)}</span> + <span className="tone-b">{say(q)}</span> = <b>{say(p + q)}</b></p>
    </figure>
  );
}

/** The right half swings over onto the left half. When they match, the whole is twice one half. */
function Fold() {
  const [k, setK] = useState(0);
  const mid = Math.PI / 2;
  const f = (x) => Math.sin(x);
  const turn = 1 - 2 * k;
  return (
    <figure className="mt-area">
      <Plot view={{ x: [0, Math.PI], y: [-0.1, 1.25], pi: true }} probe={false} label="Folding an area in half" layers={[
        { k: 'area', f, dom: [0, mid], tone: 'a' },
        { k: 'area', f, dom: [mid, Math.PI], tone: 'b', move: (x, y) => [mid + (x - mid) * turn, y] },
        { k: 'curve', f, dom: [0, mid], tone: 'a', bold: true },
        { k: 'curve', f, dom: [mid, Math.PI], tone: 'b', bold: true, move: (x, y) => [mid + (x - mid) * turn, y] },
        { k: 'v', x: mid, tone: 'c', solid: true },
      ]} />
      <Dial dial={{ name: 'Fold it over', min: 0, max: 1, step: 0.01 }} v={k} set={setK} show={k > 0.98 ? 'They match' : ''} />
      <figcaption><T>{'From $0$ to $\\pi$ the two halves of $\\sin x$ are the same, so work out one half and double it.'}</T></figcaption>
    </figure>
  );
}

const pair = (f, F, dom, nf, nF, more = {}) => ({ f: compile(f), F: compile(F), dom, names: { f: `The question, $${nf}$`, F: `The answer, $${nF}$` }, ...more });
const TAU = [0, 2 * Math.PI];

/** A real pair of curves for each formula, with plain numbers in place of a. */
const PAIRS = {
  F01: pair('x^2', 'x^3/3', [-2.4, 2.4], 'x^2', '\\frac{x^3}{3}'),
  F02: pair('1/x', 'log|x|', [-4, 4], '\\frac{1}{x}', '\\log|x|'),
  F03: pair('2^x', '2^x/log 2', [-2.5, 2.5], '2^x', '\\frac{2^x}{\\log 2}'),
  F04: pair('sin x', '-cos x', TAU, '\\sin x', '-\\cos x', { pi: true }),
  F05: pair('cos 2x', 'sin(2x)/2', TAU, '\\cos 2x', '\\frac{1}{2}\\sin 2x', { pi: true }),
  F06: pair('2x/(x^2+1)', 'log(x^2+1)', [-4, 4], '\\frac{2x}{x^2+1}', '\\log(x^2+1)'),
  F07: pair('tan x', '-log|cos x|', [-1.35, 1.35], '\\tan x', '\\log|\\sec x|'),
  F08: pair('sec x', 'log|sec x + tan x|', [-1.3, 1.3], '\\sec x', '\\log|\\sec x + \\tan x|'),
  F09: pair('1/(x^2-4)', 'log|(x-2)/(x+2)|/4', [-6, 6], '\\frac{1}{x^2-4}', '\\frac{1}{4}\\log\\left|\\frac{x-2}{x+2}\\right|', { start: 4 }),
  F10: pair('1/(4-x^2)', 'log|(2+x)/(2-x)|/4', [-1.92, 1.92], '\\frac{1}{4-x^2}', '\\frac{1}{4}\\log\\left|\\frac{2+x}{2-x}\\right|'),
  F11: pair('1/(x^2+4)', 'atan(x/2)/2', [-6, 6], '\\frac{1}{x^2+4}', '\\frac{1}{2}\\tan^{-1}\\frac{x}{2}', { start: 1.6 }),
  F12: pair('1/sqrt(x^2-4)', 'log|x+sqrt(x^2-4)|', [2.02, 8], '\\frac{1}{\\sqrt{x^2-4}}', '\\log|x+\\sqrt{x^2-4}|', { start: 3.6 }),
  F13: pair('1/sqrt(x^2+4)', 'log|x+sqrt(x^2+4)|', [-6, 6], '\\frac{1}{\\sqrt{x^2+4}}', '\\log|x+\\sqrt{x^2+4}|', { start: 1.6 }),
  F14: pair('1/sqrt(4-x^2)', 'asin(x/2)', [-1.97, 1.97], '\\frac{1}{\\sqrt{4-x^2}}', '\\sin^{-1}\\frac{x}{2}'),
  F15: pair('sqrt(x^2-4)', 'x/2*sqrt(x^2-4)-2*log|x+sqrt(x^2-4)|', [2, 7], '\\sqrt{x^2-4}', '\\frac{x}{2}\\sqrt{x^2-4} - 2\\log|x+\\sqrt{x^2-4}|'),
  F16: pair('sqrt(x^2+4)', 'x/2*sqrt(x^2+4)+2*log|x+sqrt(x^2+4)|', [-4, 4], '\\sqrt{x^2+4}', '\\frac{x}{2}\\sqrt{x^2+4} + 2\\log|x+\\sqrt{x^2+4}|'),
  F17: pair('sqrt(4-x^2)', 'x/2*sqrt(4-x^2)+2*asin(x/2)', [-2, 2], '\\sqrt{4-x^2}', '\\frac{x}{2}\\sqrt{4-x^2} + 2\\sin^{-1}\\frac{x}{2}'),
  F20: pair('x*cos x', 'x*sin x + cos x', TAU, 'x\\cos x', 'x\\sin x + \\cos x', { pi: true }),
  F21: pair('e^x*(sin x + cos x)', 'e^x*sin x', [-1, 3], 'e^x(\\sin x + \\cos x)', 'e^x\\sin x', { start: 1.4 }),
  F22: pair('e^x*sin x', 'e^x*(sin x - cos x)/2', [-1, 3.1], 'e^x\\sin x', '\\frac{e^x(\\sin x - \\cos x)}{2}', { start: 1.9 }),
  F23: pair('1 + sin(x)/2', 'x - cos(x)/2 + 1/2', [0, 6], 'f(x)', 'F(x)', { start: 4 }),
};
const OTHER = { F24: Cut, F26: Fold };

export const hasTwin = (id) => Boolean(PAIRS[id] || OTHER[id]);
export function FormulaPicture({ id }) {
  const View = OTHER[id];
  return View ? <View /> : <Twin {...PAIRS[id]} />;
}
