import React, { useState, useMemo } from "react";
import {
  PenTool,
  Flame,
  CheckCircle2,
  Eye,
  EyeOff,
  Sparkles,
  AlertTriangle,
  HelpCircle,
  Filter,
  Layers,
  X,
  ChevronDown,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLuminaSystem } from "../../context/LuminaSystemContext";
import {
  MathBlock,
  InlineMathText,
  ForeignKeyBadge,
} from "../shared/MathBlock";
import { SvgBlueprintCard } from "../shared/SvgBlueprintCard";

export function DerivationsStudioView() {
  const {
    data,
    activePlan,
    activeDerivationId,
    setActiveDerivationId,
    completedDerivations,
    toggleDerivationDone,
    openPeek,
  } = useLuminaSystem();

  const allDerivations = useMemo(() => data?.derivations || [], [data]);
  const allTopics = useMemo(
    () => data?.cheatbook?.chapter_topics || [],
    [data]
  );

  const [filterMode, setFilterMode] = useState("ALL"); // "ALL" | "PARETO" | "MY_PLAN"
  const [topicFilter, setTopicFilter] = useState("ALL");
  const [recallMode, setRecallMode] = useState(false);
  const [revealedSteps, setRevealedSteps] = useState({});
  const [mobileListOpen, setMobileListOpen] = useState(false);

  const assignedSet = useMemo(
    () => new Set(activePlan?.assigned_deriv_ids || []),
    [activePlan]
  );

  const filteredDerivations = useMemo(() => {
    return allDerivations.filter((d) => {
      if (filterMode === "PARETO" && d.priority !== "MUST_DO_PARETO") {
        return false;
      }
      if (filterMode === "MY_PLAN" && !assignedSet.has(d.derivation_id)) {
        return false;
      }
      if (
        topicFilter !== "ALL" &&
        !(d.system_links?.topic_ids || []).includes(topicFilter)
      ) {
        return false;
      }
      return true;
    });
  }, [allDerivations, filterMode, topicFilter, assignedSet]);

  const activeDerivation = useMemo(() => {
    const found =
      filteredDerivations.find(
        (d) => d.derivation_id === activeDerivationId
      ) ||
      allDerivations.find((d) => d.derivation_id === activeDerivationId) ||
      filteredDerivations[0] ||
      allDerivations[0] ||
      null;
    return found;
  }, [filteredDerivations, allDerivations, activeDerivationId]);

  if (!activeDerivation) return null;

  const derivId = activeDerivation.derivation_id;
  const isPracticed = completedDerivations.includes(derivId);
  const links = activeDerivation.system_links || {};
  const anchor = activeDerivation.three_step_memory_anchor || {};
  const steps = Array.isArray(activeDerivation.step_by_step_cbse_osm_script)
    ? activeDerivation.step_by_step_cbse_osm_script
    : [];
  const diagrams = Array.isArray(activeDerivation.diagrams)
    ? activeDerivation.diagrams
    : [];
  const finalBox = activeDerivation.final_boxed_result || {};
  const mistakes = Array.isArray(
    activeDerivation.common_mistakes_that_cost_marks
  )
    ? activeDerivation.common_mistakes_that_cost_marks
    : [];
  const howBoardAsks = Array.isArray(
    activeDerivation.how_board_asks_this_derivation
  )
    ? activeDerivation.how_board_asks_this_derivation
    : [];
  const extraExtension =
    activeDerivation.extension_usually_attached_for_extra_2_marks || null;

  const toggleStepReveal = (stepNum) => {
    const key = `${derivId}_${stepNum}`;
    setRevealedSteps((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const revealAllForCurrent = () => {
    const updates = {};
    steps.forEach((s) => {
      updates[`${derivId}_${s.step_number}`] = true;
    });
    updates[`${derivId}_final`] = true;
    setRevealedSteps((prev) => ({ ...prev, ...updates }));
  };

  const hideAllForCurrent = () => {
    const updates = {};
    steps.forEach((s) => {
      updates[`${derivId}_${s.step_number}`] = false;
    });
    updates[`${derivId}_final`] = false;
    setRevealedSteps((prev) => ({ ...prev, ...updates }));
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-5 py-5 pb-28 space-y-5">
      {/* Top Filter & Recall Mode Control Bar */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-neutral-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200 font-mono text-xs font-semibold">
                <PenTool className="w-3.5 h-3.5" />
                SURGICAL DERIVATION STUDIO
              </span>
              <span className="font-mono text-xs text-neutral-500">
                16 Board Derivations • Step-Marked Scripts
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-neutral-900">
              CBSE Step-Marked Derivations & 3-Step Memory Anchors
            </h1>
          </div>

          {/* Interactive Exam-Hall Recall Mode Toggle */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRecallMode((v) => !v)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                recallMode
                  ? "bg-indigo-600 text-white border-indigo-600 shadow-sm"
                  : "bg-neutral-50 hover:bg-neutral-100 text-neutral-800 border-neutral-200"
              }`}
            >
              {recallMode ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4 text-indigo-600" />
              )}
              <span>
                {recallMode
                  ? "Exam-Hall Recall Mode: ON (Tap Blurred Equations)"
                  : "Enable Exam-Hall Recall Mode"}
              </span>
            </button>
          </div>
        </div>

        {/* Filter Pills + Topic Dropdown */}
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-100">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilterMode("ALL")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                filterMode === "ALL"
                  ? "bg-neutral-900 text-white border-neutral-900"
                  : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50"
              }`}
            >
              All ({allDerivations.length})
            </button>

            <button
              type="button"
              onClick={() => setFilterMode("PARETO")}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                filterMode === "PARETO"
                  ? "bg-amber-500 text-white border-amber-500"
                  : "bg-amber-50/70 text-amber-900 border-amber-200 hover:bg-amber-100/70"
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              <span>Must-Do Pareto</span>
            </button>

            <button
              type="button"
              onClick={() => setFilterMode("MY_PLAN")}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                filterMode === "MY_PLAN"
                  ? "bg-indigo-600 text-white border-indigo-600"
                  : "bg-indigo-50/70 text-indigo-800 border-indigo-200 hover:bg-indigo-100/70"
              }`}
            >
              ⚡ My Assigned Plan ({assignedSet.size})
            </button>
          </div>

          <div className="flex items-center gap-2 bg-neutral-50 px-3 py-1.5 rounded-xl border border-neutral-200">
            <Filter className="w-3.5 h-3.5 text-neutral-400" />
            <select
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="text-xs font-medium text-neutral-800 bg-transparent focus:outline-none cursor-pointer"
            >
              <option value="ALL">By Topic: All 12 Topics</option>
              {allTopics.map((t) => (
                <option key={t.topic_id} value={t.topic_id}>
                  {t.topic_id}: {t.topic_name}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Split Layout: Left Derivation Playlist + Right Active Derivation Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Sidebar Playlist (Desktop) */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-18 max-h-[calc(100vh-5.5rem)] overflow-y-auto pr-1 space-y-2">
          {filteredDerivations.map((d) => {
            const isSelected = d.derivation_id === derivId;
            const isDone = completedDerivations.includes(d.derivation_id);
            const isPareto = d.priority === "MUST_DO_PARETO";

            return (
              <button
                key={d.derivation_id}
                type="button"
                onClick={() => {
                  setActiveDerivationId(d.derivation_id);
                  window.scrollTo({ top: 0, behavior: "smooth" });
                }}
                className={`w-full p-3 rounded-xl border text-left transition-all flex flex-col gap-1.5 cursor-pointer ${
                  isSelected
                    ? "bg-neutral-900 text-white border-neutral-900 shadow-xs"
                    : "bg-white hover:bg-neutral-50 text-neutral-800 border-neutral-200/90"
                }`}
              >
                <div className="flex items-center justify-between gap-1.5">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`font-mono text-xs font-bold ${
                        isSelected ? "text-indigo-300" : "text-indigo-700"
                      }`}
                    >
                      {d.derivation_id}
                    </span>
                    <span
                      className={`font-mono text-[10px] px-1.5 py-0.2 rounded ${
                        isSelected
                          ? "bg-white/15 text-white"
                          : "bg-neutral-100 text-neutral-600"
                      }`}
                    >
                      {d.total_marks}M
                    </span>
                    {isPareto && (
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-50 text-amber-800 border border-amber-300">
                        🔥
                      </span>
                    )}
                  </div>
                  <CheckCircle2
                    className={`w-4 h-4 shrink-0 ${
                      isDone
                        ? "text-emerald-500"
                        : isSelected
                        ? "text-neutral-600"
                        : "text-neutral-200"
                    }`}
                  />
                </div>
                <div
                  className={`text-xs font-semibold leading-snug line-clamp-2 ${
                    isSelected ? "text-white" : "text-neutral-800"
                  }`}
                >
                  <InlineMathText text={d.title} />
                </div>
              </button>
            );
          })}
        </aside>

        {/* Right Active Derivation Canvas */}
        <main className="lg:col-span-9 space-y-5">
          {/* 1. Derivation Card Header */}
          <div className="p-4 sm:p-6 rounded-2xl bg-white border border-neutral-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-600 text-white">
                    {derivId}
                  </span>
                  <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-neutral-100 text-neutral-800 border border-neutral-200">
                    {activeDerivation.total_marks || 3} Marks • Section{" "}
                    {activeDerivation.section || "C/E"}
                  </span>
                  <span className="font-mono text-xs px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200">
                    {activeDerivation.student_tier}
                  </span>
                  {activeDerivation.priority === "MUST_DO_PARETO" && (
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-300">
                      <Flame className="w-3.5 h-3.5 text-amber-600" />
                      MUST-DO PARETO
                    </span>
                  )}
                </div>

                <h2 className="text-lg sm:text-2xl font-bold text-neutral-900">
                  <InlineMathText text={activeDerivation.title} />
                </h2>

                {/* CBSE Years Asked Pills */}
                {Array.isArray(activeDerivation.cbse_years_asked) &&
                  activeDerivation.cbse_years_asked.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="font-mono text-[11px] font-semibold text-neutral-500">
                        CBSE Citations:
                      </span>
                      {activeDerivation.cbse_years_asked.map((yr, i) => (
                        <span
                          key={i}
                          className="font-mono text-[11px] px-2 py-0.5 rounded bg-neutral-50 text-neutral-700 border border-neutral-200"
                        >
                          {yr}
                        </span>
                      ))}
                    </div>
                  )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleDerivationDone(derivId)}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    isPracticed
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                      : "bg-white text-neutral-800 border-neutral-300 hover:bg-neutral-50"
                  }`}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {isPracticed
                      ? "Derivation Practiced ✓"
                      : "Mark Derivation Practiced"}
                  </span>
                </button>
              </div>
            </div>

            {/* Foreign-Key Relational Links Strip */}
            <div className="pt-3 border-t border-neutral-100 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-mono text-neutral-400 mr-1">
                Relational Links:
              </span>
              {(links.topic_ids || []).map((tid) => (
                <ForeignKeyBadge key={tid} id={tid} onClick={openPeek} />
              ))}
              {(links.formula_ids || []).map((fid) => (
                <ForeignKeyBadge key={fid} id={fid} onClick={openPeek} />
              ))}
              {(links.linked_graph_ids || []).map((gid) => (
                <ForeignKeyBadge key={gid} id={gid} onClick={openPeek} />
              ))}
              {(links.linked_question_ids || []).map((qid) => (
                <ForeignKeyBadge key={qid} id={qid} onClick={openPeek} />
              ))}
            </div>
          </div>

          {/* 2. The 3-Step Memory Anchor Banner */}
          {(anchor.step_1_start ||
            anchor.step_2_key_substitution ||
            anchor.step_3_final_landing) && (
            <div className="p-4 sm:p-5 rounded-2xl bg-neutral-900 text-white space-y-3 shadow-md">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-amber-300">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  3-Step Exam-Hall Memory Anchor (Never Blank Out)
                </div>
                {recallMode && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={revealAllForCurrent}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-mono text-white cursor-pointer"
                    >
                      Reveal All Equations
                    </button>
                    <button
                      type="button"
                      onClick={hideAllForCurrent}
                      className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-[11px] font-mono text-white cursor-pointer"
                    >
                      Re-Blur All
                    </button>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-neutral-800/90 border border-neutral-700 space-y-1">
                  <div className="font-mono font-bold text-emerald-400 uppercase text-[11px]">
                    1. Starting Law / Setup
                  </div>
                  <p className="text-neutral-100 leading-relaxed">
                    <InlineMathText text={anchor.step_1_start} />
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-neutral-800/90 border border-neutral-700 space-y-1">
                  <div className="font-mono font-bold text-indigo-300 uppercase text-[11px]">
                    2. Key Substitution / Pivot
                  </div>
                  <p className="text-neutral-100 leading-relaxed">
                    <InlineMathText text={anchor.step_2_key_substitution} />
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-neutral-800/90 border border-neutral-700 space-y-1">
                  <div className="font-mono font-bold text-amber-300 uppercase text-[11px]">
                    3. Final Boxed Landing
                  </div>
                  <p className="text-neutral-100 leading-relaxed">
                    <InlineMathText text={anchor.step_3_final_landing} />
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 3. CBSE Standard Blueprint Diagrams */}
          {diagrams.length > 0 && (
            <div className="space-y-3">
              {diagrams.map((diag, idx) => (
                <SvgBlueprintCard
                  key={idx}
                  diagram={diag}
                  badgeLabel="0.5 Mark Derivation Diagram"
                  defaultOpenGuide={idx === 0}
                />
              ))}
            </div>
          )}

          {/* 4. Step-by-Step CBSE OSM Script */}
          <div className="p-4 sm:p-6 rounded-2xl bg-white border border-neutral-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm sm:text-base font-bold text-neutral-900">
                Step-by-Step CBSE On-Screen Marking (OSM) Script
              </h3>
              <span className="font-mono text-xs text-neutral-500">
                {steps.length} Graded Steps
              </span>
            </div>

            <div className="space-y-3">
              {steps.map((step) => {
                const stepKey = `${derivId}_${step.step_number}`;
                const isBlurred = recallMode && !revealedSteps[stepKey];

                return (
                  <div
                    key={step.step_number}
                    className="p-4 rounded-2xl bg-neutral-50/70 border border-neutral-200/90 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-neutral-900 text-white">
                          Step {step.step_number}
                        </span>
                        <h4 className="text-xs sm:text-sm font-bold text-neutral-900">
                          <InlineMathText text={step.step_title} />
                        </h4>
                      </div>

                      {step.marks_allocated != null && (
                        <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                          [{step.marks_allocated} Mark]
                        </span>
                      )}
                    </div>

                    {step.what_to_write && (
                      <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
                        <InlineMathText text={step.what_to_write} />
                      </p>
                    )}

                    {step.key_equation && (
                      <MathBlock
                        latex={step.key_equation}
                        blurred={isBlurred}
                        onReveal={() => toggleStepReveal(step.step_number)}
                      />
                    )}

                    {step.why_this_step_gets_marks && (
                      <div className="text-xs text-neutral-600 bg-white px-3 py-2 rounded-xl border border-neutral-200/80">
                        <span className="font-mono font-bold text-indigo-700">
                          Why This Step Gets Marks:{" "}
                        </span>
                        <InlineMathText text={step.why_this_step_gets_marks} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 5. Final Boxed Result & Common Mistakes */}
          {finalBox.equation && (
            <div className="p-5 rounded-2xl bg-emerald-50/80 border-2 border-emerald-300 space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold uppercase tracking-wider text-emerald-800">
                  Final Boxed Result (Mandatory Exam Box)
                </span>
                <span className="font-mono text-xs text-emerald-700">
                  SI Units & Vector Check
                </span>
              </div>

              <MathBlock
                latex={finalBox.equation}
                blurred={recallMode && !revealedSteps[`${derivId}_final`]}
                onReveal={() => toggleStepReveal("final")}
              />

              {Array.isArray(finalBox.variable_definitions_with_si_units) &&
                finalBox.variable_definitions_with_si_units.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {finalBox.variable_definitions_with_si_units.map(
                      (v, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-xs text-neutral-700"
                        >
                          <InlineMathText text={v} />
                        </span>
                      )
                    )}
                  </div>
                )}

              {finalBox.physical_takeaway && (
                <p className="text-xs sm:text-sm text-emerald-950 font-medium pt-1">
                  <InlineMathText text={finalBox.physical_takeaway} />
                </p>
              )}
            </div>
          )}

          {/* Common Mistakes & How Board Asks */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {mistakes.length > 0 && (
              <div className="p-4 sm:p-5 rounded-2xl bg-white border border-neutral-200/90 space-y-3">
                <div className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-rose-700">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  Common Mistakes That Cost Marks
                </div>
                <div className="space-y-2.5 text-xs">
                  {mistakes.map((m, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-rose-50/50 border border-rose-200 space-y-1.5"
                    >
                      <div className="flex items-center justify-between font-mono font-bold text-rose-800">
                        <span>Mistake #{idx + 1}</span>
                        {m.mark_deducted && <span>-{m.mark_deducted}</span>}
                      </div>
                      <p className="text-rose-950">
                        <InlineMathText text={m.mistake} />
                      </p>
                      <p className="text-emerald-900 bg-white p-2 rounded-lg border border-rose-100">
                        <span className="font-mono font-bold text-emerald-700">
                          Fix:{" "}
                        </span>
                        <InlineMathText text={m.how_to_avoid} />
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-4">
              {howBoardAsks.length > 0 && (
                <div className="p-4 sm:p-5 rounded-2xl bg-white border border-neutral-200/90 space-y-2.5">
                  <div className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-indigo-700">
                    <HelpCircle className="w-4 h-4 text-indigo-600" />
                    How CBSE Phrases This Derivation
                  </div>
                  <ul className="space-y-2 text-xs text-neutral-700">
                    {howBoardAsks.map((phr, idx) => (
                      <li
                        key={idx}
                        className="p-2.5 rounded-xl bg-neutral-50 border border-neutral-200/80"
                      >
                        &ldquo;
                        <InlineMathText text={phr} />
                        &rdquo;
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {extraExtension && (
                <div className="p-4 sm:p-5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2 text-xs">
                  <div className="font-mono font-bold uppercase text-amber-900">
                    ⚡ 5-Mark Extension (Extra 2M Sub-Part Attached)
                  </div>
                  <p className="font-semibold text-neutral-900">
                    Q: <InlineMathText text={extraExtension.sub_question} />
                  </p>
                  <div className="p-3 rounded-xl bg-white border border-amber-200/80 text-neutral-800 leading-relaxed">
                    <InlineMathText text={extraExtension.concise_solution} />
                  </div>
                </div>
              )}
            </div>
          </div>
        </main>
      </div>

      {/* Mobile Floating Selector Pill (< 1024px) */}
      <div className="lg:hidden fixed bottom-16 inset-x-0 z-30 flex justify-center px-4 pointer-events-none">
        <button
          type="button"
          onClick={() => setMobileListOpen(true)}
          className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-neutral-900/95 text-white shadow-xl border border-neutral-700 text-xs font-semibold backdrop-blur-md cursor-pointer"
        >
          <span>✍️ {derivId}:</span>
          <span className="truncate max-w-[180px]">
            {activeDerivation.title}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-indigo-300" />
        </button>
      </div>

      {/* Mobile Bottom Sheet Derivation List */}
      <AnimatePresence>
        {mobileListOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-neutral-950/60 backdrop-blur-xs flex items-end lg:hidden"
            onClick={() => setMobileListOpen(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-h-[80vh] bg-white rounded-t-3xl border-t border-neutral-200 flex flex-col overflow-hidden"
            >
              <div className="px-5 py-3.5 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between">
                <span className="text-sm font-bold text-neutral-900">
                  Select Derivation ({filteredDerivations.length})
                </span>
                <button
                  type="button"
                  onClick={() => setMobileListOpen(false)}
                  className="p-1.5 rounded-xl bg-white border border-neutral-200"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 overflow-y-auto space-y-2">
                {filteredDerivations.map((d) => {
                  const isSelected = d.derivation_id === derivId;
                  const isDone = completedDerivations.includes(d.derivation_id);
                  return (
                    <button
                      key={d.derivation_id}
                      type="button"
                      onClick={() => {
                        setActiveDerivationId(d.derivation_id);
                        setMobileListOpen(false);
                      }}
                      className={`w-full p-3 rounded-xl border text-left flex items-center justify-between gap-2 ${
                        isSelected
                          ? "bg-neutral-900 text-white border-neutral-900"
                          : "bg-white text-neutral-800 border-neutral-200"
                      }`}
                    >
                      <div className="min-w-0">
                        <span className="font-mono text-xs font-bold mr-2">
                          {d.derivation_id}
                        </span>
                        <span className="text-xs font-semibold">
                          <InlineMathText text={d.title} />
                        </span>
                      </div>
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          isDone ? "text-emerald-500" : "opacity-30"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default DerivationsStudioView;
