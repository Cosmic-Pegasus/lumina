import React from 'react';
import { T } from '../ChemBits';
import { useChapter } from './chapterContext';
import { edge, reach, tokenWidth, tokens } from './label';

/** Drawings written by scripts/organic-engine.mjs, one file per chapter. */
const FILES = import.meta.glob('../../../content/chemistry/*/structures.json', { eager: true, import: 'default' });
export const drawingsOf = (chapterId) => FILES[`../../../content/chemistry/${chapterId}/structures.json`] || { molecules: {}, mechanisms: {} };

export { OrganicChapter, useChapter } from './chapterContext';

const HALOGEN = /^(?:F|Cl|Br|I)$/;
const atomClass = (a) => (HALOGEN.test(a.el) ? 'is-x' : a.el === 'O' ? 'is-o' : a.el === 'N' ? 'is-n' : '');
const n1 = (v) => Math.round(v * 10) / 10;

/** One atom label, a letter at a time so every font lands in the same place. */
export function AtomLabel({ a, opacity }) {
  const { rs, end } = place(a);
  return (
    <g className={`om-atom ${atomClass(a)}`} opacity={opacity}>
      {rs.map((r, i) => (
        <text key={i} x={n1(r.x)} y={n1(a.y + (r.small ? 10 : 6))} className={r.small ? 'is-small' : ''}>{r.t}</text>
      ))}
      {a.q ? <Charge x={a.t ? end + 4 : a.x + a.d[0]} y={a.t ? a.y - 11.5 : a.y + a.d[1]} q={a.q} /> : null}
    </g>
  );
}

function place(a) {
  if (!a.t) return { rs: [], end: a.x };
  let x = a.x - reach(a).l;
  const rs = tokens(a.t).map((t) => {
    const w = tokenWidth(t);
    const r = { t, x: x + w / 2, small: /\d/.test(t) };
    x += w;
    return r;
  });
  return { rs, end: x };
}

/** A plus or a minus in a small ring, the way it is drawn by hand. */
export const Charge = ({ x, y, q, fine }) => (
  <g className={`om-charge ${q > 0 ? 'is-plus' : 'is-minus'}`} transform={fine ? `translate(${x.toFixed(2)} ${y.toFixed(2)})` : `translate(${n1(x)} ${n1(y)})`}>
    <circle r="5.4" />
    <path d={q > 0 ? 'M-2.8 0 H2.8 M0 -2.8 V2.8' : 'M-2.8 0 H2.8'} />
  </g>
);

/** One bond: single, double, triple, wedge or hashed. */
export function BondLine({ a, b, o, c, s, opacity, className = '' }) {
  const p = edge(a, b);
  const q = edge(b, a);
  const len = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
  const nx = -(q[1] - p[1]) / len;
  const ny = (q[0] - p[0]) / len;
  const at = (k, t = 0) =>
    `M${n1(p[0] + nx * k + (q[0] - p[0]) * t)} ${n1(p[1] + ny * k + (q[1] - p[1]) * t)}L${n1(q[0] + nx * k - (q[0] - p[0]) * t)} ${n1(q[1] + ny * k - (q[1] - p[1]) * t)}`;
  if (s === 'wedge') return <path className={`om-wedge ${className}`} opacity={opacity} d={`M${n1(p[0])} ${n1(p[1])}L${n1(q[0] + nx * 5)} ${n1(q[1] + ny * 5)}L${n1(q[0] - nx * 5)} ${n1(q[1] - ny * 5)}Z`} />;
  let d;
  if (s === 'hash') {
    d = [1, 2, 3, 4, 5, 6].map((i) => {
      const x = p[0] + ((q[0] - p[0]) * i) / 6;
      const y = p[1] + ((q[1] - p[1]) * i) / 6;
      return `M${n1(x + nx * i * 0.8)} ${n1(y + ny * i * 0.8)}L${n1(x - nx * i * 0.8)} ${n1(y - ny * i * 0.8)}`;
    }).join('');
  } else if (c) {
    const side = (c[0] - p[0]) * nx + (c[1] - p[1]) * ny > 0 ? 5.5 : -5.5;
    d = at(0) + (o === 2 ? at(side, 0.13) : '');
  } else d = o === 2 ? at(3) + at(-3) : o === 3 ? at(0) + at(4.6) + at(-4.6) : at(0);
  return <path className={`om-bond ${className}`} opacity={opacity} d={d} />;
}

/** A drawing at its natural size, shrinking only when the column is narrower. Another molecule melts over it (flow.js). */
export function Drawing({ d, box = d.box, scale = 1.12, label, children, className = '' }) {
  const pad = 7;
  const w = box[2] - box[0] + pad * 2;
  const h = box[3] - box[1] + pad * 2;
  return (
    <svg className={`om-svg ${className}`} viewBox={`${n1(box[0] - pad)} ${n1(box[1] - pad)} ${n1(w)} ${n1(h)}`} style={{ width: n1(w * scale) }} role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true}>
      {d && (
        <g key={d.atoms.map((a) => (a.t || '') + Math.round(a.x)).join()}>
          {d.bonds.map((b, i) => <BondLine key={i} {...b} a={d.atoms[b.a]} b={d.atoms[b.b]} />)}
          {d.atoms.map((a, i) => (a.t || a.q ? <AtomLabel key={i} a={a} /> : null))}
        </g>
      )}
      {children}
    </svg>
  );
}

export const nameOf = (data, id) => data.mols[id]?.name || drawingsOf(data.chapterId).molecules[id]?.name || '';

/**
 * An open chain set close, "CH₃CH₂CH₂–Br", for columns too narrow for every bond.
 * Groups standing above or below the chain move with their carbon. Null when nothing would change.
 */
function setClose(d) {
  if (d.atoms.length < 3 || d.atoms.some((a) => !a.t) || d.bonds.some((b) => b.c || b.s)) return null;
  const rows = {};
  d.atoms.forEach((a, i) => (rows[a.y] ??= []).push(i));
  const row = Object.values(rows).sort((a, b) => b.length - a.length)[0].sort((i, j) => d.atoms[i].x - d.atoms[j].x);
  const parents = d.atoms.map((a, i) => (row.includes(i) ? i : row.find((k) => d.atoms[k].x === a.x && d.bonds.some((b) => (b.a === k && b.b === i) || (b.a === i && b.b === k)))));
  if (parents.includes(undefined)) return null;
  const atoms = d.atoms.map((a) => ({ ...a }));
  const merged = new Set();
  let end = null;
  row.forEach((i, k) => {
    const a = atoms[i];
    if (k) {
      const h = row[k - 1];
      const bond = d.bonds.find((b) => (b.a === h && b.b === i) || (b.a === i && b.b === h));
      const joined = bond?.o === 1 && a.el === 'C' && atoms[h].el === 'C';
      if (joined) merged.add(bond);
      a.x = end + (joined ? 0.5 : 22) + reach(a).l;
    }
    end = a.x + reach(a).r + (a.q ? 12 : 0);
  });
  if (!merged.size) return null;
  atoms.forEach((a, i) => { a.x = atoms[parents[i]].x; });
  const left = Math.min(...atoms.map((a) => a.x - reach(a).l));
  const right = Math.max(end, ...atoms.map((a) => a.x + reach(a).r));
  return { atoms, bonds: d.bonds.filter((b) => !merged.has(b)), box: [left, d.box[1], right, d.box[3]] };
}

const widthOf = (d) => (d ? d.box[2] - d.box[0] + 14 : 0);

/** A molecule by its id. `caption`: "both", "name", "none". `folds`: may be set close on a phone. */
export function Mol({ id, caption = 'name', scale, times, folds, tight }) {
  const data = useChapter();
  const d = drawingsOf(data.chapterId).molecules[id];
  if (!d) return null;
  const m = data.mols[id];
  const name = nameOf(data, id);
  const close = (folds || tight) && setClose(d);
  return (
    <figure className="om-mol">
      <div className={`om-draw ${close && !tight ? 'has-close' : ''}`}>
        {times && <span className="om-times">{times}</span>}
        <Drawing d={(tight && close) || d} scale={scale} label={name} />
        {close && !tight && <Drawing d={close} scale={scale} label={name} className="is-close" />}
      </div>
      {caption !== 'none' && (
        <figcaption>
          <T>{name.replace(/(benzene|phenyl|cyclohexane|carbox)(?=(?:diazonium|carb|diazenyl|sulf|ylate|ylic))/g, '$1\u00ad')}</T>
          {caption === 'both' && m?.common && m.common.toLowerCase() !== name.toLowerCase() && <span>{m.common}</span>}
        </figcaption>
      )}
    </figure>
  );
}

/** A quiet row of the structures a question talks about. */
export function MolRow({ ids = [], label, caption = 'both', limit = 4 }) {
  const list = [...new Set(ids)].slice(0, limit);
  if (!list.length) return null;
  return (
    <div className="om-rowwrap">
      {label && <span className="ch-label">{label}</span>}
      <div className="om-row">{list.map((id) => <Mol key={id} id={id} caption={caption} />)}</div>
    </div>
  );
}

/** Starting materials → products, always left to right, with the reagent over the arrow and the condition under it. */
export function Reaction({ from, to, times, reagents, conditions, children }) {
  const data = useChapter();
  const { molecules } = drawingsOf(data.chapterId);
  // both sides share one scale, so each gets room for its widest molecule, or the longest word of its name
  const word = (id) => Math.max(0, ...nameOf(data, id).split(/[\s-]/).map((w) => w.length)) * 7;
  const room = (ids, close) => Math.round(Math.max(84, ...ids.map((id) => Math.max(close ? word(id) : 0, widthOf((close && molecules[id] && setClose(molecules[id])) || molecules[id]))))) + (times && ids === from ? 18 : 0);
  const [L, R, l, r] = [room(from), room(to), room(from, true), room(to, true)];
  const least = Math.round((l + r) * 0.58 + 84);
  const cols = {
    '--wide': `minmax(0, ${Math.max(L, 150)}fr) minmax(120px, 150fr) minmax(0, ${Math.max(R, 150)}fr)`,
    '--close': `minmax(0, ${l}fr) var(--mid, 72px) minmax(0, ${r}fr)`,
    '--least': `${least}px`,
  };
  const side = (ids, n) => (
    <div className="om-side">
      {ids.map((id, i) => (
        <React.Fragment key={id}>
          {i > 0 && <span className="om-plus" aria-hidden="true">+</span>}
          <Mol id={id} times={n} folds />
        </React.Fragment>
      ))}
    </div>
  );
  return (
    <div className="om-rx">
      <div className={`om-rx-in ${least > 280 ? 'is-long' : ''}`} style={cols}>
        {side(from, times)}
        <Arrow reagents={reagents} conditions={conditions} />
        {children || side(to)}
      </div>
    </div>
  );
}

export function Arrow({ reagents, conditions }) {
  return (
    <div className="om-arrow">
      <span className="om-over"><T>{reagents}</T></span>
      <i aria-hidden="true" />
      <span className="om-under"><T>{conditions}</T></span>
    </div>
  );
}
