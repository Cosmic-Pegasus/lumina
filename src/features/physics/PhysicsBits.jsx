import React, { useState } from 'react';
import { Fit } from '../chemistry/ChemBits';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { AlertTriangle, Eye, Lightbulb, PenLine, Sparkles, CheckCircle2, XCircle, GraduationCap } from 'lucide-react';
import { SafeInlineMath } from '../../components/LatexText';
import PhysicsVisual, { hasPhysicsVisual, isDiagramId } from './PhysicsVisual';
import PhysicsGraphPlot from './PhysicsGraphPlot';
import { boardForms } from './physicsSchema';
import { toSegments, proseBlocks, layoutLatex, splitDisplay, readableInline } from './mathText';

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
    // Spacing commands (\ , \, \;) at the edge of a maths run would show as a stray backslash
    const m = math.replace(/^\s*(?:\\[ ,;:!]\s*)+|(?:\s*\\[ ,;:!])+\s*$/g, '').trim();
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

/** Display maths for one equation line (aligned chains stack at "="). */
function EqLine({ latex, aligned = false }) {
  if (!latex) return null;
  return (
    <Fit least={0.62} className={`ph-eqline${aligned ? ' is-aligned' : ''}`}>
      <SafeInlineMath math={`\\displaystyle ${latex}`} />
    </Fit>
  );
}

/** Consecutive equations share one panel, so a chain of working reads as one block. */
function groupBlocks(blocks) {
  const out = [];
  blocks.forEach((b) => {
    const last = out[out.length - 1];
    if (b.type === 'eq' && last && last.type === 'eqs') last.lines.push(b);
    else out.push(b.type === 'eq' ? { type: 'eqs', lines: [b] } : b);
  });
  return out;
}

function EqGroup({ lines }) {
  return (
    <div className="ph-eqgroup">
      {lines.map((l, i) => (
        <EqLine key={i} latex={l.latex} aligned={l.aligned} />
      ))}
    </div>
  );
}

/**
 * One line of board working, laid out for reading: words become prose, and every
 * equation sits on its own line (chains "a = b = c" stack, "⇒" starts a new line).
 */
export function MathLine({ latex, className = '', wrap = false }) {
  if (!latex) return null;
  const str = String(latex);
  // Some *_latex fields are really sentences with $…$ maths: lay those out as prose
  if (/\$/.test(str)) return <Prose text={str} className={className} />;
  const blocks = str.includes('\\text{') ? layoutLatex(str) : splitDisplay(str).map((l) => ({ type: 'eq', ...l }));
  if (!blocks.length) return null;
  if (wrap && blocks.every((b) => b.type === 'text')) {
    return (
      <p className={`ph-mathprose ${className}`}>
        <PhysicsText text={blocks.map((b) => b.text).join(' ')} />
      </p>
    );
  }
  return (
    <div className={`ph-math ${className}`}>
      {groupBlocks(blocks).map((b, i) =>
        b.type === 'text' ? (
          <p key={i} className="ph-mathprose">
            <PhysicsText text={b.text} />
          </p>
        ) : (
          <EqGroup key={i} lines={b.lines} />
        )
      )}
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

/** One inline maths run; data values (12 cm, 1.6 × 10⁻¹⁹ C) get a soft highlight so they are easy to pick out. */
const textAt = (segs, i) => (segs[i] && segs[i].type !== 'math' ? String(segs[i].value) : '');

function MathRun({ seg }) {
  const math = <SafeInlineMath math={readableInline(seg.value)} />;
  return <span className={seg.qty ? 'ph-im ph-qty' : 'ph-im'}>{math}</span>;
}

/**
 * Plain-language text. Real $…$ maths and plain-text maths ("sigma/(2 e0)", "1.6 x 10^-19 C",
 * "q_enc") both render as typeset maths: fractions stacked, powers raised, subscripts lowered.
 */
export function PhysicsText({ text }) {
  if (text === null || text === undefined || text === '') return null;
  const segs = toSegments(text);
  return (
    <>
      {segs.map((seg, i) => {
        if (seg.type === 'math') {
          const [, before = ''] = /([([“]+)$/.exec(textAt(segs, i - 1)) || [];
          const [after = ''] = /^[.,;:)\]?!”%-][^\s]{0,8}(?=\s|$)|^[.,;:)?!]+/.exec(textAt(segs, i + 1)) || [];
          if ((!before && !after) || seg.value.length > 60) return <MathRun key={i} seg={seg} />;
          return <span key={i} className="ph-glue">{before}<MathRun seg={seg} />{after}</span>;
        }
        let t = seg.value;
        if (segs[i - 1]?.type === 'math' && segs[i - 1].value.length <= 60) t = t.replace(/^[.,;:)\]?!”%-][^\s]{0,8}(?=\s|$)|^[.,;:)?!]+/, '');
        if (segs[i + 1]?.type === 'math' && segs[i + 1].value.length <= 60) t = t.replace(/[([“]+$/, '');
        return <React.Fragment key={i}>{t}</React.Fragment>;
      })}
    </>
  );
}

/** Readable physics prose. A long equation written mid-sentence moves onto its own line. */
export function Prose({ text, className = '', as: Tag = 'p' }) {
  if (text === null || text === undefined || text === '') return null;
  const blocks = proseBlocks(text);
  if (!blocks.some((b) => b.type === 'eq')) {
    return (
      <Tag className={`ph-prose ${className}`}>
        <PhysicsText text={text} />
      </Tag>
    );
  }
  return (
    <div className={`ph-prose ph-prose-blocks ${className}`}>
      {groupBlocks(blocks).map((b, i) =>
        b.type === 'eqs' ? (
          <EqGroup key={i} lines={b.lines} />
        ) : (
          <p key={i} className="ph-prose-p">
            {b.segments.map((seg, k) =>
              seg.type === 'math' ? <MathRun key={k} seg={seg} /> : <React.Fragment key={k}>{seg.value}</React.Fragment>
            )}
          </p>
        )
      )}
    </div>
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
        {title && <span><PhysicsText text={title} /></span>}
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
export function WorkingLine({ latex, why, dontMiss, marks, delay = 0 }) {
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
  const forms = boardForms(formula);
  const vis = !compact ? firstVisual([formula.visual_ref, ...(formula.visual_refs || [])]) : null;
  const example = !compact ? formula.board_example : null;
  return (
    <div className={`ph-formula ${compact ? 'is-compact' : ''}`}>
      <div className="ph-formula-top">
        <span className="ph-formula-title"><PhysicsText text={formula.title} /></span>
        <span className="ph-formula-tags">
          {formula.scalar_vector && <Chip>{formula.scalar_vector}</Chip>}
          {String(formula.priority).toUpperCase() === 'HIGH' && <Chip tone="accent">Often asked</Chip>}
        </span>
      </div>
      <div className="ph-formula-eq">
        <MathLine latex={formula.exam_formula_latex} />
      </div>
      {vis && <Figure id={vis} />}
      {forms.length > 0 && (
        <div className="ph-formula-board">
          <span className="ph-label">{forms.length > 1 ? 'Full board forms' : 'Write it in full like this'}</span>
          {forms.map((form, i) => (
            <div key={i} className="ph-boardform">
              {form.label && <span className="ph-boardform-label"><PhysicsText text={form.label} /></span>}
              <MathLine latex={form.formula_latex} />
              {!compact && form.when_required && <Prose text={form.when_required} className="ph-muted" />}
            </div>
          ))}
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
                {row.unit && row.unit !== 'dimensionless' && <span className="ph-symbol-unit"><PhysicsText text={row.unit} /></span>}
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
      {example && (example.question_latex || example.steps) && (
        <BoardExample example={example} prompt="Try the board question, then tap to see it solved" />
      )}
    </div>
  );
}

/** A board-style question with its solution behind a tap: { source_tag, question_latex|question, steps, final_answer_latex|answer }. */
export function BoardExample({ example, prompt = 'Try it, then tap to see the solution', title = 'Board question' }) {
  if (!example) return null;
  const question = example.question_latex || example.question;
  const answer = example.final_answer_latex || example.answer;
  const answerIsLatex = Boolean(example.final_answer_latex);
  return (
    <div className="ph-boardex">
      <div className="ph-boardex-head">
        <GraduationCap size={14} />
        <span className="ph-label">{title}</span>
        {example.source_tag && <Chip>{example.source_tag}</Chip>}
      </div>
      {question && <Prose text={question} className="is-serif ph-boardex-q" />}
      {(example.steps?.length > 0 || answer) && (
        <TapReveal prompt={prompt}>
          <div className="ph-stack">
            <NumberedSteps steps={example.steps} />
            {answer && (
              <div className="ph-result">
                {answerIsLatex ? <MathLine latex={answer} /> : <Prose text={answer} />}
              </div>
            )}
          </div>
        </TapReveal>
      )}
    </div>
  );
}

/** Plain numbered working lines (prose with $…$ maths). */
export function NumberedSteps({ steps }) {
  const list = (Array.isArray(steps) ? steps : steps ? [steps] : []).filter(Boolean);
  if (!list.length) return null;
  return (
    <ol className="ph-nsteps">
      {list.map((t, i) => (
        <li key={i} className="ph-nstep">
          <span className="ph-nstep-n">{i + 1}</span>
          <Prose text={String(t).replace(/^\s*\d+[.)]\s*/, '')} />
        </li>
      ))}
    </ol>
  );
}

/** Wrong vs right, side by side on wide screens and stacked on phones. */
export function WrongRight({ wrong, right, wrongTitle = 'What students write', rightTitle = 'What scores' }) {
  if (!wrong && !right) return null;
  return (
    <div className="ph-wr">
      {wrong && (
        <div className="ph-wr-cell is-wrong">
          <span className="ph-wr-tag">
            <XCircle size={14} /> {wrongTitle}
          </span>
          <Prose text={wrong} />
        </div>
      )}
      {right && (
        <div className="ph-wr-cell is-right">
          <span className="ph-wr-tag">
            <CheckCircle2 size={14} /> {rightTitle}
          </span>
          <Prose text={right} />
        </div>
      )}
    </div>
  );
}

/** Renders a figure (FIG/M/WE, incl. "@n" build-up stages) or, for GRF ids, the graph itself. */
export function Visual({ id, graphMap = {} }) {
  if (!id) return null;
  if (/[-_]GRF\d+/i.test(id)) {
    const g = graphMap[id];
    if (!g) return null;
    return (
      <figure className="ph-figure ph-figure-graph">
        <div className="ph-graph">
          <PhysicsGraphPlot graph={g} compact />
        </div>
        {g.title && <figcaption><PhysicsText text={g.title} /></figcaption>}
      </figure>
    );
  }
  return <Figure id={id} />;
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
