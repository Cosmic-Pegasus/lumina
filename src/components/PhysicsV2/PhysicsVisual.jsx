import React from 'react';
import PhysicsDiagram from './diagram/PhysicsDiagram';
import { getDiagramSpec, parseVisualId } from './diagram/registry';

// Eagerly index SVG sources as raw markup so CSS variables respond live to .is-paper / dark toggles
const RAW_SVGS = import.meta.glob('../../data/Boards/Physics/svgs/**/*.svg', {
  query: '?raw',
  import: 'default',
  eager: true,
});

// Eagerly index editorial raster images (.webp, .png) by asset URL
const RASTER_IMAGES = import.meta.glob('../../data/Boards/Physics/svgs/**/*.{webp,png}', {
  eager: true,
  import: 'default',
});

function canonicalKey(str) {
  return String(str || '')
    .trim()
    .toUpperCase()
    .replace(/_/g, '-');
}

function extractBaseName(filePath) {
  const file = String(filePath).split('/').pop() || '';
  return file.replace(/\.[^.]+$/, '');
}

const ASSET_REGISTRY = new Map();

Object.entries(RAW_SVGS).forEach(([filePath, svgMarkup]) => {
  const base = extractBaseName(filePath);
  const entry = { type: 'svg', content: svgMarkup, id: base };
  ASSET_REGISTRY.set(base, entry);
  ASSET_REGISTRY.set(canonicalKey(base), entry);
});

Object.entries(RASTER_IMAGES).forEach(([filePath, url]) => {
  const base = extractBaseName(filePath);
  const canonical = canonicalKey(base);
  // Prefer SVG if both exist under same ID; otherwise register raster image
  if (!ASSET_REGISTRY.has(canonical)) {
    const entry = { type: 'image', url, id: base };
    ASSET_REGISTRY.set(base, entry);
    ASSET_REGISTRY.set(canonical, entry);
  }
});

/**
 * Returns true if ID belongs to a diagram/illustration (-FIG, -EX, -WE worked-example or -M mini visual),
 * excluding mathematical plots (-GRF) handled by PhysicsGraphPlot.
 */
export function isDiagramId(id) {
  if (typeof id !== 'string') return false;
  const upper = id.toUpperCase();
  if (/[-_]GRF\d*/.test(upper)) return false;
  return /[-_](FIG|EX|WE|M)\d+/.test(upper);
}

/**
 * Returns true when an inline SVG or raster image exists in the Physics asset bundle for the given ID.
 */
export function hasPhysicsVisual(id) {
  if (!id) return false;
  if (getDiagramSpec(id)) return true;
  const { baseId } = parseVisualId(id);
  return ASSET_REGISTRY.has(baseId) || ASSET_REGISTRY.has(canonicalKey(baseId));
}

export default function PhysicsVisual({ id, alt, className = '', step: stepProp }) {
  if (!id) return null;

  // 1) Computed scene spec (exact geometry) wins over hand-drawn files.
  const spec = getDiagramSpec(id);
  const { baseId, step: idStep } = parseVisualId(id);
  if (spec) {
    return <PhysicsDiagram spec={spec} step={stepProp ?? idStep} alt={alt} className={className} />;
  }

  // 2) Legacy hand-made .svg / raster files.
  const asset = ASSET_REGISTRY.get(baseId) || ASSET_REGISTRY.get(canonicalKey(baseId));

  if (!asset) {
    if (import.meta.env.DEV) {
      return (
        <div className="pv2-well !py-2 !px-3 text-xs text-[var(--faint)] inline-flex items-center gap-2">
          <span>Visual pending:</span>
          <code className="pv2-mono text-[var(--accent)]">{id}</code>
        </div>
      );
    }
    return null;
  }

  if (asset.type === 'svg') {
    return (
      <div
        className={`lumina-physics-svg mx-auto ${className}`.trim()}
        role="figure"
        aria-label={alt || id}
        dangerouslySetInnerHTML={{ __html: asset.content }}
      />
    );
  }

  return (
    <img
      src={asset.url}
      alt={alt || id}
      loading="lazy"
      className={`lumina-physics-img mx-auto ${className}`.trim()}
    />
  );
}

