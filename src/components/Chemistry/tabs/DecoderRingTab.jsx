import React, { useState, useMemo } from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import MoleculeSvg from '../MoleculeSvg';
import FormatKeywords from '../FormatKeywords';

/* ═══════════════════════════════════════════════════════════════
   DECODER RING — Clean Minimalist Redesign
   
   • Each test = one card with clear question → deduction flow
   • Positive vs Negative examples in a clean split grid
   • No screaming uppercase headers
   ═══════════════════════════════════════════════════════════════ */

export default function DecoderRingTab({ items = [], isMastery = true }) {
  const [coreOnly, setCoreOnly] = useState(false);

  const filtered = useMemo(() => {
    return items.filter(it => {
      if (!isMastery && it.tier !== 'survival') return false;
      if (coreOnly && !it.isCoreDistinguishingTest) return false;
      return true;
    });
  }, [items, isMastery, coreOnly]);

  return (
    <div className="space-y-6">
      {/* Filter toggle */}
      <div className="flex items-center gap-1 p-0.5 rounded-lg bg-white/[0.03] border border-white/[0.06] w-fit">
        <button
          onClick={() => setCoreOnly(false)}
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all
            ${!coreOnly ? 'bg-white/10 text-white' : 'text-stone-500 hover:text-stone-300'}`}
        >
          All clues ({items.filter(i => isMastery || i.tier === 'survival').length})
        </button>
        <button
          onClick={() => setCoreOnly(true)}
          className={`px-3 py-1.5 rounded-md text-xs font-medium transition-all
            ${coreOnly ? 'bg-white/10 text-white' : 'text-stone-500 hover:text-stone-300'}`}
        >
          Core tests only
        </button>
      </div>

      {/* Test Cards */}
      <div className="space-y-5">
        {filtered.map(item => (
          <div
            key={item.id}
            className="rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-white/[0.12] transition-all overflow-hidden"
          >
            {/* Header: Test name */}
            <div className="px-5 py-3 border-b border-white/[0.04]">
              <h3 className="text-sm font-semibold text-white">{item.testName}</h3>
            </div>

            {/* Clue & Deduction */}
            <div className="px-5 py-4 space-y-3 border-b border-white/[0.04]">
              {/* Exam clue */}
              <div>
                <span className="text-[10px] text-stone-500 block mb-1">Exam clue in question</span>
                <p className="text-[13px] italic text-stone-300 leading-relaxed pl-3 border-l-2 border-blue-500/30">
                  "<FormatKeywords text={item.examPhraseInQuestion} variant="emerald" />"
                </p>
              </div>

              {/* Instant deduction */}
              <div>
                <span className="text-[10px] text-stone-500 block mb-1">Instant deduction</span>
                <p className="text-[13px] font-medium text-blue-300/80 leading-relaxed">
                  <FormatKeywords text={item.instantStructuralDeduction} variant="blue" />
                </p>
              </div>
            </div>

            {/* Split: Positive vs Negative */}
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/[0.04]">
              {/* Positive */}
              <div className="p-4 space-y-2.5">
                <span className="text-[11px] font-medium text-emerald-400/70 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3 h-3" />
                  Positive (gives reaction)
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {item.positiveExamples?.map((pos, idx) => (
                    <div key={idx} className="flex flex-col items-center p-2 rounded-lg bg-white/[0.02] text-center">
                      <div className="w-full h-16 flex items-center justify-center">
                        <MoleculeSvg smiles={pos.smiles} width={100} height={64} darkMode={true} />
                      </div>
                      <span className="text-[10px] text-stone-400 mt-1">{pos.name}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Negative / Trap */}
              <div className="p-4 space-y-2.5">
                <span className="text-[11px] font-medium text-rose-400/70 flex items-center gap-1.5">
                  <XCircle className="w-3 h-3" />
                  Fails test (examiner trap)
                </span>
                <div className="space-y-2">
                  {item.falseTrapExamples?.map((trap, idx) => (
                    <div key={idx} className="flex items-center gap-3 p-2 rounded-lg bg-white/[0.02]">
                      <div className="w-16 h-14 shrink-0 flex items-center justify-center">
                        <MoleculeSvg smiles={trap.smiles} width={80} height={56} darkMode={true} />
                      </div>
                      <div>
                        <span className="text-[11px] text-stone-300 block">{trap.name}</span>
                        <span className="text-[10px] text-stone-500 leading-snug block">
                          <FormatKeywords text={trap.whyItFails} variant="amber" />
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
