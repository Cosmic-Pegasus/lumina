// Ten Instagram posts cut out of one drawing, 10800 x 1350: which button does what in the physics lesson. Things cross the cuts; words never do.
import { writeName } from './name.js';
const N = 10, S = 1080, W = N * S, H = 1350, cv = document.getElementById('v'); cv.width = W; cv.height = H; const g = cv.getContext('2d', { alpha: false });
const C = { green: '#0c3126', mint: '#86e0a4', pale: '#e9f8ec', yellow: '#ffd24f', black: '#06100c', cream: '#f4f1ea' };
const font = (s, o = {}) => { g.font = `${o.w || 700} ${s}px Archivo`; g.letterSpacing = `${(o.ls ?? (s > 90 ? -0.045 : -0.02)) * s}px`; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; };
const width = (s, z, o) => { font(z, o); return g.measureText(s).width; };
const text = (s, x, y, z, col, o = {}) => { font(z, o); g.fillStyle = col; const w = g.measureText(s).width; if (o.r) x -= w; if (o.c) x -= w / 2; g.fillText(s, x, y); return x + w; };
const lines = (list, x, y, z, col, o = {}) => list.forEach((s, i) => text(s, x, y + i * z * (o.lh || 1.12), z, col, o));
const big = (s, x, y, w, col, max = 150) => { let z = 100; for (let i = 0; i < 3; i++) z = Math.min(max, z * w / width(s, z)); text(s, x, y, z, col); return z; };
const disc = (x, y, r, col) => { g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
const box = (x, y, w, h, r, col) => { g.fillStyle = col; g.beginPath(); g.roundRect(x, y, w, h, r); g.fill(); };
const ICON = {
  sigma: ['M18 7V5a1 1 0 0 0-1-1H6.5a.5.5 0 0 0-.4.8l4.5 6a2 2 0 0 1 0 2.4l-4.5 6a.5.5 0 0 0 .4.8H17a1 1 0 0 0 1-1v-2'],
  pen: ['M13 21h8', 'M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z'],
  sun: ['M8 12a4 4 0 1 0 8 0a4 4 0 1 0-8 0', 'M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41'],
  book: ['M12 7v14', 'M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z'],
  right: ['M5 12h14', 'M12 5l7 7-7 7'], left: ['M19 12H5', 'M12 19l-7-7 7-7'], down: ['M12 5v14', 'M19 12l-7 7-7-7'], tick: ['M20 6 9 17l-5-5'],
};
const icon = (k, x, y, z, col, w = 2) => { g.save(); g.translate(x, y); g.scale(z / 24, z / 24); g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; ICON[k].forEach((d) => g.stroke(new Path2D(d))); g.restore(); };
function eye(x, y, R, look) { disc(x, y, R, C.green); disc(x, y, R * 0.8, C.cream); const px = x + look[0] * R * 0.28, py = y + look[1] * R * 0.28; disc(px, py, R * 0.48, C.green); disc(px + R * 0.16, py - R * 0.18, R * 0.1, C.cream); }

// grounds: each circle starts in the margin before its first post and hides the one before it
const ZONE = [[1000, C.green, C.yellow], [3160, C.pale, C.green], [5320, C.green, C.yellow], [7480, C.mint, C.green], [9640, C.green, C.yellow]];
const inZone = ([x], f) => { g.save(); g.beginPath(); g.arc(x + 1400, 675, 1400, 0, 7); g.clip(); f(); g.restore(); };

// devices
const dev = []; const at = (d, x, y) => [d.x + x * d.s, d.y + y * d.s];
const phone = (img, x, y, s) => ({ img, x, y, s, w: 390 * s, h: 844 * s, r: 48 * s, b: 11 * s });
const laptop = (img, x, y, s) => ({ img, x, y, s, w: 1180 * s, h: 660 * s, r: 14, b: 20, lap: 1 });
const hull = (d) => { const p = new Path2D(); p.roundRect(d.x - d.b, d.y - d.b, d.w + 2 * d.b, d.h + 2 * d.b, d.r + d.b); return p; };
function device(d) {
  g.fillStyle = C.black; g.fill(hull(d)); g.strokeStyle = 'rgba(200,240,215,.28)'; g.lineWidth = 3; g.stroke(hull(d));
  if (d.lap) box(d.x - 90, d.y + d.h + 14, d.w + 180, 34, [6, 6, 30, 30], '#0a1b15');
  g.save(); g.beginPath(); g.roundRect(d.x, d.y, d.w, d.h, d.r); g.clip(); g.imageSmoothingQuality = 'high'; g.drawImage(d.img, d.x, d.y, d.w, d.h); g.restore();
}

// the one line
function spline(p) {
  const o = []; const K = (t, a, b) => t + Math.max(1e-3, Math.hypot(b[0] - a[0], b[1] - a[1]) ** 0.5), L = (a, b, t0, t1, t) => [0, 1].map((k) => ((t1 - t) * a[k] + (t - t0) * b[k]) / (t1 - t0));
  for (let i = 0; i < p.length - 1; i++) {
    const p1 = p[i], p2 = p[i + 1], p0 = p[i - 1] || [2 * p1[0] - p2[0], 2 * p1[1] - p2[1]], p3 = p[i + 2] || [2 * p2[0] - p1[0], 2 * p2[1] - p1[1]], t0 = 0, t1 = K(t0, p0, p1), t2 = K(t1, p1, p2), t3 = K(t2, p2, p3);
    for (let n = 0; n < 24; n++) { const t = t1 + (t2 - t1) * n / 24, a = L(p0, p1, t0, t1, t), b = L(p1, p2, t1, t2, t), c = L(p2, p3, t2, t3, t); o.push(L(L(a, b, t0, t2, t), L(b, c, t1, t3, t), t1, t2, t)); }
  }
  o.push(p.at(-1)); return o;
}
const loop = (cx, cy, rx, ry, from, to) => Array.from({ length: 19 }, (_, i) => { const a = (from + (to - from) * i / 18) * Math.PI / 180, k = 1 + 0.05 * i / 18; return [cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)]; });
const packet = (x, y, w, h, n) => Array.from({ length: 121 }, (_, i) => { const u = i / 120; return [x + w * u, y - h * Math.exp(-(((u - 0.5) / 0.2) ** 2)) * Math.sin((u - 0.5) * Math.PI * 2 * n)]; });
const trace = (pts, col, w) => { g.beginPath(); pts.forEach((p, i) => (i ? g.lineTo(...p) : g.moveTo(...p))); g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(); };
const PEN = 13;

function draw(I) {
  const d = { lev: phone(I.levels, 1156, 258, 1.25), go: phone(I.step, 2261, 800 - 844 * 2.25, 2.25), top: phone(I.step0, 3341, 650, 2.25), all: phone(I.all, 4836, 258, 1.25), sheet: phone(I.sheet, 5476, 420, 1.75), q: phone(I.q, 6556, 258, 1.25), pc: laptop(I.pc, 8640 - 665 * 1.4, 372, 1.4) };
  dev.length = 0; dev.push(...Object.values(d));
  // path pieces: [points, over the devices?]
  const go = at(d.go, 223, 806), three = at(d.top, 314, 28), wv = at(d.all, 195, 70), hide = at(d.sheet, 127, 212), skip = at(d.q, 223, 806), near = at(d.pc, 468, 180), two = at(d.pc, 963, 37), st = at(d.lev, 76, 310);
  const nm = writeName(9850, 930, 740);
  const P = [
    [spline([[-40, 1000], [300, 1000], [740, 1000]]), 0], [packet(740, 1000, 330, 80, 6), 0],
    [spline([[1070, 1000], [1112, 960], [1112, 760], ...loop(...st, 78, 38, 170, -262), [st[0] + 150, 692], [1500, 700], [1700, 700]]), 1],
    [spline([[1700, 700], [1950, 705], [2150, 780], [2300, 862], [2440, 850], ...loop(...go, 352, 80, 125, -262), [3060, 832], [3190, 880], [3270, 900], [3302, 900]]), 1],
    [spline([[3302, 900], [3900, 900], [4254, 896]]), 0], [spline([[4254, 896], [4284, 850], [4276, 770], ...loop(...three, 152, 58, 15, -285), [4240, 725], [4330, 640]]), 1],
    [packet(4330, 640, 400, 120, 6), 0], [spline([[4730, 640], [4790, 560], [4795, 420], ...loop(wv[0], wv[1] + 3, 236, 31, 170, 735), [5338, 400], [5372, 560], [5420, 740], ...loop(...hide, 222, 48, 185, -262), [5860, 842], [6110, 862], [6200, 920], [6200, 1060]]), 1],
    [spline([[6200, 1060], [6260, 1180], [6430, 1190], [6500, 1240]]), 0], [spline([[6500, 1240], [6560, 1275], ...loop(...skip, 200, 44, 178, -262), [7090, 1318], [7400, 1318], [7560, 1240], [7620, 1000], [7640, 780], [7720, 668], [7850, 662], [8180, 666], ...loop(...near, 134, 30, 105, -285), [8528, 700], [8545, 980], [8600, 1118], [8700, 1140], [9080, 1140], [9250, 1060], [9300, 800], [9290, 560], ...loop(two[0] - 4, two[1], 190, 40, 20, -285), [9320, 440], [9430, 380], [9600, 372], [9730, 440], [9756, 640], [9756, 830], [9800, 925], nm.pts[0]]), 1], [nm.pts, 0],
    [spline([nm.pts.at(-1), [nm.pts.at(-1)[0] + 50, 932], [10850, 920]]), 0]];
  const pen = (only) => P.forEach(([p, over]) => { if (!only || over) trace(p, g.pen, PEN); });

  g.fillStyle = C.mint; g.fillRect(0, 0, W, H); ZONE.forEach((z) => inZone(z, () => { g.fillStyle = z[1]; g.fillRect(0, 0, W, H); }));
  const everywhere = (only) => { g.pen = C.green; pen(only); ZONE.forEach((z) => inZone(z, () => { g.fillStyle = z[1]; g.pen = z[2]; pen(only); })); };
  everywhere(false); dev.forEach(device);
  // on top of a screen the line is always yellow
  g.save(); const hulls = new Path2D(); dev.forEach((v) => hulls.addPath(hull(v))); g.clip(hulls); g.pen = C.yellow; pen(true); g.restore();

  // 1
  big('Vesper khola.', 76, 210, 928, C.green, 150); text('Ab kaunsa', 76, 366, 150, C.green);
  { const z = 248, R = z * 0.31, y = 600, x = text('butt', 68, y, z, C.green) + 4; eye(x + R, y - R + 4, R, [-0.35, 0.95]); text('n?', x + 2 * R + 10, y, z, C.green); }
  ['sigma', 'pen', 'sun'].forEach((k, i) => icon(k, 70 + i * 270, 690, 200, C.green, 2.1));
  lines(['Physics ka poora guide,', 'phone aur computer dono ka.'], 76, 1170, 66, C.green);
  // 2
  big('Yahan se shuru.', 1156, 196, 928, C.pale, 132);
  [[['Pehli baar?'], ['Foundation', 'dabao.'], 390], [['Foundation', 'ho gaya?'], ['Board-ready.'], 780], [['Full marks', 'chahiye?'], ['Topper.'], 1110]].forEach(([q, a, y]) => { lines(q, 1706, y, 62, C.pale); lines(a, 1706, y + q.length * 70, 62, C.mint); });
  // 3
  big('Bas yeh dabate raho.', 2236, 1006, 928, C.pale, 132);
  text('Button pe likha hota hai aage kya hai.', 2236, 1082, 49, C.mint, { w: 600 });
  [['down', 'Isi page pe aur neeche'], ['right', 'Agla page'], ['left', 'Peeche jao']].forEach(([k, s], i) => { icon(k, 2236, 1122 + i * 68, 52, C.yellow, 2.6); text(s, 2312, 1165 + i * 68, 50, C.pale, { w: 600 }); });
  // 4
  big('Upar ke teen button.', 3316, 180, 928, C.green, 132);
  [['Formula sheet', 270, 556], ['Practice', 314, 444], ['Light ya dark', 358, 332]].forEach(([s, x, y]) => { const [X, Y] = at(d.top, x, 28); g.strokeStyle = C.green; g.lineWidth = 6; g.lineCap = 'round'; g.beginPath(); g.moveTo(X, y - 20); g.lineTo(X, d.top.y - d.top.b); g.stroke(); g.strokeStyle = C.yellow; g.beginPath(); g.moveTo(X, d.top.y - d.top.b + 4); g.lineTo(X, Y - 24); g.stroke(); disc(X, y - 20, 11, C.green); text(s, X - 32, y, 74, C.green, { r: 1 }); });
  // 5
  big('Yeh lehar bhi button hai.', 4396, 190, 928, C.green, 132);
  lines(['Tap karo,', 'saare steps', 'khul jaate', 'hain.'], 4396, 850, 72, C.green); lines(['Jis step pe', 'jaana hai,', 'uspe tap karo.'], 4396, 1190, 56, '#0f7444');
  // 6
  big('Formula yaad hai? Test karo.', 5476, 170, 928, C.pale, 132);
  lines(['“Hide the formulas and test me” dabao.', 'Paper pe likho, phir tap karke check karo.'], 5476, 262, 47, C.mint, { w: 600, lh: 1.25 });
  { const s = 1.78, x = 5716, y = 1046, w = 382 * s, h = 150 * s; g.save(); g.shadowColor = 'rgba(0,0,0,.55)'; g.shadowBlur = 60; g.shadowOffsetY = 18; box(x, y, w, h, 34, C.green); g.restore(); g.save(); g.beginPath(); g.roundRect(x, y, w, h, 34); g.clip(); g.drawImage(I.test, 4 * 3, 326 * 3, 382 * 3, 150 * 3, x, y, w, h); g.restore(); g.strokeStyle = C.mint; g.lineWidth = 4; g.beginPath(); g.roundRect(x, y, w, h, 34); g.stroke(); }
  // 7
  icon('pen', 6550, 92, 116, C.yellow, 2.4); big('yaani Practice.', 6690, 196, 794, C.pale, 132);
  lines(['Asli board', 'questions.'], 7096, 380, 70, C.mint); lines(['Pehle paper pe', 'solve karo,', 'phir tap karo.'], 7096, 590, 51, C.pale);
  icon('book', 7092, 806, 74, C.yellow, 2.2); lines(['Isse lesson pe', 'wapas.'], 7096, 940, 56, C.pale); lines(['Nahi aata?', 'Skip this one.'], 7096, 1150, 56, C.pale);
  // 8, 9
  text('Computer pe picture', 7636, 150, big('Computer pe picture', 7636, -500, 928, C.green, 132), C.green); text('ke andar jao.', 7636, 252, 100, C.green);
  text('Bahar aana ho toh Esc.', 7636, 326, 50, '#0f4a34', { w: 600 });
  big('Yahan buttons pe naam', 8716, 150, 928, C.green, 132); text('likhe hain.', 8716, 252, 92, C.green);
  const key = (s, x, y, w) => { box(x, y + 12, w, 124, 24, '#0a241b'); box(x, y, w, 124, 24, C.pale); text(s, x + w / 2, y + 82, 62, C.green, { c: 1 }); };
  key('Ctrl', 9424, 520, 190); key('K', 9424, 672, 124); lines(['Kisi bhi', 'page se', 'chapter', 'search.'], 9424, 880, 56, C.green);
  // 10
  big('Bas yeh order rakho.', 9796, 180, 928, C.pale, 132);
  ['Foundation, step by step', 'Formula test', 'Practice, paper pe', 'Exam se pehle Quick summary'].forEach((s, i) => { text(String(i + 1), 9812, 312 + i * 96, 66, C.yellow); text(s, 9880, 312 + i * 96, 60, C.pale); });
  text('vesper.co.in', 9850, 1120, 92, C.mint); text('Free. Login nahi.', 10724, 1120, 40, C.pale, { r: 1, w: 600 });
  lines(['Progress usi phone ya computer pe save rehti hai.', 'Abhi ready: Electric Charges and Fields.', 'Baaki physics chapters aa rahe hain.'], 9850, 1194, 37, C.pale, { w: 500, lh: 1.25 });
  const m = nm.marks[0].d.match(/-?[\d.]+/g).map(Number); disc(m[0], m[1], 18, C.cream);
  // light across the whole drawing, never per post
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(255,255,255,.06)'); gr.addColorStop(0.5, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,12,8,.1)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
}
const load = async (f) => createImageBitmap(await (await fetch(f)).blob());
window.DUR = 1; let I; window.render = () => draw(I); window.slice = (i) => { const c = new OffscreenCanvas(S, H); c.getContext('2d').drawImage(cv, -i * S, 0); return c; };
(async () => { await Promise.all([500, 600, 700].map((w) => document.fonts.load(`${w} 40px Archivo`, 'Aa'))); I = Object.fromEntries(await Promise.all(Object.entries({ levels: 'ph-levels', step: 'ph-step', step0: 'ph-step0', all: 'ph-all', sheet: 'ph-sheet', test: 'ph-test', q: 'ph-q', pc: 'pc-step' }).map(async ([k, f]) => [k, await load(`ui/physics/${f}.png`)]))); window.READY = true; })();
