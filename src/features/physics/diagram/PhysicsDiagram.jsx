import React, { useEffect, useMemo, useRef, useState, useLayoutEffect } from 'react';
import { compile, lintSpec, roleColor, layoutLabel, FONTS } from './engine';
import { isCalm } from '../../../utils/motion';
import './diagram.css';

const still = () => isCalm();

/** Extent of what is drawn, so empty paper above and below can be cut away. */
function drawnBox(scene) {
  const ys = [];
  scene.items.forEach((it) => {
    if (it.t === 'line') ys.push(it.y1, it.y2);
    else if (it.t === 'circle') ys.push(it.cy - it.r, it.cy + it.r);
    else if (it.t === 'rect') ys.push(it.y, it.y + it.h);
    else if (it.t === 'poly') it.points.forEach((p) => ys.push(p[1]));
    else if (it.d) (it.d.match(/[A-Z][^A-Z]*/g) || []).forEach((c) => {
      const n = (c.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
      if (c[0] === 'A') ys.push(n[6]);
      else n.forEach((v, k) => k % 2 && ys.push(v));
    });
  });
  scene.labels.forEach((l) => ys.push(l.y - 18, l.y + 8));
  const ok = ys.filter(Number.isFinite);
  return [Math.max(0, Math.min(...ok) - 10), Math.min(scene.height, Math.max(...ok) + 10)];
}

/**
 * On a phone a 640-wide drawing shrinks its words to half size, so the scene is laid out again:
 * panels that sat side by side are stacked, sentences move under the figure as real text, and the
 * rest uses the smallest sheet on which every label still fits.
 */
const fitted = new Map();
function phoneScene(spec) {
  if (fitted.has(spec)) return fitted.get(spec);
  const [w, h] = spec.size || [640, 400];
  const els = spec.elements || [];
  const span = (spec.world?.x?.[1] ?? 0) - (spec.world?.x?.[0] ?? 0);
  const panels = els.filter((e) => e.type === 'rect' && !e.fill && Array.isArray(e.region)).map((e) => e.region);
  const across = panels.length > 1 ? Math.round(span / (panels[0][2] - panels[0][0])) : 1;
  let out;
  if (across > 1) {
    const wide = across > 2 ? 236 : 330;
    const k = (wide * across) / w;
    const scene = compile({ ...spec, size: [wide * across, Math.round(h * k)] });
    const isFrame = (it) => it.t === 'rect' && it.w > (scene.width / across) * 0.8 && it.h > scene.height * 0.3;
    const frames = scene.items.filter(isFrame).sort((a, b) => a.y - b.y || a.x - b.x);
    const rest = scene.items.filter((it) => !isFrame(it) || it.fill);
    // each panel keeps its own width and loses the empty paper above and below its drawing
    const views = frames.map((f) => {
      const inside = (x, y) => x > f.x - 2 && x < f.x + f.w + 2 && y > f.y - 2 && y < f.y + f.h + 2;
      const at = (it) => (it.t === 'line' ? [it.x1, it.y1] : it.t === 'circle' ? [it.cx, it.cy] : it.t === 'poly' ? it.points[0] : it.t === 'rect' ? [it.x, it.y] : (it.d?.match(/-?\d+(?:\.\d+)?/g) || []).slice(0, 2).map(Number));
      const [top, end] = drawnBox({ height: scene.height, items: rest.filter((it) => !it.fill || it.t !== 'rect' || it.h < f.h * 0.8).filter((it) => inside(...at(it))), labels: scene.labels.filter((l) => inside(l.x, l.y)) });
      const y = Math.max(top, f.y + 1);
      return [f.x - 2, y, f.w + 4, Math.min(end, f.y + f.h - 1) - y];
    });
    out = {
      scene: { ...scene, items: rest }, wide, views, from: frames.map((f) => f.step),
    };
  } else {
    const isNote = (e) => e.type === 'text' && typeof e.text === 'string' && (e.text.length > 20 || (e.text.length > 11 && /[=→]/.test(e.text))) && !e.text.includes('\\');
    const notes = els.filter(isNote).map((e) => ({ text: e.text.replace(/\s+/g, ' '), step: e.step ?? 0 }));
    const bare = notes.length ? { ...spec, elements: els.filter((e) => !isNote(e)) } : spec;
    const allowed = lintSpec(bare).issues.length;
    const size = [400, 420, 460, 500, 560].filter((x) => x < w).map((x) => [x, Math.round((h * x) / w)])
      .find((z) => lintSpec({ ...bare, size: z }).issues.length <= allowed);
    const scene = compile({ ...bare, size: size || [w, h] });
    const [top, end] = drawnBox(scene);
    out = { scene, notes, views: [[0, top, scene.width, end - top]] };
  }
  fitted.set(spec, out);
  return out;
}

/** "q_{enc} = 0" with its subscript lowered. */
const withSubs = (t) => t.split(/(_\{[^}]+\}|_\w)/).map((p, i) => (p[0] === '_' ? <sub key={i}>{p.replace(/[_{}]/g, '')}</sub> : p));

export function useNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia('(max-width: 599px)').matches);
  useEffect(() => {
    const q = window.matchMedia('(max-width: 599px)');
    const on = () => setNarrow(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);
  return narrow;
}

/** True when the figure itself is small, whatever the screen: half a lesson page is as narrow as a phone. */
function useSlim(ref) {
  const [slim, setSlim] = useState(() => window.matchMedia('(max-width: 599px)').matches);
  useLayoutEffect(() => {
    const box = ref.current?.parentElement;
    if (!box) return undefined;
    const look = () => box.clientWidth && setSlim(box.clientWidth < 520);
    look();
    const ro = new ResizeObserver(look);
    ro.observe(box);
    return () => ro.disconnect();
  }, [ref]);
  return slim;
}

/** True once the figure has come into view; the drawing starts then. */
export function useSeen(ref) {
  const [seen, setSeen] = useState(still);
  useEffect(() => {
    if (seen || !ref.current) return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setSeen(true);
        io.disconnect();
      }
    }, { threshold: 0.2 });
    io.observe(ref.current);
    return () => io.disconnect();
  }, [ref, seen]);
  return seen;
}

const lengthOf = (it) => {
  if (it.t === 'line') return Math.hypot(it.x2 - it.x1, it.y2 - it.y1);
  const n = (it.d.match(/-?\d+(?:\.\d+)?/g) || []).map(Number);
  let sum = 0;
  for (let i = 2; i + 1 < n.length; i += 2) sum += Math.hypot(n[i] - n[i - 2], n[i + 1] - n[i - 1]);
  return sum;
};

/**
 * Renders a physics scene spec as inline SVG.
 * Colours are CSS variables, so Night / Paper theme switching is live.
 *
 * props
 *   spec         scene spec (see docs/physics-diagram-guide.md)
 *   step         show elements up to this step (default: everything). Elements
 *                introduced exactly at `step` are highlighted as "new".
 *   showCaption  render spec.steps[step].caption under the figure
 */
export default function PhysicsDiagram({ spec, step, showCaption = true, className = '', alt }) {
  const ref = useRef(null);
  const narrow = useSlim(ref);
  const seen = useSeen(ref);
  const { scene, views: sheets, notes = [], wide, from } = useMemo(() => {
    try {
      if (narrow && spec) return phoneScene(spec);
      const whole = compile(spec);
      return { scene: whole, views: [[0, 0, whole.width, whole.height]] };
    } catch (e) {
      return { scene: { error: e.message } };
    }
  }, [spec, narrow]);
  // a figure marked "grow" adds rows underneath or a panel beside it, so until they come it ends where its drawing ends
  const views = useMemo(() => {
    if (!spec?.grow || step == null || !sheets) return sheets;
    if (from) return sheets.filter((v, i) => from[i] <= step);
    const soFar = { ...scene, items: scene.items.filter((it) => it.step <= step), labels: scene.labels.filter((l) => l.step <= step) };
    const [x, top, w, h] = sheets[0];
    const panels = soFar.items.filter((it) => it.t === 'rect' && !it.fill && it.h > scene.height * 0.5);
    if (panels.length) return [[x, top, Math.min(w, Math.max(...panels.map((p) => p.x + p.w)) + 10), h]];
    return [[x, top, w, drawnBox(soFar)[1] - top]];
  }, [spec, step, scene, sheets, from]);

  if (!spec) return null;
  if (scene.error) {
    return import.meta.env.DEV ? (
      <div className="py-2 text-xs text-[var(--faint)]">
        Diagram {spec.id} failed: {scene.error}
      </div>
    ) : null;
  }

  if (import.meta.env.DEV && scene.warnings.length) {
    console.warn(`[PhysicsDiagram] ${spec.id}:\n- ${scene.warnings.join('\n- ')}`);
  }

  const upto = step == null ? Infinity : step;
  const highlight = step != null && step > 0;
  // what is drawn now, in the order a hand would draw it; earlier steps are already on the page
  const fresh = (it) => !highlight || it.step === step;
  const turn = new Map();
  scene.items.forEach((it) => it.step <= upto && fresh(it) && turn.set(it, turn.size));
  const gap = Math.min(0.09, 1.5 / Math.max(1, turn.size));
  const drawnBy = turn.size * gap + 0.5;
  const flows = seen && !still() ? scene.items.filter((it) => it.flow && it.step <= upto && lengthOf(it) > 34) : [];
  const c = (r) => roleColor(r, 'var');
  const caption = showCaption && step != null ? scene.steps?.[step]?.caption : null;

  return (
    <figure ref={ref} className={`vesper-physics-svg pd-figure mx-auto ${seen ? 'is-seen' : ''} ${className}`.trim()}>
      {views.map((v, n) => (
      <svg
        key={n}
        viewBox={v.map((x) => x.toFixed(1)).join(' ')}
        className={n ? 'pd-next' : undefined}
        style={wide ? { maxWidth: wide * 1.08, margin: '0 auto' } : undefined}
        {...(n ? { 'aria-hidden': true } : { role: 'img', 'aria-label': alt || spec.alt || spec.title || spec.id })}
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width={scene.width} height={scene.height} fill={c('bg')} />
        {scene.items.map((it, i) => {
          if (it.step > upto) return null;
          const at = turn.get(it);
          const hand = it.stroke && !it.dash && !it.fill && (it.t === 'line' || it.t === 'path');
          const motion = at === undefined ? {} : { className: hand ? 'pd-draw' : 'pd-pop', style: { '--pd-at': `${(at * gap).toFixed(2)}s`, '--pd-o': it.opacity ?? 1 } };
          const common = {
            stroke: it.stroke ? c(it.stroke) : undefined,
            strokeWidth: it.width,
            strokeDasharray: it.dash,
            opacity: it.opacity,
            ...(hand && at !== undefined ? { pathLength: 1 } : {}),
            ...motion,
          };
          const fill = it.fill ? c(it.fill) : 'none';
          switch (it.t) {
            case 'line':
              return <line key={i} x1={it.x1} y1={it.y1} x2={it.x2} y2={it.y2} strokeLinecap="round" {...common} />;
            case 'path':
              return (
                <path key={i} d={it.d} fill={fill} fillOpacity={it.fillOpacity} strokeLinecap="round" strokeLinejoin="round" {...common} />
              );
            case 'circle':
              return <circle key={i} cx={it.cx} cy={it.cy} r={it.r} fill={fill} fillOpacity={it.fillOpacity} {...common} />;
            case 'rect':
              return <rect key={i} x={it.x} y={it.y} width={it.w} height={it.h} rx={it.rx} fill={fill} fillOpacity={it.fillOpacity} {...common} />;
            case 'poly':
              return (
                <polygon
                  key={i}
                  points={it.points.map((p) => p.join(',')).join(' ')}
                  fill={c(it.fill)}
                  {...motion}
                />
              );
            default:
              return null;
          }
        })}
        {flows.map((it, i) => (
          <circle key={`f${step}-${i}`} r={2.6} fill={c(it.stroke)} opacity={0}>
            <animateMotion path={it.d || `M${it.x1},${it.y1}L${it.x2},${it.y2}`} dur={`${(lengthOf(it) / 46).toFixed(2)}s`} begin={`${(drawnBy + (i % 5) * 0.28).toFixed(2)}s`} repeatCount="indefinite" />
            <animate attributeName="opacity" values="0;1;1;0" keyTimes="0;0.12;0.85;1" dur={`${(lengthOf(it) / 46).toFixed(2)}s`} begin={`${(drawnBy + (i % 5) * 0.28).toFixed(2)}s`} repeatCount="indefinite" />
          </circle>
        ))}
        {scene.labels.map((lb, i) => {
          if (lb.step > upto) return null;
          const font = FONTS[lb.font] || FONTS.math;
          const { tspans, bars } = layoutLabel(lb);
          const color = c(lb.role);
          return (
            <g key={`l${i}`} {...(fresh(lb) ? { className: 'pd-pop', style: { '--pd-at': `${(drawnBy * 0.75 + i * 0.04).toFixed(2)}s` } } : {})}>
              <text
                x={lb.x}
                y={lb.y}
                fontFamily={font.family}
                fontWeight={font.weight}
                fill={color}
                stroke={c('bg')}
                strokeWidth={3}
                paintOrder="stroke"
              >
                {tspans.map((t, j) => (
                  <tspan key={j} x={t.x} dy={t.dy || undefined} fontSize={t.size} fontStyle={t.italic ? 'italic' : 'normal'}>
                    {t.text}
                  </tspan>
                ))}
              </text>
              {bars.map((b, j) =>
                b.hat ? (
                  <path key={`b${j}`} d={`M${b.x0},${b.y + 3}L${(b.x0 + b.x1) / 2},${b.y - 1}L${b.x1},${b.y + 3}`} stroke={color} strokeWidth={1.1} fill="none" />
                ) : (
                  <path
                    key={`b${j}`}
                    d={`M${b.x0},${b.y}L${b.x1},${b.y}M${b.x1 - 3.5},${b.y - 2.5}L${b.x1},${b.y}L${b.x1 - 3.5},${b.y + 2.5}`}
                    stroke={color}
                    strokeWidth={1.1}
                    fill="none"
                  />
                ),
              )}
            </g>
          );
        })}
      </svg>
      ))}
      {notes.some((t) => t.step <= upto) && <ul className="pd-notes">{notes.filter((t) => t.step <= upto).map((t) => <li key={t.text}>{withSubs(t.text)}</li>)}</ul>}
      {caption && <figcaption className="pd-caption">{caption}</figcaption>}
    </figure>
  );
}
