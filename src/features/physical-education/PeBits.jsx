import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Minus, Plus, RotateCcw } from 'lucide-react';
import { EASE, T, shuffled } from '../maths/MathBits';
import { useCalm } from '../../utils/motion';

export { EASE, T };

/** A jersey number. Tones: a is ours, b the other side, c a third, off is out. */
export const Disc = ({ children, tone = 'a', className = '', ...rest }) => <span className={`pe-disc tone-${tone} ${className}`} {...rest}>{children}</span>;

/** Teams − 11 +. Holds focus and reads its value aloud. */
export function Stepper({ label = 'Teams', value, set, min, max, step = 1 }) {
  return (
    <div className="pe-stepper" role="group" aria-label={label}>
      <span>{label}</span>
      <button type="button" aria-label="One fewer" disabled={value - step < min} onClick={() => set(value - step)}><Minus size={18} aria-hidden="true" /></button>
      <output aria-live="polite"><motion.b key={value} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.2, ease: EASE }}>{value}</motion.b></output>
      <button type="button" aria-label="One more" disabled={value + step > max} onClick={() => set(value + step)}><Plus size={18} aria-hidden="true" /></button>
    </div>
  );
}

export function Switch({ options, value, set, label }) {
  return (
    <div className="sc-switch pe-switch" role="group" aria-label={label}>
      {options.map(([id, text]) => <button key={id} type="button" aria-pressed={value === id} onClick={() => set(id)}>{text}</button>)}
    </div>
  );
}

/** Live numbers under a picture. Each row is [label, maths, highlighted?]. */
export const Readout = ({ items }) => (
  <dl className="pe-read">
    {items.map(([k, v, hot]) => <div key={k} className={hot ? 'is-hot' : ''}><dt>{k}</dt><dd><T>{v}</T></dd></div>)}
  </dl>
);

/* ── Sorting: a card at the top, a bin for each home ──────────────────── */

/** items: [text, bin, why?]. The card flies into the bin you tap when it belongs there. */
export function SortGame({ bins, items, seed = 's' }) {
  const reduce = useCalm();
  const list = useMemo(() => shuffled(items.map(([text, bin, why], id) => ({ id, text, bin, why })), seed), [items, seed]);
  const [n, setN] = useState(0);
  const [miss, setMiss] = useState(null);
  const now = list[n];
  const drop = (bin) => {
    if (!now) return;
    if (bin === now.bin) { setN(n + 1); setMiss(null); } else setMiss({ bin, at: Date.now() });
  };
  return (
    <div className="pe-sort">
      <div className="pe-sort-top">
        <AnimatePresence mode="popLayout" initial={false}>
          {now ? (
            <motion.p key={now.id} layoutId={reduce ? undefined : `${seed}-${now.id}`} className="pe-sort-card" initial={reduce ? false : { opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }}><T>{now.text}</T></motion.p>
          ) : (
            <motion.div key="end" className="pe-sort-end" initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} role="status">
              <span><Check size={20} strokeWidth={2.6} aria-hidden="true" /> All {list.length} in the right place</span>
              <button type="button" className="mx-stage-next" onClick={() => { setN(0); setMiss(null); }}><RotateCcw size={15} aria-hidden="true" /> Go again</button>
            </motion.div>
          )}
        </AnimatePresence>
        <p className="pe-sort-hint" role="status">{miss ? `Not ${miss.bin}. Try another.` : now ? `${n + 1} of ${list.length}. Where does this belong?` : ''}</p>
      </div>
      <div className="pe-bins" style={{ '--n': bins.length }}>
        {bins.map((b, i) => {
          const own = list.slice(0, n).filter((x) => x.bin === b);
          return (
            <motion.button
              key={b} type="button" className={`pe-bin tone-${'abcd'[i % 4]} ${miss?.bin === b ? 'is-miss' : ''}`} disabled={!now} onClick={() => drop(b)}
              animate={miss?.bin === b && !reduce ? { x: [0, -7, 6, -3, 0] } : { x: 0 }} transition={{ duration: 0.34 }}
            >
              <strong><T>{b}</T></strong>
              {own.map((x) => <motion.span key={x.id} layoutId={reduce ? undefined : `${seed}-${x.id}`} transition={{ duration: 0.42, ease: EASE }}><T>{x.text}</T></motion.span>)}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

/* ── Tables that stay readable on a phone ─────────────────────────────── */

const cell = (v) => (v === true ? <Check size={18} strokeWidth={2.6} aria-label="Yes" /> : v === false ? <Minus size={16} aria-label="No" className="pe-no" /> : <T>{v}</T>);

export function Table({ columns, rows: list, fix = (x) => x }) {
  return (
    <div className="pe-table" role="table" style={{ '--n': columns.length - 1 }}>
      <div role="row" className="pe-tr is-head">{columns.map((c) => <span key={c} role="columnheader">{fix(c)}</span>)}</div>
      {list.map((r) => (
        <div role="row" key={r.label} className={`pe-tr ${r.highlight ? 'is-hot' : ''}`}>
          <strong role="rowheader">{fix(r.label)}</strong>
          {r.cells.map((v, i) => <span key={i} role="cell"><em>{fix(columns[i + 1])}</em><span>{cell(typeof v === 'string' ? fix(v) : v)}</span></span>)}
        </div>
      ))}
    </div>
  );
}
