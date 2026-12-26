import * as THREE from '/node_modules/three/build/three.module.js';
import { RoundedBoxGeometry } from '/node_modules/three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { clamp, lerp, seg, ss, eio, eo, ei, spring, monotone, track, vnoise } from '/core/lib.js';
import { DUR, LINES, T } from './timeline.js';
import * as P from './paths.js';
import { Yarn } from './yarn.js';
import * as Q from './props.js';

const W = 1080, H = 1920, HI = new URLSearchParams(location.search).get('sub');
let SUB = 10;
window.DUR = DUR;
await Promise.all(['640 100px Archivo', '320 100px Archivo'].map((f) => document.fonts.load(f)));
const C = (h) => new THREE.Color(h);
const LOOK = { // the site's own dark colours: ground, line
  night: ['#17181c', '#f4f1ea'], physics: ['#0c3126', '#86e0a4'], chemistry: ['#0c2c47', '#76c5f4'], maths: ['#43112f', '#ff9dbb'], pe: ['#48190b', '#ff935f'], english: ['#38260a', '#f6bd55'],
};
for (const k in LOOK) LOOK[k] = LOOK[k].map(C);

const canvas = document.getElementById('v');
const gl = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' });
gl.setSize(W, H, false); gl.setPixelRatio(1); gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.NoToneMapping; gl.autoClear = false;
const scene = new THREE.Scene(); scene.background = C('#17181c'); scene.fog = new THREE.Fog('#17181c', 30, 120);
const cam = new THREE.PerspectiveCamera(40, W / H, 0.5, 260); cam.up.set(0, 0, 1);

// ---------- light ----------
const hemi = new THREE.HemisphereLight('#ffffff', '#8a8a92', 1.75); hemi.position.set(0, 0, 1); scene.add(hemi);
const sun = new THREE.DirectionalLight('#fff1dc', 2.5); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; sun.shadow.radius = 5; scene.add(sun, sun.target);
const glow = new THREE.PointLight('#ffb35a', 0, 16, 1.6); scene.add(glow);

// ---------- the page ----------
const page = { a: { value: C('#17181c') }, b: { value: C('#17181c') }, la: { value: C('#f4f1ea') }, lb: { value: C('#f4f1ea') }, fogC: { value: C('#17181c') }, c: { value: new THREE.Vector2() }, r: { value: 0 }, bead: { value: new THREE.Vector4(0, 0, 0, 0) }, eye: { value: new THREE.Vector3() }, far: { value: 110 }, row: { value: 1 } };
const pageMat = new THREE.ShaderMaterial({ uniforms: page, vertexShader: 'varying vec3 p; void main(){ p=(modelMatrix*vec4(position,1.)).xyz; gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}',
  fragmentShader: `varying vec3 p; uniform vec3 a,b,la,lb,fogC,eye; uniform vec2 c; uniform float r,far; uniform vec4 bead;
  float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);} float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  float line(float x,float w){float d=abs(x),f=fwidth(x);return clamp((w-d)/max(f,1e-4)+.5,0.,1.)*min(1.,2.*w/max(f,1e-4));}
  void main(){ vec2 q=p.xy; float e=length(q-c)-r+1.6*(n(q*.35)-.5); float k=1.-smoothstep(-.25,.25,e); vec3 g=mix(a,b,k), l=mix(la,lb,k);
    float d=distance(p,eye); float fib=.5*n(q*vec2(9.,26.))+.5*n(q*vec2(41.,17.)); g*=.955+.09*fib;
    float y=q.y+.02; float rule=line(mod(y+.925,1.85)-.925,.018); float m=line(q.x+7.4,.03)+line(q.x+7.1,.018);
    g=mix(g,l,rule*.17); g=mix(g,vec3(.62,.10,.08),clamp(m,0.,1.)*.55);
    g+=l*.3*smoothstep(1.4,0.,abs(e))*step(.01,r)*step(r,190.)*.5;
    float bd=distance(p,bead.xyz); g+=vec3(1.,.42,.10)*bead.w*(.42/(1.+bd*bd*.55)+.10/(1.+bd*.5));
    g=mix(g,fogC,smoothstep(26.,far,d)); gl_FragColor=vec4(g,1.);
  }` });
const ground = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), pageMat); ground.position.z = -0.01; scene.add(ground);
const shade = new THREE.Mesh(new THREE.PlaneGeometry(700, 700), new THREE.ShadowMaterial({ opacity: 0.5, color: '#05060a' })); shade.receiveShadow = true; scene.add(shade);

// ---------- the thread ----------
const twist = Q.twist();
const yarnMat = new THREE.MeshStandardMaterial({ color: '#f4f1ea', roughness: 0.82, bumpMap: twist, bumpScale: 2.2, emissive: '#f4f1ea', emissiveIntensity: 0.12 });
const RW = P.rows();
const early = new Yarn(RW.pts.length, yarnMat, P.R); scene.add(early.mesh); early.set(RW.pts);
const TAIL = P.even(P.tail(RW.pts[RW.pts.length - 1]), 0.09);
const middle = new Yarn(TAIL.length + P.knot.length + 80, yarnMat, P.R); scene.add(middle.mesh);
const OUT = P.out(); const late = new Yarn(OUT.pts.length + 2, yarnMat, P.R); scene.add(late.mesh);
const S = OUT.s;
const bar = (m) => { const y = new Yarn(6, yarnMat, P.R); y.set([0, 0.2, 0.4, 0.6, 0.8, 1].map((k) => [0, 1, 2].map((n) => lerp(m.a[n], m.b[n], k)))); scene.add(y.mesh); return y; };
const bars = RW.marks.map((m) => ({ ...m, y: bar(m) }));
const chapBars = OUT.chap.marks.map((m) => ({ ...m, y: bar(m) }));
const starMat = new THREE.MeshBasicMaterial({ color: '#ffba52' });
const dot = (x, y) => { const m = new THREE.Mesh(new THREE.SphereGeometry(0.24, 24, 16), starMat); m.position.set(x, y, 0.24); scene.add(m); return m; };
const V0 = (s, x, y) => dot(x + 0.545 * s.k + 1.72 * 0.16 * s.h * 0.8, y + 1.72 * s.h);
const nameK = 11 / (1.34 + 0.98 + 0.95 + 1.15 + 0.98 + 1.05), star1 = V0({ k: nameK, h: 11 / 7 }, P.SIGN.x, P.SIGN.y), star2 = V0({ k: nameK, h: 11 / 7 }, P.END.x - 0.6, P.END.y - 10.4);
const bead = new THREE.Mesh(new THREE.SphereGeometry(0.3, 32, 24), new THREE.MeshBasicMaterial({ color: '#ffb84d', fog: false })); scene.add(bead);
const haloTex = Q.canvas(256, 256, (g) => { const r = g.createRadialGradient(128, 128, 6, 128, 128, 128); r.addColorStop(0, 'rgba(255,176,80,.75)'); r.addColorStop(0.25, 'rgba(255,150,60,.26)'); r.addColorStop(1, 'rgba(255,130,40,0)'); g.fillStyle = r; g.fillRect(0, 0, 256, 256); });
const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTex, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false, transparent: true, fog: false })); scene.add(halo);

const arcAt = (s) => { const i = clamp(s / OUT.step, 0, OUT.pts.length - 1), a = Math.floor(i), b = Math.min(OUT.pts.length - 1, a + 1), k = i - a; return [0, 1, 2].map((n) => lerp(OUT.pts[a][n], OUT.pts[b][n], k)); };

// where the loose end is along the way out
const headS = monotone([[T.pull, 0], [T.pull + 0.35, 2.4], [T.sign[0], S.sign0], [T.sign[1], S.sign1], [23.9, S.sign1 + 1.8], [T.steps[0] - 0.02, S.step0], [T.steps[1] - 0.02, S.step1], [T.steps[2] - 0.02, S.step2], [T.steps[3] - 0.02, S.step3], [25.95, S.lapIn - 4], [T.laptop, S.lapIn], [27.0, S.lapOut], [T.taps[0], S.phone], [30.05, S.phone], [30.35, S.phone - 6.5], [30.8, S.phone - 6.4], [31.5, S.phone + 11], [33.6, S.phone + 62], [T.chapter[0], S.chap0], [T.chapter[1], S.chap1], [T.vee[0], S.vee0], [(T.vee[0] + T.vee[1]) / 2, S.veeMid], [T.vee[1], S.vee1], [T.name[0], S.name0], [T.name[1], S.name1], [39.1, S.end]]);

// ---------- things students save ----------
const slab = (key, w, h, d = 0.08) => {
  const face = new THREE.MeshStandardMaterial({ map: Q.art(key), roughness: 0.85, emissive: '#fff', emissiveMap: null, emissiveIntensity: 0 }), edge = new THREE.MeshStandardMaterial({ color: key === 'lecture' || key === 'shot' ? '#0b0c0e' : '#d8d1c0', roughness: 0.9 });
  const box = new THREE.BoxGeometry(w, h, d, key === 'date' ? 1 : 14, key === 'date' ? 1 : 14, 1); if (key !== 'date') { const q = box.attributes.position; for (let i = 0; i < q.count; i += 1) q.setZ(i, q.getZ(i) - (q.getX(i) ** 2 + q.getY(i) ** 2) / 10.5); box.computeVertexNormals(); }
  const m = new THREE.Mesh(box, [edge, edge, edge, edge, face, edge]); m.castShadow = m.receiveShadow = true; scene.add(m); return m;
};
// art, size, when it lands, where on the knot (azimuth from the camera side, height), roll, where it comes from
const HOARD = [
  ['lecture', 7.4, 4.4, 6.65, 0.02, 0.16, -0.10, [-9, -52, 9]], ['kal', 2.5, 2.5, 7.75, 0.95, 0.62, 0.22, [12, -50, 12]],
  ['notes', 3.7, 5.07, 8.35, -0.98, -0.12, 0.2, [-15, -46, 3]], ['pdf', 3.7, 5.07, 8.8, 0.98, -0.1, -0.17, [15, -47, 2]],
  ['shot', 2.4, 4.8, 9.25, -0.42, -0.66, 0.16, [-6, -56, 1]], ['shot', 2.4, 4.8, 9.5, 0.4, -0.68, -0.22, [8, -56, 1]], ['pdf', 3.3, 4.5, 9.75, -0.6, 0.78, 0.35, [-12, -44, 15]], ['notes', 3.3, 4.5, 9.95, 0.42, 0.86, -0.3, [9, -44, 16]],
].map(([k, w, h, t, az, el, roll, from], i) => ({ m: slab(k, w, h), t, az, el, roll, from, i }));
const date = slab('date', 6.3, 7.28, 0.34);

// ---------- stairs ----------
const steps = P.STAIR.h.map((h, i) => {
  const g = new THREE.Group(); const m = new THREE.Mesh(new RoundedBoxGeometry(P.STAIR.w, P.STAIR.d, h, 3, 0.06), new THREE.MeshStandardMaterial({ roughness: 0.75 })); m.position.z = h / 2; m.castShadow = m.receiveShadow = true; g.add(m);
  const text = ['one', 'step', 'at a', 'time'][i]; const tex = Q.word(text, ['extra-condensed', 'semi-condensed', 'normal', 'expanded'][i], 380 + 120 * i);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 1.48), new THREE.MeshBasicMaterial({ map: tex, transparent: true })); p.rotation.x = Math.PI / 2; p.position.set(0.1, -0.4, h + 0.62); g.add(p);
  g.position.set(P.STAIR.x + (i + 0.5) * P.STAIR.w, P.STAIR.y, 0); scene.add(g); return { g, m, p, h, i };
});

// ---------- the two screens ----------
const reel = {}; // decoded frames of the real site
const load = (src) => reel[src] || (reel[src] = new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = () => no(new Error(`missing ${src}`)); im.src = src; }).then((im) => im.decode().then(() => im)));
const screenTex = () => { const t = new THREE.Texture(); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 16; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; return t; };
class Screen {
  constructor(w, h) { this.w = w; this.h = h; this.c = document.createElement('canvas'); this.c.width = w; this.c.height = h; this.g = this.c.getContext('2d'); this.t = screenTex(); this.t.image = this.c; this.key = ''; }
  async show(a, b, k = 0) { // b slides up over a
    const key = `${a}|${b || ''}|${k.toFixed(3)}`; if (key === this.key) return; this.key = key;
    const A = await load(a); this.g.drawImage(A, 0, 0, this.w, this.h);
    if (b && k > 0) { const B = await load(b); const y = (1 - k) * this.h; this.g.fillStyle = `rgba(4,20,14,${0.5 * k})`; this.g.fillRect(0, 0, this.w, y); this.g.drawImage(B, 0, y, this.w, this.h); }
    this.t.needsUpdate = true;
  }
}
const rounded = (w, h, r) => { const s = new THREE.Shape(); const x = -w / 2, y = -h / 2; s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2); s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s; };
const glass = (w, h, r, tex) => { const g = new THREE.ShapeGeometry(rounded(w, h, r), 10), p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i += 1) u.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5); return new THREE.Mesh(g, new THREE.MeshBasicMaterial({ map: tex, fog: false })); };
const body = (w, h, r, d, color) => { const g = new THREE.ExtrudeGeometry(rounded(w, h, r), { depth: d, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 3, curveSegments: 12 }); g.translate(0, 0, -d); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0.55 })); m.castShadow = m.receiveShadow = true; return m; };
const pc = new Screen(2160, 1350), ph = new Screen(1014, 2194);
{
  const { x, y, z, w, h } = P.LAP; const g = new THREE.Group(); g.position.set(x + w / 2, y, z); g.rotation.x = Math.PI / 2 - 0.12;
  const b = body(w + 0.5, h + 0.62, 0.42, 0.22, '#2c2e34'); b.position.set(0, h / 2, -0.06); const s = glass(w, h, 0.16, pc.t); s.position.set(0, h / 2, 0.02); g.add(b, s);
  const bez = new THREE.Mesh(new THREE.ShapeGeometry(rounded(w + 0.34, h + 0.42, 0.34), 10), new THREE.MeshBasicMaterial({ color: '#08090a' })); bez.position.set(0, h / 2, 0.0); g.add(bez); scene.add(g);
  const deck = new THREE.Group(); const d = body(w + 0.5, 10.6, 0.5, 0.42, '#2c2e34'); d.position.z = 0.46; const k = new THREE.Mesh(new THREE.PlaneGeometry(w - 1, 8.9), new THREE.MeshStandardMaterial({ map: Q.keys(), roughness: 0.7 })); k.position.set(0, 0.25, 0.53); k.receiveShadow = true; deck.add(d, k); deck.position.set(x + w / 2, y - 5.2, 0); scene.add(deck);
}
{
  const { x, y, z, w, h, lean } = P.PHONE; const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.x = Math.PI / 2 - lean;
  const b = body(w + 0.3, h + 0.3, 0.86, 0.42, '#3a3d44'); b.position.set(0, h / 2, -0.04); const bez = new THREE.Mesh(new THREE.ShapeGeometry(rounded(w + 0.26, h + 0.26, 0.84), 12), new THREE.MeshBasicMaterial({ color: '#060708' })); bez.position.set(0, h / 2, 0.02);
  const s = glass(w, h, 0.7, ph.t); s.position.set(0, h / 2, 0.04); g.add(b, bez, s); scene.add(g);
}

// ---------- the setting sun ----------
const disc = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.ShaderMaterial({ transparent: true, uniforms: { k: { value: 0 } }, vertexShader: 'varying vec2 q; void main(){q=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'varying vec2 q; uniform float k; float gap(float y,float c,float w){return smoothstep(w,w+.02,abs(y-c)+(1.-k)*w*1.2);} void main(){float a=1.-smoothstep(.985,1.,length(q)); a*=gap(q.y,-.14,.085)*gap(q.y,-.47,.072)*gap(q.y,-.75,.055); vec3 c=pow(vec3(1.,.729,.322),vec3(2.2)); gl_FragColor=vec4(c,a);}' }));
disc.position.set(...OUT.sun); scene.add(disc);
const link = new THREE.Mesh(new THREE.PlaneGeometry(13, 13 * 240 / 1400), new THREE.MeshBasicMaterial({ transparent: true, fog: false })); link.position.set(P.END.x + 5, P.END.y - 14.22, 0.06); scene.add(link);

// ---------- camera: [time, [target x y z, distance, pitch, azimuth]] ----------
const view = track([
  [0, [0.1, -0.5, 0, 30, 58, -7]], [0.95, [0.1, -1.0, 0, 30.5, 58, -5]], [1.8, [0, -2.6, 0, 32, 57, -2]], [2.45, [0, -5.4, 0, 33, 55, 0]], [3.0, [0, -9.4, 0, 35, 53, 3]], [3.7, [0, -15.6, 0, 37, 50, 5]], [4.6, [0, -19.6, 0, 36, 46, 7]], [5.4, [0, -27, 0.6, 37, 36, 10]],
  [6.3, [0, -38, 4.6, 36, 22, 12]], [8.2, [0, -39, 5, 34, 17, -6]], [10.4, [0, -39, 5.3, 35, 17, -24]], [12.6, [0, -39, 5.4, 38, 16, -30]], [13.4, [0, -41, 5.6, 40, 15, -20]], [16.4, [0.1, -41, 5.7, 37.5, 14, -17]],
  [18.0, [4.2, -42, 5.4, 25, 14, -2]], [19.2, [8.4, -44.6, 5.0, 14, 12, 12]], [20.7, [8.7, -44.8, 5.0, 12.2, 11, 15]], [21.0, [8.5, -44.6, 5.0, 14, 13, 14]], [21.55, [5.5, -40.5, 5, 38, 24, 2]], [22.2, [15.5, -39.2, 1.6, 35, 42, -4]], [22.8, [21.6, -38.6, 0.2, 32, 52, -4]], [23.7, [22.8, -38.6, 0.4, 31, 50, -2]],
  [24.4, [35.4, -39, 2.6, 27, 22, -12]], [25.2, [41, -39, 4.4, 28, 13, -13]], [25.7, [46.5, -39, 6.0, 31, 12, -8]], [26.25, [63, -39, 5.4, 32, 10, -3]], [27.0, [68.6, -39.5, 5.4, 40, 11, 2]], [27.75, [74.6, -47, 8.7, 20, 8, 4]], [29.2, [74.6, -48, 8.9, 17.2, 7, 1]], [30.7, [74.6, -48, 8.7, 16.8, 7, -3]],
  [31.6, [69.4, -43, 7.0, 47, 12, -8]], [34.0, [69.4, -43, 7.0, 47, 14, 10]], [34.8, [68.6, -54, 1.6, 40, 40, 5]], [35.5, [68, -59.6, 0, 31, 58, 2]], [36.4, [68.4, -61.4, 0, 33, 62, 0]], [37.2, [68, -70.5, 0, 40, 70, 0]], [38.2, [68, -80.2, 0, 45, 80, 0]], [DUR, [68, -80.6, 0, 43.5, 81, 0]],
]);

// ---------- captions ----------
const cap = document.getElementById('cap'); const capEls = [];
const warm = '#ffba52';
let night = true;
for (const [id, end, ws] of LINES) {
  const box = document.createElement('div'); box.style.cssText = 'position:absolute;height:auto;display:none'; let row = document.createElement('div'); box.append(row); const parts = [];
  let page0 = 0; const pages = [row];
  for (const [w, t, key] of ws) {
    if (w === '/' || w === '//') { row = document.createElement('div'); row.dataset.page = page0 += w === '//' ? 1 : 0; box.append(row); continue; }
    row.dataset.page = page0; const s = document.createElement('span'); s.textContent = w; row.append(s); parts.push({ s, t, key, page: page0 });
  }
  void pages; cap.append(box); capEls.push({ id, end, box, parts, start: ws[0][1] });
}
const measure = () => capEls.forEach((c) => { c.box.style.display = 'block'; c.parts.forEach((p) => { p.s.style.fontVariationSettings = p.key ? '"wdth" 104,"wght" 780' : '"wdth" 82,"wght" 560'; }); c.parts.forEach((p) => { p.s.style.width = `${p.s.getBoundingClientRect().width + 1}px`; }); c.box.style.display = 'none'; });
const captions = (t, tint) => {
  let on = 0;
  for (const c of capEls) {
    const live = t >= c.start - 0.02 && t < c.end; c.box.style.display = live ? 'block' : 'none'; if (!live) continue; on = 1;
    const now = c.parts.reduce((m, p) => (t >= p.t - 0.02 ? p.page : m), 0);
    [...c.box.children].forEach((r) => { r.style.display = +r.dataset.page === now ? 'block' : 'none'; });
    for (const p of c.parts) {
      const k = c.id === 'sach' && p.t === 0 ? 1 : eo(seg(t, p.t - 0.03, p.t + 0.2)); p.s.style.opacity = k > 0 ? 1 : 0;
      const [a, b] = p.key ? [62, 104] : [66, 82]; p.s.style.fontVariationSettings = `"wdth" ${lerp(a, b, k)},"wght" ${lerp(320, p.key ? 780 : 560, k)}`; p.s.style.color = p.key ? tint : '#f4f1ea';
    }
  }
  return on;
};
window.TEXTS = (t) => { // the words that have to be read off the picture; captions follow the voice
  pose(t); cam.updateMatrixWorld(); const v = new THREE.Vector3(), at = (x, y, z) => { v.set(x, y, z).project(cam); return [(v.x + 1) * W / 2, (1 - v.y) * H / 2]; }, box = (id, text, ps) => { const q = ps.map((p) => at(...p)); return { id, text, x0: Math.min(...q.map((p) => p[0])), x1: Math.max(...q.map((p) => p[0])), y0: Math.min(...q.map((p) => p[1])), y1: Math.max(...q.map((p) => p[1])) }; };
  const out = []; const { x, y } = P.END; if (t > T.name[1]) out.push(box('name', 'Vesper', [[x - 0.6, y - 12, 0], [x + 10, y - 6.8, 0]])); if (t > T.url + 0.1) out.push(box('url', 'vesper.co.in', [[x + 0.6, y - 15.2, 0], [x + 9.4, y - 13.2, 0]]));
  if (t > T.date + 0.3 && t < 17) out.push(box('date', '16 February', [[-4.4, -50.5, 0.3], [1.4, -50.5, 7]])); return out;
};

// ---------- colour of the world ----------
const KEYS = [[T.pull + 0.12, 'physics', () => [2, -39]], [T.subjects[1], 'chemistry', () => [75, -44]], [T.subjects[2], 'maths', () => [75, -44]], [T.subjects[3], 'pe', () => [75, -44]], [T.subjects[4], 'english', () => [75, -44]], [35.0, 'night', () => [64, -62]]];
const world = (t) => {
  let from = 'night', to = 'night', t0 = -9, c = [0, 0]; for (const [at, name, where] of KEYS) if (t >= at) { from = to; to = name; t0 = at; c = where(); }
  const first = to === 'physics'; const age = t - t0; const r = t0 < 0 ? 0 : first ? 3 + 95 * Math.pow(age / 1.25, 1.6) : 100 * Math.pow(age / (to === 'night' ? 1.15 : 0.75), 1.5);
  return { from, to, c, r: Math.min(r, 400), k: t0 < 0 ? 1 : ss(seg(age, 0.03, first ? 0.8 : 0.5)) };
};

const add = (a, b, k) => [0, 1, 2].map((n) => a[n] + b[n] * k), mix = (a, b, k) => [0, 1, 2].map((n) => lerp(a[n], b[n], k));
const LOOSE = [9.4, -45, 4.4];
const wound = monotone([[T.wind[0], 0], [6.6, 9], [8.2, 26], [10.2, 47], [T.wind[1], P.LOOPS]]);
const NK = P.knot.length - 1;
const barPop = (y, on) => { y.mesh.visible = on; };

// close to the phone the thread is drawn finer, so the page stays readable
const slim = (t) => 1 - 0.5 * ss(seg(t, 27.0, 27.8)) * (1 - ss(seg(t, 30.9, 31.6)));
const thin = (t, from) => { const k = slim(t); return k > 0.999 ? undefined : (i) => ((i + from) * OUT.step > S.lapOut ? k : 1); };
function pose(t) {
  const w = world(t), A = LOOK[w.from], B = LOOK[w.to];
  page.a.value.copy(A[0]); page.b.value.copy(B[0]); page.la.value.copy(A[1]); page.lb.value.copy(B[1]); page.c.value.set(...w.c); page.r.value = w.r;
  scene.background.copy(A[0]).lerp(B[0], w.k).multiplyScalar(0.8); scene.fog.color.copy(scene.background); page.fogC.value.copy(scene.background);
  yarnMat.color.copy(A[1]).lerp(B[1], w.k); yarnMat.emissive.copy(yarnMat.color);

  // --- camera
  const v = view(t); const sway = 0.12; const [pitch, az] = [(v[4] + 0.35 * (vnoise(t * 0.4) - 0.5)) * Math.PI / 180, (v[5] + 0.8 * (vnoise(t * 0.33 + 50) - 0.5)) * Math.PI / 180];
  let shake = 0; if (t > T.date + 0.28) shake = Math.exp(-(t - T.date - 0.28) * 9) * Math.sin((t - T.date - 0.28) * 62) * 0.22; if (t > T.pull && t < T.pull + 1) shake += Math.exp(-(t - T.pull) * 7) * Math.sin((t - T.pull) * 70) * 0.12;
  const tgt = [v[0] + sway * (vnoise(t * 0.5 + 9) - 0.5), v[1], v[2] + shake];
  cam.position.set(tgt[0] + v[3] * Math.cos(pitch) * Math.sin(az), tgt[1] - v[3] * Math.cos(pitch) * Math.cos(az), tgt[2] + v[3] * Math.sin(pitch)); cam.lookAt(...tgt);
  page.eye.value.copy(cam.position); page.far.value = Math.max(75, v[3] * 2.6); scene.fog.near = v[3] * 1.15; scene.fog.far = Math.max(75, v[3] * 2.9);
  sun.target.position.set(...tgt); sun.position.set(tgt[0] - 16, tgt[1] - 6, tgt[2] + 34); const o = Math.min(34, v[3] * 0.72 + 3); Object.assign(sun.shadow.camera, { left: -o, right: o, top: o, bottom: -o, near: 1, far: 90 }); sun.shadow.camera.updateProjectionMatrix();

  // --- the loose end, and the thread behind it
  let head, showLate = 0;
  early.mesh.visible = t < 24; bars.forEach((b) => barPop(b.y, false)); middle.mesh.visible = t < 24.5;
  let ne = RW.pts.length - 1;
  for (let i = 0; i < 7; i += 1) { const [a, b, c] = T.rows[i], [n0, n1, n2] = RW.at[i]; if (t >= a && t < c) { const wr = seg(t, a, b); ne = t < b ? lerp(n0, n1, i === 0 ? wr : ss(wr) * 0.35 + wr * 0.65) : i === 0 && t < 0.62 ? n1 : lerp(n1, n2, i === 0 ? ei(seg(t, 0.62, c)) * 0.4 + seg(t, 0.62, c) * 0.6 : seg(t, b, c)); break; } }
  if (t < 24) { early.show(0, ne); bars.forEach((b) => barPop(b.y, ne >= b.n)); }
  const tipOf = (p, n) => { const a = Math.floor(clamp(n, 0, p.length - 1)); return p[a]; };
  if (t < 4.7) { middle.mesh.visible = false; late.mesh.visible = false; head = tipOf(RW.pts, ne); }
  else if (t < 24.5) {
    const tl = eio(seg(t, 4.7, T.wind[0])) * 0.4 + 0.6 * seg(t, 4.7, T.wind[0]); const p = [];
    if (tl < 1) { const n = tl * (TAIL.length - 1); for (let i = 0; i <= n; i += 1) p.push(TAIL[i]); head = tipOf(TAIL, n); middle.set(p); late.mesh.visible = false; } else {
      // the knot: how much is wound, how it turns, how it breathes
      const pulled = eio(seg(t, T.pull + 0.04, T.pull + 1.0)) * 0.55 + 0.45 * ei(seg(t, T.pull, T.pull + 1.0));
      const n = t < T.pull ? wound(t) / P.LOOPS * NK : NK * (1 - pulled);
      const spin = t < T.wind[1] ? 0.55 * (T.wind[1] - t) : t > T.pull ? -9 * pulled : 0; const cs = Math.cos(spin), sn = Math.sin(spin);
      const loose = t > T.pull ? 1 + 0.42 * Math.sin(Math.PI * clamp((t - T.pull) / 0.8)) : 1 - 0.05 * ss(seg(t, 12.6, 13.6)); const breath = 1 + 0.008 * Math.sin(t * 2.2); const lift = t > T.pull ? 1.5 * Math.sin(Math.PI * seg(t, T.pull, T.pull + 1)) : 0;
      const taut = seg(t, T.pull + 0.55, T.pull + 1.15), L = TAIL.length;
      const place = (q) => { const x = (q[0] * cs - q[1] * sn) * loose * breath, y = (q[0] * sn + q[1] * cs) * loose * breath; return [P.K[0] + x, P.K[1] + y, P.K[2] + q[2] * loose * breath + lift]; };
      for (let i = 0; i < L; i += 1) { let q = TAIL[i]; const f = i / L; if (f > 0.86) q = add(q, [0, 0, lift], (f - 0.86) / 0.14); if (taut > 0) { q = [q[0], q[1], lerp(q[2], Math.min(q[2], 0.2 + 4.2 * f ** 8), taut)]; } p.push(q); }
      const ni = Math.floor(n); for (let i = 1; i <= ni; i += 1) p.push(place(P.knot[i]));
      const end = p[p.length - 1]; const prev = p[Math.max(0, p.length - 4)]; let dir = [0, 1, 2].map((k) => end[k] - prev[k]); const dl = Math.hypot(...dir) || 1; dir = dir.map((d) => d / dl);
      // the loose end leaves the knot, hangs, sways
      const free = ss(seg(t, 12.2, 13.0)); const sw = [0.42 * Math.sin(t * 1.25), 0.2 * Math.sin(t * 0.9 + 1), 0.24 * Math.sin(t * 1.7 + 2)]; let to;
      const tug = t > 20.45 ? 0.42 * Math.sin(Math.PI * clamp((t - 20.5) / 0.4)) : 0;
      if (t < T.pull) { to = mix(end, add(add(LOOSE, sw, 1), [1, -0.2, 0.3], tug), free); head = to; } else to = mix(add(LOOSE, sw, 1), OUT.pts[0], eo(seg(t, T.pull, T.pull + 0.22)));
      if (free > 0.001 || t >= T.pull) { const span = P.dist(end, to), sag = t < T.pull ? -1.7 * free : -1.1 * (1 - seg(t, T.pull, T.pull + 0.2)); for (let i = 1; i <= 60; i += 1) { const k = i / 60, h = k * k * (3 - 2 * k); const q = mix(end, to, h); const bow = Math.sin(Math.PI * k) * (1 - k * 0.4); p.push([q[0] + dir[0] * bow * span * 0.2, q[1] + dir[1] * bow * span * 0.2, q[2] + dir[2] * bow * span * 0.14 + sag * bow * 0.6]); } }
      middle.set(p);
    }
  }
  if (t >= T.pull) {
    const s = headS(t); head = arcAt(s); const nEnd = Math.floor(s / OUT.step); const from = t > 30 ? Math.floor((S.step3) / OUT.step) : 0;
    // plucked: it rings behind the loose end, less and less; it breathes a little when it hangs in the air
    const pts = []; const ring = Math.exp(-(t - T.pull - 0.3) * 1.1);
    const lift = seg(t, 30.75, 31.4);
    for (let i = from; i <= nEnd; i += 1) { const q = OUT.pts[i], si = i * OUT.step, back = s - si; let z = 0;
      if (si < S.sign0) z = Math.sin(si * 1.15 - t * 34) * 0.42 * ring * Math.sin(Math.PI * clamp(si / S.sign0)) * clamp(back / 3);
      if (si > S.lapOut && si < S.phone) z += Math.sin(Math.PI * (si - S.lapOut) / (S.phone - S.lapOut)) * 0.18 * Math.sin(t * 2.1);
      if (si > S.phone && si < S.chap0 - 8) { const f = (si - S.phone) / (S.chap0 - 8 - S.phone); z += 0.4 * Math.sin(si * 0.22 - t * 3) * Math.sin(Math.PI * f) * clamp(back / 4); }
      pts.push(z ? [q[0], q[1], q[2] + z] : q); }
    void lift; if (nEnd > from) pts.push(head); late.set(pts, pts.length, thin(t, from)); showLate = pts.length;
  }
  void showLate;
  chapBars.forEach((b) => barPop(b.y, t > lerp(T.chapter[0], T.chapter[1], b.f + 0.03)));
  star1.visible = t > T.sign[1] - 0.05 && t < 27; star1.scale.setScalar(Math.max(0.001, spring(t - T.sign[1] + 0.05, 14, 0.5)));
  star2.visible = t > T.name[1] - 0.05; star2.scale.setScalar(Math.max(0.001, spring(t - T.name[1] + 0.05, 14, 0.5)));

  // --- the bead. It taps the phone; at the end it stays behind in the V and becomes the sun
  let press = 0; for (const tp of T.taps) { const d = t - tp; if (d > -0.3 && d < 0.4) press = Math.max(press, d < 0 ? 0 : Math.exp(-d * 9)); }
  const between = t > T.taps[0] && t < 30.05 ? T.taps.reduce((m, tp) => Math.min(m, Math.abs(t - tp)), 9) : 0; if (between) { const hov = ss(clamp((between - 0.06) / 0.22)); head = add(head, [0, -0.9 * hov, -0.75 * hov], 1); if (t < 30.7) { const last = OUT.pts.length; void last; const s = headS(t), n0 = Math.floor(s / OUT.step), pts = []; for (let i = Math.floor(S.lapIn / OUT.step); i <= n0; i += 1) { const f = clamp((i - n0 + 60) / 60); pts.push(f > 0 ? mix(OUT.pts[i], add(OUT.pts[i], [0, -0.9 * hov, -0.75 * hov], 1), ss(f)) : OUT.pts[i]); } pts.push(head); late.set(pts, pts.length, thin(t, Math.floor(S.lapIn / OUT.step))); } }
  const tDrop = (T.vee[0] + T.vee[1]) / 2; let size = slim(t), glowK;
  bead.visible = halo.visible = true;
  glowK = lerp(0.3, 0.55, seg(t, 16.8, 18)) + 1.2 * Math.exp(-Math.abs(t - 20.62) * 5) + press * 0.6; if (t > 16 && t < 20.4) glowK += 0.1 * Math.sin(t * 3.2);
  if (t < 0.9) glowK = 0.4;
  if (t > 24.5) glowK = 0.45 + press * 0.6;
  disc.visible = false;
  if (t > tDrop) { const k = seg(t, tDrop, tDrop + 0.95), up = eo(seg(t, tDrop + 0.05, tDrop + 0.9)); head = mix(arcAt(S.veeMid), OUT.sun, up); disc.visible = true; disc.position.set(...head); disc.scale.setScalar(Math.max(0.3, 1.95 * spring(t - tDrop - 0.05, 6.5, 0.6))); disc.material.uniforms.k.value = ss(seg(t, tDrop + 0.55, tDrop + 1.05)); bead.visible = false; glowK = 0.5 + 0.9 * k; }
  else if (t >= T.laptop && t < 27.0) { bead.visible = halo.visible = false; glowK = 0; }
  bead.position.set(...head); bead.scale.setScalar(size * (1 + press * 0.35)); halo.position.set(...head); halo.scale.setScalar(t > tDrop ? 10 + 3 * seg(t, tDrop, tDrop + 1) : (2.1 + 3.2 * glowK) * size); halo.material.opacity = t > tDrop ? 0.5 : clamp(0.35 + glowK * 0.4);
  glow.position.set(head[0], head[1] - 0.3, head[2] + 0.5); glow.intensity = 34 * glowK; page.bead.value.set(head[0], head[1], Math.max(0.2, head[2]), glowK * (t > tDrop ? 1.0 : 0.5));

  // --- everything saved for later, flying in and being tied up
  const turn = t < T.wind[1] ? 0.55 * (T.wind[1] - t) : 0; void turn;
  for (const h of HOARD) {
    h.m.visible = t > h.t - 0.62 && t < T.pull + 2.2; if (!h.m.visible) continue;
    const a = -Math.PI / 2 + h.az * 1.25 - 0.16, r = 4.25, home = [P.K[0] + r * Math.cos(h.el * 0.95) * Math.cos(a), P.K[1] + r * Math.cos(h.el * 0.95) * Math.sin(a), P.K[2] + r * Math.sin(h.el * 0.95) * 0.92];
    const k = seg(t, h.t - 0.6, h.t), e = ei(k) * 0.35 + 0.65 * k, hit = t > h.t ? Math.exp(-(t - h.t) * 10) * Math.sin((t - h.t) * 34) * 0.16 : 0; let p = mix(h.from, home, e); p[2] += Math.sin(Math.PI * e) * 2.2; const n = [Math.cos(h.el * 0.8) * Math.cos(a), Math.cos(h.el * 0.8) * Math.sin(a), Math.sin(h.el * 0.8)]; p = add(p, n, hit);
    let roll = h.roll + (1 - e) * (h.i % 2 ? -2.4 : 2.2);
    let fall = 0; if (t > T.pull + 0.1) { fall = t - T.pull - 0.1 - h.i * 0.012; if (fall > 0) { const side = Math.cos(a) || 0.2; p = [p[0] + (side * 9 + (h.i % 3 - 1) * 3) * fall, p[1] - 6 * fall, Math.max(0.1 + h.i * 0.02, p[2] + 7 * fall - 26 * fall * fall)]; roll += (h.i % 2 ? 3 : -3) * Math.min(fall, 0.8); } else fall = 0; }
    h.m.position.set(...p); const flat = clamp(fall * 1.4); h.m.up.set(0, 0, 1); const nn = mix(n, [0.05 * (h.i - 4), -0.1, 1], ss(flat)); h.m.lookAt(p[0] + nn[0], p[1] + nn[1], p[2] + nn[2]); h.m.rotateZ(roll); if (e < 1) h.m.rotateY((1 - e) * 1.6 * (h.i % 2 ? 1 : -1));
  }
  date.visible = t > T.date - 0.05 && t < T.pull + 2;
  if (date.visible) { const k = seg(t, T.date - 0.05, T.date + 0.28), wob = t > T.date + 0.28 ? Math.exp(-(t - T.date - 0.28) * 5) * Math.sin((t - T.date - 0.28) * 19) : 0; const away = t > T.pull ? t - T.pull : 0; date.rotation.set(Math.PI / 2 - 0.1 + wob * 0.05 - Math.min(1.5, away * 3.2), 0, 0); date.rotation.order = 'ZXY'; date.rotation.z = -0.24 + wob * 0.02; date.position.set(-1.5 - away * 3, -50.5 - away * 2, lerp(30, 3.62, k * k) - Math.min(3.4, away * 7)); }

  // --- stairs rise as the thread climbs them
  steps.forEach((s) => { const k = spring(t - T.steps[s.i] + 0.06, 11, 0.62); s.g.visible = t > T.steps[s.i] - 0.06; s.g.position.z = lerp(-s.h - 0.9, 0, k); s.m.material.color.copy(LOOK.physics[0]).lerp(LOOK.physics[1], 0.18 + 0.17 * s.i); s.p.material.opacity = 1; });
  disc.lookAt(cam.position); disc.rotation.set(0, 0, 0);
  const u = eo(seg(t, T.url - 0.05, T.url + 0.4)); link.visible = u > 0; link.scale.set(lerp(0.8, 1, u), 1, 1); link.material.opacity = u;
  return { yarn: yarnMat.color };
}

const pad = (n) => String(n).padStart(3, '0');
async function screens(t) {
  const f = clamp(Math.round((t - T.home) * 30), 0, 83); let a = `ui/home/${pad(f)}.jpg`; const [, s1, s2, s3, s4] = T.subjects; const cut = [s1, s2, s3, s4]; const i = cut.filter((x) => t >= x).length;
  if (i) a = `ui/pc${i}/${pad(clamp(Math.round((t - cut[i - 1]) * 32), 0, 25))}.jpg`; await pc.show(a);
  if (t >= 30.75) { // back to the front page, then through the subjects
    if (i) await ph.show(`ui/sub${i}/${pad(clamp(Math.round((t - cut[i - 1]) * 32), 0, 25))}.jpg`); else await ph.show('ui/word/1.jpg', 'ui/sub0/002.jpg', eio(seg(t, 30.8, 31.15)));
  } else if (t >= T.taps[2]) await ph.show('ui/try2/020.jpg', 'ui/word/1.jpg', eio(seg(t, T.taps[2] + 0.05, T.taps[2] + 0.42)));
  else if (t >= T.taps[1]) await ph.show(`ui/try2/${pad(clamp(Math.round((t - T.taps[1]) * 30), 0, 20))}.jpg`); else if (t >= T.taps[0]) await ph.show(`ui/try1/${pad(clamp(Math.round((t - T.taps[0]) * 30), 0, 20))}.jpg`); else await ph.show('ui/try0/000.jpg');
}

// ---------- several moments per frame: real motion blur and clean edges ----------
const rt = new THREE.WebGLRenderTarget(W, H, { type: THREE.HalfFloatType, samples: 4 }), acc = new THREE.WebGLRenderTarget(W, H, { type: THREE.FloatType, depthBuffer: false });
const quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)); quad.frustumCulled = false; const flat = new THREE.Scene(); flat.add(quad); const ortho = new THREE.Camera();
const VS = 'varying vec2 u; void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const addMat = new THREE.ShaderMaterial({ uniforms: { m: { value: rt.texture }, k: { value: 1 } }, vertexShader: VS, fragmentShader: 'varying vec2 u; uniform sampler2D m; uniform float k; void main(){gl_FragColor=vec4(texture2D(m,u).rgb*k,1.);}', blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendEquation: THREE.AddEquation, depthTest: false, depthWrite: false });
const endMat = new THREE.ShaderMaterial({ uniforms: { m: { value: acc.texture }, bg: { value: C('#000') }, k: { value: 0 }, t: { value: 0 } }, vertexShader: VS, depthTest: false, depthWrite: false,
  fragmentShader: `varying vec2 u; uniform sampler2D m; uniform vec3 bg; uniform float k,t; float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
  void main(){ vec3 c=texture2D(m,u).rgb; float s=smoothstep(.66,.76,u.y)*(1.-smoothstep(.93,1.,u.y)*.35); c=mix(c,bg,s*.96*k); vec2 q=(u-.5)*vec2(.8,1.); c*=1.-.32*smoothstep(.28,.72,length(q));
  c=mix(12.92*c,1.055*pow(max(c,0.),vec3(1./2.4))-.055,step(.0031308,c)); c+=(h(u*vec2(1080.,1920.)+fract(t)*91.)-.5)*.016; gl_FragColor=vec4(c,1.);}` });
let scrim = 0;
window.render = async (t) => {
  SUB = HI ? +HI : t < 4.8 || (t > 20.9 && t < 21.7) ? 32 : 12; // more moments where the thread moves fast
  await screens(t);
  gl.setRenderTarget(acc); gl.setClearColor(0, 0); gl.clear();
  let info; const open = 0.5 / 30;
  for (let i = 0; i < SUB; i += 1) {
    const f = SUB > 1 ? i / SUB : 0; info = pose(Math.max(0, t + (f - 0.5) * open * (SUB > 1 ? 1 : 0)));
    // the subject sits a little above the middle, clear of Instagram's own text
    cam.setViewOffset(W, H, ((i * 0.7549) % 1) - 0.5, 0.03 * H * 0 + ((i * 0.5698) % 1) - 0.5, W, H); cam.updateMatrixWorld();
    gl.setRenderTarget(rt); gl.setClearColor(scene.background, 1); gl.clear(); gl.render(scene, cam);
    addMat.uniforms.k.value = 1 / SUB; quad.material = addMat; gl.setRenderTarget(acc); gl.render(flat, ortho);
  }
  scrim = capEls.reduce((m, c) => Math.max(m, Math.min(ss(seg(t, c.start - 0.25, c.start)), 1 - ss(seg(t, c.end, c.end + 0.25)))), 0);
  const near = capEls.some((c, i) => i && t >= capEls[i - 1].end && t < c.start && c.start - capEls[i - 1].end < 0.5); if (near || t < 0.5) scrim = 1;
  const w = world(t); night = w.to === 'night'; captions(t, night || t < 21.6 ? warm : `#${info.yarn.getHexString()}`);
  endMat.uniforms.bg.value.copy(scene.background); endMat.uniforms.k.value = scrim; endMat.uniforms.t.value = t; quad.material = endMat; gl.setRenderTarget(null); gl.render(flat, ortho);
  gl.getContext().finish();
};
window.EV = [];
(async () => {
  await Promise.all([document.fonts.load('640 100px Archivo'), document.fonts.ready]);
  // canvases drawn before the font arrived are drawn again
  link.material.map = Q.url(); measure();
  await window.render(0); window.READY = true;
})().catch((e) => { console.error(e.stack); throw e; });
