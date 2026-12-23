import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, ChevronLeft, ChevronRight, Minus, Plus, RotateCcw, TriangleAlert } from 'lucide-react';
import { Tally } from '../MathsV3/AnswerSheet';
import { Choices, EASE, Label, T, shuffled } from '../MathsV3/MathBits';
import { rows } from './peText';

export { Choices, EASE, Label, T, Tally, shuffled };

/** A jersey number. Tones: a is ours, b the other side, c a third, off is out. */
export const Disc = ({ children, tone = 'a', className = '', ...rest }) => <span className={`pe-disc tone-${tone} ${className}`} {...rest}>{children}</span>;

export const P = ({ children, className = '' }) => (children ? <p className={`mx-p ${className}`}><T>{children}</T></p> : null);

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
    {items.map(([k, v, hot]) => <div key={k} className={hot ? 'is-hot' : ''}><dt>{k}</dt><dd><T plain>{v}</T></dd></div>)}
  </dl>
);

/** A formula as the exam wants it, with one worked example under it. */
export function Formula({ f }) {
  return (
    <section className="pe-formula">
      <h3 className="mx-h3"><T plain>{f.name}</T></h3>
      <ul>{rows(f.expression).map((r) => <li key={r}><T plain>{r}</T></li>)}</ul>
      {rows(f.quick_example).map((r) => <p key={r} className="pe-eg"><T plain>{r}</T></p>)}
    </section>
  );
}

/* ── Drill: one question on screen at a time ──────────────────────────── */

/** items: [{ id, ask, options: [{id, text}], answer, why, picture? }] */
export function Drill({ items }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const [hits, setHits] = useState([]); // true or false for each answered question
  const q = items[i];
  const answered = hits.length > i;
  const over = i >= items.length;
  const again = () => { setI(0); setHits([]); };
  return (
    <div className="pe-drill">
      <div className="pe-drill-pips" aria-hidden="true">
        {items.map((x, k) => <i key={x.id} className={hits[k] === true ? 'is-hit' : hits[k] === false ? 'is-miss' : k === i ? 'is-now' : ''} />)}
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={over ? 'end' : q.id} initial={reduce ? false : { opacity: 0, x: 26 }} animate={{ opacity: 1, x: 0 }} exit={reduce ? { opacity: 0 } : { opacity: 0, x: -18 }} transition={{ duration: 0.24, ease: EASE }}>
          {over ? (
            <div className="pe-drill-end" role="status">
              <p className="pe-score"><b>{hits.filter(Boolean).length}</b> of {items.length} right first time</p>
              <button type="button" className="mx-stage-next" onClick={again}><RotateCcw size={15} aria-hidden="true" /> Go again</button>
            </div>
          ) : (
            <div className="pe-drill-q">
              {items.length > 1 && <span className="ev2-sr-only">Question {i + 1} of {items.length}</span>}
              {q.picture}
              <div>{q.lead && <p className="mx-soft pe-lead">{q.lead}</p>}<p className="pe-ask"><T>{q.ask}</T></p></div>
              <Choices options={q.options} answer={q.answer} onPick={(ok) => setHits((h) => [...h, ok])} />
              {answered && (
                <motion.div className="pe-why" role="status" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.26, ease: EASE }}>
                  {q.why && <div>{q.whyLabel && <Label>{q.whyLabel}</Label>}<P>{q.why}</P></div>}
                  <button type="button" className="mx-write" onClick={() => setI(i + 1)}>{i + 1 < items.length ? 'Next question' : 'See your score'} <ArrowRight size={16} aria-hidden="true" /></button>
                </motion.div>
              )}
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

/** Builds a drill question from its right answer and some wrong ones. */
export const ask = (id, text, answer, wrong, why, more) => ({
  id, ask: text, answer: String(answer), why, ...more,
  options: shuffled([...new Set([answer, ...wrong].map(String))].map((t) => ({ id: t, text: t })), id),
});

/* ── Sorting: a card at the top, a bin for each home ──────────────────── */

/** items: [text, bin, why?]. The card flies into the bin you tap when it belongs there. */
export function SortGame({ bins, items, seed = 's' }) {
  const reduce = useReducedMotion();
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
            <motion.p key={now.id} layoutId={reduce ? undefined : `${seed}-${now.id}`} className="pe-sort-card" initial={reduce ? false : { opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }}><T plain>{now.text}</T></motion.p>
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
              <strong><T plain>{b}</T></strong>
              {own.map((x) => <motion.span key={x.id} layoutId={reduce ? undefined : `${seed}-${x.id}`} transition={{ duration: 0.42, ease: EASE }}><T plain>{x.text}</T></motion.span>)}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

/* ── What to write: one card at a time ────────────────────────────────── */

export function Cards({ cards, words, clues, forExample = 'For example' }) {
  const reduce = useReducedMotion();
  const [i, setI] = useState(0);
  const c = cards[i];
  const many = cards.length > 1;
  const triggers = clues ? clues[c.id] : (c.kw_refs || []).map((id) => words[id]?.examiner_trigger).filter(Boolean).slice(-1)[0];
  return (
    <div className="pe-cards">
      {many && (
        <div className="mx-tabs" role="group" aria-label="Choose one">
          {cards.map((x, k) => <button key={x.id} type="button" aria-pressed={k === i} onClick={() => setI(k)}>{x.board_heading.replace(/ (Committee|Competitions)$/, '')}</button>)}
        </div>
      )}
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={c.id} className="pe-card" initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.2, ease: EASE }}>
          <h3>{c.board_heading}</h3>
          <p className="pe-write"><T>{c.plain_line}</T></p>
          <p className="pe-for"><b>{forExample}</b> <T>{c.sport_example}</T></p>
          {triggers && <p className="pe-clues"><b>Key words to use</b>{triggers.split(/,\s*/).map((t) => <span key={t}><T plain>{t}</T></span>)}</p>}
        </motion.div>
      </AnimatePresence>
      {many && (
        <div className="pe-pager">
          <button type="button" aria-label="Previous card" disabled={!i} onClick={() => setI(i - 1)}><ChevronLeft size={18} aria-hidden="true" /></button>
          <span>{i + 1} of {cards.length}</span>
          <button type="button" aria-label="Next card" disabled={i === cards.length - 1} onClick={() => setI(i + 1)}><ChevronRight size={18} aria-hidden="true" /></button>
        </div>
      )}
    </div>
  );
}

/* ── Tables that stay readable on a phone ─────────────────────────────── */

const cell = (v) => (v === true ? <Check size={18} strokeWidth={2.6} aria-label="Yes" /> : v === false ? <Minus size={16} aria-label="No" className="pe-no" /> : <T plain>{v}</T>);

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

/* ── The answer sheet ─────────────────────────────────────────────────── */

/** One line at a time, with the marks beside it and the reason under it. Tap an older line to reopen its reason. */
export function Sheet({ lines, upto, total, words = {}, lineRef }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(null);
  useEffect(() => setOpen(null), [upto]);
  const fresh = useRef(upto);
  useEffect(() => { fresh.current = upto; }, [upto]);
  const now = open ?? (upto < lines.length ? upto - 1 : -1);
  const earned = lines.slice(0, upto).reduce((t, l) => t + l.marks, 0);
  return (
    <div className="mx-sheet pe-sheet">
      <div className="mx-sheet-top"><Label>Your answer sheet</Label><Tally earned={earned} total={total} /></div>
      <ol>
        {lines.slice(0, upto).map((l, i) => {
          const isNew = i === upto - 1 && upto !== fresh.current;
          const lit = i === now;
          const reason = l.why || l.bleed || l.words?.length;
          const ink = Array.isArray(l.ink) ? l.ink : rows(l.ink);
          return (
            <li key={i} ref={(el) => lineRef?.(i, el)} className={lit && reason ? 'is-now' : ''}>
              <button type="button" className="mx-line" aria-expanded={lit} onClick={() => setOpen(lit ? -1 : i)}>
                <span className="mx-line-n" aria-hidden="true">{i + 1}</span>
                <motion.span className="mx-line-ink pe-ink" initial={isNew && !reduce ? { clipPath: 'inset(-6px 100% -6px 0)' } : false} animate={{ clipPath: 'inset(-6px 0% -6px 0)' }} transition={{ duration: 0.7, ease: [0.4, 0.1, 0.3, 1] }}>
                  {l.head && <strong><T plain>{l.head.replace(/^\d+\.\s*/, '')}</T></strong>}
                  {ink.map((r, k) => <span key={k} className={l.head ? 'is-point' : ''}><T plain>{r}</T></span>)}
                </motion.span>
                <span className="mx-line-m">+{String(l.marks).replace(/^0\.5$/, '½').replace('.5', '½')}</span>
              </button>
              <AnimatePresence initial={false}>
                {lit && reason && (
                  <motion.div className="mx-why" initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }} transition={{ duration: 0.28, ease: EASE, delay: isNew && !reduce ? 0.35 : 0 }}>
                    <div className="mx-why-in">
                      <P>{l.why}</P>
                      {l.words?.length > 0 && <P>{`Examiner looks for: ${l.words.map((id) => words[id]?.examiner_trigger).filter(Boolean).slice(0, 2).join('; ').toLowerCase()}.`}</P>}
                      {l.bleed && <div className="mx-alert"><TriangleAlert size={15} aria-hidden="true" /><P>{l.bleed}</P></div>}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
