import { LETTERS, write } from '../../../components/journey/letters';

/** The practice pages count in loops of joined-up handwriting: one for a word, or one for a question. */
const f = (n) => n.toFixed(1);

/** One loop, from (x, base) to (x + w, base). */
export function loop(x, base, w, high, fine = 14) {
  return Array.from({ length: fine + 1 }, (_, k) => {
    const t = (k / fine) * Math.PI * 2;
    const up = (high * (1 - Math.cos(t))) / 2;
    return [x + (w * k) / fine + w * 0.38 * Math.sin(t) + up * 0.2, base - up];
  });
}
const line = (pts) => pts.map((p) => `${f(p[0])} ${f(p[1])}`).join('L');

/** `heights` loops side by side in a space `w` wide. → path */
export function loopRow(heights, w, base, fine) {
  const each = w / heights.length;
  return `M${heights.map((h, i) => line(loop(i * each, base, each, h, fine))).join('L')}`;
}

/**
 * Groups of loops on one line that comes in at `from` and leaves at `to`.
 * → { d, groups: [{ d, left, width }] }
 */
export function loopGroups(groups, { w, base, gap = 1.9, most = 38, from, to }) {
  const units = groups.reduce((n, g) => n + g.length, 0) + gap * groups.length;
  const each = Math.min(most, w / units);
  const rest = (w - units * each) / groups.length;
  let x = 0;
  const out = groups.map((heights) => {
    const left = x;
    const width = heights.length * each + gap * each + rest;
    const start = left + (width - heights.length * each) / 2;
    x += width;
    return { left, width, d: `M${heights.map((h, i) => line(loop(start + i * each, base, each, h, 22))).join('L')}` };
  });
  return { d: `M${f(from)} ${f(base)}L${out.map((g) => g.d.slice(1)).join('L')}L${f(to)} ${f(base)}`, groups: out };
}

/** Numbers for a score, in the form of journey/letters.js: the ones the site's own hand does not have yet, and a 1 that stands alone. */
const NUMBERS = {
  0: [1.1, [null, [0.52, 2.08], [0.12, 1.3], [0.2, 0.3], [0.52, 0], [0.86, 0.5], [0.88, 1.5], [0.56, 2.08]]],
  1: [0.85, [null, [0.16, 1.6], [0.52, 2.08], [0.46, 1], [0.4, 0]]],
  6: [1.1, [null, [0.78, 2.05], [0.3, 1.3], [0.12, 0.5], [0.44, 0], [0.84, 0.42], [0.62, 1], [0.18, 0.7]]],
  7: [1.05, [null, [0.1, 2], [0.5, 2.02], [0.9, 2.05], [0.56, 1.1], [0.3, 0]]],
  8: [1.1, [null, [0.8, 1.75], [0.46, 2.1], [0.2, 1.66], [0.52, 1.14], [0.86, 0.5], [0.48, 0], [0.12, 0.46], [0.5, 1.1], [0.8, 1.75]]],
  9: [1.1, [null, [0.84, 1.6], [0.5, 2.08], [0.16, 1.55], [0.46, 1.1], [0.84, 1.6], [0.8, 0.8], [0.62, 0]]],
  '/': [1.35, [null, [1.06, 2.35], [0.66, 1], [0.24, -0.35]]],
};
export const letters = (text) => String(text).split(' ').flatMap((word, i, all) => [...word].map((c, k) => {
  const [w, p, ...rest] = NUMBERS[c] || LETTERS[c];
  // the pen lifts between words, so that no number gets a tail; the gap goes after the last letter
  return [k === word.length - 1 && i < all.length - 1 ? w + 0.7 : w, k ? p : [null, ...p.filter(Boolean)], ...rest];
}));
export const widthOf = (list) => list.reduce((n, c) => n + (Array.isArray(c) ? c : LETTERS[c] || [0.6])[0], 0);

/** `text` in handwriting, small letters `high` tall. → { d, w } */
export function scrawl(text, high) {
  const list = letters(text);
  const w = widthOf(list) * high;
  const { pts, lifts, marks } = write(list, 0, 0, w, high, 7);
  const up = new Set([0, ...lifts]);
  return { w, d: pts.map((p, i) => `${up.has(i) ? 'M' : 'L'}${f(p[0])} ${f(p[1])}`).join('') + marks.map((m) => m.d).join('') };
}
