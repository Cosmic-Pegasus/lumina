import React from 'react';
import { box, joints } from './rig';

const at = (p) => `${p[0].toFixed(1)} ${(-p[1]).toFixed(1)}`;
const line = (...p) => `M${p.map(at).join('L')}`;
const mid = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

function Leg({ j, k, both }) {
  return (
    <g className={`yg-${k === 'N' || both ? 'near' : 'far'}`}>
      <path className="yg-foot" d={line(j[`an${k}`], j[`to${k}`])} />
      <path className="yg-shin" d={line(j[`kn${k}`], j[`an${k}`])} />
      <path className="yg-thigh" d={line(j[`hp${k}`], j[`kn${k}`])} />
    </g>
  );
}

function Arm({ j, k, both }) {
  return (
    <g className={`yg-${k === 'N' || both ? 'near' : 'far'}`}>
      <path className="yg-skin yg-arm" d={line(j[`sh${k}`], j[`el${k}`], j[`ha${k}`])} />
      <circle className="yg-hand" cx={j[`ha${k}`][0]} cy={-j[`ha${k}`][1]} r="6.6" />
      <path className="yg-sleeve" d={line(j[`sh${k}`], mid(j[`sh${k}`], j[`el${k}`], 0.5))} />
    </g>
  );
}

function Head({ n, j }) {
  const [x, y] = j.head;
  const t = n.turn;
  const side = Math.abs(t) > 0.7;
  return (
    <g transform={`translate(${x.toFixed(1)} ${(-y).toFixed(1)}) rotate(${(90 - n.nk).toFixed(1)})`}>
      <circle className="yg-hair" cx={-5 * t} cy="-14" r="7.5" />
      <circle className="yg-hair" cx={-1.6 * t} cy="-1.6" r="17" />
      {n.view !== 'back' && (
        <>
          {side && <circle className="yg-face" cx={14 * Math.sign(t)} cy="4" r="3.4" />}
          <ellipse className="yg-face" cx={3.4 * t} cy="3.4" rx="12.6" ry="12.8" />
          {(side ? [9 * t] : [-5.4 + 5 * t, 5.4 + 5 * t]).map((ex) => <path key={ex} className="yg-eye" d={`M${ex - 2.6} 3q2.6 2.6 5.2 0`} />)}
        </>
      )}
    </g>
  );
}

/** The body, drawn at its own origin on the ground line. Orange top, blue legs: you can always tell which limb is which. */
export function Body({ n, j = joints(n) }) {
  const c = [2 * j.mid[0] - (j.hip[0] + j.sh[0]) / 2, 2 * j.mid[1] - (j.hip[1] + j.sh[1]) / 2];
  const flat = n.ws > 0.5;
  const neck = <path className="yg-skin yg-neck" d={line(j.sh, j.head)} />;
  const trunk = (
    <>
      <path className="yg-trunk" d={`M${at(j.hip)}Q${at(c)} ${at(j.sh)}`} />
      {n.ws > 0.02 && <path className="yg-chest" d={`M${at(j.hpN)}Q${at(j.mid)} ${at(j.shN)}L${at(j.shF)}Q${at(j.mid)} ${at(j.hpF)}Z`} />}
      <path className="yg-seat" d={line(j.hpF, j.hpN)} />
    </>
  );
  const head = <Head n={n} j={j} />;
  const armsUnder = n.under && n.view !== 'back';
  return (
    <g className="yg-body" transform={n.spin !== undefined && n.spin < 1 ? `scale(${Math.max(0.06, n.spin).toFixed(3)} 1)` : undefined}>
      {(!flat || armsUnder) && <Arm j={j} k="F" both={flat} />}
      {armsUnder && <Arm j={j} k="N" />}
      <Leg j={j} k="F" both={n.even} />
      {!flat && <Leg j={j} k="N" />}
      {neck}{trunk}
      {flat && <Leg j={j} k="N" />}
      {head}
      {flat && !armsUnder && <Arm j={j} k="F" both />}
      {!armsUnder && <Arm j={j} k="N" />}
    </g>
  );
}

/** One pose at rest, cropped to fit its frame. */
export function Still({ pose, frame = pose.show, label, className = '' }) {
  const n = pose.solved[frame];
  const j = joints(n);
  const [x0, x1, y0, y1] = box(j);
  const size = Math.max(x1 - x0 + 20, (y1 - y0 + 16) * 1.32, 170); // headroom for the tallest poses
  const h = size / 1.18;
  const cx = (x0 + x1) / 2;
  const floor = pose.above ? (y0 + y1) / 2 - h / 2 : -h * 0.09;
  return (
    <svg className={`yg-still ${className}`} viewBox={`${(cx - size / 2).toFixed(1)} ${(-floor - h).toFixed(1)} ${size.toFixed(1)} ${h.toFixed(1)}`} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {pose.above ? <rect className="yg-mat" x={x0 - 6} y={-y1 - 4} width={x1 - x0 + 12} height={y1 - y0 + 8} rx="10" /> : <rect className="yg-mat" x={cx - size * 0.46} y="0" width={size * 0.92} height={size * 0.028} rx={size * 0.014} />}
      <Body n={n} j={j} />
    </svg>
  );
}
