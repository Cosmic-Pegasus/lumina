import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { T, Tex } from '../ChemistryV3/ChemBits';

/** One real idea from Solutions, shown the way each level teaches it. */
const LEVELS = [
  {
    name: 'Foundation',
    promise: 'Learn it. Enough for a safe pass.',
    kind: 'The formula',
    eq: '\\Delta T_f = i\\,K_f\\,m',
    text: 'Salt lowers the freezing point of water. The factor $i$ counts the particles: one $\\mathrm{CaCl_2}$ splits into three ions, so $i = 3$.',
  },
  {
    name: 'Board-ready',
    promise: 'Use it. Pick the right method and show every line.',
    kind: 'The board question',
    ask: 'Find the freezing point of 500 g of water with 11.1 g of $\\mathrm{CaCl_2}$ dissolved in it.',
    eq: '\\Delta T_f = 3 \\times 1.86 \\times 0.20 = 1.116\\ \\mathrm{K}',
    text: 'So the solution freezes at $273.15 - 1.116 = 272.03\\ \\mathrm{K}$.',
  },
  {
    name: 'Topper',
    promise: 'Beat the trap. Win the last few marks.',
    kind: 'The trap',
    ask: 'Which freezes lowest: 1% $\\mathrm{NaCl}$, 1% $\\mathrm{CaCl_2}$ or 1% $\\mathrm{KCl}$?',
    eq: '\\frac{i}{M_2}:\\quad \\frac{2}{58.5} > \\frac{3}{111} > \\frac{2}{74.5}',
    text: 'It is $\\mathrm{NaCl}$. $\\mathrm{CaCl_2}$ has the bigger $i$, but each gram holds fewer particles.',
  },
];

export default function ThreeLevels() {
  const [at, setAt] = useState(0);
  const l = LEVELS[at];

  const onKeyDown = (e) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const next = (at + step + LEVELS.length) % LEVELS.length;
    setAt(next);
    document.getElementById(`level-tab-${next}`)?.focus();
  };

  return (
    <div className="lv">
      <div className="lv-tabs" role="tablist" aria-label="The three levels" aria-orientation="vertical" onKeyDown={onKeyDown}>
        {LEVELS.map((x, i) => (
          <button key={x.name} id={`level-tab-${i}`} type="button" role="tab" aria-selected={i === at} aria-controls="level-panel" tabIndex={i === at ? 0 : -1} onClick={() => setAt(i)}>
            <span className="lv-n">{i + 1}</span>
            <span>
              <strong>{x.name}</strong>
              <em>{x.promise}</em>
            </span>
          </button>
        ))}
      </div>

      <div id="level-panel" className="lv-panel" role="tabpanel" aria-labelledby={`level-tab-${at}`}>
        <div key={at} className="lv-card">
          <p className="lv-kind">{l.kind}</p>
          {l.ask && <p className="lv-ask"><T>{l.ask}</T></p>}
          <div className="lv-eq"><Tex display>{l.eq}</Tex></div>
          <p className="lv-text"><T>{l.text}</T></p>
        </div>
        <Link to="/subjects/chemistry/chapters/solutions/notes" className="lm-link">
          From the Solutions chapter <ArrowRight size={16} />
        </Link>
      </div>
    </div>
  );
}
