import React, { useState, useMemo, useEffect } from "react";
import {
  Target,
  List,
  Crosshair,
  ChevronLeft,
  ChevronRight,
  Search,
  Flame,
  CheckCircle2,
  Filter,
} from "lucide-react";
import { useLuminaSystem } from "../../context/LuminaSystemContext";
import { QuestionCard } from "./QuestionCard";
import { InlineMathText } from "../shared/MathBlock";

const EXAM_FORMAT_FILTERS = [
  { id: "ALL", label: "All Formats" },
  { id: "1M_MCQ", label: "1M MCQ" },
  { id: "1M_AR", label: "1M A-R" },
  { id: "2M_SA1", label: "2M SA-I" },
  { id: "3M_SA2", label: "3M SA-II" },
  { id: "4M_CASE", label: "4M Case" },
  { id: "5M_LA", label: "5M LA" },
];

export function QuestionsBankView() {
  const {
    data,
    activePlan,
    activeTier,
    activeQuestionId,
    setActiveQuestionId,
    completedQuestions,
  } = useLuminaSystem();

  const questions = useMemo(() => data?.questions || [], [data]);
  const topics = useMemo(() => data?.cheatbook?.chapter_topics || [], [data]);

  const [tierFilter, setTierFilter] = useState("ALL");
  const [topicFilter, setTopicFilter] = useState("ALL");
  const [formatFilter, setFormatFilter] = useState("ALL");
  const [onlyPareto, setOnlyPareto] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState("list"); // "list" | "focus"
  const [focusIndex, setFocusIndex] = useState(0);

  // Count questions per tier
  const tierCounts = useMemo(() => {
    const counts = {
      myPlan: (activePlan?.assigned_question_ids || []).length,
      tier1: 0,
      tier2: 0,
      tier3: 0,
      all: questions.length,
    };
    questions.forEach((q) => {
      const t = String(q.student_tier || "");
      if (t.includes("Tier 1") || t.includes("Weak")) counts.tier1 += 1;
      else if (t.includes("Tier 2") || t.includes("Moderate"))
        counts.tier2 += 1;
      else if (t.includes("Tier 3") || t.includes("Strong")) counts.tier3 += 1;
    });
    return counts;
  }, [questions, activePlan]);

  const assignedSet = useMemo(
    () => new Set(activePlan?.assigned_question_ids || []),
    [activePlan]
  );

  const filteredQuestions = useMemo(() => {
    const qLower = searchQuery.trim().toLowerCase();

    return questions.filter((q) => {
      // Tier filter
      if (tierFilter === "MY_PLAN" && !assignedSet.has(q.question_id)) {
        return false;
      }
      if (
        tierFilter === "Tier 1: Weak" &&
        !String(q.student_tier).includes("Tier 1")
      ) {
        return false;
      }
      if (
        tierFilter === "Tier 2: Moderate" &&
        !String(q.student_tier).includes("Tier 2")
      ) {
        return false;
      }
      if (
        tierFilter === "Tier 3: Strong" &&
        !String(q.student_tier).includes("Tier 3")
      ) {
        return false;
      }

      // Topic filter
      if (topicFilter !== "ALL" && q.system_links?.topic_id !== topicFilter) {
        return false;
      }

      // Format filter
      if (formatFilter !== "ALL" && q.exam_format !== formatFilter) {
        return false;
      }

      // Pareto filter
      if (onlyPareto && q.priority !== "MUST_DO_PARETO") {
        return false;
      }

      // Search query
      if (qLower) {
        const hay = `${q.question_id} ${q.title} ${q.source_citation || ""} ${
          q.question_statement?.text || ""
        } ${q.system_links?.arch_qid || ""}`.toLowerCase();
        if (!hay.includes(qLower)) return false;
      }

      return true;
    });
  }, [
    questions,
    tierFilter,
    topicFilter,
    formatFilter,
    onlyPareto,
    searchQuery,
    assignedSet,
  ]);

  // If navigated to a specific question ID via QuickPeek or CommandPalette, focus or scroll to it
  useEffect(() => {
    if (!activeQuestionId) return;
    const idx = filteredQuestions.findIndex(
      (q) => q.question_id === activeQuestionId
    );
    if (idx >= 0) {
      setFocusIndex(idx);
      setTimeout(() => {
        const el = document.getElementById(`question-${activeQuestionId}`);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 80);
    } else {
      // Reset filters if the target question was hidden by current filters
      setTierFilter("ALL");
      setTopicFilter("ALL");
      setFormatFilter("ALL");
      setOnlyPareto(false);
    }
  }, [activeQuestionId]);

  // Keyboard navigation in Focus Stepper Mode
  useEffect(() => {
    if (viewMode !== "focus") return;
    const handleKey = (e) => {
      if (
        document.activeElement?.tagName === "INPUT" ||
        document.activeElement?.tagName === "SELECT"
      ) {
        return;
      }
      if (e.key === "ArrowRight") {
        setFocusIndex((i) =>
          filteredQuestions.length > 0
            ? Math.min(filteredQuestions.length - 1, i + 1)
            : 0
        );
      } else if (e.key === "ArrowLeft") {
        setFocusIndex((i) => Math.max(0, i - 1));
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [viewMode, filteredQuestions.length]);

  const safeFocusIndex = Math.min(
    focusIndex,
    Math.max(0, filteredQuestions.length - 1)
  );
  const currentFocusQuestion = filteredQuestions[safeFocusIndex] || null;

  const solvedInFilteredCount = useMemo(() => {
    const solvedSet = new Set(completedQuestions);
    return filteredQuestions.filter((q) => solvedSet.has(q.question_id)).length;
  }, [filteredQuestions, completedQuestions]);

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-6 py-6 pb-24 space-y-5">
      {/* Studio Title & View Mode Switcher */}
      <div className="p-5 rounded-2xl bg-white border border-neutral-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 font-mono text-xs font-semibold">
                <Target className="w-3.5 h-3.5" />
                75-QUESTION ADAPTIVE BANK
              </span>
              <span className="font-mono text-xs text-neutral-500">
                18 Board Archetypes • 2003–2026 PYQs
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-neutral-900">
              Progressive Active-Recall Question Studio
            </h1>
          </div>

          {/* List View vs Focus Stepper Mode Toggle */}
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center bg-neutral-100 p-1 rounded-xl border border-neutral-200">
              <button
                type="button"
                onClick={() => setViewMode("list")}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === "list"
                    ? "bg-white text-neutral-900 shadow-2xs border border-neutral-200/80"
                    : "text-neutral-600 hover:text-neutral-900"
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>📋 List View</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setFocusIndex(0);
                  setViewMode("focus");
                }}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  viewMode === "focus"
                    ? "bg-neutral-900 text-white shadow-2xs"
                    : "text-neutral-600 hover:text-neutral-900"
                }`}
              >
                <Crosshair className="w-3.5 h-3.5" />
                <span>🎯 Focus Stepper Mode</span>
              </button>
            </div>
          </div>
        </div>

        {/* Tier Switcher Pills */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          <button
            type="button"
            onClick={() => setTierFilter("ALL")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              tierFilter === "ALL"
                ? "bg-neutral-900 text-white border-neutral-900"
                : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50"
            }`}
          >
            All [{tierCounts.all}]
          </button>

          <button
            type="button"
            onClick={() => setTierFilter("MY_PLAN")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              tierFilter === "MY_PLAN"
                ? "bg-neutral-900 text-white border-neutral-900"
                : "bg-neutral-50 text-neutral-800 border-neutral-200 hover:bg-neutral-100"
            }`}
          >
            ⚡ My Assigned Plan [{tierCounts.myPlan}]
          </button>

          <button
            type="button"
            onClick={() => setTierFilter("Tier 1: Weak")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              tierFilter === "Tier 1: Weak"
                ? "bg-emerald-600 text-white border-emerald-600"
                : "bg-emerald-50/70 text-emerald-800 border-emerald-200 hover:bg-emerald-100/70"
            }`}
          >
            🛡️ Tier 1: Weak (35+/70) [{tierCounts.tier1}]
          </button>

          <button
            type="button"
            onClick={() => setTierFilter("Tier 2: Moderate")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              tierFilter === "Tier 2: Moderate"
                ? "bg-indigo-600 text-white border-indigo-600"
                : "bg-indigo-50/70 text-indigo-800 border-indigo-200 hover:bg-indigo-100/70"
            }`}
          >
            🚀 Tier 2: Moderate (55+/70) [{tierCounts.tier2}]
          </button>

          <button
            type="button"
            onClick={() => setTierFilter("Tier 3: Strong")}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              tierFilter === "Tier 3: Strong"
                ? "bg-purple-600 text-white border-purple-600"
                : "bg-purple-50/70 text-purple-800 border-purple-200 hover:bg-purple-100/70"
            }`}
          >
            👑 Tier 3: Strong (70/70) [{tierCounts.tier3}]
          </button>
        </div>

        {/* Topic, Format & Search Filters */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-2.5 pt-2 border-t border-neutral-100">
          {/* Topic Selector */}
          <div className="md:col-span-4 flex items-center gap-2 bg-neutral-50 px-3 py-2 rounded-xl border border-neutral-200">
            <Filter className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="w-full text-xs font-medium text-neutral-800 bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="ALL">All 12 Chapter Topics</option>
              {topics.map((t) => (
                <option key={t.topic_id} value={t.topic_id}>
                  {t.topic_id}: {t.topic_name}
                </option>
              ))}
            </select>
          </div>

          {/* Search Input */}
          <div className="md:col-span-5 flex items-center gap-2 bg-neutral-50 px-3 py-2 rounded-xl border border-neutral-200">
            <Search className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by Q_ID, keyword, year (e.g. 2025, slab, dipole)..."
              className="w-full text-xs text-neutral-800 bg-transparent focus:outline-none"
            />
          </div>

          {/* Pareto Toggle */}
          <div className="md:col-span-3 flex items-center justify-end">
            <button
              type="button"
              onClick={() => setOnlyPareto((v) => !v)}
              className={`w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                onlyPareto
                  ? "bg-amber-500 text-white border-amber-500"
                  : "bg-amber-50/70 text-amber-900 border-amber-200 hover:bg-amber-100/70"
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Must-Do Pareto Only</span>
            </button>
          </div>
        </div>

        {/* Exam Format Filter Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
          <div className="flex flex-wrap items-center gap-1.5">
            {EXAM_FORMAT_FILTERS.map((fmt) => (
              <button
                key={fmt.id}
                type="button"
                onClick={() => setFormatFilter(fmt.id)}
                className={`px-2.5 py-1 rounded-lg font-mono text-xs font-medium transition-colors cursor-pointer ${
                  formatFilter === fmt.id
                    ? "bg-neutral-900 text-white"
                    : "bg-neutral-100 text-neutral-600 hover:bg-neutral-200"
                }`}
              >
                {fmt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1.5 text-xs font-mono text-neutral-600">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>
              Solved:{" "}
              <strong className="text-neutral-900">
                {solvedInFilteredCount}/{filteredQuestions.length}
              </strong>
            </span>
          </div>
        </div>
      </div>

      {/* Empty State */}
      {filteredQuestions.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border border-neutral-200 text-center space-y-3">
          <p className="text-sm font-semibold text-neutral-800">
            No questions match your current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setTierFilter("ALL");
              setTopicFilter("ALL");
              setFormatFilter("ALL");
              setOnlyPareto(false);
              setSearchQuery("");
            }}
            className="px-4 py-2 rounded-xl bg-neutral-900 text-white text-xs font-semibold cursor-pointer"
          >
            Reset All Filters
          </button>
        </div>
      ) : viewMode === "focus" ? (
        /* FOCUS STEPPER MODE */
        <div className="space-y-4">
          {/* Focus Navigation Bar */}
          <div className="p-3.5 rounded-2xl bg-white border border-neutral-200 flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              disabled={safeFocusIndex === 0}
              onClick={() => setFocusIndex((i) => Math.max(0, i - 1))}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 disabled:opacity-40 text-xs font-semibold text-neutral-800 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span>Prev Question (←)</span>
            </button>

            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-neutral-900 text-white">
                {safeFocusIndex + 1} / {filteredQuestions.length}
              </span>
              <span className="text-xs text-neutral-500 hidden sm:inline">
                Use{" "}
                <kbd className="font-mono px-1.5 py-0.5 rounded bg-neutral-100 border border-neutral-200">
                  ←
                </kbd>{" "}
                <kbd className="font-mono px-1.5 py-0.5 rounded bg-neutral-100 border border-neutral-200">
                  →
                </kbd>{" "}
                arrow keys for rapid drill
              </span>
            </div>

            <button
              type="button"
              disabled={safeFocusIndex >= filteredQuestions.length - 1}
              onClick={() =>
                setFocusIndex((i) =>
                  Math.min(filteredQuestions.length - 1, i + 1)
                )
              }
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-neutral-900 hover:bg-neutral-800 disabled:opacity-40 text-xs font-semibold text-white cursor-pointer"
            >
              <span>Next Question (→)</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Question Pill Strip */}
          <div className="flex items-center gap-1.5 overflow-x-auto py-1 no-scrollbar">
            {filteredQuestions.map((q, idx) => {
              const isCurrent = idx === safeFocusIndex;
              const isDone = completedQuestions.includes(q.question_id);
              return (
                <button
                  key={q.question_id}
                  type="button"
                  onClick={() => setFocusIndex(idx)}
                  className={`px-2.5 py-1 rounded-lg font-mono text-xs font-semibold border shrink-0 transition-all cursor-pointer ${
                    isCurrent
                      ? "bg-neutral-900 text-white border-neutral-900"
                      : isDone
                      ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                      : "bg-white text-neutral-600 border-neutral-200 hover:bg-neutral-50"
                  }`}
                >
                  {q.question_id}
                </button>
              );
            })}
          </div>

          {currentFocusQuestion && (
            <QuestionCard
              key={currentFocusQuestion.question_id}
              question={currentFocusQuestion}
            />
          )}
        </div>
      ) : (
        /* LIST VIEW MODE */
        <div className="space-y-4">
          {filteredQuestions.map((q) => (
            <QuestionCard key={q.question_id} question={q} />
          ))}
        </div>
      )}
    </div>
  );
}

export default QuestionsBankView;
