import React, { useState, useEffect, useMemo, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  X,
  BookOpen,
  PenTool,
  LineChart,
  Target,
  Sigma,
  Compass,
  ArrowUpRight,
  Eye,
  Flame,
} from "lucide-react";
import { useLuminaSystem } from "../../context/LuminaSystemContext";
import { InlineMathText } from "../shared/MathBlock";

const CATEGORY_TABS = [
  { id: "ALL", label: "All" },
  { id: "topic", label: "Topics (12)" },
  { id: "derivation", label: "Derivations (16)" },
  { id: "graph", label: "Graphs (12)" },
  { id: "question", label: "Questions (75)" },
  { id: "formula", label: "Formulas" },
  { id: "archetype", label: "Archetypes (18)" },
];

export function CommandPalette() {
  const {
    data,
    isCommandPaletteOpen,
    setIsCommandPaletteOpen,
    openPeek,
    navigateToFullStudio,
  } = useLuminaSystem();

  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("ALL");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef(null);

  useEffect(() => {
    if (isCommandPaletteOpen) {
      setSelectedIndex(0);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 40);
    }
  }, [isCommandPaletteOpen]);

  // Build unified searchable index across Topics, Derivations, Graphs, Archetypes, Formulas, and Questions
  const allItems = useMemo(() => {
    if (!data) return [];
    const results = [];

    // 1. Topics
    (data.cheatbook?.chapter_topics || []).forEach((t) => {
      results.push({
        type: "topic",
        id: t.topic_id,
        title: t.topic_name,
        subtitle: `NCERT ${t.ncert_section || ""} • ${t.weightage_estimate || ""}`,
        tier: "Topic",
        isPareto: t.priority === "MUST_DO_PARETO",
        keywords: `${t.topic_id} ${t.topic_name} ${t.ncert_section || ""} ${
          t.level_1_core_pass?.plain_english_intuition || ""
        }`.toLowerCase(),
      });
    });

    // 2. Derivations
    (data.derivations || []).forEach((d) => {
      results.push({
        type: "derivation",
        id: d.derivation_id,
        title: d.title,
        subtitle: `${d.total_marks || 3}M • ${d.student_tier || ""} • ${(
          d.cbse_years_asked || []
        )
          .slice(0, 3)
          .join(", ")}`,
        tier: d.student_tier,
        isPareto: d.priority === "MUST_DO_PARETO",
        keywords: `${d.derivation_id} ${d.title} ${(
          d.cbse_years_asked || []
        ).join(" ")} ${d.final_boxed_result?.equation || ""}`.toLowerCase(),
      });
    });

    // 3. Graphs
    (data.graphs || []).forEach((g) => {
      results.push({
        type: "graph",
        id: g.graph_id,
        title: g.title,
        subtitle: `${g.student_tier || ""} • ${
          g.axes_and_variables?.x_axis || ""
        } vs ${g.axes_and_variables?.y_axis || ""}`,
        tier: g.student_tier,
        isPareto: g.priority === "MUST_DO_PARETO",
        keywords: `${g.graph_id} ${g.title} ${
          g.governing_equations?.primary_equation || ""
        }`.toLowerCase(),
      });
    });

    // 4. Questions
    (data.questions || []).forEach((q) => {
      results.push({
        type: "question",
        id: q.question_id,
        title: q.title,
        subtitle: `${q.exam_format || ""} (${q.total_marks}M) • ${
          q.source_citation || ""
        }`,
        tier: q.student_tier,
        isPareto: q.priority === "MUST_DO_PARETO",
        keywords: `${q.question_id} ${q.title} ${q.source_citation || ""} ${
          q. exam_format || ""
        } ${q.system_links?.topic_id || ""} ${
          q.question_statement?.text || ""
        }`.toLowerCase(),
      });
    });

    // 5. Formulas
    Object.values(data.lookups?.formulasById || {}).forEach((f) => {
      results.push({
        type: "formula",
        id: f.formula_id,
        title: f.title,
        subtitle: f.equation || f.topic_name || "",
        tier: f.topic_id,
        isPareto: false,
        keywords: `${f.formula_id} ${f.title} ${f.equation || ""} ${
          f.when_to_use || ""
        }`.toLowerCase(),
      });
    });

    // 6. Archetypes
    Object.values(data.lookups?.archetypesById || {}).forEach((a) => {
      results.push({
        type: "archetype",
        id: a.arch_qid,
        title: a.archetype_name,
        subtitle: `Topic: ${a.topic_id || ""}`,
        tier: "Archetype",
        isPareto: false,
        keywords: `${a.arch_qid} ${a.archetype_name} ${
          a.topic_id || ""
        }`.toLowerCase(),
      });
    });

    return results;
  }, [data]);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allItems
      .filter((item) => {
        if (activeCategory !== "ALL" && item.type !== activeCategory) {
          return false;
        }
        if (!q) return true;
        return (
          item.id.toLowerCase().includes(q) ||
          item.title.toLowerCase().includes(q) ||
          item.keywords.includes(q)
        );
      })
      .slice(0, 40);
  }, [allItems, query, activeCategory]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query, activeCategory]);

  useEffect(() => {
    if (!isCommandPaletteOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setIsCommandPaletteOpen(false);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filteredItems.length > 0 ? (prev + 1) % filteredItems.length : 0
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) =>
          filteredItems.length > 0
            ? (prev - 1 + filteredItems.length) % filteredItems.length
            : 0
        );
      } else if (e.key === "Enter" && filteredItems[selectedIndex]) {
        e.preventDefault();
        const chosen = filteredItems[selectedIndex];
        setIsCommandPaletteOpen(false);
        navigateToFullStudio(chosen);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [
    isCommandPaletteOpen,
    filteredItems,
    selectedIndex,
    setIsCommandPaletteOpen,
    navigateToFullStudio,
  ]);

  const getTypeIcon = (type) => {
    switch (type) {
      case "topic":
        return <BookOpen className="w-4 h-4 text-emerald-600" />;
      case "derivation":
        return <PenTool className="w-4 h-4 text-indigo-600" />;
      case "graph":
        return <LineChart className="w-4 h-4 text-purple-600" />;
      case "question":
        return <Target className="w-4 h-4 text-rose-600" />;
      case "formula":
        return <Sigma className="w-4 h-4 text-amber-600" />;
      default:
        return <Compass className="w-4 h-4 text-sky-600" />;
    }
  };

  return (
    <AnimatePresence>
      {isCommandPaletteOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#0c0f12]/80 backdrop-blur-sm flex items-start justify-center pt-12 sm:pt-20 px-3"
          onClick={() => setIsCommandPaletteOpen(false)}
        >
          <motion.div
            initial={{ scale: 0.96, opacity: 0, y: -12 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.96, opacity: 0, y: -12 }}
            transition={{ type: "spring", stiffness: 400, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl bg-[#12161a] text-[#ecebe6] rounded-2xl border border-white/10 shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
          >
            {/* Spotlight Search Input */}
            <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/8 bg-[#171d22]/50">
              <Search className="w-5 h-5 text-[#737c78] shrink-0" />
              <input
                ref={inputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Search any ID or concept (e.g. "DERIV_03", "wheatstone", "Q_15", "dipole")...'
                className="w-full text-sm text-[#ecebe6] placeholder:text-[#737c78] focus:outline-none bg-transparent"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  className="p-1 rounded-md text-[#737c78] hover:text-[#ecebe6] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsCommandPaletteOpen(false)}
                className="font-mono text-[11px] px-2 py-0.5 rounded bg-white/10 text-[#b5bcba] hover:bg-white/15 cursor-pointer"
              >
                ESC
              </button>
            </div>

            {/* Category Filter Pills */}
            <div className="flex items-center gap-1.5 px-4 py-2 bg-[#12161a] border-b border-white/8 overflow-x-auto no-scrollbar">
              {CATEGORY_TABS.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    activeCategory === cat.id
                      ? "bg-[#8fcab5]/15 text-[#8fcab5] border border-[#8fcab5]/30"
                      : "bg-white/5 text-[#b5bcba] hover:bg-white/10 border border-white/5"
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            {/* Results List */}
            <div className="flex-1 overflow-y-auto divide-y divide-white/5">
              {filteredItems.length === 0 ? (
                <div className="py-12 px-4 text-center text-sm text-[#737c78]">
                  No matches found for{" "}
                  <span className="font-mono font-semibold text-[#ecebe6]">
                    "{query}"
                  </span>
                  . Try searching by ID like{" "}
                  <span className="font-mono text-[#a3bdea]">TOPIC_03</span>,{" "}
                  <span className="font-mono text-[#8fcab5]">DERIV_03</span>, or{" "}
                  <span className="font-mono text-[#e6c17a]">Q_15</span>.
                </div>
              ) : (
                filteredItems.map((item, idx) => {
                  const isSelected = idx === selectedIndex;
                  return (
                    <div
                      key={`${item.type}-${item.id}`}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      className={`px-4 py-3 flex items-center justify-between gap-3 transition-colors ${
                        isSelected
                          ? "bg-[#8fcab5]/10 border-l-2 border-[#8fcab5]"
                          : "hover:bg-white/5"
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setIsCommandPaletteOpen(false);
                          navigateToFullStudio(item);
                        }}
                        className="flex items-start gap-3 text-left min-w-0 flex-1 cursor-pointer"
                      >
                        <div className="mt-0.5 p-2 rounded-xl bg-white/5 border border-white/10 shadow-2xs shrink-0 text-[#b5bcba]">
                          {getTypeIcon(item.type)}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-xs font-bold px-1.5 py-0.5 rounded bg-white/10 text-white border border-white/10">
                              {item.id}
                            </span>
                            {item.isPareto && (
                              <span className="inline-flex items-center gap-0.5 text-[10px] font-mono font-semibold px-1.5 py-0.5 rounded bg-[#e6c17a]/15 text-[#e6c17a] border border-[#e6c17a]/30">
                                <Flame className="w-2.5 h-2.5 text-[#e6c17a]" />
                                PARETO
                              </span>
                            )}
                            <span className="text-sm font-semibold text-[#ecebe6] truncate">
                              <InlineMathText text={item.title} />
                            </span>
                          </div>
                          {item.subtitle && (
                            <p className="text-xs text-[#737c78] truncate mt-0.5">
                              <InlineMathText text={item.subtitle} />
                            </p>
                          )}
                        </div>
                      </button>

                      {/* Action Buttons: Quick Peek vs Open Studio */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsCommandPaletteOpen(false);
                            openPeek(item.type, item.id);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-[#b5bcba] bg-white/5 hover:bg-white/10 border border-white/10 transition-colors cursor-pointer"
                          title="Slide open in Instant Quick-Peek Drawer"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#737c78]" />
                          <span className="hidden sm:inline">Peek</span>
                        </button>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setIsCommandPaletteOpen(false);
                            navigateToFullStudio(item);
                          }}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-white bg-white/15 hover:bg-white/20 border border-white/20 transition-colors cursor-pointer"
                          title="Jump to Full Studio View"
                        >
                          <span className="hidden sm:inline">Studio</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer Shortcuts Legend */}
            <div className="px-4 py-2.5 bg-neutral-50 border-t border-neutral-200 flex items-center justify-between text-[11px] text-neutral-500">
              <div className="flex items-center gap-3">
                <span>
                  <kbd className="font-mono px-1.5 py-0.5 rounded bg-white border border-neutral-200">
                    ↑↓
                  </kbd>{" "}
                  Navigate
                </span>
                <span>
                  <kbd className="font-mono px-1.5 py-0.5 rounded bg-white border border-neutral-200">
                    ↵
                  </kbd>{" "}
                  Open Studio
                </span>
              </div>
              <span className="font-mono">
                {filteredItems.length} relational matches
              </span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export default CommandPalette;
