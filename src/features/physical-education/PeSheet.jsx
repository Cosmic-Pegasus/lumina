import React, { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { T } from '../maths/MathBits';
import Words from '../guided/Words';
import { FormulaBox } from './Pieces';
import { formulaName, pagesOf } from './pages';
import { Still } from './visuals/yoga/Figure';
import { Ills } from './visuals/yoga/Pose';
import { POSES } from './visuals/yoga/poses';

/** Everything worth carrying into the exam, each with the page that teaches it. */
export function sheetOf(data) {
  const out = { formulas: [], poses: [], ideas: [] };
  data.stepsByLevel[1].filter((s) => s.kind === 'learn').forEach((s) => pagesOf(s, data).cards.forEach((c, card) => (c.keep || []).forEach((id) => {
    const at = { id, stepId: s.id, level: 1, card };
    if (data.formulas[id]) out.formulas.push({ ...at, name: formulaName(data.formulas[id]), f: data.formulas[id] });
    else if (POSES[id]) out.poses.push({ ...at, name: POSES[id].name, pose: POSES[id] });
    else if (data.cards[id]) out.ideas.push({ ...at, name: data.cards[id].board_heading, line: data.cards[id].plain_line });
  })));
  return out;
}

function Row({ x, hide, onOpen, ask, above, children }) {
  const [seen, setSeen] = useState(false);
  return (
    <li>
      {above}
      <button type="button" className="gd-to" onClick={(e) => onOpen(x, e.currentTarget)}><Words text={x.name} /><ArrowRight size={16} aria-hidden="true" /></button>
      {hide && !seen ? <button type="button" className="gd-cover" onClick={() => setSeen(true)}>{ask}</button> : <div className={hide ? 'gd-inked' : ''}>{children}</div>}
    </li>
  );
}

/** The whole chapter seen from far away. Tapping a name flies to where it is taught. */
export default function PeSheet({ data, onOpen }) {
  const { formulas, poses, ideas } = useMemo(() => sheetOf(data), [data]);
  const [hide, setHide] = useState(0); // counts the tests, so every test starts covered
  const row = (x, more) => ({ key: `${x.id}${hide}`, x, hide: hide > 0, onOpen, ...more });
  const has = [formulas.length && `${formulas.length} formula${formulas.length > 1 ? 's' : ''}`, poses.length && `${poses.length} poses`, `${ideas.length} answers to know`].filter(Boolean);
  return (
    <div className="gd-wr gd-recap gd-sums pe-allsheet">
      <header>
        <h1>Quick sheet</h1>
        <p>{has.join(' and ')}. Tap a name to fly to the page that teaches it.</p>
        <button type="button" className="gd-text-btn" onClick={() => setHide(hide > 0 ? -hide : 1 - hide)}>{hide > 0 ? 'Show everything' : 'Hide the answers and test me'}</button>
      </header>
      {formulas.length > 0 && <section><h2>{formulas.length > 1 ? 'Formulas' : 'The formula'}</h2><ul>{formulas.map((x) => { const { key, ...p } = row(x, { ask: 'Write it, then tap to check' }); return <Row key={key} {...p}><FormulaBox f={x.f} /></Row>; })}</ul></section>}
      {poses.length > 0 && <section><h2>Poses and their illnesses</h2><ul className="pe-posebook">{poses.map((x) => { const { key, ...p } = row(x, { ask: 'Which illnesses?', above: <Still pose={x.pose} /> }); return <Row key={key} {...p}><Ills codes={x.pose.ills} /></Row>; })}</ul></section>}
      <section><h2>Say it like this</h2><ul>{ideas.map((x) => { const { key, ...p } = row(x, { ask: 'Say it aloud, then tap' }); return <Row key={key} {...p}><p className="mt-first"><T>{x.line}</T></p></Row>; })}</ul></section>
    </div>
  );
}
