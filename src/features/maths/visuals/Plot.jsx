import React, { useEffect, useId, useRef, useState } from 'react';
import { T } from '../MathBits';

const PAD = { l: 34, r: 14, t: 16, b: 26 };
const CUTS = 180;

const PI_NAMES = (k) => {
  const g = (a, b) => (b ? g(b, a % b) : Math.abs(a));
  if (!k) return '0';
  const d = g(k, 4);
  const [n, m] = [k / d, 4 / d];
  return `${n < 0 ? '−' : ''}${Math.abs(n) === 1 ? '' : Math.abs(n)}π${m === 1 ? '' : `/${m}`}`;
};

/** Marks along x: multiples of π when the curve lives on them, else round numbers. */
function ticks([a, b], pi, most = 7) {
  if (pi) {
    const q = Math.PI / 4;
    const step = (b - a) / q > 5 ? 2 : 1;
    const out = [];
    for (let k = Math.ceil(a / q - 0.01); k * q <= b + 0.01; k += 1) if (k % step === 0) out.push([k * q, PI_NAMES(k)]);
    return out;
  }
  const span = b - a;
  const step = [0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50, 100].find((x) => span / x <= most) || 10 ** Math.ceil(Math.log10(span / most));
  const out = [];
  for (let v = Math.ceil(a / step) * step; v <= b + 1e-9; v += step) out.push([v, String(Math.round(v * 10) / 10).replace('-', '−')]);
  return out;
}

const fmt = (v) => (Math.abs(v) < 0.005 ? '0' : v.toFixed(2)).replace('-', '−');

/**
 * Axes, curves, shaded areas, lines and dots, all in the numbers of the chapter.
 * Each layer carries `p` (how much is drawn, 0–1) and `o` (how visible it is, 0–1).
 */
export default function Plot({ view, layers, label, small = false, low = false, probe = true, onAt, children }) {
  const box = useRef(null);
  const clip = useId();
  const [w, setW] = useState(0);
  const [at, setAt] = useState(null);
  useEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.round(e.contentRect.width)));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  const [x0, x1] = view.x;
  const [y0, y1] = view.y;
  const h = low ? Math.round(Math.min(210, Math.max(150, w * 0.32))) : view.equal ? Math.round(((w - PAD.l - PAD.r) * (y1 - y0)) / (x1 - x0)) + PAD.t + PAD.b : Math.round(Math.min(small ? 260 : 380, Math.max(small ? 190 : 230, w * 0.54)));
  const X = (x) => PAD.l + ((x - x0) / (x1 - x0)) * (w - PAD.l - PAD.r);
  const Y = (y) => h - PAD.b - ((y - y0) / (y1 - y0)) * (h - PAD.t - PAD.b);
  const px = (v) => v.toFixed(1);

  const line = ({ f, dom, p = 1, move }) => {
    const [a, b] = dom;
    const end = a + (b - a) * p;
    let d = '';
    let prev = null;
    for (let i = 0; i <= CUTS; i += 1) {
      const x = a + ((end - a) * i) / CUTS;
      let y = f(x);
      if (!Number.isFinite(y)) { prev = null; continue; }
      let gx = x;
      if (move) [gx, y] = move(x, y);
      const clamped = Math.max(y0 - (y1 - y0), Math.min(y1 + (y1 - y0), y));
      if (prev !== null && (prev >= y1 && clamped <= y0 || prev <= y0 && clamped >= y1)) prev = null; // it ran off one edge and came back at the other
      d += `${prev === null ? 'M' : 'L'}${px(X(gx))} ${px(Y(clamped))}`;
      prev = clamped;
    }
    return d;
  };
  const region = ({ f, g = () => 0, dom, p = 1, move }) => {
    const [a, b] = dom;
    const end = a + (b - a) * p;
    const top = [];
    const low = [];
    for (let i = 0; i <= CUTS; i += 1) {
      const x = a + ((end - a) * i) / CUTS;
      const put = (y) => {
        const [gx, gy] = move ? move(x, y) : [x, y];
        return `${px(X(gx))} ${px(Y(Math.max(y0 - (y1 - y0), Math.min(y1 + (y1 - y0), gy))))}`;
      };
      const [t, l] = [f(x), g(x)];
      if (!Number.isFinite(t) || !Number.isFinite(l)) continue;
      top.push(put(t));
      low.unshift(put(l));
    }
    return top.length > 1 ? `M${top.join('L')}L${low.join('L')}Z` : '';
  };

  const curves = layers.filter((l) => l.k === 'curve' && !l.move && (l.p ?? 1) >= 1 && (l.o ?? 1) > 0.5 && l.read !== false);
  const point = (e) => {
    const r = box.current.getBoundingClientRect();
    const x = x0 + ((e.clientX - r.left - PAD.l) / (w - PAD.l - PAD.r)) * (x1 - x0);
    setAt(x >= x0 && x <= x1 ? x : null);
    onAt?.(Math.min(x1, Math.max(x0, x)), e);
  };
  const reads = at === null || !probe ? [] : curves.map((c) => ({ c, y: at >= c.dom[0] - 1e-6 && at <= c.dom[1] + 1e-6 ? c.f(at) : NaN })).filter((r) => Number.isFinite(r.y) && r.y >= y0 && r.y <= y1);
  const zeroX = x0 <= 0 && x1 >= 0;
  const zeroY = y0 <= 0 && y1 >= 0;
  const floor = Y(zeroY ? 0 : y0);

  return (
    <div className={`mx-plot ${small ? 'is-small' : ''}`}>
      <div ref={box} className="mx-plot-box" style={{ height: h || 240 }} onPointerMove={point} onPointerDown={point} onPointerLeave={() => setAt(null)}>
        {w > 0 && (
          <svg width={w} height={h} role="img" aria-label={label}>
            <defs><clipPath id={clip}><rect x={PAD.l - 2} y={PAD.t - 6} width={w - PAD.l - PAD.r + 4} height={h - PAD.t - PAD.b + 12} /></clipPath></defs>
            {ticks(view.x, view.pi).map(([v, name]) => (
              <g key={name}>
                <line className="mx-grid" x1={X(v)} x2={X(v)} y1={PAD.t} y2={h - PAD.b} />
                {!(v === 0 && zeroX && y0 < 0) && <text className="mx-tick" x={X(v)} y={h - 8} textAnchor="middle">{name}</text>}
              </g>
            ))}
            {ticks(view.y, false, low ? 4 : 7).slice(0, 9).map(([v, name]) => (
              <g key={name}>
                <line className="mx-grid" y1={Y(v)} y2={Y(v)} x1={PAD.l} x2={w - PAD.r} />
                <text className="mx-tick" x={PAD.l - 8} y={Y(v) + 4} textAnchor="end">{name}</text>
              </g>
            ))}
            <line className="mx-axis" x1={PAD.l} x2={w - PAD.r} y1={floor} y2={floor} />
            <line className="mx-axis" x1={X(zeroX ? 0 : x0)} x2={X(zeroX ? 0 : x0)} y1={PAD.t} y2={h - PAD.b} />
            <g clipPath={`url(#${clip})`}>
              {layers.map((l, i) => {
                const o = l.o ?? 1;
                if (o <= 0.01 || (l.p ?? 1) <= 0) return null;
                const cls = `tone-${l.tone || 'a'}`;
                if (l.k === 'area') return <path key={i} className={`mx-area ${cls} ${l.net ? 'is-net' : ''}`} d={region(l)} opacity={o} />;
                if (l.k === 'poly') return <path key={i} className={`mx-area ${cls}`} d={`M${l.points.map(([x, y]) => `${px(X(x))} ${px(Y(y))}`).join('L')}Z`} opacity={o} />;
                if (l.k === 'v') return <line key={i} className={`mx-wall ${cls} ${l.solid ? 'is-solid' : ''}`} x1={X(l.x)} x2={X(l.x)} y1={l.to === undefined ? h - PAD.b : Y(0)} y2={l.to === undefined ? lerpY(h - PAD.b, PAD.t, l.p ?? 1) : Y(l.to)} opacity={o} />;
                if (l.k === 'curve') return <path key={i} className={`mx-curve ${cls} ${l.dash ? 'is-dash' : ''} ${l.bold ? 'is-bold' : ''}`} d={line(l)} opacity={o} />;
                return null;
              })}
            </g>
            {layers.filter((l) => l.k === 'curve' && l.p > 0 && l.p < 1 && !l.move).map((l, i) => {
              const x = l.dom[0] + (l.dom[1] - l.dom[0]) * l.p;
              const y = l.f(x);
              return Number.isFinite(y) && y >= y0 && y <= y1 ? <circle key={i} className={`mx-pen tone-${l.tone || 'a'}`} cx={X(x)} cy={Y(y)} r="4.5" /> : null;
            })}
            {layers.filter((l) => l.k === 'dot' && (l.o ?? 1) > 0.01).map((l, i) => (
              <circle key={i} className={`mx-dot tone-${l.tone || 'q'}`} cx={X(l.x)} cy={Y(l.y)} r={5 * Math.min(1, 0.4 + 0.6 * (l.o ?? 1))} opacity={l.o ?? 1} />
            ))}
            {reads.length > 0 && <line className="mx-probe" x1={X(at)} x2={X(at)} y1={PAD.t} y2={h - PAD.b} />}
            {reads.map((r, i) => <circle key={i} className={`mx-pen tone-${r.c.tone || 'a'}`} cx={X(at)} cy={Y(r.y)} r="5" />)}
          </svg>
        )}
        {w > 0 && layers.filter((l) => l.label && (l.o ?? 1) > 0.5).map((l, i) => {
          const gx = X(l.x);
          const gy = Y(l.y);
          const side = l.side || (gx < w * 0.24 ? 'r' : gx > w * 0.76 ? 'l' : 'c');
          const below = l.below ?? gy < 44;
          return (
            <span key={`${l.label}-${i}`} className={`mx-tag is-${side} ${below ? 'is-below' : ''} tone-${l.tone || 'q'}`} style={{ left: gx, top: gy }}>
              <T>{l.label}</T>
            </span>
          );
        })}
        {reads.length > 0 && (
          <p className="mx-read" aria-hidden="true">
            <span>x = {fmt(at)}</span>
            {reads.slice(0, 3).map((r, i) => <span key={i} className={`tone-${r.c.tone || 'a'}`}>{fmt(r.y)}</span>)}
          </p>
        )}
      </div>
      {children}
    </div>
  );
}

const lerpY = (a, b, k) => a + (b - a) * k;

export function Legend({ rows }) {
  if (!rows.length) return null;
  return (
    <ul className="mx-legend">
      {rows.map((r, i) => (
        <li key={i} className={`tone-${r.tone} ${r.on === false ? 'is-off' : ''}`}>
          <i className={r.kind === 'area' ? 'is-area' : r.dash ? 'is-dash' : ''} aria-hidden="true" />
          <span><T>{r.label}</T></span>
        </li>
      ))}
    </ul>
  );
}
