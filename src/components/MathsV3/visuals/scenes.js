/**
 * How each graph of the chapter moves. A scene is (g, s, v) → layers, where g holds the curves read from
 * the chapter file, s is the running stage number (see Stages.jsx) and v is the value of the slider, if any.
 * A graph without its own scene still plays: curves first, then lines and points, then the shading.
 */
import { area, tryCompile } from './expr';
import { lerp, part } from './Stages';

const TONES = ['a', 'b', 'c'];
const nearPi = (v) => {
  const k = v / (Math.PI / 4);
  return Math.abs(v) > 0.5 && Math.abs(k - Math.round(k)) < 0.012;
};

/** The chapter's numbers → functions, ranges and marks. */
export function readGraph(p) {
  const curves = (p.curves || []).map((c, i) => ({ ...c, f: tryCompile(c.expr), dom: c.domain || p.x_range, tone: /danger/.test(c.style) ? 'neg' : TONES[i % 3], dash: /dash|dot/.test(c.style || '') })).filter((c) => c.f);
  const pi = curves.some((c) => c.dom.some(nearPi)) && !curves.some((c) => c.dom.some((v) => v && Number.isInteger(v)));
  return {
    curves, regions: p.shaded_regions || [], points: p.points || [], walls: p.vertical_lines || [],
    view: { x: p.x_range, y: p.y_range, pi },
  };
}

const under = (x) => (Math.abs(x) < 1e-9 ? 0 : x);
const labelOf = (t) => (t && t.length <= 40 ? t : null);

/** Which curve does this shading belong to? The one that covers its whole width. */
const owner = (g, [a, b]) => g.curves.find((c) => c.dom[0] <= a + 0.02 && c.dom[1] >= b - 0.02) || g.curves[0];

function generic(g, s, _v, n = 3) {
  const late = Math.max(1, n - 1);
  const out = [];
  g.regions.forEach((r, i) => {
    if (r.type === 'polygon') return;
    const c = owner(g, r.x_bounds);
    const step = part(s, late + (i / g.regions.length) * 0.7, late + ((i + 1) / g.regions.length) * 0.7 + 0.3);
    out.push({ k: 'area', f: c.f, g: r.type === 'between_curves' ? g.curves[1]?.f : undefined, dom: r.x_bounds, p: step, tone: g.regions.length > 1 ? TONES[i % 3] : c.tone });
  });
  g.walls.forEach((w) => out.push({ k: 'v', x: w.x, p: part(s, 1, 1.5), tone: 'q' }));
  const m = g.curves.length;
  g.curves.forEach((c, i) => out.push({ k: 'curve', f: c.f, dom: c.dom, tone: c.tone, dash: c.dash, p: part(s, (i / m) * 0.8, ((i + 1) / m) * 0.8 + 0.2) }));
  g.points.forEach((d) => out.push({ k: 'dot', x: under(d.coords[0]), y: d.coords[1], tone: 'q', o: part(s, 1.2, 1.7), label: labelOf(d.label) }));
  return out;
}

/** f, its mirror twin, then both stacked into one easy shape. The heart of King's property. */
const king = (stack) => (g, s) => {
  const [one, two, sum] = g.curves;
  const m = g.walls[0]?.x ?? (one.dom[0] + one.dom[1]) / 2;
  const turn = 1 - 2 * part(s, 1.1, 1.95);
  const pile = stack ? part(s, 2.05, 2.8) : 0;
  const swing = s < 1.95 ? (x, y) => [m + (x - m) * turn, y] : undefined;
  const flying = s > 1.05 ? 1 : 0;
  const out = [
    { k: 'area', f: one.f, dom: one.dom, tone: 'a', p: part(s, 0.5, 1) , o: 0.9 },
    { k: 'area', f: swing ? one.f : (x) => two.f(x) + pile * one.f(x), g: swing ? undefined : (x) => pile * one.f(x), dom: swing ? one.dom : two.dom, move: swing, tone: 'b', o: flying * 0.9 },
    { k: 'v', x: m, tone: 'q', p: part(s, 0.6, 1) },
    { k: 'curve', f: one.f, dom: one.dom, tone: 'a', p: part(s, 0, 0.8) },
    swing
      ? { k: 'curve', f: one.f, dom: one.dom, move: swing, tone: 'b', o: flying }
      : { k: 'curve', f: (x) => two.f(x) + pile * one.f(x), dom: two.dom, tone: pile > 0.99 ? 'c' : 'b', bold: pile > 0.5 },
  ];
  if (sum && stack) out.push({ k: 'curve', f: sum.f, dom: sum.dom, tone: 'c', bold: true, o: part(s, 2.75, 3) });
  g.points.forEach((d, i) => {
    const from = i ? 2.7 : 1.9;
    out.push({ k: 'dot', x: d.coords[0], y: d.coords[1], o: part(s, from, from + 0.2) * (i === 0 && stack ? 1 - part(s, 2, 2.2) : 1), tone: 'q', label: labelOf(d.label) });
  });
  return out;
};

const slope = (f, x) => (f(x + 1e-4) - f(x - 1e-4)) / 2e-4;

export const SCENES = {
  // Every value of C is a correct answer until one point picks the curve
  VIS01: {
    legend: false,
    draw(g, s, v) {
      const base = g.curves.find((c) => /C = 0/.test(c.label)) || g.curves[0];
      const last = part(s, 2, 2.6);
      const out = g.curves.map((c) => ({ k: 'curve', f: c.f, dom: c.dom, tone: c === base ? 'a' : 'q', read: false, p: c === base ? part(s, 0, 0.8) : part(s, 1, 1.6), o: c === base ? 1 - last : 1 - 0.68 * last, dash: c !== base }));
      g.curves.forEach((c) => {
        const k = slope(c.f, 1);
        out.push({ k: 'curve', f: (x) => c.f(1) + k * (x - 1), dom: [0.45, 1.55], tone: 'c', bold: true, read: false, o: (c === base ? part(s, 0.7, 1) : part(s, 1.5, 1.9)) * (1 - last) });
      });
      const [px, py] = g.points[0].coords;
      if (s > 2) {
        const hit = Math.abs(base.f(px) + v - py) < 0.16;
        out.push({ k: 'curve', f: (x) => base.f(x) + v, dom: base.dom, tone: hit ? 'pos' : 'a', bold: true, o: last });
        out.push({ k: 'dot', x: px, y: py, tone: hit ? 'pos' : 'b', o: last, label: hit ? 'Locked at $C = 3$' : '$(0, 3)$', side: 'r' });
      }
      return out;
    },
    dial: { from: 2, min: -8, max: 8, step: 0.5, start: -4, name: 'Slide $C$', show: (v) => `$C = ${v}$` },
  },
  // Pull the wall and the area grows by one thin strip at a time
  VIS02: {
    legend: false,
    draw(g, s, v) {
      const c = g.curves[0];
      const [a, , b] = g.walls.map((w) => w.x);
      const full = part(s, 2, 2.8);
      const x = lerp(a + (v - a) * part(s, 1, 1.7), b, full);
      return [
        { k: 'area', f: c.f, dom: [a, Math.max(a + 0.001, x)], tone: 'a', o: s > 1 ? 1 : 0 },
        { k: 'area', f: c.f, dom: [x, x + 0.09], tone: 'b', net: true, o: part(s, 1.5, 1.8) * (1 - full) },
        { k: 'v', x: a, solid: true, tone: 'q', p: part(s, 0.6, 1) },
        { k: 'v', x: b, solid: true, tone: 'q', p: part(s, 0.6, 1) },
        { k: 'curve', f: c.f, dom: c.dom, tone: 'a', p: part(s, 0, 0.8) },
        { k: 'dot', x: a, y: 0, o: part(s, 0.8, 1), label: '$a$', side: 'l', below: false },
        { k: 'dot', x: b, y: 0, o: part(s, 0.8, 1), label: '$b$', side: 'r', below: false },
        { k: 'dot', x, y: c.f(x), tone: 'b', o: part(s, 1.2, 1.5) * (1 - full), label: '$f(x)$', side: 'l', below: false },
      ];
    },
    dial: { from: 1, until: 2, min: 1, max: 4, step: 0.05, start: 2.6, name: 'Move the wall $x$', show: (v, g) => `$A(x) = ${area(g.curves[0].f, 1, v).toFixed(2)}$` },
  },
  VIS03: {
    areas: ['neg', 'a'],
    tones: ['a', 'a'],
    draw(g, s) {
      const [l, r] = g.curves;
      return [
        { k: 'area', f: l.f, dom: [-1, -5], tone: 'neg', p: part(s, 1, 1.8) },
        { k: 'area', f: r.f, dom: [1, 5], tone: 'a', p: part(s, 2, 2.8) },
        { k: 'v', x: 0, tone: 'neg', p: part(s, 0.7, 1) },
        { k: 'curve', f: l.f, dom: l.dom, tone: 'a', p: part(s, 0, 0.6) },
        { k: 'curve', f: r.f, dom: r.dom, tone: 'a', p: part(s, 0.4, 1) },
        { k: 'dot', x: -5, y: 0, o: part(s, 1, 1.3), label: '$-5$', below: false },
        { k: 'dot', x: -1, y: 0, o: part(s, 1, 1.3), label: '$-1$', below: false, side: 'c' },
      ];
    },
  },
  VIS04: {
    equal: true,
    draw(g, s) {
      const c = g.curves[0];
      const a = Math.PI / 2 * part(s, 1.1, 1.9);
      return [
        { k: 'area', f: c.f, dom: [0, 2], tone: 'a', p: part(s, 1, 1.9) },
        { k: 'curve', f: c.f, dom: c.dom, tone: 'a', p: part(s, 0, 0.8), bold: true },
        ...g.points.slice(1).map((d) => ({ k: 'dot', x: d.coords[0], y: d.coords[1], tone: 'b', o: part(s, 0.8, 1), label: d.label })),
        { k: 'dot', x: 2 * Math.sin(a), y: 2 * Math.cos(a), tone: 'b', o: s > 1.05 && s < 1.95 ? 1 : 0 },
      ];
    },
  },
  VIS06: {
    areas: [['neg', 'a'], ['b', 'a']],
    draw(g, s, _v, _n, i) {
      const c = g.curves[0];
      const [a, b] = c.dom;
      const odd = i === 0;
      const turn = part(s, 2.05, 2.6);
      const gone = odd ? part(s, 2.6, 3) : 0;
      const swing = (x, y) => [x * (1 - 2 * turn), y * (1 - gone)];
      return [
        { k: 'area', f: c.f, dom: [a, 0], move: swing, tone: odd ? 'neg' : 'b', o: part(s, 1, 1.5) },
        { k: 'area', f: c.f, dom: [0, b], move: (x, y) => [x, y * (1 - gone)], tone: 'a', o: part(s, 1.3, 1.8) },
        { k: 'v', x: 0, tone: 'q', p: part(s, 0.6, 1) },
        { k: 'curve', f: c.f, dom: c.dom, tone: 'a', p: part(s, 0, 0.9) },
        { k: 'dot', x: 0, y: 0, tone: odd ? 'pos' : 'a', o: part(s, 2.8, 3), label: odd ? 'Adds to $0$' : 'Twice one half', below: false },
      ];
    },
  },
  VIS07: { areas: ['c'], draw: king(true) },
  VIS11: { areas: ['c'], draw: king(true) },
  VIS13: { areas: ['c'], draw: king(true) },
  VIS12: {
    areas: ['neg'],
    draw(g, s) {
      const [one] = g.curves;
      const base = king(false)(g, Math.min(s, 2)).filter((l) => l.k !== 'area');
      return [
        { k: 'area', f: one.f, dom: one.dom, tone: 'neg', p: part(s, 2, 2.8) },
        ...base,
      ];
    },
  },
  VIS14: {
    draw(g, s, _v, _n, i) {
      const c = g.curves[0];
      const mid = Math.PI / 2;
      if (i === 0) {
        const turn = 1 - 2 * part(s, 2.05, 2.7);
        const fold = (x, y) => [mid + (x - mid) * turn, y];
        return [
          { k: 'area', f: c.f, dom: [0, mid], tone: 'a', p: part(s, 0.6, 1) },
          { k: 'area', f: c.f, dom: [mid, Math.PI], tone: 'b', p: part(s, 0.6, 1), move: fold, o: 0.9 },
          { k: 'v', x: mid, tone: 'q', p: part(s, 0.5, 0.9) },
          { k: 'curve', f: c.f, dom: [0, mid], tone: 'a', p: part(s, 0, 0.5) },
          { k: 'curve', f: c.f, dom: [mid, Math.PI], tone: 'a', p: part(s, 0.45, 0.95), move: s > 2 ? fold : undefined },
          { k: 'dot', x: mid / 2, y: 0.12, o: part(s, 2.7, 2.95), tone: 'a', label: 'Twice this half', side: 'c' },
        ];
      }
      const [l, r] = g.curves;
      return [
        { k: 'v', x: mid, tone: 'neg', p: part(s, 1.4, 1.7) },
        { k: 'curve', f: l.f, dom: l.dom, tone: 'a', p: part(s, 1, 1.5) },
        { k: 'curve', f: r.f, dom: r.dom, tone: 'neg', p: part(s, 1.5, 2) },
        ...g.points.map((d) => ({ k: 'dot', x: d.coords[0], y: d.coords[1], tone: 'neg', o: part(s, 1.7, 2), label: '$t = 0$', below: false })),
      ];
    },
  },
  VIS15: {
    tones: ['q', 'a'],
    areas: ['a', 'b'],
    draw(g, s) {
      const f = g.curves[0].f;
      const flip = 1 - 2 * part(s, 2.05, 2.8);
      return [
        { k: 'area', f, dom: [0, 0.5], tone: 'a', p: part(s, 1, 1.5) },
        { k: 'area', f: (x) => f(x) * flip, dom: [0.5, 1.5], tone: flip > 0 ? 'neg' : 'b', p: part(s, 1.3, 1.9) },
        { k: 'v', x: 0.5, tone: 'q', p: part(s, 0.7, 1) },
        { k: 'curve', f, dom: [0, 1.5], tone: 'q', dash: true, read: false, o: part(s, 2, 2.3) },
        { k: 'curve', f: (x) => (x < 0.5 ? f(x) : f(x) * flip), dom: [0, 1.5], tone: 'a', p: part(s, 0, 0.9), bold: s > 2.8 },
        ...g.points.map((d) => ({ k: 'dot', x: d.coords[0], y: d.coords[1], o: part(s, 0.8, 1), label: `$${{ 0: '0', 0.5: '\\frac12', 1.5: '\\frac32' }[d.coords[0]] ?? d.coords[0]}$`, below: true })),
      ];
    },
  },
  VIS17: {
    tones: ['a', 'c', 'b'],
    areas: ['b'],
    draw(g, s) {
      const [full, odd, even] = g.curves;
      const k = part(s, 1.05, 1.8);
      const away = part(s, 2, 2.5);
      return [
        { k: 'area', f: odd.f, dom: [-2, 0], tone: 'neg', o: k * (1 - away) },
        { k: 'area', f: odd.f, dom: [0, 2], tone: 'c', o: k * (1 - away) },
        { k: 'area', f: even.f, dom: [0, 2], tone: 'b', p: part(s, 2.3, 2.9) },
        { k: 'v', x: 0, tone: 'q', p: part(s, 0.7, 1) },
        { k: 'curve', f: full.f, dom: full.dom, tone: 'a', dash: k > 0.1, read: false, p: part(s, 0, 0.9), o: 1 - 0.75 * k },
        { k: 'curve', f: (x) => lerp(full.f(x), odd.f(x), k), dom: odd.dom, tone: 'c', o: k > 0 ? 1 - away * 0.8 : 0 },
        { k: 'curve', f: (x) => lerp(full.f(x), even.f(x), k), dom: even.dom, tone: 'b', bold: true, o: k > 0 ? 1 : 0 },
      ];
    },
  },
};

export const fallback = { draw: generic };
export { nearPi };
