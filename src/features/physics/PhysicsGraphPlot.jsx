import React, { useMemo, useState, useRef } from 'react';
import { motion } from 'framer-motion';
import LatexText, { SafeInlineMath } from '../../components/LatexText';
import { normalizeGraphSpec } from './physicsSchema';
import { svgRuns } from './mathText';
import { PhysicsText } from './PhysicsBits';
import { useNarrow, useSeen } from './diagram/PhysicsDiagram';
import { useCalm } from '../../utils/motion';

/** SVG text with real subscripts/superscripts: "0.25 E0" → 0.25 E₀ (lowered 0), "1/r^2" → 1/r² (raised 2). */
function SvgLabel({ text }) {
  const runs = svgRuns(text);
  return runs.map((r, i) => {
    if (!r.shift) return <tspan key={i}>{r.text}</tspan>;
    const dy = r.shift === 'sub' ? '0.32em' : '-0.42em';
    // move back to the baseline after the shifted run
    const back = r.shift === 'sub' ? '-0.32em' : '0.42em';
    return (
      <React.Fragment key={i}>
        <tspan dy={dy} fontSize="0.72em">{r.text}</tspan>
        <tspan dy={back}>{'\u200b'}</tspan>
      </React.Fragment>
    );
  });
}

/**
 * Safe recursive-descent math expression evaluator (supports x, Math.PI, Math.sin/cos/tan/abs/sqrt/pow, + - * /).
 * Avoids eval/Function completely.
 */
function safeEvalMathExpr(expr, xVal) {
  if (!expr || typeof expr !== 'string') return NaN;

  // Tokenize
  const tokens = [];
  let i = 0;
  while (i < expr.length) {
    const ch = expr[i];
    if (/\s/.test(ch)) {
      i++;
      continue;
    }
    if ('+-*/(),'.includes(ch)) {
      tokens.push({ type: 'op', val: ch });
      i++;
      continue;
    }
    if (/[0-9.]/.test(ch)) {
      let numStr = '';
      while (i < expr.length && /[0-9.]/.test(expr[i])) {
        numStr += expr[i++];
      }
      tokens.push({ type: 'num', val: parseFloat(numStr) });
      continue;
    }
    if (/[A-Za-z_.]/.test(ch)) {
      let idStr = '';
      while (i < expr.length && /[A-Za-z0-9_.]/.test(expr[i])) {
        idStr += expr[i++];
      }
      tokens.push({ type: 'id', val: idStr });
      continue;
    }
    return NaN; // unexpected character
  }

  let pos = 0;
  const peek = () => tokens[pos];
  const consume = () => tokens[pos++];

  const parseExpr = () => {
    let left = parseTerm();
    while (peek()?.type === 'op' && (peek().val === '+' || peek().val === '-')) {
      const op = consume().val;
      const right = parseTerm();
      left = op === '+' ? left + right : left - right;
    }
    return left;
  };

  const parseTerm = () => {
    let left = parseUnary();
    while (peek()?.type === 'op' && (peek().val === '*' || peek().val === '/')) {
      const op = consume().val;
      const right = parseUnary();
      left = op === '*' ? left * right : right === 0 ? NaN : left / right;
    }
    return left;
  };

  const parseUnary = () => {
    if (peek()?.type === 'op' && (peek().val === '-' || peek().val === '+')) {
      const op = consume().val;
      const v = parseUnary();
      return op === '-' ? -v : v;
    }
    return parsePrimary();
  };

  const parsePrimary = () => {
    const t = peek();
    if (!t) return NaN;
    if (t.type === 'num') {
      consume();
      return t.val;
    }
    if (t.type === 'op' && t.val === '(') {
      consume();
      const val = parseExpr();
      if (peek()?.val === ')') consume();
      return val;
    }
    if (t.type === 'id') {
      consume();
      if (t.val === 'x') return xVal;
      if (t.val === 'Math.PI' || t.val === 'PI') return Math.PI;
      if (peek()?.type === 'op' && peek().val === '(') {
        consume();
        const arg1 = parseExpr();
        let arg2 = null;
        if (peek()?.type === 'op' && peek().val === ',') {
          consume();
          arg2 = parseExpr();
        }
        if (peek()?.val === ')') consume();
        switch (t.val) {
          case 'Math.sin':
          case 'sin':
            return Math.sin(arg1);
          case 'Math.cos':
          case 'cos':
            return Math.cos(arg1);
          case 'Math.tan':
          case 'tan':
            return Math.tan(arg1);
          case 'Math.abs':
          case 'abs':
            return Math.abs(arg1);
          case 'Math.sqrt':
          case 'sqrt':
            return arg1 < 0 ? NaN : Math.sqrt(arg1);
          case 'Math.pow':
          case 'pow':
            return arg2 === null ? NaN : Math.pow(arg1, arg2);
          default:
            return NaN;
        }
      }
      return NaN;
    }
    return NaN;
  };

  const result = parseExpr();
  return Number.isFinite(result) ? result : NaN;
}

/**
 * Generates smooth SVG path from math_js_expr + domain when present,
 * falling back cleanly to sample_points.
 */
function buildCurvePoints(curve, xMin, xMax, yMin, yMax) {
  const pts = [];
  const hasExpr = typeof curve.math_js_expr === 'string' && curve.math_js_expr.trim().length > 0;
  const domStart = Array.isArray(curve.domain) && Number.isFinite(curve.domain[0]) ? curve.domain[0] : xMin;
  const domEnd = Array.isArray(curve.domain) && Number.isFinite(curve.domain[1]) ? curve.domain[1] : xMax;

  if (hasExpr && domEnd > domStart) {
    const N = 120;
    const spanY = Math.max(1e-6, yMax - yMin);
    for (let i = 0; i <= N; i++) {
      const x = domStart + ((domEnd - domStart) * i) / N;
      const y = safeEvalMathExpr(curve.math_js_expr, x);
      if (Number.isFinite(y) && y >= yMin - spanY * 0.4 && y <= yMax + spanY * 0.4) {
        pts.push([x, y]);
      }
    }
  }

  if (pts.length >= 2) return pts;
  return (curve.sample_points || []).filter((p) => Array.isArray(p) && p.length >= 2);
}

function getStrokeDash(style) {
  const s = String(style || 'solid').toLowerCase();
  if (s.includes('dot')) return '2.5 5';
  if (s.includes('dash')) return '7 5';
  return undefined;
}

function formatAxisCaption(axis, fallbackSymbol) {
  if (!axis) return fallbackSymbol;
  const label = axis.label_text || axis.label || fallbackSymbol;
  // Skip the unit when the label already carries it, e.g. "Distance from centre (r / R)"
  const hasUnit = axis.unit && /\(.*\)\s*$/.test(String(label)) && String(label).includes(axis.unit);
  const unit = axis.unit && axis.unit !== 'dimensionless' && !hasUnit ? ` (${axis.unit})` : '';
  return `${label}${unit}`;
}

export default function PhysicsGraphPlot({ graph: rawGraph, compact = false }) {
  const graph = useMemo(() => normalizeGraphSpec(rawGraph), [rawGraph]);
  const svgRef = useRef(null);
  const narrow = useNarrow();
  const seen = useSeen(svgRef);
  const reduce = useCalm();
  const [hoverX, setHoverX] = useState(null);

  const layout = useMemo(() => {
    if (!graph?.curves?.length) return null;

    const allSamplePts = graph.curves.flatMap((c) => c.sample_points || []);
    const markerPts = (graph.critical_markers || [])
      .map((m) => [m.x, m.y])
      .filter((p) => Number.isFinite(p[0]) && Number.isFinite(p[1]));
    const combined = [...allSamplePts, ...markerPts];

    const xs = combined.map((p) => p[0]);
    const ys = combined.map((p) => p[1]);

    const xMin = Number.isFinite(graph.x_axis?.min) ? graph.x_axis.min : Math.min(0, ...(xs.length ? xs : [0]));
    const xMax = Number.isFinite(graph.x_axis?.max) ? graph.x_axis.max : Math.max(1, ...(xs.length ? xs : [1]));
    const yMin = Number.isFinite(graph.y_axis?.min) ? graph.y_axis.min : Math.min(0, ...(ys.length ? ys : [0]));
    const yMax = Number.isFinite(graph.y_axis?.max) ? graph.y_axis.max : Math.max(1, ...(ys.length ? ys : [1]));

    const small = narrow || compact;
    const W = small ? 370 : 540;
    const H = small ? 290 : 316;
    const padL = small ? 46 : 66;
    const padR = small ? 12 : 30;
    const padT = 26;
    const padB = 50;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;

    const spanX = Math.max(1e-6, xMax - xMin);
    const spanY = Math.max(1e-6, yMax - yMin);

    const mapX = (x) => padL + ((x - xMin) / spanX) * plotW;
    const mapY = (y) => padT + plotH - ((y - yMin) / spanY) * plotH;
    const unmapX = (px) => xMin + ((px - padL) / plotW) * spanX;

    const xZeroY = yMin <= 0 && yMax >= 0 ? mapY(0) : padT + plotH;
    const yZeroX = xMin <= 0 && xMax >= 0 ? mapX(0) : padL;

    const xTicks =
      Array.isArray(graph.x_axis?.ticks) && graph.x_axis.ticks.length > 0
        ? graph.x_axis.ticks.filter((t) => Number.isFinite(t.val) && t.val >= xMin - 1e-6 && t.val <= xMax + 1e-6)
        : [0, 0.25, 0.5, 0.75, 1].map((f) => {
            const val = xMin + f * spanX;
            return { val, label: Number.isInteger(val) ? String(val) : val.toFixed(1) };
          });

    const yTicks =
      Array.isArray(graph.y_axis?.ticks) && graph.y_axis.ticks.length > 0
        ? graph.y_axis.ticks.filter((t) => Number.isFinite(t.val) && t.val >= yMin - 1e-6 && t.val <= yMax + 1e-6)
        : [0, 0.25, 0.5, 0.75, 1].map((f) => {
            const val = yMin + f * spanY;
            return { val, label: Number.isInteger(val) ? String(val) : val.toFixed(1) };
          });

    const curvesData = (graph.curves || []).map((curve) => ({
      ...curve,
      renderedPts: buildCurvePoints(curve, xMin, xMax, yMin, yMax),
    }));

    // Smart collision-free marker placement
    const rawMarkers = (graph.critical_markers || []).filter(
      (m) => Number.isFinite(m.x) && Number.isFinite(m.y)
    );
    const placedLabels = [];
    const markerItems = rawMarkers.map((m) => {
      const cx = mapX(m.x);
      const cy = mapY(m.y);
      const isOpen = m.marker_type === 'open_dot';
      const label = m.label || '';
      const estW = Math.min(148, Math.max(46, label.length * 6.4 + 14));
      const estH = 19;

      // Candidate offsets around the dot: above-right, below-right, above-left, far-above-right, far-below-right
      const candidates = [
        { dx: 8, dy: -12, anchorRight: false },
        { dx: 8, dy: 14, anchorRight: false },
        { dx: -8, dy: -12, anchorRight: true },
        { dx: 12, dy: -28, anchorRight: false },
        { dx: 12, dy: 28, anchorRight: false },
      ];

      let chosenBox = null;
      for (const c of candidates) {
        const lx = c.anchorRight ? cx + c.dx - estW : cx + c.dx;
        const ly = cy + c.dy - estH / 2;
        const clampedX = Math.max(padL + 4, Math.min(padL + plotW - estW - 4, lx));
        const clampedY = Math.max(padT + 4, Math.min(padT + plotH - estH - 4, ly));

        const overlaps = placedLabels.some(
          (b) =>
            clampedX < b.x + b.w + 4 &&
            clampedX + estW + 4 > b.x &&
            clampedY < b.y + b.h + 3 &&
            clampedY + estH + 3 > b.y
        );
        if (!overlaps) {
          chosenBox = { x: clampedX, y: clampedY, w: estW, h: estH };
          break;
        }
      }
      if (!chosenBox && small) return { ...m, label: '', cx, cy, isOpen };
      if (!chosenBox) {
        const fallbackY = Math.max(padT + 4, Math.min(padT + plotH - estH - 4, cy - estH - 6));
        const fallbackX = Math.max(padL + 4, Math.min(padL + plotW - estW - 4, cx + 8));
        chosenBox = { x: fallbackX, y: fallbackY, w: estW, h: estH };
      }
      placedLabels.push(chosenBox);

      return { ...m, cx, cy, isOpen, box: chosenBox };
    });

    return {
      W,
      H,
      padL,
      padR,
      padT,
      padB,
      plotW,
      plotH,
      xMin,
      xMax,
      yMin,
      yMax,
      mapX,
      mapY,
      unmapX,
      xZeroY,
      yZeroX,
      xTicks,
      yTicks,
      curvesData,
      markerItems,
    };
  }, [graph, compact, narrow]);

  if (!layout) return null;

  const {
    W,
    H,
    padL,
    padT,
    plotW,
    plotH,
    xMin,
    xMax,
    mapX,
    mapY,
    unmapX,
    xZeroY,
    yZeroX,
    xTicks,
    yTicks,
    curvesData,
    markerItems,
  } = layout;

  const strokePalette = ['var(--lumina-svg-field)', 'var(--lumina-svg-force)', 'var(--lumina-svg-neg)', 'var(--lumina-svg-pos)'];
  const clipId = `pv2-clip-${String(graph.id || 'g').replace(/[^A-Za-z0-9_-]/g, '')}-${compact ? 'c' : 'f'}`;

  const handlePointerMove = (e) => {
    if (!svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const viewX = ((clientX - rect.left) / rect.width) * W;
    if (viewX >= padL && viewX <= padL + plotW) {
      setHoverX(unmapX(viewX));
    } else {
      setHoverX(null);
    }
  };

  // Evaluate hover probe values across curves
  const hoverReadouts = hoverX === null ? [] : curvesData
      .map((c, idx) => {
        const d0 = Array.isArray(c.domain) ? c.domain[0] : xMin;
        const d1 = Array.isArray(c.domain) ? c.domain[1] : xMax;
        if (hoverX < d0 || hoverX > d1) return null;
        let yVal = NaN;
        if (c.math_js_expr) {
          yVal = safeEvalMathExpr(c.math_js_expr, hoverX);
        } else if (c.renderedPts?.length >= 2) {
          // Nearest linear segment
          const pts = c.renderedPts;
          for (let k = 0; k < pts.length - 1; k++) {
            const [x0, y0] = pts[k];
            const [x1, y1] = pts[k + 1];
            if (hoverX >= x0 && hoverX <= x1 && x1 !== x0) {
              yVal = y0 + ((hoverX - x0) / (x1 - x0)) * (y1 - y0);
              break;
            }
          }
        }
        if (!Number.isFinite(yVal)) return null;
        return { label: c.label, yVal, color: strokePalette[idx % strokePalette.length] };
      })
      .filter(Boolean);

  return (
    <div className="pv2-graph-wrap">
      {/* Y-Axis Header & Interactive Readout */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-1 pb-2 text-xs">
        <span className="font-medium text-[var(--muted)]">
          ↑ <PhysicsText text={formatAxisCaption(graph.y_axis, 'y')} />
        </span>
        {hoverX !== null && hoverReadouts.length > 0 ? (
          <div className="tabular-nums flex flex-wrap items-center gap-3 text-[11px] text-[var(--ink)] bg-[var(--surface)] border border-[var(--border)] px-2.5 py-0.5 rounded-md">
            <span className="text-[var(--accent)]">
              {graph.x_axis?.symbol || 'x'} = {hoverX.toFixed(2)}
            </span>
            {hoverReadouts.map((r, i) => (
              <span key={i} className="inline-flex items-center gap-1">
                <span className="w-2 h-2 rounded-full" style={{ background: r.color }} />
                <span>{r.yVal.toFixed(2)}</span>
              </span>
            ))}
          </div>
        ) : (
          <span className="text-[11px] text-[var(--faint)] hidden sm:inline">
            Hover or slide across graph to inspect values
          </span>
        )}
      </div>

      <svg
        ref={svgRef}
        viewBox={`0 0 ${W} ${H}`}
        className="pv2-graph-svg select-none touch-pan-y"
        role="img"
        aria-label={graph.title || 'Physics variation graph'}
        onMouseMove={handlePointerMove}
        onMouseLeave={() => setHoverX(null)}
        onTouchMove={handlePointerMove}
        onTouchEnd={() => setHoverX(null)}
      >
        <defs>
          <clipPath id={clipId}>
            <motion.rect x={padL - 2} y={padT - 2} height={plotH + 4} initial={false} animate={{ width: seen ? plotW + 4 : 0 }} transition={{ duration: reduce ? 0 : 1.6, ease: [0.45, 0.05, 0.3, 1] }} />
          </clipPath>
        </defs>

        {/* Subtle Plot Area Frame */}
        <rect
          x={padL}
          y={padT}
          width={plotW}
          height={plotH}
          rx="4"
          fill="none"
          fillOpacity="0.45"
          stroke="var(--lumina-svg-border)"
          strokeWidth="1"
        />

        {/* Tick-aligned Horizontal Gridlines + Y Tick Labels */}
        {yTicks.map((t, idx) => {
          const py = mapY(t.val);
          const isZero = Math.abs(t.val) < 1e-6;
          return (
            <g key={`yt-${idx}`}>
              {!isZero && (
                <line
                  x1={padL}
                  y1={py}
                  x2={padL + plotW}
                  y2={py}
                  stroke="var(--lumina-svg-border)"
                  strokeDasharray="3 4"
                  strokeWidth="1"
                />
              )}
              <line x1={padL - 4} y1={py} x2={padL} y2={py} stroke="var(--lumina-svg-muted)" strokeWidth="1.2" />
              <text
                x={padL - 9}
                y={py + 4}
                textAnchor="end"
                fill="var(--muted)"
                fontSize="11"
                fontFamily="var(--font-sans)"
              >
                <SvgLabel text={t.label} />
              </text>
            </g>
          );
        })}

        {/* Tick-aligned Vertical Gridlines + X Tick Labels along bottom frame */}
        {xTicks.map((t, idx) => {
          const px = mapX(t.val);
          const isZero = Math.abs(t.val) < 1e-6;
          return (
            <g key={`xt-${idx}`}>
              {!isZero && (
                <line
                  x1={px}
                  y1={padT}
                  x2={px}
                  y2={padT + plotH}
                  stroke="var(--lumina-svg-border)"
                  strokeDasharray="3 4"
                  strokeWidth="1"
                />
              )}
              <line
                x1={px}
                y1={padT + plotH}
                x2={px}
                y2={padT + plotH + 4}
                stroke="var(--lumina-svg-muted)"
                strokeWidth="1.2"
              />
              <text
                x={px}
                y={padT + plotH + 17}
                textAnchor="middle"
                fill="var(--muted)"
                fontSize="11"
                fontFamily="var(--font-sans)"
              >
                <SvgLabel text={t.label} />
              </text>
            </g>
          );
        })}

        {/* Primary Zero Axes */}
        <line x1={padL} y1={xZeroY} x2={padL + plotW} y2={xZeroY} stroke="var(--lumina-svg-muted)" strokeWidth="1.4" />
        <line x1={yZeroX} y1={padT} x2={yZeroX} y2={padT + plotH} stroke="var(--lumina-svg-muted)" strokeWidth="1.4" />

        {/* Clipped Curves & Drop Guides */}
        <g clipPath={`url(#${clipId})`}>
          {curvesData.map((curve, idx) => {
            const pts = curve.renderedPts;
            if (!pts || pts.length < 2) return null;
            const d = pts
              .map(([x, y], i) => `${i === 0 ? 'M' : 'L'} ${mapX(x).toFixed(1)} ${mapY(y).toFixed(1)}`)
              .join(' ');
            const color = strokePalette[idx % strokePalette.length];
            const dash = getStrokeDash(curve.style);

            return (
              <path
                key={curve.label || idx}
                d={d}
                fill="none"
                stroke={color}
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray={dash}
              />
            );
          })}

          {/* Hover Vertical Guide */}
          {hoverX !== null && (
            <line
              x1={mapX(hoverX)}
              y1={padT}
              x2={mapX(hoverX)}
              y2={padT + plotH}
              stroke="var(--lumina-svg-muted)"
              strokeDasharray="3 3"
              strokeWidth="1.2"
            />
          )}

          {/* Critical Marker Projection Hairlines & Dots */}
          {markerItems.map((m, i) => (
            <g key={`mk-${i}`}>
              <line
                x1={m.cx}
                y1={xZeroY}
                x2={m.cx}
                y2={m.cy}
                stroke="var(--lumina-svg-muted)"
                strokeDasharray="3 3"
                strokeWidth="1"
              />
              <circle
                cx={m.cx}
                cy={m.cy}
                r="4.5"
                fill={m.isOpen ? 'var(--lumina-svg-bg)' : 'var(--accent)'}
                stroke="var(--accent)"
                strokeWidth="2"
              />
            </g>
          ))}
        </g>

        {/* Smart Callout Labels for Critical Markers (drawn above clip frame edge cleanly) */}
        {markerItems.map((m, i) =>
          m.label ? (
            <g key={`lbl-${i}`} style={{ opacity: seen ? 1 : 0, transition: reduce ? 'none' : `opacity 0.4s ease ${0.3 + (1.3 * (m.cx - padL)) / plotW}s` }}>
              <rect
                x={m.box.x}
                y={m.box.y}
                width={m.box.w}
                height={m.box.h}
                rx="5"
                fill="var(--lumina-svg-bg)"
                fillOpacity="0.92"
                stroke="var(--lumina-svg-muted)"
                strokeWidth="1"
              />
              <text
                x={m.box.x + m.box.w / 2}
                y={m.box.y + 13}
                textAnchor="middle"
                fill="var(--ink)"
                fontSize="10.5"
                fontFamily="var(--font-sans)"
                fontWeight="500"
              >
                <SvgLabel text={m.label} />
              </text>
            </g>
          ) : null
        )}

        {/* Bottom-Centered X-Axis Title */}
        <text
          x={padL + plotW / 2}
          y={H - 8}
          textAnchor="middle"
          fill="var(--muted)"
          fontSize="11.5"
          fontFamily="var(--font-sans)"
        >
          <SvgLabel text={formatAxisCaption(graph.x_axis, 'x')} /> →
        </text>
      </svg>

      {/* Curve Equations Legend */}
      {(graph.curves || []).length > 0 && !(compact && graph.curves.length === 1 && !graph.curves[0].equation_latex) && (
        <div className="pv2-graph-meta">
          <div className="pv2-graph-legend">
            {graph.curves.map((c, idx) => {
              const color = strokePalette[idx % strokePalette.length];
              const dash = getStrokeDash(c.style);
              return (
                <div key={c.label || idx} className="pv2-legend-chip">
                  <svg width="20" height="8" viewBox="0 0 20 8" aria-hidden="true">
                    <line
                      x1="1"
                      y1="4"
                      x2="19"
                      y2="4"
                      stroke={color}
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeDasharray={dash}
                    />
                  </svg>
                  <span className="text-[var(--muted)]"><PhysicsText text={c.label} />{c.equation_latex ? ':' : ''}</span>
                  {c.equation_latex && (
                    <span className="pv2-legend-eq">
                      <SafeInlineMath math={c.equation_latex} />
                    </span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
