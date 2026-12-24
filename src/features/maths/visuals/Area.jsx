/** Two properties of definite integrals that are really about area. */
import React, { useState } from 'react';
import { T } from '../MathBits';
import { Dial } from './Picture';
import { area } from './expr';
import Plot from './Plot';

const say = (v) => (Math.abs(v) < 0.005 ? '0' : v.toFixed(2)).replace('-', '−');

/** One integral, cut in two at any c. The two parts always add up to the whole. */
export function Cut() {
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
export function Fold() {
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
