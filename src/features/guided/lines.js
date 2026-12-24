/**
 * The line that keeps the student's place, drawn from the world of each subject in a single stroke:
 *   english      joined-up writing that says "one line at a time"
 *   physics      waves that quicken, and an atom where each part of the chapter begins
 *   chemistry    a carbon chain, and a benzene ring where each part begins
 *   mathematics  curves over an axis, and a rose curve where each part begins
 *   physical-education  a runner, frame after frame, and a winners' podium where each part begins
 * Every line is a list of points, so it can be cut into steps, ridden along, and shaken.
 */
import { LETTERS, smooth } from '../../components/journey/letters';

const { sin, cos, PI, min, max, hypot, round, abs } = Math;
const TAU = PI * 2;

const curve = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n));

/* ── Writing ── */

const SAYING = 'one line at a time ';

function writing(w, h) {
  const wide1 = [...SAYING].reduce((s, c) => s + LETTERS[c][0], 0) * 0.92;
  const high = min((h - 8) / 2.35, w / wide1 / 0.8); // a short line is written smaller
  const long = wide1 * high;
  const times = max(1, round(w / long));
  const kx = (w / times / long) * high * 0.92;
  const base = (h + high * 2.35) / 2;
  const pts = [];
  const marks = [];
  let x = 0;
  [...SAYING.repeat(times)].forEach((c) => {
    const [wide, p, extra] = LETTERS[c];
    const put = ([a, b]) => [x + (a + b * 0.16) * kx, base - b * high];
    smooth(p).forEach((q) => pts.push(put(q)));
    if (extra) {
      const [a, b, to, up] = extra;
      const [px, py] = put([a, b]);
      const end = to ? put([to, up]) : [px + 0.6, py - 0.4];
      marks.push({ x: px, d: `M${px.toFixed(1)} ${py.toFixed(1)}L${end[0].toFixed(1)} ${end[1].toFixed(1)}` });
    }
    x += wide * kx;
  });
  return { pts, marks };
}

/* ── The four others: a sign where a part begins, then a pattern as long as the part. Heights count up from the axis. ── */

const ring = (x, y, r) => `M${(x - r).toFixed(1)} ${y.toFixed(1)}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`;

const WORLDS = {
  physics: {
    axis: 0.5, sign: 1.15, unit: 0.36,
    // an orbit that turns as it goes round three times: in on the left, out on the right
    drawSign: (r) => curve(96, (t) => {
      const a = PI + t * 3 * TAU;
      const turn = t * PI;
      const [x, y] = [r * cos(a), r * 0.36 * sin(a)];
      return [r + x * cos(turn) - y * sin(turn), x * sin(turn) + y * cos(turn)];
    }),
    signMarks: (x, y, r) => [ring(x + r, y, r * 0.1)],
    // long slow waves first, short quick ones after
    drawUnits: (long, n, h) => curve(max(16, round(n * 14)), (t) => [long * t, h * 0.4 * sin(t * PI) ** 0.6 * sin(TAU * n * (0.6 * t + 0.4 * t * t))]),
  },
  chemistry: {
    axis: 0.5, sign: 0.94, unit: 0.62,
    drawSign: (r) => [180, 120, 60, 0, -60, -120, -180, -240, -300, -360].map((a) => [r + r * cos((a * PI) / 180), r * sin((a * PI) / 180)]),
    signMarks: (x, y, r) => [ring(x + r, y, r * 0.52)],
    // two bonds to a unit, and now and then a branch that ends in another atom
    drawUnits: (long, n, h, mark) => {
      const s = long / n;
      const up = h * 0.15;
      const out = [[0, 0]];
      for (let i = 0; i < n; i += 1) {
        out.push([s * (i + 0.25), up]);
        if (i % 3 === 1) {
          out.push([s * (i + 0.25), h * 0.42], [s * (i + 0.25), up]);
          mark(s * (i + 0.25), h * 0.42, h * 0.055);
        }
        out.push([s * (i + 0.75), -up]);
        if (i % 3 === 2) out.push([s * (i + 0.75), -h * 0.4], [s * (i + 0.75), -up]);
      }
      return [...out, [long, 0]];
    },
  },
  mathematics: {
    axis: 0.5, sign: 0.98, unit: 0.62,
    // rose curves: four petals, eight, then three
    drawSign: (r, i) => {
      const [k, turn, all] = [[2, 0, TAU], [4, 0, TAU], [3, PI / 2, PI]][i % 3];
      const rose = curve(k === 4 ? 128 : 72, (t) => {
        const a = t * all;
        const far = r * sin(k * a);
        return k === 3 ? [r - far * sin(a - turn), -far * cos(a - turn)] : [r + far * cos(a), far * sin(a)];
      });
      return [[0, 0], ...rose, [2 * r, 0]];
    },
    // a bell curve, then the hops of a ball, each lower than the last
    drawUnits: (long, n, h) => {
      const s = long / n;
      return Array.from({ length: n }, (_, i) => curve(16, (t) => [
        s * (i + t),
        i % 4 === 0 ? h * 0.42 * Math.exp(-(((t - 0.5) * 5.2) ** 2) / 2) * (1 - (2 * t - 1) ** 12) : h * 0.44 * 0.74 ** (i % 4) * 4 * t * (1 - t),
      ])).flat();
    },
  },
  'physical-education': {
    axis: 0, sign: 0.96, unit: 0.62,
    drawSign: (r) => {
      const [low, top] = [r * 0.42, r * 0.7];
      const q = ([x, y]) => [r + x * r, top + y * r];
      const head = curve(10, (t) => [0.13 * sin(PI + t * TAU), 0.93 + 0.13 * cos(PI + t * TAU)]);
      const winner = [[-0.17, 0], [0, 0.42], [0.17, 0], [0, 0.42], [0, 0.74], [-0.36, 1.1], [0, 0.74], [0.36, 1.1], [0, 0.74], ...head, [0, 0.42], [0.17, 0]].map(q);
      return [[0, 0], [r * 0.08, 0], [r * 0.08, low], [r * 0.68, low], [r * 0.68, 0], [r * 0.68, top], ...winner, [r * 1.32, top], [r * 1.32, 0], [r * 1.32, low * 0.7], [r * 1.92, low * 0.7], [r * 1.92, 0], [r * 2, 0]];
    },
    drawUnits: (long, n, h, mark, group) => {
      const s = long / n;
      return Array.from({ length: n }, (_, i) => [[s * i, 0], ...runner((((i + group * 2 + 1) % 6) / 6) * TAU, h * 0.9).map(([x, y]) => [s * (i + 0.5) + x, y]), [s * (i + 1), 0]]).flat();
    },
  },
};

/** One frame of a run, drawn without lifting the pen: up the standing leg, out to the other, and round the head. */
export function runner(phase, h) {
  const leg = (p) => {
    const thigh = 0.12 + 0.72 * sin(p);
    const shin = thigh - 0.18 - 1.15 * max(0, cos(p)) ** 1.2 - 0.2 * max(0, -sin(p));
    const knee = [0.24 * sin(thigh), -0.24 * cos(thigh)];
    return [knee, [knee[0] + 0.25 * sin(shin), knee[1] - 0.25 * cos(shin)]];
  };
  const arm = (p) => {
    const up = 0.75 * sin(p);
    const elbow = [0.1 + 0.15 * sin(up), 0.3 - 0.15 * cos(up)];
    return [elbow, [elbow[0] + 0.14 * sin(up + 1.5), elbow[1] - 0.14 * cos(up + 1.5)]];
  };
  let [one, two] = [leg(phase), leg(phase + PI)];
  if (two[1][1] < one[1][1]) [one, two] = [two, one]; // the lower foot is the one that stands
  const hip = [0, 0];
  const neck = [0.1, 0.32];
  const swing = one === two ? 0 : phase;
  const [a, b] = [arm(swing + PI), arm(swing)];
  const head = curve(10, (t) => [neck[0] + 0.035 + 0.085 * sin(PI + t * TAU + 0.35), neck[1] + 0.1 + 0.085 * cos(PI + t * TAU + 0.35)]);
  const path = [one[1], one[0], hip, two[0], two[1], two[0], hip, neck, a[0], a[1], a[0], neck, b[0], b[1], b[0], neck, ...head, neck, hip, one[0], one[1]];
  const floor = one[1][1];
  return path.map(([x, y]) => [x * h, (y - floor) * h]);
}

/** A list of points cut into equal lengths. */
function cut(pts, n) {
  const far = [0];
  for (let i = 1; i < pts.length; i += 1) far.push(far[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const each = far[far.length - 1] / n || 1;
  const pieces = Array.from({ length: n }, () => []);
  let k = 0;
  pieces[0].push(pts[0]);
  for (let i = 1; i < pts.length; i += 1) {
    while (k < n - 1 && far[i] > each * (k + 1)) {
      const t = (each * (k + 1) - far[i - 1]) / (far[i] - far[i - 1]);
      const p = [pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t];
      pieces[k].push(p);
      k += 1;
      pieces[k].push(p);
    }
    pieces[k].push(pts[i]);
  }
  return pieces;
}

/**
 * The whole line. starts: the steps where the parts of the chapter begin.
 * → { steps: [points of each step], marks: [{ x, d }], signs: [{ x, y, r }], signOf: which sign each part has, axis, w, h }
 */
export function drawLine(subject, n, w, h, starts = [0]) {
  const world = WORLDS[subject];
  if (!world) {
    const { pts, marks } = writing(w, h);
    const pieces = cut(pts, n);
    const from = starts.map((s) => ({ x: (w * s) / n, y: h * 0.5, r: h * 0.4 }));
    return { steps: pieces, marks, signs: from, signOf: starts.map((_, i) => i), axis: h - 6, w, h };
  }
  const tall = h - 5;
  const axis = h - 2.5 - tall * world.axis;
  const steps = [];
  const marks = [];
  const signs = [];
  // parts too short for a sign of their own share one with the part after them
  const own = [];
  const signOf = starts.map((from) => {
    if (!own.length || ((from - own[own.length - 1]) * w) / n >= world.sign * tall * 2.3) own.push(from);
    return own.length - 1;
  });
  if (own.length > 1 && ((n - own[own.length - 1]) * w) / n < world.sign * tall * 1.6) own.pop();
  own.forEach((from, i) => {
    const to = own[i + 1] ?? n;
    const x0 = (w * from) / n;
    const room = (w * (to - from)) / n;
    const r = min(world.sign * tall, room * 0.62) / 2;
    const rest = room - 2 * r;
    const units = max(1, round(rest / (world.unit * tall)));
    const size = min(tall, (rest / units / world.unit) * 1.15); // narrow units are drawn smaller, not squeezed
    const put = (dx) => ([x, y]) => [x0 + dx + x, axis - y];
    const sign = world.drawSign(r, i).map(put(0));
    const found = [];
    const body = world.drawUnits(rest, units, size, (x, y, big) => found.push({ x: x0 + 2 * r + x, d: ring(x0 + 2 * r + x, axis - y - big, big) }), i).map(put(2 * r));
    const pieces = cut([...sign, ...body], to - from);
    steps.push(...pieces);
    (world.signMarks?.(x0, axis, r) || []).forEach((d) => marks.push({ x: x0 + 2 * r, d }));
    marks.push(...found);
    signs.push({ x: x0 + r, y: axis, r });
  });
  return { steps, marks, signs, signOf: signOf.map((k) => min(k, signs.length - 1)), axis, w, h };
}

/**
 * How high the rider goes at x. It follows the shapes of the line with the small ones ironed out, as a hand does: long
 * waves and hills stay, and the loops of a letter or the petals of a rose become one gentle rise.
 */
export function followed(line, x) {
  if (!line.way) {
    const n = max(1, Math.ceil(line.w));
    const sum = new Array(n + 1).fill(0);
    const ink = new Array(n + 1).fill(0);
    line.steps.forEach((p) => p.forEach((q, i) => {
      if (!i) return;
      const [a, b] = p[i - 1];
      const long = hypot(q[0] - a, q[1] - b);
      const bits = max(1, Math.ceil(long));
      for (let k = 0; k < bits; k += 1) {
        const t = (k + 0.5) / bits;
        const at = min(n, max(0, round(a + (q[0] - a) * t)));
        sum[at] += ((b + (q[1] - b) * t) * long) / bits;
        ink[at] += long / bits;
      }
    }));
    let last = line.axis;
    const rough = sum.map((s, i) => { if (ink[i]) last = s / ink[i]; return last; });
    const wide = 11;
    line.way = rough.map((_, i) => {
      let [all, weight] = [0, 0];
      for (let k = -3 * wide; k <= 3 * wide; k += 1) {
        const g = Math.exp(-((k / wide) ** 2) / 2);
        all += rough[min(n, max(0, i + k))] * g;
        weight += g;
      }
      return all / weight;
    });
  }
  const at = min(line.way.length - 1.001, max(0, x));
  const k = Math.floor(at);
  return line.way[k] + (line.way[k + 1] - line.way[k]) * (at - k);
}

export const asPath = (p, fine = 1) => (p.length ? `M${p.map(([x, y]) => `${x.toFixed(fine)} ${y.toFixed(fine)}`).join('L')}` : '');

/** How each line moves when it is touched. t runs from 0 to 1 and the movement runs down the line from left to right. */
export function shake(subject, { axis, w, h }, t) {
  const near = (x) => min(1, max(0, t * 1.7 - (0.7 * x) / w));
  const swell = (u) => sin(PI * u);
  return {
    // the wind goes through the writing
    english: ([x, y]) => { const u = near(x); return [x + swell(u) * (axis - y) * 0.42 * sin(u * TAU), y]; },
    // a plucked string
    physics: ([x, y]) => [x, axis + (y - axis) * cos(near(x) * 2 * TAU)],
    // the bonds stretch and close
    chemistry: ([x, y]) => { const u = near(x); return [x, axis + (y - axis) * (1 + 0.42 * swell(u) * sin(u * 3 * TAU))]; },
    // f(x) becomes minus f(x), and comes back
    mathematics: ([x, y]) => [x, axis + (y - axis) * cos(near(x) * TAU)],
    // the wave that goes round a stadium
    'physical-education': ([x, y]) => [x, y - swell(near(x)) ** 2 * h * 0.24 * min(1, abs(axis - y) / (h * 0.3))],
  }[subject] || (([x, y]) => [x, y]);
}
