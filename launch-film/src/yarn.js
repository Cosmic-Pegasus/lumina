import * as THREE from '/node_modules/three/build/three.module.js';
const RAD = 8;
// A round strand through a list of points, rebuilt whenever it moves
export class Yarn {
  constructor(max, material, radius) {
    this.max = max; this.r = radius; const v = max * (RAD + 1);
    this.pos = new Float32Array(v * 3); this.nor = new Float32Array(v * 3); this.uv = new Float32Array(v * 2);
    const idx = new Uint32Array((max - 1) * RAD * 6); let k = 0;
    for (let i = 0; i < max - 1; i += 1) for (let j = 0; j < RAD; j += 1) { const a = i * (RAD + 1) + j, b = a + RAD + 1; idx[k++] = a; idx[k++] = a + 1; idx[k++] = b; idx[k++] = b; idx[k++] = a + 1; idx[k++] = b + 1; }
    const g = this.geo = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(this.nor, 3)); g.setAttribute('uv', new THREE.BufferAttribute(this.uv, 2)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    this.mesh = new THREE.Mesh(g, material); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.mesh.receiveShadow = true;
  }
  show(from, to) { const a = Math.max(0, Math.floor(from)), b = Math.min(this.n - 1, Math.floor(to)); this.geo.setDrawRange(a * RAD * 6, Math.max(0, b - a) * RAD * 6); this.mesh.visible = b > a; }
  set(p, n = p.length, wide) {
    n = Math.min(n, this.max); this.n = n; if (n < 2) { this.mesh.visible = false; return; }
    this.mesh.visible = true; let nx = 0, ny = 0, nz = 1, s = 0; const { pos, nor, uv } = this;
    for (let i = 0; i < n; i += 1) {
      const a = p[i ? i - 1 : 0], b = p[i < n - 1 ? i + 1 : i], c = p[i];
      let tx = b[0] - a[0], ty = b[1] - a[1], tz = b[2] - a[2]; const l = Math.hypot(tx, ty, tz) || 1; tx /= l; ty /= l; tz /= l;
      const d = nx * tx + ny * ty + nz * tz; nx -= d * tx; ny -= d * ty; nz -= d * tz; let m = Math.hypot(nx, ny, nz);
      if (m < 1e-3) { nx = ty; ny = -tx; nz = 0; m = Math.hypot(nx, ny) || 1; }
      nx /= m; ny /= m; nz /= m; const bx = ty * nz - tz * ny, by = tz * nx - tx * nz, bz = tx * ny - ty * nx;
      if (i) s += Math.hypot(c[0] - a[0], c[1] - a[1], c[2] - a[2]);
      const r = this.r * (wide ? wide(i) : 1);
      for (let j = 0; j <= RAD; j += 1) {
        const q = j / RAD * Math.PI * 2, cq = Math.cos(q), sq = Math.sin(q), o = i * (RAD + 1) + j, x = nx * cq + bx * sq, y = ny * cq + by * sq, z = nz * cq + bz * sq;
        nor[o * 3] = x; nor[o * 3 + 1] = y; nor[o * 3 + 2] = z; pos[o * 3] = c[0] + x * r; pos[o * 3 + 1] = c[1] + y * r; pos[o * 3 + 2] = c[2] + z * r; uv[o * 2] = s * 1.5; uv[o * 2 + 1] = j / RAD;
      }
    }
    for (const k of ['position', 'normal', 'uv']) this.geo.attributes[k].needsUpdate = true;
    this.geo.setDrawRange(0, (n - 1) * RAD * 6);
  }
}
