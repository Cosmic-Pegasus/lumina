import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { EqRows, Fit, Label, Tex } from '../ChemistryV3/ChemBits';
import { displayRows, printedLength } from '../ChemistryV3/chemText';
import { short } from './mathPath';

export { Fit, Label, Tex };
export { Disclosure, Reveal } from '../ChemistryV3/ChemBits';

export const EASE = [0.22, 1, 0.36, 1];

/* ── A line of working ────────────────────────────────────────────────── */

const NARROW = '(max-width: 599px)';
function useNarrow() {
  const [narrow, setNarrow] = useState(() => window.matchMedia(NARROW).matches);
  useEffect(() => {
    const q = window.matchMedia(NARROW);
    const on = () => setNarrow(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);
  return narrow;
}

/** Reasons get their own row, and a line never turns inside a bracket. */
const settle = (latex) =>
  latex
    .replace(/(?:\\ |\\quad)?\s*\\left\(\\text\{by \}(.*?)\\right\)/g, ';\\ \\text{by } $1')
    .replace(/(^|[^{\w\\])(\([^(){}\\]{2,16}\))(?![\^_])/g, '$1{$2}');

const LINE = ' \\\\[8pt] ';
/** On a phone a long chain is one short row per "=", and a list is one row per item. */
function phoneRows(rows) {
  return rows.flatMap((r) => {
    if (r.type !== 'eq') return [r];
    const body = /^\\begin\{aligned\}(.*)\\end\{aligned\}$/s.exec(r.latex)?.[1];
    if (body) {
      const lines = body.split(LINE).map((x) => x.replace('&', ''));
      return lines.some((x) => printedLength(x) > 30) ? lines.map((latex) => ({ type: 'eq', latex })) : [r];
    }
    const items = r.latex.split(/,\\ (?!d)/);
    return items.length > 2 && printedLength(r.latex) > 26 && !r.latex.includes('=') ? items.map((latex) => ({ type: 'eq', latex })) : [r];
  });
}

export function Eq({ latex, size = '' }) {
  const narrow = useNarrow();
  const rows = useMemo(() => (latex ? displayRows(settle(latex)) : []), [latex]);
  if (!rows.length) return null;
  return <div className={`ch-eqwrap ${size ? `is-${size}` : ''}`}><EqRows rows={narrow ? phoneRows(rows) : rows} /></div>;
}

/* ── Formula book: tap a formula anywhere, read it, put it back ───────── */

const Book = createContext({ formulas: {}, open: () => {} });

export function FormulaBook({ formulas, children }) {
  const [ids, setIds] = useState(null);
  const [host, setHost] = useState(null);
  const from = useRef(null);
  const open = useCallback((list) => {
    from.current = document.activeElement;
    setIds(list);
  }, []);
  const close = useCallback(() => {
    setIds(null);
    from.current?.focus?.({ preventScroll: true });
  }, []);
  const value = useMemo(() => ({ formulas, open }), [formulas, open]);
  return (
    <Book.Provider value={value}>
      <div ref={setHost}>{children}</div>
      {host && <Slip ids={ids} formulas={formulas} onClose={close} />}
    </Book.Provider>
  );
}

function Slip({ ids, formulas, onClose }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  useEffect(() => {
    if (!ids) return undefined;
    ref.current?.focus();
    const key = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab') {
        e.preventDefault();
        ref.current?.focus();
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [ids, onClose]);
  return (
    <AnimatePresence>
      {ids && (
        <motion.div className="mx-slip-back" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.18 }}>
          <motion.div
            className="mx-slip" role="dialog" aria-modal="true" aria-label="Formula" onClick={(e) => e.stopPropagation()}
            initial={reduce ? false : { y: 60, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={reduce ? { opacity: 0 } : { y: 40, opacity: 0 }} transition={{ duration: 0.32, ease: EASE }}
          >
            <div className="mx-slip-list">
              {ids.map((id) => formulas[id] && (
                <section key={id}>
                  <h3><T plain>{formulas[id].name}</T></h3>
                  <Eq latex={formulas[id].formula_latex} />
                  <p className="mx-soft"><T plain>{formulas[id].domain_or_condition}</T></p>
                </section>
              ))}
            </div>
            <button ref={ref} type="button" className="mx-slip-close" onClick={onClose}>Back to the step</button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

const number = (id) => Number(/\d+$/.exec(id)?.[0]);

/** What a student calls a formula inside a sentence: its left side when that is small, else its name. */
export function nickname(f) {
  const name = f.full || f.name;
  if (/King/.test(name)) return 'King’s property';
  if (/Parts/i.test(name)) return 'the by-parts formula';
  if (/Even-Odd/.test(name)) return 'the even and odd rule';
  const first = f.formula_latex.split(/;\\quad|,\\ /)[0];
  const left = first.includes('=') ? first.split('=')[0].trim() : '';
  if (left && /^\\int/.test(left) && printedLength(left) <= 14) return `$\\textstyle ${left}$`;
  return `the ${name.replace(/\s*\(.*\)$/, '').toLowerCase()}`;
}

function Ref({ code, plain }) {
  const { formulas, open } = useContext(Book);
  const [a, b] = code.split('-');
  const ids = b ? Object.keys(formulas).filter((id) => number(id) >= number(a) && number(id) <= number(b)) : [a];
  if (!formulas[ids[0]]) return null;
  const text = b ? 'the standard formulas' : nickname(formulas[a]);
  if (plain) return <T plain>{text}</T>;
  return (
    <button type="button" className="mx-ref" onClick={() => open(ids)}>
      <T plain>{text}</T>
    </button>
  );
}

/** Buttons that open the formulas a step leans on. */
export function FormulaChips({ ids = [], label = 'Formulas you need here' }) {
  const { formulas, open } = useContext(Book);
  const list = [...new Set(ids.map(short))].filter((id) => formulas[id]);
  if (!list.length) return null;
  return (
    <div className="mx-chips">
      <Label>{label}</Label>
      <ul>
        {list.map((id) => (
          <li key={id}><button type="button" onClick={() => open([id])}><T plain>{formulas[id].name.replace(/\s*\((?:\$P|Misc|NCERT|ILATE|parts).*\)$/, '')}</T></button></li>
        ))}
      </ul>
    </div>
  );
}

/* ── Text ─────────────────────────────────────────────────────────────── */

const SPLIT = /(\$[^$]+\$|\uE000[^\uE001]*\uE001|\uE002[^\uE003]*\uE003)/;

/** Words, maths, emphasis and formula links in one run. `plain` keeps links out of buttons and headings. */
export function T({ children, plain = false }) {
  if (children === null || children === undefined) return null;
  const parts = String(children).split(SPLIT);
  // the comma after a symbol never starts the next line alone
  const tail = (i) => (parts[i]?.[0] === '$' ? /^[.,;:)?!'’”%]+/.exec(parts[i + 1] || '')?.[0] || '' : '');
  const head = (i) => (parts[i]?.[0] === '$' ? /[(“‘]+$/.exec(i > 1 ? parts[i - 1].slice(tail(i - 2).length) : parts[i - 1] || '')?.[0] || '' : '');
  return parts.map((p, i) => {
    if (!p) return null;
    if (i % 2 === 0) return <React.Fragment key={i}>{p.slice(tail(i - 1).length, p.length - head(i + 1).length)}</React.Fragment>;
    if (p[0] === '\uE000') return <strong key={i}>{p.slice(1, -1)}</strong>;
    if (p[0] === '\uE002') return <Ref key={i} code={p.slice(1, -1)} plain={plain} />;
    const latex = p.slice(1, -1);
    const n = printedLength(latex);
    const tall = /frac/.test(latex) ? 'is-tall' : '';
    if (n > 26) return <Fit key={i} as="span" className={`mx-im is-long ${tall}`} least={0.52}><Tex>{latex}</Tex></Fit>;
    return <span key={i} className={`mx-im ${n <= 14 ? 'is-short' : ''} ${tall}`}>{head(i)}<Tex>{latex}</Tex>{tail(i)}</span>;
  });
}

export function Prose({ text, className = '' }) {
  if (!text) return null;
  return <p className={`mx-p ${className}`}><T>{text}</T></p>;
}

/* ── Small pieces ─────────────────────────────────────────────────────── */

export function Note({ label, tone = '', children }) {
  if (!children) return null;
  return (
    <div className={`mx-note ${tone ? `is-${tone}` : ''}`}>
      {label && <Label tone={tone}>{label}</Label>}
      {typeof children === 'string' ? <Prose text={children} /> : children}
    </div>
  );
}

export const Moves = ({ items = [] }) => (
  <ol className="mx-moves">
    {items.map((t, i) => <li key={i}><Prose text={t} /></li>)}
  </ol>
);

/** Pick one. The right one lights up; a wrong pick is shown beside it, never scolded. */
export function Choices({ options, answer, onPick, picked: held }) {
  const reduce = useReducedMotion();
  const [own, setOwn] = useState(null);
  const picked = held ?? own;
  const open = picked === null;
  return (
    <ul className="mx-choices">
      {options.map((o) => {
        const state = open ? '' : o.id === answer ? 'is-right' : o.id === picked ? 'is-wrong' : 'is-off';
        return (
          <li key={o.id}>
            <motion.button
              type="button" className={state} disabled={!open} onClick={() => { setOwn(o.id); onPick?.(o.id === answer, o.id); }}
              animate={reduce || !state ? undefined : state === 'is-wrong' ? { x: [0, -6, 5, -3, 0] } : state === 'is-right' ? { scale: [1, 1.018, 1] } : {}}
              transition={{ duration: 0.36 }}
            >
              <span><T plain>{o.text}</T></span>
              {state === 'is-right' && <Check size={18} strokeWidth={2.6} aria-label="This one" />}
              {state === 'is-wrong' && <X size={18} strokeWidth={2.6} aria-label="Your pick, not this one" />}
            </motion.button>
          </li>
        );
      })}
    </ul>
  );
}

/** A fixed shuffle: the same question always shows its options in the same order. */
export function shuffled(list, seed) {
  let h = [...String(seed)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = (h >>> 8) % (i + 1);
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}
