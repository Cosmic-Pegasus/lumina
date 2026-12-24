/** Pictures drawn from points: a probability tree, arrows between sets, and any plain figure. All are described by the chapter file. */
import React, { useEffect, useId, useRef, useState } from 'react';
import { T } from '../MathBits';
import { StageBar, useStages } from './Stages';

/** The width the picture has, so words keep their size on every screen. */
function useWidth() {
  const box = useRef(null);
  const [w, setW] = useState(0);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);
  return [box, w];
}
const Tag = ({ x, y, side = 'c', tone = 'q', off, children }) => <span className={`mx-word is-${side} tone-${tone} ${off ? 'is-off' : ''}`} style={{ left: x, top: y }}><T>{children}</T></span>;

const ROW = 94;

/** Branches from left to right, with a chance on each. `light` names the ends that matter at each stage. */
export function Tree({ visual }) {
  const { branches, light = [] } = visual.params;
  const { ref, stage, go } = useStages(visual.build_up_stages.length, 800);
  const [box, w] = useWidth();
  const nodes = [];
  let leaves = 0;
  let deep = 0;
  const walk = (b, depth, up) => {
    deep = Math.max(deep, depth);
    const me = { ...b, depth, up };
    nodes.push(me);
    if (b.children?.length) {
      const kids = b.children.map((c) => walk(c, depth + 1, me));
      me.row = (kids[0].row + kids[kids.length - 1].row) / 2;
      me.ends = kids.flatMap((k) => k.ends);
    } else {
      me.row = leaves;
      me.ends = [leaves];
      leaves += 1;
    }
    return me;
  };
  const tops = branches.map((b) => walk(b, 1, null));
  const h = leaves * ROW + 16;
  const room = Math.min(190, w * 0.3); // for the words at the end of the last branches
  const X = (d) => 14 + (d / deep) * (w - room - 14);
  const Y = (r) => 40 + r * ROW;
  const start = (tops[0].row + tops[tops.length - 1].row) / 2;
  const lit = light[stage];
  const from = (n) => (n.up ? [X(n.depth - 1) + 46, Y(n.up.row)] : [X(0), Y(start)]);
  const dim = (n) => Boolean(lit) && !n.ends.some((e) => lit.includes(e));
  return (
    <figure ref={ref} className="mx-fig">
      <div ref={box} className="mx-drawn" style={{ height: h }}>
        {w > 0 && (
          <>
            <svg width={w} height={h} role="img" aria-label={visual.title}>
              {nodes.map((n, i) => <path key={i} pathLength="1" className={`mx-branch ${dim(n) ? 'is-off' : ''} ${lit ? 'is-lit' : ''}`} style={{ animationDelay: `${(n.depth - 1) * 420}ms` }} d={`M${from(n).join(' ')}L${X(n.depth) - 8} ${Y(n.row)}`} />)}
              <circle className="mx-dot tone-q" cx={X(0)} cy={Y(start)} r="5" />
            </svg>
            {nodes.map((n, i) => (
              <React.Fragment key={i}>
                <Tag x={X(n.depth)} y={Y(n.row)} side="r" off={dim(n)}>{n.label}</Tag>
                {n.chance && <Tag x={from(n)[0] + (X(n.depth) - from(n)[0]) * 0.6} y={from(n)[1] + (Y(n.row) - from(n)[1]) * 0.6} tone="a" off={dim(n)}>{n.chance}</Tag>}
                {n.end && <Tag x={X(n.depth)} y={Y(n.row) + 34} side="r" tone="b" off={dim(n)}>{n.end}</Tag>}
              </React.Fragment>
            ))}
          </>
        )}
      </div>
      <StageBar captions={visual.build_up_stages} stage={stage} go={go} />
    </figure>
  );
}

const ITEM = 54;

/** Two or three sets and the arrows between them. */
export function Arrows({ visual }) {
  const { sets, arrows } = visual.params;
  const { ref, stage, go } = useStages(visual.build_up_stages.length, 700);
  const [box, w] = useWidth();
  const tip = useId();
  const tall = Math.max(...sets.map((s) => s.items.length)) * ITEM;
  const h = tall + 82;
  const wide = Math.min(118, w / (sets.length + 0.9));
  const X = (i) => wide / 2 + 4 + (i * (w - wide - 8)) / (sets.length - 1);
  const Y = (i, k) => 54 + ((k + 0.5) * tall) / sets[i].items.length;
  return (
    <figure ref={ref} className="mx-fig">
      <div ref={box} className="mx-drawn" style={{ height: h, maxWidth: sets.length * 260, marginInline: 'auto' }}>
        {w > 0 && (
          <>
            <svg width={w} height={h} role="img" aria-label={visual.title}>
              <defs><marker id={tip} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1L9 5L1 9" className="mx-tip" /></marker></defs>
              {sets.map((s, i) => <ellipse key={i} className="mx-set" cx={X(i)} cy={54 + tall / 2} rx={wide / 2} ry={tall / 2 + 14} />)}
              {arrows.filter((a) => stage >= (a.stage ?? 1)).map((a, i) => <path key={i} pathLength="1" className={`mx-arrow tone-${a.tone || 'a'}`} markerEnd={`url(#${tip})`} d={`M${X(a.from[0]) + 22} ${Y(...a.from)}L${X(a.to[0]) - 24} ${Y(...a.to)}`} />)}
            </svg>
            {sets.map((s, i) => (
              <React.Fragment key={i}>
                <Tag x={X(i)} y={16} tone="b">{s.name}</Tag>
                {s.items.map((t, k) => <Tag key={k} x={X(i)} y={Y(i, k)}>{t}</Tag>)}
              </React.Fragment>
            ))}
          </>
        )}
      </div>
      <StageBar captions={visual.build_up_stages} stage={stage} go={go} />
    </figure>
  );
}

const PUSH = { up: [0, -20], down: [0, 20], left: [-10, 0], right: [10, 0], on: [0, 0] };
const PAD = 30;

/** Lines, arrows, circles and labels at the places the file gives, on one equal scale. Each may wait for its stage. */
export function Figure({ visual }) {
  const { x_range: [x0, x1], y_range: [y0, y1], shapes } = visual.params;
  const { ref, stage, go } = useStages(visual.build_up_stages.length, 800);
  const [box, w] = useWidth();
  const tip = useId();
  const k = Math.min((w - PAD * 2) / (x1 - x0), 400 / (y1 - y0));
  const h = (y1 - y0) * k + PAD * 2;
  const left = (w - (x1 - x0) * k) / 2;
  const X = (x) => left + (x - x0) * k;
  const Y = (y) => h - PAD - (y - y0) * k;
  const P = (p) => `${X(p[0]).toFixed(1)} ${Y(p[1]).toFixed(1)}`;
  const turn = (at, r, deg) => [at[0] + r * Math.cos((deg * Math.PI) / 180), at[1] + r * Math.sin((deg * Math.PI) / 180)];
  const path = (s) => {
    if (s.kind === 'polygon') return `M${s.points.map(P).join('L')}Z`;
    if (s.kind === 'path') return `M${s.points.map(P).join('L')}`;
    if (s.kind === 'arc') return `M${P(turn(s.at, s.r, s.from_deg))}A${s.r * k} ${s.r * k} 0 ${Math.abs(s.to_deg - s.from_deg) > 180 ? 1 : 0} ${s.to_deg > s.from_deg ? 0 : 1} ${P(turn(s.at, s.r, s.to_deg))}`;
    if (s.kind === 'right_angle') {
      const r = 14 / k;
      const [a, b] = s.toward.map((t) => { const d = Math.hypot(t[0] - s.at[0], t[1] - s.at[1]); return [((t[0] - s.at[0]) / d) * r, ((t[1] - s.at[1]) / d) * r]; });
      return `M${P([s.at[0] + a[0], s.at[1] + a[1]])}L${P([s.at[0] + a[0] + b[0], s.at[1] + a[1] + b[1]])}L${P([s.at[0] + b[0], s.at[1] + b[1]])}`;
    }
    return `M${P(s.from)}L${P(s.to)}`;
  };
  const middle = (s) => {
    if (s.label_at) return s.label_at;
    if (s.kind === 'arc') return turn(s.at, s.r + 14 / k, (s.from_deg + s.to_deg) / 2);
    if (s.at) return s.at;
    if (s.points) return [0, 1].map((i) => s.points.reduce((t, p) => t + p[i], 0) / s.points.length);
    return [(s.from[0] + s.to[0]) / 2, (s.from[1] + s.to[1]) / 2];
  };
  const now = shapes.map((s, i) => ({ ...s, i })).filter((s) => stage >= (s.stage || 0));
  return (
    <figure ref={ref} className="mx-fig">
      <div ref={box} className="mx-drawn" style={{ height: w ? h : 260 }}>
        {w > 0 && (
          <>
            <svg width={w} height={h} role="img" aria-label={visual.title}>
              <defs><marker id={tip} viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto"><path d="M1 1L9 5L1 9" className="mx-tip" /></marker></defs>
              {now.filter((s) => s.kind !== 'label').map((s) => {
                const cls = `mx-shape tone-${s.tone || 'q'} ${s.dash ? 'is-dash' : ''} ${s.fill ? 'is-fill' : ''}`;
                if (s.kind === 'dot') return <circle key={s.i} className={`mx-dot tone-${s.tone || 'q'}`} cx={X(s.at[0])} cy={Y(s.at[1])} r="5" />;
                if (s.kind === 'circle' || s.kind === 'ellipse') return <ellipse key={s.i} pathLength="1" className={cls} cx={X(s.at[0])} cy={Y(s.at[1])} rx={(s.r ?? s.rx) * k} ry={(s.r ?? s.ry) * k} />;
                return <path key={s.i} pathLength="1" className={cls} d={path(s)} markerEnd={s.kind === 'arrow' ? `url(#${tip})` : undefined} />;
              })}
            </svg>
            {now.filter((s) => s.label).map((s) => {
              const [x, y] = middle(s);
              const [dx, dy] = PUSH[s.side || (/label|arc|polygon/.test(s.kind) ? 'on' : 'up')];
              return <Tag key={s.i} x={X(x) + dx} y={Y(y) + dy} side={{ left: 'l', right: 'r' }[s.side] || 'c'} tone={s.tone}>{s.label}</Tag>;
            })}
          </>
        )}
      </div>
      <StageBar captions={visual.build_up_stages} stage={stage} go={go} />
    </figure>
  );
}
