import React, { useState, useMemo } from 'react';
import FormatKeywords from '../FormatKeywords';
import ChemicalLatex from '../ChemicalLatex';

/* ═══════════════════════════════════════════════════════════════
   GIVE REASON BANK — Clean Minimalist Redesign
   
   • Each question = one card with clear Q → A1 + A2 layout
   • +0.5 marks shown as small inline tags, not screaming banners
   • Ranking order quietly sits below when present
   ═══════════════════════════════════════════════════════════════ */

export default function GiveReasonBankTab({ items = [], isMastery = true }) {
  const [topic, setTopic] = useState('All');

  const topics = ['All', 'Boiling Point & Solubility', 'Nucleophilic Reactivity', 'Acidity & pKa', 'Electrophilic Substitution', 'Reagent Logic'];

  const filtered = useMemo(() => {
    return items.filter(it => {
      if (!isMastery && it.tier !== 'survival') return false;
      if (topic !== 'All' && it.topicTag !== topic) return false;
      return true;
    });
  }, [items, isMastery, topic]);

  return (
    <div className="space-y-6">
      {/* Topic pills */}
      <div className="flex flex-wrap gap-1.5">
        {topics.map(t => (
          <button
            key={t}
            onClick={() => setTopic(t)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium transition-all
              ${topic === t
                ? 'bg-white/10 text-white'
                : 'text-stone-500 hover:text-stone-300 hover:bg-white/[0.04]'
              }`}
          >
            {t}
          </button>
        ))}
      </div>

      {/* Question Cards */}
      <div className="space-y-4">
        {filtered.map((item, i) => (
          <div
            key={item.id}
            className="rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-white/[0.12] transition-all overflow-hidden"
          >
            {/* Question */}
            <div className="px-5 py-4 border-b border-white/[0.04]">
              <div className="flex items-start gap-3">
                <span className="text-xs font-mono text-stone-600 mt-0.5 shrink-0">Q{i + 1}</span>
                <p className="text-sm font-medium text-white leading-relaxed">{item.question}</p>
              </div>
              {item.topicTag && (
                <span className="inline-block mt-2 ml-7 text-[10px] text-stone-500">{item.topicTag}</span>
              )}
            </div>

            {/* Answer blocks */}
            <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-white/[0.04]">
              {/* Point 1 */}
              <div className="px-5 py-4">
                <span className="text-[10px] font-medium text-emerald-400/70 mb-2 block">+0.5 mark</span>
                <p className="text-[13px] text-stone-300 leading-relaxed">
                  <FormatKeywords text={item.point1_halfMark} variant="emerald" />
                </p>
              </div>

              {/* Point 2 */}
              <div className="px-5 py-4">
                <span className="text-[10px] font-medium text-blue-400/70 mb-2 block">+0.5 mark</span>
                <p className="text-[13px] text-stone-300 leading-relaxed">
                  <FormatKeywords text={item.point2_halfMark} variant="blue" />
                </p>
              </div>
            </div>

            {/* Ranking order — quiet bottom bar */}
            {item.rankingOrderLatex && (
              <div className="px-5 py-2.5 border-t border-white/[0.04] overflow-x-auto overflow-y-hidden">
                <ChemicalLatex latex={item.rankingOrderLatex} block={true} className="!bg-transparent !px-0 !my-0 !justify-start text-xs text-stone-400" />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
