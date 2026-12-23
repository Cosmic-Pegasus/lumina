/**
 * One jointed body for every pose. A frame is a set of angles in degrees (0 right, 90 up, 180 left), so moving
 * between two frames keeps the bones the same length. Hands may name a joint to hold instead of angles.
 */
const LEN = { low: 36, up: 40, neck: 25, arm: 38, fore: 40, thigh: 56, shin: 54, foot: 19 };
const RAD = { hip: 14, mid: 12, sh: 12, head: 17, elN: 6, haN: 6, elF: 6, haF: 6, knN: 9, anN: 7, toN: 5, knF: 9, anF: 7, toF: 5 };
const D = Math.PI / 180;
const step = ([x, y], deg, len) => [x + Math.cos(deg * D) * len, y + Math.sin(deg * D) * len];

/** angle, or [angle, length scale] for a limb that points at the viewer */
const pair = (v) => (Array.isArray(v) ? v : [v, 1]);

function legs(f) {
  const out = {};
  [['N', 1], ['F', -1]].forEach(([k, side]) => {
    const [t, s, ft] = f[`leg${k}`].map(pair);
    const hp = step([0, 0], f.sp[0] - 90, 11 * (f.wh || 0) * side);
    const kn = step(hp, t[0], LEN.thigh * t[1]);
    const an = step(kn, s[0], LEN.shin * s[1]);
    out[`hp${k}`] = hp;
    out[`kn${k}`] = kn;
    out[`an${k}`] = an;
    out[`to${k}`] = step(an, ft[0], LEN.foot * ft[1]);
  });
  return out;
}

function trunk(f) {
  const hip = [0, 0];
  const mid = step(hip, f.sp[0], LEN.low);
  const sh = step(mid, f.sp[1], LEN.up);
  return { hip, mid, sh, head: step(sh, f.nk, LEN.neck + 4), shN: step(sh, f.sp[1] - 90, 19 * (f.ws || 0)), shF: step(sh, f.sp[1] + 90, 19 * (f.ws || 0)) };
}

/** Two bones that end at a point. `bend` picks which way the elbow goes. */
function reach(from, to, bend) {
  const [a, b] = [LEN.arm, LEN.fore];
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const d = Math.min(a + b - 0.01, Math.max(Math.abs(a - b) + 0.5, Math.hypot(dx, dy)));
  const base = Math.atan2(dy, dx) / D;
  const ua = base + (bend * Math.acos((a * a + d * d - b * b) / (2 * a * d))) / D;
  const el = step(from, ua, a);
  const end = step(from, base, d);
  return [ua, Math.atan2(end[1] - el[1], end[0] - el[0]) / D];
}

const near = (a, b) => a + 360 * Math.round((b - a) / 360);

/** Every frame of a pose as plain numbers, ready to blend. */
export function solve(frames) {
  let last = null;
  return frames.map((f) => {
    const g = { wh: 0, ws: 0, turn: 1, view: 'side', nk: f.sp[1], ...f };
    const joints = { ...legs(g), ...trunk(g) };
    const arms = ['armN', 'armF'].map((k) => {
      const v = g[k];
      if (Array.isArray(v)) return v.map(pair);
      const o = v.on === 'sh' ? joints.sh : joints[v.on];
      const [ua, fa] = reach(joints[k === 'armN' ? 'shN' : 'shF'], [o[0] + (v.x || 0), o[1] + (v.y || 0)], v.bend || 1);
      return [[ua, 1], [fa, 1]];
    });
    const n = {
      sp: g.sp, nk: g.nk, wh: g.wh, ws: g.ws, turn: g.turn,
      legN: g.legN.map(pair), legF: g.legF.map(pair), armN: arms[0], armF: arms[1],
    };
    if (last) {
      n.armN = n.armN.map(([a, s], i) => [near(a, last.armN[i][0]), s]);
      n.armF = n.armF.map(([a, s], i) => [near(a, last.armF[i][0]), s]);
    }
    last = n;
    return { ...n, view: g.view, under: g.under, top: g.top, even: g.even };
  });
}

const mix = (a, b, k) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], k)) : a + (b - a) * k);

export function blend(a, b, k) {
  if (k <= 0 || a === b) return a;
  if (k >= 1) return b;
  const out = Object.fromEntries(['sp', 'nk', 'wh', 'ws', 'turn', 'legN', 'legF', 'armN', 'armF'].map((x) => [x, mix(a[x], b[x], k)]));
  const lead = k < 0.5 ? a : b;
  return { ...out, view: lead.view, under: lead.under, top: lead.top, even: lead.even, spin: a.view !== b.view && a.view !== 'side' && b.view !== 'side' ? Math.abs(Math.cos(Math.PI * k)) : 1 };
}

/** Numbers → joints, standing or lying on the ground (y = 0) whatever the pose. y grows upward. */
export function joints(n) {
  const j = { ...legs(n), ...trunk(n) };
  ['N', 'F'].forEach((k) => {
    const [u, f] = n[`arm${k}`];
    j[`el${k}`] = step(j[`sh${k}`], u[0], LEN.arm * u[1]);
    j[`ha${k}`] = step(j[`el${k}`], f[0], LEN.fore * f[1]);
  });
  const low = n.top ? -60 : Math.min(...Object.entries(RAD).map(([k, r]) => j[k][1] - r));
  return Object.fromEntries(Object.entries(j).map(([k, [x, y]]) => [k, [x, y - low]]));
}

export function box(j) {
  const e = Object.entries(RAD).map(([k, r]) => [j[k][0] - r, j[k][0] + r, j[k][1] - r, j[k][1] + r]);
  return [Math.min(...e.map((x) => x[0])), Math.max(...e.map((x) => x[1])), Math.min(...e.map((x) => x[2])), Math.max(...e.map((x) => x[3]))];
}
