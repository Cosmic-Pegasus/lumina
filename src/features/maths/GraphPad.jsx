import React, { useEffect, useMemo, useRef, useState } from 'react';
import CheckMine, { MathInput } from './CheckMine';
import { turns } from '../lesson/turns';
import { T, Tex } from './MathBits';
import { Dial } from './visuals/Picture';
import Plot from './visuals/Plot';
import { viewOf } from './visuals/Twin';
import { tryRead } from './visuals/expr';

/** Curves worth trying, each with limits that show something. */
const TRY = [
  { name: 'Odd', f: 'x^3 - x', a: -1.5, b: 1.5, wide: 2, say: 'Equal parts above and below. From $-a$ to $a$, an odd curve gives $0$.' },
  { name: 'Even', f: 'x^2', a: -1.5, b: 1.5, wide: 2, say: 'The two sides match. Work out one half and double it.' },
  { name: 'Modulus', f: '|x^2 - 2x|', a: 0, b: 3, wide: 4, say: 'The dip is flipped up at $x = 2$. That corner is where you split.' },
  { name: 'King', f: 'sin(x)/(sin(x) + cos(x))', a: 0, b: Math.PI / 2, wide: 1.6, from: 0, flip: true, say: 'Flip it over: a different curve with the same area. Together they fill a rectangle.' },
  { name: 'Quarter circle', f: '√(4 - x^2)', a: 0, b: 2, wide: 2.2, say: 'The area is a quarter of a circle of radius $2$, which is $\\pi$.' },
  { name: 'Bell', f: 'e^(-x^2)', a: -1, b: 1, wide: 3, say: 'No formula exists for its integral, but the area is still there.' },
];
const say = (v) => (Math.abs(v) < 0.0005 ? '0' : String(Math.round(v * 1000) / 1000)).replace('-', '−');
/** A limit the way it is written: π/2, not 1.571. */
const limit = (v, tex) => {
  const k = Math.round((v / Math.PI) * 12);
  if (!k || Math.abs(v - (k * Math.PI) / 12) > 0.003) return tex ? say(v).replace('−', '-') : say(v);
  const g = (p, q) => (q ? g(q, p % q) : Math.abs(p));
  const [n, d] = [k / g(k, 12), 12 / g(k, 12)];
  const top = `${Math.abs(n) === 1 ? '' : Math.abs(n)}${tex ? '\\pi' : 'π'}`;
  return `${n < 0 ? (tex ? '-' : '−') : ''}${top}${d > 1 ? `/${d}` : ''}`;
};
const CUTS = 1200;

/** The area gathered from the left edge up to any x, ready to be asked for quickly. */
function gather(f, [lo, hi]) {
  const h = (hi - lo) / CUTS;
  const run = [0];
  const up = [0];
  const breaks = [];
  let last = f(lo);
  for (let i = 1; i <= CUTS; i += 1) {
    const x = lo + i * h;
    const y = f(x);
    const both = Number.isFinite(y) && Number.isFinite(last);
    const wild = !both || (Math.abs(y) > 200 && Math.abs(y) > Math.abs(last) * 1.5) || (Math.abs(y - last) > 60 && y * last < 0);
    if (wild) breaks.push(x);
    const s = both ? ((y + last) * h) / 2 : 0;
    run.push(run[i - 1] + s);
    up.push(up[i - 1] + Math.max(0, s));
    last = y;
  }
  const at = (list) => (x) => { const k = Math.min(CUTS, Math.max(0, (x - lo) / h)); const i = Math.floor(k); return list[i] + ((list[i + 1] ?? list[i]) - list[i]) * (k - i); };
  return { F: at(run), up: at(up), breaks };
}

/** Any curve, two limits to drag, the area between them, and a place to check an answer. */
export default function GraphPad() {
  const [text, setText] = useState('x^3 - x');
  const [lim, setLim] = useState([-1.5, 1.5]);
  const [wide, setWide] = useState(2);
  const [left, setLeft] = useState(null);
  const [flip, setFlip] = useState(false);
  const [on, setOn] = useState('Odd');
  const held = useRef(null);
  const drawn = useRef(tryRead('x^3 - x'));
  const now = tryRead(text.toLowerCase());
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, []);
  if (now) drawn.current = now; // while a word is half typed, the last good curve stays
  const key = now ? text : null;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const f = useMemo(() => drawn.current.f, [key]);
  const tex = drawn.current.tex;
  const dom = useMemo(() => [left ?? -wide, wide], [left, wide]);
  const sums = useMemo(() => gather(f, dom), [f, dom]);
  const [a, b] = lim;
  const g = (x) => f(a + b - x);
  const total = sums.F(b) - sums.F(a);
  const above = sums.up(b) - sums.up(a);
  const broken = sums.breaks.some((x) => x > Math.min(a, b) && x < Math.max(a, b));
  const view = useMemo(() => viewOf([f], dom), [f, dom]);
  const A = (x) => sums.F(x) - sums.F(a);
  const grown = useMemo(() => viewOf([(x) => sums.F(x) - sums.F(a)], dom), [sums, a, dom]);
  const preset = TRY.find((t) => t.name === on);

  const clamp = (v) => {
    const k = Math.round((v / Math.PI) * 12);
    const near = k && [3, 4, 6, 8, 9, 0].includes(Math.abs(k) % 12) && Math.abs(v - (k * Math.PI) / 12) < 0.03 && /sin|cos|tan|sec|cosec|cot|π|pi/i.test(text);
    return Math.min(dom[1], Math.max(dom[0], near ? (k * Math.PI) / 12 : Math.round(v * 100) / 100));
  };
  const set = (i, v) => setLim((l) => (i ? [Math.min(l[0], clamp(v)), clamp(v)] : [clamp(v), Math.max(l[1], clamp(v))]));
  const drag = (x, e) => {
    if (e.type === 'pointerdown') held.current = Math.abs(x - a) < Math.abs(x - b) ? 0 : 1;
    if (e.type === 'pointerdown' || (e.buttons && held.current !== null)) set(held.current, x);
  };
  const pick = (t) => { setText(t.f); setLim([t.a, t.b]); setWide(t.wide); setLeft(t.from ?? null); setFlip(Boolean(t.flip)); setOn(t.name); };
  const zoom = (k) => { const w = Math.min(20, Math.max(1, Math.round(wide * k * 10) / 10)); setWide(w); setLeft(null); setLim(([p, q]) => [Math.max(-w, p), Math.min(w, q)]); };

  return (
    <div className="gd-wr mt-pad">
      <header className="mt-pad-side">
        <h1>Graph pad</h1>
        <p>Type any function of x. Drag the two limits and watch the area.</p>
        <MathInput label="Your function" value={text} placeholder="x^2 sin x" onChange={(t) => { setText(t); setOn(null); }} />
        <div className="mt-chips" role="group" aria-label="Curves to try">{TRY.map((t) => <button key={t.name} type="button" aria-pressed={on === t.name} onClick={() => pick(t)}>{t.name}</button>)}</div>
        <div className="mt-total" role="status">
          <Tex display>{`\\int_{${limit(a, true)}}^{${limit(b, true)}} ${turns(tex).length > 1 ? `\\left(${tex}\\right)` : tex}\\,dx`}</Tex>
          <strong>{broken ? 'does not exist' : <>= {say(total)}</>}</strong>
          <p>{broken ? 'The curve breaks between the two limits.' : total !== above && above - total > 0.0005 ? `${say(above)} above the axis, ${say(above - total)} below it.` : 'All of it is above the axis.'}</p>
        </div>
        {preset && a === preset.a && b === preset.b && <p className="mt-tip"><T>{preset.say}</T></p>}
      </header>
      <div className="mt-pad-main">
        <Plot view={view} probe={false} onAt={drag} label={`The curve of ${text}`} layers={[
          { k: 'area', f: (x) => Math.max(0, f(x)), dom: [a, b], tone: 'a', o: broken ? 0.3 : 1 },
          { k: 'area', f: (x) => Math.min(0, f(x)), dom: [a, b], tone: 'neg', o: broken ? 0.3 : 1 },
          ...(flip ? [{ k: 'area', f: g, dom: [a, b], tone: 'b' }, { k: 'curve', f: g, dom: [a, b], tone: 'b', bold: true, dash: true }] : []),
          { k: 'curve', f, dom, tone: 'a', bold: true },
          { k: 'v', x: a, tone: 'c', solid: true }, { k: 'v', x: b, tone: 'c', solid: true },
          { k: 'dot', x: a, y: 0, tone: 'c', label: '$a$', side: 'l', below: true }, { k: 'dot', x: b, y: 0, tone: 'c', label: '$b$', side: 'r', below: true },
        ]} />
        <div className="mt-pad-tools">
          <div>
            <Dial dial={{ name: 'Lower limit $a$', min: dom[0], max: dom[1], step: 0.05 }} v={a} set={(v) => set(0, v)} show={limit(a)} />
            <Dial dial={{ name: 'Upper limit $b$', min: dom[0], max: dom[1], step: 0.05 }} v={b} set={(v) => set(1, v)} show={limit(b)} />
          </div>
          <div className="mt-row">
            <button type="button" className="mt-btn is-soft" aria-pressed={flip} onClick={() => setFlip(!flip)}>{flip ? 'Put the flipped curve away' : 'Flip it: a + b − x'}</button>
            <button type="button" className="mt-btn is-soft" onClick={() => zoom(0.66)}>Closer</button>
            <button type="button" className="mt-btn is-soft" onClick={() => zoom(1.5)}>Wider</button>
          </div>
        </div>
        <section>
          <h2>The area, drawn as a curve of its own</h2>
          <p className="gd-small">It starts at 0 when x is at a. Its height at b is the area above.</p>
          <Plot low view={grown} probe={false} label="The area gathered so far" layers={[
            { k: 'curve', f: A, dom, tone: 'b', bold: true, o: broken ? 0.3 : 1 },
            { k: 'dot', x: a, y: 0, tone: 'c' }, ...(broken ? [] : [{ k: 'v', x: b, to: total, tone: 'c', solid: true }, { k: 'dot', x: b, y: total, tone: 'c', label: say(total) }]),
          ]} />
        </section>
        <section>
          <h2>Check an integral you worked out</h2>
          <p className="gd-small">Type your answer for the function above. It is differentiated and compared, so any correct form is accepted.</p>
          <CheckMine key={key} f={f} />
        </section>
      </div>
    </div>
  );
}
