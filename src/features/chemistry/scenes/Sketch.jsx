/** Figures a chapter brings with it: src/content/chemistry/<chapter>/diagrams/<ID>.json, drawn by the same engine as physics. */
import React, { useState } from 'react';
import PhysicsDiagram from '../../physics/diagram/PhysicsDiagram';

const FILES = import.meta.glob('../../../content/chemistry/*/diagrams/*.json', { eager: true, import: 'default' });
const SPECS = Object.fromEntries(Object.values(FILES).filter((s) => s?.id && Array.isArray(s.elements)).map((s) => [s.id, s]));

export const hasSketch = (id) => Boolean(SPECS[id]);

/** The whole figure, or one part at a time when the file splits it into steps. */
export default function Sketch({ id }) {
  const spec = SPECS[id];
  const last = Math.max(0, ...spec.elements.map((e) => e.step || 0));
  const [step, setStep] = useState(0);
  if (!last) return <PhysicsDiagram spec={spec} />;
  return (
    <div className="ct-sketch">
      <PhysicsDiagram spec={spec} step={step} />
      <button type="button" className="gd-text-btn" onClick={() => setStep(step < last ? step + 1 : 0)}>{step < last ? 'Draw the next part' : 'Draw it again'}</button>
    </div>
  );
}
