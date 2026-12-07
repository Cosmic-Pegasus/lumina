import React, { useState } from 'react';
import { AlertTriangle, ArrowRight } from 'lucide-react';
import MoleculeSvg from '../MoleculeSvg';
import ChemicalLatex from '../ChemicalLatex';

/* ═══════════════════════════════════════════════════════════════
   CONVERSIONS & MECHANISMS — Clean Minimalist Redesign
   
   • Two clean sub-views: Conversions | Mechanisms
   • Mechanism stepper: one card per step, spacious
   • Conversion chains: clean start → intermediate → end flow
   • No coral curly arrow SVGs or screaming badges — text suffices
   ═══════════════════════════════════════════════════════════════ */

export default function ConversionsAndMechanismsTab({
  conversionCheatCodes = {},
  boardMechanisms = [],
  isMastery = true
}) {
  const [subView, setSubView] = useState('mechanisms');
  const [convTab, setConvTab] = useState('stepUp');
  const [mechIdx, setMechIdx] = useState(0);

  const stepUp = conversionCheatCodes.stepUpPlusOneCarbon || [];
  const stepDown = conversionCheatCodes.stepDownMinusOneCarbon || [];
  const reset = conversionCheatCodes.aromaticAndProtectionResetButtons || [];

  const mechs = isMastery ? boardMechanisms : boardMechanisms.filter(m => m.tier === 'survival');
  const activeMech = mechs[mechIdx] || mechs[0];

  // Short tab labels for mechanisms
  const mechLabel = (m) => {
    if (!m?.name) return 'Mechanism';
    const n = m.name;
    if (n.includes('HCN')) return 'HCN Addition';
    if (n.includes('Fischer')) return 'Fischer';
    if (n.includes('Aldol')) return 'Aldol';
    if (n.includes('Alcohols') || n.includes('Acetal')) return 'Acetal';
    if (n.includes('Cannizzaro')) return 'Cannizzaro';
    return n.split('(')[0].trim().slice(0, 20);
  };

  return (
    <div className="space-y-6">
      {/* Sub-view toggle */}
      <div className="flex items-center gap-1 p-0.5 rounded-lg bg-white/[0.03] border border-white/[0.06] w-fit">
        <button
          onClick={() => setSubView('mechanisms')}
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all
            ${subView === 'mechanisms' ? 'bg-white/10 text-white' : 'text-stone-500 hover:text-stone-300'}`}
        >
          Mechanisms ({mechs.length})
        </button>
        <button
          onClick={() => setSubView('conversions')}
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all
            ${subView === 'conversions' ? 'bg-white/10 text-white' : 'text-stone-500 hover:text-stone-300'}`}
        >
          Conversions ({stepUp.length + stepDown.length + reset.length})
        </button>
      </div>

      {/* ═══ MECHANISMS ═══ */}
      {subView === 'mechanisms' && activeMech && (
        <div className="space-y-5">
          {/* Mechanism selector */}
          <div className="flex flex-wrap gap-1.5">
            {mechs.map((m, idx) => (
              <button
                key={m.id || idx}
                onClick={() => setMechIdx(idx)}
                className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all
                  ${mechIdx === idx
                    ? 'bg-white/10 text-white'
                    : 'text-stone-500 hover:text-stone-300 hover:bg-white/[0.04]'
                  }`}
              >
                {mechLabel(m)}
              </button>
            ))}
          </div>

          {/* Mechanism title + overall equation */}
          <div className="space-y-2">
            <h2 className="text-base font-semibold text-white leading-snug">{activeMech.name}</h2>
            {activeMech.overallEquationLatex && (
              <div className="overflow-x-auto overflow-y-hidden py-1">
                <ChemicalLatex latex={activeMech.overallEquationLatex} block={true} className="!bg-transparent !px-0 !my-0 !justify-start text-sm" />
              </div>
            )}
          </div>

          {/* Stepper: one card per step */}
          <div className="space-y-4">
            {activeMech.verticalStepperCards?.map((step, sIdx) => {
              const spec = step.centerCanvasSvgSpec || {};
              const charges = spec.explicitPartialCharges || [];
              const arrows = spec.coralCurlyArrowsHexF43F5E || [];

              return (
                <div
                  key={sIdx}
                  className="rounded-xl bg-white/[0.02] border border-white/[0.06] overflow-hidden"
                >
                  {/* Step header */}
                  <div className="px-5 py-2.5 border-b border-white/[0.04] flex items-center justify-between">
                    <span className="text-xs font-medium text-blue-400/80">{step.topLeftPill}</span>
                    {spec.geometryTransition && (
                      <span className="text-[10px] text-stone-500 hidden sm:block max-w-[300px] truncate">
                        {spec.geometryTransition}
                      </span>
                    )}
                  </div>

                  {/* Step equation */}
                  {step.stepEquationLatex && (
                    <div className="px-5 py-2.5 border-b border-white/[0.04] overflow-x-auto overflow-y-hidden">
                      <ChemicalLatex latex={step.stepEquationLatex} block={true} className="!bg-transparent !px-0 !my-0 !justify-start text-xs" />
                    </div>
                  )}

                  {/* Side-by-side molecules */}
                  <div className="grid grid-cols-2 divide-x divide-white/[0.04]">
                    <div className="flex flex-col items-center py-5 px-4 text-center">
                      <span className="text-[10px] text-stone-500 mb-2">Reactant</span>
                      <div className="w-full h-32 flex items-center justify-center">
                        <MoleculeSvg smiles={step.reactantSmiles} width={180} height={130} darkMode={true} />
                      </div>
                    </div>
                    <div className="flex flex-col items-center py-5 px-4 text-center">
                      <span className="text-[10px] text-stone-500 mb-2">Product / Intermediate</span>
                      <div className="w-full h-32 flex items-center justify-center">
                        <MoleculeSvg smiles={step.productOrIntermediateSmiles} width={180} height={130} darkMode={true} />
                      </div>
                    </div>
                  </div>

                  {/* Partial charges */}
                  {charges.length > 0 && (
                    <div className="px-5 py-2.5 border-t border-white/[0.04] flex flex-wrap gap-2">
                      {charges.map((c, ci) => (
                        <span key={ci} className="text-[10px] text-amber-400/60 px-2 py-0.5 rounded bg-amber-500/[0.06]">
                          {c}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Electron flow steps — text-based, clean */}
                  {arrows.length > 0 && (
                    <div className="px-5 py-3 border-t border-white/[0.04] space-y-1.5">
                      <span className="text-[10px] text-stone-500 block">Electron flow</span>
                      {arrows.map((a, ai) => (
                        <div key={ai} className="flex items-center gap-2 text-[11px] text-stone-400">
                          <span className="w-4 h-4 rounded-full bg-rose-500/10 text-rose-400 text-[9px] flex items-center justify-center font-mono shrink-0">
                            {a.arrowOrder}
                          </span>
                          <span>{a.source}</span>
                          <span className="text-rose-400/60">→</span>
                          <span>{a.target}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Examiner keyword */}
                  {step.bottomStripExaminerKeyword && (
                    <div className="px-5 py-2.5 border-t border-white/[0.04] bg-emerald-500/[0.03]">
                      <p className="text-[11px] text-emerald-400/70 leading-relaxed">
                        <span className="font-medium">Marking keyword: </span>
                        {step.bottomStripExaminerKeyword}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ═══ CONVERSIONS ═══ */}
      {subView === 'conversions' && (
        <div className="space-y-5">
          {/* Conversion sub-tabs */}
          <div className="flex flex-wrap gap-1.5">
            <button
              onClick={() => setConvTab('stepUp')}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all
                ${convTab === 'stepUp' ? 'bg-white/10 text-white' : 'text-stone-500 hover:text-stone-300 hover:bg-white/[0.04]'}`}
            >
              Step-Up +1C ({stepUp.length})
            </button>
            <button
              onClick={() => setConvTab('stepDown')}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all
                ${convTab === 'stepDown' ? 'bg-white/10 text-white' : 'text-stone-500 hover:text-stone-300 hover:bg-white/[0.04]'}`}
            >
              Step-Down -1C ({stepDown.length})
            </button>
            <button
              onClick={() => setConvTab('reset')}
              className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all
                ${convTab === 'reset' ? 'bg-white/10 text-white' : 'text-stone-500 hover:text-stone-300 hover:bg-white/[0.04]'}`}
            >
              Resets ({reset.length})
            </button>
          </div>

          {/* Conversion cards */}
          <div className="space-y-4">
            {(convTab === 'stepUp' ? stepUp : convTab === 'stepDown' ? stepDown : reset).map(item => (
              <div
                key={item.id}
                className="rounded-xl bg-white/[0.02] border border-white/[0.06] overflow-hidden"
              >
                {/* Title */}
                <div className="px-5 py-3 border-b border-white/[0.04]">
                  <h3 className="text-sm font-medium text-white">{item.title}</h3>
                </div>

                {/* Pathway equation */}
                {item.pathwayLatex && (
                  <div className="px-5 py-2.5 border-b border-white/[0.04] overflow-x-auto overflow-y-hidden">
                    <ChemicalLatex latex={item.pathwayLatex} block={true} className="!bg-transparent !px-0 !my-0 !justify-start text-xs" />
                  </div>
                )}

                {/* Molecule chain: start → intermediate → end */}
                <div className={`grid ${item.intermediateSmiles ? 'grid-cols-3' : 'grid-cols-2'} divide-x divide-white/[0.04]`}>
                  <div className="flex flex-col items-center py-4 px-3 text-center">
                    <span className="text-[10px] text-stone-500 mb-1">Start</span>
                    <div className="w-full h-24 flex items-center justify-center">
                      <MoleculeSvg smiles={item.startSmiles} width={130} height={96} darkMode={true} />
                    </div>
                  </div>

                  {item.intermediateSmiles && (
                    <div className="flex flex-col items-center py-4 px-3 text-center">
                      <span className="text-[10px] text-blue-400/60 mb-1">Intermediate</span>
                      <div className="w-full h-24 flex items-center justify-center">
                        <MoleculeSvg smiles={item.intermediateSmiles} width={130} height={96} darkMode={true} />
                      </div>
                    </div>
                  )}

                  <div className="flex flex-col items-center py-4 px-3 text-center">
                    <span className="text-[10px] text-emerald-400/60 mb-1">Product</span>
                    <div className="w-full h-24 flex items-center justify-center">
                      <MoleculeSvg smiles={item.endSmiles} width={130} height={96} darkMode={true} />
                    </div>
                  </div>
                </div>

                {/* Penalty / Exception */}
                {(item.penaltyBadge || item.exceptionTrap) && (
                  <div className="px-5 py-2.5 border-t border-white/[0.04]">
                    <p className="text-[11px] text-rose-400/60 flex items-start gap-1.5 leading-relaxed">
                      <AlertTriangle className="w-3 h-3 shrink-0 mt-0.5" />
                      {item.penaltyBadge || item.exceptionTrap}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
