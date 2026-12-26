/**
 * A drawing taken apart into pieces that can each glide: letters, charges and the strokes of bonds.
 * Two drawings of the same reaction share the names of their pieces, so any drawing can flow into any other,
 * even one that is still half way there. Atoms are told apart by their map number `m`.
 */
import { edge, reach, tokenWidth, tokens } from './label';

const HALOGEN = /^(?:F|Cl|Br|I)$/;
const mix = (a, b, t) => a + (b - a) * t;
const clamp = (t) => Math.min(1, Math.max(0, t));
export const easeInOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** The strokes of one bond: how far each stands to the side (`k`), and how much is trimmed off its ends. */
function strokes(a, b, o, c) {
  if (o === 1) return [[0, 0]];
  if (o === 3) return [[0, 0], [4.6, 0], [-4.6, 0]];
  if (!c) return [[3, 0], [-3, 0]];
  const [p, q] = [edge(a, b), edge(b, a)];
  return [[0, 0], [(c[0] - p[0]) * (p[1] - q[1]) + (c[1] - p[1]) * (q[0] - p[0]) > 0 ? 5.5 : -5.5, 0.13]];
}

/** Bonds have no place of their own: each is drawn between its two atoms, wherever they are, just clear of their letters. */
function join(list, others = [list, list, 0]) {
  const [from, to, t] = others;
  Object.values(list).forEach((b) => {
    if (b.kind !== 'bond') return;
    const [a, z] = b.ends.map((m) => list[`at${m}`]);
    const [an, zn] = b.ends.map((m) => [(from[`at${m}`] || to[`at${m}`]).lab, (to[`at${m}`] || from[`at${m}`]).lab]);
    const end = (p, lab, q, other) => {
      const [u, v] = [0, 1].map((i) => edge({ ...lab[i], x: p.x, y: p.y }, { ...other[i], x: q.x, y: q.y }));
      return [mix(u[0], v[0], t), mix(u[1], v[1], t)];
    };
    const [p, q] = [end(a, an, z, zn), end(z, zn, a, an)];
    const [dx, dy] = [q[0] - p[0], q[1] - p[1]];
    const len = Math.hypot(dx, dy) || 1;
    const [ox, oy] = [(-dy / len) * b.k, (dx / len) * b.k];
    const cut = b.trim + (0.5 - b.trim) * (1 - b.grow); // made from its middle outwards, let go towards its middle
    Object.assign(b, { x1: p[0] + ox + dx * cut, y1: p[1] + oy + dy * cut, x2: q[0] + ox - dx * cut, y2: q[1] + oy - dy * cut });
  });
  return list;
}

/** { key: piece }. Every piece has an opacity `o`; the rest are numbers that may glide, and words that may not. */
export function pieces(d) {
  const out = {};
  d.atoms.forEach((a) => {
    out[`at${a.m}`] = { kind: 'at', at: a.m, x: a.x, y: a.y, lab: { t: a.t, rev: a.rev, el: a.el }, o: 1 };
    let end = a.x;
    if (a.t) {
      const list = tokens(a.t);
      const mid = a.rev ? list.lastIndexOf(a.el) : list.indexOf(a.el);
      let x = a.x - reach(a).l;
      list.forEach((t, i) => {
        const w = tokenWidth(t);
        const small = /\d/.test(t);
        out[`t${a.m}.${i - mid}.${t}`] = { kind: 'text', at: a.m, t, small, tone: HALOGEN.test(a.el) ? 'is-x' : a.el === 'O' ? 'is-o' : a.el === 'N' ? 'is-n' : '', x: x + w / 2, y: a.y + (small ? 10 : 6), o: 1 };
        x += w;
      });
      end = x;
    }
    if (a.q) out[`q${a.m}.${a.q > 0 ? '+' : '-'}`] = { kind: 'charge', at: a.m, q: a.q, x: a.t ? end + 4 : a.x + a.d[0], y: a.t ? a.y - 11.5 : a.y + a.d[1], o: 1 };
  });
  d.bonds.forEach((b) => {
    const [a, z] = [d.atoms[b.a], d.atoms[b.b]].sort((x, y) => x.m - y.m);
    strokes(a, z, b.o, b.c).forEach(([k, trim], i) => { out[`b${a.m}-${z.m}.${i}`] = { kind: 'bond', of: `b${a.m}-${z.m}`, ends: [a.m, z.m], k, trim, grow: 1, o: 1 }; });
  });
  return join(out);
}

const NUMBERS = { text: ['x', 'y'], charge: ['x', 'y'], at: ['x', 'y'], bond: ['k', 'trim', 'grow'] };

/** Where a piece that is only in `here` would stand in `there`: with its atom, or folded onto the bond it splits from. */
function away(k, p, here, there) {
  if (p.kind === 'bond') {
    const mate = there[`${p.of}.0`];
    return mate ? { ...p, k: mate.k, trim: mate.trim, folded: true } : { ...p, grow: 0.15 };
  }
  const [h, t] = [here[`at${p.at}`], there[`at${p.at}`]];
  return h && t ? { ...p, x: p.x + t.x - h.x, y: p.y + t.y - h.y } : p;
}

/**
 * Half way between two drawings when every group swings round the atom it hangs on, at the length of its bond.
 * Without this a CH₃ that changes sides would slide straight through its own carbon.
 */
export function halfWay(from, to) {
  const [a, z] = [from, to].map((d) => new Map(d.atoms.map((x) => [x.m, x])));
  const near = {};
  to.bonds.forEach((b) => {
    const [p, q] = [to.atoms[b.a].m, to.atoms[b.b].m];
    if (!a.has(p) || !a.has(q)) return;
    if (!from.bonds.some((x) => { const l = [from.atoms[x.a].m, from.atoms[x.b].m]; return l.includes(p) && l.includes(q); })) return;
    (near[p] ||= []).push(q);
    (near[q] ||= []).push(p);
  });
  const at = new Map();
  const both = [...z.keys()].filter((m) => a.has(m));
  const far = (m) => Math.hypot(z.get(m).x - a.get(m).x, z.get(m).y - a.get(m).y);
  // each molecule hangs on its best joined atom, which goes straight
  both.sort((p, q) => (near[q]?.length || 0) - (near[p]?.length || 0) || far(p) - far(q)).forEach((root) => {
    if (at.has(root)) return;
    at.set(root, [(a.get(root).x + z.get(root).x) / 2, (a.get(root).y + z.get(root).y) / 2]);
    const line = [root];
    for (const m of line) {
      (near[m] || []).forEach((k) => {
        if (at.has(k)) return;
        const way = (d) => [d.get(k).x - d.get(m).x, d.get(k).y - d.get(m).y];
        const [v, w] = [way(a), way(z)];
        const [s, e] = [Math.atan2(v[1], v[0]), Math.atan2(w[1], w[0])];
        let turn = ((e - s + Math.PI * 3) % (Math.PI * 2)) - Math.PI;
        if (Math.abs(turn) > 2.9) turn = Math.sin(s + Math.PI / 2) < Math.sin(s - Math.PI / 2) ? Math.PI : -Math.PI; // right over: by the top
        const len = (Math.hypot(...v) + Math.hypot(...w)) / 2;
        at.set(k, [at.get(m)[0] + Math.cos(s + turn / 2) * len, at.get(m)[1] + Math.sin(s + turn / 2) * len]);
        line.push(k);
      });
    }
  });
  const spots = to.atoms.map((x) => (at.has(x.m) ? { ...x, x: at.get(x.m)[0], y: at.get(x.m)[1] } : x));
  return pieces({ atoms: spots, bonds: [] });
}

/** The drawing `t` of the way from one set of pieces to another, itself a set of pieces. `mid` bends the way. */
export function between(from, to, t, mid) {
  if (t <= 0) return from;
  if (t >= 1) return to;
  const out = {};
  new Set([...Object.keys(from), ...Object.keys(to)]).forEach((k) => {
    const [a, b] = [from[k], to[k]];
    const p = b || a;
    const start = a || away(k, b, to, from);
    const stop = b || away(k, a, from, to);
    const q = { ...p };
    const m = a && b && p.kind !== 'bond' && mid?.[k];
    NUMBERS[p.kind].forEach((n) => { q[n] = mix(start[n], stop[n], t) + (m ? (m[n] - (start[n] + stop[n]) / 2) * 4 * t * (1 - t) : 0); });
    if (a && b) q.o = mix(a.o, b.o, t);
    else if (start.folded || stop.folded) q.o = 1;
    else {
      // a molecule that leaves is gone before the rest has moved far, and one that comes waits for its place
      const whole = p.ends ? p.ends.every((e) => !(from[`at${e}`] && to[`at${e}`])) : !(from[`at${p.at}`] && to[`at${p.at}`]);
      q.o = a ? a.o * (1 - clamp(t / (whole ? 0.12 : 0.55))) : clamp((t - (whole ? 0.88 : 0.4)) / (whole ? 0.12 : 0.6));
    }
    if (p.kind === 'at') q.o = 1;
    out[k] = q;
  });
  return join(out, [from, to, t]);
}

/** A point `t` of the way along "M x y Q cx cy x y". */
export function along([x0, y0, cx, cy, x1, y1], t) {
  const s = 1 - t;
  return [s * s * x0 + 2 * s * t * cx + t * t * x1, s * s * y0 + 2 * s * t * cy + t * t * y1];
}
