import * as THREE from '/node_modules/three/build/three.module.js';
import { write } from './letters.js';
import { mulberry } from '/core/lib.js';

const FONT = 'Archivo';
export const canvas = (w, h, fn) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); fn(g, w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; return t;
};
export const type = (g, text, x, y, size, { weight = 640, stretch = 'normal', color = '#111', align = 'left' } = {}) => {
  g.font = `${weight} ${size}px ${FONT}`; g.fontStretch = stretch; g.letterSpacing = `${-0.022 * size}px`; g.textAlign = align; g.fillStyle = color; g.fillText(text, x, y);
};
const hand = (g, text, x, y, w, high, color, lw) => {
  const { pts, lifts, marks } = write(text, x, y, w, high, 6);
  g.strokeStyle = color; g.lineWidth = lw; g.lineCap = g.lineJoin = 'round'; g.beginPath();
  pts.forEach(([a, b], i) => (i && !lifts.includes(i) ? g.lineTo(a, b) : g.moveTo(a, b))); g.stroke();
  marks.forEach((m) => g.stroke(new Path2D(m.d)));
};
const paper = (g, w, h, base = '#efe9dc') => {
  g.fillStyle = base; g.fillRect(0, 0, w, h); const r = mulberry(w + h);
  for (let i = 0; i < 2600; i += 1) { g.fillStyle = `rgba(90,70,40,${r() * 0.05})`; g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 2); }
};
const wire = (g, x, y, k, c) => { // a small circuit, drawn by hand
  g.strokeStyle = c; g.lineWidth = 5 * k; g.lineCap = 'round'; g.lineJoin = 'round'; g.beginPath();
  g.moveTo(x, y + 60 * k); g.lineTo(x, y); g.lineTo(x + 50 * k, y - 2 * k);
  for (let i = 0; i < 6; i += 1) g.lineTo(x + (60 + i * 16) * k, y + (i % 2 ? 16 : -18) * k);
  g.lineTo(x + 160 * k, y); g.lineTo(x + 230 * k, y + 3 * k); g.lineTo(x + 228 * k, y + 140 * k); g.lineTo(x + 126 * k, y + 141 * k);
  g.moveTo(x + 126 * k, y + 116 * k); g.lineTo(x + 126 * k, y + 166 * k); g.moveTo(x + 108 * k, y + 128 * k); g.lineTo(x + 108 * k, y + 154 * k); g.moveTo(x + 108 * k, y + 141 * k); g.lineTo(x, y + 139 * k); g.lineTo(x, y + 60 * k); g.stroke();
};

export const ART = {
  lecture: [1280, 760, (g, w, h) => {
    g.fillStyle = '#22332c'; g.fillRect(0, 0, w, h); const r = mulberry(3);
    for (let i = 0; i < 70; i += 1) { g.fillStyle = `rgba(255,255,255,${r() * 0.022})`; g.beginPath(); g.ellipse(r() * w, r() * h, 60 + r() * 200, 20 + r() * 40, r(), 0, 7); g.fill(); }
    hand(g, 'Electric', 90, 170, 380, 62, '#e8ece4', 7); hand(g, 'Charges', 520, 172, 380, 62, '#e8ece4', 7);
    wire(g, 130, 300, 1.5, '#cfd8cc'); hand(g, 'imp', 560, 420, 150, 56, '#f4d774', 7);
    // the teacher, from behind the desk
    g.fillStyle = '#0d1512'; g.beginPath(); g.arc(1010, 300, 82, 0, 7); g.fill(); g.beginPath(); g.moveTo(800, h); g.bezierCurveTo(805, 440, 900, 398, 1010, 398); g.bezierCurveTo(1120, 398, 1215, 440, 1220, h); g.fill();
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(0, h - 120, w, 120); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(40, h - 96, w - 80, 10); g.fillStyle = '#ff4238'; g.fillRect(40, h - 96, 128, 10); g.beginPath(); g.arc(168, h - 91, 17, 0, 7); g.fill();
    type(g, '11:42 / 4:02:17', 44, h - 30, 42, { color: '#fff', weight: 520 }); 
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(w - 170, h - 74, 126, 58, 12); g.fill(); type(g, '2x', w - 107, h - 29, 46, { weight: 760, align: 'center' });
  }],
  notes: [700, 960, (g, w, h) => {
    paper(g, w, h); g.strokeStyle = 'rgba(70,110,170,.38)'; g.lineWidth = 2; for (let y = 130; y < h; y += 56) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); }
    g.strokeStyle = 'rgba(214,70,70,.6)'; g.lineWidth = 3; g.beginPath(); g.moveTo(96, 0); g.lineTo(96, h); g.stroke();
    const ink = '#27439a'; hand(g, 'Coulomb’s law', 124, 184, 430, 30, ink, 5); hand(g, 'force between two', 124, 296, 480, 25, ink, 4); hand(g, 'point charges', 124, 352, 350, 25, ink, 4); hand(g, 'see lecture 2', 124, 464, 360, 25, '#c2352f', 4);
    wire(g, 160, 560, 1.4, ink); hand(g, 'do later', 330, 890, 260, 32, '#c2352f', 5);
  }],
  pdf: [700, 960, (g, w, h) => {
    g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#d93a2f'; g.fillRect(0, 0, w, 150); type(g, 'PDF', 44, 104, 84, { color: '#fff', weight: 800 });
    type(g, 'Physics notes', 44, 246, 72, { weight: 720 }); type(g, 'FINAL (2) new.pdf', 44, 318, 58, { weight: 480 });
    g.fillStyle = '#c9c6bd'; const r = mulberry(8); for (let y = 390; y < 900; y += 30) if (y < 560 || y > 720) for (const x of [44, 368]) g.fillRect(x, y, 286 * (0.72 + r() * 0.28), 11);
    wire(g, 190, 590, 0.9, '#55534c');
  }],
  shot: [540, 1080, (g, w, h) => {
    g.fillStyle = '#101418'; g.fillRect(0, 0, w, h); type(g, '1:47', 40, 62, 36, { color: '#fff', weight: 600 }); g.fillStyle = '#fff'; g.fillRect(w - 80, 36, 40, 20);
    type(g, 'Class 12 doubts', 40, 142, 44, { color: '#fff', weight: 640 });
    g.fillStyle = '#efe9dc'; g.fillRect(40, 190, 400, 470); hand(g, 'Gauss law', 70, 270, 300, 28, '#27439a', 5); wire(g, 90, 350, 1.2, '#27439a'); hand(g, 'yaad karo', 80, 620, 260, 28, '#c2352f', 5);
    g.fillStyle = '#1f6f54'; g.beginPath(); g.roundRect(170, 700, 330, 92, 26); g.fill(); type(g, 'bhai ye imp hai?', 200, 760, 38, { color: '#fff', weight: 480 });
    g.fillStyle = '#252c33'; g.beginPath(); g.roundRect(40, 820, 300, 92, 26); g.fill(); type(g, 'sab imp hai', 70, 880, 38, { color: '#fff', weight: 480 });
  }],
  kal: [600, 600, (g, w, h) => { paper(g, w, h, '#f6d255'); hand(g, 'kal se', 70, 250, 400, 72, '#2b2620', 13); hand(g, 'pakka', 80, 460, 420, 72, '#2b2620', 13); }],
  date: [900, 1040, (g, w, h) => {
    paper(g, w, h, '#f3eee2'); g.fillStyle = '#c8322b'; g.fillRect(0, 0, w, 232); type(g, 'February', w / 2, 166, 138, { color: '#fff8ea', weight: 700, align: 'center' });
    type(g, '16', w / 2, 760, 600, { weight: 780, color: '#1a1815', align: 'center' }); type(g, 'Tuesday', w / 2, 880, 92, { weight: 520, color: '#1a1815', align: 'center' });
    type(g, 'Physics, 10:30', w / 2, 984, 76, { weight: 700, color: '#c8322b', align: 'center' });
  }],
};
export const art = (k) => canvas(...ART[k]);

export const word = (text, stretch, weight, color = '#fff') => canvas(1000, 400, (g) => { g.font = `${weight} 340px ${FONT}`; g.fontStretch = stretch; g.letterSpacing = '-4px'; g.fillStyle = color; g.textBaseline = 'alphabetic'; g.fillText(text, 8, 300); });
export const url = () => canvas(1400, 240, (g, w) => type(g, 'vesper.co.in', w / 2, 170, 190, { color: '#f4f1ea', weight: 640, align: 'center' }));

export const keys = () => canvas(1600, 900, (g, w, h) => {
  g.fillStyle = '#26282d'; g.fillRect(0, 0, w, h); g.fillStyle = '#17181b';
  const rows = [14, 14, 13, 12]; rows.forEach((n, r) => { const kw = (w - 180) / n; for (let i = 0; i < n; i += 1) { g.beginPath(); g.roundRect(90 + i * kw, 50 + r * 104, kw - 12, 90, 12); g.fill(); } });
  [[90, 140], [240, 140], [390, 700], [1100, 140], [1250, 260]].forEach(([x, q]) => { g.beginPath(); g.roundRect(x, 466, q, 90, 12); g.fill(); });
  g.strokeStyle = '#3a3d44'; g.lineWidth = 3; g.beginPath(); g.roundRect(500, 600, 600, 270, 20); g.stroke();
});
export const twist = () => { // the lay of the yarn, as a height map
  const t = canvas(128, 128, (g) => {
    const d = g.createImageData(128, 128);
    for (let y = 0; y < 128; y += 1) for (let x = 0; x < 128; x += 1) {
      const p = ((x / 128 + (y / 128) * 2) % 1), v = Math.pow(Math.abs(Math.sin(p * Math.PI)), 0.55), f = 0.5 + 0.5 * Math.sin((x * 3 + y * 5) / 128 * Math.PI * 2 * 3);
      const i = (y * 128 + x) * 4; d.data[i] = d.data[i + 1] = d.data[i + 2] = 255 * (v * 0.88 + f * 0.12); d.data[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
  });
  t.colorSpace = THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t;
};
