import React, { useState, useMemo } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import MoleculeSvg from '../MoleculeSvg';

/* ═══════════════════════════════════════════════════════════════
   STRUCTURE VAULT — Clean Minimalist Redesign
   
   • Cards with generous whitespace
   • Molecule front & center, text secondary
   • No wall-of-text anatomy strips — collapsed by default
   • Active recall toggles remain but are cleaner
   ═══════════════════════════════════════════════════════════════ */

export default function StructureVaultTab({ items = [], isMastery = true }) {
  const [category, setCategory] = useState('All');
  const [hideStructures, setHideStructures] = useState(false);
  const [hideNames, setHideNames] = useState(false);
  const [revealed, setRevealed] = useState(new Set());
  const [expanded, setExpanded] = useState(new Set());

  const categories = ['All', 'Trivial Bosses', 'Polyfunctional Numbering Traps', 'Reagent & Derivative Structures'];

  const filtered = useMemo(() => {
    return items.filter(it => {
      if (!isMastery && it.tier !== 'survival') return false;
      if (category !== 'All' && it.vaultCategory !== category) return false;
      return true;
    });
  }, [items, isMastery, category]);

  const reveal = (id) => setRevealed(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });
  const toggle = (id) => setExpanded(p => { const n = new Set(p); n.has(id) ? n.delete(id) : n.add(id); return n; });

  return (
    <div className="space-y-6">
      {/* ── Controls: Category pills + Recall toggles ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        {/* Category pills */}
        <div className="flex flex-wrap gap-1.5">
          {categories.map(c => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all
                ${category === c
                  ? 'bg-white/10 text-white'
                  : 'text-stone-500 hover:text-stone-300 hover:bg-white/[0.04]'
                }`}
            >
              {c === 'All' ? `All (${items.filter(i => isMastery || i.tier === 'survival').length})` : c}
            </button>
          ))}
        </div>

        {/* Active recall toggles */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => { setHideStructures(!hideStructures); setRevealed(new Set()); }}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all border
              ${hideStructures
                ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                : 'text-stone-500 border-white/[0.06] hover:text-stone-300'
              }`}
          >
            {hideStructures ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
            Structures
          </button>
          <button
            onClick={() => { setHideNames(!hideNames); setRevealed(new Set()); }}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-all border
              ${hideNames
                ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                : 'text-stone-500 border-white/[0.06] hover:text-stone-300'
              }`}
          >
            {hideNames ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
            Names
          </button>
        </div>
      </div>

      {/* ── Card Grid ── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map(item => {
          const structureMasked = hideStructures && !revealed.has(item.id + '-s');
          const nameMasked = hideNames && !revealed.has(item.id + '-n');
          const isExpanded = expanded.has(item.id);

          return (
            <div
              key={item.id}
              className="group rounded-xl bg-white/[0.03] border border-white/[0.06] hover:border-white/[0.12] transition-all overflow-hidden"
            >
              {/* Molecule Canvas */}
              <div
                className="relative h-48 flex items-center justify-center bg-stone-950/40 cursor-pointer"
                onClick={() => structureMasked && reveal(item.id + '-s')}
              >
                <div className={`w-full h-full flex items-center justify-center p-4 transition-all duration-300
                  ${structureMasked ? 'blur-lg opacity-20 scale-95' : ''}`}
                >
                  <MoleculeSvg smiles={item.smiles} width={200} height={170} darkMode={true} alt={item.commonName} />
                </div>
                {structureMasked && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="px-3 py-1.5 rounded-lg bg-white/10 text-white/60 text-xs font-medium backdrop-blur-sm">
                      Tap to reveal
                    </span>
                  </div>
                )}
                {/* Mastery badge — tiny, top-right */}
                {item.tier === 'mastery' && (
                  <span className="absolute top-2 right-2 text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400/80">
                    M
                  </span>
                )}
              </div>

              {/* Info Section */}
              <div className="p-4 space-y-2">
                {/* Names */}
                {nameMasked ? (
                  <button
                    onClick={() => reveal(item.id + '-n')}
                    className="text-sm text-white/30 hover:text-white/50 transition-colors"
                  >
                    Tap to reveal name →
                  </button>
                ) : (
                  <div>
                    <h3 className="text-sm font-semibold text-white leading-snug">{item.commonName}</h3>
                    <p className="text-xs font-mono text-stone-500 mt-0.5">{item.iupacName}</p>
                  </div>
                )}

                {/* Functional class & Expandable details row */}
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-stone-500">{item.functionalClass}</span>
                  <button
                    onClick={() => toggle(item.id)}
                    className="text-[11px] text-blue-400/80 hover:text-blue-300 transition-colors font-medium"
                  >
                    {isExpanded ? 'Hide details ↑' : 'Show details ↓'}
                  </button>
                </div>

                {isExpanded && (
                  <div className="pt-2 space-y-2.5 text-[11px] leading-relaxed text-stone-400 border-t border-white/[0.04] animate-fade-in">
                    {/* Color anatomy — compact */}
                    {item.colorAnatomy && (
                      <div className="space-y-1.5">
                        <div className="flex gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-slate-500 mt-1 shrink-0" />
                          <span>{item.colorAnatomy.skeletonSlateGrey}</span>
                        </div>
                        <div className="flex gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-blue-500 mt-1 shrink-0" />
                          <span>{item.colorAnatomy.principalElectricBlue}</span>
                        </div>
                        <div className="flex gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1 shrink-0" />
                          <span>{item.colorAnatomy.reactiveAmberCrimson}</span>
                        </div>
                      </div>
                    )}

                    {/* Exam callouts */}
                    {item.specialVisualCallout && (
                      <p className="text-amber-400/70 leading-relaxed">{item.specialVisualCallout}</p>
                    )}
                    {item.examTrigger && (
                      <p className="text-blue-400/60 leading-relaxed">{item.examTrigger}</p>
                    )}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
