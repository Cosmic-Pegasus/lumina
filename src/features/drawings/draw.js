/** Small tools the drawings share. A drawing lives in a 640 x 400 box; a stroke is a list of [x, y]. */
export const W = 640;
export const H = 400;
export const TAU = Math.PI * 2;
const { sin, cos, sqrt, atan2, min, max } = Math;

export const mix = (a, b, u) => a + (b - a) * u;
export const mixAt = (p, q, u) => [mix(p[0], q[0], u), mix(p[1], q[1], u)];
export const clamp = (u) => min(1, max(0, u));
export const ease = (u) => clamp(u) ** 2 * (3 - 2 * clamp(u));
/** 0 to 1 and back, once every `s` seconds. */
export const swing = (t, s, from = 0) => 0.5 - 0.5 * cos(((t + from) * TAU) / s);
/** 0 to 1, then again, every `s` seconds. */
export const loop = (t, s, from = 0) => (((t / s + from) % 1) + 1) % 1;

export const times = (n, f) => Array.from({ length: n }, (_, i) => f(i));
export const curve = (n, f) => times(n + 1, (i) => f(i / n));
export const ring = (x, y, r, ry = r, n = 44) => curve(n, (u) => [x + r * cos(u * TAU), y + ry * sin(u * TAU)]);
export const box = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h], [x, y]];

/** The point a share `u` of the way along a stroke, by its real length. */
export function along(pts, u) {
  const steps = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let left = clamp(u) * steps.reduce((a, b) => a + b, 0);
  for (let i = 0; i < steps.length; i += 1) {
    if (left <= steps[i]) return mixAt(pts[i], pts[i + 1], steps[i] ? left / steps[i] : 0);
    left -= steps[i];
  }
  return pts[pts.length - 1];
}

/** A line with a head on its far end. */
export function arrow(p, q, head = 15) {
  const a = atan2(q[1] - p[1], q[0] - p[0]);
  const wing = (s) => [q[0] - head * cos(a + s * 0.5), q[1] - head * sin(a + s * 0.5)];
  return [p, q, wing(1), q, wing(-1)];
}

/** Turns a point in space about the upright axis, tips it towards the reader, and flattens it. */
export function space([x, y, z], turn, tip = 0.4, cx = W / 2, cy = H / 2) {
  const a = x * cos(turn) + z * sin(turn);
  const b = -x * sin(turn) + z * cos(turn);
  return [cx + a, cy + y * cos(tip) - b * sin(tip)];
}

/** A soft curve through a few points. */
export function smooth(pts, n = 8) {
  const at = (i) => pts[max(0, min(pts.length - 1, i))];
  return pts.slice(1).flatMap((_, i) =>
    times(n + (i === pts.length - 2 ? 1 : 0), (k) => {
      const u = k / n;
      return [0, 1].map((d) => {
        const [a, b, c, e] = [at(i - 1)[d], at(i)[d], at(i + 1)[d], at(i + 2)[d]];
        return 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - e) * u * u + (3 * b - a - 3 * c + e) * u ** 3);
      });
    })
  );
}

/** A two-part arm or leg from `p`. Angles are measured from straight down, forward is positive. */
export function limb([x, y], a, l1, b, l2) {
  const k = [x + l1 * sin(a), y + l1 * cos(a)];
  return [[x, y], k, [k[0] + l2 * sin(b), k[1] + l2 * cos(b)]];
}

/** The same limb, bent so that it ends at `q`. `side` picks which way the joint points. */
export function reach(p, q, l1, l2, side = 1) {
  const dx = q[0] - p[0];
  const dy = q[1] - p[1];
  const d = min(sqrt(dx * dx + dy * dy), l1 + l2 - 0.01) || 1;
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d);
  const h = side * sqrt(max(0, l1 * l1 - a * a));
  return [p, [p[0] + (a * dx - h * dy) / d, p[1] + (a * dy + h * dx) / d], q];
}

/** The curves on which the product of distances to two centres stays the same: one loop, or two when they are far apart. */
export function ovals(a, b, cx = W / 2, cy = H / 2) {
  const at = (r, th) => [cx + r * cos(th), cy + r * sin(th)];
  const root = (th) => sqrt(max(0, b ** 4 - a ** 4 * sin(2 * th) ** 2));
  if (b >= a) return [curve(90, (u) => at(sqrt(max(0, a * a * cos(2 * u * TAU) + root(u * TAU))), u * TAU))];
  const end = Math.asin((b / a) ** 2) / 2;
  const half = (sign, base) => (u) => {
    const th = end * sin(mix(-0.25, 0.25, u) * TAU) * sign;
    return at(sqrt(max(0, a * a * cos(2 * th) + sign * root(th))), base + th);
  };
  return [0, Math.PI].map((base) => [...curve(28, half(1, base)), ...curve(28, half(-1, base))]);
}
