/**
 * One unbroken stroke per subject, drawn in a 380 x 200 box, always entering on the left and leaving on the right.
 * The homepage turns one into another; the page change, subject cards and phone bar reuse them as pictures.
 */
export const BOX = { w: 380, h: 200 };

const poly = (pts) => `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`;

/** Joined-up handwriting: tall and short loops on one baseline. */
function handwriting() {
  const base = 146;
  const pts = [[0, base]];
  let x0 = 26;
  [[118, 40, 15], [44, 30, 9], [44, 30, 9], [118, 40, 15], [118, 40, 15], [44, 30, 9], [96, 38, 14], [44, 32, 9]].forEach(([h, w, a]) => {
    for (let k = 0; k <= 28; k += 1) {
      const t = (k / 28) * Math.PI * 2;
      const up = (h * (1 - Math.cos(t))) / 2;
      pts.push([x0 + (w * k) / 28 + a * Math.sin(t) + up * 0.22, base - up]);
    }
    x0 += w;
  });
  pts.push([330, base], [380, base]);
  return poly(pts);
}

/** A wave packet. */
function wave() {
  const pts = [];
  for (let x = 0; x <= 380; x += 1.5) pts.push([x, 100 - 88 * Math.exp(-(((x - 190) / 78) ** 2)) * Math.sin(((x - 190) * Math.PI * 2) / 50)]);
  return poly(pts);
}

export const LINES = {
  english: handwriting(),
  physics: wave(),
  // a carbon chain that runs round a benzene ring
  chemistry:
    'M0 118H40L70 100 100 118 128 100 159 46H221L252 100 221 154H159L128 100 159 46H221L252 100 280 118 310 100 340 118H380',
  // the integral sign, then the curve it measures
  mathematics: 'M0 150H40C58 150 62 160 66 172C72 192 98 192 106 160L134 40C142 8 168 8 174 28C178 42 184 60 194 84C210 122 236 136 260 104C284 72 302 52 332 52C352 52 364 60 380 60',
  // a ball that loses height with every bounce
  'physical-education': 'M0 60Q34 74 56 172Q112 -112 168 172Q212 -8 256 172Q288 62 320 172Q338 124 356 172H380',
};

/** The quiet second layer that finishes each picture. */
export const DETAILS = {
  english: ['M8 146H372', 'M8 28H372', 'M8 102H372'],
  physics: ['M8 100H372', 'M190 6V194'],
  chemistry: ['M190 66A34 34 0 1 1 189.9 66', 'M310 100V74', 'M70 100V74'],
  mathematics: ['M196 182H372', 'M212 182V113', 'M232 182V122', 'M252 182V112', 'M272 182V89', 'M292 182V67', 'M312 182V56', 'M332 182V52', 'M352 182V55'],
  'physical-education': ['M8 178H372'],
};

const cache = {};
const half = {};

/** Measures up to `limit` more points along a subject's line. Returns true once all n are known. */
function measure(subject, n, limit) {
  const key = `${subject}-${n}`;
  if (cache[key]) return true;
  if (!half[key]) {
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', LINES[subject]);
    half[key] = { path, total: path.getTotalLength(), pts: [] };
  }
  const { path, total, pts } = half[key];
  for (let i = 0; i < limit && pts.length < n; i += 1) {
    const p = path.getPointAtLength((total * pts.length) / (n - 1));
    pts.push([p.x, p.y]);
  }
  if (pts.length < n) return false;
  cache[key] = pts;
  delete half[key];
  return true;
}

/** n points evenly spaced along a subject's line, in box units. */
export function pointsOf(subject, n) {
  measure(subject, n, n);
  return cache[`${subject}-${n}`];
}

/** Measuring is slow on a weak phone, so do every line a little at a time before anyone taps. Returns a stop function. */
export function warmLines(n) {
  let timer;
  const step = () => {
    const next = Object.keys(LINES).find((s) => !cache[`${s}-${n}`]);
    if (!next) return;
    measure(next, n, 6);
    timer = setTimeout(step, 16);
  };
  timer = setTimeout(step, 300);
  return () => clearTimeout(timer);
}
