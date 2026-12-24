/** What a chemistry page is made of: the question, the line for the exam, working one line at a time, and the picture beside them. */
import React, { useState } from 'react';
import { Check, X } from 'lucide-react';
import { Choices, Help, Why } from '../guided/Answers';
import { Note } from '../guided/bits';
import { Eq, Prose, Reaction, T, Tex } from './ChemBits';
import { isGraph, Visual, drawable } from './ChemVisual';
import { isEquation } from './chemInorganic';
import { marksText, sourceLabel, splitGiven, takeMarks } from './chemText';
import { tidyName } from './chemNames';

const LONG = 150;
export const Ask = ({ text, source, marks }) => (
  <>
    <div className={`gd-ask ct-ask ${String(text).replace(/\\text|[${}\\]/g, '').length > LONG ? 'is-long' : ''}`}><Prose text={text} /></div>
    <From source={source} marks={marks} />
  </>
);
const From = ({ source, marks }) => {
  const from = source && sourceLabel(source);
  const say = [marksText(marks), from].filter(Boolean);
  return say.length ? <p className="gd-small"><T>{say.join(', ')}</T></p> : null;
};

export const Say = ({ children, soft }) => <Prose text={children} className={`gd-read ${soft ? 'is-quiet' : ''}`} />;
/** The line to write in the exam, word for word. */
export const Board = ({ title, children }) => <Note title={title}><Prose text={children} className="gd-exact" /></Note>;
/** A short piece under its own small heading. */
export const Sub = ({ title, children }) => <div className="gd-sub"><h3>{title}</h3>{typeof children === 'string' ? <Say>{children}</Say> : children}</div>;

export const Points = ({ items }) => <ul className="gd-points">{[].concat(items).filter(Boolean).map((t, i) => <li key={i}><Prose text={t} /></li>)}</ul>;

/** Steps in order. Each may end in its marks: "(0.5M)". */
export const Numbered = ({ items = [] }) => (
  <ol className="gd-numbered">
    {items.filter(Boolean).map((raw, i) => {
      const { text, marks } = typeof raw === 'string' ? takeMarks(raw) : { text: raw.point_text, marks: raw.cbse_marks };
      return <li key={i}><div><Prose text={text} />{marks ? <small className="gd-marks">{marksText(marks)}</small> : null}</div></li>;
    })}
  </ol>
);

/** An equation reads left to right; anything else is a line of maths. */
export const Written = ({ latex }) => (isEquation(latex) ? <Reaction latex={latex} /> : <Eq latex={latex} />);
export const Rule = ({ latex }) => <div className="gd-rule ct-rule"><Written latex={latex} /></div>;
export const Boxed = ({ latex, text }) => <div className="gd-box ct-box">{latex ? <Written latex={latex} /> : <Prose text={text} />}</div>;

/** Lines of a solution, written one tap at a time. "a < b" becomes one potential to a row, so it fits a phone. */
export const Lines = ({ steps, upto, still }) => (
  <ol className="gd-work">
    {steps.slice(0, upto).map((s, i) => (
      <li key={i}>
        <div className={still ? '' : 'gd-inked'}>{String(s.board_exam_step_latex || '').split(/(?=< E\^)/).map((p) => <Written key={p} latex={p.trim()} />)}</div>
        {s.cbse_marks ? <small className="gd-marks">{marksText(s.cbse_marks)}</small> : null}
      </li>
    ))}
  </ol>
);

export const Given = ({ latex }) => <ul className="gd-given">{splitGiven(latex).map((g, i) => <li key={i}><Tex>{g}</Tex></li>)}</ul>;

export const Symbols = ({ rows = [] }) => (
  <dl className="gd-symbols">
    {rows.map((r, i) => <div key={i}><dt><Tex>{r.sym}</Tex></dt><dd><T>{r.means}</T>{r.unit && !/^unitless$/i.test(r.unit) && <small><T>{r.unit}</T></small>}</dd></div>)}
  </dl>
);

export const Rows = ({ rows }) => (
  <dl className="gd-pairs ct-pairs">{rows.map(([a, b], i) => <div key={i}><dt>{typeof a === 'string' ? <T>{a}</T> : a}</dt><dd>{typeof b === 'string' ? <Prose text={b} /> : b}</dd></div>)}</dl>
);

export const Slip = ({ wrong, right }) => (
  <div className="ct-slip">
    {wrong && <div><X size={19} aria-label="Loses the mark" /><Prose text={wrong} /></div>}
    {right && <div className="is-right"><Check size={19} aria-label="Earns the mark" /><Prose text={right} /></div>}
  </div>
);

/** Formulas used here, folded until they are wanted. */
export function Linked({ ids = [], formulas, noun = 'formula' }) {
  const list = [...new Set(ids)].map((id) => formulas[id]).filter(Boolean);
  if (!list.length) return null;
  return (
    <Help ask={list.length > 1 ? `Need the ${noun}s?` : `Need the ${noun}?`}>
      {list.map((f) => <div key={f.id} className="ct-linked"><p className="gd-small"><T>{f.title}</T></p><Written latex={f.exam_formula_latex} /></div>)}
    </Help>
  );
}

/** A second picture that stays folded. */
export const Peek = ({ id, card, ctx }) => (drawable(id, ctx.data, ctx.level) ? <Help ask={isGraph(id) ? 'See the graph' : 'See the picture'}><Visual id={id} card={card} {...ctx} /></Help> : null);

/** Gives nothing away until it is tapped. */
export function Cover({ ask, children }) {
  const [open, setOpen] = useState(false);
  return open ? <div className="ct-uncovered" aria-live="polite">{children}</div> : <button type="button" className="gd-cover ct-cover" onClick={() => setOpen(true)}>{ask}</button>;
}

/** Two bare axes: draw the curve on your own paper first. */
export const Blank = ({ x, y }) => (
  <figure className="ct-blank">
    <figcaption><T>{y}</T></figcaption>
    <svg viewBox="0 0 440 280" role="img" aria-label="Two empty axes"><path pathLength="1" d="M8 6 V268 H434" /></svg>
    <figcaption><T>{x}</T></figcaption>
  </figure>
);

/* ── Parts that several kinds of page share ── */

/** A part that asks for a choice. The letter is right when it is the one in `right`. */
export const chosen = ({ key = 'ask', label, before, ask, options, right, after, numbered }) => ({
  key,
  label,
  right,
  node: ({ got, pick }) => (
    <>
      {before}
      <Choices label={ask} options={options} picked={got} right={right} onPick={pick} numbered={numbered} show={(o) => <T>{o}</T>} />
      <Why picked={got} right={right}>{after}</Why>
    </>
  ),
});

/** A board question, then its working and answer. */
export function boardParts(x, label = 'As the board asks it') {
  if (!x) return [];
  return [
    { key: 'board', label, node: <Ask text={x.question_latex || x.question} source={x.source_tag} marks={takeMarks(x.source_tag).marks} /> },
    { key: 'worked', label: 'The working', node: <><Numbered items={x.steps} /><Boxed latex={x.final_answer_latex} text={x.answer} /></> },
  ];
}

/** Lines to write one by one, then the boxed answer. */
export const lineParts = (steps, end) => [
  { key: 'lines', label: 'The working', lines: steps, node: ({ upto, still }) => <Lines steps={steps} upto={still ? steps.length : upto} still={still} /> },
  { key: 'end', label: 'The answer', node: end },
];

/** The first of these ids that can be drawn. */
export const firstDrawn = (ids, { data, level }) => (ids || []).find((id) => drawable(id, data, level));
/** A picture for the side of the page, or nothing. */
export const figOf = (id, ctx, card) => (drawable(id, ctx.data, ctx.level) ? { fig: () => <Visual id={id} card={card} {...ctx} /> } : {});
/** Parts of a card, without the empty ones. */
export const only = (...parts) => parts.flat().filter(Boolean);
export { tidyName };
