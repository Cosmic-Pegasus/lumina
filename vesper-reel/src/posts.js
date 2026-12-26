// Five Instagram posts cut out of one drawing, 5400 x 1350. Things cross the cuts; words never do.
import { write } from './letters.js'; import { writeName } from './name.js'; import { pointsOf } from './lines.js';
const W = 5400, H = 1350, cv = document.getElementById('v'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { alpha: false });
const C = { night: '#17181c', cream: '#f4f1ea', orange: '#ff935f', rust: '#48190b', page: '#f7f6f8', ink: '#1d1e24', yellow: '#ffd24f', green: '#0c3126', mint: '#86e0a4', leaf: '#0f7444', pale: '#e9f8ec', navy: '#0c2c47' };
const SUB = [['english', 'English', '#38260a', '#f6bd55'], ['physics', 'Physics', '#0c3126', '#86e0a4'], ['chemistry', 'Chemistry', '#0c2c47', '#76c5f4'], ['mathematics', 'Maths', '#43112f', '#ff9dbb'], ['physical-education', 'Phys Ed', '#48190b', '#ff935f']];
const font = (s, o = {}) => { g.font = `${o.w || 700} ${s}px ${o.f || 'Archivo'}`; g.letterSpacing = `${(o.ls ?? (o.f ? 0 : s > 90 ? -0.045 : -0.025)) * s}px`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; };
const width = (s, z, o) => { font(z, o); return g.measureText(s).width; }, fit = (s, w, o) => (w / width(s, 100, o)) * 100;
const text = (s, x, y, z, col, o = {}) => { font(z, o); g.fillStyle = col; if (o.c) x -= g.measureText(s).width / 2; g.fillText(s, x, y); return x + g.measureText(s).width; };
const words = (list, x, y, z) => { for (const [s, col] of list) x = text(s, x, y, z, col) + z * 0.24; };
const disc = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }, slab = (x, y, w, h, col) => { g.fillStyle = col; g.fillRect(x, y, w, h); };
function eye(x, y, R, look, { ring = C.rust, ball = C.cream, pup = C.navy, wink } = {}) {
  disc(x, y, R, ring); if (wink) { g.strokeStyle = pup; g.lineWidth = R * 0.2; g.lineCap = 'round'; g.beginPath(); g.arc(x, y - R * 0.1, R * 0.5, 0.35, Math.PI - 0.35); g.stroke(); return; }
  disc(x, y, R * 0.83, ball); const px = x + look[0] * R * 0.3, py = y + look[1] * R * 0.3; disc(px, py, R * 0.5, pup); disc(px + R * 0.18, py - R * 0.2, R * 0.1, C.cream);
}
const curve = (a, b, c, d, n = 60) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, u = 1 - t; return [0, 1].map((k) => u ** 3 * a[k] + 3 * u * u * t * b[k] + 3 * u * t * t * c[k] + t ** 3 * d[k]); });
const trace = (pts, col, w) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
const GREEN = [3010, 640, 1090], NIGHT = [5420, 560, 1330], inCircle = ([x, y, r], f) => { g.save(); g.beginPath(); g.arc(x, y, r, 0, 7); g.clip(); f(); g.restore(); };
const greenArea = (f) => { g.save(); g.beginPath(); g.arc(...GREEN, 0, 7); g.rect(3010, 0, 2400, H); g.clip(); f(); g.restore(); };
const STEP = 262, X0 = 4090, TOP = [1130, 1035, 940, 845, 750];
function draw(img) {
  slab(0, 0, W, H, C.orange); greenArea(() => slab(0, 0, W, H, C.green)); inCircle(NIGHT, () => slab(0, 0, W, H, C.night));
  // 1: the lie
  text('Class 12 ka', 76, 250, 150, C.rust); text('sabse', 76, 398, 150, C.rust); text('bada', 70, 640, 290, C.rust);
  const js = 222, R = js * 0.33, w1 = width('jh', js), y = 860; text('jh', 72, y, js, C.rust); text('th?', 72 + w1 + R * 4.45, y, js, C.rust); eye(72 + w1 + R * 1.06, y - R, R, [0.75, 0.85]); eye(72 + w1 + R * 3.18, y - R, R, [0.75, 0.85]);
  // 2: the paper, already sliding into 1
  text('Phir paper', 1156, 200, 150, C.rust); text('saamne aaya.', 1156, 340, fit('saamne aaya.', 760), C.rust);
  g.save(); g.translate(1525, 1010); g.rotate(-0.075); g.shadowColor = 'rgba(60,20,8,.38)'; g.shadowBlur = 70; g.shadowOffsetY = 26; slab(-590, -560, 1080, 1300, C.page); g.shadowColor = 'transparent';
  g.save(); g.beginPath(); g.rect(-590, -560, 1080, 1300); g.clip(); for (let i = 0; i < 8; i++) slab(-590, -92 + i * 84, 1080, 3, '#c5cad8');
  const F = { f: 'Lora', w: 500 }; text('1.', -300, -430, 50, C.ink, F); ['Charges of 2 μC and 3 μC', 'sit 30 cm apart. Find the', 'force between them.'].forEach((s, i) => text(s, -245, -430 + i * 72, 50, C.ink, F)); text('[3]', 350, -190, 44, C.ink, F);
  eye(-3, 14, 62, [0, 0], { ring: C.ink, ball: '#fff', pup: C.ink }); eye(143, 14, 62, [0, 0], { ring: C.ink, ball: '#fff', pup: C.ink }); text('Blank.', 70, 176, 96, C.ink, { c: 1 }); g.restore(); g.restore();
  // the one line, from the first post to the last
  const nm = writeName(2262, 800, 880), wave = Array.from({ length: 261 }, (_, i) => { const u = i / 260, x = 3170 + 300 * u; return [x, 800 - 120 * Math.exp(-(((u - 0.36) / 0.2) ** 2)) * Math.sin((u - 0.36) * 40)]; });
  const base = [[-40, 1215], [260, 1215], ...curve([260, 1215], [620, 1215], [760, 1302], [1100, 1300]), ...curve([1100, 1300], [1560, 1297], [1800, 1290], [1990, 1130]), ...curve([1990, 1130], [2130, 1012], [2090, 806], nm.pts[0]), ...nm.pts, ...curve(nm.pts.at(-1), [nm.pts.at(-1)[0] + 20, 800], [3150, 800], wave[0], 12), ...wave];
  const stairs = [[3900, 1250], [X0 - 60, 1250], ...curve([X0 - 60, 1250], [X0 - 10, 1250], [X0, 1240], [X0, 1200], 16)]; TOP.forEach((t, i) => stairs.push([X0 + i * STEP, t], [X0 + (i + 1) * STEP, t])); stairs.push([W + 40, TOP[4]]);
  trace(base, C.rust, 14); g.save(); g.beginPath(); g.translate(1525, 1010); g.rotate(-0.075); g.rect(-590, -560, 1080, 1300); g.setTransform(1, 0, 0, 1, 0, 0); g.clip(); trace(base, C.leaf, 14); g.restore(); greenArea(() => { g.save(); g.beginPath(); g.rect(0, 0, W, H); g.translate(1525, 1010); g.rotate(-0.075); g.rect(-590, -560, 1080, 1300); g.setTransform(1, 0, 0, 1, 0, 0); g.clip('evenodd'); trace(base, C.mint, 14); g.restore(); });
  const st = nm.marks[0].d.match(/-?[\d.]+/g).map(Number); disc(st[0], st[1], 20, C.cream);
  // 3: the answer
  text('Dekhna aur khud likhna,', 2262, 215, fit('Dekhna aur khud likhna,', 880), C.pale); text('do alag cheezein hain.', 2262, 312, fit('Dekhna aur khud likhna,', 880), C.mint);
  text('Board ke questions,', 2262, 1115, 92, C.pale); words([['ek-ek line', C.mint], ['mein.', C.pale]], 2262, 1215, 92);
  // 4: the thing itself
  words([['Pehle', C.pale], ['tum bolo.', C.mint]], 3316, 200, 128); words([['Phir', C.pale], ['tap karo.', C.mint]], 3316, 330, 128);
  const pw = 600, ph = (pw * 844) / 390, px = 3420, py = 420; g.fillStyle = '#07080a'; g.beginPath(); g.roundRect(px - 18, py - 18, pw + 36, ph + 36, 96); g.fill(); g.strokeStyle = 'rgba(244,241,234,.3)'; g.lineWidth = 4; g.stroke();
  g.save(); g.beginPath(); g.roundRect(px, py, pw, ph, 80); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(img, px, py, pw, ph); g.restore();
  // 5: five steps, the first one still in 4
  SUB.forEach(([id, label, dark, col], i) => { const x = X0 + i * STEP; slab(x, TOP[i], STEP + 1, H, col); const cx = i ? x + STEP / 2 : x + 115; text(label, cx, TOP[i] + 78, 46, dark, { c: 1 }); const k = (i ? 190 : 170) / 380; g.save(); g.translate(cx - 190 * k, TOP[i] + 100); g.scale(k, k); trace(pointsOf(id, 200), dark, 9); g.restore(); });
  trace(stairs.slice(stairs.length - 11), C.cream, 10);
  text('Paanchon subjects.', 4404, 210, fit('Paanchon subjects.', 900), C.cream); text('Free.', 4396, 480, 300, C.mint); text('vesper.co.in', 4404, 610, 84, C.cream, { w: 640 });
  eye(5150, TOP[4] - 72, 66, [-0.5, -0.7], { ring: C.cream, pup: C.night }); eye(5290, TOP[4] - 72, 66, [0, 0], { ring: C.cream, pup: C.night, wink: 1 });
  // light and tooth across the whole drawing, never per post
  let gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,255,255,.07)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(10,8,20,.1)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
const load = async (f) => createImageBitmap(await (await fetch(f)).blob());
window.DUR = 1; let img; window.render = () => draw(img); window.slice = (i) => { const c = new OffscreenCanvas(1080, H); c.getContext('2d').drawImage(cv, -i * 1080, 0); return c; };
(async () => { await Promise.all([500, 640, 700].map((w) => document.fonts.load(`${w} 40px Archivo`, 'Aa')).concat(document.fonts.load('500 40px Lora', 'Aμ'))); img = await load('ui/try1.png'); window.READY = true; })();
