import React, { useId, useLayoutEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, ChevronDown, Eye, X } from 'lucide-react';
import { SafeInlineMath } from '../../components/LatexText';
import { cleanLatex, displayRows, marksText, printedLength, proseBlocks, segments, sourceLabel, takeMarks } from './chemText';
import { useCalm } from '../../utils/motion';
import PlainWord from './PlainWord';
import { splitWords } from './plainWords';
import { compoundOf, splitCompounds } from './compounds';
import { CompoundName, CompoundShelf, NameText } from './organic/CompoundName';
import { useChapter } from './organic/chapterContext';

const EASE = [0.22, 1, 0.36, 1];

/* ── Text and maths ───────────────────────────────────────────────────── */

export function Tex({ children, display = false }) {
  if (!children) return null;
  const latex = cleanLatex(children);
  const tall = display || /\\frac/.test(latex);
  return <SafeInlineMath math={tall ? `\\displaystyle ${latex}` : latex} />;
}

/** Shrinks a formula just enough to fit its column, so nobody scrolls sideways to read an answer. */
export function Fit({ as: Tag = 'div', className, least = 0.7, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const el = ref.current;
    let width = 0;
    const fit = () => {
      if (el.clientWidth === width) return;
      width = el.clientWidth;
      el.style.fontSize = '';
      const own = parseFloat(getComputedStyle(el).fontSize);
      // brackets and roots do not shrink evenly, so measure again after each step
      for (let k = 1, i = 0; i < 4 && width && k > least && el.scrollWidth > el.clientWidth + 1; i += 1) {
        k = Math.max(least, k * (el.clientWidth / el.scrollWidth) * 0.985);
        el.style.fontSize = `${own * k}px`;
      }
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(el);
    let live = true;
    // the maths font may arrive after the first measurement
    const again = () => { if (live) { width = 0; fit(); } };
    document.fonts?.ready.then(again);
    document.fonts?.addEventListener?.('loadingdone', again);
    return () => { live = false; ro.disconnect(); document.fonts?.removeEventListener?.('loadingdone', again); };
  }, [least]);
  return (
    <Tag ref={ref} className={className} data-fit="">
      {children}
    </Tag>
  );
}

const SUB = '₀₁₂₃₄₅₆₇₈₉₊₋';
const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻';
const JOIN = '\u2060'; // keeps "A–B" and "De-Icing" on one line
const LEVELS = /([₀-₉₊₋]+|[⁰¹²³⁴-⁹⁺⁻]+)/;

/** "CaCl₂" typed with a tiny digit: the serif has no such glyph, so set a real subscript. */
const Levels = ({ children }) =>
  children.replace(/(?<![A-Za-z])([A-Za-z]{1,2}[-–])(?=[A-Za-z])/g, `$1${JOIN}`).split(LEVELS).map((run, i) => {
    if (i % 2 === 0) return run;
    const set = SUB.includes(run[0]) ? SUB : SUP;
    const Tag = set === SUB ? 'sub' : 'sup';
    return <Tag key={i} className="ch-lvl">{[...run].map((c) => '0123456789+−'[set.indexOf(c)]).join('')}</Tag>;
  });

/** Prose. A textbook word in it can be opened for its everyday meaning. */
const Words = ({ children }) => splitWords(children).map((w, i) => (i % 2 ? <PlainWord key={i}>{w}</PlainWord> : w && <Levels key={i}>{w}</Levels>));

const isShort = (s) => s?.type === 'math' && printedLength(s.value) <= 34;

/** A run of text. In an organic chapter each compound it names opens its structure, once per run, right under it. */
function Segs({ list }) {
  const organic = useChapter()?.branch === 'organic';
  const [shelf, setShelf] = useState([]);
  if (!organic) return <Run list={list} say={(s) => <Words>{s}</Words>} />;
  const met = new Set();
  const close = (id) => setShelf((l) => l.filter(([k]) => k !== id));
  const say = (s) => splitCompounds(s).map((x, i) => {
    if (i % 2 === 0) return x && <Words key={i}>{x}</Words>;
    const id = compoundOf(x);
    if (met.has(id)) return <NameText key={i}>{x}</NameText>;
    met.add(id);
    const open = shelf.some(([k]) => k === id);
    return <CompoundName key={i} open={open} onToggle={() => (open ? close(id) : setShelf((l) => [...l, [id, x]]))}>{x}</CompoundName>;
  });
  return <>{Run({ list, say })}{shelf.length > 0 && <CompoundShelf list={shelf} onClose={close} />}</>;
}

function Run({ list, say }) {
  // "x," and "(m)": the mark after a symbol travels with it, never alone onto the next line
  const tail = (i) => (isShort(list[i]) && list[i + 1]?.type === 'text' ? /^(?:[.,;:)?!'’]+|-(?=[a-z]))/.exec(list[i + 1].value)?.[0] || '' : '');
  const head = (i) => (isShort(list[i]) && list[i - 1]?.type === 'text' ? /[(['‘]+$/.exec(list[i - 1].value.slice(tail(i - 2).length))?.[0] || '' : '');
  return list.map((s, i) => {
    if (s.type === 'math') {
      if (printedLength(s.value) > 34) {
        return (
          <Fit key={i} as="span" className="ch-im is-long">
            <Tex>{s.value}</Tex>
          </Fit>
        );
      }
      return (
        <span key={i} className={`ch-im ${printedLength(s.value) <= 14 ? 'is-short' : ''}`}>
          {head(i)}
          <Tex>{s.value}</Tex>
          {tail(i)}
        </span>
      );
    }
    // a full stop left alone on the line after a long equation
    if (s.value.trim() === '.' && list[i - 1]?.type === 'math' && !isShort(list[i - 1])) return null;
    if (s.type === 'strong') return <strong key={i}>{say(s.value)}</strong>;
    return <React.Fragment key={i}>{say(s.value.slice(tail(i - 1).length, s.value.length - head(i + 1).length))}</React.Fragment>;
  });
}

/** Inline chemistry text: words, symbols and formulas in one run. */
export function T({ children }) {
  return <Segs list={segments(children)} />;
}

export function EqRows({ rows }) {
  return (
    <div className="ch-eqs">
      {rows.map((r, i) => (
        <Fit key={i} className="ch-eq">
          {r.type === 'eq' ? <Tex display>{r.latex}</Tex> : <Segs list={r.segments} />}
        </Fit>
      ))}
    </div>
  );
}

/** A board line written in LaTeX: one statement per row. */
export function Eq({ latex, size = '' }) {
  if (!latex) return null;
  return (
    <div className={`ch-eqwrap ${size ? `is-${size}` : ''}`}>
      <EqRows rows={displayRows(latex)} />
    </div>
  );
}

const ARROW = /(?=\\(?:rightarrow|xrightarrow|rightleftharpoons|xrightleftharpoons))/;

/** One row while it stays readable. Only an equation far too long for the column turns the line, at its arrow. */
function OneRow({ latex, parts }) {
  const ref = useRef(null);
  const [turn, setTurn] = useState(false);
  useLayoutEffect(() => {
    const el = ref.current;
    const probe = el.firstChild;
    const measure = () => setTurn(probe.offsetWidth * 0.68 > el.clientWidth);
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    let live = true;
    document.fonts?.ready.then(() => live && measure());
    return () => { live = false; ro.disconnect(); };
  }, []);
  return (
    <div ref={ref} className="ch-rxbox">
      <div className="ch-eq ch-probe" aria-hidden="true"><Tex display>{latex}</Tex></div>
      {turn ? (
        <div className="ch-rx">{parts.map((p, k) => <Fit key={k} className="ch-eq"><Tex display>{p.trim()}</Tex></Fit>)}</div>
      ) : (
        <Fit key="one" className="ch-eq is-row" least={0.68}><Tex display>{latex}</Tex></Fit>
      )}
    </div>
  );
}

/** A chemical equation, read left to right. */
export function Reaction({ latex, hero = false }) {
  if (!latex) return null;
  return (
    <div className={`ch-eqwrap ${hero ? 'is-hero' : ''}`}>
      <div className="ch-eqs">
        {displayRows(latex).map((r, i) => {
          const parts = r.type === 'eq' ? r.latex.split(ARROW) : [];
          if (parts.length < 2 || printedLength(r.latex) < 22) return <EqRows key={i} rows={[r]} />;
          return <OneRow key={i} latex={r.latex} parts={parts} />;
        })}
      </div>
    </div>
  );
}

/** A paragraph. A long equation at the end of a sentence moves to its own row. */
export function Prose({ text, className = '' }) {
  if (!text) return null;
  const points = /^1\. /.test(text) ? text.split(/\s+(?=\d\. )/) : [];
  if (points.length > 1) {
    return (
      <ol className={`ch-prose ch-points ${className}`}>
        {points.map((p, i) => <li key={i}><T>{p.replace(/^\d\. /, '')}</T></li>)}
      </ol>
    );
  }
  const blocks = proseBlocks(text);
  if (blocks.length === 1 && blocks[0].type === 'para') {
    return (
      <p className={`ch-prose ${className}`}>
        <Segs list={blocks[0].segments} />
      </p>
    );
  }
  return (
    <div className={`ch-prose ${className}`}>
      {blocks.map((b, i) => (b.type === 'eq' ? <EqRows key={i} rows={b.rows} /> : <p key={i}><Segs list={b.segments} /></p>))}
    </div>
  );
}

/* ── Small pieces ─────────────────────────────────────────────────────── */

export const Label = ({ children, tone = '' }) => <span className={`ch-label ${tone ? `is-${tone}` : ''}`}>{children}</span>;

export function Marks({ n, lost = false }) {
  const text = marksText(n);
  if (!text) return null;
  return <span className={`ch-marks ${lost ? 'is-lost' : ''}`}>{lost ? `−${text}` : text}</span>;
}

/** A labelled aside: tone "good" (do this), "warn" (don't), or neutral. */
export function Note({ label, tone = '', children }) {
  return (
    <div className={`ch-note ${tone ? `is-${tone}` : ''}`}>
      {label && <Label tone={tone}>{label}</Label>}
      {typeof children === 'string' ? <Prose text={children} /> : children}
    </div>
  );
}

export function Bullets({ items = [] }) {
  return (
    <ul className="ch-bullets">
      {items.filter(Boolean).map((t, i) => (
        <li key={i}>
          <Prose text={t} />
        </li>
      ))}
    </ul>
  );
}

/** The line to write in the exam, word for word. */
export function BoardLine({ label = 'Write it like this', children }) {
  return (
    <div className="ch-boardline">
      {label && <Label tone="accent">{label}</Label>}
      <Prose text={children} />
    </div>
  );
}

/** Numbered working with the marks each line earns. */
export function Working({ steps = [] }) {
  return (
    <ol className="ch-working">
      {steps.map((raw, i) => {
        const { text, marks } = takeMarks(raw);
        return (
          <li key={i}>
            <span className="ch-working-n" aria-hidden="true">{i + 1}</span>
            <Prose text={text} />
            <Marks n={marks} />
          </li>
        );
      })}
    </ol>
  );
}

export const Answer = ({ latex, text }) => (
  <div className="ch-answer">
    <Label tone="good">Answer</Label>
    {latex ? <Eq latex={latex} /> : <Prose text={text} />}
  </div>
);

/** Nothing is given away until the student asks for it. */
export function Reveal({ prompt = 'Show the answer', children }) {
  const reduce = useCalm();
  const [open, setOpen] = useState(false);
  if (!open) {
    return (
      <button type="button" className="ch-reveal" onClick={() => setOpen(true)}>
        <Eye size={16} aria-hidden="true" />
        {prompt}
      </button>
    );
  }
  return (
    <motion.div className="ch-stack" initial={reduce ? false : { opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease: EASE }}>
      {children}
    </motion.div>
  );
}

/** Optional extra, closed by default: linked formulas, symbol tables, graphs. */
export function Disclosure({ label, children, startOpen = false }) {
  const reduce = useCalm();
  const [open, setOpen] = useState(startOpen);
  const id = useId();
  return (
    <div className={`ch-disc ${open ? 'is-open' : ''}`}>
      <button type="button" className="ch-disc-btn" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
        <span>{label}</span>
        <ChevronDown size={16} aria-hidden="true" />
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            id={id}
            className="ch-disc-body"
            initial={reduce ? false : { height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={{ duration: 0.26, ease: EASE }}
          >
            <div className="ch-disc-in">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function WrongRight({ wrong, right }) {
  return (
    <div className="ch-wr">
      {wrong && (
        <div className="is-wrong">
          <span className="ch-wr-tag"><X size={14} strokeWidth={2.6} aria-hidden="true" /> Loses the mark</span>
          <Prose text={wrong} />
        </div>
      )}
      {right && (
        <div className="is-right">
          <span className="ch-wr-tag"><Check size={14} strokeWidth={2.6} aria-hidden="true" /> Earns the mark</span>
          <Prose text={right} />
        </div>
      )}
    </div>
  );
}

/** Question text on its own quiet ground, with where it came from. */
export function Question({ text, source, marks }) {
  return (
    <div className="ch-question">
      <Prose text={text} />
      {(source || marks) && (
        <p className="ch-question-meta">
          {source && <span>{sourceLabel(source)}</span>}
          <Marks n={marks} />
        </p>
      )}
    </div>
  );
}

/** Board question with its worked solution behind a tap. */
export function BoardExample({ example, prompt = 'Try it, then check your working' }) {
  if (!example) return null;
  const marks = takeMarks(example.source_tag).marks;
  return (
    <div className="ch-stack">
      <Question text={example.question_latex || example.question} source={example.source_tag} marks={marks} />
      <Reveal prompt={prompt}>
        <Working steps={example.steps} />
        <Answer latex={example.final_answer_latex} text={example.answer} />
      </Reveal>
    </div>
  );
}

/* ── Formula ──────────────────────────────────────────────────────────── */

export function SymbolTable({ rows = [] }) {
  return (
    <dl className="ch-symbols">
      {rows.map((r, i) => (
        <div key={i}>
          <dt><Tex>{r.sym}</Tex></dt>
          <dd>
            <span><T>{r.means}</T></span>
            <span className="ch-unit">{/^unitless$/i.test(r.unit || '') ? 'no unit' : <T>{r.unit}</T>}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

/** Small version used wherever a step points back to a formula. */
export function FormulaLinks({ ids = [], formulas, noun = 'formula' }) {
  const list = [...new Set(ids)].map((id) => formulas[id]).filter(Boolean);
  if (!list.length) return null;
  return (
    <Disclosure label={list.length > 1 ? `Need the ${noun}s? ${list.length} used here` : `Need the ${noun}?`}>
      <div className="ch-stack">
        {list.map((f) => (
          <div key={f.id} className="ch-flink">
            <Label><T>{f.title}</T></Label>
            <Eq latex={f.exam_formula_latex} />
          </div>
        ))}
      </div>
    </Disclosure>
  );
}
