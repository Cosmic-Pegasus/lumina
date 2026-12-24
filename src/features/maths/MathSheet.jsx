import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { T } from './MathBits';
import Words from '../guided/Words';
import { TIERS, short } from './mathPath';
import { sayMath } from './mathText';
import { statements } from './pages';
import { Line } from './Pieces';

/** Everything worth carrying into the exam, each with the page that teaches it: formulas by level, then the question types. */
export function sheetOf(data) {
  const steps = [1, 2, 3].flatMap((n) => data.stepsByLevel[n]);
  const formulas = steps.filter((s) => s.kind === 'formulas').flatMap((s) => s.payload.map((f, card) => ({ id: short(f.id), stepId: s.id, level: s.levelNum, card, name: sayMath(f.name), latex: statements(f.formula_latex) })));
  const types = steps.filter((s) => s.kind === 'type' || s.kind === 'method').map((s) => {
    const form = s.payload.form;
    const show = s.payload.method?.show_first || form.show_first;
    return { id: s.id, form: form.id, stepId: s.id, level: s.levelNum, card: 0, name: s.friendlyTitle, ask: show.pair.question_latex, first: form.instant_first_move };
  });
  return { formulas, types };
}

const Row = ({ x, hide, onOpen, ask, children, above }) => {
  const [seen, setSeen] = useState(false);
  return (
    <li>
      <button type="button" className="gd-to" onClick={(e) => onOpen(x, e.currentTarget)}><Words text={x.name} /><ArrowRight size={16} aria-hidden="true" /></button>
      {above}
      {hide && !seen ? <button type="button" className="gd-cover" onClick={() => setSeen(true)}>{ask}</button> : <div className={hide ? 'gd-inked' : ''}>{children}</div>}
    </li>
  );
};

/** The whole chapter seen from far away. Tapping a name flies to where it is taught. */
export default function MathSheet({ data, onOpen }) {
  const { formulas, types } = useMemo(() => sheetOf(data), [data]);
  const [hide, setHide] = useState(0); // counts the tests, so every test starts covered
  return (
    <div className="gd-wr gd-recap gd-sums mt-allsheet">
      <header>
        <h1>Formula sheet</h1>
        <p>{formulas.length} formulas and {types.length} question types from {data.meta.chapter_title}. Tap a name to fly to the page that teaches it.</p>
        <button type="button" className="gd-text-btn" onClick={() => setHide(hide > 0 ? -hide : 1 - hide)}>{hide > 0 ? 'Show everything' : 'Hide the answers and test me'}</button>
      </header>
      {TIERS.map((tier, i) => {
        const mine = formulas.filter((f) => f.level === i + 1);
        return mine.length > 0 && (
          <section key={tier}>
            <h2>{data.tiers[tier].name}</h2>
            <ul>{mine.map((f) => <Row key={`${f.id}${hide}`} x={f} hide={hide > 0} onOpen={onOpen} ask="Write it, then tap to check">{f.latex.map((l) => <Line key={l} latex={l} />)}</Row>)}</ul>
          </section>
        );
      })}
      <section>
        <h2>Question types</h2>
        <ul>{types.map((t) => <Row key={`${t.id}${hide}`} x={t} hide={hide > 0} onOpen={onOpen} ask="Say your first move, then tap" above={<Line latex={t.ask} bare={hide > 0} />}><p className="mt-first"><T>{t.first}</T></p></Row>)}</ul>
      </section>
    </div>
  );
}
