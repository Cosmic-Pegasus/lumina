/** Card pieces that maths and physical education share: plain reading, a choice with its reason, marks earned, and a picture the main button moves. */
import React from 'react';
import { marksText } from '../chemistry/chemText';
import { Prose, T, shuffled } from '../maths/MathBits';
import { Driven } from '../maths/visuals/Stages';
import { Choices, Why } from './Answers';

export const Say = ({ children }) => <Prose text={children} className="gd-read" />;
export const Sub = ({ title, children }) => <div className="gd-sub"><h3>{title}</h3>{typeof children === 'string' ? <Say>{children}</Say> : children}</div>;
export const Points = ({ items }) => <ul className="gd-points">{items.map((t, i) => <li key={i}><Prose text={t} /></li>)}</ul>;

/** Marks earned so far, half a mark at a time. */
export function Tally({ earned, total }) {
  const got = Math.round(earned * 2);
  return (
    <div className="mt-tally" role="status">
      <span aria-hidden="true">{Array.from({ length: Math.round(total * 2) }, (_, i) => <i key={i} className={i < got ? 'is-on' : ''} />)}</span>
      {earned >= total ? `All ${marksText(total)}` : earned ? `${marksText(earned).replace(/ marks?$/, '')} of ${marksText(total)}` : marksText(total)}
    </div>
  );
}

/** A part that asks for a choice. Give each option an id and its text; `answer` is the id that is right. */
export function choice({ key = 'ask', label, before, ask, options, answer, seed, after, show = (o) => <T>{o.text}</T> }) {
  const list = seed ? shuffled(options, seed) : options;
  const right = 'ABCDEFG'[list.findIndex((o) => o.id === answer)];
  return {
    key,
    label,
    right,
    node: ({ got, pick }) => (
      <>
        {before}
        <Choices label={ask} options={list} picked={got} right={right} onPick={pick} show={show} />
        <Why picked={got} right={right}>{after}</Why>
      </>
    ),
  };
}

/** A picture as a card of its own: the main button moves it on, and each caption is written beside it. */
export const watch = ({ key, name, picture, words, label = 'Watch it happen', after = [], ...card }) => ({
  key,
  name,
  figFirst: true,
  begin: 1,
  ...card,
  fig: ({ upto }) => <Driven.Provider key={key} value={{ stage: Math.max(0, upto - 1) }}>{picture}</Driven.Provider>,
  parts: [{
    key: 'watch',
    label,
    lines: words.map((w) => ({ w })),
    node: ({ upto, still }) => <ol className="gd-work mt-words">{words.slice(0, upto).map((w, i) => <li key={i} className={i === upto - 1 ? 'is-now' : ''}><div className={still ? '' : 'mt-in'}><Prose text={w} /></div></li>)}</ol>,
  }, ...after],
});

export const only = (...parts) => parts.flat().filter(Boolean);
