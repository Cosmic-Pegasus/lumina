import React, { useState, useEffect } from 'react';
import {
  QuickLinkRegistries,
  DerivationRegistryItem,
  GraphRegistryItem,
  ArchetypeRegistryItem
} from '../../utils/normalizeChapterData';
import RichPhysicsText from './RichPhysicsText';
import MathDisplayBlock from './MathDisplayBlock';
import {
  X,
  Search,
  BookOpen,
  LineChart,
  FileQuestion,
  ExternalLink,
  Award,
  Layers,
  ChevronRight
} from 'lucide-react';

interface QuickReferenceDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  registries: QuickLinkRegistries;
  initialTargetId?: string | null;
  initialTab?: 'all' | 'derivations' | 'graphs' | 'archetypes';
}

export const QuickReferenceDrawer: React.FC<QuickReferenceDrawerProps> = ({
  isOpen,
  onClose,
  registries,
  initialTargetId = null,
  initialTab = 'all'
}) => {
  const [activeTab, setActiveTab] = useState<'all' | 'derivations' | 'graphs' | 'archetypes'>(
    initialTab
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedItemKey, setSelectedItemKey] = useState<string | null>(initialTargetId);

  useEffect(() => {
    if (initialTab) setActiveTab(initialTab);
    if (initialTargetId) {
      setSelectedItemKey(initialTargetId);
      // Auto-switch tab based on target ID prefix
      if (initialTargetId.startsWith('DERIV')) setActiveTab('derivations');
      else if (initialTargetId.startsWith('GRAPH')) setActiveTab('graphs');
      else if (initialTargetId.startsWith('ARCH')) setActiveTab('archetypes');

      // Scroll into view if opened
      setTimeout(() => {
        const el = document.getElementById(`item-${initialTargetId}`);
        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 200);
    }
  }, [initialTargetId, initialTab, isOpen]);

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

  const filteredDerivations = (registries.derivations || []).filter(
    (d) =>
      !query ||
      d.deriv_id.toLowerCase().includes(query) ||
      d.title.toLowerCase().includes(query) ||
      d.final_formula_latex.toLowerCase().includes(query)
  );

  const filteredGraphs = (registries.graphs || []).filter(
    (g) =>
      !query ||
      g.graph_id.toLowerCase().includes(query) ||
      g.title_and_axes.toLowerCase().includes(query) ||
      g.what_the_graph_looks_like.toLowerCase().includes(query)
  );

  const filteredArchetypes = (registries.important_question_types || []).filter(
    (a) =>
      !query ||
      a.arch_qid.toLowerCase().includes(query) ||
      a.question_type_title.toLowerCase().includes(query) ||
      a.formula_and_method_to_use_latex.toLowerCase().includes(query)
  );

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-black/70 backdrop-blur-xs transition-opacity duration-300">
      <div className="absolute inset-0" onClick={onClose} />

      <div className="absolute inset-y-0 right-0 flex max-w-full pl-10">
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="CBSE Quick-Reference Registry"
          className="w-screen max-w-2xl border-l border-white/10 bg-[#090D16] text-white shadow-2xl flex flex-col h-full"
        >
          {/* Header */}
          <div className="flex-shrink-0 border-b border-white/10 px-5 py-4 sm:px-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                  <Layers className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold tracking-tight text-white">
                    CBSE Quick-Reference Registry
                  </h3>
                  <p className="text-xs text-slate-400">
                    All 7 Derivations • 8 Graphs • 10 Question Archetypes
                  </p>
                </div>
              </div>

              <button
                onClick={onClose}
                className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-white transition-colors"
                title="Close drawer (ESC)"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Search Input */}
            <div className="mt-4 relative">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search derivations, graphs, or question archetypes..."
                className="w-full rounded-xl border border-white/10 bg-slate-900/80 pl-9 pr-4 py-2 text-xs sm:text-sm text-white placeholder-slate-500 focus:border-cyan-500/50 focus:outline-hidden focus:ring-1 focus:ring-cyan-500/50 transition-all"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-2.5 text-xs text-slate-500 hover:text-white"
                >
                  Clear
                </button>
              )}
            </div>

            {/* Filter Tabs */}
            <div className="mt-4 flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              <button
                onClick={() => setActiveTab('all')}
                className={`rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'all'
                    ? 'bg-white text-slate-950 font-semibold'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                All Items
              </button>
              <button
                onClick={() => setActiveTab('derivations')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'derivations'
                    ? 'bg-emerald-500 text-slate-950 font-semibold shadow-xs shadow-emerald-500/30'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                <BookOpen className="h-3 w-3" />
                <span>Derivations ({filteredDerivations.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('graphs')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'graphs'
                    ? 'bg-sky-500 text-slate-950 font-semibold shadow-xs shadow-sky-500/30'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                <LineChart className="h-3 w-3" />
                <span>Graphs ({filteredGraphs.length})</span>
              </button>
              <button
                onClick={() => setActiveTab('archetypes')}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-colors ${
                  activeTab === 'archetypes'
                    ? 'bg-purple-500 text-slate-950 font-semibold shadow-xs shadow-purple-500/30'
                    : 'bg-white/5 text-slate-300 hover:bg-white/10'
                }`}
              >
                <FileQuestion className="h-3 w-3" />
                <span>Archetypes ({filteredArchetypes.length})</span>
              </button>
            </div>
          </div>

          {/* Body Content */}
          <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-6 space-y-6">
            {/* DERIVATIONS SECTION */}
            {(activeTab === 'all' || activeTab === 'derivations') &&
              filteredDerivations.length > 0 && (
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <BookOpen className="h-4 w-4 text-emerald-400" />
                      <h4 className="text-xs font-mono font-bold tracking-wider uppercase text-emerald-400">
                        Board Exam Derivations ({filteredDerivations.length})
                      </h4>
                    </div>
                    <span className="text-[11px] text-slate-500">DERIV_01 to DERIV_07</span>
                  </div>

                  <div className="space-y-3">
                    {filteredDerivations.map((d) => {
                      const isHighlighted = selectedItemKey === d.deriv_id;
                      return (
                        <div
                          key={d.deriv_id}
                          id={`item-${d.deriv_id}`}
                          className={`rounded-xl border p-4 transition-all duration-200 ${
                            isHighlighted
                              ? 'border-emerald-500 bg-emerald-500/10 shadow-lg shadow-emerald-500/10'
                              : 'border-white/10 bg-[#111827] hover:border-white/20'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <span className="rounded-md bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 font-mono text-xs font-bold text-emerald-300">
                              {d.deriv_id}
                            </span>
                            <span className="rounded-full bg-white/5 px-2.5 py-0.5 text-[11px] font-mono text-slate-300 border border-white/10">
                              {d.usual_board_marks}
                            </span>
                          </div>

                          <h5 className="text-sm font-semibold text-white mb-2 leading-snug">
                            {d.title}
                          </h5>

                          <div className="mt-2">
                            <span className="text-[11px] font-mono text-slate-400 block mb-1">
                              Final Board Formula:
                            </span>
                            <MathDisplayBlock latex={d.final_formula_latex} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

            {/* GRAPHS SECTION */}
            {(activeTab === 'all' || activeTab === 'graphs') &&
              filteredGraphs.length > 0 && (
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <LineChart className="h-4 w-4 text-sky-400" />
                      <h4 className="text-xs font-mono font-bold tracking-wider uppercase text-sky-400">
                        Physics Graph Analysis ({filteredGraphs.length})
                      </h4>
                    </div>
                    <span className="text-[11px] text-slate-500">GRAPH_01 to GRAPH_08</span>
                  </div>

                  <div className="space-y-3">
                    {filteredGraphs.map((g) => {
                      const isHighlighted = selectedItemKey === g.graph_id;
                      return (
                        <div
                          key={g.graph_id}
                          id={`item-${g.graph_id}`}
                          className={`rounded-xl border p-4 transition-all duration-200 ${
                            isHighlighted
                              ? 'border-sky-500 bg-sky-500/10 shadow-lg shadow-sky-500/10'
                              : 'border-white/10 bg-[#111827] hover:border-white/20'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <span className="rounded-md bg-sky-500/15 border border-sky-500/30 px-2 py-0.5 font-mono text-xs font-bold text-sky-300">
                              {g.graph_id}
                            </span>
                            {g.asked_in_board_exam && (
                              <span className="rounded-full bg-sky-950/80 px-2.5 py-0.5 text-[11px] font-mono text-sky-300 border border-sky-800/40">
                                {g.asked_in_board_exam}
                              </span>
                            )}
                          </div>

                          <h5 className="text-sm font-semibold text-white mb-2 leading-snug">
                            <RichPhysicsText text={g.title_and_axes} />
                          </h5>

                          <div className="mt-2 rounded-lg bg-slate-900/60 p-3 text-xs sm:text-sm text-slate-300 border border-white/5">
                            <span className="font-semibold text-slate-200 block mb-1">
                              Shape &amp; Physics Interpretation:
                            </span>
                            <RichPhysicsText text={g.what_the_graph_looks_like} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

            {/* QUESTION ARCHETYPES SECTION */}
            {(activeTab === 'all' || activeTab === 'archetypes') &&
              filteredArchetypes.length > 0 && (
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <FileQuestion className="h-4 w-4 text-purple-400" />
                      <h4 className="text-xs font-mono font-bold tracking-wider uppercase text-purple-400">
                        10 Essential Question Archetypes ({filteredArchetypes.length})
                      </h4>
                    </div>
                    <span className="text-[11px] text-slate-500">ARCH_Q01 to ARCH_Q10</span>
                  </div>

                  <div className="space-y-3">
                    {filteredArchetypes.map((a) => {
                      const isHighlighted = selectedItemKey === a.arch_qid;
                      return (
                        <div
                          key={a.arch_qid}
                          id={`item-${a.arch_qid}`}
                          className={`rounded-xl border p-4 transition-all duration-200 ${
                            isHighlighted
                              ? 'border-purple-500 bg-purple-500/10 shadow-lg shadow-purple-500/10'
                              : 'border-white/10 bg-[#111827] hover:border-white/20'
                          }`}
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                            <span className="rounded-md bg-purple-500/15 border border-purple-500/30 px-2 py-0.5 font-mono text-xs font-bold text-purple-300">
                              {a.arch_qid}
                            </span>
                            {a.asked_in_board_exam && (
                              <div className="flex flex-wrap gap-1">
                                {a.asked_in_board_exam.map((pyq, i) => (
                                  <span
                                    key={i}
                                    className="rounded-full bg-purple-950/80 px-2 py-0.5 text-[10px] font-mono text-purple-300 border border-purple-800/40"
                                  >
                                    {pyq}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>

                          <h5 className="text-sm font-semibold text-white mb-2 leading-snug">
                            <RichPhysicsText text={a.question_type_title} />
                          </h5>

                          <div className="mt-2">
                            <span className="text-[11px] font-mono text-slate-400 block mb-1">
                              Formula &amp; Method to Use:
                            </span>
                            <MathDisplayBlock latex={a.formula_and_method_to_use_latex} />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

            {/* Empty State */}
            {filteredDerivations.length === 0 &&
              filteredGraphs.length === 0 &&
              filteredArchetypes.length === 0 && (
                <div className="py-16 text-center text-slate-500">
                  <Search className="h-8 w-8 mx-auto mb-3 opacity-40" />
                  <p className="text-sm font-medium">No registry items match "{searchQuery}"</p>
                  <button
                    onClick={() => setSearchQuery('')}
                    className="mt-3 text-xs text-cyan-400 hover:underline"
                  >
                    Clear search filter
                  </button>
                </div>
              )}
          </div>
        </aside>
      </div>
    </div>
  );
};

export default QuickReferenceDrawer;
