import React, { useState, useEffect, useRef } from 'react';
import { NormalizedChapterData } from '../../utils/normalizeChapterData';
import RichPhysicsText from './RichPhysicsText';
import {
  Search,
  X,
  BookOpen,
  HelpCircle,
  Calculator,
  AlertTriangle,
  LineChart,
  ArrowRight,
  Compass
} from 'lucide-react';

interface PhysicsSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  data: NormalizedChapterData;
  onSelectTopic: (topicId: string, sectionId?: string) => void;
  onOpenRegistry: (targetId: string) => void;
}

interface SearchItem {
  id: string;
  type: 'formula' | 'ncert' | 'clue' | 'trap' | 'topic' | 'registry';
  title: string;
  subtitle?: string;
  topicId?: string;
  sectionId?: string;
  registryId?: string;
  badge: string;
}

export const PhysicsSearchModal: React.FC<PhysicsSearchModalProps> = ({
  isOpen,
  onClose,
  data,
  onSelectTopic,
  onOpenRegistry
}) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  // Focus input on open
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 50);
      setSelectedIndex(0);
    }
  }, [isOpen]);

  // Global Cmd+K / Ctrl+K listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      } else if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  // Gather searchable items
  const allSearchableItems: SearchItem[] = React.useMemo(() => {
    const items: SearchItem[] = [];

    // 1. Topics
    data.chapter_topics.forEach((t) => {
      items.push({
        id: `topic-${t.topic_id}`,
        type: 'topic',
        title: `${t.topic_id}: ${t.topic_title}`,
        subtitle: t.level_1_pass_guarantee.what_it_actually_means,
        topicId: t.topic_id,
        badge: t.board_exam_importance
      });

      // 2. Formulas
      t.level_1_pass_guarantee.formulas_and_examples.forEach((f) => {
        items.push({
          id: `formula-${f.formula_id}`,
          type: 'formula',
          title: f.formula_name,
          subtitle: f.formula_latex + ' • ' + f.symbol_meanings_and_si_unit,
          topicId: t.topic_id,
          sectionId: 'section-formulas',
          badge: 'Formula'
        });
      });

      // 3. NCERT Give Reason
      t.level_2_score_booster.ncert_give_reason_questions.forEach((q, idx) => {
        items.push({
          id: `ncert-${t.topic_id}-${idx}`,
          type: 'ncert',
          title: q.how_boards_ask_it,
          subtitle: q.exact_ncert_line + ' (' + q.ncert_page + ')',
          topicId: t.topic_id,
          sectionId: 'section-ncert',
          badge: 'Give Reason'
        });
      });

      // 4. Numerical Clues
      t.level_2_score_booster.numerical_clues.forEach((c, idx) => {
        items.push({
          id: `clue-${t.topic_id}-${idx}`,
          type: 'clue',
          title: c.when_question_says_this,
          subtitle: c.what_it_means_and_formula_to_use_latex,
          topicId: t.topic_id,
          sectionId: 'section-clues',
          badge: 'PYQ Clue'
        });
      });

      // 5. Tricky Traps
      t.level_3_topper_zone.tricky_mcq_and_ar_traps.forEach((trap) => {
        items.push({
          id: `trap-${t.topic_id}-${trap.trap_number}`,
          type: 'trap',
          title: `Trap: ${trap.wrong_belief_the_trap}`,
          subtitle: `Truth: ${trap.what_is_actually_true}`,
          topicId: t.topic_id,
          sectionId: 'section-traps',
          badge: 'Topper Trap'
        });
      });
    });

    // 6. Registries
    data.quick_link_registries.derivations.forEach((d) => {
      items.push({
        id: `reg-${d.deriv_id}`,
        type: 'registry',
        title: `${d.deriv_id}: ${d.title}`,
        subtitle: d.final_formula_latex,
        registryId: d.deriv_id,
        badge: 'Derivation'
      });
    });

    data.quick_link_registries.graphs.forEach((g) => {
      items.push({
        id: `reg-${g.graph_id}`,
        type: 'registry',
        title: `${g.graph_id}: ${g.title_and_axes}`,
        subtitle: g.what_the_graph_looks_like,
        registryId: g.graph_id,
        badge: 'Graph'
      });
    });

    data.quick_link_registries.important_question_types.forEach((a) => {
      items.push({
        id: `reg-${a.arch_qid}`,
        type: 'registry',
        title: `${a.arch_qid}: ${a.question_type_title}`,
        subtitle: a.formula_and_method_to_use_latex,
        registryId: a.arch_qid,
        badge: 'Archetype'
      });
    });

    return items;
  }, [data]);

  const filteredItems = React.useMemo(() => {
    if (!query.trim()) return allSearchableItems.slice(0, 15);
    const q = query.toLowerCase().trim();
    return allSearchableItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(q) ||
          (item.subtitle && item.subtitle.toLowerCase().includes(q))
      )
      .slice(0, 25);
  }, [allSearchableItems, query]);

  const handleSelect = (item: SearchItem) => {
    if (item.type === 'registry' && item.registryId) {
      onOpenRegistry(item.registryId);
    } else if (item.topicId) {
      onSelectTopic(item.topicId, item.sectionId);
    }
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev + 1) % Math.max(1, filteredItems.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) =>
        prev - 1 < 0 ? Math.max(0, filteredItems.length - 1) : prev - 1
      );
    } else if (e.key === 'Enter' && filteredItems[selectedIndex]) {
      e.preventDefault();
      handleSelect(filteredItems[selectedIndex]);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/80 backdrop-blur-sm">
      <div className="fixed inset-0" onClick={onClose} />

      <div
        className="relative w-full max-w-2xl rounded-2xl border border-white/15 bg-[#0D121F] shadow-2xl overflow-hidden flex flex-col max-h-[80vh] z-10"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Bar */}
        <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3.5 sm:px-5">
          <Search className="h-5 w-5 text-cyan-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleKeyDown}
            placeholder="Search formulas, NCERT give-reasons, numerical clues, derivations..."
            className="flex-1 bg-transparent text-sm sm:text-base text-white placeholder-slate-500 focus:outline-hidden"
          />
          <kbd className="hidden sm:inline-block rounded-md border border-white/10 bg-white/5 px-2 py-0.5 font-mono text-[11px] text-slate-400">
            ESC
          </kbd>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:text-white sm:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Results List */}
        <div className="flex-1 overflow-y-auto p-2 divide-y divide-white/5">
          {filteredItems.length === 0 ? (
            <div className="py-12 text-center text-slate-500">
              <Search className="h-8 w-8 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No physics concepts or formulas found for "{query}"</p>
            </div>
          ) : (
            filteredItems.map((item, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelect(item)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`flex items-center justify-between gap-3 rounded-xl p-3 cursor-pointer transition-colors ${
                    isSelected ? 'bg-cyan-500/15 border border-cyan-500/30' : 'hover:bg-white/5'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-lg bg-slate-900 border border-white/10 text-slate-400 flex-shrink-0">
                      {item.type === 'formula' && <Calculator className="h-3.5 w-3.5 text-cyan-400" />}
                      {item.type === 'ncert' && <BookOpen className="h-3.5 w-3.5 text-amber-400" />}
                      {item.type === 'clue' && <HelpCircle className="h-3.5 w-3.5 text-sky-400" />}
                      {item.type === 'trap' && <AlertTriangle className="h-3.5 w-3.5 text-rose-400" />}
                      {item.type === 'registry' && <LineChart className="h-3.5 w-3.5 text-purple-400" />}
                      {item.type === 'topic' && <Compass className="h-3.5 w-3.5 text-emerald-400" />}
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs sm:text-sm font-semibold text-white truncate">
                          {item.title}
                        </span>
                        <span className="rounded-sm bg-white/5 px-1.5 py-0.2 font-mono text-[10px] text-slate-400 border border-white/10">
                          {item.badge}
                        </span>
                      </div>
                      {item.subtitle && (
                        <p className="text-xs text-slate-400 truncate line-clamp-1">
                          {item.subtitle}
                        </p>
                      )}
                    </div>
                  </div>

                  <ArrowRight
                    className={`h-4 w-4 flex-shrink-0 transition-transform ${
                      isSelected ? 'text-cyan-400 translate-x-0.5' : 'text-slate-600'
                    }`}
                  />
                </div>
              );
            })
          )}
        </div>

        {/* Footer shortcuts */}
        <div className="border-t border-white/10 bg-slate-950/60 px-4 py-2.5 flex items-center justify-between text-[11px] font-mono text-slate-400">
          <div className="flex items-center gap-3">
            <span>↑↓ Navigate</span>
            <span>↵ Select</span>
          </div>
          <span>Showing {filteredItems.length} results</span>
        </div>
      </div>
    </div>
  );
};

export default PhysicsSearchModal;
