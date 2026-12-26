import { write } from './letters.js'; import { writeName } from './name.js'; import { pointsOf, DETAILS } from './lines.js'; import { DUR } from './timeline.js'; import { clock, FILM } from './clock.js';
const W = 1080, H = 1920, Q = new URLSearchParams(location.search), out = document.getElementById('v').getContext('2d', { alpha: false });
const layer = Object.assign(document.createElement('canvas'), { width: W, height: H }), g = layer.getContext('2d', { alpha: false });
// ---------- small maths
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), mix = (a, b, p) => a + (b - a) * p, seg = (t, a, b) => cl((t - a) / (b - a));
const eo = (x) => (x >= 1 ? 1 : 1 - 2 ** (-9 * x) * (1 - x)), ei = (x) => x * x * x, io = (x) => { x = cl(x); return x < 0.5 ? 8 * x ** 4 : 1 - 8 * (1 - x) ** 4; }, ss = (x) => x * x * (3 - 2 * x);
const pop = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(9 * x) * (1 - x)); // one small spring
const track = (t, keys, e = ss) => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) if (t < keys[i][0]) { const p = e(seg(t, keys[i - 1][0], keys[i][0])), a = keys[i - 1][1], b = keys[i][1]; return Array.isArray(a) ? a.map((v, k) => mix(v, b[k], p)) : mix(a, b, p); } return keys.at(-1)[1]; };
const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)), blend = (a, b, p) => `rgb(${hex(a).map((v, i) => Math.round(mix(v, hex(b)[i], p)))})`;
// ---------- the site's own colours
const C = { night: '#17181c', cream: '#f4f1ea', orange: '#ff935f', rust: '#48190b', navy: '#0c2c47', navyUp: '#153c5c', sky: '#76c5f4', pink: '#ffd3e0', plum: '#43112f', page: '#f2f1f4', ink: '#1d1e24', yellow: '#ffd24f', brown: '#33230a', green: '#0c3126', mint: '#86e0a4', leaf: '#0f7444', pale: '#e9f8ec' };
const SUB = [['english', 'English', '#38260a', '#f6bd55'], ['physics', 'Physics', '#0c3126', '#86e0a4'], ['chemistry', 'Chemistry', '#0c2c47', '#76c5f4'], ['mathematics', 'Maths', '#43112f', '#ff9dbb'], ['physical-education', 'Phys Ed', '#48190b', '#ff935f']];
// ---------- type
function font(c, size, o = {}) { c.font = `${o.it ? 'italic ' : ''}${o.w || 700} ${size}px ${o.f || 'Archivo'}`; c.letterSpacing = `${(o.ls ?? (o.f ? 0 : size > 90 ? -0.045 : -0.025)) * size}px`; c.textAlign = 'left'; c.textBaseline = 'alphabetic'; }
const width = (s, size, o) => { font(g, size, o); return g.measureText(s).width; };
const fit = (s, w, o) => (w / width(s, 100, o)) * 100;
function text(s, x, y, size, col, o = {}) { font(g, size, o); g.fillStyle = col; if (o.c) x -= g.measureText(s).width / 2; g.fillText(s, x, y); }
/** A word that comes up from behind its own baseline (p) and goes on up out of it (q). */
function rise(s, x, y, size, col, p, q = 0, o = {}) {
  if (p <= 0 || q >= 1) return; const w = width(s, size, o); if (o.c) { x -= w / 2; o = { ...o, c: 0 }; }
  g.save(); if (p < 1 || q > 0) { g.beginPath(); g.rect(x - size, y - size * 1.02, w + size * 2, size * 1.3); g.clip(); }
  text(s, x, y + (1 - eo(p)) * size * 1.3 - ei(q) * size * 1.35, size, col, o); g.restore();
}
/** [word, start] pairs on one baseline. */
function line(words, x, y, size, col, t, off = 1e9, o = {}) { const sp = width(' ', size, o) + size * 0.02; if (o.c) { x -= (words.reduce((s, [w]) => s + width(w, size, o), 0) + sp * (words.length - 1)) / 2; o = { ...o, c: 0 }; } words.forEach(([w, a, k], i) => { rise(w, x, y, size, k || col, seg(t, a, a + 0.42), seg(t, off + i * 0.03, off + 0.24 + i * 0.03), o); x += width(w, size, o) + sp; }); }
// ---------- the eyes: the o's of jhooth, the a's of aa
const eyeAt = (x, y, R, look, pr = 0.5) => [x + look[0] * R * (0.8 - pr), y + look[1] * R * (0.8 - pr)];
function eye(x, y, R, o) {
  const { look = [0, 0], open = 1, stem = 0, ring, ball, pup, pr = 0.5, glint = 1 } = o, op = Math.max(0.09, open);
  g.fillStyle = ring; if (stem > 0) g.fillRect(x + R * 0.56, y + R - 2 * R * stem, R * 0.5, 2 * R * stem);
  const lid = Math.max(op, stem); g.beginPath(); g.ellipse(x, y + R * (1 - lid) * 0.35, R, R * lid, 0, 0, 7); g.fill(); if (open < 0.12 && !stem) return;
  g.save(); g.beginPath(); g.ellipse(x, y + R * (1 - op) * 0.35, R * 0.83, R * 0.83 * op, 0, 0, 7); g.clip(); g.fillStyle = ball; g.fillRect(x - R, y - R, 2 * R, 2 * R);
  const [px, py] = eyeAt(x, y, R, look, pr); g.fillStyle = pup; g.beginPath(); g.arc(px, py, R * pr, 0, 7); g.fill();
  if (glint) { g.fillStyle = C.cream; g.beginPath(); g.arc(px + R * pr * 0.36, py - R * pr * 0.4, R * pr * 0.2 * glint, 0, 7); g.fill(); } g.restore();
}
const blink = (t, ...at) => Math.min(...at.map((a) => (t < a || t > a + 0.2 ? 1 : Math.abs((t - a) / 0.1 - 1))));
/** The three words on one line, the outer two pulled out from behind the eyes. */
const PH = { R: 0.335, gap: 0.24 };
function phrase(cx, base, size, end, t, a, o) {
  const R = size * PH.R, w1 = width('Samajh', size), w2 = width('gaya' + end, size), mid = R * 4.55, gp = size * PH.gap, all = w1 + w2 + mid + gp * 2, x0 = cx - all / 2, ex = x0 + w1 + gp + R, ey = base - R;
  const p1 = eo(seg(t, a, a + 0.34)), p2 = eo(seg(t, a + 0.24, a + 0.58)), away = ei(seg(t, o.off ?? 1e9, (o.off ?? 1e9) + 0.2)), nod = -Math.sin(Math.PI * seg(t, a + 0.1, a + 0.34)) * size * 0.16 + Math.sin(Math.PI * seg(t, a + 0.3, a + 0.6)) * size * 0.1;
  const clip = (x, w, f) => { g.save(); g.beginPath(); g.rect(x, base - size * 1.2, w, size * 1.7); g.clip(); f(); g.restore(); };
  if (p1 > 0 && away < 1) clip(x0 - size, w1 + size + gp * 0.7, () => text('Samajh', x0 + (1 - p1) * (w1 + gp) + away * (w1 + size), base, size, o.ring));
  const rx = ex + R + R * 2.35 + gp * 0.55; if (p2 > 0 && away < 1) clip(rx, w2 + size, () => text('gaya' + end, rx + gp * 0.45 - (1 - p2) * (w2 + gp) - away * (w2 + size), base, size, o.ring));
  const stem = eo(seg(t, a - 0.05, a + 0.2)) * (1 - away); eye(ex, ey + nod, R, { ...o, stem }); eye(ex + R * 2.35, ey + nod, R, { ...o, stem }); return [ex, ey, R];
}
// ---------- the drawn line
function stroke(pts, n, col, w, from = 0) { n = cl(n) * (pts.length - 1); if (n <= 0) return null; g.beginPath(); const s = from * (pts.length - 1); g.moveTo(...pts[Math.floor(s)]); let i = Math.floor(s) + 1; for (; i <= n; i++) g.lineTo(...pts[i]); let tip = pts[Math.min(pts.length - 1, i - 1)]; if (i < pts.length) { const f = n - (i - 1); tip = [mix(pts[i - 1][0], pts[i][0], f), mix(pts[i - 1][1], pts[i][1], f)]; g.lineTo(...tip); } g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); return tip; }
const even = (pts, step = 6) => { const o = [pts[0]]; let d = 0; for (let i = 1; i < pts.length; i++) { let [a, b] = [pts[i - 1], pts[i]], L = Math.hypot(b[0] - a[0], b[1] - a[1]), k = step - d; while (k <= L) { o.push([mix(a[0], b[0], k / L), mix(a[1], b[1], k / L)]); k += step; } d = (d + L) % step; } o.push(pts.at(-1)); return o; };
const curve = (a, b, c, d) => Array.from({ length: 41 }, (_, i) => { const t = i / 40, u = 1 - t; return [0, 1].map((k) => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k]); });
const dots = (w, n, col, lw) => { for (const m of w.marks) if (n * w.pts.length > m.at) { g.strokeStyle = col; g.lineWidth = lw; g.lineCap = 'round'; g.stroke(new Path2D(m.d)); } };
const disc = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); }, rr = (x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const slab = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
// ---------- pictures of the real site, with smaller copies for when they are far away
const IMG = {}; async function load(n, f) { const im = await createImageBitmap(await (await fetch(`ui/${f}`)).blob()); const m = [im]; while (m.at(-1).width > 200) { const a = m.at(-1); m.push(await createImageBitmap(a, { resizeWidth: a.width >> 1, resizeHeight: a.height >> 1, resizeQuality: 'high' })); } IMG[n] = m; }
function pic(n, x, y, w, h, s) { const m = IMG[n]; const k = w * g.getTransform().a, sw = s ? s[2] : 1; let i = 0; while (i < m.length - 1 && m[i + 1].width * sw >= k) i++; const im = m[i], [a, b, c, d] = s || [0, 0, 1, 1]; g.imageSmoothingQuality = 'high'; g.drawImage(im, a * im.width, b * im.height, c * im.width, d * im.height, x, y, w, h); }

// ==================== A. the lie ====================
const A = {}; const aLook = (t) => track(t, [[1.62, [0, 0]], [1.74, [-1, 0.15]], [1.98, [-1, 0.15]], [2.08, [1, 0.1]], [2.22, [1, 0.1]], [2.36, [0, 0]], [2.86, [0, 0]], [3.0, [-0.85, 0.3]]]);
const STACK = { R: 172, x1: 322, x2: 726, y: 905 };
function lieStack(t, a, o, off = 1e9) { // Samajh / aa / gaya, filling the frame
  const s1 = fit('Samajh', 880), s2 = fit('gaya.', 700); rise('Samajh', 540, 668, s1, o.ring, seg(t, a, a + 0.36), seg(t, off, off + 0.22), { c: 1 }); rise('gaya.', 540, 1330, s2, o.ring, seg(t, a + 0.36, a + 0.72), seg(t, off + 0.05, off + 0.27), { c: 1 });
}
function roomA(t) {
  slab(-3e3, -3e3, 8e3, 9e3, C.orange); const off = 2.08;
  line([['Class', -1], ['12', -0.34]], 74, 440, 212, C.rust, t, off); line([['ka', 0.12], ['sabse', 0.42]], 74, 620, 190, C.rust, t, off + 0.02);
  const b = pop(seg(t, 0.74, 1.25)), bs = fit('bada', 930); if (b > 0 && t < off + 0.3) { g.save(); g.translate(70, 1010 - ei(seg(t, off, off + 0.26)) * 1500); g.scale(mix(0.3, 1, b), mix(0.3, 1, b)); text('bada', 0, 0, bs, C.rust); g.restore(); }
  const js = 262, R0 = js * 0.33, w1 = width('jh', js), x0 = 76, y0 = 1300, p = seg(t, 1.12, 1.5), m = io(seg(t, 2.05, 2.5)), drop = ei(seg(t, 2.06, 2.36)) * 1100;
  if (p > 0 && drop < 1100) { rise('jh', x0, y0 + drop, js, C.rust, p); rise('th?', x0 + w1 + R0 * 4.45, y0 + drop, js, C.rust, p); }
  lieStack(t, 2.24, { ring: C.rust });
  const big = io(seg(t, 1.02, 1.5)), nod = -Math.sin(Math.PI * seg(t, 2.5, 2.72)) * 46 + Math.sin(Math.PI * seg(t, 2.68, 2.98)) * 24, hop = -Math.sin(Math.PI * seg(t, 0.74, 0.98)) * 60;
  const ax = x0 + w1 + R0 * 1.06, at0 = (a, j, z) => mix(mix(a, j, big), z, m), R = at0(196, R0, STACK.R), yy = at0(1290, y0 - R0, STACK.y) + nod + hop;
  const e = { look: t < 1.5 ? track(t, [[-0.6, [0, 0]], [-0.46, [-0.6, -0.9]], [-0.3, [-0.6, -0.9]], [-0.16, [0.5, -0.95]], [0.04, [0.5, -0.95]], [0.2, [-0.5, -0.9]], [0.5, [0.6, -0.85]], [0.72, [0.6, -0.85]], [0.86, [-0.1, -1]], [1.05, [-0.1, -1]], [1.4, [0, 0]]]) : aLook(t), open: blink(t, 0.62, 1.56, 2.44) * (1 + 0), ring: C.rust, ball: C.cream, pup: C.navy, stem: eo(seg(t, 2.34, 2.62)) };
  eye(at0(330, ax, STACK.x1), yy, R, e); eye(at0(750, ax + R0 * 2.12, STACK.x2), yy, R, e);
}
// ==================== B. the lecture ====================
const chalk = [['Lecture dekha,', 800, 62, 3.5, 4.15], ['formula yaad rakhna', 700, 40, 4.1, 4.4], ['bas values daalo', 470, 40, 4.38, 4.66], ['baaki khud kar lena', 480, 40, 4.64, 4.95]].flatMap(([s, w, h, a, b], i) => { const ws = s.split(' '), n = s.length; let k = 0; return ws.map((word) => { const c = { ...write(word, 110 + (w * k) / n, [420, 580, 710, 840][i], (w * word.length) / n - 14, h), a: mix(a, b, k / n), b: mix(a, b, (k + word.length) / n), i }; k += word.length + 1; return c; }); });
const KNOB = [902, 1078];
function roomB(t) {
  slab(-4e3, -4e3, 1e4, 1e4, C.navy); rr(56, 224, 968, 790, 44, C.navyUp);
  g.save(); g.beginPath(); g.roundRect(56, 224, 968, 790, 44); g.clip();
  const cut = [];
  for (const c of chalk) { let k = 0; const e = [0, ...c.lifts, c.pts.length].sort((a, b) => a - b), n = seg(t, c.a, c.b) * c.pts.length; for (let i = 1; i < e.length; i++) if (n > e[i - 1] && e[i] - e[i - 1] > 1) stroke(c.pts.slice(e[i - 1], e[i]), (n - e[i - 1]) / (e[i] - e[i - 1]), c.i ? C.sky : C.cream, c.i ? 6 : 9); for (const m of c.marks) if (n > m.at) { g.strokeStyle = c.i ? C.sky : C.cream; g.lineWidth = c.i ? 6 : 9; g.lineCap = 'round'; g.stroke(new Path2D(m.d)); } }
  const p = seg(t, 4.42, 4.8); if (p > 0) { const x = 610 + (1 - eo(p)) * 700 + Math.max(0, t - 4.8) * 10; g.save(); g.translate(x, 958); g.transform(1, 0, -0.14 - 0.5 * (1 - eo(p)), 1, 0, 0); text('2x', 0, 0, 350, C.sky, { w: 800 }); g.restore(); }
  g.restore();
  const k = track(t, [[3.3, 0.05], [4.4, 0.24], [5.42, 1]], (x) => x ** 1.5), x = mix(90, KNOB[0], k); rr(60, KNOB[1] - 6, 960, 12, 6, '#2b5878'); rr(60, KNOB[1] - 6, x - 60, 12, 6, C.sky); disc(x, KNOB[1], 32, C.pink);
  phrase(540, 1340, 120, '.', t, 5.1, { look: track(t, [[3.4, [-0.6, -0.9]], [4.1, [0.7, -0.9]], [4.2, [-0.7, -0.8]], [4.5, [0.6, -0.8]], [4.9, [0.7, -0.7]], [5.05, [0, 0]], [5.5, [0, 0]], [5.62, [0.8, -0.7]]]), open: blink(t, 4.0, 5.3), ring: C.cream, ball: C.cream, pup: C.navy, glint: 0 });
}
// ==================== C. paper ====================
const fig = (s, x, y, size, col, p) => { g.save(); if (p < 1) { g.beginPath(); g.rect(x - 20, y - size * 1.5, 960 * eo(p) + 20, size * 2.6); g.clip(); } let k = x; for (const [ch, it] of s) { text(ch, k, y, size, col, { f: 'Lora', w: 500, it }); k += width(ch, size, { f: 'Lora', w: 500, it }); } g.restore(); };
const BOOK = ['All free electric charges in nature exist only', 'as integral multiples of a basic quantum of', 'One coulomb is the charge which, placed at', 'one metre from an equal and identical charge', 'The field at a point is the electrostatic force', 'experienced per unit vanishingly small charge'];
const BIG = [['Poori book', 505, 176], ['highlight', 822, 226], ['kar di.', 1134, 176]], SMALL = [[0, 262], [1, 322], [2, 572], [3, 632], [4, 916], [5, 976]];
const MARKS = [[262, 44, 0], [322, 44, 0], [505, 176, 1], [572, 44, 0], [632, 44, 0], [822, 226, 1], [916, 44, 0], [976, 44, 0], [1134, 176, 1]];
const Q1 = ['Charges of 2 μC and', '3 μC sit 30 cm apart.', 'Find the force', 'between them.'];
const P0 = 1080, likh = write('likhna', 120, 1420, 760, 128), likhPts = [[-140, 1412], ...likh.pts, ...curve(likh.pts.at(-1), [900, 1408], [930, 1412], [968, 1412])], BEAD = [P0 + 968, 1412];
const hash = (n) => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); };
function fall(t, a, i, f, x, y) { const d = t - a - hash(i) * 0.22; g.save(); if (d > 0) { g.translate(x, y); g.translate((hash(i + 9) - 0.5) * 300 * d, 3400 * d * d); g.rotate((hash(i + 5) - 0.5) * 4 * d); g.translate(-x, -y); } if (d < 0.9) f(); g.restore(); }
function roomC(t) {
  // the solution
  slab(-4e3, -4e3, 4e3 + P0, 1e4, C.pink);
  if (t < 8.2) {
    rise('Solution', 74, 420, fit('Solution', 900), C.plum, seg(t, 5.8, 6.2)); rise('padha.', 74, 610, 196, C.plum, seg(t, 6.42, 6.8));
    const L = [[['∫ ', 0], ['x', 1], [' cos ', 0], ['x', 1], [' d', 0], ['x', 1]], [['= ', 0], ['x', 1], [' sin ', 0], ['x', 1], [' − ∫ sin ', 0], ['x', 1], [' d', 0], ['x', 1]], [['= ', 0], ['x', 1], [' sin ', 0], ['x', 1], [' + cos ', 0], ['x', 1], [' + ', 0], ['C', 1]]];
    L.forEach((l, i) => { const y = 770 + i * 128, r = seg(t, 6.1 + i * 0.24, 6.34 + i * 0.24); if (r > 0) slab(74, y + 26, 880 * eo(r), 7, '#b81f57'); fig(l, 78, y, 80, C.plum, 1); });
    phrase(540, 1340, 120, '!', t, 6.86, { look: track(t, [[5.9, [-0.6, -0.9]], [6.1, [-0.8, -0.7]], [6.32, [0.8, -0.7]], [6.36, [-0.8, -0.6]], [6.56, [0.8, -0.6]], [6.6, [-0.8, -0.5]], [6.78, [0.8, -0.5]], [6.9, [0, 0]], [7.3, [0, 0]], [7.45, [1, -0.1]]]), open: blink(t, 7.1), ring: C.plum, ball: '#fff', pup: C.plum });
  }
  // the book
  g.save(); g.beginPath(); g.rect(P0 - (t > 11.6 ? 600 : 0), -4e3, 9e3, 1e4); g.clip(); g.translate(P0, 0); slab(-600, -4e3, 9e3, 1e4, C.page);
  if (t < 10.4) {
    const gr = g.createLinearGradient(0, 0, 110, 0); gr.addColorStop(0, 'rgba(29,30,36,.22)'); gr.addColorStop(1, 'rgba(29,30,36,0)'); g.fillStyle = gr; g.fillRect(0, -500, 110, 3000);
    MARKS.forEach(([y, s, big], i) => { const a = 7.72 + 1.0 * (1 - (1 - i / 9) ** 1.35), p = io(seg(t, a, a + 0.26)); if (p > 0) { const h = big ? s * 0.98 : 58; g.fillStyle = C.yellow; g.beginPath(); g.moveTo(56, y - h * 0.8); g.lineTo(56 + 962 * p, y - h * 0.86); g.lineTo(48 + 962 * p, y + h * 0.24); g.lineTo(44, y + h * 0.3); g.fill(); } });
    SMALL.forEach(([i, y]) => text(BOOK[i], 74, y, 41, C.ink, { f: 'Lora', w: 500 })); BIG.forEach(([s, y, z]) => text(s, 70, y, Math.min(z, fit(s, 930)), C.ink));
    if (t > 9.5) for (let i = 0; i < 15; i++) { const o = i * 0.022 + hash(i) * 0.06, p = io(seg(t, 9.5 + o, 9.8 + o)), l = i % 2; if (p > 0) { g.fillStyle = C.yellow; g.beginPath(); const x = l ? 1140 - 1220 * p : -60, w = 1220 * p; g.roundRect(x, i * 132 - 20, w, 150, 40); g.fill(); } }
  }
  if (t >= 10.2 && t < 11.6) slab(0, -4e3, 9e3, 1e4, C.yellow);
  if (t > 9.9 && t < 11.6) { line([['Phir', 10.12], ['paper', 10.4]], 74, 500, 200, C.brown, t); line([['saamne', 10.78], ['aaya…', 11.05]], 74, 700, fit('saamne aaya…', 910), C.brown, t); }
  // the answer sheet lands on the words
  const land = seg(t, 11.0, 11.42), away = 12.75;
  if (land > 0) {
    const e = ei(land), s = mix(1.5, 1, e), done = land >= 1 ? Math.exp(-(t - 11.42) * 9) * Math.cos((t - 11.42) * 38) * 0.012 : 0;
    g.save(); g.translate(540, 960 + (1 - e) * 3500); g.rotate(mix(-0.32, 0, e)); g.scale(s - done, s - done); g.translate(-540, -960);
    if (land < 1) { g.shadowColor = 'rgba(51,35,10,.45)'; g.shadowBlur = 90 * (1 - e) + 20; g.shadowOffsetY = 160 * (1 - e); } slab(-190, -420, 1460, 2760, C.page); g.shadowColor = 'transparent';
    if (t < 14) {
      for (let i = 0; i < 13; i++) { const p = 1 - io(seg(t, away - 0.05 + i * 0.03, away + 0.42 + i * 0.03)); if (p > 0) slab(-190, 806 + i * 92, 1460 * p, 3, '#c5cad8'); }
      const F = { f: 'Lora', w: 500 }; let i = 0; fall(t, away, 40, () => text('1.', 74, 330, 62, C.ink, F), 90, 330); fall(t, away, 41, () => text('[3]', 930, 726, 52, C.ink, F), 950, 700);
      Q1.forEach((l, r) => { let x = 148; for (const w of l.split(' ')) { const X = x, y = 330 + r * 92; fall(t, away, i++, () => text(w, X, y, 72, C.ink, F), X + 40, y); x += width(w + ' ', 72, F); } });
      fall(t, away + 0.05, 50, () => line([['Aur', 11.92], ['dimaag?', 12.14]], 148, 976, 150, C.ink, t), 540, 940);
    }
    g.restore();
  }
  if (t > 11.6) {
    const apart = io(seg(t, 17.35, 17.95)), up = -120 * apart, dn = 96 * apart;
    rise('Blank.', 540, 1330, 92, C.ink, seg(t, 13.5, 13.86), seg(t, 14.7, 14.92), { c: 1 });
    line([['Dekhna…', 15.42]], 540, 850 + up, 220, C.ink, t, 1e9, { c: 1 }); line([['aur', 16.12], ['khud', 16.34]], 540, 1040 + dn * 0.2, 116, C.ink, t, 17.3, { c: 1 });
    line([['do', 17.4], ['alag', 17.6, C.leaf], ['cheezein.', 17.95]], 540, 1044, fit('do alag cheezein.', 900), C.ink, t, 1e9, { c: 1 });
    g.save(); g.translate(0, dn); const n = seg(t, 16.42, 17.3), tip = stroke(likhPts, ss(n) * 0.3 + n * 0.7, C.leaf, 19); dots(likh, ss(n) * 0.3 + n * 0.7, C.leaf, 19); if (tip) disc(tip[0], tip[1], mix(13, 30, eo(seg(t, 17.3, 17.7))), C.green); g.restore();
  }
  // eyes that outlast the yellow and the paper
  if (t < 10.3 && t > 7.4) phrase(540, 1340, 120, '!', t, 8.9, { off: 9.55, look: track(t, [[7.6, [-1, -0.7]], [7.9, [0.8, -0.9]], [8.1, [-0.7, -0.8]], [8.3, [0.8, -0.7]], [8.45, [-0.7, -0.5]], [8.6, [0.8, -0.5]], [8.8, [0, 0]]]), open: blink(t, 9.12, 9.9), ring: C.ink, ball: '#fff', pup: C.ink });
  else if (t >= 10.3) {
    const s = 120, R = s * PH.R, w1 = width('Samajh', s), w2 = width('gaya!', s), ex = 540 - (w1 + w2 + R * 4.55 + s * PH.gap * 2) / 2 + w1 + s * PH.gap + R + R * 1.175;
    const [cx, cy, r] = track(t, [[10.3, [ex, 1340 - R, R]], [11.0, [540, 1240, 56]], [12.9, [540, 1240, 56]], [13.3, [540, 1120, 40]], [14.75, [540, 1120, 40]], [15.25, [540, 505, 118]], [17.35, [540, 505, 118]], [17.95, [540, 420, 110]]], io);
    const look = track(t, [[10.3, [0, 0]], [10.5, [-0.3, -0.9]], [11.1, [0.2, -1]], [11.5, [-0.7, -1]], [11.8, [0.7, -1]], [12.0, [-0.5, -0.9]], [12.35, [0, 0]], [13.7, [0, 0]], [13.85, [-0.9, 0]], [14.2, [-0.9, 0]], [14.34, [0.9, 0]], [14.62, [0.9, 0]], [14.75, [0, 0]], [15.4, [0, 0]], [15.5, [-0.8, 0]], [15.75, [0.8, 0]], [16.0, [0, 0]], [16.4, [-0.9, 0.9]], [17.25, [0.9, 0.9]], [17.7, [0.7, 1]]]);
    const e = { look, open: blink(t, 10.9, 12.5, 13.42, 14.5, 16.1, 17.9), ring: C.ink, ball: '#fff', pup: C.ink, pr: track(t, [[12.4, 0.5], [12.6, 0.26], [14.75, 0.26], [15.1, 0.5]]) }; eye(cx - r * 1.175, cy, r, e); eye(cx + r * 1.175, cy, r, e);
  }
  g.restore();
}
// ==================== D. Vesper ====================
const K = 960 / 366, PX = 60 - 12 * K, PY = 1577, css = (x, y) => [PX + x * K, PY + y * K];
const name = writeName(90, 1010, 900), [rx0, ry] = css(32, 246.4), [rx1] = css(358, 246.4);
const nameLen = name.pts.length, NAME = even([[-160, 1000], ...name.pts]), TAIL = even([...curve(name.pts.at(-1), [1050, 1000], [1052, 1060], [1052, 1200]), [1052, ry - 90], ...curve([1052, ry - 90], [1052, ry - 20], [1030, ry], [960, ry]), [rx0, ry]]);
const star = name.marks[0].d.match(/-?[\d.]+/g).map(Number);
let CARD = '#1c4035';
/** A piece of a real screenshot, in the site's own pixels, where it belongs on the page. */
function piece(n, [x, y, w, h], p = 1, s = 1) { if (p <= 0) return; const [a, b] = css(x, y); g.save(); if (p < 1) { g.beginPath(); g.rect(a, b, w * K * eo(p), h * K); g.clip(); } if (s !== 1) { g.translate(a + (w * K) / 2, b + (h * K) / 2); g.scale(s, s); g.translate(-a - (w * K) / 2, -b - (h * K) / 2); } pic(n, a, b, w * K, h * K, [x / 390, y / 844, w / 390, h / 844]); g.restore(); }
const TAP = [26.3, 28.55];
function wave(t) { // the line speaks: the site's own wave packet, shaking while you say the next line
  const y0 = css(0, 400)[1], yr = css(0, 344.1)[1], on = seg(t, 23.4, 23.8), rest = io(seg(t, 26.26, 26.46)); if (on <= 0 || t > 26.56) return;
  const amp = (seg(t, 24.15, 24.35) * (0.45 + 0.55 * Math.abs(Math.sin(t * 9.1) * Math.sin(t * 5.3 + 1))) * (1 - seg(t, 25.25, 25.6)) + 0.05 * on) * 120 * (1 - rest), pts = [];
  for (let i = 0; i <= 200; i++) { const u = i / 200; pts.push([mix(rx0, rx1, u), mix(y0, yr, rest) - amp * Math.exp(-(((u - 0.5) / 0.2) ** 2)) * Math.sin((u - 0.5) * 46 - t * 14) * (0.7 + 0.3 * Math.sin(u * 23 + t * 11))]); }
  stroke(pts, eo(on), C.mint, mix(11, 5, rest));
}
function sheet(t) {
  const p = eo(seg(t, 20.35, 21.0)); if (p <= 0) return; g.save(); g.translate(0, (1 - p) * 900);
  const third = io(seg(t, 28.6, 28.95)), h = mix(440, 511.1, third), [x, y] = css(12, 149.7); g.fillStyle = CARD; g.beginPath(); g.roundRect(x, y, 366 * K, h * K, [4 * K, 28 * K, 28 * K, 28 * K]); g.fill();
  piece('try0', [30, 171.7, 330, 37], seg(t, 20.72, 21.2)); piece('try0', [30, 208.7, 330, 34], seg(t, 20.95, 21.45)); piece('try0', [30, 254, 330, 88], seg(t, 22.0, 22.5));
  piece('try2', [30, 342, 330, 97], seg(t, 26.44, 26.9)); piece('try2', [30, 440, 330, 66], seg(t, 28.62, 29.0));
  const press = Math.max(...TAP.map((a) => Math.sin(Math.PI * seg(t, a - 0.06, a + 0.16)))), bs = 1 - 0.05 * press;
  if (third < 0.5) piece('try1', [31, 519, 328, 50], 1, bs * (1 - third * 0.3)); else { piece('try2', [31, 532, 328, 50], 1, mix(0.85, 1, third)); piece('try2', [31, 589, 328, 50], 1, mix(0.85, 1, third)); }
  // the reasons
  [['Coulomb’s law', 256.4, 27.55], ['Put the numbers', 354.1, 27.85], ['Force', 451.8, 28.95]].forEach(([s, yy, a]) => { const q = pop(seg(t, a, a + 0.4)) * (1 - io(seg(t, 29.2, 29.5))); if (q <= 0) return; const [lx, ly] = css(32, yy); slab(lx - 4, ly - 6, 520, 62, CARD); rr(lx - 14, ly - 10, (width(s, 43, { w: 640 }) + 40) * cl(q), 64, 12, C.mint); g.save(); g.beginPath(); g.rect(lx - 14, ly - 10, (width(s, 43, { w: 640 }) + 40) * cl(q), 64); g.clip(); text(s, lx + 4, ly + 38, 43, C.green, { w: 640 }); g.restore(); });
  wave(t);
  for (const a of TAP) { const q = seg(t, a - 0.28, a - 0.02), z = seg(t, a + 0.08, a + 0.4); if (q > 0 && z < 1) { const [bx, by] = css(210, 545); g.globalAlpha = 0.92 * (1 - z); disc(bx + (1 - eo(q)) * 260, by + (1 - eo(q)) * 420, mix(74, 50, eo(q)) + z * 120, C.cream); g.globalAlpha = 1; } }
  g.restore();
}
const BASE = PY + 844 * K + 34, STEPS = [[-1020, 1500, 1560], [540, 0, 1560], [2970, -1500, 3300], [5400, -3000, 1560], [7830, -4500, 3300]].map(([x, dy, w]) => ({ x, y: BASE + dy, w }));
function phone(n, x, y, p = 1) { const w = 390 * K, h = 844 * K, a = x - w / 2, b = y - h - 34; g.save(); g.globalAlpha = 1; rr(a - 34, b - 34, w + 68, h + 68, 168, '#07080a'); g.strokeStyle = 'rgba(244,241,234,.28)'; g.lineWidth = 7; g.beginPath(); g.roundRect(a - 30, b - 30, w + 60, h + 60, 164); g.stroke(); g.beginPath(); g.roundRect(a, b, w, h, 134); g.clip(); pic(n, a, b, w, h); g.restore(); }
function laptop(n, x, y) { const w = 2640, h = 1650, a = x - w / 2, b = y - h - 130; rr(a - 50, b - 50, w + 100, h + 130, 90, '#07080a'); g.strokeStyle = 'rgba(244,241,234,.28)'; g.lineWidth = 8; g.beginPath(); g.roundRect(a - 46, b - 46, w + 92, h + 122, 86); g.stroke(); g.save(); g.beginPath(); g.roundRect(a, b, w, h, 34); g.clip(); pic(n, a, b, w, h); g.restore(); g.fillStyle = '#c9c8c4'; g.beginPath(); g.roundRect(x - 1580, y - 84, 3160, 84, [14, 14, 60, 60]); g.fill(); slab(x - 1580, y - 84, 3160, 12, '#f4f1ea'); rr(x - 260, y - 84, 520, 30, [0, 0, 26, 26], '#96958f'); }
function stairs(t) {
  SUB.forEach(([id, label, dark, col], i) => {
    const s = STEPS[i], d = [0.1, -9, 0, 0.13, 0.26][i], e = i === 1 ? 1 : pop(seg(t, 29.72 + d, 30.4 + d)); if (e <= 0) return; g.save(); g.translate(0, (1 - e) * 9000 + (i === 1 ? 0 : 0));
    slab(s.x - s.w / 2 - 2, s.y, s.w + 4, 3e4, col); const k = (s.w * 0.74) / 380, ox = s.x - 190 * k, oy = s.y + 1010; g.save(); g.translate(ox, oy); g.scale(k, k); g.strokeStyle = dark; g.lineWidth = 7 * (1500 / s.w) ** 0.4; g.lineCap = g.lineJoin = 'round'; g.beginPath(); pointsOf(id, 210).forEach(([x, y], j) => (j ? g.lineTo(x, y) : g.moveTo(x, y))); g.stroke(); g.restore();
    text(label, s.x, s.y + 690, Math.min(430, fit(label, s.w * 0.8)), dark, { c: 1 });
    if (i === 1) { if (t > 29.3) { const o = eo(seg(t, 29.3, 29.75)); g.save(); if (o < 1) { const [a, b] = css(12, 149.7); g.beginPath(); g.rect(mix(a, a - 400, o), mix(b, PY - 300, o), mix(366 * K, 2000, o), mix(511 * K, 3000, o)); g.clip(); } phone('try2', 540, BASE); g.restore(); } } else if (i % 2) phone(`ph-${id}`, s.x, s.y); else if (i) laptop(`pc-${id}`, s.x, s.y); else phone(`ph-${id}`, s.x, s.y); g.restore();
  });
}
const G0 = [7830 - 1800, -9000 - 3200], GS = 1 / 0.3; const dGround = (t) => io(seg(t, 29.3, 30.1));
const endName = writeName(110, 1010, 860), END = even([[-160, 1000], ...endName.pts, ...curve(endName.pts.at(-1), [1000, 1000], [1100, 1010], [1260, 1010])]), endStar = endName.marks[0].d.match(/-?[\d.]+/g).map(Number);
const sach = write('sach mein', 200, 1540, 680, 82), SACH = even([[-160, 1534], ...sach.pts, ...curve(sach.pts.at(-1), [960, 1530], [1080, 1536], [1240, 1536])]);
function roomD(t) {
  slab(-4e4, -4e4, 9e4, 9e4, blend(C.green, C.night, dGround(t)));
  if (t < 21.6) {
    rise('Isliye,', 90, 640, 180, C.pale, seg(t, 18.95, 19.35)); const n = seg(t, 18.85, 20.1); stroke(NAME, ss(n) * 0.5 + n * 0.5, C.mint, 15); if (n > 0.3) disc(star[0], star[1], 20 * pop(seg(t, 19.75, 20.1)), C.cream);
  }
  if (t < 29.6) stroke(TAIL, io(seg(t, 20.12, 21.0)), C.mint, mix(15, 5, seg(t, 20.5, 21)), io(seg(t, 20.5, 21.25)) * 0.72);
  if (t < 29.7) sheet(t);
  const X = 74, y1 = 1838, z = 128, col = C.pale;
  if (t > 20.5 && t < 29.8) {
    line([['Board', 20.95], ['ka', 21.2], ['question,', 21.35]], X, y1 - 62, 104, col, t, 23.1); line([['ek-ek', 22.0, C.mint], ['line', 22.4, C.mint], ['mein.', 22.65]], X, y1 + 50, 104, col, t, 23.12);
    line([['Agli', 23.35], ['line?', 23.6]], X, y1 + 20, 168, col, t, 24.05); line([['Pehle', 24.2], ['tum', 24.5, C.mint], ['bolo.', 24.72, C.mint]], X, y1 + 20, fit('Pehle tum bolo.', 930), col, t, 25.5); line([['Phir', 25.7], ['tap', 25.95, C.mint], ['karo.', 26.15]], X, y1 + 20, fit('Phir tap karo.', 900), col, t, 26.8);
    line([['Har', 26.98], ['line', 27.25], ['ke', 27.45], ['saath,', 27.6]], X, y1 - 62, 112, col, t, 28.98); line([['kyun.', 28.05, C.mint]], X, y1 + 72, 150, col, t, 29.0);
  }
  if (t > 29.2) {
    stairs(t);
    line([['Paanchon', 29.85], ['subjects.', 30.3]], 3840, -5200, 1170, C.cream, t, 31.0, { c: 1 });
    line([['Phone', 31.2], ['pe,', 31.5]], 5400, -1660, 470, C.cream, t, 32.05, { c: 1 }); line([['laptop', 32.0], ['pe.', 32.35]], 7830, -2960, 640, C.cream, t, 32.82, { c: 1 });
    { const p = pop(seg(t, 32.98, 33.45)); if (p > 0) { g.save(); g.translate(7830, -2860); g.scale(p, p); text('Free.', 0, 0, 1330, C.mint, { c: 1 }); g.restore(); } }
  }
  if (t > 33.4) {
    g.save(); g.translate(...G0); g.scale(GS, GS); const off = 36.88, o = { ring: C.cream, ball: C.cream, pup: C.night };
    line([['Is', 34.2], ['baar,', 34.42]], 540, 366, 130, C.mint, t, off - 0.02, { c: 1 }); lieStack(t, 34.98, o, off);
    const nod = -Math.sin(Math.PI * seg(t, 35.3, 35.54)) * 40 + Math.sin(Math.PI * seg(t, 35.5, 35.8)) * 20, gone = ei(seg(t, off, off + 0.24)), look = track(t, [[33.9, [0, 1]], [34.6, [0, 0.7]], [34.95, [0, 0]]]), stem = eo(seg(t, 35.0, 35.3)) * (1 - gone), wink = track(t, [[36.42, 1], [36.52, 0.05], [36.68, 0.05], [36.78, 1]]);
    if (gone < 1) { const oy = STACK.y + nod; eye(STACK.x1, oy, STACK.R * (1 - gone), { ...o, look, stem, open: blink(t, 34.7), glint: t < off ? 1 : 0 }); eye(STACK.x2, oy, STACK.R * (1 - gone), { ...o, look, stem, open: Math.min(wink, blink(t, 34.7)) }); }
    if (t < 37.3) { const n = seg(t, 36.1, 36.62), q = io(seg(t, off - 0.05, off + 0.35)); stroke(SACH, n, C.mint, 15, q); if (q < 0.1) dots(sach, n * 1.15 - 0.1, C.mint, 15); }
    const n = seg(t, off + 0.12, off + 0.85); stroke(END, n * 0.6 + ss(n) * 0.4, C.mint, 15);
    if (t >= off) { const p = io(seg(t, off, off + 0.75)), gx = STACK.x1 + STACK.R * 0.18, gy = STACK.y - STACK.R * 0.2; disc(mix(gx, endStar[0], p), mix(gy, endStar[1], p) - Math.sin(Math.PI * p) * 160, mix(17, 21, p) + 12 * Math.sin(Math.PI * seg(t, off + 0.72, off + 1.0)), C.cream); }
    line([['vesper.co.in', 37.45]], 540, 1300, 108, C.cream, t, 1e9, { c: 1, w: 640 }); g.restore();
  }
}
// ==================== one camera through all of it ====================
const portal = (parent, x, y, r, draw) => ({ parent, x, y, r, s: r / 1210, draw });
const pupil = eyeAt(STACK.x1, STACK.y, STACK.R, [-0.85, 0.3]);
const R = { A: { draw: roomA }, B: portal('A', ...pupil, STACK.R * 0.5 - 1, roomB), C: portal('B', ...KNOB, 31, roomC), D: portal('C', BEAD[0], BEAD[1] + 96, 29, roomD) };
const up = (n, c) => { const r = R[n]; return { x: r.x + (c.x - 540) * r.s, y: r.y + (c.y - 960) * r.s, z: c.z / r.s }; }, order = 'ABCD';
const CAM = [ // time, room, x, y, zoom, way of getting there from the one before
  [-1, 'A', 540, 930, 1.06], [2.05, 'A', 540, 960, 1, 'd'], [2.95, 'A', 540, 950, 1.05, 'd'], [3.62, 'B', 540, 960, 1, 'go'], [5.35, 'B', 540, 950, 1.035, 'd'], [5.95, 'C', 540, 960, 1, 'go'], [7.3, 'C', 540, 950, 1.03, 'd'], [7.8, 'C', P0 + 540, 960, 1, 'go'], [9.4, 'C', P0 + 540, 960, 1.05, 'd'], [10.1, 'C', P0 + 540, 960, 1, 'go'],
  [12.6, 'C', P0 + 540, 960, 1.03, 'd'], [13.4, 'C', P0 + 540, 960, 0.94, 'go'], [14.7, 'C', P0 + 540, 970, 0.92, 'd'], [15.3, 'C', P0 + 540, 960, 1, 'go'], [18.3, 'C', P0 + 540, 950, 1.03, 'd'], [19.15, 'D', 540, 960, 1, 'go'], [20.2, 'D', 540, 970, 1.03, 'd'], [21.0, 'D', 540, 2460, 1, 'go'], [23.3, 'D', 540, 2470, 1.015, 'd'], [24.3, 'D', 540, 2500, 1.03, 'go'], [26.9, 'D', 540, 2490, 1.035, 'd'],
  [27.6, 'D', 540, 2470, 1.04, 'go'], [29.2, 'D', 540, 2480, 1, 'd'], [30.35, 'D', 3840, -300, 0.0885, 'go'], [30.95, 'D', 3840, -300, 0.091, 'd'], [31.55, 'D', 5400, -480, 0.4, 'go'], [31.85, 'D', 5400, -480, 0.41, 'd'], [32.4, 'D', 7830, -1900, 0.3, 'go'], [33.55, 'D', 7830, -1950, 0.31, 'd'], [34.25, 'D', 7830, -9000, 0.3, 'go'], [36.8, 'D', 7830, -9000, 0.312, 'd'], [37.6, 'D', 7830, -9000, 0.3, 'go'], [DUR + 1, 'D', 7830, -9000, 0.306, 'd']];
function camera(t) {
  let i = CAM.length - 1; while (i > 1 && t < CAM[i - 1][0]) i--; const [ta, ra, xa, ya, za] = CAM[i - 1], [tb, rb, xb, yb, zb, how] = CAM[i]; let a = { x: xa, y: ya, z: za }, b = { x: xb, y: yb, z: zb }; if (ra !== rb) b = up(rb, b);
  const u = seg(t, ta, tb), p = how === 'go' ? io(u) : u, z = a.z * (b.z / a.z) ** p, k = Math.abs(Math.log(b.z / a.z)) < 0.05 ? p : (1 / a.z - 1 / z) / (1 / a.z - 1 / b.z); // zoom by a constant ratio, straight at the target
  return { room: ra, x: mix(a.x, b.x, k), y: mix(a.y, b.y, k), z };
}
function shakeAt(t) { const d = t - 11.42; return d > 0 && d < 0.6 ? Math.exp(-d * 11) * Math.sin(d * 70) * 16 : 0; }
function draw(t) {
  g.setTransform(1, 0, 0, 1, 0, 0); let c = camera(t), n = c.room; const paint = (n, c) => {
    const child = order[order.indexOf(n) + 1], r = child && R[child], cover = r && r.r * c.z > 1130 && Math.hypot((r.x - c.x) * c.z, (r.y - c.y) * c.z) < 40;
    if (!cover) { g.save(); g.translate(540, 960 + shakeAt(t)); g.scale(c.z, c.z); g.translate(-c.x, -c.y); R[n].draw(t); g.restore(); }
    if (r && r.r * c.z > 40 && t > { B: 2.95, C: 5.35, D: 18.2 }[child]) { g.save(); if (!cover) { g.beginPath(); g.arc(540 + (r.x - c.x) * c.z, 960 + (r.y - c.y) * c.z, r.r * c.z, 0, 7); g.clip(); } paint(child, { x: 540 + (c.x - r.x) / r.s, y: 960 + (c.y - r.y) / r.s, z: c.z * r.s }); g.restore(); }
  }; paint(n, c);
}
// ---------- light and tooth, the same over everything
const tooth = Object.assign(document.createElement('canvas'), { width: 540, height: 540 }); { const c = tooth.getContext('2d'), d = c.createImageData(540, 540); for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (hash(i * 0.37) - 0.5) * 120; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; } c.putImageData(d, 0, 0); }
function finish() {
  out.globalAlpha = 1; let gr = out.createRadialGradient(140, 60, 0, 140, 60, 2100); gr.addColorStop(0, 'rgba(255,255,255,.13)'); gr.addColorStop(0.45, 'rgba(255,255,255,0)'); gr.addColorStop(0.55, 'rgba(10,8,20,0)'); gr.addColorStop(1, 'rgba(10,8,20,.2)'); out.fillStyle = gr; out.fillRect(0, 0, W, H);
  out.save(); out.globalCompositeOperation = 'soft-light'; out.globalAlpha = 0.16; out.fillStyle = out.createPattern(tooth, 'repeat'); out.fillRect(0, 0, W, H); out.restore();
}
window.DUR = FILM; window.camera = camera;
window.render = (t) => {
  t = Math.min(clock(t), DUR); const a = camera(t), b = camera(t + 1 / 60), v = Math.abs(Math.log(b.z / a.z)) * 700 + Math.hypot(b.x - a.x, b.y - a.y) * a.z * (a.room === b.room ? 1 : 0), n = Q.get('fast') ? 1 : t > 10.98 && t < 11.44 ? 21 : v < 5 ? 1 : Math.min(33, 5 + Math.round(v / 7));
  for (let i = 0; i < n; i++) { draw(t + (n > 1 ? ((i + 0.5) / n - 0.5) / 56 : 0)); out.globalAlpha = 1 / (i + 1); out.drawImage(layer, 0, 0); } finish();
};
(async () => {
  await Promise.all([400, 500, 640, 700, 800].map((w) => document.fonts.load(`${w} 40px Archivo`, 'Aa')).concat([document.fonts.load('500 40px Lora', 'Aa'), document.fonts.load('italic 500 40px Lora', 'x')]));
  await Promise.all([['try0', 'try0.png'], ['try1', 'try1.png'], ['try2', 'try2.png'], ...SUB.flatMap(([s]) => [`ph-${s}`, `pc-${s}`].map((n) => [n, `${n}.jpg`]))].map((a) => load(...a)));
  const c = new OffscreenCanvas(1, 1).getContext('2d'); c.drawImage(IMG.try0[0], 600, 1400, 1, 1, 0, 0, 1, 1); CARD = `rgb(${[...c.getImageData(0, 0, 1, 1).data].slice(0, 3)})`; window.READY = true;
})();
