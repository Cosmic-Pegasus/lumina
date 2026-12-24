/** What a maths page is made of: the question on squared paper, lines of working, pairs of lines to choose from, and pictures the main button moves. */
import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import { marksText } from '../chemistry/chemText';
import { Help } from '../guided/Answers';
import { choice as anyChoice, only, Points, Say, Sub, Tally, watch } from '../guided/pieces';
import Words from '../guided/Words';
import { turns } from '../lesson/turns';
import { Fit, Prose, T, Tex } from './MathBits';
import { sayMath } from './mathText';
import { printedLength } from '../chemistry/chemText';
import Picture from './visuals/Picture';

export { only, Points, Say, Sub, Tally, watch };

/* KaTeX writes these two as inline colours; pages.css swaps in the right shade for each theme. */
export const paint = (s) => s.replace(/\\piece(?=\{)/g, '\\textcolor{#ff8fab}').replace(/\\partner(?=\{)/g, '\\textcolor{#86b7ff}');
const plain = (s) => s.replace(/\\(?:piece|partner)(?=\{)/g, '');

/** One line of maths. It turns at "=" when there is no room, and only then gets smaller. */
export function Line({ latex, bare = false, size = '' }) {
  return (
    <Fit as="span" least={0.5} className={`mt-ln ${size ? `is-${size}` : ''}`}>
      {(/\\begin\{/.test(latex) ? [String(latex)] : turns(String(latex))).map((p, i) => <span key={i} className={`mt-turn ${/\\quad\s*$/.test(p) ? 'is-gap' : ''}`}><Tex display>{`${i ? '{}' : ''}${(bare ? plain(p) : paint(p)).replace(/\\\s*$/, '')}`}</Tex></span>)}
    </Fit>
  );
}

/** A line is sometimes a sentence with maths in it. Those are set as words, so they can wrap. */
const isSentence = (s) => /^\s*\\text\{[^}]{4,}/.test(s) || (s.match(/\\text\{[^}]*\}/g) || []).some((t) => t.length > 20);
const asWords = (s) => {
  let out = '';
  s.split(/(\\text\{[^{}]*\})/).forEach((p) => {
    if (p.startsWith('\\text{')) out += p.slice(6, -1);
    else if (p.trim()) { const [, a, m, b] = /^(\s|\\ |\\quad|\\,)*(.*?)([\s.,;]|\\quad|\\ )*$/s.exec(p); out += ` ${paint(m.trim()).split(/(?=\\implies)/).map((x) => `$${x.trim()}$`).join(' ')}${(b || '').replace(/\\.*/, '')} `; void a; }
  });
  return out.replace(/ {2,}/g, ' ').replace(/ ([.,;?])/g, '$1').trim();
};

/** Whatever the file gives as LaTeX: a formula, several with gaps between them, or a sentence. */
export function Written({ latex, size }) {
  return [].concat(latex).flatMap((s, k) => {
    const body = String(s).replace(/^\\text\{Evaluate:?\s*\}\s*/, '');
    if (isSentence(body)) return [<p key={k} className="mt-say"><T>{asWords(body)}</T></p>];
    return body.split(/(?:[,;]\s*\\q?quad|\\q?quad\s*(?=\\(?:text|implies)))(?![a-z])\s*/).filter((p) => p.trim()).map((p, i) => <Line key={`${k}-${i}`} latex={p.trim()} size={size} />);
  });
}
export const isWords = (latex) => isSentence(String(latex).replace(/^\\text\{Evaluate:?\s*\}\s*/, ''));

/* ── The question ── */

/** The question, large, on squared paper, as LaTeX or as words. It stays beside the working, the way it does on an answer sheet. */
export function Board({ latex, words, pair, done, children }) {
  return (
    <figure className={`mt-board ${pair ? 'has-pair' : ''}`}>
      <div className="mt-board-q">
        {latex ? <Written latex={latex} size="hero" /> : words}
        <svg viewBox="0 0 300 8" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" vectorEffect="non-scaling-stroke" d="M2 5C60 2 120 6 180 4S270 3 298 5" /></svg>
      </div>
      {pair && (
        <div className={`mt-link ${printedLength(pair.piece_latex) + printedLength(pair.partner_latex) > 12 ? 'is-long' : ''}`}>
          <span className="mt-link-a"><Line latex={pair.piece_latex} /></span>
          <span className="mt-link-arrow">
            <span>{sayMath(pair.arrow || 'differentiate')}</span>
            <svg viewBox="0 0 120 30" aria-hidden="true"><path pathLength="1" d="M4 8C34 26 78 27 108 13" /><path pathLength="1" className="is-tip" d="M97 9L110 12L102 23" /></svg>
          </span>
          <span className="mt-link-b"><Line latex={pair.partner_latex} /></span>
        </div>
      )}
      {done && <div className="mt-board-a"><Written latex={done} size="big" /></div>}
      {children}
    </figure>
  );
}

/* ── Working ── */

const Did = ({ list }) => [].concat(list).map((l, i) => <Written key={i} latex={l} />);

/** What you do, and the line it makes. Once it is all written, the same moves can be read for any question of this kind. */
export function Working({ question, moves, upto, still, general }) {
  const [any, setAny] = useState(false);
  const full = upto >= moves.length;
  return (
    <>
      <div className="mt-again"><Written latex={any ? general : question} size="big" /></div>
      {any && <div className="mt-any gd-inked"><Written latex={general} size="big" /></div>}
      <ol className="gd-work">
        {moves.slice(0, upto).map((m, i) => (
          <li key={i}>
            <p className="gd-do"><Words text={sayMath(m.do)} /></p>
            <div key={any ? 'any' : 'this'} className={still && !any ? '' : 'gd-inked'} style={any ? { animationDelay: `${120 + i * 90}ms` } : undefined}><Did list={any ? m.general_latex : m.example_latex} /></div>
            {!any && m.how_latex && <Help ask={sayMath(m.how)}><Did list={m.how_latex} /></Help>}
          </li>
        ))}
      </ol>
      {full && general && (
        <div className="mt-swap" role="group" aria-label="Show the working for">
          {[['This question', false], ['Any question like it', true]].map(([text, g]) => <button key={text} type="button" aria-pressed={any === g} onClick={() => setAny(g)}>{text}</button>)}
        </div>
      )}
    </>
  );
}

const real = (s) => (s && !/^none\.?$/i.test(s) ? s : null);

/** The answer sheet: each line with its marks. The newest line says why; an older one says so again when it is tapped. */
export function Sheet({ steps, upto, still, question }) {
  const [open, setOpen] = useState(null);
  const now = open?.at === upto ? open.i : still ? -1 : upto - 1;
  return (
    <>
      {question && <div className="mt-again"><Written latex={question} size="big" /></div>}
      <ol className="gd-work mt-sheet">
        {steps.slice(0, upto).map((s, i) => (
          <li key={i} className={i === now ? 'is-now' : ''}>
            <button type="button" aria-expanded={i === now} onClick={() => setOpen({ at: upto, i: i === now ? -1 : i })}>
              <span className={still ? '' : 'gd-inked'}><Written latex={s.board_line_latex} /></span>
              <small>{s.cbse_marks ? `+${marksText(s.cbse_marks).replace(/ marks?$/, '')}` : ''}</small>
              <span className="sr-only">Why?</span>
            </button>
            {i === now && (
              <div className="mt-why">
                <Prose text={s.why_this_move} />
                {real(s.mark_bleed_alert) && <p className="mt-care"><b>Careful.</b> <T>{s.mark_bleed_alert}</T></p>}
              </div>
            )}
          </li>
        ))}
      </ol>
    </>
  );
}

export const Boxed = ({ latex }) => <div className="gd-box"><Written latex={latex} size="big" /></div>;
export const Rule = ({ latex }) => <div className="gd-rule">{[].concat(latex).map((l, i) => <Line key={i} latex={l} size="big" />)}</div>;

/* ── Try it, then look ── */

function Try({ q, a, name, ask, still }) {
  const [open, setOpen] = useState(false);
  const on = open || still;
  return (
    <li>
      {name && <p className="gd-do"><Words text={sayMath(name)} /></p>}
      <Line latex={q} bare={!on} />
      {on
        ? <div className={open ? 'gd-inked' : ''} aria-live="polite">{[].concat(a).map((l, i) => <Line key={i} latex={l} />)}</div>
        : <button type="button" className="gd-cover" onClick={() => setOpen(true)}><Words text={sayMath(ask)} /></button>}
    </li>
  );
}
/** Small questions to answer in your head. Each: { q, a, name }. */
export const Tries = ({ items, ask, still }) => <ul className="mt-tries">{items.map((x, i) => <Try key={i} {...x} ask={x.ask || ask} still={still} />)}</ul>;

/* ── Which line is right? ── */

export const Slip = ({ wrong, right }) => (
  <div className="mt-slip">
    <div><X size={19} aria-label="Wrong" /><span><Written latex={wrong} /></span></div>
    <div><Check size={19} aria-label="Right" /><span><Written latex={right} /></span></div>
  </div>
);

/** A choice whose options may be LaTeX. */
export const choice = (c) => anyChoice({ ...c, show: (o) => (o.latex ? <Written latex={o.latex} /> : <T>{o.text}</T>) });
/** Two lines that look alike. One of them loses marks. */
export const whichLine = (s, { key = 'slip', label = 'Which line is right?', seed, after }) => choice({
  key, label, ask: 'Which line is right?', seed, answer: 'right',
  options: [{ id: 'right', latex: s.right_latex }, { id: 'wrong', latex: s.wrong_latex }],
  after: <><Say>{s.why}</Say>{after}</>,
});

/* ── Pictures ── */

export const isFlow = (v) => v?.component === 'algebra_flow';
export const visualCard = (v, more) => watch({ key: v.id, name: sayMath(v.title), picture: <Picture visual={v} />, words: v.build_up_stages, ...more });

