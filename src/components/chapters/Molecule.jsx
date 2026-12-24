import React, { useRef } from 'react';
import Drawing from '../../features/drawings/Drawing';
import Chapter from './Chapter';
import { useChapters, useWidth } from './hooks';

const TALL = 1.1547; // a hexagon standing on its point, against its width

/** Where each ring sits, [column, row], and where the name of each branch hangs: [ring, side]. */
const PLANS = {
  wide: { across: 5.5, at: [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [0.5, 1], [1.5, 1], [2.5, 1], [3.5, 1], [4.5, 1]], names: [[0, 'top'], [3, 'top'], [5, 'low']] },
  middle: { across: 3.5, at: [[0, 0], [1, 0], [2, 0], [0.5, 1], [1.5, 1], [0, 2], [1, 2], [2, 2], [0.5, 3], [1.5, 3]], names: [[0, 'top'], [4, 'right'], [8, 'left']] },
  narrow: { across: 1.5, at: Array.from({ length: 10 }, (_, i) => [(i % 2) / 2, i]), names: [[0, 'right'], [3, 'left'], [5, 'left']] },
};
const corners = (w) => [[0, -0.5], [0.5, -0.25], [0.5, 0.25], [0, 0.5], [-0.5, 0.25], [-0.5, -0.25]].map(([x, y]) => [x * w, y * w * TALL]);
const hex = (w) => `M${corners(w).map((p) => p.map((v) => v.toFixed(1)).join(' ')).join('L')}Z`;

/** Chemistry: every chapter is a ring, and the rings share their bonds. The branches hang from it as side groups. */
export default function Molecule({ subject, groups, items, first, back }) {
  const box = useRef(null);
  const w = useWidth(box);
  const { seen, lit, over } = useChapters(box, items.length, first, w > 0, back);
  const plan = PLANS[w >= 1000 ? 'wide' : w >= 620 ? 'middle' : 'narrow'];
  const size = Math.min(w / plan.across, plan.across === 1.5 ? 216 : 250);
  const high = size * TALL;
  const above = plan.names[0][1] === 'top' ? 62 : 8;
  const below = plan.names[2][1] === 'low' ? 62 : 8;
  const side = (w - size * plan.across) / 2;
  const middle = plan.at.map(([x, y]) => [side + (x + 0.5) * size, above + high / 2 + y * high * 0.75]);
  const height = above + below + high * (1 + plan.at[plan.at.length - 1][1] * 0.75);
  return (
    <div ref={box} className={`mo ${size && size < 200 ? 'is-small' : ''}`} style={w ? { height } : undefined}>
      {w > 0 && (
        <>
          <svg className="cw-back" width={w} height={height} aria-hidden="true">
            {[false, true].flatMap((ready) => items.map((c, i) => c.ready === ready && (
              <path key={c.id} d={hex(size)} pathLength="1" transform={`translate(${middle[i]})`} className={`mo-ring ${ready ? 'is-ready' : ''} ${seen[i] ? 'is-seen' : ''}`} style={{ '--k': i }} />
            )))}
            <g key={lit} transform={`translate(${middle[lit]})`} className="mo-lit">
              <path d={hex(size - 16)} className="mo-fill" />
              <path d={hex(size - 16)} pathLength="6" className="mo-electrons" />
            </g>
            {plan.names.map(([i, where]) => {
              const [x, y] = middle[i];
              const bond = { top: `M${x} ${y - high / 2}V${y - high / 2 - 30}`, low: `M${x} ${y + high / 2}V${y + high / 2 + 30}` }[where];
              return bond && <path key={i} d={bond} pathLength="1" className={`mo-ring is-ready ${seen[i] ? 'is-seen' : ''}`} style={{ '--k': i }} />;
            })}
          </svg>
          {plan.names.map(([i, where], g) => {
            const [x, y] = middle[i];
            const spot = { top: [x + 14, y - high / 2 - 48], low: [x + 14, y + high / 2 + 16], right: [x + size / 2 + 16, y - 22], left: [0, y - 22] }[where];
            return <h3 key={groups[g].title} className={`mo-branch is-${where}`} style={{ left: spot[0], top: spot[1], width: where === 'left' ? x - size / 2 - 16 : undefined }}>{groups[g].title}</h3>;
          })}
          <ul>
            {items.map((c, i) => (
              <Chapter key={c.id} c={c} i={i} seen={seen[i]} lit={lit === i} over={over(i)} className="mo-cell" style={{ left: middle[i][0] - size / 2, top: middle[i][1] - high / 2, width: size, height: high, '--k': i }}>
                <span className="cw-art">{seen[i] && <Drawing subject={subject} id={c.id} wait={back ? 0 : 0.5 + (i % 5) * 0.09} take={back ? 0.4 : 1.2} awake={lit === i} />}</span>
              </Chapter>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
