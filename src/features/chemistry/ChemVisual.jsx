import React from 'react';
import { Disclosure, Eq, Label, Marks, Prose } from './ChemBits';
import ChemGraph from './ChemGraph';
import ChemScene, { CHEM_SCENES } from './scenes';
import { findGraph } from './chemPath';

export const isGraph = (id) => /-GRF\d+$/.test(id || '');

/** A drawing or a graph, whichever the id points to. `card` lets a drawing open on the view that card needs. */
export function Visual({ id, data, level, card }) {
  if (isGraph(id)) {
    const g = findGraph(data, id, level);
    return g ? <ChemGraph graph={g} /> : null;
  }
  return <ChemScene id={id} card={card} />;
}

export const drawable = (id, data, level) => Boolean(id && (isGraph(id) ? findGraph(data, id, level) : CHEM_SCENES[id]));

/** Supporting pictures stay folded so the question keeps the screen. */
export const PictureFold = ({ id, data, level, card, label = 'See the picture' }) =>
  drawable(id, data, level) ? (
    <Disclosure label={isGraph(id) ? 'See the graph' : label}>
      <Visual id={id} data={data} level={level} card={card} />
    </Disclosure>
  ) : null;

/** "Clue 2 of 3", or just the plain name when there is only one. */
export const nth = (name, i, list, alone) => (list.length > 1 ? `${name} ${i + 1} of ${list.length}` : alone);

export const WhenSays = ({ children }) => (
  <div className="ch-says">
    <Label>When the question says</Label>
    {typeof children === 'string' ? <Prose text={children} /> : children}
  </div>
);

export const Line = ({ s }) => (
  <div className="ch-line">
    {/* "E°(Cr) < E°(Fe)": one potential to a row, so it fits a phone */}
    <div className="ch-stack is-tight">{String(s.board_exam_step_latex || "").split(/(?=< E\^)/).map((p) => <Eq key={p} latex={p.trim()} />)}</div>
    <Marks n={s.cbse_marks} />
  </div>
);
