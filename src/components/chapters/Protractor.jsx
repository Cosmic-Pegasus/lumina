import React, { useRef } from 'react';
import Drawing from '../../features/drawings/Drawing';
import Chapter from './Chapter';
import { useChapters, useGoing, useWidth } from './hooks';

const { sin, cos, sqrt, PI } = Math;
const rad = (d) => (d * PI) / 180;
const f = (v) => v.toFixed(1);

/** An arc from angle `a` to `b`, in degrees clockwise from twelve. */
function arc(x, y, r, a, b) {
  const p = (d) => `${f(x + r * sin(rad(d)))} ${f(y - r * cos(rad(d)))}`;
  return Math.abs(b - a) < 0.1 ? '' : `M${p(a)}A${r} ${r} 0 ${Math.abs(b - a) > 180 ? 1 : 0} ${b > a ? 1 : 0} ${p(b)}`;
}

/** Round a full circle: the first half of the chapters down the right side, the rest up the left. */
function round(n, w) {
  const right = Math.ceil(n / 2);
  const r = Math.min(240, w * 0.193);
  const [cx, cy] = [w / 2, 350];
  const out = [r + Math.min(90, w * 0.06), 312];
  const spots = Array.from({ length: n }, (_, i) => {
    const onRight = i < right;
    const [k, of] = onRight ? [i, right] : [i - right, n - right];
    const a = (onRight ? 0 : 180) + 21 + (k * 138) / (of - 1);
    return { a, x: cx + out[0] * sin(rad(a)), y: cy - out[1] * cos(rad(a)), left: !onRight };
  });
  return { r, cx, cy, spots, height: 708, from: 0 };
}

/** On a phone, the edge of a very large circle that bulges in from the left. */
function edge(n, w) {
  const row = 78;
  const height = n * row;
  const bulge = Math.min(64, w * 0.16);
  const r = (height ** 2 / 4 + bulge ** 2) / (2 * bulge);
  const [cx, cy] = [bulge + 8 - r, height / 2];
  const spots = Array.from({ length: n }, (_, i) => {
    const y = (i + 0.5) * row;
    const x = cx + sqrt(r * r - (y - cy) ** 2);
    return { a: 90 + (Math.asin((y - cy) / r) * 180) / PI, x: x + 22, y };
  });
  return { r, cx, cy, spots, height, from: 90 - (Math.asin(height / 2 / r) * 180) / PI, to: 90 + (Math.asin(height / 2 / r) * 180) / PI };
}

function Hand({ dial, lit }) {
  const sweep = useRef(null);
  const point = useRef(null);
  useGoing(dial.spots[lit].a, (a) => {
    sweep.current.setAttribute('d', arc(dial.cx, dial.cy, dial.r, dial.from, a));
    point.current.setAttribute('transform', `translate(${f(dial.cx + dial.r * sin(rad(a)))} ${f(dial.cy - dial.r * cos(rad(a)))}) rotate(${f(a)})`);
  }, 900);
  return (
    <>
      <path ref={sweep} className="pr-sweep" />
      <g ref={point}><path d="M-30 0H30" className="pr-tangent" /><circle r="8" className="pr-point" /></g>
    </>
  );
}

/** Maths: the chapters are angles round a circle, and a point runs round it to the one being looked at. */
export default function Protractor({ subject, items, first, back }) {
  const box = useRef(null);
  const w = useWidth(box);
  const { seen, lit, over } = useChapters(box, items.length, first, w > 0, back);
  const wide = w >= 700;
  const dial = w ? (wide ? round(items.length, w) : edge(items.length, w)) : null;
  const [a0, a1] = dial && !wide ? [dial.from, dial.to] : [0, 359.9];
  const every = wide ? 6 : (a1 - a0) / 78;
  return (
    <div ref={box} className={`pr ${wide ? 'is-round' : 'is-edge'}`} style={dial ? { height: dial.height } : undefined}>
      {dial && (
        <>
          <svg className="cw-back" width={w} height={dial.height} aria-hidden="true">
            <path d={arc(dial.cx, dial.cy, dial.r, a0, a1)} pathLength="1" className="pr-circle" />
            {Array.from({ length: Math.round((a1 - a0) / every) }, (_, k) => {
              const a = a0 + k * every;
              const long = k % 5 === 0 ? 13 : 7;
              const p = (r) => `${f(dial.cx + r * sin(rad(a)))} ${f(dial.cy - r * cos(rad(a)))}`;
              return <path key={k} d={`M${p(dial.r - 5)}L${p(dial.r - 5 - long)}`} className="pr-tick" style={{ '--k': k }} />;
            })}
            {wide && dial.spots.map((s, i) => (
              <path key={i} d={`M${f(dial.cx + (dial.r + 9) * sin(rad(s.a)))} ${f(dial.cy - (dial.r + 9) * cos(rad(s.a)))}L${f(s.x - (s.left ? -10 : 10))} ${f(s.y)}`} pathLength="1" className={`pr-lead ${items[i].ready ? 'is-ready' : ''} ${seen[i] ? 'is-seen' : ''} ${lit === i ? 'is-lit' : ''}`} style={{ '--k': i }} />
            ))}
            <Hand key={wide} dial={dial} lit={lit} />
          </svg>
          {wide && <div className="pr-art" style={{ left: dial.cx - dial.r * 0.76, top: dial.cy - dial.r * 0.475, width: dial.r * 1.52 }}><Drawing key={lit} subject={subject} id={items[lit].id} wait={0.25} take={1.1} /></div>}
          <ul>
            {items.map((c, i) => {
              const s = dial.spots[i];
              return <Chapter key={c.id} c={c} i={i} seen={seen[i]} lit={lit === i} over={over(i)} className={`pr-angle ${s.left ? 'is-left' : ''}`} style={{ top: s.y, '--k': i, ...(s.left ? { right: w - s.x, width: Math.min(300, s.x) } : { left: s.x, width: Math.min(300, w - s.x) }) }} />;
            })}
          </ul>
        </>
      )}
    </div>
  );
}
