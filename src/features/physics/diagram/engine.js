/**
 * Vesper Physics Diagram Engine
 * ------------------------------------------------------------------
 * Turns a declarative, physics-level JSON "scene spec" into an exact
 * display list (lines, paths, circles, arrowheads, text). The author —
 * human or AI — never writes pixel coordinates. They describe physics:
 *
 *   charges, points, vectors "field at P due to +q", "sum of E1 and E2",
 *   angles between two directions, dimensions, Gaussian surfaces …
 *
 * and the engine computes geometry, directions, proportional arrow
 * lengths, numerically traced field lines and collision-free labels.
 *
 * Pure ES module: no React, no Vite APIs. Used by the React renderer
 * (PhysicsDiagram.jsx) and by the Node validator / exporter
 * (scripts/physics-diagrams.mjs).
 *
 * Conventions
 *   - World units, y axis points UP. Angles in DEGREES, counter-clockwise from +x.
 *   - Number fields accept numbers or expression strings using spec.params,
 *     e.g. "-a", "2*a", "r*cos(30)". sin/cos/tan take degrees.
 * ------------------------------------------------------------------
 */

/* =========================== Expressions =========================== */

const FUNCS = {
  sqrt: Math.sqrt,
  exp: Math.exp,
  abs: Math.abs,
  sin: (d) => Math.sin((d * Math.PI) / 180),
  cos: (d) => Math.cos((d * Math.PI) / 180),
  tan: (d) => Math.tan((d * Math.PI) / 180),
  asin: (v) => (Math.asin(v) * 180) / Math.PI,
  acos: (v) => (Math.acos(v) * 180) / Math.PI,
  atan: (v) => (Math.atan(v) * 180) / Math.PI,
  atan2: (y, x) => (Math.atan2(y, x) * 180) / Math.PI,
  min: Math.min,
  max: Math.max,
};

function evalExpr(input, params = {}) {
  if (typeof input === 'number') return input;
  if (typeof input !== 'string') throw new Error(`Expected number or expression, got ${JSON.stringify(input)}`);
  const src = input.trim();
  let i = 0;
  const peek = () => {
    while (src[i] === ' ') i++;
    return src[i];
  };
  const fail = (msg) => {
    throw new Error(`Bad expression "${input}": ${msg}`);
  };

  function parseExpr() {
    let v = parseTerm();
    for (;;) {
      const c = peek();
      if (c === '+') { i++; v += parseTerm(); }
      else if (c === '-') { i++; v -= parseTerm(); }
      else return v;
    }
  }
  function parseTerm() {
    let v = parsePow();
    for (;;) {
      const c = peek();
      if (c === '*') { i++; v *= parsePow(); }
      else if (c === '/') { i++; v /= parsePow(); }
      else return v;
    }
  }
  function parsePow() {
    const base = parseUnary();
    if (peek() === '^') { i++; return base ** parsePow(); }
    return base;
  }
  function parseUnary() {
    const c = peek();
    if (c === '-') { i++; return -parseUnary(); }
    if (c === '+') { i++; return parseUnary(); }
    return parsePrimary();
  }
  function parsePrimary() {
    const c = peek();
    if (c === '(') {
      i++;
      const v = parseExpr();
      if (peek() !== ')') fail('missing )');
      i++;
      return v;
    }
    if (/[0-9.]/.test(c)) {
      const m = /^[0-9]*\.?[0-9]+(e[-+]?[0-9]+)?/i.exec(src.slice(i));
      if (!m) fail('bad number');
      i += m[0].length;
      return parseFloat(m[0]);
    }
    if (/[A-Za-z_]/.test(c)) {
      const m = /^[A-Za-z_][A-Za-z0-9_]*/.exec(src.slice(i));
      i += m[0].length;
      const name = m[0];
      if (peek() === '(') {
        const fn = FUNCS[name];
        if (!fn) fail(`unknown function ${name}`);
        i++;
        const args = [parseExpr()];
        while (peek() === ',') { i++; args.push(parseExpr()); }
        if (peek() !== ')') fail('missing ) after arguments');
        i++;
        return fn(...args);
      }
      if (name === 'pi') return Math.PI;
      if (Object.prototype.hasOwnProperty.call(params, name)) return evalExpr(params[name], params);
      fail(`unknown name "${name}" (add it to params)`);
    }
    fail(`unexpected "${c ?? 'end'}"`);
    return NaN;
  }
  const v = parseExpr();
  if (i < src.length && peek() !== undefined) fail(`unexpected "${src[i]}"`);
  if (!Number.isFinite(v)) fail('result is not finite');
  return v;
}

/* =========================== Vector math =========================== */

const V = {
  add: (a, b) => [a[0] + b[0], a[1] + b[1]],
  sub: (a, b) => [a[0] - b[0], a[1] - b[1]],
  mul: (a, k) => [a[0] * k, a[1] * k],
  len: (a) => Math.hypot(a[0], a[1]),
  norm: (a) => {
    const l = Math.hypot(a[0], a[1]);
    return l < 1e-12 ? [0, 0] : [a[0] / l, a[1] / l];
  },
  dot: (a, b) => a[0] * b[0] + a[1] * b[1],
  perp: (a) => [-a[1], a[0]],
  fromDeg: (d) => [Math.cos((d * Math.PI) / 180), Math.sin((d * Math.PI) / 180)],
  deg: (a) => (Math.atan2(a[1], a[0]) * 180) / Math.PI,
  lerp: (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t],
};
export { V as vec };

/** Electric field (k = 1) of point charges at world point p. */
function fieldAt(p, charges) {
  let ex = 0;
  let ey = 0;
  for (const c of charges) {
    const dx = p[0] - c.pos[0];
    const dy = p[1] - c.pos[1];
    const r2 = dx * dx + dy * dy;
    if (r2 < 1e-12) continue;
    const inv = c.q / (r2 * Math.sqrt(r2));
    ex += dx * inv;
    ey += dy * inv;
  }
  return [ex, ey];
}

/* =========================== Label text =========================== */

const GREEK = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ', epsilon: 'ε', varepsilon: 'ε',
  theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ',
  Phi: 'Φ', omega: 'ω', Omega: 'Ω', times: '×', cdot: '·', pm: '±', infty: '∞',
  parallel: '∥', perp: '⊥', circ: '°', deg: '°', approx: '≈', to: '→', hat: '',
};

/**
 * Parses a tiny TeX-like label: "\\vec{E}_{+q}", "2a\\sin\\theta", "q/\\epsilon_0".
 * Returns runs: [{ text, sub, sup, vec, hat }].
 */
function parseLabel(raw) {
  const s = String(raw ?? '');
  const runs = [];
  let i = 0;
  const readGroup = () => {
    if (s[i] === '{') {
      let depth = 1;
      let j = i + 1;
      while (j < s.length && depth) {
        if (s[j] === '{') depth++;
        else if (s[j] === '}') depth--;
        j++;
      }
      const inner = s.slice(i + 1, j - 1);
      i = j;
      return inner;
    }
    if (s[i] === '\\') {
      const m = /^\\([A-Za-z]+)/.exec(s.slice(i));
      if (m) {
        i += m[0].length;
        return `\\${m[1]}`;
      }
    }
    const ch = s[i];
    i++;
    return ch ?? '';
  };
  const greekify = (t) => t.replace(/\\([A-Za-z]+)\s?/g, (_, n) => (n in GREEK ? GREEK[n] : ['sin', 'cos', 'tan', 'log', 'ln'].includes(n) ? ` ${n} ` : n)).replace(/\s{2,}/g, ' ');
  const push = (text, flags = {}) => {
    if (!text) return;
    runs.push({ text: greekify(text), ...flags });
  };
  while (i < s.length) {
    const ch = s[i];
    if (ch === '_' || ch === '^') {
      i++;
      const g = readGroup();
      push(g, ch === '_' ? { sub: true } : { sup: true });
      continue;
    }
    if (ch === '\\') {
      const m = /^\\([A-Za-z]+)/.exec(s.slice(i));
      if (m && (m[1] === 'vec' || m[1] === 'hat')) {
        i += m[0].length;
        push(readGroup(), { [m[1]]: true });
        continue;
      }
      if (m) {
        i += m[0].length;
        if (s[i] === ' ') i++;
        push(`\\${m[1]}`);
        continue;
      }
    }
    // plain run until a special char
    let j = i;
    while (j < s.length && !'_^\\'.includes(s[j])) j++;
    push(s.slice(i, j));
    i = j;
  }
  return runs;
}

const CHAR_W = 0.58; // conservative advance per font-size unit, used for collision boxes
const ADVANCE_W = 0.5; // typical advance, used to pin over-arrow runs

function measureRuns(runs, size) {
  let w = 0;
  for (const r of runs) w += r.text.length * size * CHAR_W * (r.sub || r.sup ? 0.72 : 1);
  return w;
}

/* =========================== Compiler =========================== */

const DEFAULTS = {
  size: [640, 360],
  padding: 26,
  labelSize: 15,
  chargeRadius: 13,
  pointRadius: 3.2,
  arrowSize: 9,
};

const STYLE = {
  ink: { stroke: 'ink', width: 1.7 },
  guide: { stroke: 'guide', width: 1.2, dash: '5 4' },
  faint: { stroke: 'guide', width: 1, dash: '2 4', opacity: 0.75 },
  field: { stroke: 'field', width: 1.9 },
  field_line: { stroke: 'field', width: 1.5 },
  force: { stroke: 'force', width: 2.2 },
  net: { stroke: 'field', width: 3.4 },
  dipole: { stroke: 'ink', width: 2.6 },
  normal: { stroke: 'ink', width: 1.6 },
  velocity: { stroke: 'muted', width: 1.8 },
  gauss: { stroke: 'gauss', width: 1.6, dash: '7 5' },
  metal: { stroke: 'guide', width: 1.6, fill: 'metal' },
  dim: { stroke: 'muted', width: 1.1 },
  component: { stroke: 'field', width: 1.4, dash: '4 3' },
  wire: { stroke: 'guide', width: 1.6 },
};

function styleOf(name, fallback = 'ink') {
  return STYLE[name] || STYLE[fallback];
}

/**
 * compile(spec) -> { width, height, items, labels, steps, warnings, objects }
 *   items:  geometry primitives (each with .step)
 *   labels: placed label boxes (each with .step)
 */
export function compile(spec) {
  const warnings = [];
  const params = spec.params || {};
  const num = (v, what) => {
    try {
      return evalExpr(v, params);
    } catch (e) {
      warnings.push(`${what}: ${e.message}`);
      return 0;
    }
  };

  const [W, H] = spec.size || DEFAULTS.size;
  const pad = spec.padding ?? DEFAULTS.padding;
  const world = spec.world || { x: [-5, 5], y: [-3, 3] };
  const wx = world.x.map((v) => num(v, 'world.x'));
  const wy = world.y.map((v) => num(v, 'world.y'));
  const sx = (W - 2 * pad) / (wx[1] - wx[0]);
  const sy = (H - 2 * pad) / (wy[1] - wy[0]);
  const S = Math.min(sx, sy); // uniform scale -> angles are exact on screen
  const ox = pad + (W - 2 * pad - (wx[1] - wx[0]) * S) / 2;
  const oy = pad + (H - 2 * pad - (wy[1] - wy[0]) * S) / 2;
  const X = (x) => ox + (x - wx[0]) * S;
  const Y = (y) => oy + (wy[1] - y) * S;
  const P = (p) => [X(p[0]), Y(p[1])];
  const labelSize = spec.label_size ?? DEFAULTS.labelSize;

  const objs = {}; // id -> resolved object
  const charges = []; // all charges in order
  const items = [];
  const labelReqs = [];
  const obstacles = []; // screen-space boxes {x0,y0,x1,y1,w}

  /* ---------- reference resolution ---------- */
  function pt(ref, ctx = 'point') {
    if (ref == null) {
      warnings.push(`${ctx}: missing point`);
      return [0, 0];
    }
    if (typeof ref === 'string') {
      const [id, part] = ref.split('.');
      const o = objs[id];
      if (!o) {
        warnings.push(`${ctx}: unknown reference "${ref}" (define it earlier in elements)`);
        return [0, 0];
      }
      if (o.kind === 'vector') return part === 'tail' ? o.tail : o.tip;
      return o.pos;
    }
    if (Array.isArray(ref)) return [num(ref[0], `${ctx}.x`), num(ref[1], `${ctx}.y`)];
    if (ref.polar) {
      const base = ref.from ? pt(ref.from, ctx) : [0, 0];
      const r = num(ref.polar[0], `${ctx}.polar.r`);
      const d = num(ref.polar[1], `${ctx}.polar.deg`);
      return V.add(base, V.mul(V.fromDeg(d), r));
    }
    if (ref.mid) return V.lerp(pt(ref.mid[0], ctx), pt(ref.mid[1], ctx), 0.5);
    if (ref.lerp) return V.lerp(pt(ref.lerp[0], ctx), pt(ref.lerp[1], ctx), num(ref.lerp[2], `${ctx}.lerp.t`));
    if (ref.offset) {
      const b = pt(ref.offset[0], ctx);
      return [b[0] + num(ref.offset[1], ctx), b[1] + num(ref.offset[2], ctx)];
    }
    if (ref.foot) {
      // perpendicular foot from point onto line A-B
      const p = pt(ref.foot[0], ctx);
      const a = pt(ref.foot[1], ctx);
      const b = pt(ref.foot[2], ctx);
      const ab = V.sub(b, a);
      const t = V.dot(V.sub(p, a), ab) / Math.max(1e-12, V.dot(ab, ab));
      return V.add(a, V.mul(ab, t));
    }
    warnings.push(`${ctx}: cannot read point ${JSON.stringify(ref)}`);
    return [0, 0];
  }

  function chargeList(sel, ctx) {
    if (sel == null || sel === 'all') return charges.slice();
    const ids = Array.isArray(sel) ? sel : [sel];
    return ids
      .map((id) => {
        const o = objs[id];
        if (!o || o.kind !== 'charge') warnings.push(`${ctx}: "${id}" is not a charge`);
        return o && o.kind === 'charge' ? o : null;
      })
      .filter(Boolean);
  }

  /** Direction spec -> { dir: unit world vector, mag } */
  function direction(spec2, from, ctx) {
    if (spec2 == null) {
      warnings.push(`${ctx}: missing dir`);
      return { dir: [1, 0], mag: 1 };
    }
    if (typeof spec2 === 'number' || typeof spec2 === 'string') {
      return { dir: V.fromDeg(num(spec2, `${ctx}.dir`)), mag: 1 };
    }
    if (spec2.toward) return { dir: V.norm(V.sub(pt(spec2.toward, ctx), from)), mag: 1 };
    if (spec2.away) return { dir: V.norm(V.sub(from, pt(spec2.away, ctx))), mag: 1 };
    if (spec2.along) return { dir: V.norm(V.sub(pt(spec2.along[1], ctx), pt(spec2.along[0], ctx))), mag: 1 };
    if (spec2.field !== undefined) {
      const e = fieldAt(from, chargeList(spec2.field, ctx));
      if (V.len(e) < 1e-9) warnings.push(`${ctx}: field is zero here (null point) — arrow has no direction`);
      return { dir: V.norm(e), mag: V.len(e) };
    }
    if (spec2.sum) {
      let s = [0, 0];
      for (const id of spec2.sum) {
        const o = objs[id];
        if (!o || o.kind !== 'vector') {
          warnings.push(`${ctx}: sum needs vector ids, "${id}" is not one`);
          continue;
        }
        s = V.add(s, V.mul(o.dir, o.mag));
      }
      return { dir: V.norm(s), mag: V.len(s) };
    }
    if (spec2.force_in_field !== undefined) {
      // force on a charge sitting in a field pointing at angle `force_in_field`
      const q = spec2.on ? objs[spec2.on]?.q ?? 1 : 1;
      const eDir = V.fromDeg(num(spec2.force_in_field, `${ctx}.force_in_field`));
      return { dir: q < 0 ? V.mul(eDir, -1) : eDir, mag: Math.abs(q) };
    }
    if (spec2.coulomb_on) {
      // force on charge `coulomb_on` due to charges `by`
      const target = objs[spec2.coulomb_on];
      if (!target || target.kind !== 'charge') {
        warnings.push(`${ctx}: coulomb_on must be a charge id`);
        return { dir: [1, 0], mag: 1 };
      }
      const e = fieldAt(target.pos, chargeList(spec2.by, ctx).filter((c) => c !== target));
      const f = V.mul(e, target.q);
      return { dir: V.norm(f), mag: V.len(f) };
    }
    if (spec2.perp_to) {
      const base = direction(spec2.perp_to, from, ctx);
      return { dir: V.perp(base.dir), mag: 1 };
    }
    if (spec2.deg !== undefined) return { dir: V.fromDeg(num(spec2.deg, `${ctx}.deg`)), mag: 1 };
    if (spec2.vector) {
      const o = objs[spec2.vector];
      if (!o) warnings.push(`${ctx}: unknown vector "${spec2.vector}"`);
      return { dir: o ? o.dir : [1, 0], mag: o ? o.mag : 1 };
    }
    warnings.push(`${ctx}: cannot read dir ${JSON.stringify(spec2)}`);
    return { dir: [1, 0], mag: 1 };
  }

  /* ---------- emit helpers (screen space) ---------- */
  let curStep = 0;
  let flowing = false; // strokes that are field lines, so the figure can run dots along them
  const emit = (it) => items.push({ step: curStep, ...it, ...(flowing && (it.t === 'path' || it.t === 'line') ? { flow: true } : {}) });

  function addLineObstacle(a, b, weight = 1) {
    const L = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const n = Math.max(1, Math.ceil(L / 7));
    for (let k = 0; k <= n; k++) {
      const x = a[0] + ((b[0] - a[0]) * k) / n;
      const y = a[1] + ((b[1] - a[1]) * k) / n;
      obstacles.push({ x0: x - 2.5, y0: y - 2.5, x1: x + 2.5, y1: y + 2.5, w: weight });
    }
  }
  function addPolyObstacle(pts, weight = 1) {
    for (let k = 1; k < pts.length; k++) addLineObstacle(pts[k - 1], pts[k], weight);
  }

  function arrowHead(tip, dirScreen, role, size = DEFAULTS.arrowSize) {
    const d = V.norm(dirScreen);
    const n = V.perp(d);
    const back = V.sub(tip, V.mul(d, size));
    const a = V.add(back, V.mul(n, size * 0.42));
    const b = V.sub(back, V.mul(n, size * 0.42));
    emit({ t: 'poly', points: [tip, a, b], fill: role });
  }

  function line(a, b, style, extra = {}) {
    emit({ t: 'line', x1: a[0], y1: a[1], x2: b[0], y2: b[1], ...styleAttrs(style), ...extra });
    addLineObstacle(a, b, extra.obstacleWeight ?? 1);
  }

  function styleAttrs(st) {
    return { stroke: st.stroke, width: st.width, dash: st.dash, opacity: st.opacity, fill: st.fill };
  }

  /** screen-space arrow from a to b */
  function arrow(a, b, style, opts2 = {}) {
    const d = V.sub(b, a);
    const L = V.len(d);
    if (L < 1) return;
    const size = opts2.headSize ?? Math.min(DEFAULTS.arrowSize + (style.width > 2 ? 1.5 : 0), L * 0.45);
    const shaft = V.sub(b, V.mul(V.norm(d), size * 0.8));
    const start = opts2.doubleHead ? V.add(a, V.mul(V.norm(d), size * 0.8)) : a;
    line(start, shaft, style, opts2);
    arrowHead(b, d, style.stroke, size);
    if (opts2.doubleHead) arrowHead(a, V.mul(d, -1), style.stroke, size);
  }

  function requestLabel(text, anchor, prefDir, opts2 = {}) {
    if (text == null || text === '') return;
    labelReqs.push({
      text: String(text),
      anchor,
      pref: prefDir ? V.norm(prefDir) : null,
      gap: opts2.gap ?? 6,
      size: opts2.size ?? labelSize,
      role: opts2.role ?? 'ink',
      font: opts2.font ?? 'math',
      priority: opts2.priority ?? 5,
      step: curStep,
      fixed: opts2.fixed,
      anchorRadius: opts2.anchorRadius ?? 0,
    });
  }

  /* ---------- pass 1: resolve geometry objects in order ---------- */
  const elements = Array.isArray(spec.elements) ? spec.elements : [];
  const vectors = [];

  elements.forEach((el, idx) => {
    const ctx = `elements[${idx}]${el.id ? ` (${el.id})` : ''} ${el.type}`;
    const step = el.step ?? 0;
    switch (el.type) {
      case 'charge': {
        const o = {
          kind: 'charge',
          id: el.id,
          pos: pt(el.at, ctx),
          q: num(el.q ?? 1, `${ctx}.q`),
          r: el.radius ?? DEFAULTS.chargeRadius,
          step,
          el,
        };
        if (el.id) objs[el.id] = o;
        charges.push(o);
        break;
      }
      case 'point': {
        const o = { kind: 'point', id: el.id, pos: pt(el.at, ctx), step, el };
        if (el.id) objs[el.id] = o;
        break;
      }
      case 'vector': {
        const tail = pt(el.from ?? el.at, ctx);
        let dir;
        let mag;
        let fixedTip = null;
        if (el.to !== undefined) {
          fixedTip = pt(el.to, ctx);
          const d = V.sub(fixedTip, tail);
          dir = V.norm(d);
          mag = V.len(d);
        } else {
          ({ dir, mag } = direction(el.dir, tail, ctx));
          if (el.magnitude !== undefined) mag = num(el.magnitude, `${ctx}.magnitude`);
        }
        const o = { kind: 'vector', id: el.id, tail, dir, mag, step, el, fixedTip, tip: fixedTip };
        if (el.id) objs[el.id] = o;
        vectors.push(o);
        break;
      }
      default:
        break;
    }
  });

  // Vector lengths: fixed `length`, explicit `to`, or proportional within a scale group.
  const groups = {};
  for (const v of vectors) {
    if (v.fixedTip) continue;
    const g = v.el.scale_group;
    if (g) (groups[g] ||= []).push(v);
  }
  for (const [g, list] of Object.entries(groups)) {
    const cfg = (spec.scale_groups && spec.scale_groups[g]) || {};
    const maxLen = num(cfg.max_length ?? 1.8, `scale_groups.${g}.max_length`);
    const minLen = num(cfg.min_length ?? 0, `scale_groups.${g}.min_length`);
    const maxMag = Math.max(...list.map((v) => v.mag), 1e-12);
    for (const v of list) v.len = Math.max(minLen, (maxLen * v.mag) / maxMag);
  }
  for (const v of vectors) {
    if (v.fixedTip) continue;
    if (v.len === undefined) v.len = num(v.el.length ?? 1.5, `${v.el.id || 'vector'}.length`);
    v.tip = V.add(v.tail, V.mul(v.dir, v.len));
  }

  /* ---------- pass 2: draw ---------- */
  const bounds = { x0: 0, y0: 0, x1: W, y1: H };

  elements.forEach((el, idx) => {
    const ctx = `elements[${idx}]${el.id ? ` (${el.id})` : ''} ${el.type}`;
    curStep = el.step ?? 0;
    flowing = ['field_lines', 'uniform_field', 'radial_field'].includes(el.type);
    const st = styleOf(el.style, defaultStyleFor(el.type));
    try {
      drawElement(el, ctx, st);
    } catch (e) {
      warnings.push(`${ctx}: ${e.message}`);
    }
  });

  function defaultStyleFor(type) {
    return (
      {
        vector: 'field',
        segment: 'ink',
        dimension: 'dim',
        circle: 'ink',
        sphere: 'gauss',
        cylinder: 'gauss',
        box: 'ink',
        polygon: 'ink',
        field_lines: 'field_line',
        uniform_field: 'field',
        radial_field: 'field',
        arc_arrow: 'force',
        curve: 'ink',
        ellipse: 'ink',
        trajectory: 'force',
        plate: 'metal',
        axes: 'dim',
      }[type] || 'ink'
    );
  }

  function drawElement(el, ctx, st) {
    switch (el.type) {
      case 'charge': {
        const o = charges.find((c) => c.el === el);
        if (el.hidden) break; // e.g. image charges: used for physics, never drawn
        const c = P(o.pos);
        const role = o.q >= 0 ? 'pos' : 'neg';
        emit({ t: 'circle', cx: c[0], cy: c[1], r: o.r, fill: role, stroke: 'bg', width: 1.5 });
        // sign glyph drawn as lines -> always centred, font independent
        const g = o.r * 0.5;
        emit({ t: 'line', x1: c[0] - g, y1: c[1], x2: c[0] + g, y2: c[1], stroke: 'bg', width: 2.2 });
        if (o.q >= 0) emit({ t: 'line', x1: c[0], y1: c[1] - g, x2: c[0], y2: c[1] + g, stroke: 'bg', width: 2.2 });
        obstacles.push({ x0: c[0] - o.r - 2, y0: c[1] - o.r - 2, x1: c[0] + o.r + 2, y1: c[1] + o.r + 2, w: 4 });
        if (el.label !== false) {
          const text = el.label ?? (o.q >= 0 ? '+q' : '-q');
          requestLabel(text, c, el.label_dir != null ? screenDir(el.label_dir) : [0, -1], {
            anchorRadius: o.r,
            gap: 5,
            priority: 1,
            role: el.label_role ?? 'ink',
          });
        }
        break;
      }
      case 'point': {
        const o = objs[el.id] || { pos: pt(el.at, ctx) };
        const c = P(o.pos);
        if (el.dot !== false) {
          emit({ t: 'circle', cx: c[0], cy: c[1], r: DEFAULTS.pointRadius, fill: 'ink' });
          obstacles.push({ x0: c[0] - 4, y0: c[1] - 4, x1: c[0] + 4, y1: c[1] + 4, w: 3 });
        }
        if (el.label) {
          requestLabel(el.label, c, el.label_dir != null ? screenDir(el.label_dir) : null, {
            anchorRadius: 3,
            priority: 2,
          });
        }
        break;
      }
      case 'vector': {
        const v = vectors.find((x) => x.el === el);
        const a = P(v.tail);
        const b = P(v.tip);
        let a2 = a;
        // start outside a charge circle if the vector starts on a charge
        const onCharge = charges.find((c) => V.len(V.sub(c.pos, v.tail)) < 1e-9);
        if (onCharge && el.from_edge !== false) a2 = V.add(a, V.mul(V.norm(V.sub(b, a)), onCharge.r + 1));
        if (el.components) drawComponents(v, el);
        arrow(a2, b, st, { obstacleWeight: 2 });
        if (el.label) {
          const sd = V.norm(V.sub(b, a));
          const side = el.label_side === 'right' ? V.mul(V.perp(sd), -1) : V.perp(sd);
          const anchor = el.label_at === 'mid' ? V.lerp(a2, b, 0.5) : V.lerp(a2, b, 0.86);
          requestLabel(el.label, anchor, el.label_dir != null ? screenDir(el.label_dir) : el.label_side ? side : null, {
            role: el.label_role ?? st.stroke,
            priority: 3,
            gap: 5,
          });
        }
        break;
      }
      case 'segment': {
        const a = pt(el.from, ctx);
        const b = pt(el.to, ctx);
        let pa = P(a);
        let pb = P(b);
        const trim = (p, q, id) => {
          const c = typeof id === 'string' ? objs[id] : null;
          if (c && c.kind === 'charge') return V.add(p, V.mul(V.norm(V.sub(q, p)), c.r + 1));
          return p;
        };
        pa = trim(pa, pb, el.from);
        pb = trim(pb, pa, el.to);
        if (el.extend) {
          const d = V.norm(V.sub(pb, pa));
          pb = V.add(pb, V.mul(d, el.extend * S));
        }
        line(pa, pb, st, { obstacleWeight: 0.6 });
        if (el.label) requestLabel(el.label, V.lerp(pa, pb, 0.5), V.perp(V.sub(pb, pa)), { priority: 6, role: el.label_role ?? 'muted', font: el.font ?? 'math' });
        break;
      }
      case 'polyline':
      case 'polygon': {
        const pts = (el.points || []).map((p) => P(pt(p, ctx)));
        if (el.type === 'polygon') pts.push(pts[0]);
        emit({ t: 'path', d: pathD(pts, el.type === 'polygon'), ...styleAttrs(st), fill: el.fill ?? (el.type === 'polygon' ? st.fill : undefined), fillOpacity: el.fill_opacity });
        addPolyObstacle(pts, 0.6);
        if (el.label) requestLabel(el.label, centroid(pts), null, { priority: 6, role: el.label_role ?? 'ink' });
        break;
      }
      case 'dimension': {
        const a = pt(el.from, ctx);
        const b = pt(el.to, ctx);
        const d = V.norm(V.sub(b, a));
        const off = V.mul(V.perp(d), num(el.offset ?? -0.5, `${ctx}.offset`));
        const a1 = P(V.add(a, off));
        const b1 = P(V.add(b, off));
        // extension lines
        line(P(a), V.add(a1, V.mul(V.norm(V.sub(a1, P(a))), 4)), styleOf('faint'), { obstacleWeight: 0.3 });
        line(P(b), V.add(b1, V.mul(V.norm(V.sub(b1, P(b))), 4)), styleOf('faint'), { obstacleWeight: 0.3 });
        arrow(a1, b1, st, { doubleHead: true, headSize: 7 });
        if (el.label) requestLabel(el.label, V.lerp(a1, b1, 0.5), V.sub(a1, P(a)), { priority: 4, role: 'ink', gap: 4 });
        break;
      }
      case 'angle': {
        const vtx = pt(el.vertex, ctx);
        const d1 = angleDir(el.from, vtx, ctx);
        const d2 = angleDir(el.to, vtx, ctx);
        const c = P(vtx);
        const r = el.radius ?? 30;
        const s1 = [d1[0], -d1[1]];
        const s2 = [d2[0], -d2[1]];
        const a1 = Math.atan2(s1[1], s1[0]);
        let delta = Math.atan2(s2[1], s2[0]) - a1;
        while (delta > Math.PI) delta -= 2 * Math.PI;
        while (delta < -Math.PI) delta += 2 * Math.PI;
        const pts = [];
        const n = 24;
        for (let k = 0; k <= n; k++) {
          const t = a1 + (delta * k) / n;
          pts.push([c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]);
        }
        emit({ t: 'path', d: pathD(pts), ...styleAttrs(styleOf(el.style ?? 'ink')), width: 1.3 });
        addPolyObstacle(pts, 0.5);
        if (el.label) {
          const mid = a1 + delta / 2;
          const dirm = [Math.cos(mid), Math.sin(mid)];
          requestLabel(el.label, V.add(c, V.mul(dirm, r)), dirm, { priority: 2, gap: 3, role: el.label_role ?? 'ink' });
        }
        break;
      }
      case 'right_angle': {
        const vtx = pt(el.vertex, ctx);
        const d1 = angleDir(el.from, vtx, ctx);
        const d2 = angleDir(el.to, vtx, ctx);
        const k = (el.size ?? 10) / S;
        const p1 = P(V.add(vtx, V.mul(d1, k)));
        const p3 = P(V.add(vtx, V.mul(d2, k)));
        const p2 = P(V.add(V.add(vtx, V.mul(d1, k)), V.mul(d2, k)));
        emit({ t: 'path', d: pathD([p1, p2, p3]), stroke: 'ink', width: 1.2 });
        break;
      }
      case 'circle': {
        const c = P(pt(el.center, ctx));
        const r = num(el.r, `${ctx}.r`) * S;
        emit({ t: 'circle', cx: c[0], cy: c[1], r, ...styleAttrs(st), fill: el.fill ?? st.fill, fillOpacity: el.fill_opacity });
        circleObstacle(c, r);
        if (el.label) {
          const ld = el.label_dir != null ? screenDir(el.label_dir) : [0.7, -0.7];
          requestLabel(el.label, V.add(c, V.mul(V.norm(ld), r)), ld, { priority: 4, role: el.label_role ?? st.stroke });
        }
        break;
      }
      case 'sphere': {
        // circle + equator ellipse (back half dashed lighter) -> reads as a 3D sphere
        const c = P(pt(el.center, ctx));
        const r = num(el.r, `${ctx}.r`) * S;
        const ry = r * (el.tilt ?? 0.28);
        emit({ t: 'circle', cx: c[0], cy: c[1], r, ...styleAttrs(st), fill: el.fill, fillOpacity: el.fill_opacity ?? 0.08 });
        emit({ t: 'path', d: ellipseArc(c, r, ry, Math.PI, 2 * Math.PI), ...styleAttrs(st), width: st.width * 0.8, dash: '3 4', opacity: 0.6 });
        emit({ t: 'path', d: ellipseArc(c, r, ry, 0, Math.PI), ...styleAttrs(st), width: st.width * 0.9 });
        circleObstacle(c, r);
        if (el.label) {
          const ld = el.label_dir != null ? screenDir(el.label_dir) : [0.7, -0.7];
          requestLabel(el.label, V.add(c, V.mul(V.norm(ld), r)), ld, { priority: 4, role: el.label_role ?? st.stroke });
        }
        break;
      }
      case 'cylinder': {
        drawCylinder(el, ctx, st);
        break;
      }
      case 'box': {
        drawBox(el, ctx, st);
        break;
      }
      case 'plate': {
        const a = pt(el.from, ctx);
        const b = pt(el.to, ctx);
        const pa = P(a);
        const pb = P(b);
        const thick = el.thickness ?? 6;
        const d = V.norm(V.sub(pb, pa));
        const n = V.perp(d);
        const corners = [
          V.add(pa, V.mul(n, thick / 2)),
          V.add(pb, V.mul(n, thick / 2)),
          V.sub(pb, V.mul(n, thick / 2)),
          V.sub(pa, V.mul(n, thick / 2)),
        ];
        emit({ t: 'path', d: pathD([...corners, corners[0]], true), stroke: st.stroke, width: 1.2, fill: el.fill ?? (el.sign === '-' ? 'neg' : el.sign === '+' ? 'pos' : 'metal'), fillOpacity: el.sign ? 0.85 : 1 });
        addPolyObstacle([...corners, corners[0]], 2);
        if (el.sign && el.signs !== 0) {
          const count = el.signs ?? Math.max(3, Math.round(V.len(V.sub(pb, pa)) / 34));
          const side = el.sign_side === 'right' ? -1 : 1;
          for (let k = 0; k < count; k++) {
            const t = (k + 0.5) / count;
            const c = V.add(V.lerp(pa, pb, t), V.mul(n, side * (thick / 2 + 9)));
            drawSign(c, el.sign, 4.5);
          }
        }
        if (el.label) requestLabel(el.label, el.label_end === 'start' ? pa : pb, el.label_dir != null ? screenDir(el.label_dir) : d, { priority: 2, font: el.font ?? 'math', role: el.label_role ?? 'ink' });
        break;
      }
      case 'signs': {
        // a row of + or − glyphs along a path (sheet, wire, shell)
        const a = P(pt(el.from, ctx));
        const b = P(pt(el.to, ctx));
        const count = el.count ?? 6;
        for (let k = 0; k < count; k++) drawSign(V.lerp(a, b, (k + 0.5) / count), el.sign ?? '+', el.size ?? 4.5);
        break;
      }
      case 'ring_signs': {
        const c = P(pt(el.center, ctx));
        const r = num(el.r, `${ctx}.r`) * S;
        const count = el.count ?? 12;
        if (el.from_deg !== undefined) {
          // an arc of signs, world degrees from_deg -> to_deg (e.g. induced charge on one side)
          const a0 = num(el.from_deg, ctx);
          const a1 = num(el.to_deg ?? a0 + 180, ctx);
          for (let k = 0; k < count; k++) {
            const a = ((a0 + ((a1 - a0) * (k + 0.5)) / count) * Math.PI) / 180;
            drawSign([c[0] + r * Math.cos(a), c[1] - r * Math.sin(a)], el.sign ?? '+', el.size ?? 4);
          }
          break;
        }
        for (let k = 0; k < count; k++) {
          const t = (2 * Math.PI * k) / count + ((el.phase ?? 0) * Math.PI) / 180;
          drawSign([c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)], el.sign ?? '+', el.size ?? 4);
        }
        break;
      }
      case 'arc_arrow': {
        const c = P(pt(el.center, ctx));
        const r = num(el.r ?? 1, `${ctx}.r`) * S;
        const a0 = (-num(el.from_deg ?? 0, ctx) * Math.PI) / 180;
        const a1 = (-num(el.to_deg ?? 90, ctx) * Math.PI) / 180;
        const pts = [];
        const n = 32;
        for (let k = 0; k <= n; k++) {
          const t = a0 + ((a1 - a0) * k) / n;
          pts.push([c[0] + r * Math.cos(t), c[1] + r * Math.sin(t)]);
        }
        const head = pts[pts.length - 1];
        const tangent = V.sub(head, pts[pts.length - 3]);
        emit({ t: 'path', d: pathD(pts.slice(0, -2)), ...styleAttrs(st) });
        addPolyObstacle(pts, 1);
        arrowHead(head, tangent, st.stroke, 9);
        if (el.label) {
          const m = pts[Math.floor(n / 2)];
          requestLabel(el.label, m, V.sub(m, c), { priority: 3, role: el.label_role ?? st.stroke });
        }
        break;
      }
      case 'uniform_field': {
        const [x0, y0, x1, y1] = (el.region || [wx[0], wy[0], wx[1], wy[1]]).map((v) => num(v, `${ctx}.region`));
        const ang = num(el.dir ?? 0, `${ctx}.dir`);
        const d = V.fromDeg(ang);
        const n = V.perp(d);
        const count = el.count ?? 5;
        const center = [(x0 + x1) / 2, (y0 + y1) / 2];
        // extent along n and d inside the region
        const halfW = (Math.abs(n[0]) * (x1 - x0) + Math.abs(n[1]) * (y1 - y0)) / 2;
        const halfL = (Math.abs(d[0]) * (x1 - x0) + Math.abs(d[1]) * (y1 - y0)) / 2;
        for (let k = 0; k < count; k++) {
          const off = count === 1 ? 0 : -halfW + (2 * halfW * (k + 0.5)) / count;
          const base = V.add(center, V.mul(n, off));
          const a = P(V.sub(base, V.mul(d, halfL)));
          const b = P(V.add(base, V.mul(d, halfL)));
          if (el.arrow_mid) {
            line(a, b, st, { obstacleWeight: 0.4 });
            const m = V.lerp(a, b, 0.55);
            arrowHead(m, V.sub(b, a), st.stroke, 8);
          } else {
            arrow(a, b, st, { obstacleWeight: 0.4 });
          }
        }
        if (el.label) {
          const tip = P(V.add(V.add(center, V.mul(n, count === 1 ? 0 : halfW * (1 - 1 / count))), V.mul(d, halfL)));
          requestLabel(el.label, tip, [d[0], -d[1]], { priority: 2, role: el.label_role ?? st.stroke });
        }
        break;
      }
      case 'radial_field': {
        const c = pt(el.center, ctx);
        const r0 = num(el.r0 ?? 0.5, `${ctx}.r0`);
        const r1 = num(el.r1 ?? 1.5, `${ctx}.r1`);
        const count = el.count ?? 8;
        const phase = num(el.phase ?? 0, `${ctx}.phase`);
        const inward = el.inward === true;
        for (let k = 0; k < count; k++) {
          const dd = V.fromDeg(phase + (360 * k) / count);
          const a = P(V.add(c, V.mul(dd, inward ? r1 : r0)));
          const b = P(V.add(c, V.mul(dd, inward ? r0 : r1)));
          arrow(a, b, st, { obstacleWeight: 0.6 });
        }
        if (el.label) requestLabel(el.label, P(V.add(c, V.mul(V.fromDeg(phase), r1))), V.fromDeg(phase).map((v, i2) => (i2 ? -v : v)), { priority: 3, role: st.stroke });
        break;
      }
      case 'field_lines': {
        drawFieldLines(el, ctx, st);
        break;
      }
      case 'curve':
      case 'ellipse': {
        let fx;
        let fy;
        let t0;
        let t1;
        if (el.type === 'ellipse') {
          const c0 = pt(el.center, ctx);
          const rx = num(el.rx, `${ctx}.rx`);
          const ry = num(el.ry, `${ctx}.ry`);
          const rot = (num(el.rotation ?? 0, ctx) * Math.PI) / 180;
          t0 = num(el.from_deg ?? 0, ctx);
          t1 = num(el.to_deg ?? 360, ctx);
          fx = (t) => c0[0] + rx * Math.cos((t * Math.PI) / 180) * Math.cos(rot) - ry * Math.sin((t * Math.PI) / 180) * Math.sin(rot);
          fy = (t) => c0[1] + rx * Math.cos((t * Math.PI) / 180) * Math.sin(rot) + ry * Math.sin((t * Math.PI) / 180) * Math.cos(rot);
        } else {
          [t0, t1] = (el.t || [0, 1]).map((v) => num(v, `${ctx}.t`));
          fx = (t) => evalExpr(el.x, { ...params, t });
          fy = (t) => evalExpr(el.y, { ...params, t });
        }
        const n = el.samples ?? 96;
        const pts = [];
        for (let k = 0; k <= n; k++) {
          const t = t0 + ((t1 - t0) * k) / n;
          try {
            pts.push(P([fx(t), fy(t)]));
          } catch (e) {
            warnings.push(`${ctx}: ${e.message}`);
            break;
          }
        }
        const closed = el.closed ?? (el.type === 'ellipse' && el.from_deg === undefined);
        emit({ t: 'path', d: pathD(pts, closed), ...styleAttrs(st), fill: el.fill ?? st.fill, fillOpacity: el.fill_opacity });
        addPolyObstacle(pts, 0.6);
        if (el.arrow && pts.length > 2) arrowHead(pts[pts.length - 1], V.sub(pts[pts.length - 1], pts[pts.length - 3]), st.stroke, 8);
        if (el.label) {
          const at = pts[Math.round((pts.length - 1) * (el.label_t ?? 0.5))];
          requestLabel(el.label, at, el.label_dir != null ? screenDir(el.label_dir) : null, { priority: 4, role: el.label_role ?? st.stroke });
        }
        break;
      }
      case 'trajectory': {
        // exact constant-acceleration path: r(t) = r0 + v t + a t²/2 (parabola in a uniform field)
        const r0 = pt(el.from, ctx);
        const v = (el.v || [1, 0]).map((x) => num(x, `${ctx}.v`));
        const a = (el.a || [0, 0]).map((x) => num(x, `${ctx}.a`));
        const tMax = num(el.t_max ?? 1, `${ctx}.t_max`);
        const xStop = el.until_x !== undefined ? num(el.until_x, ctx) : null;
        const n = el.samples ?? 80;
        const wpts = [];
        for (let k = 0; k <= n; k++) {
          const t = (tMax * k) / n;
          const p = [r0[0] + v[0] * t + 0.5 * a[0] * t * t, r0[1] + v[1] * t + 0.5 * a[1] * t * t];
          wpts.push(p);
          if (xStop !== null && p[0] >= xStop) break;
        }
        const sp = wpts.map(P);
        emit({ t: 'path', d: pathD(sp), ...styleAttrs(st) });
        addPolyObstacle(sp, 0.8);
        if (el.arrow !== false && sp.length > 2) arrowHead(sp[sp.length - 1], V.sub(sp[sp.length - 1], sp[sp.length - 3]), st.stroke, 8);
        if (el.id) objs[el.id] = { kind: 'point', pos: wpts[wpts.length - 1] };
        if (el.label) requestLabel(el.label, sp[sp.length - 1], el.label_dir != null ? screenDir(el.label_dir) : [1, 0], { priority: 3, role: el.label_role ?? st.stroke });
        break;
      }
      case 'components': {
        const v = objs[el.vector];
        if (!v || v.kind !== 'vector') {
          warnings.push(`${ctx}: "vector" must name a vector defined earlier`);
          break;
        }
        drawComponents(v, { components_axis: el.axis ?? 0, component_labels: el.labels });
        break;
      }
      case 'axes': {
        const o = pt(el.origin ?? [0, 0], ctx);
        const lx = num(el.x_length ?? 2, ctx);
        const ly = num(el.y_length ?? 2, ctx);
        arrow(P(o), P(V.add(o, [lx, 0])), st, { headSize: 7 });
        arrow(P(o), P(V.add(o, [0, ly])), st, { headSize: 7 });
        if (el.x_label !== false) requestLabel(el.x_label ?? 'x', P(V.add(o, [lx, 0])), [1, 0], { priority: 5, role: 'muted' });
        if (el.y_label !== false) requestLabel(el.y_label ?? 'y', P(V.add(o, [0, ly])), [0, -1], { priority: 5, role: 'muted' });
        break;
      }
      case 'text': {
        const at = P(pt(el.at, ctx));
        requestLabel(el.text, at, null, {
          fixed: el.anchor ?? 'middle',
          size: el.size ?? (el.font === 'ui' ? 12.5 : labelSize),
          role: el.role ?? 'ink',
          font: el.font ?? 'ui',
          priority: 0,
        });
        break;
      }
      case 'rect': {
        // frame / panel / region band in world coords
        const [x0, y0, x1, y1] = el.region.map((v) => num(v, `${ctx}.region`));
        const a = P([x0, y1]);
        const b = P([x1, y0]);
        emit({ t: 'rect', x: a[0], y: a[1], w: b[0] - a[0], h: b[1] - a[1], rx: el.rx ?? 8, ...styleAttrs(st), stroke: el.stroke ?? (el.style ? st.stroke : 'border'), fill: el.fill, fillOpacity: el.fill_opacity, width: el.style ? st.width : 1 });
        break;
      }
      case 'resistor':
      case 'rheostat':
      case 'cell':
      case 'capacitor':
      case 'bulb':
      case 'meter':
      case 'key': {
        drawPart(el, ctx);
        break;
      }
      case 'current': {
        // an arrowhead sitting on a wire, pointing the way the current goes
        const a = P(pt(el.from, ctx));
        const b = P(pt(el.to, ctx));
        const d = V.norm(V.sub(b, a));
        const c = V.lerp(a, b, num(el.at ?? 0.5, `${ctx}.at`));
        arrowHead(V.add(c, V.mul(d, 6)), d, 'ink', 12);
        obstacles.push({ x0: c[0] - 7, y0: c[1] - 7, x1: c[0] + 7, y1: c[1] + 7, w: 3 });
        if (el.label) requestLabel(el.label, c, el.label_dir != null ? screenDir(el.label_dir) : V.perp(V.mul(d, -1)), { anchorRadius: 5, gap: 4, priority: 3 });
        break;
      }
      default:
        warnings.push(`${ctx}: unknown element type "${el.type}"`);
    }
  }

  function screenDir(d) {
    // label_dir in world degrees or [dx, dy] world -> screen dir
    if (typeof d === 'number' || typeof d === 'string') {
      const w = V.fromDeg(num(d, 'label_dir'));
      return [w[0], -w[1]];
    }
    return [d[0], -d[1]];
  }

  function angleDir(ref, vtx, ctx) {
    if (ref && typeof ref === 'object' && !Array.isArray(ref) && (ref.vector || ref.deg !== undefined || ref.field !== undefined || ref.sum || ref.toward || ref.away || ref.along)) {
      return direction(ref, vtx, ctx).dir;
    }
    if (typeof ref === 'number') return V.fromDeg(ref);
    if (typeof ref === 'string' && objs[ref]?.kind === 'vector') return objs[ref].dir;
    return V.norm(V.sub(pt(ref, ctx), vtx));
  }

  function drawSign(c, sign, g) {
    const role = sign === '-' ? 'neg' : 'pos';
    emit({ t: 'line', x1: c[0] - g, y1: c[1], x2: c[0] + g, y2: c[1], stroke: role, width: 1.8 });
    if (sign !== '-') emit({ t: 'line', x1: c[0], y1: c[1] - g, x2: c[0], y2: c[1] + g, stroke: role, width: 1.8 });
  }

  function circleObstacle(c, r) {
    const n = Math.max(12, Math.round(r / 5));
    const pts = [];
    for (let k = 0; k <= n; k++) pts.push([c[0] + r * Math.cos((2 * Math.PI * k) / n), c[1] + r * Math.sin((2 * Math.PI * k) / n)]);
    addPolyObstacle(pts, 0.7);
  }

  function drawComponents(v, el) {
    // projections of the vector onto world x and y through its tail (or custom axis)
    const axisDeg = el.components_axis ?? 0;
    const ax = V.fromDeg(typeof axisDeg === 'number' ? axisDeg : num(axisDeg, 'components_axis'));
    const ay = V.perp(ax);
    const vec = V.sub(v.tip, v.tail);
    const cx = V.mul(ax, V.dot(vec, ax));
    const cy = V.mul(ay, V.dot(vec, ay));
    const cst = styleOf('component');
    const t = P(v.tail);
    const px = P(V.add(v.tail, cx));
    const py = P(V.add(v.tail, cy));
    const tip = P(v.tip);
    if (V.len(cx) * S > 6) arrow(t, px, cst, { headSize: 7, obstacleWeight: 0.6 });
    if (V.len(cy) * S > 6) arrow(t, py, cst, { headSize: 7, obstacleWeight: 0.6 });
    line(px, tip, styleOf('faint'), { obstacleWeight: 0.2 });
    line(py, tip, styleOf('faint'), { obstacleWeight: 0.2 });
    const labels = el.component_labels || [];
    if (labels[0] && V.len(cx) * S > 6) requestLabel(labels[0], V.lerp(t, px, 0.6), [0, V.dot(cy, [0, 1]) >= 0 ? 1 : -1], { size: labelSize - 2, role: 'field', priority: 5 });
    if (labels[1] && V.len(cy) * S > 6) requestLabel(labels[1], V.lerp(t, py, 0.6), [V.dot(cx, [1, 0]) >= 0 ? -1 : 1, 0], { size: labelSize - 2, role: 'field', priority: 5 });
  }

  /** A circuit part in the middle of a wire that runs from `from` to `to`. Its size is in pixels, so parts match across figures. */
  function drawPart(el, ctx) {
    const a = P(pt(el.from, ctx));
    const b = P(pt(el.to, ctx));
    const whole = V.len(V.sub(b, a));
    const d = V.norm(V.sub(b, a));
    const n = V.perp(d);
    const c = V.lerp(a, b, num(el.at ?? 0.5, `${ctx}.at`));
    const at = (along, across) => V.add(c, V.add(V.mul(d, along), V.mul(n, across)));
    const wire = styleOf('wire');
    const ink = styleAttrs(styleOf('ink'));
    const half = Math.min({ resistor: el.short ? 13 : 23, rheostat: 46, cell: 5, capacitor: 4.5, bulb: 14, meter: 14, key: 15 }[el.type], whole * 0.42);
    let side = 13; // how far the part reaches from the wire
    line(a, at(-half, 0), wire, { obstacleWeight: 1 });
    line(at(half, 0), b, wire, { obstacleWeight: 1 });
    switch (el.type) {
      case 'resistor':
      case 'rheostat': {
        side = el.short ? 6 : 8;
        const teeth = el.type === 'rheostat' ? 8 : el.short ? 3 : 4;
        const pts = [at(-half, 0)];
        for (let k = 0; k < teeth * 2; k++) pts.push(at(-half + (2 * half * (k + 0.5)) / (teeth * 2), k % 2 ? -side : side));
        pts.push(at(half, 0));
        emit({ t: 'path', d: pathD(pts), ...ink });
        break;
      }
      case 'cell': {
        if (el.plus !== 'from' && el.plus !== 'to') warnings.push(`${ctx}: say which end is positive with "plus": "from" or "to"`);
        const way = el.plus === 'from' ? -1 : 1;
        line(at(way * half, -14), at(way * half, 14), styleOf('ink'));
        line(at(-way * half, -7), at(-way * half, 7), { ...styleOf('ink'), width: 4 });
        // + and - stand beside their plates, on the side away from the label
        const pref = el.label_dir != null ? screenDir(el.label_dir) : [d[1], -d[0]];
        const away = V.dot(pref, n) > 0 ? -1 : 1;
        [[way, '+'], [-way, '-']].forEach(([end, sign]) => {
          const m = at(end * (half + 9), away * 11);
          drawSign(m, sign, 3.8);
          obstacles.push({ x0: m[0] - 5, y0: m[1] - 5, x1: m[0] + 5, y1: m[1] + 5, w: 3 });
        });
        break;
      }
      case 'capacitor':
        line(at(-half, -13), at(-half, 13), { ...styleOf('ink'), width: 2.4 });
        line(at(half, -13), at(half, 13), { ...styleOf('ink'), width: 2.4 });
        break;
      case 'bulb': {
        emit({ t: 'circle', cx: c[0], cy: c[1], r: half, ...ink });
        const k = half * 0.707;
        emit({ t: 'line', x1: c[0] - k, y1: c[1] - k, x2: c[0] + k, y2: c[1] + k, ...ink, width: 1.4 });
        emit({ t: 'line', x1: c[0] - k, y1: c[1] + k, x2: c[0] + k, y2: c[1] - k, ...ink, width: 1.4 });
        break;
      }
      case 'meter':
        emit({ t: 'circle', cx: c[0], cy: c[1], r: half, ...ink });
        requestLabel(el.letter ?? 'G', c, null, { fixed: 'middle', size: 14, font: 'ui', priority: 0 });
        break;
      case 'key': {
        side = el.closed === false ? 14 : 6;
        const [p, q] = [at(-half, 0), at(half, 0)];
        if (el.closed === false) line(p, at(half * 0.75, V.dot(n, [0, -1]) >= 0 ? 13 : -13), styleOf('ink'));
        else line(p, q, styleOf('ink'));
        [p, q].forEach((e) => emit({ t: 'circle', cx: e[0], cy: e[1], r: 3.2, fill: 'ink' }));
        break;
      }
      default:
        break;
    }
    addLineObstacle(at(-half, side * 0.6), at(half, side * 0.6), 2);
    addLineObstacle(at(-half, -side * 0.6), at(half, -side * 0.6), 2);
    if (el.label) {
      requestLabel(el.label, c, el.label_dir != null ? screenDir(el.label_dir) : [d[1], -d[0]], {
        anchorRadius: side + 24 * Math.abs(d[0] * d[1]), // beside a sloping part a label needs more room
        gap: 7,
        priority: 2,
        font: el.font ?? (/^\d/.test(el.label) ? 'ui' : 'math'),
        size: el.label_size ?? (/^\d/.test(el.label) ? labelSize - 1.5 : labelSize),
      });
    }
  }

  function drawCylinder(el, ctx, st) {
    // axis from `from` to `to` (world); radius r; rendered with elliptical caps
    const a = pt(el.from, ctx);
    const b = pt(el.to, ctx);
    const r = num(el.r, `${ctx}.r`) * S;
    const pa = P(a);
    const pb = P(b);
    const d = V.norm(V.sub(pb, pa));
    const n = V.perp(d);
    const ry = r * (el.tilt ?? 0.32);
    const rot = Math.atan2(n[1], n[0]);
    const capPath = (c, from, to) => {
      const pts = [];
      const N = 36;
      for (let k = 0; k <= N; k++) {
        const t = from + ((to - from) * k) / N;
        const ex = r * Math.cos(t);
        const ey = ry * Math.sin(t);
        pts.push([c[0] + ex * Math.cos(rot) - ey * Math.sin(rot), c[1] + ex * Math.sin(rot) + ey * Math.cos(rot)]);
      }
      return pts;
    };
    // sides
    line(V.add(pa, V.mul(n, r)), V.add(pb, V.mul(n, r)), st, { obstacleWeight: 0.5 });
    line(V.sub(pa, V.mul(n, r)), V.sub(pb, V.mul(n, r)), st, { obstacleWeight: 0.5 });
    // far cap (at `to`) fully visible, near cap (at `from`): front solid, back dashed
    const far = capPath(pb, 0, 2 * Math.PI);
    emit({ t: 'path', d: pathD(far), ...styleAttrs(st), fill: el.cap_fill, fillOpacity: 0.12 });
    const nearFront = capPath(pa, 0, Math.PI);
    const nearBack = capPath(pa, Math.PI, 2 * Math.PI);
    const front = V.dot([Math.cos(rot + Math.PI / 2), Math.sin(rot + Math.PI / 2)], d) > 0 ? nearBack : nearFront;
    const back = front === nearFront ? nearBack : nearFront;
    emit({ t: 'path', d: pathD(front), ...styleAttrs(st) });
    emit({ t: 'path', d: pathD(back), ...styleAttrs(st), dash: '3 4', opacity: 0.55 });
    addPolyObstacle(far, 0.5);
    addPolyObstacle(nearFront.concat(nearBack), 0.5);
    if (el.label) {
      const ld = el.label_dir != null ? screenDir(el.label_dir) : n;
      requestLabel(el.label, V.add(V.lerp(pa, pb, 0.5), V.mul(V.norm(ld), r)), ld, { priority: 4, role: el.label_role ?? st.stroke });
    }
  }

  function drawBox(el, ctx, st) {
    // oblique cuboid: origin = front-bottom-left (world), size [w, h, depth]
    const o = pt(el.origin, ctx);
    const [w, h, dpt] = el.size.map((v) => num(v, `${ctx}.size`));
    const ang = ((el.depth_angle ?? 35) * Math.PI) / 180;
    const k = el.depth_scale ?? 0.5;
    const dv = [dpt * k * Math.cos(ang), dpt * k * Math.sin(ang)];
    const f = [o, [o[0] + w, o[1]], [o[0] + w, o[1] + h], [o[0], o[1] + h]];
    const bk = f.map((p) => V.add(p, dv));
    const Ps = (arr) => arr.map(P);
    const F = Ps(f);
    const B = Ps(bk);
    const hidden = { ...st, dash: '4 4', opacity: 0.55, width: st.width * 0.85 };
    // hidden edges: from back-bottom-left
    line(B[0], B[1], hidden, { obstacleWeight: 0.3 });
    line(B[0], B[3], hidden, { obstacleWeight: 0.3 });
    line(B[0], F[0], hidden, { obstacleWeight: 0.3 });
    if (el.fill) emit({ t: 'path', d: pathD([...F, F[0]], true), stroke: 'none', fill: el.fill, fillOpacity: el.fill_opacity ?? 0.12 });
    // front face
    emit({ t: 'path', d: pathD([...F, F[0]], true), ...styleAttrs(st), fill: undefined });
    addPolyObstacle([...F, F[0]], 0.6);
    // visible back edges
    line(F[1], B[1], st, { obstacleWeight: 0.5 });
    line(F[2], B[2], st, { obstacleWeight: 0.5 });
    line(F[3], B[3], st, { obstacleWeight: 0.5 });
    line(B[1], B[2], st, { obstacleWeight: 0.5 });
    line(B[2], B[3], st, { obstacleWeight: 0.5 });
    if (el.label) requestLabel(el.label, B[2], [1, -1], { priority: 4, role: el.label_role ?? 'ink' });
    // expose face centres for references: id.front, id.back ... via objs
    if (el.id) {
      objs[el.id] = { kind: 'point', pos: V.add(o, [w / 2, h / 2]) };
    }
  }

  function drawFieldLines(el, ctx, st) {
    const srcs = chargeList(el.sources, ctx);
    if (!srcs.length) {
      warnings.push(`${ctx}: no source charges`);
      return;
    }
    const [bx0, by0, bx1, by1] = (el.bounds || [wx[0], wy[0], wx[1], wy[1]]).map((v) => num(v, `${ctx}.bounds`));
    const span = Math.max(bx1 - bx0, by1 - by0);
    const h = span / 420;
    const lpu = el.lines_per_unit ?? 8;
    const rOf = (c) => (c.r + 2) / S;
    const inside = (p) => p[0] >= bx0 && p[0] <= bx1 && p[1] >= by0 && p[1] <= by1;
    // exclusion zones: field lines are not drawn inside (e.g. a conductor, where E = 0)
    const zones = (el.exclude || []).map((z) => ({ c: pt(z.center, ctx), r: num(z.r, `${ctx}.exclude.r`) }));
    const inZone = (p) => zones.find((z) => V.len(V.sub(p, z.c)) < z.r);
    const toSurface = (p, z) => V.add(z.c, V.mul(V.norm(V.sub(p, z.c)), z.r));
    const f = (p, sgn) => {
      const e = fieldAt(p, srcs);
      const l = V.len(e);
      return l < 1e-12 ? null : V.mul(e, sgn / l);
    };
    const trace = (start, sgn, origin) => {
      const startsInside = !!inZone(start);
      const pts = startsInside ? [] : [start];
      let p = start;
      let end = null;
      let surface = false;
      for (let k = 0; k < 4000; k++) {
        const k1 = f(p, sgn);
        if (!k1) break;
        const k2 = f(V.add(p, V.mul(k1, h / 2)), sgn);
        if (!k2) break;
        const k3 = f(V.add(p, V.mul(k2, h / 2)), sgn);
        if (!k3) break;
        const k4 = f(V.add(p, V.mul(k3, h)), sgn);
        if (!k4) break;
        const step = V.mul(V.add(V.add(k1, V.mul(k2, 2)), V.add(V.mul(k3, 2), k4)), h / 6);
        if (V.len(step) < h * 0.2) break; // stagnation near a null point
        p = V.add(p, step);
        const z = zones.length ? inZone(p) : null;
        if (z) {
          if (pts.length) {
            // reached a conductor from outside: stop exactly on its surface
            pts.push(toSurface(p, z));
            surface = true;
            break;
          }
          continue; // still inside the zone we started in
        }
        if (!pts.length && startsInside) {
          const z0 = inZone(V.sub(p, step));
          pts.push(z0 ? toSurface(p, z0) : p);
          continue;
        }
        pts.push(p);
        if (!inside(p)) break;
        const hit = srcs.find((c) => c !== origin && V.len(V.sub(p, c.pos)) < rOf(c) && Math.sign(c.q) === -sgn);
        if (hit) {
          end = hit;
          break;
        }
        // null-point guard: field magnitude collapsing relative to start
        if (k > 20 && V.len(fieldAt(p, srcs)) < 1e-6) break;
      }
      return { pts, end, surface, startsInside };
    };

    const lines = [];
    const arrivals = new Map(); // charge -> angles of arriving lines
    const seedAngles = (c, n) => {
      // align seeds with the nearest other charge so symmetric configs look symmetric
      const others = srcs.filter((o) => o !== c);
      let base = el.phase ?? 0;
      let half = 0;
      if (others.length && el.phase === undefined) {
        const near = others.reduce((m, o) => (V.len(V.sub(o.pos, c.pos)) < V.len(V.sub(m.pos, c.pos)) ? o : m));
        base = V.deg(V.sub(near.pos, c.pos));
        half = Math.sign(near.q) === Math.sign(c.q) ? 0.5 : 0;
      }
      return Array.from({ length: n }, (_, k) => base + ((k + half) * 360) / n);
    };

    // 1) trace from positive charges along +E
    const seeds = el.seed_from ? chargeList(el.seed_from, ctx) : srcs.filter((s) => s.q > 0);
    for (const c of seeds.filter((s) => s.q > 0)) {
      const n = Math.max(2, Math.round(Math.abs(c.q) * lpu));
      for (const ang of seedAngles(c, n)) {
        const start = V.add(c.pos, V.mul(V.fromDeg(ang), rOf(c)));
        const { pts, end, surface } = trace(start, 1, c);
        if (pts.length < 2) continue;
        if (end) {
          const arr = arrivals.get(end) || [];
          arr.push(V.deg(V.sub(pts[pts.length - 1], end.pos)));
          arrivals.set(end, arr);
          pts[pts.length - 1] = V.add(end.pos, V.mul(V.norm(V.sub(pts[pts.length - 1], end.pos)), rOf(end)));
        }
        lines.push({ pts, fromCharge: true, toCharge: !!end || surface });
      }
    }
    // 2) negative charges: fill missing lines by tracing backwards (along −E)
    for (const c of el.fill_negative === false ? [] : srcs.filter((s) => s.q < 0 && !s.el.hidden)) {
      const n = Math.max(2, Math.round(Math.abs(c.q) * lpu));
      const got = arrivals.get(c) || [];
      if (got.length >= n) continue;
      const spacing = 360 / n;
      for (const ang of seedAngles(c, n)) {
        const clash = got.some((g) => {
          let dd = Math.abs(((g - ang + 540) % 360) - 180);
          return dd < spacing * 0.5;
        });
        if (clash) continue;
        const start = V.add(c.pos, V.mul(V.fromDeg(ang), rOf(c)));
        const { pts, end } = trace(start, -1, c);
        if (pts.length < 2) continue;
        if (end) pts[pts.length - 1] = V.add(end.pos, V.mul(V.norm(V.sub(pts[pts.length - 1], end.pos)), rOf(end)));
        lines.push({ pts: pts.reverse(), fromCharge: !!end, toCharge: true });
      }
    }

    // 3) draw, clipped to bounds, arrow along E
    const clipX = (x) => Math.max(bx0, Math.min(bx1, x));
    const clipY = (y) => Math.max(by0, Math.min(by1, y));
    for (const ln of lines) {
      const pts = ln.pts.filter((p, i2) => i2 === 0 || i2 === ln.pts.length - 1 || i2 % 3 === 0).map((p) => [clipX(p[0]), clipY(p[1])]);
      if (pts.length < 2) continue;
      const sp = pts.map(P);
      emit({ t: 'path', d: pathD(sp), ...styleAttrs(st) });
      addPolyObstacle(sp, 0.25);
      // arc length
      const cum = [0];
      for (let k = 1; k < sp.length; k++) cum.push(cum[k - 1] + V.len(V.sub(sp[k], sp[k - 1])));
      const total = cum[cum.length - 1];
      if (total < 18) continue;
      let at;
      if (ln.fromCharge && ln.toCharge) at = total * 0.5;
      else if (ln.fromCharge) at = Math.min(total * 0.5, el.arrow_distance ?? 58);
      else at = Math.max(total * 0.5, total - (el.arrow_distance ?? 58));
      let k = cum.findIndex((v) => v >= at);
      if (k < 1) k = 1;
      const t = (at - cum[k - 1]) / Math.max(1e-6, cum[k] - cum[k - 1]);
      const pos = V.lerp(sp[k - 1], sp[k], t);
      arrowHead(V.add(pos, V.mul(V.norm(V.sub(sp[k], sp[k - 1])), 4)), V.sub(sp[k], sp[k - 1]), st.stroke, 7.5);
    }
  }

  /* ---------- label placement (after all geometry) ---------- */
  const placed = [];
  const order = labelReqs
    .map((r, i2) => ({ r, i2 }))
    .sort((a, b) => a.r.priority - b.r.priority || a.i2 - b.i2)
    .map((x) => x.r);

  for (const req of order) {
    const runs = parseLabel(req.text);
    const w = measureRuns(runs, req.size) + 2;
    const h = req.size * 1.15;
    let best = null;
    if (req.fixed) {
      const x0 = req.fixed === 'start' ? req.anchor[0] : req.fixed === 'end' ? req.anchor[0] - w : req.anchor[0] - w / 2;
      best = { x0, y0: req.anchor[1] - h / 2, x1: x0 + w, y1: req.anchor[1] + h / 2 };
    } else {
      const cands = [];
      const N = 16;
      for (let k = 0; k < N; k++) {
        const a = (2 * Math.PI * k) / N;
        cands.push([Math.cos(a), Math.sin(a)]);
      }
      for (const dist of [0, 6, 14]) {
        for (const dvec of cands) {
          const g = req.anchorRadius + req.gap + dist;
          // position the box so its edge sits `g` away from the anchor along dvec
          const cx = req.anchor[0] + dvec[0] * (g + w / 2 * Math.abs(dvec[0]) );
          const cy = req.anchor[1] + dvec[1] * (g + h / 2 * Math.abs(dvec[1]));
          const box = { x0: cx - w / 2, y0: cy - h / 2, x1: cx + w / 2, y1: cy + h / 2 };
          let score = 0;
          for (const pb of placed) score += overlap(box, pb) * 12;
          for (const ob of obstacles) score += overlap(box, ob) * ob.w;
          const outX = Math.max(0, bounds.x0 + 4 - box.x0) + Math.max(0, box.x1 - (bounds.x1 - 4));
          const outY = Math.max(0, bounds.y0 + 4 - box.y0) + Math.max(0, box.y1 - (bounds.y1 - 4));
          score += (outX + outY) * h * 30;
          if (req.pref) score += (1 - V.dot(dvec, req.pref)) * 60;
          score += dist * 4;
          if (!best || score < best.score) best = { ...box, score };
        }
        if (best && best.score < 20) break;
      }
    }
    const lb = { x0: best.x0, y0: best.y0, x1: best.x1, y1: best.y1 };
    placed.push(lb);
    obstacles.push({ ...lb, w: 6 });
    req.box = lb;
    req.runs = runs;
  }

  const labels = labelReqs.map((r) => ({
    step: r.step,
    runs: r.runs,
    x: r.box.x0 + 1,
    y: r.box.y0 + r.size * 0.86,
    size: r.size,
    role: r.role,
    font: r.font,
    box: r.box,
  }));

  const steps = Array.isArray(spec.steps) ? spec.steps : [];
  const maxStep = Math.max(0, ...elements.map((e) => e.step ?? 0), steps.length - 1);

  return { width: W, height: H, items, labels, steps, maxStep, warnings, objects: objs, scale: S };
}

function overlap(a, b) {
  const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0);
  const h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
  return w > 0 && h > 0 ? w * h : 0;
}

function pathD(pts, close = false) {
  if (!pts.length) return '';
  let d = `M${f2(pts[0][0])},${f2(pts[0][1])}`;
  for (let k = 1; k < pts.length; k++) d += `L${f2(pts[k][0])},${f2(pts[k][1])}`;
  return close ? `${d}Z` : d;
}

function ellipseArc(c, rx, ry, from, to) {
  const pts = [];
  const N = 36;
  for (let k = 0; k <= N; k++) {
    const t = from + ((to - from) * k) / N;
    pts.push([c[0] + rx * Math.cos(t), c[1] + ry * Math.sin(t)]);
  }
  return pathD(pts);
}

function centroid(pts) {
  const n = pts.length;
  return [pts.reduce((s, p) => s + p[0], 0) / n, pts.reduce((s, p) => s + p[1], 0) / n];
}

const f2 = (v) => Math.round(v * 100) / 100;
export { f2 };

/* =========================== Theme + static SVG =========================== */

const ROLE_VARS = {
  bg: ['--vesper-svg-bg', '#1B1917', '#f8f5ef'],
  border: ['--vesper-svg-border', '#2A2622', '#e5dfd2'],
  ink: ['--vesper-svg-ink', '#ECE7DD', '#221f1b'],
  muted: ['--vesper-svg-muted', '#968F83', '#6b655b'],
  guide: ['--vesper-svg-guide', '#968F83', '#8c8478'],
  field: ['--vesper-svg-field', '#D6A65C', '#9a6416'],
  gauss: ['--vesper-svg-gauss', '#C9974C', '#b07822'],
  force: ['--vesper-svg-force', '#5EC293', '#2b8a62'],
  pos: ['--vesper-svg-pos', '#D9777F', '#c9525c'],
  neg: ['--vesper-svg-neg', '#6B9EC9', '#3b7ab5'],
  metal: ['--vesper-svg-metal', '#24211E', '#efeae0'],
};

/** role -> CSS color. mode: 'var' (live theme), 'dark' or 'paper' (static hex). */
export function roleColor(role, mode = 'var') {
  if (!role || role === 'none') return 'none';
  const r = ROLE_VARS[role];
  if (!r) return role; // allow raw colors as an escape hatch
  if (mode === 'dark') return r[1];
  if (mode === 'paper') return r[2];
  return `var(${r[0]}, ${r[1]})`;
}

export const FONTS = {
  math: { family: "'Lora', Georgia, 'Times New Roman', serif", style: 'italic', weight: 600 },
  ui: { family: "'Plus Jakarta Sans', system-ui, sans-serif", style: 'normal', weight: 600 },
};

/** Serialise a compiled scene to a standalone SVG string (no CSS variables). */
export function toSVGString(scene, { mode = 'dark', upto = Infinity, title = '' } = {}) {
  const c = (r) => roleColor(r, mode);
  const out = [];
  out.push(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${scene.width} ${scene.height}" width="${scene.width}" height="${scene.height}" role="img"${title ? ` aria-label="${esc(title)}"` : ''}>`);
  out.push(`<rect width="100%" height="100%" fill="${c('bg')}"/>`);
  for (const it of scene.items) {
    if (it.step > upto) continue;
    const common = `${it.stroke ? ` stroke="${c(it.stroke)}"` : ''}${it.width ? ` stroke-width="${it.width}"` : ''}${it.dash ? ` stroke-dasharray="${it.dash}"` : ''}${it.opacity != null ? ` opacity="${it.opacity}"` : ''}`;
    const fill = ` fill="${it.fill ? c(it.fill) : 'none'}"${it.fillOpacity != null ? ` fill-opacity="${it.fillOpacity}"` : ''}`;
    if (it.t === 'line') out.push(`<line x1="${f2(it.x1)}" y1="${f2(it.y1)}" x2="${f2(it.x2)}" y2="${f2(it.y2)}"${common} stroke-linecap="round"/>`);
    else if (it.t === 'path') out.push(`<path d="${it.d}"${common}${fill} stroke-linecap="round" stroke-linejoin="round"/>`);
    else if (it.t === 'circle') out.push(`<circle cx="${f2(it.cx)}" cy="${f2(it.cy)}" r="${f2(it.r)}"${common}${fill}/>`);
    else if (it.t === 'rect') out.push(`<rect x="${f2(it.x)}" y="${f2(it.y)}" width="${f2(it.w)}" height="${f2(it.h)}" rx="${it.rx || 0}"${common}${fill}/>`);
    else if (it.t === 'poly') out.push(`<polygon points="${it.points.map((p) => `${f2(p[0])},${f2(p[1])}`).join(' ')}" fill="${c(it.fill)}"/>`);
  }
  for (const lb of scene.labels) {
    if (lb.step > upto) continue;
    out.push(labelSVG(lb, c));
  }
  out.push('</svg>');
  return out.join('\n');
}

/**
 * Layout of one label (shared by React + string renderer).
 * Text flows inside ONE <text> element so the browser does the letter spacing;
 * sub/superscripts use relative dy. Over-arrows use the estimated run x.
 */
export function layoutLabel(lb) {
  const tspans = [];
  const bars = [];
  let x = lb.x;
  let base = 0; // current baseline shift
  for (const r of lb.runs) {
    const small = r.sub || r.sup;
    const size = small ? lb.size * 0.72 : lb.size;
    const w = r.text.length * size * ADVANCE_W;
    const target = r.sub ? lb.size * 0.28 : r.sup ? -lb.size * 0.38 : 0;
    tspans.push({
      text: r.text,
      // runs carrying an over-arrow are pinned to an absolute x so the arrow can never drift
      x: r.vec || r.hat ? x : undefined,
      dy: target - base,
      size,
      italic: !small && lb.font === 'math' && !/^[0-9\s+\-=().,/√²³]+$/.test(r.text),
    });
    base = target;
    if (r.vec || r.hat) bars.push({ x0: x + 1, x1: x + Math.max(w, size * 0.55) - 1, y: lb.y - lb.size * 0.92, hat: !!r.hat });
    x += w;
  }
  return { tspans, bars };
}

function labelSVG(lb, c) {
  const font = FONTS[lb.font] || FONTS.math;
  const { tspans, bars } = layoutLabel(lb);
  const color = c(lb.role);
  const inner = tspans
    .map((t) => `<tspan${t.x != null ? ` x="${f2(t.x)}"` : ''}${t.dy ? ` dy="${f2(t.dy)}"` : ''} font-size="${f2(t.size)}" font-style="${t.italic ? 'italic' : 'normal'}">${esc(t.text)}</tspan>`)
    .join('');
  const text = `<text x="${f2(lb.x)}" y="${f2(lb.y)}" font-family="${esc(font.family)}" font-weight="${font.weight}" fill="${color}" stroke="${c('bg')}" stroke-width="3" paint-order="stroke">${inner}</text>`;
  const arrows = bars
    .map((b) => (b.hat
      ? `<path d="M${f2(b.x0)},${f2(b.y + 3)}L${f2((b.x0 + b.x1) / 2)},${f2(b.y - 1)}L${f2(b.x1)},${f2(b.y + 3)}" stroke="${color}" stroke-width="1.1" fill="none"/>`
      : `<path d="M${f2(b.x0)},${f2(b.y)}L${f2(b.x1)},${f2(b.y)}M${f2(b.x1 - 3.5)},${f2(b.y - 2.5)}L${f2(b.x1)},${f2(b.y)}L${f2(b.x1 - 3.5)},${f2(b.y + 2.5)}" stroke="${color}" stroke-width="1.1" fill="none"/>`))
    .join('');
  return text + arrows;
}

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/* =========================== Spec lint =========================== */

/** Physics + structure checks that catch the classic board-exam drawing mistakes. */
export function lintSpec(spec) {
  const scene = compile(spec);
  const issues = [...scene.warnings];
  if (!spec.id) issues.push('spec.id missing');
  if (!spec.title) issues.push('spec.title missing');
  const ids = new Set();
  (spec.elements || []).forEach((el, i) => {
    if (el.id) {
      if (ids.has(el.id)) issues.push(`duplicate id "${el.id}" (elements[${i}])`);
      ids.add(el.id);
    }
    // dipole moment must run from −q to +q
    if (el.type === 'vector' && el.role === 'dipole_moment' && el.dir?.along) {
      const [a, b] = el.dir.along.map((id) => scene.objects[id]);
      if (a?.kind === 'charge' && b?.kind === 'charge' && !(a.q < 0 && b.q > 0)) {
        issues.push(`elements[${i}] dipole moment p must point from −q to +q`);
      }
    }
  });
  // labels that got pushed outside the canvas
  for (const lb of scene.labels) {
    if (lb.box.x0 < 0 || lb.box.y0 < 0 || lb.box.x1 > scene.width || lb.box.y1 > scene.height) {
      issues.push(`label "${lb.runs.map((r) => r.text).join('')}" is outside the canvas — widen world or move it`);
    }
  }
  // overlapping labels
  for (let a = 0; a < scene.labels.length; a++) {
    for (let b = a + 1; b < scene.labels.length; b++) {
      if (overlap(scene.labels[a].box, scene.labels[b].box) > 20) {
        issues.push(`labels overlap: "${scene.labels[a].runs.map((r) => r.text).join('')}" and "${scene.labels[b].runs.map((r) => r.text).join('')}"`);
      }
    }
  }
  return { issues, scene };
}
