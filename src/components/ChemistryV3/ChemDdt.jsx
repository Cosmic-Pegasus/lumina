import React, { useState } from 'react';
import { T } from './ChemBits';
import { AtomLabel, BondLine, drawingsOf } from './organic/Molecule';

/** Three places on DDT, each a lesson of the chapter. `at` is where the ring is drawn. */
const SPOTS = [
  { name: 'Ring chlorine', at: [-71.5, 0, 19], text: 'It sits on an sp² ring carbon. That C–Cl bond is partly double, so this chlorine stays put.' },
  { name: 'The CCl₃ group', at: [69.1, -56, 56], text: 'Three chlorines on one sp³ carbon. Add a strong base and DDT loses one of them as HCl.' },
  { name: 'The middle carbon', at: [73, 0, 20], text: 'Two of its four groups are the same ring, so it is not a chiral centre.' },
];

/** `run` (0–1) is how much of the chapter is done. Each twentieth inks one more bond. */
export default function ChemDdt({ chapterId, run }) {
  const [picked, setPicked] = useState(null);
  const d = drawingsOf(chapterId).molecules.MOL50;
  if (!d) return null;
  const inked = Math.floor(run * d.bonds.length + 1e-6);
  const [x0, y0, x1, y1] = d.box;
  const spot = SPOTS[picked];
  return (
    <section className="cl-ddt" aria-label="The structure of DDT">
      <svg viewBox={`${x0 - 14} ${y0 - 14} ${x1 - x0 + 28} ${y1 - y0 + 28}`} role="img" aria-label={`DDT, with ${inked} of ${d.bonds.length} bonds drawn in`}>
        {spot && <circle className="cl-spot" cx={spot.at[0]} cy={spot.at[1]} r={spot.at[2]} />}
        {d.bonds.map((b, i) => <BondLine key={i} {...b} a={d.atoms[b.a]} b={d.atoms[b.b]} className={i < inked ? 'is-inked' : 'is-pencil'} />)}
        {d.atoms.map((a, i) => (a.t ? <AtomLabel key={i} a={a} /> : null))}
        {SPOTS.map((s, i) => <circle key={s.name} className="cl-hit" cx={s.at[0]} cy={s.at[1]} r={s.at[2]} onClick={() => setPicked(picked === i ? null : i)} />)}
      </svg>
      <div className="cl-ddt-words">
        <div className="om-tags" role="group" aria-label="Parts of the molecule">
          {SPOTS.map((s, i) => <button key={s.name} type="button" aria-pressed={picked === i} onClick={() => setPicked(picked === i ? null : i)}><T>{s.name}</T></button>)}
        </div>
        <p role="status">
          {spot ? <T>{spot.text}</T> : inked ? `${inked} of ${d.bonds.length} bonds drawn. Keep going and you finish the molecule.` : 'This is DDT, one molecule that holds most of the chapter. Your steps ink in its bonds, one by one.'}
        </p>
      </div>
    </section>
  );
}
