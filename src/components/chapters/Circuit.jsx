import React, { useRef } from 'react';
import Drawing from '../../features/drawings/Drawing';
import Chapter from './Chapter';
import { useChapters, useWidth } from './hooks';

const EDGE = 10;
const xy = (p) => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;

/** The wire through every chapter: down from the battery, along each row and back along the next, to the lamp. */
function wire(n, w, cols, row, art) {
  const cell = w / cols;
  const rows = Math.ceil(n / cols);
  const mid = art * 0.31 + 34; // where the wire meets the middle of a picture
  const at = Array.from({ length: n }, (_, i) => {
    const r = Math.floor(i / cols);
    const k = i % cols;
    return { r, col: r % 2 ? cols - 1 - k : k };
  });
  const parts = [];
  const long = [[EDGE, 0]];
  let from = [[EDGE, 0], [EDGE, mid]];
  at.forEach(({ r, col }, i) => {
    const way = r % 2 ? -1 : 1;
    const y = r * row + mid;
    const x = (col + 0.5) * cell;
    if (i && at[i - 1].r !== r) {
      const side = way > 0 ? EDGE : w - EDGE;
      from.push([side, y - row], [side, y]);
    }
    const near = [x - (way * art) / 2, y];
    parts.push([...from, near]);
    from = [[x + (way * art) / 2, y]];
    long.push(...parts[i], [x, y]);
  });
  // the lamp takes a free place in the last row, or hangs below it
  const last = at[n - 1];
  const way = last.r % 2 ? -1 : 1;
  const y = last.r * row + mid;
  const free = n % cols !== 0;
  const side = way > 0 ? w - EDGE : EDGE;
  const lamp = free ? [(last.col + way + 0.5) * cell, y] : [w / 2, rows * row + 40];
  parts.push(free ? [...from, [lamp[0] - way * 24, y]] : [...from, [side, y], [side, lamp[1]], [lamp[0] + way * 24, lamp[1]]]);
  return { at, parts, lamp, way: free ? way : -way, height: free ? rows * row : lamp[1] + 40, mid, long };
}
const path = (p) => `M${p.map(xy).join('L')}`;

/** Physics: the chapters are the parts of one circuit, and charges run through it. */
export default function Circuit({ subject, items, first, back }) {
  const box = useRef(null);
  const w = useWidth(box);
  const { seen, lit, over } = useChapters(box, items.length, first, w > 0, back);
  const cols = w >= 1000 ? 4 : w >= 620 ? 3 : 2;
  const art = Math.min(230, (w / cols) * 0.76);
  const row = art * 0.62 + (cols === 2 ? 148 : 128);
  const c = w ? wire(items.length, w, cols, row, art) : null;
  const end = c && c.long.findIndex((p) => p[0] === (c.at[lit].col + 0.5) * (w / cols) && p[1] === c.at[lit].r * row + c.mid);
  return (
    <div ref={box} className="ci" style={c ? { height: c.height } : undefined}>
      {c && (
        <>
          <svg className="cw-back" width={w} height={c.height} aria-hidden="true">
            {c.parts.map((p, i) => <path key={i} d={path(p)} pathLength="1" className={`ci-wire ${seen[Math.min(i, items.length - 1)] ? 'is-seen' : ''}`} />)}
            {c.parts.map((p, i) => <path key={i} d={path(p)} className={`ci-flow ${seen[Math.min(i, items.length - 1)] ? 'is-seen' : ''}`} />)}
            <path key={lit} d={path(c.long.slice(0, end + 1))} pathLength="1" className="ci-spark" />
            {c.at.map(({ r, col }, i) => [-1, 1].map((s) => <circle key={`${i}${s}`} cx={(col + 0.5) * (w / cols) + (s * art) / 2} cy={r * row + c.mid} r="5" className={`ci-end ${lit === i ? 'is-lit' : ''}`} />))}
            <g className="ci-cell" transform={`translate(${EDGE} ${c.mid * 0.36})`}><path d="M-9 0H19M-9 14H19" /><path d="M-3 7H13M-3 21H13" /><path className="ci-gap" d="M0 2V5M0 9V12M0 16V19" /></g>
            <g className={`ci-lamp ${seen[items.length - 1] ? 'is-seen' : ''}`} transform={`translate(${c.lamp[0]} ${c.lamp[1]})`}>
              <circle r="24" />
              <path d={`M${-24 * c.way} 0H${-9 * c.way}C${-9 * c.way} -14 0 -14 0 0S${9 * c.way} 14 ${9 * c.way} 0`} />
              {Array.from({ length: 9 }, (_, k) => <path key={k} className="ci-ray" transform={`rotate(${k * 40 - 90})`} d="M33 0H46" style={{ animationDelay: `${k * 60}ms` }} />)}
            </g>
          </svg>
          <ul>
            {items.map((x, i) => {
              const { r, col } = c.at[i];
              return (
                <Chapter key={x.id} c={x} i={i} seen={seen[i]} lit={lit === i} over={over(i)} className="ci-part" style={{ left: (col * w) / cols, top: r * row, width: w / cols, '--art': `${art}px` }}>
                  <span className="cw-art">{seen[i] && <Drawing subject={subject} id={x.id} wait={back ? 0 : 0.35} take={back ? 0.4 : 1.3} awake={lit === i} />}</span>
                </Chapter>
              );
            })}
          </ul>
        </>
      )}
    </div>
  );
}
