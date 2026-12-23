/**
 * "Show first" pages: a real integral comes before any rule, and every move sits beside the line it makes.
 * Rose is the piece you pick, sky is its derivative or, where the arrow says so, what it turns into.
 * The file marks them \piece{} and \partner{}.
 */
import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, Check, Plus, X } from 'lucide-react';
import { printedLength } from '../ChemistryV3/chemText';
import { Disclosure, EASE, Fit, FormulaChips, Label, Prose, Reveal, T, Tex } from './MathBits';

/* KaTeX writes these two as inline colours; maths.css swaps in the right shade for each theme. */
const paint = (s) => s.replace(/\\piece(?=\{)/g, '\\textcolor{#ff8fab}').replace(/\\partner(?=\{)/g, '\\textcolor{#86b7ff}');
const plain = (s) => s.replace(/\\(?:piece|partner)(?=\{)/g, '');

/**
 * "∫… = A − B + C" → ["∫…", "= A", "− B + C"]: the places a line of working may turn on a narrow screen.
 * Never inside a bracket, a fraction or modulus bars, and "+ C" stays with what it follows.
 */
export function turns(latex) {
  const out = [];
  let depth = 0;
  let bars = 0;
  let from = 0;
  let last = '';
  const cut = (i) => { if (latex.slice(from, i).trim()) { out.push(latex.slice(from, i)); from = i; } };
  for (let i = 0; i < latex.length; i += 1) {
    const c = latex[i];
    if (c === '\\') {
      const word = /^\\(?:[a-zA-Z]+|.)/.exec(latex.slice(i))[0];
      if (word === '\\quad' && !depth && !bars) { cut(i + word.length); last = ''; }
      else if (!/^\\(?:left|right|[,;! ])$/.test(word)) last = word;
      i += word.length - 1;
      continue;
    }
    if ('{(['.includes(c)) depth += 1;
    else if ('})]'.includes(c)) depth -= 1;
    else if (c === '|') bars = 1 - bars;
    else if (!depth && !bars && last && (c === '=' || ('+-'.includes(c) && !/^(?:[=+\-(<>]|\\(?:to|cdot|times|int|le|ge|ne|pm|div))$/.test(last) && !/^\+ C\b/.test(latex.slice(i))))) cut(i);
    if (c !== ' ') last = c;
  }
  cut(latex.length);
  return out.length ? out : [latex];
}

export function Line({ latex, bare = false, className = '' }) {
  const parts = turns(latex);
  return (
    <Fit as="span" least={0.55} className={`mx-ln ${className}`}>
      {parts.map((p, i) => <span key={i} className={`mx-turn ${/\\quad\s*$/.test(p) ? 'is-gap' : ''}`}><Tex display>{`${i ? '{}' : ''}${bare ? plain(p) : paint(p)}`}</Tex></span>)}
    </Fit>
  );
}
export const Lines = ({ list, bare }) => [].concat(list).map((l, i) => <Line key={i} latex={l} bare={bare} />);

const INK = { hidden: { clipPath: 'inset(-8px 100% -8px 0)' }, shown: { clipPath: 'inset(-8px 0% -8px 0)' } };
function Ink({ still, children }) {
  const reduce = useReducedMotion();
  return <motion.span className="mx-ink" variants={INK} initial={still || reduce ? false : 'hidden'} animate="shown" transition={{ duration: 0.6, ease: [0.4, 0.1, 0.3, 1] }}>{children}</motion.span>;
}

/* ── The question, and the pair inside it ─────────────────────────────── */

export function Pair({ pair }) {
  const reduce = useReducedMotion();
  const wide = printedLength(plain(pair.piece_latex + pair.partner_latex)) > 11;
  return (
    <div className={`mx-pair ${wide ? 'is-wide' : ''}`}>
      <Line latex={pair.question_latex} className="is-hero" />
      <div className="mx-link">
        <span className="mx-link-a"><Line latex={pair.piece_latex} /></span>
        <span className="mx-link-arrow">
          <span><T plain>{pair.arrow || 'differentiate'}</T></span>
          <motion.i aria-hidden="true" initial={reduce ? false : { clipPath: 'inset(-4px 100% -4px 0)' }} animate={{ clipPath: 'inset(-4px 0% -4px 0)' }} transition={{ duration: 0.6, delay: 0.5, ease: EASE }} />
        </span>
        <motion.span className="mx-link-b" initial={reduce ? false : { opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4, delay: 1, ease: EASE }}><Line latex={pair.partner_latex} /></motion.span>
      </div>
      <Prose text={pair.note} />
    </div>
  );
}

/* ── One move, one line ───────────────────────────────────────────────── */

function Move({ m, i, on, next, general, still }) {
  const [how, setHow] = useState(false);
  return (
    <li className={on ? 'is-on' : next ? 'is-next' : ''}>
      <span className="mx-do"><T plain>{m.do}</T></span>
      <div className="mx-did">
        {on && <Ink key={general ? 'g' : 'e'} still={still}><Lines list={general ? m.general_latex : m.example_latex} /></Ink>}
        {on && !general && m.how_latex && (
          <>
            <button type="button" className="mx-how" aria-expanded={how} onClick={() => setHow(!how)}><Plus size={14} aria-hidden="true" /> <T plain>{m.how}</T></button>
            {how && <div className="mx-how-in"><Lines list={m.how_latex} /></div>}
          </>
        )}
      </div>
      <span className="ev2-sr-only">{on ? '' : `Move ${i + 1}, not written yet`}</span>
    </li>
  );
}

export function Worked({ question, generalQuestion, moves, done = false, after = null }) {
  const reduce = useReducedMotion();
  const [upto, setUpto] = useState(done ? moves.length : 0);
  const [general, setGeneral] = useState(false);
  const list = useRef(null);
  const tapped = useRef(false);
  const full = upto >= moves.length;

  // the new line never hides behind the bottom bar
  useEffect(() => {
    if (!tapped.current) return undefined;
    const t = setTimeout(() => {
      const box = list.current?.parentElement?.getBoundingClientRect();
      if (!box) return;
      const row = list.current.children[upto - 1]?.getBoundingClientRect();
      const by = Math.min(box.bottom - (window.innerHeight - 110), (row?.top ?? 0) - 130);
      if (by > 4) window.scrollBy({ top: by, behavior: reduce ? 'auto' : 'smooth' });
    }, reduce ? 40 : 320);
    return () => clearTimeout(t);
  }, [upto, reduce]);

  return (
    <div className="mx-worked">
      <div className="mx-worked-q"><Line key={general ? 'g' : 'e'} latex={general ? generalQuestion : question} className="is-big" /></div>
      <ol ref={list}>
        {moves.map((m, i) => <Move key={i} i={i} m={m} on={i < upto} next={i === upto} general={general} still={done && !tapped.current} />)}
      </ol>
      {!full && (
        <button type="button" className="mx-write" onClick={() => { tapped.current = true; setUpto(upto + 1); }}>
          {upto ? 'Next line' : 'Write the first line'} <ArrowDown size={16} aria-hidden="true" />
        </button>
      )}
      {full && generalQuestion && (
        <div className="mx-swap" role="group" aria-label="Show the working for">
          {[['This question', false], ['Any question', true]].map(([text, g]) => (
            <button key={text} type="button" aria-pressed={general === g} onClick={() => { tapped.current = true; setGeneral(g); }}>
              {general === g && <motion.i layoutId={reduce ? undefined : `swap-${question}`} className="mx-swap-on" transition={{ duration: 0.28, ease: EASE }} />}
              <span>{text}</span>
            </button>
          ))}
        </div>
      )}
      {full && after && <motion.div className="mx-after" initial={done || reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.4, delay: 0.5 }}>{after}</motion.div>}
    </div>
  );
}

/* ── Find it yourself ─────────────────────────────────────────────────── */

function Looks({ items, ask, done }) {
  const [open, setOpen] = useState(done ? items.map((_, i) => i) : []);
  return (
    <ul className="mx-looks">
      {items.map((l, i) => {
        const on = open.includes(i);
        return (
          <li key={i}>
            <button type="button" className={on ? 'is-on' : ''} aria-expanded={on} onClick={() => setOpen(on ? open.filter((x) => x !== i) : [...open, i])}>
              <Line key={on ? 'on' : 'off'} latex={l.question_latex} bare={!on} />
              <span className="mx-looks-r">{on ? <Ink still={done}><Line latex={l.reveal_latex} /></Ink> : <em><T plain>{ask}</T></em>}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

function NotThis({ n }) {
  return (
    <div className="mx-notthis">
      <Label tone="warn">Looks close, but is not this type</Label>
      <div className="mx-notthis-row">
        <Line latex={n.question_latex} />
        <p className="mx-p">{n.missing_latex && <><Tex>{paint(n.missing_latex)}</Tex> </>}<T>{n.why}</T></p>
      </div>
      <Disclosure label={<T plain>{n.instead}</T>}><Line latex={n.instead_latex} /></Disclosure>
    </div>
  );
}

/* ── The slip, line against line ──────────────────────────────────────── */

export function Slip({ slip }) {
  return (
    <div className="mx-slipcard">
      <div className="is-no"><X size={18} strokeWidth={2.6} aria-label="Wrong" /><span className="mx-slip-l"><Lines list={slip.wrong_latex} /></span></div>
      <div className="is-yes"><Check size={18} strokeWidth={2.6} aria-label="Right" /><span className="mx-slip-l"><Lines list={slip.right_latex} /></span></div>
      <Prose text={slip.why} />
    </div>
  );
}

/* ── A formula: two tiny questions, then the rule they share ──────────── */

export function Mini({ e, done }) {
  const [open, setOpen] = useState(done);
  return (
    <button type="button" className={`mx-mini ${open ? 'is-on' : ''}`} aria-expanded={open} onClick={() => setOpen(!open)}>
      <Label><T plain>{e.label}</T></Label>
      <Line key={open ? 'on' : 'off'} latex={e.question_latex} bare={!open} />
      <span className="mx-mini-a">{open ? <Ink still={done}>{e.answer_latex.map((l, i) => <Line key={i} latex={e.lead === false ? l : `= ${l}`} />)}</Ink> : <em>Try it, then tap</em>}</span>
    </button>
  );
}

export function ShowFormula({ f, recalls, done }) {
  const s = f.show_first;
  return (
    <div className="mx-stack">
      {s.origin && <div className="mx-origin"><Label>{s.origin.title}</Label><Lines list={s.origin.example_latex} /></div>}
      <div className="mx-minis">{s.examples.map((e, i) => <Mini key={i} e={e} done={done} />)}</div>
      <div className="mx-rule"><Label tone="accent">The rule</Label>{s.rule_latex ? <Line latex={s.rule_latex} className="is-big" /> : recalls}</div>
      <Slip slip={s.slip} />
      <Disclosure label="A way to remember it"><div className="mx-stack"><Prose text={f.memory_hook} /><p className="mx-soft"><T>{`Works when: ${f.domain_or_condition}`}</T></p></div></Disclosure>
    </div>
  );
}

/* ── The page ─────────────────────────────────────────────────────────── */

export function showBeats(s, { ids, done }) {
  const ask = s.looks_like_ask || 'Which piece is t?';
  return [
    { label: s.opener ? <T plain>{s.opener}</T> : 'See the pair', node: <Pair pair={s.pair} /> },
    { label: 'Solve it, one line at a time', node: <Worked question={s.pair.question_latex} generalQuestion={s.worked.general_question_latex} moves={s.worked.moves} done={done} /> },
    ...(s.variant ? [{
      label: <T plain>{s.variant.title}</T>,
      node: (
        <div className="mx-stack">
          <Prose text={s.variant.note} />
          <ul className="mx-variant">{s.variant.rows.map((r) => <li key={r.tag}><Label><T plain>{r.tag}</T></Label><Line latex={r.latex} />{r.result_latex && <Line latex={`= ${r.result_latex}`} />}</li>)}</ul>
        </div>
      ),
    }] : []),
    {
      label: 'Same type, different clothes',
      node: (
        <div className="mx-stack">
          <Looks items={s.looks_like} ask={ask} done={done} />
          {s.harder_looks && <Disclosure label="Four harder ones"><Looks items={s.harder_looks} ask={ask} done={done} /></Disclosure>}
          <NotThis n={s.not_this} />
        </div>
      ),
    },
    ...(s.with_limits ? [{ label: 'When there are limits', node: <Worked question={s.with_limits.question_latex} moves={s.with_limits.moves} done={done} /> }] : []),
    ...(s.more || []).map((m) => ({ label: <T plain>{m.label}</T>, node: <Worked question={m.question_latex} moves={m.moves} done={done} /> })),
    { label: 'The common slip', node: <div className="mx-stack"><Slip slip={s.slip} /><FormulaChips ids={ids} /></div> },
  ];
}

/* ── The other kinds of step ──────────────────────────────────────────── */

export const Minis = ({ items, done }) => <div className="mx-minis">{items.map((e, i) => <Mini key={i} e={e} done={done} />)}</div>;

/** A habit, and the line it saves. */
export const SlipRules = ({ items }) => (
  <ol className="mx-sliprules">{items.map((r, i) => <li key={i}><h3 className="mx-h3"><T plain>{r.do}</T></h3><Slip slip={r} /></li>)}</ol>
);

/** Slips you tick off once the right line feels normal. */
export function SlipTicks({ items }) {
  const [ok, setOk] = useState([]);
  return (
    <>
      <ul className="mx-sliprules">
        {items.map(({ slip, cost }, i) => {
          const on = ok.includes(i);
          return (
            <li key={i}>
              <Slip slip={slip} />
              <button type="button" className={`mx-got ${on ? 'is-on' : ''}`} role="checkbox" aria-checked={on} onClick={() => setOk(on ? ok.filter((x) => x !== i) : [...ok, i])}>
                <span className="mx-tick" aria-hidden="true">{on && <Check size={15} strokeWidth={3} />}</span>
                <span>I check for this</span>{cost && <em>{cost}</em>}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mx-soft" role="status">{ok.length === items.length ? 'All of them. Those marks are yours now.' : `${ok.length} of ${items.length} ticked`}</p>
    </>
  );
}

export function SeeDo({ items, done }) {
  const [open, setOpen] = useState(done ? items.map((_, i) => i) : []);
  return (
    <ul className="mx-looks">
      {items.map((r, i) => {
        const on = open.includes(i);
        return (
          <li key={i}>
            <button type="button" className={on ? 'is-on' : ''} aria-expanded={on} onClick={() => setOpen(on ? open.filter((x) => x !== i) : [...open, i])}>
              <Line key={on ? 'on' : 'off'} latex={r.see_latex} bare={!on} />
              <span className="mx-looks-r">{on ? <Ink still={done}><Line latex={`= ${r.do_latex}`} /></Ink> : <em>What do you write?</em>}</span>
            </button>
          </li>
        );
      })}
    </ul>
  );
}

export function LeastLines({ s }) {
  return (
    <div className="mx-least">
      <Line latex={s.question_latex} className="is-big" />
      <Label tone="accent">Write at least this</Label>
      <ol>{s.lines_latex.map((l, i) => <li key={i}><Line latex={l} /></li>)}</ol>
    </div>
  );
}

export const TrapFirst = ({ s }) => (
  <div className="mx-stack">
    <Line latex={s.question_latex} className="is-big" />
    <Reveal prompt="I have my answer"><Slip slip={s} /></Reveal>
  </div>
);

export const Twist = ({ s, done }) => <Worked question={s.question_latex} moves={s.moves} done={done} after={<Prose text={s.lesson} className="is-lead" />} />;

export const TestIt = ({ s }) => (
  <div className="mx-stack">
    <div><Label>Someone wrote</Label><Line latex={s.claim_latex} /></div>
    <Reveal prompt="Test it">
      <div className="mx-stack">
        <div className="mx-test"><Lines list={s.test_latex} /></div>
        <div className="mx-slipcard">
          <div className="is-yes"><Check size={18} strokeWidth={2.6} aria-label="Right" /><span className="mx-slip-l"><Line latex={s.right_latex} /></span></div>
          <Prose text={s.why} />
        </div>
      </div>
    </Reveal>
  </div>
);
