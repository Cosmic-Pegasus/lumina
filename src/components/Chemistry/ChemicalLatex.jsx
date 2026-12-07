import React, { useMemo } from 'react';
import katex from 'katex';
import 'katex/dist/katex.min.css';

/**
 * High-precision Chemical & Mathematical LaTeX renderer for Lumina
 * Automatically sanitizes markdown bold-subscript artifacts like *{2} -> _{2}
 */
export function ChemicalLatex({
  latex,
  block = false,
  className = '',
  inline = false
}) {
  const html = useMemo(() => {
    if (!latex || typeof latex !== 'string') return '';
    let clean = latex.trim();
    
    // Strip wrapping $ or $$ if present
    if (clean.startsWith('$$') && clean.endsWith('$$')) {
      clean = clean.slice(2, -2).trim();
    } else if (clean.startsWith('$') && clean.endsWith('$')) {
      clean = clean.slice(1, -1).trim();
    }

    // Fix common markdown bold artifacts: *{2} -> _{2}
    clean = clean.replace(/\*\{/g, '_{');

    try {
      return katex.renderToString(clean, {
        displayMode: block && !inline,
        throwOnError: false,
        trust: true
      });
    } catch (err) {
      console.warn('ChemicalLatex render warning:', err);
      return `<span class="text-rose-400 font-mono text-xs">${clean}</span>`;
    }
  }, [latex, block, inline]);

  if (!latex) return null;

  if (block && !inline) {
    return (
      <div
        className={`chemical-latex-block my-2 overflow-x-auto overflow-y-hidden py-1.5 px-3 rounded-lg bg-black/20 text-stone-100 flex items-center justify-center ${className}`}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    );
  }

  return (
    <span
      className={`chemical-latex-inline inline-block px-1 align-middle text-stone-100 ${className}`}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}

export default ChemicalLatex;
