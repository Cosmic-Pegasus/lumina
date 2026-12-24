import React, { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import Words from '../guided/Words';
import { Written } from './Pieces';
import { PHYSICS_TIER_ORDER, PHYSICS_TIER_COPY, buildPhysicsPath } from './physicsPath';

/** Every formula of a chapter with the place where it is taught: { level, step, card, name, latex }. */
export function formulasIn(data) {
  return buildPhysicsPath(data, 'topper').steps
    .filter((s) => s.kind === 'formulas')
    .flatMap((s) => s.payload.formulas.map((f, card) => ({ id: f.id, level: s.levelNum, stepId: s.id, card, name: f.show_first?.name || f.title, latex: [].concat(f.show_first?.rule_latex || f.exam_formula_latex) })));
}

/** The whole chapter seen from far away, as nothing but its formulas. Tapping one flies to where it is taught. */
export default function FormulaSheet({ data, onOpen }) {
  const list = formulasIn(data);
  const [hide, setHide] = useState(false);
  const [seen, setSeen] = useState([]);
  return (
    <div className="gd-wr gd-recap gd-sums">
      <header>
        <h1>Formula sheet</h1>
        <p>{list.length} formulas from {data.meta.chapter_title}. Tap a name to fly to the page that teaches it.</p>
        <button type="button" className="gd-text-btn" onClick={() => { setHide(!hide); setSeen([]); }}>{hide ? 'Show every formula' : 'Hide the formulas and test me'}</button>
      </header>
      {PHYSICS_TIER_ORDER.map((tier, i) => {
        const mine = list.filter((f) => f.level === i + 1);
        return mine.length > 0 && (
          <section key={tier}>
            <h2>{PHYSICS_TIER_COPY[tier].name}</h2>
            <ul>
              {mine.map((f) => (
                <li key={f.id}>
                  <button type="button" className="gd-to" onClick={(e) => onOpen(f, e.currentTarget)}><Words text={f.name} /><ArrowRight size={16} aria-hidden="true" /></button>
                  {hide && !seen.includes(f.id)
                    ? <button type="button" className="gd-cover" onClick={() => setSeen([...seen, f.id])}>Write it, then tap to check</button>
                    : <div className={hide ? 'gd-inked' : ''}>{f.latex.map((l) => <Written key={l} latex={l} />)}</div>}
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
