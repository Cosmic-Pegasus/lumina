import React, { useRef } from 'react';
import Drawing from '../../features/drawings/Drawing';
import { runner } from '../../features/guided/lines';
import Chapter from './Chapter';
import { useChapters, useGoing, useWidth } from './hooks';

const { sin, cos, PI, abs } = Math;
const HOME = 26; // where a runner waits, in from the left

/** A runner's place after running `far` along a lane: out along the top, round the bend, and home along the bottom. */
function onLane(far, { straight, cy, r }) {
  const bend = PI * r;
  if (far <= straight) return [HOME + far, cy - r, 1, 0];
  if (far <= straight + bend) {
    const a = (far - straight) / r;
    return [HOME + straight + r * sin(a), cy - r * cos(a), a < PI / 2 ? 1 : -1, a < PI / 2 ? (a * 180) / PI : (a * 180) / PI - 180];
  }
  return [HOME + straight - (far - straight - bend), cy + r, -1, 0];
}

function Runner({ lane, far, tall, running, wait }) {
  const place = useRef(null);
  const body = useRef(null);
  const run = useRef(0);
  const last = useRef(0);
  useGoing(running ? far : 0, (at, moving) => {
    const [x, y, way, lean] = onLane(at, lane);
    run.current += abs(at - last.current) / (tall * 0.24);
    last.current = at;
    place.current.setAttribute('transform', `translate(${x.toFixed(1)} ${(y + tall * 0.46).toFixed(1)}) rotate(${(lean * 0.35).toFixed(1)}) scale(${way} 1)`);
    body.current.setAttribute('d', `M${runner(moving ? run.current : 0.9, tall).map(([a, b]) => `${a.toFixed(1)} ${(-b).toFixed(1)}`).join('L')}`);
  }, 700 + far * 0.75);
  return <g ref={place}><path ref={body} className="tr-runner" style={{ '--k': wait }} /></g>;
}

/** Physical education: the chapters are the lanes of a running track, seen from above. Its runner sets off for the lane being looked at. */
export default function Track({ subject, items, first, back }) {
  const box = useRef(null);
  const w = useWidth(box);
  const { seen, lit, over } = useChapters(box, items.length, first, w > 0, back);
  const n = items.length;
  const half = Math.ceil(n / 2);
  const oval = w >= 700;
  const row = !oval ? 78 : w < 1000 ? 68 : 58;
  const field = !oval ? 0 : w < 1000 ? 144 : 176; // the grass in the middle
  const height = n * row + field;
  const cy = height / 2;
  const edge = field / 2 + half * row;
  const yOf = (i) => (i < half || !oval ? (i + 0.5) * row : field + (i + 0.5) * row);
  const lanes = Array.from({ length: half }, (_, k) => {
    const r = field / 2 + (half - k - 0.5) * row;
    return { r, cy, straight: w - edge - HOME };
  });
  return (
    <div ref={box} className={`tr ${oval ? 'is-oval' : ''}`} style={w ? { height } : undefined}>
      {w > 0 && (
        <>
          <svg className="cw-back" width={w} height={height} aria-hidden="true">
            {oval ? (
              <>
                {Array.from({ length: half + 1 }, (_, k) => {
                  const r = edge - k * row - (k ? 0 : 1);
                  return <path key={k} d={`M0 ${cy - r}H${w - edge}A${r} ${r} 0 0 1 ${w - edge} ${cy + r}H0`} pathLength="1" className={`tr-line ${k === 0 || k === half ? 'is-edge' : ''}`} style={{ '--k': k }} />;
                })}
                {(lit < half ? [lanes[lit]] : [lanes[n - 1 - lit]]).map((l) => l && (
                  <path key={lit} d={lit < half ? `M0 ${cy - l.r}H${w - edge}` : `M${w - edge} ${cy - l.r}A${l.r} ${l.r} 0 0 1 ${w - edge} ${cy + l.r}H0`} pathLength="1" className="tr-lit" style={{ strokeWidth: row - 5 }} />
                ))}
                <path d={`M${HOME + 22} 0V${half * row}`} className="tr-start" />
                <path d={`M${HOME + 22} ${cy + field / 2}V${height}`} className="tr-finish" />
              </>
            ) : (
              Array.from({ length: n + 1 }, (_, k) => <path key={k} d={`M0 ${Math.min(height - 1, k * row + 1)}H${w}`} pathLength="1" className={`tr-line ${k === 0 || k === n ? 'is-edge' : ''}`} style={{ '--k': k % 6 }} />)
            )}
          </svg>
          {oval && <div className="tr-art" style={{ left: w - edge - 190, top: cy - field / 2 + 10, width: (field - 20) * 1.6 }}><Drawing key={lit} subject={subject} id={items[lit].id} wait={0.2} take={1.1} /></div>}
          {w >= 1000 && items[lit].note && <p key={`m${lit}`} className="tr-marks" style={{ top: cy }}><strong>{items[lit].note}</strong> in the board paper</p>}
          <ul>
            {items.map((c, i) => (
              <Chapter key={c.id} c={c} i={i} seen={seen[i]} lit={lit === i} over={over(i)} className="tr-lane" style={{ top: yOf(i) - row / 2, height: row, width: oval ? w - edge : w, '--k': i % half }} />
            ))}
          </ul>
          <svg className="tr-runners" width={w} height={height} aria-hidden="true">
            {oval
              ? lanes.map((l, k) => <Runner key={k} lane={l} tall={42} wait={k} running={lit === k || lit === n - 1 - k} far={lit === n - 1 - k ? l.straight * 2 + PI * l.r : l.straight - 6} />)
              : items.map((c, i) => <Runner key={c.id} lane={{ straight: w - 60, cy: yOf(i) + 1, r: 1 }} tall={42} wait={i} running={lit === i} far={w - 60} />)}
          </svg>
        </>
      )}
    </div>
  );
}
