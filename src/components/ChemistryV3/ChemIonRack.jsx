import React, { useState } from 'react';
import { T } from './ChemBits';

/** The ten 3d ions as they look dissolved in water (NCERT Table 4.8). */
const IONS = [
  ['Sc³⁺', '3d⁰', 0, 'clear', 'colourless'],
  ['Ti³⁺', '3d¹', 1, 'titanium', 'purple'],
  ['V³⁺', '3d²', 2, 'vanadium', 'green'],
  ['Cr³⁺', '3d³', 3, 'violet', 'violet'],
  ['Mn²⁺', '3d⁵', 5, 'pink', 'pink'],
  ['Fe³⁺', '3d⁵', 5, 'iron', 'yellow'],
  ['Co²⁺', '3d⁷', 3, 'cobalt', 'pink'],
  ['Ni²⁺', '3d⁸', 2, 'nickel', 'green'],
  ['Cu²⁺', '3d⁹', 1, 'blue', 'blue'],
  ['Zn²⁺', '3d¹⁰', 0, 'clear', 'colourless'],
];

/** `run` (0–1) is how much of the chapter is done. Every tenth fills one tube. */
export default function ChemIonRack({ run }) {
  const [picked, setPicked] = useState(null);
  const full = Math.floor(run * 10 + 1e-6);
  const ion = IONS[picked];
  return (
    <section className="cl-rack" aria-label="Ten metal ions in water">
      <ol>
        {IONS.map(([name, , , hue, colour], i) => (
          <li key={name}>
            <button type="button" aria-pressed={picked === i} aria-label={`${name}, ${colour}`} onClick={() => setPicked(picked === i ? null : i)}>
              <span className="cl-test" aria-hidden="true"><span className={`hue-${hue}`} style={{ height: i < full ? '80%' : '26%' }} /></span>
              <span className="cl-ion" aria-hidden="true"><T>{name}</T></span>
            </button>
          </li>
        ))}
      </ol>
      <p role="status">
        {ion ? (
          <T>{`${ion[0]} is ${ion[1]}: ${ion[2] ? `${ion[2]} unpaired electron${ion[2] > 1 ? 's' : ''}, so it is ${ion[4]} in water.` : 'no unpaired electron, so it is colourless in water.'}`}</T>
        ) : full ? (
          `${full} of 10 tubes filled. Each tenth of the chapter you finish fills the next.`
        ) : (
          'These are their real colours in water. Tap one, and fill a tube with every tenth you finish.'
        )}
      </p>
    </section>
  );
}
