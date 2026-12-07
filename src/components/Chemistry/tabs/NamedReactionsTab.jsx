import React, { useState } from 'react';
import { AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import MoleculeSvg from '../MoleculeSvg';
import ChemicalLatex from '../ChemicalLatex';

/* ═══════════════════════════════════════════════════════════════
   NAMED REACTIONS & CLASHES — Clean Minimalist Redesign
   
   • Each reaction = one focused card
   • Molecule transform + equation + one penalty note
   • Battle cards only visible in mastery mode, as a small section
   ═══════════════════════════════════════════════════════════════ */

export default function NamedReactionsTab({
  namedReactions = [],
  battleCards = [],
  isMastery = true
}) {
  const [view, setView] = useState('reactions');
  const filtered = isMastery ? namedReactions : namedReactions.filter(r => r.tier === 'survival');
  const showBattle = isMastery && battleCards.length > 0;

  return (
    <div className="space-y-8">
      {/* View toggle — only show if mastery unlocks battle cards */}
      {showBattle && (
        <div className="flex items-center gap-1 p-0.5 rounded-lg bg-white/[0.03] border border-white/[0.06] w-fit">
          <button
            onClick={() => setView('reactions')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all
              ${view === 'reactions' ? 'bg-white/10 text-white' : 'text-stone-500 hover:text-stone-300'}`}
          >
            Named Reactions ({filtered.length})
          </button>
          <button
            onClick={() => setView('clashes')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all
              ${view === 'clashes' ? 'bg-white/10 text-white' : 'text-stone-500 hover:text-stone-300'}`}
          >
            Selectivity Clashes ({battleCards.length})
          </button>
        </div>
      )}

      {/* ── Named Reactions ── */}
      {view === 'reactions' && (
        <div className="space-y-4">
          {filtered.map((r, i) => {
            const reactant = r.reactant || {};
            const product = r.product || {};

            return (
              <div
                key={r.id}
                className="rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-white/[0.12] transition-all overflow-hidden"
              >
                {/* Header */}
                <div className="px-5 py-3 border-b border-white/[0.04] flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono text-stone-600 w-5">{String(i + 1).padStart(2, '0')}</span>
                    <h3 className="text-sm font-semibold text-white">{r.name}</h3>
                  </div>
                  {r.tier === 'mastery' && (
                    <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/15 text-amber-400/80">M</span>
                  )}
                </div>

                {/* Transformation strip */}
                <div className="grid grid-cols-3 items-center divide-x divide-white/[0.04]">
                  <div className="flex flex-col items-center py-5 px-3 text-center">
                    <div className="w-full h-24 flex items-center justify-center">
                      <MoleculeSvg smiles={reactant.representativeSmiles} width={140} height={96} darkMode={true} />
                    </div>
                    <span className="text-xs font-mono text-stone-300 mt-1.5">{reactant.displayFormula}</span>
                  </div>

                  <div className="flex flex-col items-center justify-center py-5 px-3 text-center space-y-1.5">
                    <span className="text-[11px] font-medium text-blue-300/80 leading-snug">{r.reagentsOverArrow}</span>
                    <span className="text-stone-600">→</span>
                    {r.conditionsBelowArrow && (
                      <span className="text-[10px] text-stone-500">{r.conditionsBelowArrow}</span>
                    )}
                  </div>

                  <div className="flex flex-col items-center py-5 px-3 text-center">
                    <div className="w-full h-24 flex items-center justify-center">
                      <MoleculeSvg smiles={product.representativeSmiles} width={140} height={96} darkMode={true} />
                    </div>
                    <span className="text-xs font-mono text-stone-300 mt-1.5">{product.displayFormula}</span>
                  </div>
                </div>

                {/* Equation + trap — compact footer */}
                <div className="px-5 py-3 border-t border-white/[0.04] space-y-2">
                  {r.equationLatex && (
                    <div className="overflow-x-auto overflow-y-hidden py-1">
                      <ChemicalLatex latex={r.equationLatex} block={true} className="!bg-transparent !px-0 !my-0 !justify-start text-sm" />
                    </div>
                  )}
                  {r.redPenPenaltyBadge && (
                    <p className="text-[11px] text-rose-400/70 flex items-start gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      {r.redPenPenaltyBadge}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ── Chemoselectivity Clashes ── */}
      {view === 'clashes' && showBattle && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {battleCards.map(card => (
            <div
              key={card.id}
              className="rounded-xl bg-white/[0.02] border border-white/[0.06] overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-white/[0.04]">
                <h3 className="text-sm font-semibold text-white leading-snug">{card.clashTitle}</h3>
              </div>

              {/* Test molecule */}
              {card.exampleMoleculeSmiles && (
                <div className="h-32 flex items-center justify-center bg-stone-950/30 border-b border-white/[0.04]">
                  <MoleculeSvg smiles={card.exampleMoleculeSmiles} width={160} height={120} darkMode={true} />
                </div>
              )}

              {/* Decision rules */}
              <div className="p-4 space-y-3">
                {card.decisionRule?.map((rule, idx) => (
                  <div key={idx} className="space-y-1.5 text-[11px]">
                    <p className="text-stone-400 font-medium">{rule.substrateCondition}</p>
                    <div className="flex items-start gap-1.5 text-emerald-400/80">
                      <CheckCircle2 className="w-3 h-3 shrink-0 mt-0.5" />
                      <span>{rule.winningReagent}</span>
                    </div>
                    <div className="flex items-start gap-1.5 text-rose-400/60">
                      <XCircle className="w-3 h-3 shrink-0 mt-0.5" />
                      <span>{rule.losingReagentPenalty}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
