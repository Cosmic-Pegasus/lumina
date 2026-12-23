import { W, H, TAU, along, box, clamp, curve, ease, loop, mix, mixAt, ring, smooth, space, swing, times } from './draw';

/** Drawings for the chapters that already have their lesson, seen in search and on practice pages. Same rules as `scenes.js`. */
const { sin, cos, PI, exp, abs, sqrt, floor, max, min } = Math;
const CX = W / 2;
const CY = H / 2;

/** Joined-up handwriting along a line, up to a share `p` of its width. */
const script = (x, y, w, p, tall = 20) => curve(max(2, floor(w * p * 0.8)), (u) => {
  const s = u * p * w;
  const big = 0.62 + 0.38 * sin(s * 0.045 + y);
  return [x + s + 7 * cos(s * 0.26) * big, y - tall * big * (0.5 + 0.5 * sin(s * 0.26))];
});
const wave = (y, size, long, t, x0 = 14, x1 = 626) => curve(90, (u) => { const x = mix(x0, x1, u); return [x, y + size * sin(x / long + t)]; });

const science = {
  // Field lines from one charge to the other
  'electric-charges': (t) => {
    const arcs = [-196, -96, -34, 34, 96, 196].map((k) => curve(40, (u) => [mix(150, 490, u), CY + k * 0.78 * sin(u * PI) * (1 - 0.18 * cos(u * TAU))]));
    const free = [-1, 1].flatMap((s) => [-0.7, 0, 0.7].map((a) => curve(12, (u) => [(s < 0 ? 150 : 490) + s * u * 130 * cos(a), CY + u * 170 * sin(a)])));
    return { bold: [...arcs.slice(1, 5), ring(150, CY, 21), ring(490, CY, 21), [[141, CY], [159, CY]], [[150, CY - 9], [150, CY + 9]], [[481, CY], [499, CY]]], fine: [arcs[0], arcs[5], ...free], dots: arcs.map((a, i) => along(a, loop(t, 4.5, i * 0.17))) };
  },
  solutions: (t) => ({
    bold: [[[190, 40], [190, 356], [206, 372], [434, 372], [450, 356], [450, 40]], wave(128, 6, 24, t * 2, 190, 450)],
    fine: [...times(6, (i) => [[190, 170 + i * 32], [212 + (i % 2) * 14, 170 + i * 32]]), wave(142, 5, 20, -t * 1.6, 190, 450)],
    dots: times(20, (i) => {
      const far = ease(swing(t, 9) * 1.2);
      return mixAt([CX + ((i % 5) - 2) * 20, 354 - floor(i / 5) * 20], [CX + 104 * sin(i * 2.4 + t * 0.3), 258 + 92 * sin(i * 1.7 + 1 + t * 0.4)], far);
    }),
  }),
  // The four-leaf d orbital, turning
  'd-and-f-block': (t) => {
    const leaf = (turn, r) => curve(120, (u) => { const a = u * TAU; const q = r * sin(2 * a); return space([q * cos(a), q * sin(a), 0], turn, 0.32); });
    return { bold: [leaf(t * 0.6, 206)], fine: [leaf(t * 0.6 + PI / 2, 206), leaf(t * 0.6, 130), leaf(t * 0.6 + PI / 2, 130), curve(60, (u) => space([170 * cos(u * TAU), 0, 170 * sin(u * TAU)], 0, 0.32))], dots: [[CX, CY]] };
  },
  // One group comes in at the back and the other is pushed out in front
  haloalkanes: (t) => {
    const u = ease(swing(t, 5) * 1.2 - 0.1);
    const c = [CX, CY];
    const flip = mix(-62, 62, u);
    const ends = [[flip, -118], [flip * 0.7 + 14, 112], [flip * 1.25 - 14, 62]].map(([x, y]) => [CX - x, CY + y]);
    const inn = [mix(60, CX - 124, u), CY];
    const out = [mix(CX + 124, 580, u), CY];
    const bond = (p, q, k) => (k > 0.05 ? [[mixAt(p, q, 0.5 - k / 2), mixAt(p, q, 0.5 + k / 2)]] : []);
    return { bold: [...ends.map((e) => [c, e]), ...bond(inn, c, u), ...bond(out, c, 1 - u)], fine: [ring(...inn, 27), ring(...out, 32), [inn, out]], dots: [c, inn, out, ...ends] };
  },
  // More and thinner strips, until they are the area
  integrals: (t) => {
    const f = (x) => 210 - 92 * sin((x - 70) / 104) - (x - 70) * 0.09;
    const n = floor(mix(4, 30, ease(swing(t, 8) * 1.1)));
    const w = 480 / n;
    return { bold: [curve(80, (u) => [mix(40, 604, u), f(mix(40, 604, u))])], fine: [...times(n, (i) => { const x = 80 + i * w; return [[x, 362], [x, f(x + w / 2)], [x + w, f(x + w / 2)], [x + w, 362]]; }), [[24, 362], [620, 362]], [[52, 384], [52, 20]]], dots: [] };
  },
  // A knockout draw, and the winner's way through it
  'management-sporting-events': (t) => {
    const y = (r, i) => 44 + (i + 0.5) * 2 ** r * 44 - 22;
    const x = (r) => 60 + r * 150;
    const way = (i0) => { let i = i0; const pts = [[x(0), y(0, i)]]; for (let r = 0; r < 3; r += 1) { pts.push([x(r + 1) - 30, y(r, i)]); i = floor(i / 2); pts.push([x(r + 1) - 30, y(r + 1, i)]); } return [...pts, [x(3) + 70, y(3, 0)]]; };
    const win = way([5, 2, 7, 0][floor(t / 4) % 4]);
    const u = clamp((t % 4) / 2.6);
    return { bold: [curve(60, (k) => along(win, k * u)), ring(x(3) + 92, y(3, 0), 22)], fine: times(8, way), dots: [along(win, u)] };
  },
  // A seated pose, and the breath around it
  'yoga-lifestyle': (t) => {
    const b = swing(t, 5);
    const up = 7 * b;
    const neck = [CX, 170 - up];
    const arm = (s) => smooth([[CX + s * 10, 180 - up], [CX + s * (52 + 3 * b), 192 - up], [CX + s * 84, 256], [CX + s * 112, 314]], 8);
    return {
      bold: [ring(CX, 134 - up, 25, 27), [neck, [CX, 306]], arm(-1), arm(1), smooth([[CX - 14, 306], [CX - 96, 318], [CX - 138, 340], [CX - 70, 362], [CX + 44, 348]], 8), smooth([[CX + 14, 306], [CX + 96, 318], [CX + 138, 340], [CX + 70, 362], [CX - 44, 348]], 8)],
      fine: [0, 1, 2].map((i) => ring(CX, 220, 176 + i * 34 + 26 * b, 150 + i * 26 + 22 * b, 70)),
      dots: [],
    };
  },
};

const texts = {
  'the-last-lesson': (t) => {
    const p = loop(t, 9) * 1.4;
    return { bold: [box(90, 44, 460, 276), ...times(3, (i) => clamp(p * 3 - i)).map((q, i) => script(136, 132 + i * 66, [368, 330, 220][i], max(0.01, q), 34))], fine: [[[150, 320], [104, 392]], [[490, 320], [536, 392]], [[90, 336], [550, 336]]], dots: [] };
  },
  // Glass bangles
  'lost-spring': (t) => ({
    bold: times(5, (i) => ring(132 + i * 94, CY + 12 * sin(t * 1.4 + i), 82 * (0.35 + 0.65 * abs(cos(t * 0.6 + i * 0.5))), 104, 60)),
    fine: times(5, (i) => ring(132 + i * 94, CY + 12 * sin(t * 1.4 + i), 70 * (0.35 + 0.65 * abs(cos(t * 0.6 + i * 0.5))), 92, 60)),
    dots: [],
  }),
  'deep-water': (t) => {
    const y = mix(110, 330, swing(t, 7));
    return { bold: [wave(76, 11, 30, t * 1.7), [[290, y + 14], [CX, y - 10], [350, y + 14]], [[CX, y - 10], [CX, y + 34], [302, y + 66]], [[CX, y + 34], [338, y + 66]]], fine: [...[0, 1, 2, 3].map((i) => wave(128 + i * 68, 7, 40 + i * 8, t * (0.9 - i * 0.2) + i)), ...times(6, (i) => { const u = loop(t, 3, i / 6); return ring(CX + 34 * sin(i * 2 + u * 5), mix(y - 40, 88, u), 4 + (i % 3) * 3, 4 + (i % 3) * 3, 12); })], dots: [[CX, y - 26]] };
  },
  // A sprig of the plant itself
  indigo: (t) => {
    const stem = (u) => [CX - 70 + 150 * u + 16 * u * sin(t * 0.9), 384 - 350 * u + 34 * u * u];
    const leaf = (u, s) => { const [x, y] = stem(u); const a = -0.45 * s + 0.1 * sin(t * 1.3 + u * 6); const l = 104 * (1 - 0.45 * u); return curve(24, (k) => { const v = sin(k * PI) * l; const w = sin(k * TAU) * l * 0.2; return [x + s * v * cos(a * s) - w * sin(a), y - v * sin(0.45) + w * cos(a)]; }); };
    return { bold: [curve(30, stem), ...[0.24, 0.42, 0.6, 0.78].flatMap((u) => [leaf(u, 1), leaf(u, -1)])], fine: [0.24, 0.42, 0.6, 0.78].flatMap((u) => [1, -1].map((s) => { const l = leaf(u, s); return [l[0], l[12]]; })), dots: [stem(1)] };
  },
  // A reel of film
  'poets-and-pancakes': (t) => {
    const a = t * 0.8;
    const c = [250, 176];
    const strip = (d) => smooth([[c[0] + 20, c[1] + 150 + d], [360, 332 + d], [450, 296 + d + 8 * sin(t)], [540, 330 + d], [640, 318 + d]], 10);
    return { bold: [ring(...c, 150, 150, 70), ring(...c, 24), ...times(5, (i) => ring(c[0] + 88 * cos(a + (i * TAU) / 5), c[1] + 88 * sin(a + (i * TAU) / 5), 34))], fine: [strip(-16), strip(22), ...times(15, (i) => { const k = min(39, floor(((i + loop(t, 1.2)) / 15) * 40)); return [strip(-16)[k], strip(22)[k]]; })], dots: [c] };
  },
  'the-interview': (t) => {
    const talk = (x, y, w, h, s) => smooth([[x, y], [x + w * 0.5, y - 8], [x + w, y], [x + w + 8, y + h / 2], [x + w, y + h], ...(s > 0 ? [[x + w * 0.5, y + h + 6], [x + 70, y + h + 4], [x + 34, y + h + 44], [x + 32, y + h]] : [[x + w - 32, y + h], [x + w - 34, y + h + 44], [x + w - 70, y + h + 4], [x + w * 0.4, y + h + 6]]), [x, y + h], [x - 8, y + h / 2], [x, y]], 6);
    const voice = (x, y, w, on) => curve(80, (u) => [x + u * w, y + 26 * on * sin(u * PI) * sin(u * 46 + t * 9) * (0.6 + 0.4 * sin(u * 11 - t * 3))]);
    const u = swing(t, 5);
    return { bold: [talk(56, 40, 300, 118, 1), voice(86, 100, 240, ease(1.3 - u * 1.6)), voice(314, 292, 240, ease(u * 1.6 - 0.3))], fine: [talk(284, 232, 300, 118, 0)], dots: [] };
  },
  'going-places': (t) => {
    const u = clamp(loop(t, 3.4) * 1.5);
    const path = (k) => [mix(40, 470, k), 372 - 330 * k + 118 * k * k + 70 * sin(k * PI)];
    const bulge = u >= 1 ? 16 * exp(-loop(t, 3.4) * 3) * abs(sin(t * 14)) : 0;
    const ball = path(u);
    return { bold: [[[300, 330], [300, 70], [600, 70], [600, 330]], curve(40, (k) => path(k * u)), ring(...ball, 15)], fine: [...times(11, (i) => curve(10, (k) => [300 + i * 30, 70 + k * 260 - bulge * sin(k * PI) * sin((i / 10) * PI)])), ...times(9, (i) => curve(10, (k) => [300 + k * 300, 70 + i * 32.5 - bulge * sin(k * PI)])), [[14, 372], [626, 372]]], dots: [] };
  },
  // Trees sprinting past a car window
  'my-mother-at-66': (t) => ({
    bold: [smooth([[120, 90], [220, 50], [470, 50], [548, 110], [556, 300], [480, 340], [170, 340], [104, 300], [120, 90]], 10)],
    fine: [[[108, 296], [554, 296]], ...times(5, (i) => { const x = 610 - loop(t, 3.2, i / 5) * 560; return x > 140 && x < 520 ? [[[x, 296], [x - 8, 206]], ring(x - 12, 160, 34, 52, 26)] : []; }).flat()],
    dots: [],
  }),
  // Count to twelve, and be still
  'keeping-quiet': (t) => {
    const n = floor(t % 15);
    const at = (i, r) => [CX + r * sin((i * TAU) / 12), CY - r * cos((i * TAU) / 12)];
    const p = min(12, n + ease((t % 1) * 3)) / 12;
    return { bold: [curve(60, (u) => at(u * p * 12, 176))], fine: [ring(CX, CY, 176, 176, 70), ...[1, 2, 3].map((k) => ring(CX, CY, 30 * k + 6 * sin(t * 0.8 + k), 30 * k + 6 * sin(t * 0.8 + k), 40))], dots: times(min(12, n + 1), (i) => at(i + 1, 146)) };
  },
  'a-thing-of-beauty': (t) => {
    const b = 0.62 + 0.38 * swing(t, 7);
    const petals = (r, k, s) => curve(240, (u) => { const a = u * TAU; const q = r * b * (0.42 + 0.58 * abs(cos((k * a) / 2 + s))); return [CX + q * cos(a + t * 0.1), 168 + q * sin(a + t * 0.1)]; });
    return { bold: [petals(158, 6, 0), petals(86, 6, PI / 2)], fine: [petals(122, 6, PI / 4), smooth([[CX, 200], [CX + 10, 290], [CX - 6, 396]], 10), smooth([[CX + 4, 330], [CX + 60, 296], [CX + 104, 310], [CX + 56, 344], [CX + 4, 330]], 8)], dots: times(6, (i) => [CX + 16 * cos((i * TAU) / 6 + t * 0.1), 168 + 16 * sin((i * TAU) / 6 + t * 0.1)]) };
  },
  'a-roadside-stand': (t) => ({
    bold: [[[96, 290], [96, 160], [300, 160], [300, 290]], [[74, 160], [110, 100], [286, 100], [322, 160], [74, 160]], [[82, 226], [314, 226]], ...times(5, (i) => curve(8, (u) => [84 + (i + u) * 47, 160 + 15 * sin(u * PI)]))],
    fine: [[[14, 290], [626, 290]], [[14, 384], [626, 384]], ...times(6, (i) => [[40 + i * 100, 337], [92 + i * 100, 337]]), ...times(4, (i) => { const x = 760 - loop(t, 2.6, i / 4) * 900; return smooth([[x, 326], [x + 10, 304], [x + 34, 302], [x + 46, 280], [x + 92, 280], [x + 108, 304], [x + 128, 326], [x, 326]], 4); }).filter((c) => c[0][0] > 10 && c[0][0] < 500)],
    dots: times(5, (i) => [124 + i * 38, 214]),
  }),
  // Stripes stitched in a hoop
  'aunt-jennifers-tigers': (t) => {
    const c = [CX - 20, 206];
    const stripe = (i) => { const y = -128 + i * 32; const half = sqrt(max(0, 150 ** 2 - y * y)); return curve(40, (u) => { const x = mix(-half, half, u); return [c[0] + x, c[1] + y + 15 * sin(x / 26 + t * 1.6 + i * 0.9) * sin(u * PI)]; }); };
    const lines = times(9, stripe);
    const row = floor(t / 1.6) % 9;
    const tip = along(lines[row], loop(t, 1.6));
    return { bold: [ring(...c, 172, 172, 80), curve(30, (u) => along(lines[row], u * loop(t, 1.6))), [tip, [tip[0] + 74, tip[1] - 62]]], fine: [ring(...c, 158, 158, 80), ...lines, box(c[0] - 16, 14, 32, 20)], dots: [] };
  },
  // One archway inside another, further than there should be
  'the-third-level': (t) => {
    const arch = (k) => { const s = 0.86 ** (k * 2.1); const x = CX + 30 * (1 - s); const w = 250 * s; const top = 226 - 60 * s; return [[x - w, 210 + 176 * s], [x - w, top], ...curve(24, (u) => [x - w * cos(u * PI), top - 146 * s * sin(u * PI)]), [x + w, top], [x + w, 210 + 176 * s]]; };
    const go = loop(t, 2.4);
    return { bold: [1, 4].map((k) => arch(k - go)), fine: [0, 2, 3, 5, 6, 7, 8].map((k) => arch(max(0, k + 1 - go - 1))), dots: [] };
  },
  'the-tiger-king': (t) => {
    const shut = max(0, 1 - abs(((t % 4) - 3.4) / 0.14));
    const m = (pts) => [pts, pts.map(([x, y]) => [W - x, y])];
    const lid = (k) => smooth([[176, 196], [214, 196 - 34 * k], [262, 206], [218, 196 + 26 * k], [176, 196]], 8);
    const s = 5 * sin(t * 1.2);
    return { bold: [...m(lid(1 - shut)), ...[[[CX - 26, 92 - s], [CX - 8, 120]], [[96, 130], [150, 146 + s], [186, 138]], [[78, 196], [120, 204 + s], [150, 196]], [[86, 262], [134, 254 + s], [170, 268]], [[210, 60 + s], [226, 100], [258, 124]]].flatMap((p) => m(smooth(p, 6))), smooth([[284, 272], [CX, 264], [356, 272], [CX, 300], [284, 272]], 6), [[CX, 300], [CX, 326]], ...m(smooth([[CX, 326], [286, 346], [250, 330]], 6))], fine: m(smooth([[CX, 34], [220, 40], [150, 20], [112, 62], [84, 130], [66, 220], [104, 312], [190, 374], [CX, 392]], 8)).concat(times(3, (i) => m([[262 - i * 4, 306 + i * 12], [120, 296 + i * 26 + s]])).flat()), dots: shut > 0.5 ? [] : [[219, 194], [421, 194]] };
  },
  // Most of the ice is under the line
  'journey-to-the-end-of-the-earth': (t) => {
    const d = 7 * sin(t * 0.9);
    const at = (p) => p.map(([x, y]) => [x, y + d]);
    return { bold: [at([[214, 148], [262, 74], [300, 98], [338, 38], [392, 104], [440, 148]]), wave(148, 5, 26, t * 1.4)], fine: [at([[214, 148], [168, 214], [206, 296], [284, 382], [360, 350], [440, 290], [480, 204], [440, 148]]), at([[338, 38], [330, 148], [300, 98]]), at([[284, 382], [312, 250], [206, 296]]), at([[312, 250], [440, 290]]), at([[312, 250], [330, 148]])], dots: [] };
  },
  'the-enemy': (t) => ({
    bold: [0, 1, 2].map((i) => curve(90, (u) => { const x = 14 + u * 612; const q = (x / 74 + t * (0.8 - i * 0.15) + i * 1.7) % TAU; return [x + 16 * cos(q), 236 + i * 54 - (17 + i * 5) * abs(sin(q / 2)) ** 1.6 * 1.7]; })),
    fine: [ring(450, 108, 62), ...times(6, (i) => { const w = (62 - i * 8) * (1 + 0.16 * sin(t * 2 + i)); return [[450 - w, 186 + i * 9], [450 + w, 186 + i * 9]]; })],
    dots: [],
  }),
  // Derry's ladder, and the crab apples
  'on-the-face-of-it': (t) => {
    const s = 5 * sin(t * 0.9);
    const crown = curve(100, (u) => { const a = u * TAU; const r = 1 + 0.09 * sin(a * 7 + 0.6); return [362 + s + 158 * r * cos(a), 136 + 112 * r * sin(a)]; });
    return { bold: [crown, smooth([[338, 384], [350, 310], [346, 238]], 8), smooth([[396, 384], [384, 310], [390, 238]], 8), [[168, 384], [268, 150]], [[214, 384], [306, 166]]], fine: [...times(7, (i) => { const u = (i + 1) / 8; return [mixAt([168, 384], [268, 150], u), mixAt([214, 384], [306, 166], u)]; }), [[60, 386], [600, 386]]], dots: times(7, (i) => { const x = 262 + ((i * 83) % 206); const y = 84 + ((i * 47) % 116); const u = loop(t, 7, i / 7); return [x + s * (u < 0.8), u < 0.8 ? y : min(376, y + 9000 * (u - 0.8) ** 2)]; }) };
  },
  // A plait
  'memories-of-childhood': (t) => {
    const strand = (p) => curve(130, (u) => [20 + u * 600, CY + 56 * (1 - 0.35 * u) * sin(u * 17 - t * 0.9 + p) + 22 * sin(u * 4 - t * 0.7)]);
    const all = [0, TAU / 3, (2 * TAU) / 3].map(strand);
    return { bold: all, fine: [0.35, 0.7].flatMap((d) => [d, d + TAU / 3, d + (2 * TAU) / 3].map(strand)), dots: [] };
  },
  // A sheet of paper being filled
  writing: (t) => {
    const u = loop(t, 11) * 4.6;
    const lines = [90, 154, 218, 282].map((y, i) => script(180, y + 14, [270, 288, 262, 170][i], clamp(u - i) || 0.01, 30));
    const now = lines[min(3, floor(u))];
    const tip = now[now.length - 1];
    return { bold: [...lines, [tip, [tip[0] + 58, tip[1] - 84], [tip[0] + 72, tip[1] - 74], tip]], fine: [[[136, 20], [474, 20], [504, 50], [504, 384], [136, 384], [136, 20]], [[474, 20], [474, 50], [504, 50]], ...[90, 154, 218, 282].map((y) => [[170, y + 20], [472, y + 20]])], dots: [] };
  },
};

export const WRITTEN = { ...science, ...texts };
