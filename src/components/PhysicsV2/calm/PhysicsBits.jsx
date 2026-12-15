import React, { useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { AlertTriangle, Eye, Lightbulb, PenLine, Sparkles, CheckCircle2 } from 'lucide-react';
import { SafeInlineMath } from '../../LatexText';
import PhysicsVisual, { hasPhysicsVisual, isDiagramId } from '../PhysicsVisual';

/* ── Math helpers ─────────────────────────────────────────────────────── */

/**
 * Board lines often wrap whole sentences in \text{…}. KaTeX can't wrap those, so on a phone
 * they'd scroll sideways. Turn top-level \text{…} into prose and keep the rest as inline math.
 */
export function latexToMixed(latex) {
  const s = String(latex || '');
  let out = '';
  let math = '';
  let textChars = 0;
  const flushMath = () => {
    const m = math.trim();
    if (m) out += ` $${m}$ `;
    math = '';
  };
  let i = 0;
  let depth = 0;
  while (i < s.length) {
    if (depth === 0 && s.startsWith('\\text{', i)) {
      let j = i + 6;
      let d = 1;
      while (j < s.length && d > 0) {
        if (s[j] === '{') d += 1;
        else if (s[j] === '}') d -= 1;
        j += 1;
      }
      const inner = s.slice(i + 6, j - 1);
      // Nested math inside \text{… $x$ …} is rare; strip stray braces
      flushMath();
      out += inner.replace(/\\,/g, ' ');
      textChars += inner.trim().length;
      i = j;
      continue;
    }
    const ch = s[i];
    if (ch === '{') depth += 1;
    if (ch === '}') depth = Math.max(0, depth - 1);
    math += ch;
    i += 1;
  }
  flushMath();
  return { mixed: out.replace(/\s{2,}/g, ' ').trim(), textChars };
}

/** One line of board working: block maths, or wrapped prose-with-maths when it's mostly words. */
export function MathLine({ latex, className = '', wrap = false }) {
  if (!latex) return null;
  const str = String(latex);
  if (wrap || str.includes('\\text{')) {
    const { mixed, textChars } = latexToMixed(str);
    if (wrap || textChars >= 22) {
      return (
        <p className={`ph-mathprose ${className}`}>
          <PhysicsText text={mixed} />
        </p>
      );
    }
  }
  // Chains like "a = b,\quad c = d" become stacked lines; each line can wrap at = on a phone.
  const parts = splitEquationChain(str);
  return (
    <div className={`ph-math ${className}`}>
      {parts.map((p, i) => (
        <div key={i} className="ph-eqline">
          <SafeInlineMath math={`\\displaystyle ${p}`} />
        </div>
      ))}
    </div>
  );
}

/** Split a LaTeX string at top-level \quad / \qquad separators (never inside braces). */
export function splitEquationChain(latex) {
  const s = String(latex || '');
  const out = [];
  let depth = 0;
  let cur = '';
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (ch === '{') depth += 1;
    if (ch === '}') depth = Math.max(0, depth - 1);
    if (depth === 0 && ch === '\\' && /^\\q?quad(?![a-zA-Z])/.test(s.slice(i))) {
      out.push(cur);
      cur = '';
      i += s.startsWith('\\qquad', i) ? 5 : 4;
      continue;
    }
    // "a = b;\ c = d" or "a = b,\ c = d": separate statements, so separate lines
    const sep = depth === 0 && (ch === ';' || ch === ',') ? s.slice(i + 1).match(/^\s*\\[ ;]/) : null;
    if (sep && (ch === ';' || cur.includes('='))) {
      out.push(cur);
      cur = '';
      i += sep[0].length;
      continue;
    }
    cur += ch;
  }
  out.push(cur);
  return out
    .map((p) => p.replace(/^[\s,;]+|(?:\\[,;:!]|[\s,;])+$/g, '').trim())
    .filter(Boolean);
}

export function InlineMath({ latex }) {
  return <SafeInlineMath math={latex} />;
}

/* ── Text: real $…$ maths as KaTeX, plain ASCII physics tidied into symbols ── */

const SUP = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻', '+': '⁺' };
const SUB = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
const toSup = (x) => String(x).split('').map((c) => SUP[c] || c).join('');
const toSub = (x) => String(x).split('').map((c) => SUB[c] || c).join('');

export function tidyPhysics(raw) {
  let t = String(raw || '');
  t = t.replace(/\b([a-zA-Z])_hat(?:_(\d+))?\b/g, (_, l, d) => `${l}̂${d ? toSub(d) : ''}`);
  t = t.replace(/\b(e0|eps0|epsilon_0|epsilon0)\b/g, 'ε₀');
  t = t.replace(/\bsigma\b/g, 'σ').replace(/\blambda\b/g, 'λ').replace(/\btheta\b/g, 'θ');
  t = t.replace(/\bphi\b/g, 'φ').replace(/\btau\b/g, 'τ').replace(/\brho\b/g, 'ρ').replace(/\bpi\b/g, 'π');
  t = t.replace(/\buC\b/g, 'µC');
  t = t.replace(/(\d)\s*deg\b/gi, '$1°');
  t = t.replace(/sqrt\((\d+)\)/g, '√$1');
  t = t.replace(/([A-Za-z0-9)\]])\^\(?(-?\d+)\)?/g, (_, b, e) => `${b}${toSup(e)}`);
  t = t.replace(/\s+x\s+10/g, ' × 10');
  t = t.replace(/(\S)\*(?=\S)/g, '$1·');
  t = t.replace(/>=/g, '≥').replace(/<=/g, '≤').replace(/!=/g, '≠').replace(/->/g, '→').replace(/>>/g, '≫');
  return t;
}

const MATH_SPLIT = /(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/g;
const SUBSCRIPT_SPLIT = /(\b[A-Za-z]_\{?[A-Za-z0-9]{1,6}\}?(?![A-Za-z0-9_]))/g;

function subscriptToLatex(token) {
  return token.replace(/_\{?([A-Za-z0-9]+)\}?/, (_, sub) => (/[a-z]{2,}/.test(sub) ? `_{\\text{${sub}}}` : `_{${sub}}`));
}

/** Plain-language text with optional $…$ maths. Never guesses maths inside ordinary words like “Gauss's”. */
export function PhysicsText({ text }) {
  if (text === null || text === undefined || text === '') return null;
  const parts = String(text).split(MATH_SPLIT);
  return (
    <>
      {parts.map((part, i) => {
        if (!part) return null;
        if (i % 2 === 1) return <SafeInlineMath key={i} math={part.replace(/^\$\$?|\$?\$$/g, '')} />;
        // Short ASCII subscripts (m_e, q_enc, E_axial) read best as tiny maths
        return tidyPhysics(part)
          .split(SUBSCRIPT_SPLIT)
          .map((bit, k) =>
            k % 2 === 1 ? (
              <SafeInlineMath key={`${i}-${k}`} math={subscriptToLatex(bit)} />
            ) : (
              <React.Fragment key={`${i}-${k}`}>{bit}</React.Fragment>
            )
          );
      })}
    </>
  );
}

/** Readable physics prose: handles $…$, 10^-19, e0, sigma, deg and friends. */
export function Prose({ text, className = '', as: Tag = 'p' }) {
  if (!text) return null;
  return (
    <Tag className={`ph-prose ${className}`}>
      <PhysicsText text={text} />
    </Tag>
  );
}

/* ── Small pieces ─────────────────────────────────────────────────────── */

export function MarksChip({ marks, label = 'M' }) {
  if (marks === null || marks === undefined || marks === 0) return null;
  return <span className="ph-marks">{`${marks}${label}`}</span>;
}

export function Chip({ children, tone = '' }) {
  return <span className={`ph-chip ${tone ? `is-${tone}` : ''}`}>{children}</span>;
}

export function Callout({ tone = 'accent', title, children, icon }) {
  const Icon = icon || (tone === 'warn' ? AlertTriangle : tone === 'good' ? CheckCircle2 : Lightbulb);
  return (
    <div className={`ph-callout is-${tone}`}>
      <div className="ph-callout-head">
        <Icon size={15} />
        {title && <span>{title}</span>}
      </div>
      <div className="ph-callout-body">{children}</div>
    </div>
  );
}

export function Figure({ id, title, caption }) {
  if (!id || !isDiagramId(id) || !hasPhysicsVisual(id)) return null;
  return (
    <figure className="ph-figure">
      <PhysicsVisual id={id} alt={title || id} />
      {(caption || title) && <figcaption>{caption || title}</figcaption>}
    </figure>
  );
}

/** The first visual in a list that actually exists in the bundle. */
export function firstVisual(refs) {
  return (Array.isArray(refs) ? refs : []).find((id) => isDiagramId(id) && hasPhysicsVisual(id)) || null;
}

/** Tap-to-reveal block: invites a guess before showing the answer. */
export function TapReveal({ prompt = 'Tap to see the answer', children, onReveal, startOpen = false }) {
  const reduceMotion = useReducedMotion();
  const [open, setOpen] = useState(startOpen);
  return (
    <AnimatePresence mode="wait" initial={false}>
      {open ? (
        <motion.div
          key="open"
          initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 8, filter: 'blur(4px)' }}
          animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      ) : (
        <motion.button
          key="closed"
          type="button"
          className="ph-tap-reveal"
          onClick={() => {
            setOpen(true);
            onReveal?.();
          }}
          whileTap={reduceMotion ? undefined : { scale: 0.985 }}
          exit={{ opacity: 0, transition: { duration: 0.12 } }}
        >
          <Eye size={15} />
          <span>{prompt}</span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

/** "Try first" nudge shown above a problem. */
export function TryFirst({ children = 'Try it on paper first. A rough attempt is enough.' }) {
  return (
    <div className="ph-tryfirst">
      <PenLine size={14} />
      <span>{children}</span>
    </div>
  );
}

/** One numbered line of board working: maths, the reason, and any “don’t miss”. */
export function WorkingLine({ n, latex, why, dontMiss, marks, delay = 0 }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className="ph-work"
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="ph-work-body">
        <div className="ph-work-math">
          <MathLine latex={latex} />
          <MarksChip marks={marks} />
        </div>
        {why && <Prose className="ph-work-why" text={why} />}
        {dontMiss && (
          <p className="ph-work-miss">
            <Sparkles size={13} />
            <span>
              <PhysicsText text={dontMiss} />
            </span>
          </p>
        )}
      </div>
    </motion.div>
  );
}

/* ── Formula card ─────────────────────────────────────────────────────── */

export function FormulaCard({ formula, compact = false }) {
  if (!formula) return null;
  const symbols = formula.symbols_table || [];
  return (
    <div className={`ph-formula ${compact ? 'is-compact' : ''}`}>
      <div className="ph-formula-top">
        <span className="ph-formula-title">{formula.title}</span>
        <span className="ph-formula-tags">
          {formula.scalar_vector && <Chip>{formula.scalar_vector}</Chip>}
          {String(formula.priority).toUpperCase() === 'HIGH' && <Chip tone="accent">Often asked</Chip>}
        </span>
      </div>
      <div className="ph-formula-eq">
        <MathLine latex={formula.exam_formula_latex} />
      </div>
      {formula.formal_board_form && (
        <div className="ph-formula-board">
          <span className="ph-label">Write it in full like this</span>
          <MathLine latex={formula.formal_board_form} />
        </div>
      )}
      {!compact && symbols.length > 0 && (
        <dl className="ph-symbols">
          {symbols.map((row, i) => (
            <div key={`${row.sym}-${i}`} className="ph-symbol">
              <dt>
                <SafeInlineMath math={row.sym} />
              </dt>
              <dd>
                <PhysicsText text={row.means} />
                {row.unit && row.unit !== 'dimensionless' && <span className="ph-symbol-unit">{row.unit}</span>}
              </dd>
            </div>
          ))}
        </dl>
      )}
      {!compact && formula.when_to_use && (
        <div className="ph-formula-row">
          <span className="ph-label">Use it when</span>
          <Prose text={formula.when_to_use} />
        </div>
      )}
      {!compact && formula.sign_rule && (
        <div className="ph-formula-row is-sign">
          <span className="ph-label">Sign rule</span>
          <Prose text={formula.sign_rule} />
        </div>
      )}
    </div>
  );
}

/** Compact chips for linked formulas, each opens a small inline card. */
export function FormulaLinks({ ids = [], formulaMap = {} }) {
  const reduceMotion = useReducedMotion();
  const [openId, setOpenId] = useState(null);
  const list = ids.map((id) => formulaMap[id]).filter(Boolean);
  if (!list.length) return null;
  const open = list.find((f) => f.id === openId);
  return (
    <div className="ph-flinks">
      <div className="ph-flinks-row">
        {list.map((f) => (
          <button
            key={f.id}
            type="button"
            className={`ph-flink ${openId === f.id ? 'is-on' : ''}`}
            onClick={() => setOpenId((cur) => (cur === f.id ? null : f.id))}
            aria-expanded={openId === f.id}
          >
            {f.title}
          </button>
        ))}
      </div>
      <AnimatePresence initial={false} mode="wait">
        {open && (
          <motion.div
            key={open.id}
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            style={{ overflow: 'hidden' }}
          >
            <FormulaCard formula={open} compact />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
