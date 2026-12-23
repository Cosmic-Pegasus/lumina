import { pointsOf } from '../../components/lines';
import { WRITTEN } from './written';
import { W, H, TAU, along, arrow, box, clamp, curve, ease, limb, loop, mix, mixAt, ovals, reach, ring, smooth, space, swing, times } from './draw';

/**
 * One moving drawing for every chapter, keyed by its id. Each takes the time in seconds and gives back strokes:
 * `bold` in the subject's line colour, `fine` faint behind it, and `dots`.
 */
const { sin, cos, PI, exp, abs, sqrt, floor, max, min } = Math;
const CX = W / 2;
const CY = H / 2;

const physics = {
  // Equal-potential curves around two charges that drift apart and together
  'electrostatic-potential': (t) => {
    const a = 118 + 42 * sin(t * 0.7);
    return {
      bold: ovals(a, 128),
      fine: [46, 74, 101, 156, 184].flatMap((b) => ovals(a, b)),
      dots: [[CX - a, CY], [CX + a, CY]],
    };
  },
  'current-electricity': (t) => {
    const wire = [[300, 340], [110, 340], [110, 110], [210, 110], ...times(9, (i) => [226 + i * 23.5, i % 2 ? 78 : 142]), [430, 110], [530, 110], [530, 340], [340, 340]];
    const glow = 10 + 8 * swing(t, 2.2);
    return {
      bold: [wire, [[300, 304], [300, 376]], [[340, 322], [340, 358]]],
      fine: times(7, (i) => {
        const a = PI + ((i + 0.5) / 7) * PI;
        return [[CX + 128 * cos(a), 92 + 62 * sin(a)], [CX + (128 + glow * 1.6) * cos(a), 92 + (62 + glow * 1.6) * sin(a)]];
      }),
      dots: times(12, (i) => along(wire, loop(t, 14, i / 12))),
    };
  },
  'moving-charges': (t) => {
    const at = (u) => [70 + u * 490 + 24 * cos(u * TAU * 5), CY + 96 * sin(u * TAU * 5)];
    const u = 0.3 + 0.7 * loop(t, 8);
    return {
      bold: [curve(150, (k) => at(k * u))],
      fine: [60, 130, 200, 270, 340].map((y) => arrow([24, y], [616, y], 13)),
      dots: [at(u)],
    };
  },
  'magnetism-matter': (t) => {
    const turn = 0.3 * sin(t * 0.8);
    const spin = ([x, y]) => [CX + x * cos(turn) - y * sin(turn), CY + x * sin(turn) + y * cos(turn)];
    const field = (l, s) => curve(40, (u) => spin([s * l * sin(u * PI) ** 3, -l * sin(u * PI) ** 2 * cos(u * PI)]));
    const loops = [110, 165, 225, 290].flatMap((l) => [field(l, 1), field(l, -1)]);
    return {
      bold: [box(-19, -62, 38, 124).map(spin), [[-19, 0], [19, 0]].map(spin), loops[4], loops[5]],
      fine: loops.filter((_, i) => i !== 4 && i !== 5),
      dots: loops.slice(2).flatMap((l, i) => [along(l, loop(t, 6, i * 0.17))]),
    };
  },
  'electromagnetic-induction': (t) => {
    const x = CX + 200 * sin(t * 1.3);
    const push = cos(t * 1.3);
    const coil = curve(150, (u) => [210 + u * 220 - 24 * sin(u * TAU * 6), 150 - 84 * cos(u * TAU * 6)]);
    return {
      bold: [[[286, 350], [210, 350], [210, 66], ...coil, [430, 350], [354, 350]], arrow([CX, 366], [CX + 30 * sin(push), 366 - 34 * cos(push)], 9)],
      fine: [ring(CX, 350, 34), box(x - 62, 128, 124, 44), [[x, 128], [x, 172]]],
      dots: [],
    };
  },
  'alternating-current': (t) => {
    const a = t * 1.5;
    const tip = [140 + 108 * cos(a), CY - 108 * sin(a)];
    const wave = curve(110, (u) => [292 + u * 336, CY - 108 * sin(a - u * TAU * 1.35)]);
    return { bold: [wave, [[140, CY], tip]], fine: [ring(140, CY, 108), [tip, wave[0]], [[14, CY], [628, CY]]], dots: [tip, wave[0]] };
  },
  'em-waves': (t) => {
    const s = (u) => sin(u * TAU * 2 - t * 1.8) * (0.35 + 0.65 * sin(u * PI));
    const axis = (u) => [36 + u * 568, 226 - u * 44];
    const up = (u) => [axis(u)[0], axis(u)[1] - 128 * s(u)];
    const side = (u) => [axis(u)[0] - 58 * s(u), axis(u)[1] + 62 * s(u)];
    return {
      bold: [curve(110, up), curve(110, side)],
      fine: [arrow(axis(0), axis(1.03)), ...times(27, (i) => [axis(i / 26), up(i / 26)]), ...times(27, (i) => [axis(i / 26), side(i / 26)])],
      dots: [],
    };
  },
  'ray-optics': (t) => {
    const f = mix(135, 235, swing(t, 6));
    const fat = 4600 / f;
    const face = (s) => curve(26, (u) => [CX + s * fat * (1 - (2 * u - 1) ** 2), 40 + 320 * u]);
    const rays = [80, 120, 160, 240, 280, 320].map((y) => [[24, y], [CX, y], [616, CY + ((y - CY) * (f - 296)) / f]]);
    return {
      bold: [face(-1), face(1)],
      fine: [...rays, [[24, CY], [616, CY]]],
      dots: [...rays.map((r) => along(r, loop(t, 3.4))), [CX + f, CY]],
    };
  },
  'wave-optics': (t) => {
    const slits = [CY - 46, CY + 46];
    const fan = (y) => times(9, (i) => {
      const r = (i + loop(t, 1.5)) * 42 + 4;
      const wide = min(1.35, Math.asin(min(1, 176 / r)));
      return curve(26, (u) => [140 + r * cos(mix(-wide, wide, u)), y + r * sin(mix(-wide, wide, u))]);
    });
    const light = curve(130, (u) => {
      const y = mix(14, 386, u);
      return [612 - 84 * cos(((y - CY) * PI) / 62 ) ** 2 * exp(-(((y - CY) / 150) ** 2)), y];
    });
    return { bold: [[[140, 14], [140, slits[0] - 13]], [[140, slits[0] + 13], [140, slits[1] - 13]], [[140, slits[1] + 13], [140, 386]], light], fine: slits.flatMap(fan), dots: [] };
  },
  'dual-nature': (t) => {
    const packet = (from) => {
      const u = loop(t, 3.6, from);
      const go = u / 0.55;
      if (go > 1) return null;
      const c = go * 330 - 10;
      return curve(60, (k) => {
        const s = c + (k - 0.5) * 120;
        const w = 38 * exp(-(((k - 0.5) * 4.2) ** 2)) * sin(k * TAU * 5);
        return [44 + s * 0.8 + w * 0.6, 40 + s * 0.6 - w * 0.8];
      });
    };
    const out = (from, dy) => {
      const u = (loop(t, 3.6, from) - 0.52) / 0.48;
      return u < 0 ? null : [320 + u * 300, 240 - dy * u + 60 * u * u];
    };
    const starts = [0, 0.33, 0.66];
    return {
      bold: [[[322, 60], [322, 372]], ...starts.map(packet).filter(Boolean)],
      fine: [box(322, 60, 26, 312), ...times(12, (i) => [[322, 88 + i * 26], [348, 62 + i * 26]])],
      dots: starts.map((s, i) => out(s, 150 + i * 60)).filter(Boolean),
    };
  },
  // An electron drops from the third orbit to the first and lets a photon go
  atoms: (t) => {
    const u = loop(t, 6);
    const radii = [58, 112, 182];
    const r = u < 0.5 ? radii[2] : u < 0.58 ? mix(radii[2], radii[0], ease((u - 0.5) / 0.08)) : u < 0.9 ? radii[0] : mix(radii[0], radii[2], ease((u - 0.9) / 0.1));
    const at = (s) => t * 1.1 - s;
    const x = CX + (u - 0.54) * 1500;
    const photon = u > 0.54 && x < W - 40 ? [curve(50, (k) => [x + (k - 0.5) * 110, CY - 24 * exp(-(((k - 0.5) * 4.4) ** 2)) * sin(k * TAU * 4)])] : [];
    return {
      bold: [curve(40, (k) => [CX + r * cos(at(1.5 - k * 1.5)), CY + r * sin(at(1.5 - k * 1.5))]), ...photon],
      fine: radii.map((q) => ring(CX, CY, q, q, 72)),
      dots: [[CX, CY], [CX + r * cos(at(0)), CY + r * sin(at(0))]],
    };
  },
  // A nucleus stretches like a drop of liquid until it is two
  nuclei: (t) => {
    const u = ease(swing(t, 8) * 1.15);
    const a = 166 * u;
    const b = 118 + 14 * u;
    const bits = (s) => times(11, (i) => {
      const r = 20 * sqrt(i) + 3 * sin(t * 3 + i * 2);
      return ring(CX + s * (a * 0.97 + 34 * (1 - u)) + r * cos(i * 2.4 + t * 0.2), CY + r * sin(i * 2.4 + t * 0.2), 11, 11, 14);
    });
    const free = clamp((u - 0.75) * 4);
    return { bold: ovals(a, b), fine: [...bits(-1), ...bits(1)], dots: free > 0 ? [[CX, CY - free * 130], [CX + free * 24, CY + free * 140], [CX - free * 30, CY + free * 110]] : [] };
  },
  semiconductor: (t) => {
    const step = mix(96, 40, swing(t, 7));
    const band = (y) => (x) => y + step * (0.5 - ease((x - 230) / 180));
    const up = band(120);
    const low = band(286);
    const at = (f, u) => [mix(20, 620, u), f(mix(20, 620, u))];
    return {
      bold: [up, low].map((f) => curve(70, (u) => at(f, u))),
      fine: [[[230, 24], [230, 376]], [[410, 24], [410, 376]], ...times(7, (i) => ring(...at((x) => low(x) + 17, 1 - loop(t, 9, i / 7)), 8, 8, 18))],
      dots: times(7, (i) => at((x) => up(x) - 15, loop(t, 9, i / 7))),
    };
  },
};

/** A flat ring of six carbons. */
const hexagon = (x, y, r) => times(7, (i) => [x + r * cos((i * TAU) / 6 + PI / 6), y + r * sin((i * TAU) / 6 + PI / 6)]);

const chemistry = {
  electrochemistry: (t) => {
    const cup = (x) => [[x, 168], [x, 362], [x + 176, 362], [x + 176, 168]];
    const water = (x, s) => curve(24, (u) => [x + u * 176, 214 + 4 * sin(u * TAU * 1.5 + t * 1.6 * s)]);
    const wire = [[150, 330], [150, 60], [490, 60], [490, 330]];
    return {
      bold: [wire, smooth([[240, 320], [240, 190], [262, 132], [320, 118], [378, 132], [400, 190], [400, 320]])],
      fine: [cup(92), cup(372), water(92, 1), water(372, -1), ring(CX, 60, 27), arrow([CX, 74], [CX + 15 * sin(0.5 + 0.2 * sin(t * 2)), 74 - 30 * cos(0.5)], 7)],
      dots: times(7, (i) => along(wire, loop(t, 7, i / 7))).filter(([x]) => abs(x - CX) > 30),
    };
  },
  // Some molecules clear the hill, some roll back
  'chemical-kinetics': (t) => {
    const hill = (k) => (x) => 274 - k * exp(-(((x - 300) / 86) ** 2)) + 62 * ease((x - 250) / 220);
    const top = hill(206);
    const over = mix(30, 612, loop(t, 5));
    const back = mix(30, 236, swing(t, 4.4));
    const low = hill(mix(112, 146, swing(t, 6)));
    return {
      bold: [curve(90, (u) => [20 + u * 600, top(20 + u * 600)])],
      fine: [curve(70, (u) => [20 + u * 600, low(20 + u * 600)]), arrow([20, 386], [20, 24]), arrow([20, 386], [620, 386])],
      dots: [[over, top(over) - 13], [back, top(back) - 13]],
    };
  },
  'coordination-compounds': (t) => {
    const r = 156;
    const tops = [[r, 0, 0], [0, 0, r], [-r, 0, 0], [0, 0, -r]].map((p) => space(p, t * 0.5, 0.42));
    const [n, s] = [space([0, -r * 1.08, 0], 0, 0.42), space([0, r * 1.08, 0], 0, 0.42)];
    return { bold: [[...tops, tops[0]], ...tops.map((p) => [n, p, s])], fine: [...tops, n, s].map((p) => [[CX, CY], p]), dots: [[CX, CY], ...tops, n, s] };
  },
  // Phenol and an alcohol held by a hydrogen bond
  'alcohols-phenols': (t) => {
    const s = 9 * sin(t * 1.7);
    const o = [318, 142 + s * 0.4];
    const h = [372 + s, 176];
    const o2 = [470 - s, 216];
    return {
      bold: [hexagon(178, 222, 92), [[257.7, 176], o, h], [o2, [530, 172], [592, 210]], [o2, [462 - s, 278]]],
      fine: [ring(178, 222, 56)],
      dots: [o, o2, ...times(4, (i) => mixAt(h, o2, 0.22 + i * 0.18))],
      small: 4,
    };
  },
  // A nucleophile comes in, and the flat carbonyl carbon folds away from it
  'aldehydes-ketones': (t) => {
    const u = ease(swing(t, 5.5) * 1.1);
    const c = [CX - 20, 214];
    const o = [c[0] - 62 * u, c[1] - 138 + 14 * u];
    const n = mixAt([590, 66], [c[0] + 122, c[1] - 62], u);
    const off = (p, d) => [p[0] + d * cos(0.42 * u), p[1] - d * sin(0.42 * u)];
    return {
      bold: [[off(c, -8), off(o, -8)], ...(u < 0.96 ? [[mixAt(off(c, 8), off(o, 8), u * 0.5), mixAt(off(o, 8), off(c, 8), u * 0.5)]] : []), [[c[0] - 214, c[1] + 26 + 30 * u], [c[0] - 118, c[1] + 70 - 10 * u], c, [c[0] + 118 - 62 * u, c[1] + 70 + 44 * u], [c[0] + 214 - 62 * u, c[1] + 26 + 66 * u]]],
      fine: [ring(...o, 24), ring(...n, 24), curve(20, (k) => { const m = mixAt(n, c, 0.2 + k * 0.62); return [m[0], m[1] - 34 * sin(k * PI)]; })],
      dots: [o, n, c],
    };
  },
  // The three bonds of an amine turn inside out like an umbrella
  amines: (t) => {
    const k = sin(t * 1.4);
    const lift = 58 * (abs(k) > 0.6 ? Math.sign(k) : k / 0.6);
    const n = [0, -lift, 0];
    const ends = times(3, (i) => [138 * cos((i * TAU) / 3), lift * 0.8, 138 * sin((i * TAU) / 3)]);
    const at = (p) => space(p, t * 0.35, 0.36, CX, CY);
    const up = Math.sign(lift) * max(0.12, abs(lift) / 58);
    const lobe = curve(40, (u) => at([44 * sin(u * TAU) * sin(u * PI), -lift - up * 112 * sin(u * PI), 0]));
    return { bold: ends.map((e) => [at(n), at(e)]), fine: [[...ends, ends[0]].map(at), lobe], dots: [at(n), ...ends.map(at)] };
  },
  biomolecules: (t) => {
    const strand = (s) => (u) => [24 + u * 592, CY + 104 * sin(u * TAU * 1.6 + t * 0.9 + s)];
    const [a, b] = [strand(0), strand(PI * 0.86)];
    return { bold: [curve(110, a), curve(110, b)], fine: times(25, (i) => [a((i + 0.5) / 25), b((i + 0.5) / 25)]), dots: [] };
  },
};

/** A graph's axes with arrow heads. */
const axes = (x, y, l = 24, r = 616, top = 18, end = 384) => [arrow([l, y], [r, y], 11), arrow([x, end], [x, top], 11)];

const maths = {
  'relations-functions': (t) => {
    const maps = [[0, 2, 1, 4, 3], [2, 0, 3, 1, 4], [1, 1, 3, 3, 4], [4, 3, 0, 2, 1]];
    const i = floor(t / 2.6) % maps.length;
    const u = ease(((t % 2.6) / 2.6) * 3 - 1.4);
    const row = (k) => 72 + k * 64;
    const ends = maps[i].map((m, k) => [478, mix(row(m), row(maps[(i + 1) % maps.length][k]), u)]);
    return {
      bold: ends.map((e, k) => curve(26, (v) => [mix(162, 478, v), mix(row(k), e[1], ease(v))])),
      fine: [ring(162, CY, 82, 186, 60), ring(478, CY, 82, 186, 60)],
      dots: [...ends.map((_, k) => [162, row(k)]), ...times(5, (k) => [478, row(k)])],
    };
  },
  // The sine curve turns over the line y = x and becomes its inverse
  'inverse-trig': (t) => {
    const k = cos(t * 0.9);
    const s = 104;
    const flip = (x, y) => {
      const along45 = (x + y) / 2;
      const off = ((x - y) / 2) * k;
      return [CX + s * (along45 + off), CY - s * (along45 - off)];
    };
    return {
      bold: [curve(60, (u) => flip((u - 0.5) * PI, sin((u - 0.5) * PI)))],
      fine: [...axes(CX, CY), [[CX - 180, CY + 180], [CX + 180, CY - 180]], curve(110, (u) => [28 + u * 584, CY - s * sin((28 + u * 584 - CX) / s)])],
      dots: [flip(-PI / 2, -1), flip(PI / 2, 1)],
    };
  },
  // A grid carried along by the matrix that acts on it
  matrices: (t) => {
    const a = 0.42 * sin(t * 0.7);
    const k = 0.5 * sin(t * 0.47 + 1);
    const g = 1 + 0.2 * sin(t * 0.9);
    const go = (x, y) => [CX + 52 * (x * g * cos(a) + y * (k - sin(a))), CY - 52 * (x * sin(a) + y * cos(a))];
    return {
      bold: [arrow(go(0, 0), go(2, 0), 18), arrow(go(0, 0), go(0, 2), 18)],
      fine: [...times(9, (i) => [go(i - 4, -3), go(i - 4, 3)]), ...times(7, (i) => [go(-4, i - 3), go(4, i - 3)])],
      dots: times(15, (i) => go((i % 5) * 2 - 4, floor(i / 5) * 2 - 2)),
      small: 1,
    };
  },
  // The box three rows span: lean it and its volume changes
  determinants: (t) => {
    const lean = 0.9 * sin(t * 0.8);
    const tall = 170 + 60 * sin(t * 0.6);
    const [a, b, c] = [[170, 0, 0], [30, 0, 150], [70 * lean, -tall, 40 * lean]];
    const at = (i, j, k) => space([0, 1, 2].map((d) => (i - 0.5) * a[d] + (j - 0.5) * b[d] + (k - 0.5) * c[d]), 0.6 + 0.25 * sin(t * 0.4), 0.42);
    const o = at(0, 0, 0);
    return {
      bold: [arrow(o, at(1, 0, 0), 17), arrow(o, at(0, 1, 0), 17), arrow(o, at(0, 0, 1), 17)],
      fine: [[at(1, 0, 0), at(1, 1, 0), at(0, 1, 0)], [at(0, 0, 1), at(1, 0, 1), at(1, 1, 1), at(0, 1, 1), at(0, 0, 1)], ...[[1, 0], [1, 1], [0, 1]].map(([i, j]) => [at(i, j, 0), at(i, j, 1)]), ...times(9, (i) => [at((i + 1) / 10, 0, 0), at((i + 1) / 10, 0, 1)])],
      dots: [o],
    };
  },
  // Two pieces of a curve slide until there is no gap left
  'continuity-differentiability': (t) => {
    const gap = 112 * (1 - ease(swing(t, 6) * 1.35));
    const f = (x) => CY + 10 - 70 * sin((x - CX) / 92) - (x - CX) * 0.12;
    const right = (x) => f(x) - gap;
    const m = 0.12 + 70 / 92;
    const touch = gap < 1 ? 1 : 0;
    return {
      bold: [curve(50, (u) => [mix(36, CX - (gap > 9 ? 8 : 0), u), f(mix(36, CX, u))]), curve(50, (u) => [mix(CX, 604, u), right(mix(CX, 604, u))])],
      fine: [...axes(70, 352), [[CX, 352], [CX, f(CX) - gap]], ...(gap > 9 ? [ring(CX, f(CX), 8, 8, 18)] : []), ...(touch ? [[[CX - 150, f(CX) + 150 * m], [CX + 150, f(CX) - 150 * m]]] : [])],
      dots: [[CX, f(CX) - gap]],
    };
  },
  // A tangent rides the curve and lies flat at each turning point
  'applications-derivatives': (t) => {
    const f = (x) => 210 - 104 * sin((x - 60) / 82) * (1 - (x - 60) / 1100);
    const x = mix(76, 588, swing(t, 11));
    const m = (f(x + 1) - f(x - 1)) / 2;
    const d = 104 / sqrt(1 + m * m);
    const tops = [60 + 82 * (PI / 2) - 6, 60 + 82 * PI * 1.5 - 6];
    return {
      bold: [curve(110, (u) => [28 + u * 584, f(28 + u * 584)]), [[x - d, f(x) - m * d], [x + d, f(x) + m * d]]],
      fine: [...axes(44, 362), ...tops.map((k) => [[k, 362], [k, f(k)]]), [[x, 362], [x, f(x)]]],
      dots: [[x, f(x)]],
    };
  },
  // Thin strips fill the space between a line and a parabola
  'application-of-integrals': (t) => {
    const low = (x) => 352 - ((x - 60) / 520) ** 2 * 312;
    const top = (x) => 352 - ((x - 60) / 520) * 312;
    const n = 30;
    const full = clamp(swing(t, 7) * 1.25) * n;
    return {
      bold: [curve(60, (u) => [mix(36, 606, u), low(mix(36, 606, u))]), [[36, top(36)], [606, top(606)]]],
      fine: [...axes(60, 352), ...times(n, (i) => { const x = 60 + ((i + 0.5) / n) * 520; const g = clamp(full - i); return [[x, low(x)], [x, mix(low(x), top(x), g)]]; })],
      dots: [[60, 352], [580, 40]],
    };
  },
  // Every short line is a slope; a solution is any curve that follows them
  'differential-equations': (t) => {
    const slope = (x, y) => 1.1 * cos(x * 1.15) - 0.42 * y;
    const at = (x, y) => [CX + x * 62, CY - y * 62];
    const path = (y0) => {
      let y = y0;
      return times(96, (i) => {
        const p = at(-4.8 + i * 0.1, y);
        y += slope(-4.8 + i * 0.1, y) * 0.1;
        return p;
      });
    };
    const main = path(2.6 * sin(t * 0.7));
    return {
      bold: [main],
      fine: times(17 * 10, (i) => {
        const x = -4.8 + (i % 17) * 0.6;
        const y = 2.7 - floor(i / 17) * 0.6;
        const a = Math.atan(slope(x, y));
        const [px, py] = at(x, y);
        return [[px - 10 * cos(a), py + 10 * sin(a)], [px + 10 * cos(a), py - 10 * sin(a)]];
      }),
      dots: [main[0], along(main, loop(t, 6))],
    };
  },
  'vector-algebra': (t) => {
    const o = [170, 318];
    const a = [250 * cos(0.1 + 0.16 * sin(t * 0.8)), -250 * sin(0.1 + 0.16 * sin(t * 0.8))];
    const q = 1.15 + 0.38 * sin(t * 0.6 + 1);
    const b = [196 * cos(q), -196 * sin(q)];
    const to = (v) => [o[0] + v[0], o[1] + v[1]];
    const sum = to([a[0] + b[0], a[1] + b[1]]);
    return {
      bold: [arrow(o, to(a), 19), arrow(o, to(b), 19), arrow(o, sum, 19)],
      fine: [[to(a), sum], [to(b), sum], ...times(9, (i) => { const s = (i + 1) / 10; return [to([a[0] * s, a[1] * s]), to([a[0] * s + b[0], a[1] * s + b[1]])]; })],
      dots: [o],
    };
  },
  // Two planes, and the one line they share
  'three-dimensional-geometry': (t) => {
    const turn = 0.5 + 0.55 * sin(t * 0.45);
    const plane = (a) => (u, v) => space([u * 200, v * 128 * sin(a), v * 128 * cos(a)], turn, 0.5);
    const sheet = (p) => [[p(-1, -1), p(1, -1), p(1, 1), p(-1, 1), p(-1, -1)], ...times(5, (i) => [p(-1, (i - 2) / 3), p(1, (i - 2) / 3)]), ...times(7, (i) => [p((i - 3) / 4, -1), p((i - 3) / 4, 1)])];
    const a = 0.25 + 0.3 * sin(t * 0.6);
    const line = [space([-268, 0, 0], turn, 0.5), space([268, 0, 0], turn, 0.5)];
    const [p, q] = [plane(a), plane(a + 1.25)];
    return { bold: [line, sheet(p)[0], sheet(q)[0]], fine: [...sheet(p).slice(1), ...sheet(q).slice(1)], dots: [along(line, swing(t, 6))] };
  },
  // The profit line slides out until it touches one last corner
  'linear-programming': (t) => {
    const shape = [[70, 350], [70, 130], [210, 84], [390, 172], [470, 350]];
    const k = mix(120, 506, ease(swing(t, 6) * 1.1));
    const across = (x) => 350 - (k - (x - 70) * 0.8);
    return {
      bold: [[...shape, shape[0]], [[max(34, 70 + (k - 336) / 0.8), across(max(34, 70 + (k - 336) / 0.8))], [70 + (k + 26) / 0.8, across(70 + (k + 26) / 0.8)]].map(([x, y]) => [min(x, 622), min(y, 376)])],
      fine: [...axes(70, 350), [[24, 145], [330, 44.6]], [[90, 25], [622, 285]], [[334, 46], [486, 386]]],
      dots: shape.slice(1, 4).concat([shape[4]]),
    };
  },
  // Balls fall through pins and pile up into a bell
  probability: (t) => {
    const rows = 7;
    const pin = (r, c) => [CX + (c - r / 2) * 46, 44 + r * 28];
    const ball = (n) => {
      const age = t * 0.55 + n * 0.143;
      const u = (age % 1) * (rows + 2.4);
      let c = 0;
      for (let r = 0; r < min(floor(u), rows); r += 1) c += sin((floor(age) + n * 7.3) * 91.7 + r * 47.1) > 0 ? 1 : 0;
      const r = min(floor(u), rows);
      const [x, y] = pin(r, c);
      const go = sin((floor(age) + n * 7.3) * 91.7 + r * 47.1) > 0 ? 23 : -23;
      const f = u - r;
      return r < rows ? [x + go * ease(f), y - 12 + 28 * f * f] : [x, min(y - 12 + 60 * f * f, 366)];
    };
    const bell = (x) => 374 - 112 * exp(-(((x - CX) / 88) ** 2)) * (1 + 0.03 * sin(t * 2));
    return {
      bold: [curve(80, (u) => [40 + u * 560, bell(40 + u * 560)])],
      fine: [...times(rows, (r) => times(r + 1, (c) => ring(...pin(r, c), 4, 4, 10))).flat(), ...times(15, (i) => [[CX + (i - 7) * 34, 376], [CX + (i - 7) * 34, bell(CX + (i - 7) * 34)]]), [[40, 376], [600, 376]]],
      dots: times(7, ball),
    };
  },
};

/** Someone running in place. `s` is their size, `p` where they are in the stride. */
function runner(x, y, s, p, hair = 0) {
  const hip = [x, y - 6 * s * abs(cos(p))];
  const neck = [hip[0] + 20 * s, hip[1] - 74 * s];
  const leg = (q) => limb(hip, 0.15 + 0.85 * sin(q), 56 * s, 0.15 + 0.85 * sin(q) - (0.35 + 0.95 * max(0, cos(q))), 56 * s);
  const arm = (q) => limb([neck[0] - 2 * s, neck[1] + 8 * s], 0.95 * sin(q), 36 * s, 0.95 * sin(q) + 1.45, 32 * s);
  const head = [neck[0] + 9 * s, neck[1] - 25 * s];
  const tail = curve(12, (u) => [head[0] - 18 * s - u * hair * s, head[1] - 4 * s + 9 * s * sin(u * 5 - p * 2) * u + 12 * s * u]);
  return { bold: [[hip, neck], leg(p), leg(p + PI), arm(p + PI), arm(p), ring(...head, 18 * s, 18 * s, 26), ...(hair ? [tail] : [])] };
}

const pe = {
  'children-women-sports': (t) => {
    const a = runner(404, 256, 1.32, t * 6.2, 40);
    const b = runner(196, 298, 0.9, t * 7.4 + 1);
    return {
      bold: [...a.bold, ...b.bold],
      fine: times(9, (i) => { const x = 660 - loop(t, 1.9, i / 9) * 700; const y = [96, 150, 214, 398, 392, 120, 180, 395, 60][i]; return [[x, y], [x - 70 - (i % 3) * 22, y]]; }),
      dots: [],
    };
  },
  'cwsn-divyang': (t) => {
    const a = t * 2.3;
    const hub = [276, 278];
    const push = -0.6 + 1.0 * sin(a);
    const hand = [hub[0] + 104 * sin(push + 0.5), hub[1] - 104 * cos(push + 0.5)];
    const hip = [270, 230];
    const neck = [hip[0] + 58 + 12 * sin(a), hip[1] - 88 + 8 * sin(a)];
    return {
      bold: [ring(...hub, 112, 112, 60), [hip, neck], reach(neck, hand, 58, 58, -1), ring(neck[0] + 17, neck[1] - 25, 22, 22, 26), [hip, [356, 236], [404, 300]], [[222, 232], [350, 252], [536, 352]], ring(540, 356, 34)],
      fine: [...times(8, (i) => [hub, [hub[0] + 112 * cos(a + (i * TAU) / 8), hub[1] + 112 * sin(a + (i * TAU) / 8)]]), ring(...hub, 88, 88, 50), ...times(6, (i) => { const x = 650 - loop(t, 1.7, i / 6) * 700; const y = [84, 130, 176, 60, 210, 110][i]; return [[x, y], [x - 84, y]]; })],
      dots: [hub, [540, 356]],
    };
  },
  // An apple peeled in one long ribbon
  'sports-nutrition': (t) => {
    const s = sin(t * 1.1);
    const half = (y) => 104 * sqrt(max(0, 1 - ((y - 146) / 92) ** 2)) * (1 - ((y - 146) / 92) * 0.12);
    const apple = smooth([[CX, 74], [CX + 36, 54], [CX + 84, 66], [CX + 108, 118], [CX + 94, 178], [CX + 54, 228], [CX, 232], [CX - 54, 228], [CX - 94, 178], [CX - 108, 118], [CX - 84, 66], [CX - 36, 54], [CX, 74]]);
    const peel = (d) => curve(120, (u) => {
      const a = PI - u * TAU * 2.6;
      const r = 98 - 46 * u;
      return [CX + r * cos(a) + 46 * u * u * s, 176 + 178 * u ** 0.72 + 20 * sin(a) * (1 - 0.3 * u) + d * (0.4 + 0.6 * (1 - u))];
    });
    return {
      bold: [apple, peel(0), smooth([[CX, 74], [CX + 4, 48], [CX + 20, 22]])],
      fine: [peel(17), smooth([[CX + 8, 50], [CX + 40, 18], [CX + 82, 22], [CX + 50, 48], [CX + 8, 50]]), ...[106, 142, 178].map((y) => curve(20, (u) => [CX + half(y) * (2 * u - 1), y + 13 * sin(u * PI)]))],
      dots: [],
    };
  },
  'test-measurement': (t) => {
    const a = t * 0.9 - PI / 2;
    const c = [CX, 218];
    const at = (r, q) => [c[0] + r * cos(q), c[1] + r * sin(q)];
    return {
      bold: [ring(...c, 152, 152, 80), box(CX - 17, 30, 34, 24), [[CX + 118, 92], [CX + 140, 70]], arrow(at(-26, a), at(122, a), 17), curve(50, (u) => at(134, -PI / 2 + u * (((a + PI / 2) % TAU + TAU) % TAU)))],
      fine: [...times(60, (i) => [at(i % 5 ? 142 : 128, (i * TAU) / 60), at(148, (i * TAU) / 60)]), ring(CX, 270, 30), [[CX, 270], [CX + 24 * cos(t * 5.4), 270 + 24 * sin(t * 5.4)]]],
      dots: [c],
    };
  },
  // A heart, and the trace it leaves
  'physiology-injuries': (t) => {
    const u = loop(t, 1.25);
    const beat = 1 + 0.09 * exp(-(((u - 0.12) / 0.07) ** 2)) + 0.05 * exp(-(((u - 0.36) / 0.08) ** 2));
    const heart = (k) => curve(70, (v) => { const a = v * TAU; return [CX + k * 9.6 * 16 * sin(a) ** 3, CY - 14 - k * 9.6 * (13 * cos(a) - 5 * cos(2 * a) - 2 * cos(3 * a) - cos(4 * a))]; });
    const spike = (x) => { const p = loop(x / 190 - t / 1.25, 1); const g = (m, w, h) => h * exp(-(((p - m) / w) ** 2)); return CY + 6 - g(0.3, 0.035, 14) + g(0.42, 0.014, 16) - g(0.46, 0.016, 116) + g(0.5, 0.016, 34) - g(0.68, 0.05, 22); };
    return { bold: [curve(300, (v) => [14 + v * 612, spike(14 + v * 612)])], fine: [heart(beat), heart(beat * 1.14), heart(beat * 0.86)], dots: [] };
  },
  // The same throw at different angles
  biomechanics: (t) => {
    const k = floor(t / 3);
    const angles = [0.5, 0.79, 1.05, 1.24];
    const from = [104, 218];
    const path = (a) => (u) => { const x = u * 640; return [from[0] + x, from[1] - x * Math.tan(a) + (x * x) / (2 * 262 * cos(a) ** 2)]; };
    const cut = (a) => { const pts = curve(80, path(a)); return pts.slice(0, pts.findIndex(([, y], i) => i > 3 && y > 374) + 1 || undefined); };
    const now = cut(angles[k % 4]);
    const u = clamp((t % 3) / 2.1);
    const ball = along(now, u);
    const a = angles[k % 4];
    const hand = u < 0.04 || (t % 3) < 0.2 ? from : [104 + 6 * cos(t), 214];
    return {
      bold: [curve(50, (v) => along(now, v * u)), [[70, 294], [74, 222]], reach([74, 230], hand, 26, 24, -1), [[74, 232], [44, 252], [36, 226]], [[42, 374], [54, 332], [70, 294], [90, 330], [92, 374]], ring(78, 200, 15, 15, 22)],
      fine: [...angles.map(cut), [[16, 376], [624, 376]], arrow(from, [from[0] + 86 * cos(a), from[1] - 86 * sin(a)], 11)],
      dots: [ball],
    };
  },
  // Tangled thoughts that settle
  'psychology-sports': (t) => {
    const u = ease(swing(t, 8) * 1.3 - 0.15);
    const head = smooth([[256, 384], [262, 330], [236, 296], [214, 236], [212, 160], [244, 88], [312, 48], [384, 58], [430, 104], [440, 160], [434, 180], [462, 232], [440, 244], [442, 262], [432, 272], [436, 290], [420, 314], [382, 312], [366, 326], [374, 384]]);
    const c = [322, 164];
    const mind = curve(190, (v) => {
      const a = v * TAU * 5;
      const calm = [c[0] + 74 * v * cos(a), c[1] + 74 * v * sin(a)];
      const wild = [c[0] + 82 * sin(v * 31 + t * 0.7) * cos(v * 9 + t * 0.3), c[1] + 74 * sin(v * 23 - t * 0.6)];
      return mixAt(wild, calm, u);
    });
    return { bold: [head, mind], fine: [96, 118, 140].map((r) => curve(24, (v) => [c[0] - 40 + (r + 60) * cos(PI + v * 0.9 - 0.2), c[1] + 6 + (r + 60) * sin(PI + v * 0.9 - 0.2)])), dots: [] };
  },
  'training-sports': (t) => {
    const u = ease(swing(t, 3.4) * 1.2 - 0.1);
    const bar = mix(196, 62, u);
    const dip = 34 * (1 - ease(min(1, u * 2.2)));
    const hip = [CX, 254 + dip];
    const neck = [CX, 162 + dip];
    const bend = (x) => bar + ((x - CX) / 250) ** 2 * (10 + 6 * sin(t * 3.7));
    const plate = (x, h) => [[x, bend(x) - h], [x, bend(x) + h]];
    return {
      bold: [curve(30, (v) => [70 + v * 500, bend(70 + v * 500)]), ...[-1, 1].flatMap((s) => [reach([CX + s * 34, neck[1] + 10], [CX + s * 82, bend(CX + s * 82)], 62, 62, s), reach([CX + s * 16, hip[1]], [CX + s * 46, 380], 68, 68, -s), plate(CX + s * 214, 58), plate(CX + s * 232, 44)]), [[CX - 34, neck[1] + 10], [CX + 34, neck[1] + 10], [CX + 16, hip[1]], [CX - 16, hip[1]], [CX - 34, neck[1] + 10]], ring(CX, neck[1] - 24, 21, 21, 26)],
      fine: [[[40, 384], [600, 384]], ...[-1, 1].map((s) => curve(16, (v) => [CX + s * (150 + 12 * v), 40 + v * 60]))],
      dots: [],
    };
  },
};

const english = {
  // The trap is set slowly and shuts all at once
  'the-rattrap': (t) => {
    const u = loop(t, 5);
    const a = u < 0.72 ? PI * ease(u / 0.6) : PI * (1 - clamp((u - 0.72) / 0.03)) + 0.12 * exp(-(u - 0.75) * 50) * abs(sin((u - 0.75) * 300)) * (u > 0.75 ? 1 : 0);
    const at = (x, y, z) => space([x, y, z], -0.5, 0.55, CX, 262);
    const arm = [[0, 0, -78], [170 * cos(a), -170 * sin(a), -78], [170 * cos(a), -170 * sin(a), 78], [0, 0, 78]];
    const coil = (z) => curve(46, (v) => at(13 * cos(v * TAU * 4), -13 * sin(v * TAU * 4), z + (v - 0.5) * 46));
    return {
      bold: [arm.map((p) => at(...p)), coil(-46), coil(46), smooth([at(-60, -6, 0), at(-90, -24, 0), at(-120, -10, 0)])],
      fine: [[at(-218, 6, -100), at(218, 6, -100), at(218, 6, 100), at(-218, 6, 100), at(-218, 6, -100)], [at(-218, 24, -100), at(218, 24, -100), at(218, 24, 100), at(-218, 24, 100)], [at(218, 6, 100), at(218, 24, 100)], [at(218, 6, -100), at(218, 24, -100)], [at(-218, 6, 100), at(-218, 24, 100)], [at(0, 0, -100), at(0, 0, 100)]],
      dots: [at(-124, -14, 0)],
    };
  },
  // A page being read, line by line
  reading: (t) => {
    const rows = 7;
    const u = (t / 1.7) % rows;
    const r = floor(u);
    const y = (k) => 74 + k * 44;
    const end = (k) => [560, 540, 566, 520, 556, 548, 372][k];
    const text = (k) => curve(260, (v) => {
      const x = mix(84, end(k), v);
      const word = sin(x / 21 + k * 2.1) > -0.72 ? 1 : 0;
      return [x + 4 * cos(x * 0.4), y(k) - word * (13 + 9 * sin(x * 0.11 + k)) * (0.5 + 0.5 * sin(x * 0.4))];
    });
    const x = mix(84, end(r), ease((u - r) * 1.15));
    return { bold: [[[84, y(r) + 13], [x, y(r) + 13]]], fine: times(rows, text), dots: [[x, y(r) + 13]] };
  },
};

export const SCENES = { ...physics, ...chemistry, ...maths, ...pe, ...english, ...WRITTEN };

/** The subject's own line from the home page, with a slow swell running through it. */
const subjectLine = (subject) => (t) => ({
  bold: [pointsOf(subject, 210).map(([x, y]) => [CX + (x - 190) * 1.6, CY + (y - 100) * 1.6 + 7 * sin(x / 34 - t * 1.8)])],
  fine: [],
  dots: [],
});

const WRITING = ['notice', 'invitations', 'reply', 'letter_to_editor', 'job_application', 'article', 'report'];

/** The drawing for a chapter, a reading passage or a writing format, or its subject's own line when there is none. */
export function sceneFor(subject, id = '') {
  if (id.startsWith('passage-')) return SCENES.reading;
  return SCENES[WRITING.includes(id) ? 'writing' : id] || subjectLine(subject);
}
