import React, { useMemo } from 'react';
import OCL from 'openchemlib';

/**
 * Publication-grade 2D Molecular Structure SVG renderer
 * using OpenChemLib from SMILES strings.
 */
export default function MoleculeSvg({
  smiles,
  width = 220,
  height = 180,
  className = '',
  darkMode = true,
  alt = 'Chemical Structure'
}) {
  const svgResult = useMemo(() => {
    if (!smiles || typeof smiles !== 'string') {
      return { ok: false, error: 'No SMILES provided' };
    }

    try {
      // 1. Sanitize common Nitro SMILES variants
      let cleanSmiles = smiles
        .trim()
        .replace(/\[N\+\]\(https[^\)]+\)\[O\-\]/g, '[N+](=O)[O-]')
        .replace(/N\+\[O\-\]/g, '[N+](=O)[O-]');

      // 2. Parse SMILES via OpenChemLib
      const mol = OCL.Molecule.fromSmiles(cleanSmiles);
      if (!mol) {
        return { ok: false, error: 'Could not parse SMILES' };
      }

      // Generate unique ID for CSS isolation
      const id = 'mol_' + Math.random().toString(36).substring(2, 9);

      // 3. Generate SVG with autoCrop and no chiral noise
      let svg = mol.toSVG(width, height, id, {
        autoCrop: true,
        suppressChiralText: true,
        factorTextSize: 1.15
      });

      if (!svg) {
        return { ok: false, error: 'SVG generation failed' };
      }

      // Make SVG responsive
      svg = svg
        .replace(/width="[^"]+"/, 'width="100%"')
        .replace(/height="[^"]+"/, 'height="100%"');

      // 4. Color adaptation for Dark vs Light mode
      if (darkMode) {
        // Skeletal bonds: Slate-100 / Zinc-200 with clear stroke width
        svg = svg.replaceAll('stroke="rgb(0,0,0)"', 'stroke="#E2E8F0" stroke-width="1.8"');
        svg = svg.replaceAll('fill="rgb(0,0,0)"', 'fill="#F8FAFC"');
        // Heteroatoms
        svg = svg.replaceAll('fill="rgb(255,13,13)"', 'fill="#F87171" font-weight="bold"'); // Oxygen: Vibrant Coral/Red
        svg = svg.replaceAll('fill="rgb(0,0,255)"', 'fill="#60A5FA" font-weight="bold"');   // Nitrogen: Electric Blue
        svg = svg.replaceAll('fill="rgb(48,80,248)"', 'fill="#60A5FA" font-weight="bold"'); // Nitrogen alt
        svg = svg.replaceAll('fill="rgb(0,200,0)"', 'fill="#34D399" font-weight="bold"');   // Chlorine: Mint Green
        svg = svg.replaceAll('fill="rgb(165,42,42)"', 'fill="#FB923C" font-weight="bold"'); // Bromine: Amber
      } else {
        svg = svg.replaceAll('stroke="rgb(0,0,0)"', 'stroke="#1E293B" stroke-width="1.8"');
        svg = svg.replaceAll('fill="rgb(0,0,0)"', 'fill="#0F172A"');
        svg = svg.replaceAll('fill="rgb(255,13,13)"', 'fill="#DC2626" font-weight="bold"');
        svg = svg.replaceAll('fill="rgb(0,0,255)"', 'fill="#2563EB" font-weight="bold"');
      }

      return { ok: true, svg };
    } catch (err) {
      console.warn('MoleculeSvg error for:', smiles, err);
      return { ok: false, error: err.message };
    }
  }, [smiles, width, height, darkMode]);

  if (!svgResult.ok) {
    return (
      <div
        className={`flex items-center justify-center p-3 text-xs text-stone-500 bg-stone-900/30 rounded border border-dashed border-stone-800 ${className}`}
        style={{ minHeight: height, minWidth: width }}
      >
        <span className="font-mono text-center truncate max-w-full px-2" title={smiles}>
          {smiles || 'No Structure'}
        </span>
      </div>
    );
  }

  return (
    <div
      className={`molecule-svg-container relative flex items-center justify-center select-none overflow-hidden ${className}`}
      style={{ width: '100%', height: '100%', minHeight: Math.min(height, 140) }}
      title={alt || smiles}
      dangerouslySetInnerHTML={{ __html: svgResult.svg }}
    />
  );
}
