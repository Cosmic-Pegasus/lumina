import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { T, Tex } from './ChemBits';
import { plainText } from './chemText';

/* ── x-expressions such as "200 + 160 * x + 400 * x * (1 - x)" (no eval) ── */

function compile(expr) {
  const tokens = String(expr).match(/Math\.[a-zA-Z]+|\d*\.?\d+|[x()+\-*/,]/g) || [];
  let p = 0;
  const atom = () => {
    const t = tokens[p++];
    if (t === '(') {
      const v = sum();
      p += 1;
      return v;
    }
    if (t === '-') {
      const v = atom();
      return (x) => -v(x);
    }
    if (t === 'x') return (x) => x;
    if (t?.startsWith('Math.')) {
      const fn = t.slice(5);
      if (tokens[p] !== '(') return () => Math[fn];
      p += 1;
      const args = [sum()];
      while (tokens[p] === ',') {
        p += 1;
        args.push(sum());
      }
      p += 1;
      return (x) => Math[fn](...args.map((a) => a(x)));
    }
    return () => Number(t);
  };
  const product = () => {
    let left = atom();
    while (tokens[p] === '*' || tokens[p] === '/') {
      const op = tokens[p++];
      const a = left;
      const b = atom();
      left = op === '*' ? (x) => a(x) * b(x) : (x) => a(x) / b(x);
    }
    return left;
  };
  function sum() {
    let left = product();
    while (tokens[p] === '+' || tokens[p] === '-') {
      const op = tokens[p++];
      const a = left;
      const b = product();
      left = op === '+' ? (x) => a(x) + b(x) : (x) => a(x) - b(x);
    }
    return left;
  }
  return sum();
}

/** Measured points joined by straight lines, as NCERT draws its trend graphs. */
const through = (pts) => (x) => {
  const k = Math.max(1, pts.findIndex((p) => p[0] >= x));
  const [[ax, ay], [bx, by]] = [pts[k - 1], pts[k]];
  return ay + ((by - ay) * (x - ax)) / (bx - ax);
};

const tickValue = (t) => (typeof t === 'object' ? { v: Number(t.val), label: String(t.label ?? t.val) } : { v: Number(t), label: String(t) });

/** The reference line is quiet, the total is the story, partial pressures take the two liquid colours. */
function curveTone(c, others) {
  if (/dash/.test(c.style) && (/ideal|reference|atmospheric|cold|glucose/i.test(c.label) || others)) return 'ref';
  if (/p₁/.test(c.label) && !/total/i.test(c.label)) return 'a';
  if (/p₂/.test(c.label) && !/total/i.test(c.label)) return 'b';
  return null;
}

const tidyLabel = (s) => String(s).replace(/\s*\((?:dashed )?reference\)/i, '').replace(/^(\S+ = [^[]*)\s*\[Line ([IVX]+)\]/, '$1 (line $2)');
export const axisName = (axis) => String(axis.label_text).replace(/\s*\(left:.*\)$/, ' (0 is pure liquid 1, 1 is pure liquid 2)').replace(/\s*\(x₂: 0 → 1; x₁: 1 → 0\)$/, ', x₂');

const UNITLESS = /unitless|dimensionless|arbitrary|^(?:none|no unit)$/i;
const PLAIN_TICKS = [];
/** A graph written into a question has only a name and a range for each axis. */
const axisOf = (a) => ({ ...a, label_text: String(a.label_text ?? a.label ?? a.symbol ?? '').replace(/_0\b/g, '₀'), min: a.min ?? a.domain?.[0] ?? 0, max: a.max ?? a.domain?.[1] ?? 10, ticks: PLAIN_TICKS });
/** The same graph for a question: its shape and its axes, with nothing on it that gives the answer away. */
const bareOf = (g) => ({ ...g, x_axis: axisOf(g.x_axis), y_axis: axisOf(g.y_axis), title: 'Graph for this question', simple_shape: '', critical_markers: [], curves: g.curves.map((c) => ({ ...c, equation_latex: '', label: /order|slope|=/i.test(c.label) ? '' : c.label })) });

export default function ChemGraph({ graph: given, bare = false }) {
  const graph = useMemo(() => (bare ? bareOf(given) : given), [given, bare]);
  const box = useRef(null);
  const [width, setWidth] = useState(560);
  const [probe, setProbe] = useState(null);

  // Drawn at the real pixel size, so labels stay readable on a phone
  useLayoutEffect(() => {
    if (!box.current) return undefined;
    const ro = new ResizeObserver(([e]) => setWidth(Math.max(260, Math.round(e.contentRect.width))));
    ro.observe(box.current);
    return () => ro.disconnect();
  }, []);

  const curves = useMemo(() => {
    const spare = ['total', 'warm', 'good'];
    const measured = ['a', 'b', 'good'];
    return graph.curves.map((c, i) => {
      if (c.sample_points) return { ...c, tone: measured[i % 3], fn: through(c.sample_points), dashed: /dash|dot/.test(c.style), domain: [c.sample_points[0][0], c.sample_points.at(-1)[0]] };
      const tone = curveTone(c, graph.curves.length > 1) || spare.shift() || 'total';
      return { ...c, tone, fn: compile(c.math_js_expr), dashed: /dash/.test(c.style) };
    });
  }, [graph]);

  const H = Math.round(Math.min(340, Math.max(250, width * 0.6)));
  const named = !bare && typeof graph.x_axis.ticks[0] === 'string' && Number.isNaN(Number(graph.x_axis.ticks[0])); // elements along the bottom, not numbers
  const measured = Boolean(graph.curves[0].sample_points);
  const xTicks = graph.x_axis.ticks.map((t, i) => (named ? { v: graph.x_axis.min + i, label: t } : tickValue(t)));
  const rows = named ? Math.max(...xTicks.map((t) => t.label.split('/').length)) : 1;
  const m = { l: 46, r: measured ? 22 : 16, t: 16, b: 30 + (rows - 1) * 15 };
  const { min: x0, max: x1 } = graph.x_axis;
  const { min: y0, max: y1 } = graph.y_axis;
  const X = (v) => m.l + ((v - x0) / (x1 - x0)) * (width - m.l - m.r);
  const Y = (v) => H - m.b - ((v - y0) / (y1 - y0)) * (H - m.t - m.b);

  const line = (c) => {
    if (c.sample_points) return c.sample_points.map(([x, y]) => `${X(x).toFixed(1)},${Y(y).toFixed(1)}`).join(' ');
    const [a, b] = c.domain || [x0, x1];
    const pts = [];
    for (let i = 0; i <= 96; i += 1) {
      const x = a + ((b - a) * i) / 96;
      const y = c.fn(x);
      if (y >= y0 - 1e-9 && y <= y1 + 1e-9) pts.push(`${X(x).toFixed(1)},${Y(y).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  const move = (e) => {
    if (bare) return;
    const r = box.current.getBoundingClientRect();
    const x = x0 + ((e.clientX - r.left - m.l) / (width - m.l - m.r)) * (x1 - x0);
    const at = measured ? Math.min(x1, Math.max(x0, Math.round(x))) : x;
    setProbe(at >= x0 && at <= x1 ? at : null);
  };

  const markers = (graph.critical_markers || []).filter((k) => !(k.marker_type === 'origin' && /^(?:Common )?Origin \(0, 0\)$/i.test(k.label)));
  /** The part of a curve past a threshold, as a filled shape: the molecules that have enough energy. */
  const limit = markers.find((k) => k.marker_type === 'threshold');
  const beyond = (c) => {
    const pts = Array.from({ length: 49 }, (_, i) => limit.x + ((x1 - limit.x) * i) / 48).map((x) => `${X(x).toFixed(1)},${Y(c.fn(x)).toFixed(1)}`);
    return `${X(limit.x)},${Y(y0)} ${pts.join(' ')} ${X(x1)},${Y(y0)}`;
  };
  const digits = (span) => (span <= 0.05 ? 4 : span <= 2 ? 2 : span <= 20 ? 1 : 0);
  const readouts = probe === null ? [] : curves.filter((c) => probe >= (c.domain?.[0] ?? x0) && probe <= (c.domain?.[1] ?? x1)).map((c) => ({ tone: c.tone, y: c.fn(probe) }));

  return (
    <div className="ch-graph">
      <div className="ch-graph-y">
        <span>
          <T>{axisName(graph.y_axis)}</T>
          {graph.y_axis.unit && !bare && !UNITLESS.test(graph.y_axis.unit) && <T>{`, ${graph.y_axis.unit}`}</T>}
        </span>
        <span className="ch-graph-read" aria-hidden="true">
          {readouts.map((r, i) => (
            <span key={i} className={`tone-${r.tone}`}>{measured ? String(Math.round(r.y * 100) / 100).replace('-', '−') : r.y.toFixed(digits(y1 - y0))}</span>
          ))}
        </span>
      </div>
      <div ref={box}>
        <svg
          width={width}
          height={H}
          viewBox={`0 0 ${width} ${H}`}
          role="img"
          aria-label={`${plainText(graph.title)}. ${plainText(graph.simple_shape)}`}
          onPointerMove={move}
          onPointerLeave={() => setProbe(null)}
        >
          {graph.y_axis.ticks.map(tickValue).map((t) => (
            <g key={`y${t.v}`}>
              <line className="ch-grid" x1={m.l} x2={width - m.r} y1={Y(t.v)} y2={Y(t.v)} />
              <text className="ch-tick" x={m.l - 8} y={Y(t.v) + 4} textAnchor="end">{t.label.replace('-', '−')}</text>
            </g>
          ))}
          {xTicks.map((t) => (
            <g key={`x${t.v}`}>
              <line className="ch-axis" x1={X(t.v)} x2={X(t.v)} y1={H - m.b} y2={H - m.b + 5} />
              <text className="ch-tick" x={X(t.v)} y={H - m.b + 20} textAnchor={t.v === x1 && !measured ? 'end' : 'middle'} dx={t.v === x1 && !measured ? 8 : 0}>
                {named ? t.label.split('/').map((part, k) => <tspan key={k} x={X(t.v)} dy={k ? 15 : 0}>{part.trim()}</tspan>) : t.label}
              </text>
            </g>
          ))}
          <line className="ch-axis" x1={m.l} x2={width - m.r} y1={H - m.b} y2={H - m.b} />
          {y0 < 0 && y1 > 0 && <line className="ch-axis" x1={m.l} x2={width - m.r} y1={Y(0)} y2={Y(0)} />}
          <line className="ch-axis" x1={m.l} x2={m.l} y1={m.t} y2={H - m.b} />
          {limit && [...curves].reverse().map((c, i) => <polygon key={`past${i}`} className={`ch-beyond tone-${c.tone}`} points={beyond(c)} />)}
          {limit && <line className="ch-limit" x1={X(limit.x)} x2={X(limit.x)} y1={m.t} y2={H - m.b} />}
          {curves.map((c, i) => (
            <polyline key={i} className={`ch-curve tone-${c.tone} ${c.dashed ? 'is-dashed' : ''}`} points={line(c)} />
          ))}
          {measured && curves.map((c, i) => c.sample_points.map(([x, y]) => <circle key={`${i}-${x}`} className={`ch-probe-dot tone-${c.tone}`} cx={X(x)} cy={Y(y)} r="2.6" />))}
          {probe !== null && <line className="ch-probe" x1={X(probe)} x2={X(probe)} y1={m.t} y2={H - m.b} />}
          {readouts.map((r, i) => r.y >= y0 && r.y <= y1 && <circle key={i} className={`ch-probe-dot tone-${r.tone}`} cx={X(probe)} cy={Y(r.y)} r="3.5" />)}
          {markers.map((k, i) => {
            const cx = X(k.x);
            const cy = Y(k.y);
            // the number sits on whichever side has room
            const dx = cx > width - 40 ? -16 : cx < m.l + 20 ? 17 : 0;
            const dy = dx ? -13 : cy < m.t + 30 ? 20 : -17;
            return (
              <g key={i}>
                <circle className="ch-mark" cx={cx} cy={cy} r="5" />
                <circle className="ch-mark-n" cx={cx + dx} cy={cy + dy} r="9" />
                <text className="ch-mark-t" x={cx + dx} y={cy + dy + 4} textAnchor="middle">{i + 1}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <p className="ch-graph-x">
        <T>{axisName(graph.x_axis)}</T>
        {graph.x_axis.unit && !bare && !UNITLESS.test(graph.x_axis.unit) && !/×|element|^group$/i.test(graph.x_axis.unit) && `, ${graph.x_axis.unit}`}
      </p>
      {(curves.some((c) => c.label) && (!bare || curves.length > 1)) && <div className="ch-graph-key">
        <ul className="ch-legend">
          {curves.map((c, i) => (
            <li key={i}>
              <svg width="22" height="8" aria-hidden="true"><line className={`ch-curve tone-${c.tone} ${c.dashed ? 'is-dashed' : ''}`} x1="1" x2="21" y1="4" y2="4" /></svg>
              <span><T>{tidyLabel(c.label)}</T></span>
              {!c.sample_points && c.equation_latex && !/=/.test(c.label) && /[=]/.test(c.equation_latex) && <span className="ch-legend-eq"><Tex>{c.equation_latex}</Tex></span>}
            </li>
          ))}
        </ul>
        {markers.length > 0 && (
          <ol className="ch-markers">
            {markers.map((k, i) => (
              <li key={i}>
                <span className="ch-markers-n" aria-hidden="true">{i + 1}</span>
                <span><T>{k.label}</T></span>
              </li>
            ))}
          </ol>
        )}
      </div>}
    </div>
  );
}
