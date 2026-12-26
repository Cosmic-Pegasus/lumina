/**
 * Organic structures and mechanisms: checked, laid out, and saved as plain coordinates.
 *
 *   node scripts/organic-engine.mjs            check every chapter below and write its drawings
 *   node scripts/organic-engine.mjs --names    also ask OPSIN whether each IUPAC name matches its SMILES
 *
 * The chapter file never says where an atom goes. It gives SMILES and electron arrows; this script
 * works out the rest, and refuses to write anything if a formula, a name or an arrow is wrong.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import OCL from 'openchemlib';
import { reach, tokens } from '../src/features/chemistry/organic/label.js';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CONTENT = path.join(ROOT, 'src/content/chemistry');
const dirOf = (chapter) => path.join(CONTENT, chapter);
/** Every chemistry chapter whose lesson lists molecules. */
const CHAPTERS = fs.readdirSync(CONTENT).filter((chapter) => {
  const file = path.join(dirOf(chapter), 'lesson.json');
  return fs.existsSync(file) && /"(new_)?molecules"\s*:/.test(fs.readFileSync(file, 'utf8'));
});
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

/* ── SMILES → graph ───────────────────────────────────────────────────── */

const VALENCE = { B: 3, C: 4, N: 3, O: 2, F: 1, Cl: 1, Br: 1, I: 1, S: 2, P: 3 };
const TOKEN = /\[(\d*)([A-Za-z][a-z]?)(@{0,2})(H\d?)?([+-]\d?)?(?::(\d+))?\]|(Br|Cl|[BCNOPSFI]|[cnos])|([-=#/\\])|(%\d\d|\d)|([().])/g;

export function parse(smiles) {
  const atoms = [];
  const bonds = [];
  const stack = [];
  const open = {};
  let prev = null;
  let order = null;
  let used = 0;
  for (const m of smiles.matchAll(TOKEN)) {
    used += m[0].length;
    if (m[2] || m[7]) {
      const sym = m[2] || m[7];
      const aromatic = sym === sym.toLowerCase();
      const a = { el: aromatic ? sym.toUpperCase() : sym, aromatic, h: m[4] ? Number(m[4][1] || 1) : m[2] ? 0 : null, q: m[5] ? Number(m[5][0] + (m[5][1] || 1)) : 0, map: m[6] ? Number(m[6]) : null };
      atoms.push(a);
      const i = atoms.length - 1;
      if (prev !== null) bonds.push({ a: prev, b: i, o: order || 1, aromatic: !order && aromatic && atoms[prev].aromatic });
      prev = i;
      order = null;
    } else if (m[8]) order = { '=': 2, '#': 3 }[m[8]] || 1;
    else if (m[9]) {
      if (open[m[9]] !== undefined) {
        const { at, o } = open[m[9]];
        bonds.push({ a: at, b: prev, o: order || o || 1, aromatic: !(order || o) && atoms[at].aromatic && atoms[prev].aromatic });
        delete open[m[9]];
      } else open[m[9]] = { at: prev, o: order };
      order = null;
    } else if (m[10] === '(') stack.push(prev);
    else if (m[10] === ')') prev = stack.pop();
    else prev = null;
  }
  if (used !== smiles.length) throw new Error(`cannot read SMILES ${smiles}`);
  kekulise(atoms, bonds);
  atoms.forEach((a, i) => {
    if (a.h === null) a.h = Math.max(0, VALENCE[a.el] - bonds.filter((b) => b.a === i || b.b === i).reduce((t, b) => t + b.o, 0));
  });
  return { atoms, bonds };
}

/** Lower-case (aromatic) atoms → alternating double bonds, as a student draws them. */
function kekulise(atoms, bonds) {
  const ring = bonds.filter((b) => b.aromatic);
  // O and S in a ring, and an N that already holds three bonds, give a lone pair instead of a double bond
  const spare = (a, i) => a.aromatic && (bonds.some((b) => b.o === 2 && (b.a === i || b.b === i)) || /^[OS]$/.test(a.el) || (a.el === 'N' && !a.q && (a.h > 0 || bonds.filter((b) => b.a === i || b.b === i).length === 3)));
  const busy = new Set(atoms.flatMap((a, i) => (spare(a, i) ? [i] : [])));
  const go = () => {
    const i = atoms.findIndex((a, k) => a.aromatic && !busy.has(k));
    if (i < 0) return true;
    for (const b of ring) {
      const j = b.a === i ? b.b : b.b === i ? b.a : -1;
      if (j < 0 || busy.has(j)) continue;
      busy.add(i).add(j);
      b.o = 2;
      if (go()) return true;
      b.o = 1;
      busy.delete(i);
      busy.delete(j);
    }
    return false;
  };
  if (!go()) throw new Error('no alternating pattern for ring');
}

const near = (g, i) => g.bonds.filter((b) => b.a === i || b.b === i).map((b) => ({ i: b.a === i ? b.b : b.a, o: b.o, b }));

function hill(g) {
  const n = {};
  const plus = (e, k) => k && (n[e] = (n[e] || 0) + k);
  g.atoms.forEach((a) => { plus(a.el, 1); plus('H', a.h); });
  return Object.keys(n).sort((a, b) => (b === 'C') - (a === 'C') || (n.C ? (b === 'H') - (a === 'H') : 0) || a.localeCompare(b)).map((e) => e + (n[e] > 1 ? n[e] : '')).join('');
}

function parts(g) {
  const seen = new Set();
  return g.atoms.flatMap((_, s) => {
    if (seen.has(s)) return [];
    const list = [s];
    seen.add(s);
    for (const i of list) near(g, i).forEach((n) => { if (!seen.has(n.i)) { seen.add(n.i); list.push(n.i); } });
    return [list];
  });
}

/** Smallest rings by shortest way back; enough for school molecules. */
function rings(g) {
  const found = new Map();
  g.bonds.forEach((skip) => {
    const from = { [skip.a]: null };
    const q = [skip.a];
    for (const i of q) near(g, i).forEach((n) => { if (n.b !== skip && !(n.i in from)) { from[n.i] = i; q.push(n.i); } });
    if (!(skip.b in from)) return;
    const loop = [];
    for (let i = skip.b; i !== null; i = from[i]) loop.push(Number(i));
    found.set([...loop].sort((a, b) => a - b).join(), loop);
  });
  return [...found.values()];
}

/* ── Arrows: push the electrons, compare with the product ─────────────── */

function pushArrows(step) {
  const g = parse(step.reactant);
  const order = {};
  const q = {};
  const key = (a, b) => [a, b].sort((x, y) => x - y).join('-');
  g.atoms.forEach((a) => (q[a.map] = a.q));
  g.bonds.forEach((b) => (order[key(g.atoms[b.a].map, g.atoms[b.b].map)] = b.o));
  const add = (k, n) => (order[k] = (order[k] || 0) + n);
  step.arrows.forEach(({ from, to }) => {
    let giver;
    let keeper = null;
    if (from.lone_pair !== undefined) giver = keeper = from.lone_pair;
    else {
      add(key(...from.bond), -1);
      // the electrons travel with the atom that is part of the new place
      keeper = to.atom !== undefined ? to.atom : from.bond.find((x) => to.bond.includes(x));
      giver = from.bond.find((x) => x !== keeper);
      if (!from.bond.includes(keeper)) throw new Error('an arrow from a bond ends on one of its own two atoms, or on a new bond that one of them makes: "to": {"bond": [2, 4]}');
    }
    if (to.bond) {
      const taker = to.bond.find((x) => x !== keeper);
      add(key(...to.bond), 1);
      q[giver] += 1;
      q[taker] -= 1;
    } else if (from.lone_pair !== undefined) {
      add(key(giver, to.atom), 1);
      q[giver] += 1;
      q[to.atom] -= 1;
    } else {
      q[giver] += 1;
      q[keeper] -= 1;
    }
  });
  const p = parse(step.product);
  const wrong = [];
  const want = {};
  p.bonds.forEach((b) => (want[key(p.atoms[b.a].map, p.atoms[b.b].map)] = b.o));
  new Set([...Object.keys(order), ...Object.keys(want)]).forEach((k) => { if ((order[k] || 0) !== (want[k] || 0)) wrong.push(`bond ${k}: arrows give ${order[k] || 0}, product shows ${want[k] || 0}`); });
  g.atoms.forEach((a) => {
    const b = p.atoms.find((x) => x.map === a.map);
    if (!b) wrong.push(`atom ${a.map} vanished`);
    else if (b.el !== a.el || b.h !== a.h) wrong.push(`atom ${a.map} changed from ${a.el}H${a.h} to ${b.el}H${b.h}`);
    else if (b.q !== q[a.map]) wrong.push(`atom ${a.map}: arrows give charge ${q[a.map]}, product shows ${b.q}`);
  });
  if (p.atoms.length !== g.atoms.length) wrong.push('atom count changed');
  return wrong;
}

/* ── Layout. Sizes are in px at a label size of 17 ────────────────────── */

const label = (a, rev) => {
  const h = a.h ? `H${a.h > 1 ? a.h : ''}` : '';
  return rev ? h + a.el : a.el + h;
};
const BOND = 25; // visible length of a bond between two labels
const SIDE = 34; // side of a ring
const rad = (d) => (d * Math.PI) / 180;

/** Atoms (by map number) whose bonds an arrow of the mechanism being drawn touches: a nitro group that takes electrons is drawn in full. */
let moved = new Set();

/** Nitro and Grignard ends are written as one label: NO₂, MgBr. */
function groupEnd(g, i, from) {
  if (g.atoms[i].map && moved.has(g.atoms[i].map)) return null;
  const kids = near(g, i).filter((n) => n.i !== from);
  const a = g.atoms[i];
  if (a.el === 'N' && kids.length === 2 && kids.every((k) => g.atoms[k.i].el === 'O')) return { t: 'NO2', back: 'O2N', kids };
  // two –SO₃H groups on one ring leave no room to draw every S=O
  if (a.el === 'S' && kids.length === 3 && kids.every((k) => g.atoms[k.i].el === 'O') && g.atoms.filter((x) => x.el === 'S').length > 1) return { t: 'SO3H', back: 'HO3S', kids };
  if (a.el === 'Mg' && kids.length === 1) return { t: `Mg${g.atoms[kids[0].i].el}`, back: `${g.atoms[kids[0].i].el}Mg`, kids };
  return null;
}

/** Condensed text for a whole branch: C2H5, CH2OH, CCl3. */
function condensed(g, i, from) {
  const a = g.atoms[i];
  const kids = near(g, i).filter((n) => n.i !== from);
  if (!kids.length) return [label(a), a.h > 1 || a.el !== 'C' ? label(a, true) : label(a, true)];
  if (kids.length === 1 && a.el === 'C' && a.h === 2) {
    const k = g.atoms[kids[0].i];
    if (k.el === 'C' && k.h === 3 && a.h === 2) return ['C2H5', 'H5C2'];
    return [`CH2${label(k)}`, `${label(k, true)}CH2`];
  }
  throw new Error('branch too large to condense');
}

function layoutPart(g, list, opt = {}) {
  const P = {}; // atom index → { x, y, t, rev }
  const loops = rings(g).filter((r) => list.includes(r[0]));
  const inRing = new Set(loops.flat());
  const down = opt.down || [];

  /** One atom placed so the visible bond from `from` is BOND long. */
  const put = (i, from, deg, t, rev, len = BOND) => {
    const a = { ...g.atoms[i], t, rev };
    const c = Math.cos(rad(deg));
    const s = Math.sin(rad(deg));
    const edge = (at, dir) => {
      const r = reach(at);
      if (!at.t) return 0;
      if (Math.abs(c) > 0.9) return (dir * c > 0 ? r.r : r.l) + 4;
      return Math.min(r.v / Math.abs(s || 1e-6) + 4, 13 + 2);
    };
    const d = edge(P[from], 1) + len + edge(a, -1);
    P[i] = { x: P[from].x + c * d, y: P[from].y + s * d, t, rev, el: a.el };
  };

  /** A side chain: first straight on, then the rest to the right, left and outward. */
  const grow = (i, from, deg, o) => {
    const left = Math.cos(rad(deg)) < -0.1;
    const end = g.atoms[i].el !== 'C' ? groupEnd(g, i, from) : null;
    const len = o > 1 ? BOND + 1 : BOND;
    if (end) {
      put(i, from, deg, left ? end.back : end.t, left, len);
      end.kids.forEach((k) => (P[k.i] = null));
      return;
    }
    put(i, from, deg, label(g.atoms[i], left), left && g.atoms[i].h > 0, len);
    const kids = near(g, i).filter((n) => n.i !== from && !(n.i in P));
    const flat = Math.abs(Math.cos(rad(deg))) > 0.9;
    const turns = flat ? [deg, -90, 90] : g.atoms[i].q > 0 && kids[0]?.o === 3 ? [deg] : [0, 180, deg]; // N₂⁺ stands straight up
    const rank = (n) => (n.o === 2 && g.atoms[n.i].el === 'O' ? 3 : 0) + (g.atoms[n.i].el === 'C' ? (near(g, n.i).length > 1 ? -1 : kids.some((k) => g.atoms[k.i].el !== 'C' && k.o === 1) ? 1 : 0) : 0);
    const sorted = [...kids].sort((a, b) => rank(a) - rank(b));
    if (!flat && sorted.length === 2 && sorted[1].o === 2) grow(sorted.pop().i, i, deg, 2);
    if (!flat && sorted.length === 3) { [0, 180, deg].forEach((d, k) => grow(sorted[k].i, i, d, sorted[k].o)); return; }
    sorted.forEach((n, k) => grow(n.i, i, turns[k], n.o));
  };

  if (loops.length === 0) {
    // the longest chain lies flat, everything else hangs above and below it
    const best = { score: -1 };
    const walk = (pathSoFar) => {
      const i = pathSoFar[pathSoFar.length - 1];
      const next = near(g, i).filter((n) => !pathSoFar.includes(n.i) && !(g.atoms[n.i].el === 'H'));
      next.forEach((n) => walk([...pathSoFar, n.i]));
      if (next.length) return;
      const els = pathSoFar.map((k) => g.atoms[k]);
      const first = els[0];
      const last = els[els.length - 1];
      let score = pathSoFar.length * 100;
      if (pathSoFar.length > 1) {
        const o = near(g, i).find((n) => n.i === pathSoFar[pathSoFar.length - 2]).o;
        const carbonyl = (end, next) => g.atoms[end].el === 'O' && g.atoms[next].el === 'C' && near(g, end).some((n) => n.i === next && n.o === 2);
        if (carbonyl(i, pathSoFar[pathSoFar.length - 2]) || carbonyl(pathSoFar[0], pathSoFar[1])) score -= 60; // C=O points up
        if (o > 1 && last.el === 'C') score += 12;
        if (last.el !== 'C') score += 20;
        if (first.el !== 'C') score -= 10;
        if (down.includes(last.map)) score += opt.beta ? -260 : 30; // elimination: the halogen hangs below the chain
        pathSoFar.forEach((k, at) => { if (near(g, k).length > 2) score += at < (pathSoFar.length - 1) / 2 ? 2 : -2; });
      }
      if (score > best.score) Object.assign(best, { score, path: pathSoFar });
    };
    list.filter((i) => g.atoms[i].el !== 'H').forEach((i) => walk([i]));
    const chain = best.path;
    const head = g.atoms[chain[0]];
    const turned = chain.length > 1 && head.el !== 'C' && head.h > 0; // HO– and H2N– at the left end
    P[chain[0]] = { x: 0, y: 0, t: label(head, turned), rev: turned, el: head.el };
    chain.slice(1).forEach((i, k) => {
      const o = near(g, i).find((n) => n.i === chain[k]).o;
      put(i, chain[k], 0, label(g.atoms[i]), false, o > 1 ? BOND + 1 : BOND);
    });
    chain.forEach((i) => {
      const kids = near(g, i).filter((n) => !(n.i in P));
      const slots = [-90, 90];
      const only = kids.length === 1 && down.includes(g.atoms[kids[0].i].map);
      const fork = kids.length === 2 && g.atoms[i].el === 'N';
      kids.forEach((n, k) => grow(n.i, i, fork ? [-50, 50][k] : only ? 90 : slots[k], n.o));
    });
  } else {
    const outside = (r, i) => near(g, i).filter((n) => !r.includes(n.i));
    if (loops.length === 1) {
      const r = loops[0];
      const weight = (i) => {
        const subs = outside(r, i);
        if (opt.top !== undefined) return g.atoms[i].map === opt.top ? 99 : 0;
        return Math.max(0, ...subs.map((n) => {
          const a = g.atoms[n.i];
          const rest = near(g, n.i).filter((x) => x.i !== i);
          if (a.el === 'C') return rest.some((x) => x.o !== 2 && g.atoms[x.i].el !== 'C') || rest.some((x) => near(g, x.i).some((y) => y.o === 3)) ? 9 : 4;
          if (VALENCE[a.el] === 1) return 7;
          return a.el === 'O' ? 6 : rest.length ? 2 : 5;
        }));
      };
      const top = r.reduce((b, i) => (weight(i) > weight(b) ? i : b), r[0]);
      const at = r.indexOf(top);
      const ways = [1, -1].map((d) => r.map((_, k) => r[(at + d * k + r.length * 2) % r.length]));
      const cost = (w) => w.reduce((t, i, k) => t + (outside(r, i).length ? k * 10 : 0), 0) + (w.findIndex((i, k) => near(g, i).some((n) => n.o === 2 && n.i === w[(k + 1) % w.length])) + 1 || 9) * 0.1;
      const way = opt.next !== undefined ? ways.find((w) => g.atoms[w[1]].map === opt.next) : cost(ways[0]) <= cost(ways[1]) ? ways[0] : ways[1];
      const R = SIDE / (2 * Math.sin(Math.PI / r.length));
      const step = 360 / r.length;
      way.forEach((i, k) => (P[i] = { x: R * Math.cos(rad(-90 + step * k)), y: R * Math.sin(rad(-90 + step * k)), t: '', q: g.atoms[i].q }));
      way.forEach((i, k) => {
        const deg = -90 + step * k;
        const subs = outside(r, i);
        if (subs.length === 2) subs.forEach((n, j) => grow(n.i, i, deg + [-35, 35][j], n.o));
        else subs.forEach((n) => grow(n.i, i, deg, n.o));
      });
    } else {
      // two rings lie side by side, joined point to point, with a carbon between them if there is one
      const [A, B] = loops;
      const joint = (r) => r.find((i) => outside(r, i).some((n) => B.concat(A).includes(n.i) || near(g, n.i).filter((x) => inRing.has(x.i)).length === 2));
      const [a, b] = [joint(A), joint(B)];
      const mid = outside(A, a).find((n) => !inRing.has(n.i))?.i;
      const ring = (r, start, cx, face) => {
        const k0 = r.indexOf(start);
        r.forEach((_, k) => {
          const i = r[(k0 + k) % r.length];
          const deg = face + 60 * k;
          P[i] = { x: cx + SIDE * Math.cos(rad(deg)), y: SIDE * Math.sin(rad(deg)), t: '', deg };
        });
        r.forEach((i) => { if (i !== start) outside(r, i).forEach((n) => grow(n.i, i, P[i].deg, n.o)); });
      };
      ring(A, a, 0, 0);
      if (mid === undefined) ring(B, b, SIDE * 3 + 4, 180);
      else {
        put(mid, a, 0, label(g.atoms[mid]), false, BOND);
        const right = P[mid].x + reach({ ...g.atoms[mid], t: P[mid].t }).r + 4 + BOND;
        ring(B, b, right + SIDE, 180);
        near(g, mid).filter((n) => !inRing.has(n.i)).forEach((n) => grow(n.i, mid, -90, n.o));
      }
    }
  }
  return P;
}

const round = (n) => Math.round(n * 10) / 10;

/** Graph + positions → what the page draws. Atoms folded into a group label are dropped. */
function drawing(g, P, extra = {}) {
  const ids = Object.keys(P).filter((i) => P[i]).map(Number);
  const loops = rings(g);
  /** A charge on a bare ring corner sits just outside it, clear of any group there. */
  const chargeSpot = (i) => {
    const loop = loops.find((r) => r.includes(i));
    const c = ['x', 'y'].map((k) => loop.reduce((t, n) => t + P[n][k], 0) / loop.length);
    const busy = near(g, i).some((n) => !loop.includes(n.i));
    const deg = Math.atan2(P[i].y - c[1], P[i].x - c[0]) + (busy ? rad(52) : 0);
    return [round(Math.cos(deg) * 14), round(Math.sin(deg) * 14)];
  };
  const atoms = ids.map((i) => {
    const a = g.atoms[i];
    const p = P[i];
    return { x: round(p.x), y: round(p.y), el: a.el, ...(p.t && { t: p.t }), ...(p.rev && { rev: 1 }), ...(a.q && !/NO2|O2N/.test(p.t || '') && { q: a.q }), ...(a.map && { m: a.map }), ...(a.q && !p.t && { d: chargeSpot(i) }), ...extra[i] };
  });
  const bonds = g.bonds.filter((b) => P[b.a] && P[b.b]).map((b) => {
    const loop = loops.find((r) => r.includes(b.a) && r.includes(b.b));
    const c = loop && ['x', 'y'].map((k) => round(loop.reduce((t, i) => t + P[i][k], 0) / loop.length));
    return { a: ids.indexOf(b.a), b: ids.indexOf(b.b), o: b.o, ...(c && { c }) };
  });
  return { atoms, bonds };
}

export function box(d) {
  const out = [Infinity, Infinity, -Infinity, -Infinity];
  d.atoms.forEach((a) => {
    const r = reach(a);
    const q = a.q ? 11 : 0;
    out[0] = Math.min(out[0], a.x - r.l);
    out[1] = Math.min(out[1], a.y - (a.t ? 9 : 0) - (q ? 5 : 0));
    out[2] = Math.max(out[2], a.x + r.r + q);
    out[3] = Math.max(out[3], a.y + (a.t ? 11 : 0));
    if (a.d) [0, 1].forEach((k) => { const v = (k ? a.y : a.x) + a.d[k]; out[k] = Math.min(out[k], v - 7); out[k + 2] = Math.max(out[k + 2], v + 7); });
  });
  return out.map(round);
}

/* ── Molecules ────────────────────────────────────────────────────────── */

const RANK = { I: 53, Br: 35, Cl: 17, S: 16, F: 9, O: 8, N: 7, C: 6, H: 1 };

/** A stereocentre in the standard view: two bonds in the page, one towards you, H away. */
function stereoDrawing(g, ocl) {
  const centre = g.atoms.findIndex((a, i) => a.el === 'C' && a.h === 1 && near(g, i).length === 3);
  const arms = near(g, centre).map((n) => ({ ...n, set: near(g, n.i).filter((x) => x.i !== centre).map((x) => RANK[g.atoms[x.i].el]).sort((a, b) => b - a) }));
  arms.sort((a, b) => RANK[g.atoms[b.i].el] - RANK[g.atoms[a.i].el] || (b.set[0] || 1) - (a.set[0] || 1));
  ocl.ensureHelperArrays(OCL.Molecule.cHelperCIP);
  const hand = [...Array(ocl.getAtoms()).keys()].map((i) => ocl.getAtomCIPParity(i)).find((v) => v === 1 || v === 2);
  if (!hand) throw new Error('no single R or S centre');
  const R = hand === 1;
  // clockwise from the arm facing you: that arm, then right, then left (H behind) is R
  const [front, b, c] = arms.map((n) => condensed(g, n.i, centre));
  const el = (n) => g.atoms[n.i].el;
  const at = (deg, d) => ({ x: round(d * Math.cos(rad(deg))), y: round(d * Math.sin(rad(deg))) });
  const side = R ? 1 : -1; // the other hand is the exact mirror image
  const wing = (deg) => (side > 0 ? deg : 180 - deg);
  const mk = (deg, d, t, e) => ({ ...at(wing(deg), d), el: e, t: Math.cos(rad(wing(deg))) < 0 ? t[1] : t[0], ...(Math.cos(rad(wing(deg))) < 0 && { rev: 1 }) });
  return {
    atoms: [
      { x: 0, y: 0, el: 'C' },
      mk(-58, 45, front, el(arms[0])),
      mk(-122, 43, ['H', 'H'], 'H'),
      mk(26, 46, b, el(arms[1])),
      mk(154, 46, c, el(arms[2])),
    ].map((a) => (a.t && tokens(a.t).length === 1 ? { ...a, rev: undefined } : a)),
    bonds: [{ a: 0, b: 1, o: 1, s: 'wedge' }, { a: 0, b: 2, o: 1, s: 'hash' }, { a: 0, b: 3, o: 1 }, { a: 0, b: 4, o: 1 }],
  };
}

/** A trans alkene, with both H atoms shown so the shape is plain. */
const transDrawing = () => ({
  atoms: [
    { x: 0, y: 0, el: 'C', t: 'C' }, { x: 42, y: 0, el: 'C', t: 'C' },
    { x: -24, y: 38, el: 'C', t: 'H3C', rev: 1 }, { x: -24, y: -38, el: 'H', t: 'H' },
    { x: 66, y: -38, el: 'C', t: 'CH3' }, { x: 66, y: 38, el: 'H', t: 'H' },
  ],
  bonds: [{ a: 0, b: 1, o: 2 }, { a: 0, b: 2, o: 1 }, { a: 0, b: 3, o: 1 }, { a: 1, b: 4, o: 1 }, { a: 1, b: 5, o: 1 }],
});

/** Four equal groups round one nitrogen, each as one label. */
const crossDrawing = ([t, back]) => ({
  atoms: [
    { x: 0, y: 0, el: 'N', t: 'N', q: 1, d: [14, -12] }, { x: 0, y: -44, el: 'C', t }, { x: 0, y: 44, el: 'C', t },
    { x: -48, y: 0, el: 'C', t: back, rev: 1 }, { x: 52, y: 0, el: 'C', t }, { x: 118, y: 0, el: 'Cl', t: 'Cl', q: -1 },
  ],
  bonds: [1, 2, 3, 4].map((b) => ({ a: 0, b, o: 1 })),
});

/** Room for every label, and rings that kept their shape: false when the flat layout has folded onto itself. */
function clear(d) {
  const rect = (a) => { const e = reach(a); return a.t ? [a.x - e.l, a.y - 8, a.x + e.r, a.y + 8] : [a.x - 6, a.y - 6, a.x + 6, a.y + 6]; };
  const apart = d.atoms.every((a, i) => d.atoms.slice(i + 1).every((b) => {
    const [p, q] = [rect(a), rect(b)];
    return p[2] <= q[0] || q[2] <= p[0] || p[3] <= q[1] || q[3] <= p[1];
  }));
  return apart && d.bonds.every((b) => !b.c || Math.abs(Math.hypot(d.atoms[b.a].x - d.atoms[b.b].x, d.atoms[b.a].y - d.atoms[b.b].y) - SIDE) < 4);
}

/** One C=C with an H on each carbon, drawn flat so that cis and trans are plain to see. */
function alkeneDrawing(smiles) {
  const g = parse(smiles);
  const mol = OCL.Molecule.fromSmiles(smiles);
  mol.inventCoordinates();
  const twin = g.bonds.filter((b) => b.o === 2 && [b.a, b.b].every((i) => g.atoms[i].el === 'C' && g.atoms[i].h === 1));
  if (twin.length !== 1 || rings(g).length) throw new Error('not a simple alkene');
  const [i, j] = [twin[0].a, twin[0].b];
  const [m, n] = [[i, j], [j, i]].map(([c, other]) => near(g, c).find((k) => k.i !== other).i);
  const at = (k) => [mol.getAtomX(k), mol.getAtomY(k)];
  const side = (k) => Math.sign((at(j)[0] - at(i)[0]) * (at(k)[1] - at(i)[1]) - (at(j)[1] - at(i)[1]) * (at(k)[0] - at(i)[0]));
  const low = side(m) === side(n) ? -38 : 38; // cis: both groups above
  const [L, R] = [condensed(g, m, i)[1], condensed(g, n, j)[0]];
  return {
    atoms: [
      { x: 0, y: 0, el: 'C', t: 'C' }, { x: 42, y: 0, el: 'C', t: 'C' },
      { x: -24, y: low, el: g.atoms[m].el, t: L, rev: 1 }, { x: -24, y: -low, el: 'H', t: 'H' },
      { x: 66, y: -38, el: g.atoms[n].el, t: R }, { x: 66, y: 38, el: 'H', t: 'H' },
    ],
    bonds: [{ a: 0, b: 1, o: 2 }, { a: 0, b: 2, o: 1 }, { a: 0, b: 3, o: 1 }, { a: 1, b: 4, o: 1 }, { a: 1, b: 5, o: 1 }],
  };
}

/** Fused rings, sugars, amino acids, azo dyes, cis and trans: OpenChemLib finds the places, the look stays ours. */
function generalDrawing(smiles) {
  const mol = OCL.Molecule.fromSmiles(smiles);
  mol.inventCoordinates();
  mol.ensureHelperArrays(OCL.Molecule.cHelperRings);
  const n = mol.getAtoms();
  const all = [...Array(n).keys()];
  const k = 47 / mol.getAverageBondLength();
  const at = all.map((i) => [round(mol.getAtomX(i) * k), round(mol.getAtomY(i) * k)]);
  const pairs = [...Array(mol.getBonds()).keys()].map((b) => ({ b, ends: [mol.getBondAtom(0, b), mol.getBondAtom(1, b)] }));
  const ringSet = mol.getRingSet();
  const loops = [...Array(ringSet.getSize()).keys()].map((i) => [...ringSet.getRingAtoms(i)]);
  // phthalimide stands the way the textbook draws it: benzene ring on the left, nitrogen on the right
  const five = loops.find((l) => l.length === 5);
  const six = loops.find((l) => l.length === 6 && five?.filter((i) => l.includes(i)).length === 2);
  if (six) {
    const mid = (l) => [0, 1].map((j) => l.reduce((t, i) => t + at[i][j], 0) / l.length);
    const [a, b] = [mid(six), mid(five)];
    const turn = -Math.atan2(b[1] - a[1], b[0] - a[0]);
    at.forEach(([x, y], i) => { at[i] = [round(x * Math.cos(turn) - y * Math.sin(turn)), round(x * Math.sin(turn) + y * Math.cos(turn))]; });
  }
  const atoms = all.map((i) => {
    const [x, y] = at[i];
    const el = mol.getAtomLabel(i);
    const q = mol.getAtomCharge(i);
    const h = mol.getAllHydrogens(i);
    const mates = pairs.filter((p) => p.ends.includes(i)).map((p) => at[p.ends.find((e) => e !== i)]);
    const pull = mates.reduce((t, m) => t + m[0] - x, 0);
    const rev = h > 0 && pull > 8;
    if (el === 'C' && mol.isRingAtom(i)) return { x, y, el, ...(q && { q, d: [0, -14] }) };
    const t = label({ el, h }, rev);
    return { x, y, el, t, ...(rev && { rev: 1 }), ...(q && { q }) };
  });
  // –CH₂–OH is written as one group
  const gone = new Set();
  atoms.forEach((a, i) => {
    const mates = pairs.filter((p) => p.ends.includes(i)).map((p) => p.ends.find((e) => e !== i));
    const tip = mates.find((m) => /^(?:OH|HO|NH2|H2N)$/.test(atoms[m].t || '') && pairs.filter((p) => p.ends.includes(m)).length === 1);
    if (a.el !== 'C' || mol.getAllHydrogens(i) !== 2 || mates.length !== 2 || tip === undefined) return;
    const left = at[mates.find((m) => m !== tip)][0] > a.x + 8;
    const end = { el: mol.getAtomLabel(tip), h: mol.getAllHydrogens(tip) };
    a.t = left ? `${label(end, true)}CH2` : `CH2${label(end)}`;
    if (left) a.rev = 1; else delete a.rev;
    gone.add(tip);
  });
  const bonds = pairs.filter(({ ends }) => !ends.some((e) => gone.has(e))).map(({ b, ends }) => {
    const loop = loops.filter((l) => ends.every((e) => l.includes(e))).sort((x, y) => x.length - y.length)[0];
    const c = loop && [0, 1].map((j) => round(loop.reduce((t, i) => t + at[i][j], 0) / loop.length));
    const type = mol.getBondType(b);
    const s = type === OCL.Molecule.cBondTypeUp ? 'wedge' : type === OCL.Molecule.cBondTypeDown ? 'hash' : null;
    return { a: ends[0], b: ends[1], o: mol.getBondOrder(b), ...(c && !s && { c }), ...(s && { s }) };
  });
  const kept = all.filter((i) => !gone.has(i));
  return { atoms: kept.map((i) => atoms[i]), bonds: bonds.map((b) => ({ ...b, a: kept.indexOf(b.a), b: kept.indexOf(b.b) })) };
}

function drawMolecule(m, ocl) {
  if (/\(2E\)-but-2-ene/.test(m.iupac_name)) return transDrawing();
  if (/^tetram?ethylammonium chloride$/i.test(m.iupac_name)) return crossDrawing(/ram/i.test(m.iupac_name) ? ['CH3', 'H3C'] : ['C2H5', 'H5C2']);
  const centres = (m.smiles.match(/@+/g) || []).length;
  try {
    if (!/[/\\]/.test(m.smiles) && centres < 2) {
      const d = flatDrawing(m, ocl);
      if (clear(d)) return d;
    }
    if (/[/\\]/.test(m.smiles) && !centres) return alkeneDrawing(m.smiles);
  } catch { /* too large for the flat layout */ }
  return generalDrawing(m.smiles);
}

/** Counter-ions of several atoms are written as one label. */
const ION = { BFFFF: 'BF4', OOOOS: 'HSO4' };

function flatDrawing(m, ocl) {
  const g = parse(m.smiles);
  if (rings(g).some((l) => l.some((i) => g.atoms[i].el !== 'C'))) throw new Error('an atom other than carbon in a ring needs its letter');
  if (m.stereochem_required || /@/.test(m.smiles)) return stereoDrawing(g, ocl);
  const P = {};
  parts(g).sort((a, b) => b.length - a.length).forEach((list, k) => {
    if (!k) return Object.assign(P, layoutPart(g, list));
    // a counter-ion stands beside the charge it balances, clear of every label on that line
    const mate = Object.keys(P).find((i) => g.atoms[i].q && P[i]);
    const ion = list.find((i) => g.atoms[i].q);
    const t = ION[list.map((i) => g.atoms[i].el).sort().join('')] || (g.atoms[ion].el === 'N' ? 'NH4' : g.atoms[ion].el);
    const edge = Math.max(...Object.entries(P).filter(([, p]) => p?.t && Math.abs(p.y - P[mate].y) < 34).map(([i, p]) => p.x + reach({ ...p, el: g.atoms[i].el }).r));
    P[ion] = { x: Math.max(P[mate].x + 40, edge + 22 + reach({ t, el: g.atoms[ion].el }).l), y: P[mate].y, t };
    return null;
  });
  return drawing(g, P);
}

/* ── Mechanisms: every atom keeps its number and, as far as it can, its place ── */

function mechanismFrames(steps) {
  let last = null; // map number → { x, y }
  return steps.map((step) => {
    const g = parse(step.reactant);
    const h = parse(step.product);
    const by = (graph, m) => graph.atoms.findIndex((a) => a.map === m);
    const attack = step.arrows.find((a) => a.from.lone_pair !== undefined && a.to.atom !== undefined);
    const leaving = step.arrows.filter((a) => a.from.bond && a.to.atom !== undefined).map((a) => a.to.atom).filter((m) => VALENCE[g.atoms[by(g, m)].el] === 1);
    const groups = parts(g).sort((a, b) => b.length - a.length);
    const pos = {};
    const P = layoutPart(g, groups[0], { down: leaving, beta: step.arrows.some((a) => a.to.atom !== undefined && g.atoms[by(g, a.to.atom)].el === 'H'), top: rings(g).length ? 1 : undefined, next: rings(g).length ? 2 : undefined });
    Object.entries(P).forEach(([i, p]) => (pos[g.atoms[i].map] = p));
    const main = Object.keys(pos).map(Number);
    if (last) {
      // stay where the last step left off
      const anchor = main.find((m) => pos[m] && last[m]);
      const dx = last[anchor].x - pos[anchor].x;
      const dy = last[anchor].y - pos[anchor].y;
      const same = (a, b) => [...(a || '')].sort().join() === [...(b || '')].sort().join();
      main.forEach((m) => {
        if (!pos[m]) return;
        if (last[m]) pos[m] = { ...pos[m], x: last[m].x, y: last[m].y, ...(same(last[m].t, pos[m].t) && { t: last[m].t, rev: last[m].rev }) };
        else pos[m] = { ...pos[m], x: pos[m].x + dx, y: pos[m].y + dy };
      });
    }
    const ringTop = rings(g).length > 0;
    let from = null;
    if (attack) {
      const [n, t] = [attack.from.lone_pair, attack.to.atom];
      const target = pos[t];
      const lost = step.arrows.find((a) => a.from.bond?.includes(t) && a.to.atom !== undefined && a.to.atom !== t);
      const isH = g.atoms[by(g, t)].el === 'H';
      let deg;
      if (isH) deg = 180;
      else if (ringTop) deg = -145;
      else if (lost) deg = (Math.atan2(pos[lost.to.atom].y - target.y, pos[lost.to.atom].x - target.x) * 180) / Math.PI + 180;
      else {
        const taken = main.filter((m) => m !== t && near(g, by(g, t)).some((x) => g.atoms[x.i].map === m)).map((m) => Math.round((Math.atan2(pos[m].y - target.y, pos[m].x - target.x) * 180) / Math.PI + 360) % 360);
        deg = [0, 180, 270, 90].find((d) => !taken.some((x) => Math.abs(((x - d + 540) % 360) - 180) < 40));
      }
      deg ??= 270;
      // CH₃–CH₂–Br is written in a line, but the attack comes from where CH₃ stands: that branch moves above the carbon
      const kin = (m) => near(g, by(g, m)).map((x) => g.atoms[x.i].map);
      const angle = (m) => (Math.atan2(pos[m].y - target.y, pos[m].x - target.x) * 180) / Math.PI;
      const blocks = !ringTop && !isH && kin(t).find((m) => pos[m] && !last?.[m] && Math.abs(((angle(m) - deg + 900) % 360) - 180) < 40);
      if (blocks) {
        const up = kin(t).some((m) => m !== blocks && pos[m] && Math.abs(((angle(m) + 90 + 900) % 360) - 180) < 40) ? 1 : -1;
        const branch = [blocks];
        for (const m of branch) kin(m).forEach((x) => { if (x !== t && pos[x] && !branch.includes(x)) branch.push(x); });
        const dx = target.x - pos[blocks].x;
        const dy = target.y + up * 39 - pos[blocks].y;
        branch.forEach((m) => (pos[m] = { ...pos[m], x: pos[m].x + dx, y: pos[m].y + dy }));
      }
      const left = Math.cos(rad(deg)) < -0.1;
      const a = g.atoms[by(g, n)];
      const me = { t: label(a, left), rev: left, el: a.el };
      const tr = reach({ ...g.atoms[by(g, t)], t: target.t });
      const d = (left ? tr.l + reach(me).r : tr.r + reach(me).l) + (ringTop ? 52 : 62);
      pos[n] = { x: target.x + d * Math.cos(rad(deg)), y: target.y + (ringTop ? 40 : d) * Math.sin(rad(deg)), t: me.t, rev: left };
      from = { n, t, left, isH };
    }
    const before = frame(g, pos);

    // after the electrons move
    const next = {};
    Object.entries(pos).forEach(([m, p]) => (next[m] = p && { ...p }));
    if (from) {
      const T = next[from.t];
      const me = next[from.n];
      if (ringTop) {
        const c = [...near(h, by(h, from.t))].map((x) => h.atoms[x.i].map);
        const other = c.find((m) => m !== from.n && VALENCE[h.atoms[by(h, m)].el] === 1);
        const spot = (deg) => ({ x: T.x + 40 * Math.cos(rad(deg)), y: T.y + 40 * Math.sin(rad(deg)) });
        Object.assign(me, spot(-128));
        if (other) Object.assign(next[other], spot(-52));
      } else {
        const a = h.atoms[by(h, from.n)];
        const tr = reach({ ...h.atoms[by(h, from.t)], t: T.t });
        const d = 8 + BOND + (from.left ? tr.l + reach({ ...a, ...me }).r : tr.r + reach({ ...a, ...me }).l);
        if (from.isH) T.y -= 20; // the new water molecule lifts away
        me.x = T.x + (from.left ? -d : d);
        me.y = T.y;
      }
    }
    leaving.forEach((m) => {
      const old = near(g, by(g, m))[0];
      const c = pos[g.atoms[old.i].map];
      const len = Math.hypot(pos[m].x - c.x, pos[m].y - c.y);
      const k = (len + 34) / len;
      next[m].x = c.x + (pos[m].x - c.x) * k;
      next[m].y = c.y + (pos[m].y - c.y) * k;
      if (ringTop) {
        // the group left behind stands up straight again
        const stay = near(h, by(h, g.atoms[old.i].map)).map((x) => h.atoms[x.i].map).find((x) => h.atoms[by(h, x)].el !== 'C');
        if (stay && stay !== m) Object.assign(next[stay], { x: c.x, y: c.y - 39, t: label(h.atoms[by(h, stay)]), rev: false });
        next[m].x += 16;
      }
    });
    last = Object.fromEntries(Object.entries(next).filter(([, p]) => p));
    const after = frame(h, next);
    return { arrows: step.arrows.map((a) => curve(a, before)), before, after };
  });

  function frame(g, pos) {
    const P = {};
    g.atoms.forEach((a, i) => { if (pos[a.map]) P[i] = pos[a.map]; });
    return drawing(g, P);
  }
}

/** The frames for one mechanism: the hand-tuned layout when it works, else the open one. */
function framesFor(steps) {
  moved = new Set(steps.flatMap((s) => s.arrows.flatMap(({ from, to }) => [from.bond, to.bond].flat().filter(Boolean))));
  try {
    // the tuned layout knows attackers of one atom only: OH⁻, NH₃, but not CN⁻ or C₂H₅OH
    steps.forEach((s) => {
      const g = parse(s.reactant);
      const of = (m) => parts(g).find((l) => l.some((i) => g.atoms[i].map === m));
      s.arrows.forEach(({ from, to }) => {
        const [a, b] = [from.lone_pair ?? from.bond[0], to.atom ?? to.bond.find((m) => !from.bond?.includes(m)) ?? to.bond[0]].map(of);
        if (a.join() !== b.join() && (from.bond || a.length > 1)) throw new Error('open layout');
      });
    });
    const f = mechanismFrames(steps);
    if (f.every((x) => clear(x.before) && clear(x.after))) return f;
  } catch { /* a shape the tuned layout was not made for */ }
  const f = openFrames(steps);
  const i = f.findIndex((x) => !clear(x.before) || !clear(x.after));
  if (i >= 0) throw new Error(`step ${i + 1} is too crowded to draw`);
  return f;
}

/** Any other mechanism: every molecule is laid out on its own, and the one that attacks stands beside its target. */
function openFrames(steps) {
  const lay = (g, list) => (list.length === 1 ? { [list[0]]: { x: 0, y: 0, t: label(g.atoms[list[0]]), el: g.atoms[list[0]].el } } : layoutPart(g, list));
  const boxOf = (a, p) => { const e = reach({ ...a, t: p.t }); return p.t ? [p.x - e.l - 5, p.y - 11, p.x + e.r + (a.q ? 14 : 0) + 5, p.y + 11] : [p.x - 8, p.y - 8, p.x + 8, p.y + 8]; };
  const hits = (g, P, Q) => Object.entries(P).some(([i, p]) => p && Object.entries(Q).some(([j, q]) => {
    if (!q) return false;
    const [a, b] = [boxOf(g.atoms[i], p), boxOf(g.atoms[j], q)];
    return a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
  }));
  const shift = (P, dx, dy) => Object.fromEntries(Object.entries(P).map(([i, p]) => [i, p && { ...p, x: p.x + dx, y: p.y + dy }]));
  /** Puts Q down, moving it on by (dx, dy) until nothing touches. */
  const settle = (g, P, Q, dx, dy) => {
    for (let k = 0; k < 40 && hits(g, P, Q); k += 1) Q = shift(Q, dx, dy);
    return { ...P, ...Q };
  };
  const right = (P) => Math.max(...Object.values(P).filter(Boolean).map((p) => p.x));
  const left = (P) => Math.min(...Object.values(P).filter(Boolean).map((p) => p.x));

  return steps.map((step) => {
    const g = parse(step.reactant);
    const h = parse(step.product);
    const by = (graph, m) => graph.atoms.findIndex((a) => a.map === m);
    const groups = parts(g);
    const partOf = (m) => groups.findIndex((l) => l.includes(by(g, m)));
    // a double bond that takes a new atom is drawn as an arrow to that atom
    const arrows = step.arrows.map((a) => {
      const taker = a.from.bond && a.to.bond?.find((m) => !a.from.bond.includes(m));
      return taker !== undefined && partOf(taker) !== partOf(a.from.bond[0]) ? { from: a.from, to: { atom: taker } } : a;
    });
    const push = arrows.find((a) => a.to.atom !== undefined && partOf(a.from.lone_pair ?? a.from.bond[0]) !== partOf(a.to.atom));
    const home = push ? partOf(push.from.lone_pair !== undefined ? push.to.atom : push.from.bond[0]) : groups.reduce((b, l, k) => (l.length > groups[b].length ? k : b), 0);
    let P = lay(g, groups[home]);
    const rest = groups.map((_, k) => k).filter((k) => k !== home);
    if (push) {
      const k = partOf(push.from.lone_pair ?? push.to.atom);
      rest.splice(rest.indexOf(k), 1);
      const Q = lay(g, groups[k]);
      if (push.from.lone_pair !== undefined) {
        const [n, t] = [by(g, push.from.lone_pair), by(g, push.to.atom)];
        const T = P[t];
        // its free side faces the target
        const mates = near(g, n).filter((x) => Q[x.i]).map((x) => Q[x.i].x - Q[n].x);
        const from = mates.some((x) => x > 8) && !mates.some((x) => x < -8) ? 1 : -1;
        const around = near(g, t).filter((x) => P[x.i]).map((x) => P[x.i]);
        if (g.atoms[t].el === 'H') P = settle(g, P, shift(Q, T.x + from * 66 - Q[n].x, T.y - Q[n].y), from * 8, 0);
        else {
          const down = around.some((p) => p.y > T.y + 12) && !around.some((p) => p.y < T.y - 12) ? -1 : 1;
          P = settle(g, P, shift(Q, T.x + from * 52 - Q[n].x, T.y + down * 58 - Q[n].y), 0, down * 8);
        }
      } else P = settle(g, P, shift(Q, right(P) + 66 - left(Q), 0), 8, 0);
    }
    rest.forEach((k) => { const Q = lay(g, groups[k]); P = settle(g, P, shift(Q, right(P) + 40 - left(Q), 0), 8, 0); });

    // afterwards each new molecule stands where most of its atoms were
    let N = {};
    parts(h).sort((a, b) => b.length - a.length).forEach((list) => {
      const Q = lay(h, list);
      const pairs = list.filter((i) => Q[i] && P[by(g, h.atoms[i].map)] && h.atoms[i].el !== 'H').map((i) => [Q[i], P[by(g, h.atoms[i].map)]]);
      const use = pairs.length ? pairs : list.filter((i) => Q[i] && P[by(g, h.atoms[i].map)]).map((i) => [Q[i], P[by(g, h.atoms[i].map)]]);
      const mean = (k) => use.reduce((t, [q, p]) => t + p[k] - q[k], 0) / (use.length || 1);
      const Q2 = shift(Q, mean('x'), mean('y'));
      N = settle(h, N, Q2, Object.keys(N).length && right(Q2) < (left(N) + right(N)) / 2 ? -8 : 8, 0);
    });
    // every step sits in the middle of the stage
    const [x0, y0, x1, y1] = [drawing(g, P), drawing(h, N)].map(box).reduce((a, b) => a.map((v, k) => Math[k < 2 ? 'min' : 'max'](v, b[k])));
    const mid = (Q) => shift(Q, -(x0 + x1) / 2, -(y0 + y1) / 2);
    const before = drawing(g, mid(P));
    return { arrows: arrows.map((a) => curve(a, before, true)), before, after: drawing(h, mid(N)) };
  });
}

/** One curly arrow over a drawing: from a lone pair or a bond, to an atom or a new bond. */
function curve(arrow, d, open = false) {
  const atom = (m) => d.atoms.find((a) => a.m === m);
  const V = (x, y) => ({ x, y });
  const mid = (a, b) => {
    // the middle of the visible bond, not of the two letters
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const L = Math.hypot(dx, dy);
    const flat = Math.abs(dx / L) > 0.9;
    const side = (p, k) => (!p.t ? 0 : flat ? (k * dx > 0 ? reach(p).r : reach(p).l) + 4 : 11);
    const t = (side(a, 1) + (L - side(b, -1))) / 2 / L;
    return V(a.x + dx * t, a.y + dy * t);
  };
  const bondOf = ([a, b]) => d.bonds.find((x) => [d.atoms[x.a].m, d.atoms[x.b].m].sort().join() === [a, b].sort().join());
  const ringBond = (pair) => bondOf(pair)?.c;
  const outward = (p, c, k) => { const L = Math.hypot(p.x - c[0], p.y - c[1]) || 1; return V(p.x + ((p.x - c[0]) / L) * k, p.y + ((p.y - c[1]) / L) * k); };
  const c0 = V(d.atoms.reduce((t, a) => t + a.x, 0) / d.atoms.length, d.atoms.reduce((t, a) => t + a.y, 0) / d.atoms.length);
  const { from, to } = arrow;
  const f = from.lone_pair !== undefined ? atom(from.lone_pair) : null;
  const t = to.atom !== undefined ? atom(to.atom) : null;
  const ends = to.bond && to.bond.map(atom);
  let S;
  let E;
  let C;
  let dots = null;
  // a lone pair that moves into the level bond beside it starts on the far side and passes underneath
  const under = f?.t && ends?.includes(f) && Math.abs(ends[0].y - ends[1].y) < 4 && !ringBond(to.bond);
  // where the arrow lands
  if (ends) {
    const c = ringBond(to.bond);
    E = mid(...ends);
    if (c) E = outward(E, c, 6);
    else if (!f || f.t) E = Math.abs(ends[0].x - ends[1].x) < 2 ? V(E.x + 6, E.y) : V(E.x, E.y - 6);
  }
  // where it starts
  if (f && !f.t) S = V(f.x + f.d[0] * 1.5, f.y + f.d[1] * 1.5);
  else if (f) {
    const aim = t || E;
    const right = aim.x >= f.x - 1 !== !!under;
    const r = reach(f);
    const x = right ? f.x + r.r + (f.q && right ? 13 : 6) : f.x - r.l - 6;
    S = V(x + (right ? 5 : -5), f.y + (f.q ? 2 : 0));
    dots = [round(x), round(S.y)];
  } else {
    S = mid(...from.bond.map(atom));
    const c = ringBond(from.bond);
    if (c) S = outward(S, c, 5);
  }
  if (t) {
    if (!t.t) {
      const c = d.bonds.find((b) => b.c && (d.atoms[b.a] === t || d.atoms[b.b] === t)).c;
      if (f) E = V(t.x - 9, t.y - 5);
      else {
        const busy = d.bonds.some((b) => !b.c && (d.atoms[b.a] === t || d.atoms[b.b] === t));
        const deg = Math.atan2(t.y - c[1], t.x - c[0]) + (busy ? -rad(52) : 0);
        E = V(t.x + Math.cos(deg) * 9, t.y + Math.sin(deg) * 9);
      }
    } else if (f) {
      const left = f.x < t.x;
      if (open && Math.abs(f.y - t.y) > 20) E = V(t.x + (left ? -4 : 4), t.y + (f.y > t.y ? 15 : -15));
      else E = V(t.x + (left ? -reach(t).l - 7 : reach(t).r + 7 + (t.q ? 6 : 0)), t.y);
    } else if (open && !from.bond.includes(to.atom)) {
      // a double bond reaches for an atom of another molecule
      S = V(S.x, S.y - 7);
      E = V(t.x + (S.x < t.x ? -reach(t).l - 7 : reach(t).r + 7), t.y);
    } else {
      // the bond's own pair hops onto the atom that leaves
      if (Math.abs(S.y - t.y) < 4) {
        S = V(S.x, S.y - 4);
        E = V(t.x - 2, t.y - 12);
        C = V((S.x + E.x) / 2 - 3, t.y - 38);
      } else {
        S = V(S.x + 4, S.y);
        E = V(t.x + reach(t).r + 5, t.y - 1);
        C = V(E.x + (open && t.q ? 36 : 14), S.y - (S.y > t.y ? 0 : 4)); // wide enough to pass a charge
      }
    }
  }
  if (under) {
    E = V(E.x, f.y + 6);
    C = V((S.x + E.x) / 2, f.y + 40);
  }
  const dist = Math.hypot(E.x - S.x, E.y - S.y);
  if (C) {
    // already drawn above
  } else if (from.bond && to.bond && Math.abs(S.y - E.y) < 8) {
    S = V(S.x, E.y);
    C = V((S.x + E.x) / 2, E.y - 40);
  } else if (from.bond && to.bond) {
    const p = atom(from.bond.find((m) => to.bond.includes(m)));
    const c = ringBond(from.bond) && ringBond(to.bond);
    C = c ? outward(p, c, 26) : V(S.x + E.x - p.x, S.y + E.y - p.y);
    if (ringBond(from.bond) && !c) C = V(C.x + 10, C.y - 4);
  } else {
    const m = V((S.x + E.x) / 2, (S.y + E.y) / 2);
    const n = V(-(E.y - S.y) / (dist || 1), (E.x - S.x) / (dist || 1));
    const k = Math.max(16, dist * 0.42);
    const pick = [1, -1].map((z) => V(m.x + n.x * k * z, m.y + n.y * k * z));
    const free = (q) => Math.min(...d.atoms.filter((a) => a !== f && a !== t).map((a) => Math.hypot(a.x - q.x, a.y - q.y)), 60) + Math.hypot(q.x - c0.x, q.y - c0.y) * 0.4;
    C = free(pick[0]) > free(pick[1]) ? pick[0] : pick[1];
    if (Math.abs(n.y) > 0.9) C = pick.reduce((a, b) => (a.y < b.y ? a : b)); // level arrows arch upwards
  }
  return { d: `M${round(S.x)} ${round(S.y)} Q${round(C.x)} ${round(C.y)} ${round(E.x)} ${round(E.y)}`, ...(dots && { dots }) };
}

/* ── Run ──────────────────────────────────────────────────────────────── */

async function opsin(name) {
  const r = await fetch(`https://opsin.ch.cam.ac.uk/opsin/${encodeURIComponent(name)}.json`);
  return (await r.json()).smiles;
}

const askNames = process.argv.includes('--names');
let bad = 0;
const fail = (where, what) => { bad += 1; console.error(`  ✗ ${where}: ${what}`); };
const idOf = (smiles) => OCL.Molecule.fromSmiles(smiles).getIDCode();

for (const chapter of CHAPTERS) {
  const batches = read(path.join(dirOf(chapter), 'lesson.json'));
  const mols = batches.flatMap((b) => [...(b.molecules || []), ...(b.new_molecules || [])]);
  const out = { molecules: {}, mechanisms: {} };
  const before = bad;
  console.log(`${chapter}: ${mols.length} molecules`);
  const seen = new Map();
  for (const m of mols) {
    const short = m.id.replace(/^.*-(?=[A-Z]+\d+$)/, '');
    try {
      const ocl = OCL.Molecule.fromSmiles(m.smiles);
      const g = parse(m.smiles);
      const f = ocl.getMolecularFormula().formula;
      const norm = (s) => Object.entries([...s.matchAll(/([A-Z][a-z]?)(\d*)/g)].reduce((t, [, e, n]) => ({ ...t, [e]: (t[e] || 0) + Number(n || 1) }), {})).sort().join();
      if (norm(f) !== norm(m.formula)) fail(short, `formula ${m.formula}, but the SMILES is ${f}`);
      if (norm(hill(g)) !== norm(f)) fail(short, `our reader and OpenChemLib disagree: ${hill(g)} / ${f}`);
      const code = idOf(m.smiles);
      if (seen.has(code)) console.log(`  note ${short}: same structure as ${seen.get(code)}`);
      seen.set(code, short);
      if (askNames) {
        const s = await opsin(m.iupac_name);
        if (!s) fail(short, `OPSIN cannot read the name ${m.iupac_name}`);
        else if (idOf(s) !== code) fail(short, `the name ${m.iupac_name} is ${s}, the file says ${m.smiles}`);
      }
      const hands = (t) => [...t.matchAll(/(?:^|[(,-])\d*([RS])(?=[,)])/g)].map((x) => x[1]);
      const [said] = hands(m.iupac_name);
      ocl.ensureHelperArrays(OCL.Molecule.cHelperCIP);
      const centres = [...Array(ocl.getAtoms()).keys()].map((i) => ocl.getAtomCIPParity(i)).filter((v) => v === 1 || v === 2);
      if (said && hands(m.iupac_name).length === 1 && centres.length === 1 && 'RS'[centres[0] - 1] !== said) fail(short, `the name says ${said}, the SMILES is ${'RS'[centres[0] - 1]}`);
      const d = drawMolecule(m, ocl);
      out.molecules[short] = { ...d, box: box(d) };
    } catch (e) {
      fail(short, e.message);
    }
  }
  const known = new Set(mols.map((m) => m.id));
  const ids = new Set();
  const refs = [];
  (function walk(v, k, where) {
    if (Array.isArray(v)) v.forEach((x) => walk(x, k, where));
    else if (v && typeof v === 'object') { if (v.id) ids.add(v.id); Object.entries(v).forEach(([kk, x]) => walk(x, kk, v.id || where)); }
    else if (typeof v === 'string' && /-MOL\d+$/.test(v) && k !== 'id' && !known.has(v)) refs.push([where, v]);
  })(batches, '', '');
  refs.forEach(([w, v]) => fail(w, `points to ${v}, which does not exist`));

  // Hand-written extras a chapter may have beside its lesson
  const extras = path.join(dirOf(chapter), 'resonance.json');
  const extra = fs.existsSync(extras) ? read(extras) : { molecules: {} };
  for (const [key, m] of Object.entries(extra.molecules)) {
    const d = drawMolecule(m);
    out.molecules[key] = { ...d, box: box(d), name: m.iupac_name };
  }
  const mechs = [
    ...batches.flatMap((b) => Object.values(b).flatMap((l) => (Array.isArray(l?.mechanisms) ? l.mechanisms : []))).map((m) => [m.id.replace(/^.*-(?=[A-Z]+\d+$)/, ''), m]),
    ...Object.entries(extra).filter(([, v]) => v.steps),
  ];
  for (const [id, m] of mechs) {
    m.steps.forEach((s, i) => {
      pushArrows(s).forEach((w) => fail(`${id} step ${i + 1}`, w));
      if (i && idOf(s.reactant) !== idOf(m.steps[i - 1].product) && !idOf(m.steps[i - 1].product).includes(idOf(s.reactant))) console.log(`  note ${id} step ${i + 1}: starts from more or less than step ${i} ended with`);
    });
    let frames;
    try { frames = framesFor(m.steps); } catch (e) { fail(id, e.message); continue; }
    const swing = (f) => f.arrows.flatMap((a) => { const [x0, y0, x1, y1, x2, y2] = a.d.match(/-?[\d.]+/g).map(Number); const top = (p, q, r2) => p / 4 + q / 2 + r2 / 4; return [[top(x0, x1, x2) - 4, top(y0, y1, y2) - 4, top(x0, x1, x2) + 4, top(y0, y1, y2) + 4]]; });
    const all = frames.flatMap((f) => [box(f.before), box(f.after), ...swing(f)]);
    out.mechanisms[id] = { ...(extra[id] && { title: m.title, say: m.steps.map((x) => x.say) }), frames, box: [0, 1, 2, 3].map((k) => Math[k < 2 ? 'min' : 'max'](...all.map((b) => b[k]))) };
  }
  console.log(`  ${mechs.length} mechanisms, ${mechs.reduce((t, [, m]) => t + m.steps.length, 0)} steps`);

  // Molecules the practice questions show, kept by their SMILES
  const sheet = path.join(dirOf(chapter), 'papers.json');
  const asked = [];
  (function walk(v) {
    if (!v || typeof v !== 'object') return;
    if (v.kind === 'structure') asked.push(...[v.smiles, v.from_smiles].flat().filter(Boolean));
    Object.values(v).forEach(walk);
  })(fs.existsSync(sheet) ? read(sheet) : null);
  for (const smiles of new Set(asked)) {
    try {
      const d = drawMolecule({ id: smiles, smiles, iupac_name: '' }, OCL.Molecule.fromSmiles(smiles));
      (out.papers ??= {})[smiles] = { ...d, box: box(d) };
    } catch (e) { fail(`papers.json ${smiles}`, e.message); }
  }
  if (bad > before) continue;
  fs.writeFileSync(path.join(dirOf(chapter), 'structures.json'), `${JSON.stringify(out)}\n`);
  console.log(`  wrote ${chapter}/structures.json`);
}
/* ── Every compound a chapter names in its text: compounds.json first, then the names the chapters give their own molecules ── */
const NOT_A_NAME = /^(?:aldol|diphenyl|none)$|–/i;
const cards = new Map(); // structure → { smiles, names }
const nameKey = {};
const addCompound = (smiles, names) => {
  const code = idOf(smiles);
  if (!cards.has(code)) cards.set(code, { smiles, names: [], key: `c${cards.size + 1}` });
  const card = cards.get(code);
  for (const raw of names) {
    if (!raw || NOT_A_NAME.test(raw)) continue;
    const name = raw.replace(/^n(?=-(?:methyl|ethyl|phenyl|\()|,n-)/, 'N').replace(/^N,n-/, 'N,N-').replace(/-n-(?=methyl)/, '-N-');
    if (!card.names.some((n) => n.toLowerCase() === name.toLowerCase())) card.names.push(name);
    const low = name.toLowerCase();
    const also = [low, low.replace(/sulph/g, 'sulf'), low.replace(/sulf/g, 'sulph')];
    also.push(...also.flatMap((n) => [n.replace(/^o-/, 'ortho-'), n.replace(/^m-/, 'meta-'), n.replace(/^p-/, 'para-')]));
    also.forEach((n) => { nameKey[n] ??= card.key; });
  }
};
for (const m of read(path.join(CONTENT, 'compounds.json'))) addCompound(m.smiles, m.names);
for (const chapter of CHAPTERS) {
  for (const m of read(path.join(dirOf(chapter), 'lesson.json')).flatMap((b) => [...(b.molecules || []), ...(b.new_molecules || [])])) addCompound(m.smiles, [m.iupac_name, m.common_name]);
  const extras = path.join(dirOf(chapter), 'resonance.json');
  if (fs.existsSync(extras)) for (const m of Object.values(read(extras).molecules)) addCompound(m.smiles, [m.iupac_name]);
}
const drawn = {};
for (const { key, smiles, names } of cards.values()) {
  if (!names.length) continue;
  try {
    const d = drawMolecule({ id: key, smiles, iupac_name: names[0] }, OCL.Molecule.fromSmiles(smiles));
    drawn[key] = { ...d, box: box(d), names };
  } catch (e) { fail(`compounds.json ${names[0]}`, e.message); }
}
if (!bad) {
  fs.writeFileSync(path.join(CONTENT, 'compoundDrawings.json'), `${JSON.stringify(drawn)}\n`);
  fs.writeFileSync(path.join(CONTENT, 'compoundNames.json'), `${JSON.stringify(nameKey)}\n`);
  console.log(`compounds: ${Object.keys(drawn).length} drawn, ${Object.keys(nameKey).length} names`);
}
if (bad) {
  console.error(`${bad} problem${bad > 1 ? 's' : ''}. Nothing written for the chapters they are in.`);
  process.exit(1);
}
