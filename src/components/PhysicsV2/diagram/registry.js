/**
 * Indexes every physics scene spec under src/data/Boards/Physics/diagrams/**.json by id.
 *
 * Step-specific references: "PHY12-CH01-FIG05@2" renders FIG05 built up to step 2,
 * with step-2 elements highlighted. Use this in derivation steps
 * (step_visual_ref) so the figure grows with the derivation.
 */
const SPEC_FILES = import.meta.glob('../../../data/Boards/Physics/diagrams/**/*.json', {
  eager: true,
  import: 'default',
});

const canonical = (s) => String(s || '').trim().toUpperCase().replace(/_/g, '-');

const SPECS = new Map();
Object.values(SPEC_FILES).forEach((spec) => {
  if (spec && typeof spec === 'object' && spec.id && Array.isArray(spec.elements)) {
    SPECS.set(canonical(spec.id), spec);
  }
});

/** "PHY12-CH01-FIG05@2" -> { baseId: "PHY12-CH01-FIG05", step: 2 } */
export function parseVisualId(id) {
  const m = /^(.*?)(?:@(\d+))?$/.exec(String(id || '').trim());
  return { baseId: m[1], step: m[2] != null ? Number(m[2]) : null };
}

export function getDiagramSpec(id) {
  const { baseId } = parseVisualId(id);
  return SPECS.get(canonical(baseId)) || null;
}

export function listDiagramSpecs() {
  return [...SPECS.values()].sort((a, b) => a.id.localeCompare(b.id));
}
