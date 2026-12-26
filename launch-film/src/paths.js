import { write, smooth, LETTERS } from './letters.js';
import { vnoise, lerp, mulberry, ss } from '/core/lib.js';

export const V3 = (x, y, z) => [x, y, z];
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

// A smooth line through 3D points
export function curve(p, fine = 14) {
  const out = [p[0]];
  for (let i = 0; i < p.length - 1; i += 1) {
    const [a, b, c, d] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
    // centripetal, so uneven gaps do not make loops
    const k = (u, v) => Math.max(1e-4, dist(u, v) ** 0.5);
    const t1 = k(a, b), t2 = t1 + k(b, c), t3 = t2 + k(c, d);
    for (let s = 1; s <= fine; s += 1) {
      const t = lerp(t1, t2, s / fine);
      out.push([0, 1, 2].map((n) => {
        const A1 = ((t1 - t) * a[n] + t * b[n]) / t1, A2 = ((t2 - t) * b[n] + (t - t1) * c[n]) / (t2 - t1), A3 = ((t3 - t) * c[n] + (t - t2) * d[n]) / (t3 - t2);
        const B1 = ((t2 - t) * A1 + t * A2) / t2, B2 = ((t3 - t) * A2 + (t - t1) * A3) / (t3 - t1);
        return ((t2 - t) * B1 + (t - t1) * B2) / (t2 - t1);
      }));
    }
  }
  return out;
}
// Even spacing along the line
export function even(p, step) {
  const out = [p[0]]; let left = step;
  for (let i = 1; i < p.length; i += 1) {
    let a = p[i - 1]; const b = p[i]; let d = dist(a, b);
    while (d >= left) { const k = left / d; a = [0, 1, 2].map((n) => lerp(a[n], b[n], k)); out.push(a); d -= left; left = step; }
    left -= d;
  }
  out.push(p[p.length - 1]); return out;
}
const R = 0.11;
// Handwriting laid on the page at (x, y), `w` wide. Crossing strands ride over each other a little.
export function words(text, x, y, w, high, fine = 9) {
  const { pts, marks, lifts } = write(text, 0, 0, w, high, fine);
  const at = ([a, b], z) => [x + a, y - b, z];
  return {
    // where a pen would be lifted, the thread goes under the page and comes up again, like a stitch
    pts: pts.flatMap((p, i) => { const q = at(p, R + 0.05 + 0.05 * Math.sin(i * 0.19)); return i && lifts.includes(i) ? [at(pts[i - 1], -0.7), at(p, -0.7), q] : [q]; }),
    marks: marks.map((m) => { const n = m.d.match(/-?[\d.]+/g).map(Number); return { letter: m.letter, at: m.at, f: m.at / pts.length, a: [x + n[0], y - n[1], R * 2.2], b: [x + n[2], y - n[3], R * 2.2] }; }),
  };
}

// ---------- the part before the knot ----------
export const ROW = 3.7, WIDE = 10, HIGH = 1.36;
export function rows() {
  const all = [], marks = []; const at = [];
  const rnd = mulberry(5);
  for (let i = 0; i < 7; i += 1) {
    const y = -i * ROW, dx = (rnd() - 0.5) * 0.7 * (i > 0), w = WIDE + (rnd() - 0.5) * 0.8 * (i > 0);
    const text = i === 6 ? 'Cha' : 'Chapter 1';
    const { pts, marks: m } = words(text, -5 + dx, y, i === 6 ? w * 0.386 : w, HIGH * (1 - i * 0.02));
    const s0 = all.length ? all.length : 0;
    all.push(...pts); const s1 = all.length;
    marks.push(...m.map((q) => ({ ...q, row: i, n: s0 + q.at + 2 })));
    if (i < 6) { // scratched out, right to left and back, and down to the next row
      const zig = []; const n = 7 + (i % 3);
      for (let k = 0; k <= n; k += 1) zig.push([lerp(4.7, -4.9, k / n) + (rnd() - 0.5) * 0.5 + (k % 2 ? 0.9 : 0), y + (k % 2 ? 2.3 + rnd() * 0.5 : -0.2 - rnd() * 0.5), 0.34 + 0.02 * k]);
      const back = [[-5.6, y + 0.9, 0.4], [0, y + 0.75 + rnd() * 0.4, 0.46], [4.9, y + 1.15, 0.42], [4.4, y + 0.3, 0.42], [-1, y + 0.55, 0.44], [-5.3, y - 0.3, 0.3], [-5.9, y - 1.9, 0.16]];
      all.push(...curve([pts[pts.length - 1], ...zig, ...back], 10).slice(1));
    }
    at.push([s0, s1, all.length]);
  }
  return { pts: all, marks, at };
}

// ---------- the knot ----------
export const K = [0, -39, 5.6];
export const LOOPS = 96, PER = 42;
const rot = (a, b, c) => { // a frame that keeps turning
  const [ca, sa, cb, sb, cc, sc] = [Math.cos(a), Math.sin(a), Math.cos(b), Math.sin(b), Math.cos(c), Math.sin(c)];
  return [[ca * cc - sa * cb * sc, sa * cc + ca * cb * sc, sb * sc], [-ca * sc - sa * cb * cc, -sa * sc + ca * cb * cc, sb * cc]];
};
export const knot = (() => {
  const out = [];
  let a = 0;
  for (let i = 0; i <= LOOPS * PER; i += 1) {
    const u = i / PER, f = u / LOOPS; a += Math.PI * 2 / PER * (0.92 + 0.16 * Math.sin(u * 0.7));
    const [e1, e2] = rot(u * 0.61 + vnoise(u * 0.4) * 2.4, u * 0.43 + vnoise(u * 0.3 + 40) * 2.2, u * 0.12);
    const r = Math.max(ss((f - 0.1) / 0.3) * 4.62, 5.0 * (0.12 + 0.88 * Math.pow(f, 0.4)) * (0.8 + 0.42 * vnoise(u * 1.1 + 9)));
    const ell = 0.94 + 0.12 * vnoise(u * 0.5 + 77);
    out.push([0, 1, 2].map((n) => r * (Math.cos(a) * e1[n] + Math.sin(a) * ell * e2[n]) + 0.9 * f * (vnoise(u * 2.3 + n * 31) - 0.5)));
  }
  return out;
})();
export const tail = (from) => curve([from, [from[0] + 1.6, from[1] - 0.3, 0.3], [2.6, -26.5, 0.2], [-2.6, -28.6, 0.2], [2.4, -31.2, 0.3], [0.4, -34, 1.6], [0, -37, 4.4], K], 40);

// ---------- the way out ----------
export const SIGN = { x: 17, y: -39.2, w: 11 };
export const STAIR = { x: 34, y: -39, w: 3.7, d: 4.4, h: [1.25, 2.5, 3.75, 5.0] };
export const LAP = { x: 60, y: -39, w: 17, z: 0.75 }; // left edge of the screen, its foot
LAP.h = LAP.w * 0.625;
export const PHONE = { x: 74.6, y: -48.5, w: 5.4, z: 0.35, lean: 0.14 };
PHONE.h = PHONE.w * 844 / 390;
export const onLap = (u, v, off = 0) => [LAP.x + u * LAP.w, LAP.y + off + (1 - v) * LAP.h * Math.sin(0.12), LAP.z + (1 - v) * LAP.h * Math.cos(0.12)];
export const onPhone = (u, v, off = 0) => [PHONE.x + (u - 0.5) * PHONE.w, PHONE.y + (1 - v) * PHONE.h * Math.sin(PHONE.lean) - off, PHONE.z + (1 - v) * PHONE.h * Math.cos(PHONE.lean)];
export const END = { x: 63, y: -72 };

export function out() {
  const p = [], at = {};
  const mark = (n) => { at[n] = p.length - 1; };
  const go = (pts, fine) => { const c = curve([p[p.length - 1], ...pts], fine); p.push(...c.slice(1)); };
  p.push([9.4, -45, 4.4]); mark('start');
  go([[11.4, -43.6, 2.7], [13.2, -40.6, 0.8], [15, SIGN.y + 0.02, 0.18]], 30);
  const V = [1.34, [[0, 0], [0.5, 0], [0.5, 0], [0.24, 1.05], [0, 2.1], [0, 2.1], [0.24, 1.05], [0.5, 0], [0.5, 0], [0.8, 1.05], [1.16, 2.1], [1.16, 2.1], [0.8, 1.05], [0.5, 0], [0.5, 0], [0.9, 0], [1.34, 0.16]]];
  const sign = words([V, ...'esper'], SIGN.x, SIGN.y, SIGN.w, SIGN.w / 7, 12);
  mark('sign0'); p.push(...sign.pts); mark('sign1');
  go([[30, -39.6, 0.2], [STAIR.x - 0.6, STAIR.y - 1.2, 0.2]], 20);
  // up the stairs: along each tread, straight up each riser
  STAIR.h.forEach((h, i) => {
    const x = STAIR.x + i * STAIR.w, y = STAIR.y - 1.2, z0 = i ? STAIR.h[i - 1] + 0.16 : 0.16;
    p.push([x - 0.14, y, z0]); mark(`step${i}`);
    p.push([x - 0.13, y, z0 + 0.1], [x - 0.13, y, h - 0.02], [x - 0.06, y, h + 0.12], [x + 0.06, y, h + 0.15], [x + STAIR.w - 0.3, y, h + 0.14]);
  });
  const e = onLap(0, 0.55), f = onLap(1, 0.59);
  go([[51.5, -40, 5.6], [55.5, e[1] - 0.5, e[2] + 0.1], [e[0] - 1, e[1], e[2]], e], 26); mark('lapIn');
  p.push([e[0] + 0.3, e[1] + 0.5, e[2]], [f[0] - 0.3, f[1] + 0.5, f[2]], f); mark('lapOut');
  const b = onPhone(0.5, 0.645, 0.34);
  go([[f[0] + 1.6, f[1] - 1, f[2] - 0.5], [f[0] + 2.4, -44, 3], [f[0] + 1.2, -50, 1.2], [76, -52, 2.4], [b[0], b[1] - 0.5, b[2] - 0.3], b], 26); mark('phone');
  // round both of them, once
  go([[73.6, -52.4, 4.4], [69.5, -54.5, 1.5], [61, -53, 1.2], [56.6, -46, 3.6], [57, -38, 9], [62, -33, 13.4], [72, -32, 13.6], [80.6, -37, 11], [82, -47, 7], [78, -54.4, 3], [69, -56.6, 0.8], [61, -57.4, 0.2], [59.8, -59.6, 0.2], [61.2, END.y + 11.05, 0.2]], 26); mark('chap0');
  const chap = words('Chapter 1', END.x, END.y + 11, 10, HIGH, 10); p.push(...chap.pts); mark('chap1');
  // the V of the logo
  go([[75, END.y + 10.6, 0.2], [76.8, END.y + 7.6, 0.2]], 18);
  const cx = END.x + 5;
  go([[76.4, END.y + 4.2, 0.2], [74.6, END.y + 3.4, 0.2], [cx + 4.4, END.y + 3.3, 0.2]], 18); mark('vee0');
  go([[cx + 3.35, END.y + 3.1, 0.2], [cx + 2.75, END.y + 2.1, 0.2], [cx + 0.62, END.y - 4.3, 0.2], [cx, END.y - 5, 0.2]], 22); mark('veeMid');
  go([[cx - 0.62, END.y - 4.3, 0.2], [cx - 2.75, END.y + 2.1, 0.2], [cx - 3.35, END.y + 3.1, 0.2], [cx - 4.4, END.y + 3.3, 0.2]], 22); mark('vee1');
  go([[cx - 6.6, END.y + 3, 0.2], [cx - 7.6, END.y, 0.2], [cx - 7.3, END.y - 6, 0.2], [cx - 6.2, END.y - 9.6, 0.2]], 20);
  const name = words([V, ...'esper'], END.x - 0.6, END.y - 10.4, 11, 11 / 7, 12); mark('name0'); p.push(...name.pts); mark('name1');
  go([[END.x + 13, END.y - 10.4, 0.2], [END.x + 30, END.y - 10.4, 0.2]], 24); mark('end');
  // even spacing, keeping the marks
  const cum = [0]; for (let i = 1; i < p.length; i += 1) cum.push(cum[i - 1] + dist(p[i - 1], p[i]));
  const s = Object.fromEntries(Object.entries(at).map(([k, i]) => [k, cum[Math.max(0, i)]]));
  return { pts: even(p, 0.075), s, step: 0.075, sign, chap, name, sun: [cx, END.y + 1.05, 0.12] };
}
export { smooth, LETTERS, R, dist };
