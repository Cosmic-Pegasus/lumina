import React, { useState, useMemo, lazy, Suspense } from 'react';
import { Shield, Flame, Atom, Layers, FlaskConical, HelpCircle, Compass, GitBranch } from 'lucide-react';
import defaultChapterData from '../../data/Boards/Chemistry/organic/aldehydesKetonesAcidsData.json';

// Lazy-load tab components for code-splitting
const StructureVaultTab = lazy(() => import('./tabs/StructureVaultTab'));
const ReagentMatrixTab = lazy(() => import('./tabs/ReagentMatrixTab'));
const NamedReactionsTab = lazy(() => import('./tabs/NamedReactionsTab'));
const GiveReasonBankTab = lazy(() => import('./tabs/GiveReasonBankTab'));
const DecoderRingTab = lazy(() => import('./tabs/DecoderRingTab'));
const ConversionsAndMechanismsTab = lazy(() => import('./tabs/ConversionsAndMechanismsTab'));

/* ── tiny loading placeholder ── */
const TabLoader = () => (
  <div className="flex items-center justify-center py-32">
    <div className="w-6 h-6 border-2 border-white/10 border-t-blue-400 rounded-full animate-spin" />
  </div>
);

/* ═══════════════════════════════════════════════════════════════
   ORGANIC CHAPTER EXPLORER — Clean Minimalist Redesign
   
   Design principles:
   • Maximum breathing room, minimum chrome
   • Progressive disclosure — show only what's needed
   • Calm dark palette, no badge spam
   • Single-line sticky header that doesn't eat the viewport
   ═══════════════════════════════════════════════════════════════ */

export default function OrganicChapterExplorer({ content }) {
  // ── Resolve unified data ──
  const data = useMemo(() => {
    if (content && typeof content === 'object' && !Array.isArray(content) &&
        (content.structureVault || content.namedReactions || content.reagentMatrix)) {
      return content;
    }
    if (Array.isArray(content)) {
      const u = { chapterMeta: {}, structureVault: [], namedReactions: [], chemoselectivityBattleCards: [], reagentMatrix: [], giveReasonBank: [], decoderRingClues: [], conversionCheatCodes: {}, boardMechanisms: [] };
      for (const b of content) {
        const p = b.payload || b;
        if (p.chapterMeta) u.chapterMeta = { ...u.chapterMeta, ...p.chapterMeta };
        if (p.structureVault) u.structureVault.push(...p.structureVault);
        if (p.namedReactions) u.namedReactions.push(...p.namedReactions);
        if (p.chemoselectivityBattleCards) u.chemoselectivityBattleCards.push(...p.chemoselectivityBattleCards);
        if (p.reagentMatrix) u.reagentMatrix.push(...p.reagentMatrix);
        if (p.giveReasonBank) u.giveReasonBank.push(...p.giveReasonBank);
        if (p.decoderRingClues) u.decoderRingClues.push(...p.decoderRingClues);
        if (p.conversionCheatCodes) u.conversionCheatCodes = { ...u.conversionCheatCodes, ...p.conversionCheatCodes };
        if (p.boardMechanisms) u.boardMechanisms.push(...p.boardMechanisms);
      }
      return u;
    }
    return defaultChapterData;
  }, [content]);

  // ── Mode: survival | mastery ──
  const [mode, setMode] = useState(() => {
    try { return localStorage.getItem('lumina_akca_mode') || 'survival'; } catch { return 'survival'; }
  });
  const isMastery = mode === 'mastery';
  const toggleMode = () => {
    const next = isMastery ? 'survival' : 'mastery';
    setMode(next);
    try { localStorage.setItem('lumina_akca_mode', next); } catch {}
  };

  // ── Active tab ──
  const [activeTab, setActiveTab] = useState('structure-vault');

  const tabs = [
    { id: 'structure-vault',        label: 'Structures',             icon: Atom },
    { id: 'reagent-matrix',         label: 'Reagents',               icon: Layers },
    { id: 'named-reactions',        label: 'Named Reactions',        icon: FlaskConical },
    { id: 'give-reasons',           label: 'Give Reasons',           icon: HelpCircle },
    { id: 'decoder-ring',           label: 'Decoder Ring',           icon: Compass },
    { id: 'conversions-mechanisms', label: 'Conversions',            icon: GitBranch },
  ];

  return (
    <div className="w-full min-h-screen text-stone-200 pb-20">

      {/* ═══ STICKY HEADER — compact, single-purpose ═══ */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-stone-950/90 border-b border-white/[0.06]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">

          {/* Row 1: Title + Mode toggle */}
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3">
              <h1 className="text-base sm:text-lg font-semibold text-white tracking-tight truncate">
                Aldehydes, Ketones &amp; Carboxylic Acids
              </h1>
              <span className="hidden sm:inline text-[11px] font-medium px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20">
                8 Marks
              </span>
            </div>

            {/* Mode toggle — pill style */}
            <button
              onClick={toggleMode}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium transition-all border
                         bg-stone-900/80 border-white/[0.08] hover:border-white/20"
              title={isMastery ? 'Switch to Survival Mode' : 'Switch to Mastery Mode'}
            >
              {isMastery ? (
                <>
                  <Flame className="w-3.5 h-3.5 text-amber-400" />
                  <span className="text-amber-300">Mastery</span>
                </>
              ) : (
                <>
                  <Shield className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-emerald-300">Survival</span>
                </>
              )}
            </button>
          </div>

          {/* Row 2: Tab navigation — horizontally scrollable, clean */}
          <nav className="flex items-center gap-0.5 overflow-x-auto no-scrollbar -mb-px">
            {tabs.map(tab => {
              const active = activeTab === tab.id;
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`relative flex items-center gap-1.5 px-3.5 py-2.5 text-[13px] font-medium whitespace-nowrap transition-colors shrink-0
                    ${active
                      ? 'text-white'
                      : 'text-stone-500 hover:text-stone-300'
                    }`}
                >
                  <Icon className={`w-3.5 h-3.5 ${active ? 'text-blue-400' : ''}`} />
                  <span>{tab.label}</span>
                  {/* Active indicator — thin bottom line */}
                  {active && (
                    <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-blue-500" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* ═══ CONTENT AREA ═══ */}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-8">
        <Suspense fallback={<TabLoader />}>
          {activeTab === 'structure-vault' && (
            <StructureVaultTab items={data.structureVault || []} isMastery={isMastery} />
          )}
          {activeTab === 'reagent-matrix' && (
            <ReagentMatrixTab items={data.reagentMatrix || []} isMastery={isMastery} />
          )}
          {activeTab === 'named-reactions' && (
            <NamedReactionsTab
              namedReactions={data.namedReactions || []}
              battleCards={data.chemoselectivityBattleCards || []}
              isMastery={isMastery}
            />
          )}
          {activeTab === 'give-reasons' && (
            <GiveReasonBankTab items={data.giveReasonBank || []} isMastery={isMastery} />
          )}
          {activeTab === 'decoder-ring' && (
            <DecoderRingTab items={data.decoderRingClues || []} isMastery={isMastery} />
          )}
          {activeTab === 'conversions-mechanisms' && (
            <ConversionsAndMechanismsTab
              conversionCheatCodes={data.conversionCheatCodes || {}}
              boardMechanisms={data.boardMechanisms || []}
              isMastery={isMastery}
            />
          )}
        </Suspense>
      </main>
    </div>
  );
}
