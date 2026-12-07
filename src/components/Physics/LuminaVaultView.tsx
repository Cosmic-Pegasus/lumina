import React, { useState, useEffect } from 'react';
import {
  QuickLinkRegistries,
  FormulaStorylineStep,
  BoardExamWritingTips
} from '../../utils/normalizeChapterData';
import RichMathText from './RichMathText';
import MathDisplayBlock from './MathDisplayBlock';
import {
  ArrowLeft,
  Search,
  BookOpen,
  LineChart,
  FileQuestion,
  ShieldCheck,
  Compass,
  ArrowRight,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Calendar
} from 'lucide-react';

export type VaultTab = 'storyline' | 'derivations' | 'graphs' | 'archetypes' | 'osm';

interface LuminaVaultViewProps {
  onBack: () => void;
  initialTab?: VaultTab;
  initialTargetId?: string | null;
  storyline?: FormulaStorylineStep[];
  registries: QuickLinkRegistries;
  writingTips?: BoardExamWritingTips;
}

export const LuminaVaultView: React.FC<LuminaVaultViewProps> = ({
  onBack,
  initialTab = 'storyline',
  initialTargetId = null,
  storyline = [],
  registries,
  writingTips
}) => {
  const [activeTab, setActiveTab] = useState<VaultTab>(initialTab);
  const [selectedDerivIdx, setSelectedDerivIdx] = useState(0);
  const [selectedGraphIdx, setSelectedGraphIdx] = useState(0);
  const [selectedArchIdx, setSelectedArchIdx] = useState(0);

  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
    if (initialTargetId) {
      if (initialTargetId.startsWith('DERIV')) {
        setActiveTab('derivations');
        const idx = (registries.derivations || []).findIndex(
          (d) => d.deriv_id === initialTargetId
        );
        if (idx >= 0) setSelectedDerivIdx(idx);
      } else if (initialTargetId.startsWith('GRAPH')) {
        setActiveTab('graphs');
        const idx = (registries.graphs || []).findIndex(
          (g) => g.graph_id === initialTargetId
        );
        if (idx >= 0) setSelectedGraphIdx(idx);
      } else if (initialTargetId.startsWith('ARCH')) {
        setActiveTab('archetypes');
        const idx = (registries.important_question_types || []).findIndex(
          (a) => a.arch_qid === initialTargetId
        );
        if (idx >= 0) setSelectedArchIdx(idx);
      }
    }
  }, [initialTab, initialTargetId, registries]);

  const derivations = registries.derivations || [];
  const graphs = registries.graphs || [];
  const archetypes = registries.important_question_types || [];

  return (
    <div className="min-h-screen bg-[#08090C] text-[#F4F4F6] font-sans selection:bg-amber-500/30 selection:text-amber-200 pb-20 animate-fade-in">
      {/* Top Header */}
      <header className="sticky top-0 z-30 h-16 bg-[#08090C]/90 backdrop-blur-xl border-b border-white/[0.07]">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 h-full flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              onClick={onBack}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/10 hover:border-white/20 bg-[#11131A] text-xs font-mono text-[#D4D4D8] hover:text-white transition-all"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Guided Steps</span>
            </button>

            <span className="text-white/20 hidden sm:inline">/</span>

            <span className="font-mono text-xs font-bold text-amber-400 hidden sm:inline">
              ✦ Lumina Quick Vault
            </span>
          </div>

          {/* Tab Selector Pills */}
          <div className="flex items-center gap-1 bg-[#11131A] border border-white/[0.08] p-1 rounded-2xl overflow-x-auto max-w-full">
            <button
              onClick={() => setActiveTab('storyline')}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-medium transition-all shrink-0 ${
                activeTab === 'storyline'
                  ? 'bg-amber-500 text-black font-bold shadow-sm'
                  : 'text-[#8E929F] hover:text-white'
              }`}
            >
              🗺️ Formula Map
            </button>
            <button
              onClick={() => setActiveTab('derivations')}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-medium transition-all shrink-0 ${
                activeTab === 'derivations'
                  ? 'bg-amber-500 text-black font-bold shadow-sm'
                  : 'text-[#8E929F] hover:text-white'
              }`}
            >
              📐 7 Derivations
            </button>
            <button
              onClick={() => setActiveTab('graphs')}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-medium transition-all shrink-0 ${
                activeTab === 'graphs'
                  ? 'bg-amber-500 text-black font-bold shadow-sm'
                  : 'text-[#8E929F] hover:text-white'
              }`}
            >
              📈 8 Graphs
            </button>
            <button
              onClick={() => setActiveTab('archetypes')}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-medium transition-all shrink-0 ${
                activeTab === 'archetypes'
                  ? 'bg-amber-500 text-black font-bold shadow-sm'
                  : 'text-[#8E929F] hover:text-white'
              }`}
            >
              🎯 10 Types
            </button>
            <button
              onClick={() => setActiveTab('osm')}
              className={`px-3 py-1.5 rounded-xl text-xs font-mono font-medium transition-all shrink-0 ${
                activeTab === 'osm'
                  ? 'bg-amber-500 text-black font-bold shadow-sm'
                  : 'text-[#8E929F] hover:text-white'
              }`}
            >
              🛡️ OSM Rules
            </button>
          </div>
        </div>
      </header>

      {/* Main Page Stage */}
      <main className="max-w-5xl mx-auto px-4 sm:px-8 pt-8 space-y-8">
        {/* TAB 1: FORMULA STORYLINE */}
        {activeTab === 'storyline' && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-white/[0.06] pb-4">
              <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider block mb-1">
                The Master Physics Narrative
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#F4F4F6] font-normal tracking-tight">
                How All Formulas Connect: 5-Stage Visual Chain
              </h2>
              <p className="text-sm text-[#8E929F] mt-1 font-sans">
                <RichMathText
                  text={
                    'From microscopic charge quantisation $q=ne$ to the cosmic symmetry of Gauss’s Law $\\oint \\vec{E}\\cdot d\\vec{A} = \\frac{q_{\\text{encl}}}{\\varepsilon_0}$.'
                  }
                />
              </p>
            </div>

            <div className="space-y-6">
              {storyline.map((step, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.4)] space-y-5"
                >
                  <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
                    <div className="flex items-center gap-3">
                      <span className="h-8 w-8 rounded-xl bg-amber-500/15 border border-amber-500/30 text-amber-400 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                        0{step.step_number || idx + 1}
                      </span>
                      <h3 className="font-serif text-2xl text-[#F4F4F6] font-normal">
                        {step.step_title}
                      </h3>
                    </div>

                    <span className="font-mono text-xs text-amber-400/80">
                      {idx < storyline.length - 1 ? 'Stage Connector ↓' : 'Gauss Peak ★'}
                    </span>
                  </div>

                  {/* Formulas in this stage */}
                  <div className="space-y-3">
                    <span className="text-xs font-mono font-bold text-[#8E929F] uppercase tracking-wider block">
                      Key Formulas in this Stage:
                    </span>
                    <div className="space-y-2">
                      {step.formulas_latex.map((f, fIdx) => (
                        <div
                          key={fIdx}
                          className="rounded-xl border border-white/[0.06] bg-[#0B0D13] p-4 text-center overflow-x-auto"
                        >
                          <MathDisplayBlock
                            latex={f}
                            className="border-0 bg-transparent p-0 m-0"
                            copyable={false}
                          />
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* How it leads to next step (Point-Wise) */}
                  <div className="rounded-xl border border-amber-500/20 bg-amber-500/[0.05] p-5">
                    <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider block mb-2">
                      Physical Link to Next Stage:
                    </span>
                    <RichMathText
                      text={step.how_it_leads_to_next_step}
                      asPoints={true}
                      bulletColor="amber"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: 7 DERIVATIONS */}
        {activeTab === 'derivations' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
              <div>
                <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider block mb-1">
                  CBSE 3 &amp; 5-Mark Heavyweights
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#F4F4F6] font-normal tracking-tight">
                  All 7 Board Derivations
                </h2>
              </div>

              {/* Card Switcher */}
              <div className="flex items-center gap-1.5 bg-[#11131A] border border-white/[0.08] p-1.5 rounded-2xl self-start sm:self-auto">
                <button
                  onClick={() => setSelectedDerivIdx((p) => Math.max(0, p - 1))}
                  disabled={selectedDerivIdx === 0}
                  className="px-2.5 py-1 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#D4D4D8] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>

                <span className="font-mono text-xs font-bold text-amber-400 px-2">
                  Derivation {selectedDerivIdx + 1} of {derivations.length}
                </span>

                <button
                  onClick={() => setSelectedDerivIdx((p) => Math.min(derivations.length - 1, p + 1))}
                  disabled={selectedDerivIdx === derivations.length - 1}
                  className="px-2.5 py-1 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#D4D4D8] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {derivations[selectedDerivIdx] && (
              <div className="w-full rounded-2xl border border-white/[0.08] bg-[#11131A] p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.4)] space-y-6">
                <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
                  <span className="font-mono text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-md">
                    {derivations[selectedDerivIdx].deriv_id}
                  </span>
                  <span className="font-mono text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-md font-bold">
                    Usual Board Marks: {derivations[selectedDerivIdx].usual_board_marks}
                  </span>
                </div>

                <h3 className="font-serif text-2xl sm:text-3xl font-normal text-[#F4F4F6]">
                  {derivations[selectedDerivIdx].title}
                </h3>

                <div className="space-y-3">
                  <span className="text-xs font-mono font-bold text-[#8E929F] uppercase tracking-wider block">
                    Final Mathematical Target (What to Box on Answer Sheet):
                  </span>
                  <div className="rounded-2xl border border-amber-500/25 bg-[#0B0D13] p-5 sm:p-6 overflow-hidden">
                    <MathDisplayBlock
                      latex={derivations[selectedDerivIdx].final_formula_latex}
                      caption="Final Target Equation"
                      className="border-0 bg-transparent p-0"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: 8 BOARD GRAPHS */}
        {activeTab === 'graphs' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
              <div>
                <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider block mb-1">
                  1 &amp; 2-Mark High-Frequency Curves
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#F4F4F6] font-normal tracking-tight">
                  All 8 Board Graphs
                </h2>
              </div>

              {/* Card Switcher */}
              <div className="flex items-center gap-1.5 bg-[#11131A] border border-white/[0.08] p-1.5 rounded-2xl self-start sm:self-auto">
                <button
                  onClick={() => setSelectedGraphIdx((p) => Math.max(0, p - 1))}
                  disabled={selectedGraphIdx === 0}
                  className="px-2.5 py-1 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#D4D4D8] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>

                <span className="font-mono text-xs font-bold text-amber-400 px-2">
                  Graph {selectedGraphIdx + 1} of {graphs.length}
                </span>

                <button
                  onClick={() => setSelectedGraphIdx((p) => Math.min(graphs.length - 1, p + 1))}
                  disabled={selectedGraphIdx === graphs.length - 1}
                  className="px-2.5 py-1 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#D4D4D8] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {graphs[selectedGraphIdx] && (
              <div className="w-full rounded-2xl border border-white/[0.08] bg-[#11131A] p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.4)] space-y-6">
                <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
                  <span className="font-mono text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-md">
                    {graphs[selectedGraphIdx].graph_id}
                  </span>
                  {graphs[selectedGraphIdx].asked_in_board_exam && (
                    <span className="font-mono text-xs text-[#A1A1AA] bg-white/5 border border-white/10 px-2.5 py-1 rounded-md">
                      {graphs[selectedGraphIdx].asked_in_board_exam}
                    </span>
                  )}
                </div>

                <h3 className="font-serif text-2xl sm:text-3xl font-normal text-[#F4F4F6]">
                  {graphs[selectedGraphIdx].title_and_axes}
                </h3>

                <div className="rounded-2xl border border-amber-500/25 bg-[#0B0D13] p-5 sm:p-6 space-y-3">
                  <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider block">
                    Curve Shape &amp; Asymptotes:
                  </span>
                  <div className="text-[15px] sm:text-[16px] text-[#D4D4D8] leading-relaxed">
                    <RichMathText
                      text={graphs[selectedGraphIdx].what_the_graph_looks_like}
                      asPoints={true}
                      bulletColor="amber"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: 10 QUESTION ARCHETYPES */}
        {activeTab === 'archetypes' && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
              <div>
                <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider block mb-1">
                  Repeated Numerical Patterns
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl text-[#F4F4F6] font-normal tracking-tight">
                  10 Board Question Archetypes
                </h2>
              </div>

              {/* Card Switcher */}
              <div className="flex items-center gap-1.5 bg-[#11131A] border border-white/[0.08] p-1.5 rounded-2xl self-start sm:self-auto">
                <button
                  onClick={() => setSelectedArchIdx((p) => Math.max(0, p - 1))}
                  disabled={selectedArchIdx === 0}
                  className="px-2.5 py-1 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#D4D4D8] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                </button>

                <span className="font-mono text-xs font-bold text-amber-400 px-2">
                  Type {selectedArchIdx + 1} of {archetypes.length}
                </span>

                <button
                  onClick={() => setSelectedArchIdx((p) => Math.min(archetypes.length - 1, p + 1))}
                  disabled={selectedArchIdx === archetypes.length - 1}
                  className="px-2.5 py-1 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#D4D4D8] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
                >
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {archetypes[selectedArchIdx] && (
              <div className="w-full rounded-2xl border border-white/[0.08] bg-[#11131A] p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.4)] space-y-6">
                <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
                  <span className="font-mono text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2.5 py-1 rounded-md">
                    {archetypes[selectedArchIdx].arch_qid}
                  </span>
                  <div className="flex flex-wrap gap-1">
                    {archetypes[selectedArchIdx].asked_in_board_exam?.slice(0, 4).map((yr, yIdx) => (
                      <span
                        key={yIdx}
                        className="font-mono text-xs text-[#A1A1AA] bg-white/5 border border-white/10 px-2 py-0.5 rounded-md"
                      >
                        {yr}
                      </span>
                    ))}
                  </div>
                </div>

                <h3 className="font-serif text-2xl sm:text-3xl font-normal text-[#F4F4F6]">
                  {archetypes[selectedArchIdx].question_type_title}
                </h3>

                <div className="space-y-3">
                  <span className="text-xs font-mono font-bold text-[#8E929F] uppercase tracking-wider block">
                    Direct Formula &amp; Solution Method:
                  </span>
                  <div className="rounded-2xl border border-emerald-500/25 bg-[#0B0D13] p-5 sm:p-6 overflow-hidden">
                    <MathDisplayBlock
                      latex={archetypes[selectedArchIdx].formula_and_method_to_use_latex}
                      caption="Solution Architecture"
                      className="border-0 bg-transparent p-0"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 5: CBSE DIGITAL OSM MARKING SECRETS */}
        {activeTab === 'osm' && (
          <div className="space-y-6 animate-fade-in">
            <div className="border-b border-white/[0.06] pb-4">
              <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider block mb-1">
                Official Evaluator Confidential Guidelines
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl text-[#F4F4F6] font-normal tracking-tight">
                CBSE Digital On-Screen Marking (OSM) Secrets
              </h2>
            </div>

            {/* Instruction #10 & #17 */}
            <div className="space-y-5">
              <div className="rounded-2xl border border-emerald-500/30 bg-emerald-500/[0.06] p-6 sm:p-8 space-y-3">
                <div className="flex items-center gap-3">
                  <span className="h-8 w-8 rounded-xl bg-emerald-500 text-black font-mono font-extrabold text-sm flex items-center justify-center shrink-0">
                    10
                  </span>
                  <h3 className="font-serif text-2xl text-emerald-300 font-normal">
                    Instruction #10: No Double Penalty for Early Arithmetic Errors
                  </h3>
                </div>
                <div className="text-[15px] sm:text-[16px] text-[#D4D4D8] leading-relaxed">
                  <RichMathText
                    text={
                      "If you make an arithmetic error in Step 1, you lose -0.5 mark for Step 1 ONLY. The examiner is strictly commanded not to penalize subsequent steps if your downstream physics logic, formulas, and substitutions remain consistent."
                    }
                    asPoints={true}
                    bulletColor="emerald"
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-amber-500/30 bg-amber-500/[0.06] p-6 sm:p-8 space-y-3">
                <div className="flex items-center gap-3">
                  <span className="h-8 w-8 rounded-xl bg-amber-500 text-black font-mono font-extrabold text-sm flex items-center justify-center shrink-0">
                    17
                  </span>
                  <h3 className="font-serif text-2xl text-amber-300 font-normal">
                    Instruction #17: Both OR Choices Graded &amp; Higher Score Retained
                  </h3>
                </div>
                <div className="text-[15px] sm:text-[16px] text-[#D4D4D8] leading-relaxed">
                  <RichMathText
                    text={
                      "If you attempt both parts of an internal choice question ('OR'), the evaluator is commanded to grade BOTH answers completely, cross out the lower score, and award you the HIGHER score. Never leave an OR choice blank if you have spare time."
                    }
                    asPoints={true}
                    bulletColor="amber"
                  />
                </div>
              </div>
            </div>

            {/* Additional Marking Rules */}
            {writingTips?.cbse_marking_rules_that_save_marks && (
              <div className="space-y-4 pt-4">
                <span className="text-xs font-mono font-bold text-[#8E929F] uppercase tracking-wider block">
                  Examiner Step-Saving Clauses:
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {writingTips.cbse_marking_rules_that_save_marks.map((rule, idx) => (
                    <div
                      key={idx}
                      className="p-5 rounded-2xl border border-white/[0.06] bg-[#11131A] space-y-3"
                    >
                      <div className="flex items-center gap-2 text-emerald-400">
                        <ShieldCheck className="h-4 w-4" />
                        <h4 className="font-sans text-sm font-bold text-[#F4F4F6]">
                          {rule.rule_name}
                        </h4>
                      </div>
                      <p className="text-xs sm:text-sm text-[#D4D4D8] leading-relaxed">
                        <RichMathText text={rule.what_the_rule_says} />
                      </p>
                      <div className="pt-2 text-xs font-mono text-amber-300 flex items-start gap-1.5 border-t border-white/[0.04]">
                        <span className="font-bold">Exam Action:</span>
                        <span>{rule.how_to_use_this_in_exam}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default LuminaVaultView;
