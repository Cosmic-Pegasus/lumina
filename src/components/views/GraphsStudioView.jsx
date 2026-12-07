import React, { useState, useMemo, useEffect } from "react";
import {
  LineChart,
  Flame,
  CheckCircle2,
  TrendingUp,
  Layers,
  AlertTriangle,
  Compass,
  Filter,
  HelpCircle,
  ChevronDown,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useLuminaSystem } from "../../context/LuminaSystemContext";
import {
  MathBlock,
  InlineMathText,
  ForeignKeyBadge,
} from "../shared/MathBlock";
import { SvgBlueprintCard } from "../shared/SvgBlueprintCard";

export function GraphsStudioView() {
  const {
    data,
    activePlan,
    activeGraphId,
    setActiveGraphId,
    completedGraphs,
    toggleGraphDone,
    openPeek,
  } = useLuminaSystem();

  const allGraphs = useMemo(() => data?.graphs || [], [data]);
  const allTopics = useMemo(
    () => data?.cheatbook?.chapter_topics || [],
    [data]
  );

  const [filterMode, setFilterMode] = useState("ALL"); // "ALL" | "PARETO" | "MY_PLAN"
  const [topicFilter, setTopicFilter] = useState("ALL");
  const [activePlotIndex, setActivePlotIndex] = useState(0);
  const [mobileListOpen, setMobileListOpen] = useState(false);

  const assignedSet = useMemo(
    () => new Set(activePlan?.assigned_graph_ids || []),
    [activePlan]
  );

  const filteredGraphs = useMemo(() => {
    return allGraphs.filter((g) => {
      if (filterMode === "PARETO" && g.priority !== "MUST_DO_PARETO") {
        return false;
      }
      if (filterMode === "MY_PLAN" && !assignedSet.has(g.graph_id)) {
        return false;
      }
      if (
        topicFilter !== "ALL" &&
        !(g.system_links?.topic_ids || []).includes(topicFilter)
      ) {
        return false;
      }
      return true;
    });
  }, [allGraphs, filterMode, topicFilter, assignedSet]);

  const activeGraph = useMemo(() => {
    return (
      filteredGraphs.find((g) => g.graph_id === activeGraphId) ||
      allGraphs.find((g) => g.graph_id === activeGraphId) ||
      filteredGraphs[0] ||
      allGraphs[0] ||
      null
    );
  }, [filteredGraphs, allGraphs, activeGraphId]);

  useEffect(() => {
    setActivePlotIndex(0);
  }, [activeGraph?.graph_id]);

  if (!activeGraph) return null;

  const graphId = activeGraph.graph_id;
  const isMastered = completedGraphs.includes(graphId);
  const links = activeGraph.system_links || {};
  const diagrams = Array.isArray(activeGraph.diagrams)
    ? activeGraph.diagrams
    : [];
  const currentDiagram = diagrams[activePlotIndex] || diagrams[0] || null;

  const govEq = activeGraph.governing_equations || {};
  const axes = activeGraph.axes_and_variables || {};
  const landmarks = Array.isArray(activeGraph.key_landmarks_on_curve)
    ? activeGraph.key_landmarks_on_curve
    : [];
  const slopeDecoder = activeGraph.slope_and_area_decoder?.slope || {};
  const areaDecoder =
    activeGraph.slope_and_area_decoder?.area_under_curve || {};
  const mutations = Array.isArray(activeGraph.what_if_parameter_changes)
    ? activeGraph.what_if_parameter_changes
    : [];
  const boardQuestions = Array.isArray(activeGraph.how_cbse_asks_this_graph)
    ? activeGraph.how_cbse_asks_this_graph
    : [];
  const mistakes = Array.isArray(activeGraph.common_student_drawing_mistakes)
    ? activeGraph.common_student_drawing_mistakes
    : [];

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-5 py-5 pb-28 space-y-5">
      {/* Top Studio Header & Filter Bar */}
      <div className="p-4 sm:p-5 rounded-2xl bg-white border border-neutral-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-purple-50 text-purple-700 border border-purple-200 font-mono text-xs font-semibold">
                <LineChart className="w-3.5 h-3.5" />
                VISUAL GRAPH & SLOPE/AREA STUDIO
              </span>
              <span className="font-mono text-xs text-neutral-500">
                12 Board Graphs • Main & Variation Plots
              </span>
            </div>
            <h1 className="text-lg sm:text-xl font-bold text-neutral-900">
              CBSE Graph Anatomy, Slope/Area Decoders & Parameter Mutations
            </h1>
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
              All ({allGraphs.length})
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
                  ? "bg-purple-600 text-white border-purple-600"
                  : "bg-purple-50/70 text-purple-800 border-purple-200 hover:bg-purple-100/70"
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

      {/* Main Split Layout: Left Graph Playlist + Right Active Graph Studio */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left Sidebar Playlist (Desktop) */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-18 max-h-[calc(100vh-5.5rem)] overflow-y-auto pr-1 space-y-2">
          {filteredGraphs.map((g) => {
            const isSelected = g.graph_id === graphId;
            const isDone = completedGraphs.includes(g.graph_id);
            const isPareto = g.priority === "MUST_DO_PARETO";

            return (
              <button
                key={g.graph_id}
                type="button"
                onClick={() => {
                  setActiveGraphId(g.graph_id);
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
                        isSelected ? "text-purple-300" : "text-purple-700"
                      }`}
                    >
                      {g.graph_id}
                    </span>
                    {isPareto && (
                      <span className="text-[10px] font-mono px-1.5 py-0.2 rounded bg-amber-50 text-amber-800 border border-amber-300">
                        🔥 PARETO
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
                  <InlineMathText text={g.title} />
                </div>
              </button>
            );
          })}
        </aside>

        {/* Right Active Graph Studio */}
        <main className="lg:col-span-9 space-y-5">
          {/* Header & Interactive Plot Switcher */}
          <div className="p-4 sm:p-6 rounded-2xl bg-white border border-neutral-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-purple-600 text-white">
                    {graphId}
                  </span>
                  <span className="font-mono text-xs px-2.5 py-0.5 rounded-lg bg-neutral-100 text-neutral-700 border border-neutral-200">
                    {activeGraph.student_tier}
                  </span>
                  {activeGraph.priority === "MUST_DO_PARETO" && (
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-300">
                      <Flame className="w-3.5 h-3.5 text-amber-600" />
                      MUST-DO PARETO
                    </span>
                  )}
                </div>

                <h2 className="text-lg sm:text-2xl font-bold text-neutral-900">
                  <InlineMathText text={activeGraph.title} />
                </h2>

                {Array.isArray(activeGraph.cbse_years_asked) &&
                  activeGraph.cbse_years_asked.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-1">
                      <span className="font-mono text-[11px] font-semibold text-neutral-500">
                        CBSE Citations:
                      </span>
                      {activeGraph.cbse_years_asked.map((yr, i) => (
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

              <button
                type="button"
                onClick={() => toggleGraphDone(graphId)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  isMastered
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                    : "bg-white text-neutral-800 border-neutral-300 hover:bg-neutral-50"
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>
                  {isMastered ? "Graph Mastered ✓" : "Mark Graph Mastered"}
                </span>
              </button>
            </div>

            {/* Foreign-Key Relational Links Strip */}
            <div className="pt-2 border-t border-neutral-100 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-mono text-neutral-400 mr-1">
                Relational Links:
              </span>
              {(links.topic_ids || []).map((tid) => (
                <ForeignKeyBadge key={tid} id={tid} onClick={openPeek} />
              ))}
              {(links.formula_ids || []).map((fid) => (
                <ForeignKeyBadge key={fid} id={fid} onClick={openPeek} />
              ))}
              {(links.linked_deriv_ids || []).map((did) => (
                <ForeignKeyBadge key={did} id={did} onClick={openPeek} />
              ))}
              {(links.linked_question_ids || []).map((qid) => (
                <ForeignKeyBadge key={qid} id={qid} onClick={openPeek} />
              ))}
            </div>

            {/* Interactive Plot Switcher Tabs (Main Board Plot vs Board Variation Plots) */}
            {diagrams.length > 1 && (
              <div className="pt-2 flex flex-wrap items-center gap-2">
                {diagrams.map((diag, idx) => {
                  const isActive = idx === activePlotIndex;
                  const isMain =
                    idx === 0 || diag.placement === "main_graph";
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActivePlotIndex(idx)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                        isActive
                          ? "bg-purple-600 text-white border-purple-600 shadow-xs"
                          : "bg-purple-50/60 text-purple-900 border-purple-200 hover:bg-purple-100/70"
                      }`}
                    >
                      {isMain
                        ? "📊 Main Board Plot"
                        : `🔄 Variation Plot ${idx}: ${diag.title || ""}`}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Active SVG Plot Blueprint */}
            {currentDiagram && (
              <SvgBlueprintCard
                diagram={currentDiagram}
                badgeLabel={
                  activePlotIndex === 0
                    ? "Main Board Plot"
                    : `Variation Plot #${activePlotIndex}`
                }
                defaultOpenGuide
              />
            )}
          </div>

          {/* THE 4-QUADRANT GRAPH ANATOMY GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Quadrant 1: Governing Equations & Curve Shape */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-neutral-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-purple-800">
                <Compass className="w-4 h-4 text-purple-600" />
                1. Governing Equations & Curve Shape
              </div>

              {govEq.primary_equation && (
                <MathBlock latex={govEq.primary_equation} />
              )}

              {govEq.linearized_or_transformed_form && (
                <div className="p-3 rounded-xl bg-neutral-50 border border-neutral-200 text-xs space-y-1">
                  <span className="font-mono font-bold text-neutral-600 block">
                    Linearized / Transformed Form:
                  </span>
                  <InlineMathText
                    text={govEq.linearized_or_transformed_form}
                  />
                </div>
              )}

              {govEq.curve_shape_summary && (
                <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
                  <InlineMathText text={govEq.curve_shape_summary} />
                </p>
              )}
            </div>

            {/* Quadrant 2: Axes & Key Landmarks */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-neutral-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-indigo-800">
                <Layers className="w-4 h-4 text-indigo-600" />
                2. Axes & Key Curve Landmarks
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded-xl bg-neutral-50 border border-neutral-200">
                  <span className="font-mono font-bold text-neutral-500 block">
                    X-Axis:
                  </span>
                  <InlineMathText text={axes.x_axis} />
                </div>
                <div className="p-2.5 rounded-xl bg-neutral-50 border border-neutral-200">
                  <span className="font-mono font-bold text-neutral-500 block">
                    Y-Axis:
                  </span>
                  <InlineMathText text={axes.y_axis} />
                </div>
              </div>

              {Array.isArray(axes.parameters_held_constant) &&
                axes.parameters_held_constant.length > 0 && (
                  <div className="p-2.5 rounded-xl bg-emerald-50/60 border border-emerald-200 text-xs">
                    <span className="font-mono font-bold text-emerald-800">
                      Held Constant:{" "}
                    </span>
                    <InlineMathText
                      text={axes.parameters_held_constant.join(", ")}
                    />
                  </div>
                )}

              {landmarks.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  <div className="font-mono text-[11px] font-bold uppercase text-neutral-500">
                    Critical Landmarks on Curve
                  </div>
                  {landmarks.map((lm, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-xl bg-neutral-50 border border-neutral-200/80 text-xs"
                    >
                      <span className="font-bold text-neutral-900">
                        <InlineMathText text={lm.feature} />:{" "}
                      </span>
                      <span className="text-neutral-700">
                        <InlineMathText text={lm.physical_meaning} />
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quadrant 3: Slope Decoder (dy/dx) */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-neutral-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-emerald-800">
                <TrendingUp className="w-4 h-4 text-emerald-600" />
                3. Slope Decoder (dy/dx)
              </div>

              {slopeDecoder.physical_quantity && (
                <div className="text-xs sm:text-sm font-semibold text-neutral-900">
                  Physical Quantity:{" "}
                  <InlineMathText text={slopeDecoder.physical_quantity} />
                </div>
              )}

              {slopeDecoder.formula && (
                <MathBlock latex={slopeDecoder.formula} />
              )}

              {slopeDecoder.sign_behavior && (
                <p className="text-xs text-neutral-700 leading-relaxed">
                  <span className="font-mono font-bold text-neutral-900">
                    Sign Behavior:{" "}
                  </span>
                  <InlineMathText text={slopeDecoder.sign_behavior} />
                </p>
              )}

              {slopeDecoder.board_trap && (
                <div className="p-3 rounded-xl bg-rose-50/80 border border-rose-200 text-xs text-rose-950">
                  <span className="font-mono font-bold text-rose-700 block mb-0.5">
                    ⚠️ Examiner Slope Trap:
                  </span>
                  <InlineMathText text={slopeDecoder.board_trap} />
                </div>
              )}
            </div>

            {/* Quadrant 4: Area Under Curve Decoder (∫ y dx) */}
            <div className="p-4 sm:p-5 rounded-2xl bg-white border border-neutral-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
              <div className="flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-wider text-amber-800">
                <LineChart className="w-4 h-4 text-amber-600" />
                4. Area Under Curve Decoder (∫ y dx)
              </div>

              {areaDecoder.physical_quantity && (
                <div className="text-xs sm:text-sm font-semibold text-neutral-900">
                  Physical Quantity:{" "}
                  <InlineMathText text={areaDecoder.physical_quantity} />
                </div>
              )}

              {areaDecoder.formula && <MathBlock latex={areaDecoder.formula} />}

              {areaDecoder.when_asked_in_cbse && (
                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 text-xs text-amber-950">
                  <span className="font-mono font-bold text-amber-800 block mb-0.5">
                    When Asked in CBSE Boards:
                  </span>
                  <InlineMathText text={areaDecoder.when_asked_in_cbse} />
                </div>
              )}
            </div>
          </div>

          {/* BOARD MUTATION MATRIX (what_if_parameter_changes) */}
          {mutations.length > 0 && (
            <div className="p-4 sm:p-6 rounded-2xl bg-white border border-neutral-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] space-y-3">
              <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-purple-800">
                🔄 Board Mutation Matrix (What If Parameter Changes?)
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {mutations.map((mut, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/90 flex flex-col justify-between gap-2.5 text-xs"
                  >
                    <div className="space-y-1.5">
                      <span className="inline-block font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-purple-100 text-purple-900">
                        Mutation #{idx + 1}
                      </span>
                      <div className="font-bold text-neutral-900">
                        If: <InlineMathText text={mut.if_this_changes} />
                      </div>
                      <p className="text-neutral-700 leading-relaxed">
                        <InlineMathText
                          text={mut.how_the_curve_shifts_or_scales}
                        />
                      </p>
                    </div>
                    {mut.invariant_on_graph && (
                      <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950">
                        <span className="font-mono font-bold text-emerald-800">
                          Invariant:{" "}
                        </span>
                        <InlineMathText text={mut.invariant_on_graph} />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* REAL BOARD QUESTIONS ON THIS GRAPH + DRAWING MISTAKES */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {boardQuestions.length > 0 && (
              <div className="lg:col-span-7 p-4 sm:p-5 rounded-2xl bg-white border border-neutral-200/90 space-y-3">
                <div className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-indigo-800">
                  <HelpCircle className="w-4 h-4 text-indigo-600" />
                  Real CBSE Board Questions on This Graph
                </div>
                <div className="space-y-3">
                  {boardQuestions.map((bq, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-neutral-50 border border-neutral-200/90 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                          {bq.question_style}
                        </span>
                        {bq.marks != null && (
                          <span className="font-mono font-semibold text-emerald-700">
                            [{bq.marks} Marks]
                          </span>
                        )}
                      </div>
                      <p className="font-semibold text-neutral-900">
                        Q: <InlineMathText text={bq.sample_prompt} />
                      </p>
                      <div className="p-2.5 rounded-lg bg-white border border-neutral-200 text-neutral-700 leading-relaxed">
                        <span className="font-mono font-bold text-emerald-700">
                          Model Answer:{" "}
                        </span>
                        <InlineMathText text={bq.concise_model_answer} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {mistakes.length > 0 && (
              <div className="lg:col-span-5 p-4 sm:p-5 rounded-2xl bg-white border border-neutral-200/90 space-y-3">
                <div className="flex items-center gap-1.5 font-mono text-xs font-bold uppercase text-rose-700">
                  <AlertTriangle className="w-4 h-4 text-rose-600" />
                  Common Student Drawing Mistakes
                </div>
                <div className="space-y-2.5 text-xs">
                  {mistakes.map((m, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-rose-50/50 border border-rose-200 space-y-1.5"
                    >
                      <div className="flex items-center justify-between font-mono font-bold text-rose-800">
                        <span>Drawing Trap #{idx + 1}</span>
                        {m.mark_lost && <span>-{m.mark_lost}</span>}
                      </div>
                      <p className="text-rose-950">
                        <InlineMathText text={m.mistake} />
                      </p>
                      <p className="text-emerald-950 bg-white p-2 rounded-lg border border-rose-100">
                        <span className="font-mono font-bold text-emerald-700">
                          Correct Rule:{" "}
                        </span>
                        <InlineMathText text={m.correct_drawing_rule} />
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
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
          <span>📈 {graphId}:</span>
          <span className="truncate max-w-[180px]">{activeGraph.title}</span>
          <ChevronDown className="w-3.5 h-3.5 text-purple-300" />
        </button>
      </div>

      {/* Mobile Bottom Sheet Graph List */}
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
                  Select Graph ({filteredGraphs.length})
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
                {filteredGraphs.map((g) => {
                  const isSelected = g.graph_id === graphId;
                  const isDone = completedGraphs.includes(g.graph_id);
                  return (
                    <button
                      key={g.graph_id}
                      type="button"
                      onClick={() => {
                        setActiveGraphId(g.graph_id);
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
                          {g.graph_id}
                        </span>
                        <span className="text-xs font-semibold">
                          <InlineMathText text={g.title} />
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

export default GraphsStudioView;
