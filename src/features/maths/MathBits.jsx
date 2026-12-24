import React, { createContext, useContext, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { Fit, Label, Tex } from '../chemistry/ChemBits';
import { marksText, printedLength } from '../chemistry/chemText';
import { useCalm } from '../../utils/motion';

export { Fit, Label, Tex };

export const EASE = [0.22, 1, 0.36, 1];

/* ── The chapter's formulas, so that "F14" in a sentence can be said by its name ── */

const Book = createContext({});
export const FormulaBook = ({ formulas, children }) => <Book.Provider value={formulas}>{children}</Book.Provider>;

const number = (id) => Number(/\d+$/.exec(id)?.[0]);

/** What a student calls a formula inside a sentence: its left side when that is small, else its name. */
function nickname(f) {
  const name = f.full || f.name;
  if (/King/.test(name)) return 'King’s property';
  if (/Parts/i.test(name)) return 'the by-parts formula';
  if (/Even-Odd/.test(name)) return 'the even and odd rule';
  const first = f.formula_latex.split(/;\\quad|,\\ /)[0];
  const left = first.includes('=') ? first.split('=')[0].trim() : '';
  if (left && /^\\int/.test(left) && printedLength(left) <= 14) return `$\\textstyle ${left}$`;
  return `the ${name.replace(/\s*\(.*\)$/, '').toLowerCase()}`;
}

function Ref({ code }) {
  const formulas = useContext(Book);
  const [a, b] = code.split('-');
  const ids = b ? Object.keys(formulas).filter((id) => number(id) >= number(a) && number(id) <= number(b)) : [a];
  if (!formulas[ids[0]]) return null;
  return <T>{b ? 'the standard formulas' : nickname(formulas[a])}</T>;
}

/* ── Text ─────────────────────────────────────────────────────────────── */

const SPLIT = /(\$[^$]+\$|\uE000[^\uE001]*\uE001|\uE002[^\uE003]*\uE003)/;

/** Words, maths, emphasis and formula names in one run. */
export function T({ children }) {
  if (children === null || children === undefined) return null;
  const parts = String(children).split(SPLIT);
  // the comma after a symbol never starts the next line alone
  const tail = (i) => (parts[i]?.[0] === '$' ? /^[.,;:)?!'’”%]+/.exec(parts[i + 1] || '')?.[0] || '' : '');
  const head = (i) => (parts[i]?.[0] === '$' ? /[(“‘]+$/.exec(i > 1 ? parts[i - 1].slice(tail(i - 2).length) : parts[i - 1] || '')?.[0] || '' : '');
  return parts.map((p, i) => {
    if (!p) return null;
    if (i % 2 === 0) return <React.Fragment key={i}>{p.slice(tail(i - 1).length, p.length - head(i + 1).length)}</React.Fragment>;
    if (p[0] === '\uE000') return <strong key={i}>{p.slice(1, -1)}</strong>;
    if (p[0] === '\uE002') return <Ref key={i} code={p.slice(1, -1)} />;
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

/** Marks earned so far, half a mark at a time. */
export function Tally({ earned, total }) {
  const halves = Math.round(total * 2);
  const got = Math.round(earned * 2);
  return (
    <div className="mx-tally" role="status" aria-label={`${marksText(earned) || 'No marks'} of ${total} so far`}>
      <span className="mx-tally-pips" aria-hidden="true">
        {Array.from({ length: Math.ceil(total) }, (_, i) => (
          <i key={i}>
            <b className={got > i * 2 ? 'is-on' : ''} />
            {halves > i * 2 + 1 && <b className={got > i * 2 + 1 ? 'is-on' : ''} />}
          </i>
        ))}
      </span>
      <span>{earned >= total ? `All ${marksText(total)}` : `${(marksText(earned) || '0').replace(/ marks?/, '')} of ${marksText(total)}`}</span>
    </div>
  );
}

/** Pick one. The right one lights up; a wrong pick is shown beside it, never scolded. */
export function Choices({ options, answer, onPick, picked: held }) {
  const reduce = useCalm();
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
              <span><T>{o.text}</T></span>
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
