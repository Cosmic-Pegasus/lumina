/** What the full notes and the question pages are made of. Plain markup: it is also written into the page itself when the site is built. */
import React from 'react';

export const some = (list) => (Array.isArray(list) ? list : []).filter(Boolean);
/** A section of the notes, or nothing when the chapter has nothing for it. */
export const part = (id, title, node) => (node ? { id, title, node } : null);
export const each = (list, draw) => (some(list).length ? some(list).map(draw) : null);

export const Para = ({ children }) => <p className="nt-p">{children}</p>;

export function List({ items, draw = (x) => x, ordered }) {
  const Tag = ordered ? 'ol' : 'ul';
  return some(items).length ? <Tag className={`nt-list ${ordered ? 'is-ordered' : ''}`}>{some(items).map((x, i) => <li key={i}>{draw(x)}</li>)}</Tag> : null;
}

/** Names and what they mean: [[name, meaning]]. */
export function Pairs({ rows, wide }) {
  return rows.length ? <dl className={`nt-pairs ${wide ? 'is-wide' : ''}`}>{rows.map(([a, b], i) => <div key={i}><dt>{a}</dt><dd>{b}</dd></div>)}</dl> : null;
}

export const Topic = ({ title, children }) => <section className="nt-topic"><h3>{title}</h3>{children}</section>;

export function Grid({ heads, rows }) {
  return (
    <div className="nt-scroll" tabIndex={0} role="group" aria-label="Table">
      <table>
        <thead><tr>{heads.map((h, i) => <th key={i} scope="col">{h}</th>)}</tr></thead>
        <tbody>{rows.map((r, i) => <tr key={i}>{r.map((c, k) => (k ? <td key={k}>{c}</td> : <th key={k} scope="row">{c}</th>))}</tr>)}</tbody>
      </table>
    </div>
  );
}

/** Lines of working, in order. */
export const Working = ({ lines }) => <ol className="nt-work">{lines.map((l, i) => <li key={i}>{l}</li>)}</ol>;

/** "2 marks, CBSE 2024" */
export const said = (...bits) => bits.filter(Boolean).join(', ');
