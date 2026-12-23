import React from 'react';
import { svgRuns } from '../chemText';

/** Text inside a drawing. "Na^{+}", "SO_{4}^{2−}" and "p_{atm}" get real sub/superscripts. */
export function L({ x, y, children, anchor = 'middle', className = '', size }) {
  let shift = 0;
  return (
    <text x={x} y={y} textAnchor={anchor} className={`sc-t ${className}`} style={size ? { fontSize: size } : undefined}>
      {svgRuns(children).map((r, i) => {
        const want = r.shift === 'sub' ? 0.26 : r.shift === 'super' ? -0.4 : 0;
        const em = r.shift ? 0.72 : 1;
        // dy is measured in this run's own font size, so step back from wherever the last run sat
        const dy = (want - shift) / em;
        shift = want;
        return (
          <tspan key={i} dy={dy ? `${dy.toFixed(3)}em` : undefined} fontSize={r.shift ? '0.72em' : undefined}>
            {r.text}
          </tspan>
        );
      })}
    </text>
  );
}

/** Evenly spread points that never change between renders. */
export function scatter(n, x, y, w, h, seed = 7) {
  let s = seed * 9301 + 49297;
  const rnd = () => {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
  const pts = [];
  for (let i = 0; i < n; i += 1) {
    let best = null;
    let far = -1;
    for (let k = 0; k < 24; k += 1) {
      const c = [x + rnd() * w, y + rnd() * h];
      const d = pts.reduce((m, p) => Math.min(m, Math.hypot(p[0] - c[0], p[1] - c[1])), Infinity);
      if (d > far) {
        far = d;
        best = c;
      }
    }
    pts.push(best);
  }
  return pts;
}

export const Dot = ({ at: [cx, cy], r = 5, kind = 'solvent' }) => <circle cx={cx} cy={cy} r={r} className={`sc-dot is-${kind}`} />;
export const Dots = ({ pts, r, kind }) => pts.map((p, i) => <Dot key={i} at={p} r={r} kind={typeof kind === 'function' ? kind(i) : kind} />);

export function Ion({ x, y, r = 17, kind = 'cation', label, size = 12.5 }) {
  return (
    <g className="sc-ion" style={{ transform: `translate(${x}px, ${y}px)` }}>
      <circle r={r} className={`sc-dot is-${kind}`} />
      <L x={0} y={size * 0.34} size={size} className="on-dot">{label}</L>
    </g>
  );
}

/** An open beaker with liquid up to `top`. */
export function Beaker({ x = 40, y = 24, w = 120, h = 140, top = 70, children }) {
  const r = 14;
  return (
    <g>
      <path className="sc-liquid" d={`M${x} ${top} V${y + h - r} Q${x} ${y + h} ${x + r} ${y + h} H${x + w - r} Q${x + w} ${y + h} ${x + w} ${y + h - r} V${top} Z`} />
      <line className="sc-surface" x1={x} x2={x + w} y1={top} y2={top} />
      {children}
      <path className="sc-glass" d={`M${x - 7} ${y} Q${x} ${y + 1} ${x} ${y + 9} V${y + h - r} Q${x} ${y + h} ${x + r} ${y + h} H${x + w - r} Q${x + w} ${y + h} ${x + w} ${y + h - r} V${y + 9} Q${x + w} ${y + 1} ${x + w + 7} ${y}`} />
    </g>
  );
}

export function Arrow({ from, to, className = '', w = 2 }) {
  const [x1, y1] = from;
  const [x2, y2] = to;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const s = 6 + w;
  const head = [a + 2.6, a - 2.6].map((t) => `${(x2 + Math.cos(t) * s).toFixed(1)},${(y2 + Math.sin(t) * s).toFixed(1)}`);
  return (
    <g className={`sc-arrow ${className}`}>
      <line x1={x1} y1={y1} x2={x2 - Math.cos(a) * 4} y2={y2 - Math.sin(a) * 4} strokeWidth={w} />
      <polygon points={`${x2},${y2} ${head.join(' ')}`} />
    </g>
  );
}

export const Svg = ({ w, h, label, children, className = '' }) => (
  <svg viewBox={`0 0 ${w} ${h}`} role="img" aria-label={label} className={`sc-svg ${className}`} style={{ maxWidth: w * 1.15 }}>
    {children}
  </svg>
);

export const Scene = ({ children, caption, legend }) => (
  <figure className="ch-scene">
    {children}
    {legend && (
      <ul className="sc-legend">
        {legend.map(([kind, text]) => (
          <li key={kind}>
            <span className={`sc-key is-${kind}`} aria-hidden="true" />
            {text}
          </li>
        ))}
      </ul>
    )}
    {caption && <figcaption>{caption}</figcaption>}
  </figure>
);

export const Panels = ({ children }) => <div className={`sc-panels n-${React.Children.count(children)}`}>{children}</div>;

export const Panel = ({ title, children, text }) => (
  <div className="sc-panel">
    {children}
    <div className="sc-panel-text">
      <strong>{title}</strong>
      <span>{text}</span>
    </div>
  </div>
);

export function Switch({ label, options, value, onChange }) {
  return (
    <div className="sc-switch" role="group" aria-label={label}>
      {options.map(([id, text]) => (
        <button key={String(id)} type="button" aria-pressed={value === id} onClick={() => onChange(id)}>
          {text}
        </button>
      ))}
    </div>
  );
}
