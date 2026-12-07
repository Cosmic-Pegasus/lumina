import React, { useState, useEffect } from 'react';
import {
  QuickLinkRegistries,
  FormulaStorylineStep,
  BoardExamWritingTips
} from '../../utils/normalizeChapterData';
import RichMathText from './RichMathText';
import MathDisplayBlock from './MathDisplayBlock';
import {
  X,
  Search,
  BookOpen,
  LineChart,
  FileQuestion,
  ShieldCheck,
  Compass,
  ArrowRight,
  ExternalLink,
  Award,
  Layers,
  Sparkles,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';

export type VaultTab = 'storyline' | 'derivations' | 'graphs' | 'archetypes' | 'osm';

interface LuminaVaultDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: VaultTab;
  initialTargetId?: string | null;
  storyline?: FormulaStorylineStep[];
  registries: QuickLinkRegistries;
  writingTips?: BoardExamWritingTips;
}

export const LuminaVaultDrawer: React.FC<LuminaVaultDrawerProps> = ({
  isOpen,
  onClose,
  initialTab = 'storyline',
  initialTargetId = null,
  storyline = [],
  registries,
  writingTips
}) => {
  const [activeTab, setActiveTab] = useState<VaultTab>(initialTab);
  const [searchQuery, setSearchQuery] = useState('');
  const [highlightedId, setHighlightedId] = useState<string | null>(initialTargetId);

  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
    if (initialTargetId) {
      setHighlightedId(initialTargetId);
      if (initialTargetId.startsWith('DERIV')) setActiveTab('derivations');
      else if (initialTargetId.startsWith('GRAPH')) setActiveTab('graphs');
      else if (initialTargetId.startsWith('ARCH')) setActiveTab('archetypes');

      setTimeout(() => {
        const el = document.getElementById(`vault-${initialTargetId}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 200);
    }
  }, [initialTab, initialTargetId, isOpen]);

  // Handle ESC key
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const query = searchQuery.toLowerCase().trim();

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity animate-fade-in"
      />

      {/* Slide-over Drawer Panel */}
      <div className="relative w-full max-w-2xl bg-[#11131A] border-l border-white/10 shadow-2xl flex flex-col z-10 h-full overflow-hidden animate-slide-left">
        {/* Header */}
        <div className="p-6 border-b border-white/[0.08] flex items-center justify-between gap-4 bg-[#0D0F16]">
          <div className="flex items-center gap-3">
            <span className="h-9 w-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Compass className="h-5 w-5" />
            </span>
            <div>
              <span className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-wider block">
                ✦ Lumina Quick Vault
              </span>
              <h2 className="font-serif text-2xl text-[#F4F4F6] font-normal">
                Reference &amp; Examiner Library
              </h2>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-[#8E929F] hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 pt-3 pb-2 border-b border-white/[0.06] bg-[#0F1118] overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            <button
              onClick={() => setActiveTab('storyline')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                activeTab === 'storyline'
                  ? 'bg-amber-500 text-black font-bold shadow-sm'
                  : 'text-[#8E929F] hover:text-white hover:bg-white/5'
              }`}
            >
              🗺️ Formula Map
            </button>
            <button
              onClick={() => setActiveTab('derivations')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                activeTab === 'derivations'
                  ? 'bg-amber-500 text-black font-bold shadow-sm'
                  : 'text-[#8E929F] hover:text-white hover:bg-white/5'
              }`}
            >
              📐 7 Derivations
            </button>
            <button
              onClick={() => setActiveTab('graphs')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                activeTab === 'graphs'
                  ? 'bg-amber-500 text-black font-bold shadow-sm'
                  : 'text-[#8E929F] hover:text-white hover:bg-white/5'
              }`}
            >
              📈 8 Board Graphs
            </button>
            <button
              onClick={() => setActiveTab('archetypes')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                activeTab === 'archetypes'
                  ? 'bg-amber-500 text-black font-bold shadow-sm'
                  : 'text-[#8E929F] hover:text-white hover:bg-white/5'
              }`}
            >
              🎯 10 Question Types
            </button>
            <button
              onClick={() => setActiveTab('osm')}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                activeTab === 'osm'
                  ? 'bg-amber-500 text-black font-bold shadow-sm'
                  : 'text-[#8E929F] hover:text-white hover:bg-white/5'
              }`}
            >
              🛡️ CBSE OSM Rules
            </button>
          </div>
        </div>

        {/* Search Input for Derivations/Graphs/Archetypes */}
        {activeTab !== 'storyline' && activeTab !== 'osm' && (
          <div className="px-6 py-3 border-b border-white/[0.06] bg-[#11131A]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8E929F]" />
              <input
                type="text"
                placeholder={`Search ${activeTab}...`}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2 rounded-xl bg-[#0B0D13] border border-white/10 text-xs sm:text-sm text-white placeholder-[#8E929F] focus:outline-hidden focus:border-amber-500/50"
              />
            </div>
          </div>
        )}

        {/* Scrollable Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* TAB 1: FORMULA STORYLINE */}
          {activeTab === 'storyline' && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-white/[0.06] pb-3">
                <span className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-wider block mb-1">
                  The Master Physics Narrative
                </span>
                <h3 className="font-serif text-2xl text-[#F4F4F6]">
                  How All Formulas Connect: 5-Stage Visual Chain
                </h3>
                <p className="text-xs text-[#8E929F] mt-1 font-sans">
                  <RichMathText text={"From microscopic charge quantisation $q=ne$ to the cosmic symmetry of Gauss's Law $\\oint \\vec{E}\\cdot d\\vec{A} = \\frac{q_{\\text{encl}}}{\\varepsilon_0}$."} />
                </p>
              </div>

              <div className="relative pl-6 border-l-2 border-amber-500/30 space-y-8">
                {storyline.map((step, idx) => (
                  <div key={idx} className="relative group">
                    {/* Step Pin Dot */}
                    <div className="absolute -left-[31px] top-1.5 h-4 w-4 rounded-full bg-[#11131A] border-2 border-amber-400 flex items-center justify-center">
                      <div className="h-1.5 w-1.5 rounded-full bg-amber-400" />
                    </div>

                    <div className="rounded-xl border border-white/[0.08] bg-[#0B0D13] p-5 shadow-md hover:border-amber-500/40 transition-colors">
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-mono text-xs font-bold text-amber-400 uppercase tracking-wider">
                          Stage {step.step_number || idx + 1}
                        </span>
                        <span className="text-xs font-mono text-[#8E929F]">
                          {idx < storyline.length - 1 ? 'Flows to Next Step ↓' : 'Final Gauss Peak ★'}
                        </span>
                      </div>

                      <h4 className="font-sans text-base font-bold text-[#F4F4F6] mb-3">
                        {step.step_title}
                      </h4>

                      {/* Formulas in this stage */}
                      <div className="space-y-2 mb-4">
                        {step.formulas_latex.map((f, fIdx) => (
                          <div
                            key={fIdx}
                            className="bg-[#141620] border border-white/5 rounded-lg p-3 text-center overflow-x-auto"
                          >
                            <RichMathText text={f} />
                          </div>
                        ))}
                      </div>

                      {/* How it leads to next step */}
                      <div className="p-3 rounded-lg bg-amber-500/[0.06] border border-amber-500/20 text-xs sm:text-[13px] text-amber-200/90 leading-relaxed">
                        <span className="font-bold font-mono text-amber-400 mr-1.5">
                          Connection:
                        </span>
                        <RichMathText text={step.how_it_leads_to_next_step} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: 7 DERIVATIONS */}
          {activeTab === 'derivations' && (
            <div className="space-y-4 animate-fade-in">
              <div className="border-b border-white/[0.06] pb-3">
                <span className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-wider block mb-1">
                  CBSE 3 &amp; 5-Mark Heavyweights
                </span>
                <h3 className="font-serif text-2xl text-[#F4F4F6]">
                  All 7 Board Derivations
                </h3>
              </div>

              {(registries.derivations || [])
                .filter(
                  (d) =>
                    !query ||
                    d.title.toLowerCase().includes(query) ||
                    d.deriv_id.toLowerCase().includes(query)
                )
                .map((d) => {
                  const isTarget = highlightedId === d.deriv_id;

                  return (
                    <div
                      key={d.deriv_id}
                      id={`vault-${d.deriv_id}`}
                      className={`p-5 rounded-2xl border transition-all ${
                        isTarget
                          ? 'border-amber-500/60 bg-[#161923] shadow-lg shadow-amber-500/10'
                          : 'border-white/[0.08] bg-[#0B0D13] hover:border-white/[0.14]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-mono text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md">
                          {d.deriv_id}
                        </span>
                        <span className="font-mono text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                          {d.usual_board_marks}
                        </span>
                      </div>

                      <h4 className="font-sans text-base font-bold text-[#F4F4F6] mb-3">
                        {d.title}
                      </h4>

                      <div className="bg-[#141620] border border-white/5 rounded-xl p-4 overflow-x-auto">
                        <MathDisplayBlock
                          latex={d.final_formula_latex}
                          caption="Final Derivation Target"
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          )}

          {/* TAB 3: 8 BOARD GRAPHS */}
          {activeTab === 'graphs' && (
            <div className="space-y-4 animate-fade-in">
              <div className="border-b border-white/[0.06] pb-3">
                <span className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-wider block mb-1">
                  Frequently Tested 1 &amp; 2-Mark Curves
                </span>
                <h3 className="font-serif text-2xl text-[#F4F4F6]">
                  All 8 Board Graphs
                </h3>
              </div>

              {(registries.graphs || [])
                .filter(
                  (g) =>
                    !query ||
                    g.title_and_axes.toLowerCase().includes(query) ||
                    g.graph_id.toLowerCase().includes(query)
                )
                .map((g) => {
                  const isTarget = highlightedId === g.graph_id;

                  return (
                    <div
                      key={g.graph_id}
                      id={`vault-${g.graph_id}`}
                      className={`p-5 rounded-2xl border transition-all ${
                        isTarget
                          ? 'border-amber-500/60 bg-[#161923] shadow-lg shadow-amber-500/10'
                          : 'border-white/[0.08] bg-[#0B0D13] hover:border-white/[0.14]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-mono text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md">
                          {g.graph_id}
                        </span>
                        {g.asked_in_board_exam && (
                          <span className="font-mono text-xs text-[#A1A1AA] bg-white/5 border border-white/10 px-2 py-0.5 rounded-md">
                            {g.asked_in_board_exam}
                          </span>
                        )}
                      </div>

                      <h4 className="font-sans text-base font-bold text-[#F4F4F6] mb-2">
                        {g.title_and_axes}
                      </h4>

                      <div className="p-4 rounded-xl bg-amber-500/[0.05] border border-amber-500/20 text-xs sm:text-[13px] text-amber-200 leading-relaxed font-sans">
                        <span className="font-bold font-mono text-amber-400 mr-1.5">
                          Shape &amp; Key Asymptotes:
                        </span>
                        <RichMathText text={g.what_the_graph_looks_like} />
                      </div>
                    </div>
                  );
                })}
            </div>
          )}

          {/* TAB 4: 10 QUESTION ARCHETYPES */}
          {activeTab === 'archetypes' && (
            <div className="space-y-4 animate-fade-in">
              <div className="border-b border-white/[0.06] pb-3">
                <span className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-wider block mb-1">
                  Repeated Numerical Patterns
                </span>
                <h3 className="font-serif text-2xl text-[#F4F4F6]">
                  10 Board Question Archetypes
                </h3>
              </div>

              {(registries.important_question_types || [])
                .filter(
                  (a) =>
                    !query ||
                    a.question_type_title.toLowerCase().includes(query) ||
                    a.arch_qid.toLowerCase().includes(query)
                )
                .map((a) => {
                  const isTarget = highlightedId === a.arch_qid;

                  return (
                    <div
                      key={a.arch_qid}
                      id={`vault-${a.arch_qid}`}
                      className={`p-5 rounded-2xl border transition-all ${
                        isTarget
                          ? 'border-amber-500/60 bg-[#161923] shadow-lg shadow-amber-500/10'
                          : 'border-white/[0.08] bg-[#0B0D13] hover:border-white/[0.14]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="font-mono text-xs font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md">
                          {a.arch_qid}
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {a.asked_in_board_exam?.slice(0, 3).map((yr, yIdx) => (
                            <span
                              key={yIdx}
                              className="font-mono text-[10px] text-[#A1A1AA] bg-white/5 border border-white/10 px-1.5 py-0.5 rounded"
                            >
                              {yr}
                            </span>
                          ))}
                        </div>
                      </div>

                      <h4 className="font-sans text-base font-bold text-[#F4F4F6] mb-3">
                        {a.question_type_title}
                      </h4>

                      <div className="bg-[#141620] border border-white/5 rounded-xl p-4 overflow-x-auto">
                        <MathDisplayBlock
                          latex={a.formula_and_method_to_use_latex}
                          caption="Direct Solution Architecture"
                        />
                      </div>
                    </div>
                  );
                })}
            </div>
          )}

          {/* TAB 5: CBSE DIGITAL OSM MARKING SECRETS */}
          {activeTab === 'osm' && (
            <div className="space-y-6 animate-fade-in">
              <div className="border-b border-white/[0.06] pb-3">
                <span className="text-[11px] font-mono font-bold text-emerald-400 uppercase tracking-wider block mb-1">
                  Official Evaluator Confidential Guidelines
                </span>
                <h3 className="font-serif text-2xl text-[#F4F4F6]">
                  CBSE Digital On-Screen Marking (OSM) Secrets
                </h3>
                <p className="text-xs text-[#8E929F] mt-1 font-sans">
                  How CBSE examiners are strictly commanded to award or withhold marks on digital tablets.
                </p>
              </div>

              {/* Crucial Instructions: #10 & #17 */}
              <div className="space-y-4">
                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/[0.07] p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="h-6 w-6 rounded-md bg-emerald-500 text-black font-mono font-bold text-xs flex items-center justify-center">
                      10
                    </span>
                    <h4 className="font-sans text-base font-bold text-emerald-300">
                      Instruction #10: No Double Penalty for Early Arithmetic Errors
                    </h4>
                  </div>
                  <p className="text-xs sm:text-sm text-[#D4D4D8] leading-relaxed">
                    If you make an arithmetic error in Step 1, you lose -0.5 mark for Step 1 ONLY. The examiner is strictly prohibited from deducting marks in subsequent steps if your downstream physics logic and formulas remain consistent!
                  </p>
                </div>

                <div className="rounded-xl border border-amber-500/30 bg-amber-500/[0.07] p-5">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="h-6 w-6 rounded-md bg-amber-500 text-black font-mono font-bold text-xs flex items-center justify-center">
                      17
                    </span>
                    <h4 className="font-sans text-base font-bold text-amber-300">
                      Instruction #17: Both OR Choices Evaluated &amp; Higher Score Retained
                    </h4>
                  </div>
                  <p className="text-xs sm:text-sm text-[#D4D4D8] leading-relaxed">
                    If you attempt both parts of an internal choice question ("OR"), the evaluator is commanded to grade BOTH answers completely, cross out the lower one, and award you the HIGHER score! Never leave an OR question blank if you have time.
                  </p>
                </div>
              </div>

              {/* General Marking Rules List */}
              {writingTips?.cbse_marking_rules_that_save_marks && (
                <div className="space-y-3 pt-2">
                  <span className="text-xs font-mono font-bold text-[#8E929F] uppercase tracking-wider block">
                    Specific Marking Clauses:
                  </span>
                  {writingTips.cbse_marking_rules_that_save_marks.map((rule, idx) => (
                    <div
                      key={idx}
                      className="p-4 rounded-xl border border-white/[0.06] bg-[#0B0D13] space-y-2"
                    >
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="h-4 w-4 text-emerald-400" />
                        <h5 className="font-sans text-sm font-bold text-[#F4F4F6]">
                          {rule.rule_name}
                        </h5>
                      </div>
                      <p className="text-xs text-[#D4D4D8] leading-relaxed">
                        <RichMathText text={rule.what_the_rule_says} />
                      </p>
                      <div className="pt-2 text-[11px] font-mono text-amber-300/90 flex items-start gap-1.5">
                        <span className="font-bold">Exam Action:</span>
                        <span>{rule.how_to_use_this_in_exam}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default LuminaVaultDrawer;
