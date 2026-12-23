/**
 * How wide an atom label prints. The layout script and the page both use this file,
 * so a bond always stops the same small distance from the letters it joins.
 */
export const EM = 17;
const WIDE = { C: 0.72, H: 0.73, O: 0.77, N: 0.75, B: 0.65, r: 0.39, F: 0.6, l: 0.28, I: 0.29, M: 0.88, g: 0.62, a: 0.56 };

/** "H3C" → ["H", "3", "C"], "MgBr" → ["Mg", "Br"]. */
export const tokens = (t) => t.match(/[A-Z][a-z]?|\d+/g) || [];
export const tokenWidth = (t) => (/\d/.test(t) ? 0.45 * t.length : [...t].reduce((w, c) => w + (WIDE[c] || 0.65), 0)) * EM;

/** Which token of the label is the atom the bond joins. */
export const anchorOf = (a) => {
  const list = tokens(a.t);
  return a.rev ? list.lastIndexOf(a.el) : list.indexOf(a.el);
};

/** How far the label reaches either side of its anchor letter. */
export function reach(a) {
  if (!a.t) return { l: 0, r: 0, v: 0 };
  const list = tokens(a.t);
  const k = anchorOf(a);
  const half = tokenWidth(list[k]) / 2;
  const sum = (s) => s.reduce((w, x) => w + tokenWidth(x), 0);
  return { l: half + sum(list.slice(0, k)), r: half + sum(list.slice(k + 1)), v: EM * 0.42 };
}

/** Where a bond from `a` towards `b` starts, just clear of a's label. */
export function edge(a, b) {
  if (!a.t) return [a.x, a.y];
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.hypot(dx, dy) || 1;
  const c = dx / len;
  const s = dy / len;
  const r = reach(a);
  const gap = Math.abs(c) > 0.9 ? (c > 0 ? r.r : r.l) + 4 : Math.min(r.v / Math.abs(s || 1e-6) + 4, 15);
  return [a.x + c * gap, a.y + s * gap];
}
