import React, { useState, useMemo } from 'react';
import { AlertTriangle } from 'lucide-react';
import MoleculeSvg from '../MoleculeSvg';

/* ═══════════════════════════════════════════════════════════════
   REAGENT MATRIX — Clean Minimalist Redesign
   
   • Each transformation = one clean horizontal strip
   • Molecule → Arrow → Molecule layout
   • Penalty trap = small crimson note, not a screaming badge
   • No more duplicated gradients and SVG arrows everywhere
   ═══════════════════════════════════════════════════════════════ */

export default function ReagentMatrixTab({ items = [], isMastery = true }) {
  const [filter, setFilter] = useState('All');

  const pills = ['All', 'Selective Oxidizers', 'Selective Reducers', 'Step-Up +1C', 'Step-Down -1C', 'Functional Swaps'];

  const filtered = useMemo(() => {
    return items.filter(it => {
      if (!isMastery && it.tier !== 'survival') return false;
      if (filter !== 'All' && it.filterPill !== filter) return false;
      return true;
    });
  }, [items, isMastery, filter]);

  return (
    <div className="space-y-6">
      {/* Filter pills */}
      <div className="flex flex-wrap gap-1.5">
        {pills.map(p => (
          <button
            key={p}
            onClick={() => setFilter(p)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all
              ${filter === p
                ? 'bg-white/10 text-white'
                : 'text-stone-500 hover:text-stone-300 hover:bg-white/[0.04]'
              }`}
          >
            {p}
          </button>
        ))}
      </div>

      {/* Transformation Cards */}
      <div className="space-y-3">
        {filtered.map(item => {
          const reactant = item.leftColumnReactantSvg || {};
          const arrow = item.centerColumnArrow || {};
          const product = item.rightColumnProductSvg || {};

          return (
            <div
              key={item.id}
              className="rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-white/[0.12] transition-all overflow-hidden"
            >
              {/* Title bar */}
              <div className="px-4 py-2.5 border-b border-white/[0.04] flex items-center justify-between">
                <span className="text-sm font-medium text-white">{item.transformationTitle}</span>
                {item.tier === 'mastery' && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400/80">M</span>
                )}
              </div>

              {/* 3-column transformation */}
              <div className="grid grid-cols-3 items-center gap-0 divide-x divide-white/[0.04]">
                {/* Reactant */}
                <div className="flex flex-col items-center py-4 px-3 text-center">
                  <div className="w-full h-24 flex items-center justify-center">
                    <MoleculeSvg smiles={reactant.representativeSmiles} width={140} height={96} darkMode={true} />
                  </div>
                  <span className="text-xs font-mono text-stone-300 mt-1.5">{reactant.displayFormula}</span>
                  <span className="text-[10px] text-rose-400/70 mt-0.5">{reactant.oldGroupInRed}</span>
                </div>

                {/* Arrow + Reagent */}
                <div className="flex flex-col items-center justify-center py-4 px-3 text-center space-y-2">
                  <span className="text-[11px] font-medium text-blue-300/90 leading-snug px-2">
                    {arrow.reagentPillAbove}
                  </span>

                  {/* Clean arrow */}
                  <div className="flex items-center gap-1 text-stone-500">
                    <span className="w-12 h-px bg-stone-600" />
                    <span className="text-xs">→</span>
                    <span className="w-12 h-px bg-stone-600" />
                  </div>

                  {/* Penalty — subtle */}
                  {arrow.penaltyBadgeBelow && (
                    <span className="text-[10px] text-rose-400/60 leading-tight flex items-start gap-1 max-w-[180px]">
                      <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
                      {arrow.penaltyBadgeBelow}
                    </span>
                  )}
                </div>

                {/* Product */}
                <div className="flex flex-col items-center py-4 px-3 text-center">
                  <div className="w-full h-24 flex items-center justify-center">
                    <MoleculeSvg smiles={product.representativeSmiles} width={140} height={96} darkMode={true} />
                  </div>
                  <span className="text-xs font-mono text-stone-300 mt-1.5">{product.displayFormula}</span>
                  <span className="text-[10px] text-emerald-400/70 mt-0.5">{product.newGroupInGreen}</span>
                </div>
              </div>

              {/* Chemoselectivity note — one quiet line */}
              {item.chemoselectivityNote && (
                <div className="px-4 py-2 border-t border-white/[0.04] text-[11px] text-stone-500 leading-relaxed">
                  {item.chemoselectivityNote}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
