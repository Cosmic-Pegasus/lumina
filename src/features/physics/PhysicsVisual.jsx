import React from 'react';
import PhysicsDiagram from './diagram/PhysicsDiagram';
import { getDiagramSpec, parseVisualId } from './diagram/registry';

/** True for a drawing (-FIG, -EX, -WE worked example or -M mini visual). Graphs (-GRF) belong to PhysicsGraphPlot. */
export function isDiagramId(id) {
  if (typeof id !== 'string') return false;
  const upper = id.toUpperCase();
  if (/[-_]GRF\d*/.test(upper)) return false;
  return /[-_](Q?FIG|EX|WE|M)\d+/.test(upper);
}

/** True when the drawing for this id exists. */
export const hasPhysicsVisual = (id) => Boolean(id && getDiagramSpec(id));

/** Draws a figure by its id. An id such as "PHY12-CH01-FIG05@2" shows it built up to step 2. */
export default function PhysicsVisual({ id, alt, className = '', step }) {
  const spec = id && getDiagramSpec(id);
  if (!spec) return null;
  return <PhysicsDiagram spec={spec} step={step ?? parseVisualId(id).step} alt={alt} className={className} />;
}
