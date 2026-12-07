import React, { useState, useMemo, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BookOpen,
  Flame,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Sparkles,
  PenTool,
  LineChart,
  Target,
  ShieldAlert,
  Lightbulb,
  Compass,
  Award,
  Layers,
  Eye,
  ArrowUpRight,
  X,
  HelpCircle,
  Link2,
} from "lucide-react";
import { useLuminaSystem } from "../../context/LuminaSystemContext";
import {
  MathBlock,
  InlineMathText,
  ForeignKeyBadge,
} from "../shared/MathBlock";
import { SvgBlueprintCard } from "../shared/SvgBlueprintCard";
import { QuestionCard } from "./QuestionCard";

const LEVEL_TABS = [
  {
    id: "level_1",
    badge: "🟢 Level 1",
    title: "Core Pass (35+/70)",
    tierMatch: "Tier 1",
    activeClass: "bg-emerald-600 text-white border-emerald-600 shadow-xs",
    inactiveClass:
      "bg-emerald-50/70 text-emerald-800 border-emerald-200 hover:bg-emerald-100/70",
  },
  {
    id: "level_2",
    badge: "🔵 Level 2",
    title: "Score Booster (55+/70)",
    tierMatch: "Tier 2",
    activeClass: "bg-indigo-600 text-white border-indigo-600 shadow-xs",
    inactiveClass:
      "bg-indigo-50/70 text-indigo-800 border-indigo-200 hover:bg-indigo-100/70",
  },
  {
    id: "level_3",
    badge: "🟣 Level 3",
    title: "Topper Edge (70/70)",
    tierMatch: "Tier 3",
    activeClass: "bg-purple-600 text-white border-purple-600 shadow-xs",
    inactiveClass:
      "bg-purple-50/70 text-purple-800 border-purple-200 hover:bg-purple-100/70",
  },
];

export function CheatbookView() {
  const {
    data,
    activePlan,
    activeTier,
    activeTopicId,
    setActiveTopicId,
    completedTopicLevels,
    toggleTopicLevelDone,
    completedDerivations,
    toggleDerivationDone,
    completedGraphs,
    toggleGraphDone,
    getTopicStageStatus,
    openPeek,
    navigateToFullStudio,
  } = useLuminaSystem();

  const [isGameplanOpen, setIsGameplanOpen] = useState(false);
  const [gameplanTab, setGameplanTab] = useState("pareto"); // "pareto" | "storyline" | "osm"
  const [activeNoteLevel, setActiveNoteLevel] = useState("level_1");
  const [activeGateTab, setActiveGateTab] = useState("tier_1");
  const [mobilePlaylistOpen, setMobilePlaylistOpen] = useState(false);

  // Sync default note level and gate tab when activeTier changes
  useEffect(() => {
    const s = String(activeTier || "");
    if (s.includes("Tier 3") || s.includes("Strong")) {
      setActiveGateTab("tier_3");
    } else if (s.includes("Tier 2") || s.includes("Moderate")) {
      setActiveGateTab("tier_2");
    } else {
      setActiveGateTab("tier_1");
    }
  }, [activeTier]);

  const cheatbook = data?.cheatbook || {};
  const gameplan = cheatbook.chapter_gameplan || {};
  const osmTips = cheatbook.board_exam_writing_tips || {};
  const allTopics = useMemo(
    () => cheatbook.chapter_topics || [],
    [cheatbook.chapter_topics]
  );
  const lookups = data?.lookups || {};

  // Build ordered playlist: assigned_topic_ids_in_order first, then remaining topics
  const { assignedTopicsList, extraTopicsList } = useMemo(() => {
    const assignedOrder = activePlan?.assigned_topic_ids_in_order || [];
    const assignedSet = new Set(assignedOrder);

    const assigned = assignedOrder
      .map((tid) => lookups.topicsById?.[tid])
      .filter(Boolean);

    const extra = allTopics.filter((t) => !assignedSet.has(t.topic_id));

    return {
      assignedTopicsList: assigned,
      extraTopicsList: extra,
    };
  }, [activePlan, allTopics, lookups.topicsById]);

  const activeTopic = useMemo(() => {
    return (
      lookups.topicsById?.[activeTopicId] ||
      assignedTopicsList[0] ||
      allTopics[0] ||
      null
    );
  }, [lookups.topicsById, activeTopicId, assignedTopicsList, allTopics]);

  if (!activeTopic) return null;

  const topicStageStatus = getTopicStageStatus(activeTopic.topic_id);
  const level1 = activeTopic.level_1_core_pass || {};
  const level2 = activeTopic.level_2_score_booster || {};
  const level3 = activeTopic.level_3_topper_edge || {};
  const links = activeTopic.system_links || {};
  const gates = links.tiered_question_gates || {};

  const currentLevelKey = `${activeTopic.topic_id}:${activeNoteLevel}`;
  const isCurrentLevelRead = completedTopicLevels.includes(currentLevelKey);

  const linkedDerivations = (links.linked_deriv_ids || [])
    .map((id) => lookups.derivationsById?.[id])
    .filter(Boolean);

  const linkedGraphs = (links.linked_graph_ids || [])
    .map((id) => lookups.graphsById?.[id])
    .filter(Boolean);

  const gateQuestions = {
    tier_1: (gates.tier_1_weak_pass_qids || [])
      .map((qid) => lookups.questionsById?.[qid])
      .filter(Boolean),
    tier_2: (gates.tier_2_moderate_booster_qids || [])
      .map((qid) => lookups.questionsById?.[qid])
      .filter(Boolean),
    tier_3: (gates.tier_3_strong_topper_qids || [])
      .map((qid) => lookups.questionsById?.[qid])
      .filter(Boolean),
  };

  const scrollToStage = (stageId) => {
    const el = document.getElementById(stageId);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const renderTopicPlaylistItem = (topic, index, isAssigned) => {
    const isSelected = topic.topic_id === activeTopic.topic_id;
    const status = getTopicStageStatus(topic.topic_id);
    const isPareto = topic.priority === "MUST_DO_PARETO";
    const dots = [
      status.isStage1Done,
      status.isStage2Done,
      status.isStage3Done,
      status.isStage4Done,
    ];

    return (
      <button
        key={topic.topic_id}
        type="button"
        onClick={() => {
          setActiveTopicId(topic.topic_id);
          setMobilePlaylistOpen(false);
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
            {isAssigned && (
              <span
                className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                  isSelected
                    ? "bg-white/15 text-white"
                    : "bg-neutral-100 text-neutral-600"
                }`}
              >
                #{index + 1}
              </span>
            )}
            <span
              className={`font-mono text-xs font-bold ${
                isSelected ? "text-emerald-300" : "text-neutral-900"
              }`}
            >
              {topic.topic_id}
            </span>
            {isPareto && (
              <span
                className={`inline-flex items-center gap-0.5 font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded ${
                  isSelected
                    ? "bg-amber-400/20 text-amber-300 border border-amber-400/30"
                    : "bg-amber-50 text-amber-800 border border-amber-300"
                }`}
              >
                🔥 PARETO
              </span>
            )}
          </div>

          {/* 4-Dot Stage Completion Indicator ●●○○ */}
          <div
            className="flex items-center gap-1"
            title="4-Stage Completion: Notes • Derivations • Graphs • Questions"
          >
            {dots.map((done, dIdx) => (
              <span
                key={dIdx}
                className={`w-2 h-2 rounded-full ${
                  done
                    ? "bg-emerald-500"
                    : isSelected
                    ? "bg-neutral-700"
                    : "bg-neutral-200"
                }`}
              />
            ))}
          </div>
        </div>

        <div
          className={`text-xs font-semibold leading-snug line-clamp-2 ${
            isSelected ? "text-white" : "text-neutral-800"
          }`}
        >
          <InlineMathText text={topic.topic_name} />
        </div>

        <div
          className={`flex items-center justify-between text-[10px] font-mono ${
            isSelected ? "text-neutral-400" : "text-neutral-500"
          }`}
        >
          <span>NCERT {topic.ncert_section}</span>
          <span>{topic.weightage_estimate?.split("(")[0]}</span>
        </div>
      </button>
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-5 py-5 pb-28 space-y-5">
      {/* A. COLLAPSIBLE CHAPTER GAMEPLAN & FORMULA STORYLINE DRAWER */}
      <div className="rounded-2xl bg-white border border-neutral-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden">
        <button
          type="button"
          onClick={() => setIsGameplanOpen((v) => !v)}
          className="w-full px-4 sm:px-6 py-3.5 bg-neutral-50/80 hover:bg-neutral-100/70 flex flex-wrap items-center justify-between gap-3 text-left transition-colors cursor-pointer"
        >
          <div className="flex items-center gap-2.5">
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-300 font-mono text-xs font-bold">
              <Compass className="w-3.5 h-3.5 text-amber-600" />
              CHAPTER 2 MASTER GAMEPLAN
            </span>
            <span className="text-xs sm:text-sm font-semibold text-neutral-800">
              6 Pareto Topics (78% Marks) • 6-Step Formula Storyline • CBSE OSM
              Rules
            </span>
          </div>

          <span className="inline-flex items-center gap-1 text-xs font-semibold text-neutral-600">
            <span>{isGameplanOpen ? "Collapse Overview" : "Expand Gameplan"}</span>
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${
                isGameplanOpen ? "rotate-180" : ""
              }`}
            />
          </span>
        </button>

        <AnimatePresence initial={false}>
          {isGameplanOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden border-t border-neutral-200/80"
            >
              <div className="p-4 sm:p-6 space-y-4">
                {gameplan.why_these_topics_matter_most && (
                  <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed bg-neutral-50 p-3.5 rounded-xl border border-neutral-200/80">
                    <InlineMathText
                      text={gameplan.why_these_topics_matter_most}
                    />
                  </p>
                )}

                {/* Sub-tabs inside Gameplan */}
                <div className="flex flex-wrap items-center gap-2 border-b border-neutral-200 pb-3">
                  <button
                    type="button"
                    onClick={() => setGameplanTab("pareto")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      gameplanTab === "pareto"
                        ? "bg-neutral-900 text-white border-neutral-900"
                        : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50"
                    }`}
                  >
                    🔥 6 Must-Do Pareto Topics (78% Marks)
                  </button>
                  <button
                    type="button"
                    onClick={() => setGameplanTab("storyline")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      gameplanTab === "storyline"
                        ? "bg-neutral-900 text-white border-neutral-900"
                        : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50"
                    }`}
                  >
                    🔗 6-Step Formula Storyline
                  </button>
                  <button
                    type="button"
                    onClick={() => setGameplanTab("osm")}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                      gameplanTab === "osm"
                        ? "bg-neutral-900 text-white border-neutral-900"
                        : "bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50"
                    }`}
                  >
                    🛡️ CBSE OSM Exam Grading Rules
                  </button>
                </div>

                {/* Tab 1: Pareto Rank Cards */}
                {gameplanTab === "pareto" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                    {(gameplan.must_do_topics_to_pass || []).map((item) => (
                      <div
                        key={item.topic_id}
                        onClick={() => {
                          setActiveTopicId(item.topic_id);
                          setIsGameplanOpen(false);
                        }}
                        className="p-4 rounded-2xl bg-neutral-50/70 hover:bg-amber-50/40 border border-neutral-200/90 hover:border-amber-300 transition-all flex flex-col justify-between gap-2.5 cursor-pointer"
                      >
                        <div className="space-y-1.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-900">
                              Rank #{item.rank} • {item.topic_id}
                            </span>
                            <span className="font-mono text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                              {item.marks_share_percent} Marks
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-neutral-900">
                            <InlineMathText text={item.topic_name} />
                          </h4>
                          <p className="text-xs text-neutral-600 leading-relaxed">
                            <InlineMathText
                              text={item.how_to_study_this_to_pass}
                            />
                          </p>
                        </div>
                        <div className="pt-2 border-t border-neutral-200/60 flex items-center justify-between text-[11px] font-mono text-indigo-700">
                          <span>Jump to Topic Workspace</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {/* Tab 2: Interactive 6-Step Formula Storyline */}
                {gameplanTab === "storyline" && (
                  <div className="space-y-3">
                    {gameplan.how_all_formulas_connect?.storyline_summary && (
                      <p className="text-xs sm:text-sm text-indigo-950 bg-indigo-50/70 p-3.5 rounded-xl border border-indigo-200">
                        <InlineMathText
                          text={
                            gameplan.how_all_formulas_connect.storyline_summary
                          }
                        />
                      </p>
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {(
                        gameplan.how_all_formulas_connect?.flow_steps || []
                      ).map((st) => (
                        <div
                          key={st.step}
                          className="p-4 rounded-2xl bg-white border border-neutral-200/90 space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-600 text-white">
                              Step {st.step}
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {(st.linked_formula_ids || []).map((fid) => (
                                <ForeignKeyBadge
                                  key={fid}
                                  id={fid}
                                  onClick={openPeek}
                                />
                              ))}
                            </div>
                          </div>
                          <p className="text-xs text-neutral-700 leading-relaxed">
                            <InlineMathText text={st.connection} />
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Tab 3: CBSE OSM Exam Rules Strip */}
                {gameplanTab === "osm" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-2">
                      <div className="font-mono text-xs font-bold uppercase text-emerald-800">
                        CBSE On-Screen Marking (OSM) Golden Rules
                      </div>
                      <ul className="space-y-2 text-xs text-neutral-800">
                        {(osmTips.universal_cbse_osm_hacks || []).map(
                          (tip, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                              <span>
                                <InlineMathText text={tip} />
                              </span>
                            </li>
                          )
                        )}
                      </ul>
                    </div>

                    <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-2">
                      <div className="font-mono text-xs font-bold uppercase text-amber-900">
                        Chapter 2 Specific Sign & Invariant Rules
                      </div>
                      <ul className="space-y-2 text-xs text-neutral-800">
                        {(osmTips.chapter_2_specific_exam_rules || []).map(
                          (rule, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <Sparkles className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
                              <span>
                                <InlineMathText text={rule} />
                              </span>
                            </li>
                          )
                        )}
                      </ul>
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* B & C. MAIN SPLIT WORKSPACE: Left Sidebar Topic Playlist + Right 4-Stage Linear Execution Loop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* B. Left Sidebar Topic Playlist (Desktop >= 1024px) */}
        <aside className="hidden lg:block lg:col-span-3 sticky top-18 max-h-[calc(100vh-5.5rem)] overflow-y-auto pr-1 space-y-4">
          <div className="p-3.5 rounded-2xl bg-white border border-neutral-200/90 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-neutral-500">
                Your Assigned Sequence ({assignedTopicsList.length})
              </span>
              <span className="font-mono text-[10px] text-neutral-400">
                ●●○○ = 4 Stages
              </span>
            </div>
            <div className="space-y-2">
              {assignedTopicsList.map((topic, idx) =>
                renderTopicPlaylistItem(topic, idx, true)
              )}
            </div>
          </div>

          {extraTopicsList.length > 0 && (
            <div className="p-3.5 rounded-2xl bg-white border border-neutral-200/90 space-y-2.5">
              <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-neutral-500 block">
                Remaining Chapter Topics ({extraTopicsList.length})
              </span>
              <div className="space-y-2">
                {extraTopicsList.map((topic, idx) =>
                  renderTopicPlaylistItem(topic, idx, false)
                )}
              </div>
            </div>
          )}
        </aside>

        {/* C. Main 4-Stage Linear Execution Loop Workspace */}
        <main className="lg:col-span-9 space-y-6">
          {/* Active Topic Banner & Sticky 4-Stage Stepper Header */}
          <div className="rounded-2xl bg-white border border-neutral-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-neutral-900 text-white">
                    {activeTopic.topic_id}
                  </span>
                  <span className="font-mono text-xs px-2.5 py-0.5 rounded-lg bg-neutral-100 text-neutral-700 border border-neutral-200">
                    NCERT {activeTopic.ncert_section}
                  </span>
                  <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200">
                    {activeTopic.weightage_estimate}
                  </span>
                  {activeTopic.priority === "MUST_DO_PARETO" && (
                    <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-amber-50 text-amber-800 border border-amber-300">
                      <Flame className="w-3.5 h-3.5 text-amber-600" />
                      MUST-DO PARETO
                    </span>
                  )}
                </div>
                <h1 className="text-lg sm:text-2xl font-bold text-neutral-900">
                  <InlineMathText text={activeTopic.topic_name} />
                </h1>
              </div>

              {/* Mobile Topic Switcher Trigger */}
              <button
                type="button"
                onClick={() => setMobilePlaylistOpen(true)}
                className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-neutral-100 hover:bg-neutral-200 text-xs font-semibold text-neutral-800 border border-neutral-200 cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" />
                <span>Switch Topic ▾</span>
              </button>
            </div>

            {/* 4-Stage Pipeline Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-neutral-100">
              {[
                {
                  id: "stage-1-notes",
                  num: "Stage 1",
                  label: "3-Level Notes",
                  done: topicStageStatus.isStage1Done,
                  icon: BookOpen,
                },
                {
                  id: "stage-2-derivations",
                  num: "Stage 2",
                  label: `Derivations (${linkedDerivations.length})`,
                  done: topicStageStatus.isStage2Done,
                  icon: PenTool,
                },
                {
                  id: "stage-3-graphs",
                  num: "Stage 3",
                  label: `Graphs (${linkedGraphs.length})`,
                  done: topicStageStatus.isStage3Done,
                  icon: LineChart,
                },
                {
                  id: "stage-4-questions",
                  num: "Stage 4",
                  label: "Question Gates",
                  done: topicStageStatus.isStage4Done,
                  icon: Target,
                },
              ].map((st) => {
                const Icon = st.icon;
                return (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => scrollToStage(st.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                      st.done
                        ? "bg-emerald-50/70 border-emerald-300 text-emerald-950"
                        : "bg-neutral-50 hover:bg-neutral-100 border-neutral-200 text-neutral-800"
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          st.done ? "text-emerald-600" : "text-neutral-500"
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="font-mono text-[10px] uppercase text-neutral-500">
                          {st.num}
                        </div>
                        <div className="text-xs font-bold truncate">
                          {st.label}
                        </div>
                      </div>
                    </div>
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 ${
                        st.done ? "text-emerald-600" : "text-neutral-300"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* =================================================================
              STAGE 1: 3-LEVEL VISUAL NOTES
             ================================================================= */}
          <section
            id="stage-1-notes"
            className="rounded-2xl bg-white border border-neutral-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] overflow-hidden scroll-mt-18"
          >
            {/* Stage 1 Header & 3-Level Filter Pills */}
            <div className="p-4 sm:p-5 bg-neutral-50/80 border-b border-neutral-200/80 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-600 text-white">
                    STAGE 1
                  </span>
                  <h2 className="text-base sm:text-lg font-bold text-neutral-900">
                    3-Level Adaptive Visual Notes
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    toggleTopicLevelDone(activeTopic.topic_id, activeNoteLevel)
                  }
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                    isCurrentLevelRead
                      ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                      : "bg-white text-neutral-800 border-neutral-300 hover:bg-neutral-100"
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>
                    {isCurrentLevelRead
                      ? `${activeNoteLevel.replace("_", " ").toUpperCase()} Read ✓`
                      : `Mark ${activeNoteLevel.replace("_", " ")} Notes Read`}
                  </span>
                </button>
              </div>

              {/* 3 Level Filter Pills */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {LEVEL_TABS.map((tab) => {
                  const isActive = activeNoteLevel === tab.id;
                  const isRead = completedTopicLevels.includes(
                    `${activeTopic.topic_id}:${tab.id}`
                  );
                  const isRecommendedForTier =
                    (tab.id === "level_1") ||
                    (tab.id === "level_2" &&
                      (String(activeTier).includes("Tier 2") ||
                        String(activeTier).includes("Tier 3"))) ||
                    (tab.id === "level_3" &&
                      String(activeTier).includes("Tier 3"));

                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveNoteLevel(tab.id)}
                      className={`p-3 rounded-xl border text-left transition-all flex items-center justify-between gap-2 cursor-pointer ${
                        isActive ? tab.activeClass : tab.inactiveClass
                      }`}
                    >
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono text-xs font-bold">
                            {tab.badge}
                          </span>
                          {isRecommendedForTier && (
                            <span
                              className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${
                                isActive
                                  ? "bg-white/20 text-white"
                                  : "bg-white/80 text-neutral-700"
                              }`}
                            >
                              In Plan
                            </span>
                          )}
                        </div>
                        <div className="text-xs font-semibold mt-0.5">
                          {tab.title}
                        </div>
                      </div>
                      <CheckCircle2
                        className={`w-4 h-4 shrink-0 ${
                          isRead
                            ? isActive
                              ? "text-white"
                              : "text-emerald-600"
                            : "opacity-35"
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Stage 1 Body Content */}
            <div className="p-4 sm:p-6 space-y-6">
              {/* LEVEL 1: CORE PASS (35+) */}
              {activeNoteLevel === "level_1" && (
                <div className="space-y-6">
                  {/* Plain-English Intuition Banner */}
                  {level1.plain_english_intuition && (
                    <div className="p-4 sm:p-5 rounded-2xl bg-emerald-50/70 border border-emerald-200/90 space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-emerald-800">
                        <Lightbulb className="w-4 h-4 text-emerald-600" />
                        Plain-English Physical Intuition
                      </div>
                      <p className="text-xs sm:text-sm text-emerald-950 leading-relaxed">
                        <InlineMathText text={level1.plain_english_intuition} />
                      </p>
                    </div>
                  )}

                  {/* Ready-to-Write Board Answers */}
                  {Array.isArray(
                    level1.definitions_and_ready_to_write_answers
                  ) &&
                    level1.definitions_and_ready_to_write_answers.length >
                      0 && (
                      <div className="space-y-3">
                        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500">
                          Ready-to-Write Verbatim Board Answers & 0.5M Diagrams
                        </h3>
                        <div className="space-y-4">
                          {level1.definitions_and_ready_to_write_answers.map(
                            (ans, idx) => (
                              <div
                                key={idx}
                                className="p-4 sm:p-5 rounded-2xl bg-neutral-50/60 border border-neutral-200/90 space-y-3"
                              >
                                <div className="flex items-start justify-between gap-3">
                                  <h4 className="text-sm sm:text-base font-bold text-neutral-900">
                                    Q: <InlineMathText text={ans.question} />
                                  </h4>
                                  {ans.marks != null && (
                                    <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
                                      [{ans.marks} Marks]
                                    </span>
                                  )}
                                </div>

                                <div className="p-3.5 rounded-xl bg-white border border-neutral-200/90 text-xs sm:text-sm text-neutral-800 leading-relaxed">
                                  <InlineMathText
                                    text={ans.write_this_verbatim}
                                  />
                                </div>

                                {Array.isArray(ans.underline_keywords) &&
                                  ans.underline_keywords.length > 0 && (
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      <span className="text-[11px] font-mono font-semibold text-neutral-500 mr-1">
                                        Underline for Examiner:
                                      </span>
                                      {ans.underline_keywords.map((kw, kIdx) => (
                                        <span
                                          key={kIdx}
                                          className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-900 border border-amber-200 font-mono text-xs font-medium"
                                        >
                                          <InlineMathText text={kw} />
                                        </span>
                                      ))}
                                    </div>
                                  )}

                                {ans.answer_svg && (
                                  <SvgBlueprintCard
                                    diagram={ans.answer_svg}
                                    badgeLabel="Board Answer Blueprint"
                                  />
                                )}
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}

                  {/* Formula + 3-Line Worked Example Split Cards */}
                  {Array.isArray(level1.formulas) &&
                    level1.formulas.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500">
                          Core Formulas + 3-Line Worked Examples
                        </h3>
                        <div className="space-y-4">
                          {level1.formulas.map((form) => {
                            const ex = form.three_line_worked_example;
                            return (
                              <div
                                key={form.formula_id}
                                className="rounded-2xl border border-neutral-200/90 bg-white overflow-hidden shadow-2xs"
                              >
                                <div className="px-4 py-2.5 bg-neutral-50 border-b border-neutral-200/80 flex items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <ForeignKeyBadge
                                      id={form.formula_id}
                                      onClick={openPeek}
                                    />
                                    <h4 className="text-xs sm:text-sm font-bold text-neutral-900">
                                      <InlineMathText text={form.title} />
                                    </h4>
                                  </div>
                                </div>

                                <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-neutral-200/80">
                                  {/* Left: Formula, SI Symbols, Sign Rule */}
                                  <div className="lg:col-span-7 p-4 space-y-3">
                                    <MathBlock latex={form.equation} />

                                    {Array.isArray(
                                      form.symbols_with_si_units
                                    ) &&
                                      form.symbols_with_si_units.length > 0 && (
                                        <div className="space-y-1">
                                          <div className="text-[10px] font-mono font-bold uppercase text-neutral-400">
                                            Symbols & SI Units
                                          </div>
                                          <ul className="space-y-1 text-xs text-neutral-700">
                                            {form.symbols_with_si_units.map(
                                              (s, idx) => (
                                                <li
                                                  key={idx}
                                                  className="flex items-start gap-1.5"
                                                >
                                                  <span className="text-indigo-500">
                                                    •
                                                  </span>
                                                  <InlineMathText text={s} />
                                                </li>
                                              )
                                            )}
                                          </ul>
                                        </div>
                                      )}

                                    {form.sign_or_vector_rule && (
                                      <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80 text-xs text-amber-950">
                                        <span className="font-mono font-bold text-amber-800">
                                          Sign/Vector Rule:{" "}
                                        </span>
                                        <InlineMathText
                                          text={form.sign_or_vector_rule}
                                        />
                                      </div>
                                    )}
                                  </div>

                                  {/* Right: 3-Line Worked Example */}
                                  {ex && (
                                    <div className="lg:col-span-5 p-4 bg-neutral-50/50 flex flex-col justify-between space-y-2.5 text-xs">
                                      <div className="space-y-2">
                                        <div className="font-mono text-[11px] font-bold uppercase tracking-wider text-indigo-700">
                                          ⚡ 3-Line Worked Example
                                        </div>
                                        <p className="text-neutral-800 font-medium leading-relaxed">
                                          <InlineMathText text={ex.question} />
                                        </p>
                                      </div>

                                      <div className="space-y-1.5 pt-1">
                                        <div className="p-2 rounded-lg bg-white border border-neutral-200/80">
                                          <span className="font-mono font-bold text-emerald-700">
                                            1. Given:{" "}
                                          </span>
                                          <InlineMathText
                                            text={ex.line_1_given}
                                          />
                                        </div>
                                        <div className="p-2 rounded-lg bg-white border border-neutral-200/80">
                                          <span className="font-mono font-bold text-indigo-700">
                                            2. Substitute:{" "}
                                          </span>
                                          <InlineMathText
                                            text={ex.line_2_substitute}
                                          />
                                        </div>
                                        <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 font-semibold text-emerald-950">
                                          <span className="font-mono font-bold text-emerald-800">
                                            3. Answer:{" "}
                                          </span>
                                          <InlineMathText
                                            text={ex.line_3_answer}
                                          />
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                </div>
              )}

              {/* LEVEL 2: SCORE BOOSTER (55+) */}
              {activeNoteLevel === "level_2" && (
                <div className="space-y-6">
                  {/* Responsive Perturbation Matrix (what_happens_if_table) */}
                  {Array.isArray(level2.what_happens_if_table) &&
                    level2.what_happens_if_table.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-700">
                          🔄 &ldquo;What Happens If...&rdquo; Perturbation Matrix
                        </h3>

                        {/* Desktop Table (>= 768px) */}
                        <div className="hidden md:block overflow-x-auto rounded-2xl border border-neutral-200">
                          <table className="w-full text-left border-collapse text-xs">
                            <thead>
                              <tr className="bg-neutral-100 text-neutral-700 font-mono text-[11px] uppercase border-b border-neutral-200">
                                <th className="p-3">Parameter Changed</th>
                                <th className="p-3">Effect on Quantity 1</th>
                                <th className="p-3">Effect on Quantity 2</th>
                                <th className="p-3">Invariant (Constant)</th>
                                <th className="p-3">Board Asked</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-neutral-200 bg-white">
                              {level2.what_happens_if_table.map((row, idx) => (
                                <tr
                                  key={idx}
                                  className="hover:bg-neutral-50/80"
                                >
                                  <td className="p-3 font-semibold text-neutral-900">
                                    <InlineMathText
                                      text={row.parameter_changed}
                                    />
                                  </td>
                                  <td className="p-3 text-neutral-700">
                                    <InlineMathText
                                      text={row.effect_on_quantity_1}
                                    />
                                  </td>
                                  <td className="p-3 text-neutral-700">
                                    <InlineMathText
                                      text={row.effect_on_quantity_2}
                                    />
                                  </td>
                                  <td className="p-3 font-medium text-emerald-800 bg-emerald-50/40">
                                    <InlineMathText
                                      text={
                                        row.invariant_that_stays_constant
                                      }
                                    />
                                  </td>
                                  <td className="p-3 font-mono text-[11px] text-neutral-500">
                                    {row.board_year_asked}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>

                        {/* Mobile Stacked Scenario Cards (< 768px) */}
                        <div className="md:hidden space-y-3">
                          {level2.what_happens_if_table.map((row, idx) => (
                            <div
                              key={idx}
                              className="p-3.5 rounded-2xl bg-neutral-50 border border-neutral-200 space-y-2 text-xs"
                            >
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-indigo-100 text-indigo-800">
                                  Scenario #{idx + 1}
                                </span>
                                <span className="font-mono text-[11px] text-neutral-500">
                                  {row.board_year_asked}
                                </span>
                              </div>
                              <div className="font-bold text-neutral-900">
                                <InlineMathText text={row.parameter_changed} />
                              </div>
                              <div className="p-2 rounded-lg bg-white border border-neutral-200">
                                <span className="font-mono font-semibold text-indigo-700">
                                  Effect 1:{" "}
                                </span>
                                <InlineMathText
                                  text={row.effect_on_quantity_1}
                                />
                              </div>
                              <div className="p-2 rounded-lg bg-white border border-neutral-200">
                                <span className="font-mono font-semibold text-purple-700">
                                  Effect 2:{" "}
                                </span>
                                <InlineMathText
                                  text={row.effect_on_quantity_2}
                                />
                              </div>
                              <div className="p-2 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-950">
                                <span className="font-mono font-bold text-emerald-800">
                                  Invariant:{" "}
                                </span>
                                <InlineMathText
                                  text={row.invariant_that_stays_constant}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* Numerical Trigger Clues */}
                  {Array.isArray(level2.numerical_trigger_clues) &&
                    level2.numerical_trigger_clues.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500">
                          🎯 Numerical Trigger Clues (If Question Says → Pick
                          Formula)
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {level2.numerical_trigger_clues.map((clue, idx) => (
                            <div
                              key={idx}
                              className="p-4 rounded-2xl bg-indigo-50/40 border border-indigo-200/80 space-y-2 text-xs"
                            >
                              <div>
                                <span className="font-mono font-bold uppercase text-[10px] text-indigo-700 block">
                                  If Question Says:
                                </span>
                                <p className="font-semibold text-neutral-900 mt-0.5">
                                  &ldquo;
                                  <InlineMathText
                                    text={clue.if_question_says}
                                  />
                                  &rdquo;
                                </p>
                              </div>
                              <div>
                                <span className="font-mono font-bold uppercase text-[10px] text-neutral-500 block">
                                  Hidden Physical Meaning:
                                </span>
                                <p className="text-neutral-700 mt-0.5">
                                  <InlineMathText text={clue.hidden_meaning} />
                                </p>
                              </div>
                              <div className="p-2.5 rounded-xl bg-white border border-indigo-200/80 text-indigo-950 font-medium">
                                <span className="font-mono font-bold text-indigo-700">
                                  Pick Formula:{" "}
                                </span>
                                <InlineMathText text={clue.pick_formula} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                  {/* NCERT & Board "Give Reason" 2-Liners */}
                  {Array.isArray(
                    level2.ncert_and_board_give_reason_questions
                  ) &&
                    level2.ncert_and_board_give_reason_questions.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500">
                          📝 NCERT & Board &ldquo;Give Reason&rdquo; 2-Line
                          Answers
                        </h3>
                        <div className="space-y-3">
                          {level2.ncert_and_board_give_reason_questions.map(
                            (gr, idx) => (
                              <div
                                key={idx}
                                className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/90 space-y-2 text-xs sm:text-sm"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <h4 className="font-bold text-neutral-900">
                                    Why: <InlineMathText text={gr.question} />
                                  </h4>
                                  {gr.asked_in && (
                                    <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-white border border-neutral-200 text-neutral-600 shrink-0">
                                      {gr.asked_in}
                                    </span>
                                  )}
                                </div>
                                <div className="p-3 rounded-xl bg-white border border-neutral-200 text-neutral-800 leading-relaxed">
                                  <InlineMathText
                                    text={gr.two_line_board_answer}
                                  />
                                </div>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}

                  {/* Silly Mistake Shield */}
                  {Array.isArray(level2.silly_mistake_shield) &&
                    level2.silly_mistake_shield.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-rose-700">
                          🛡️ Examiner Silly Mistake Shield
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {level2.silly_mistake_shield.map((sm, idx) => (
                            <div
                              key={idx}
                              className="p-4 rounded-2xl bg-rose-50/50 border border-rose-200 space-y-2 text-xs"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-mono font-bold text-rose-800 uppercase">
                                  Common Mistake
                                </span>
                                {sm.marks_lost && (
                                  <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-rose-100 text-rose-800">
                                    -{sm.marks_lost}
                                  </span>
                                )}
                              </div>
                              <p className="text-rose-950 leading-relaxed">
                                <InlineMathText text={sm.common_mistake} />
                              </p>
                              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-950">
                                <span className="font-mono font-bold text-emerald-800">
                                  Correction Rule:{" "}
                                </span>
                                <InlineMathText text={sm.correction_rule} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
              )}

              {/* LEVEL 3: TOPPER EDGE (70/70) */}
              {activeNoteLevel === "level_3" && (
                <div className="space-y-6">
                  {/* MCQ & Assertion-Reason Killer Traps */}
                  {Array.isArray(level3.mcq_and_assertion_reason_traps) &&
                    level3.mcq_and_assertion_reason_traps.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-purple-800">
                          👑 MCQ & Assertion-Reason Killer Traps
                        </h3>
                        <div className="space-y-3">
                          {level3.mcq_and_assertion_reason_traps.map(
                            (trap, idx) => (
                              <div
                                key={idx}
                                className="p-4 rounded-2xl bg-purple-50/50 border border-purple-200 space-y-2.5 text-xs"
                              >
                                <div className="font-bold text-purple-950 text-sm">
                                  Trap Statement:{" "}
                                  <InlineMathText text={trap.trap_statement} />
                                </div>
                                <p className="text-rose-900 bg-rose-50/80 p-2.5 rounded-xl border border-rose-200">
                                  <span className="font-mono font-bold">
                                    Why Students Fall For It:{" "}
                                  </span>
                                  <InlineMathText
                                    text={trap.why_students_fall_for_it}
                                  />
                                </p>
                                <p className="text-emerald-950 bg-emerald-50/80 p-2.5 rounded-xl border border-emerald-200">
                                  <span className="font-mono font-bold text-emerald-800">
                                    Correct Physics Truth:{" "}
                                  </span>
                                  <InlineMathText
                                    text={trap.correct_physics_truth}
                                  />
                                </p>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}

                  {/* Cross-Chapter Multi-Concept Couplings */}
                  {Array.isArray(level3.multi_concept_couplings) &&
                    level3.multi_concept_couplings.length > 0 && (
                      <div className="space-y-3">
                        <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-neutral-500">
                          🔗 Cross-Chapter Multi-Concept Couplings
                        </h3>
                        <div className="space-y-3">
                          {level3.multi_concept_couplings.map((mc, idx) => (
                            <div
                              key={idx}
                              className="p-4 rounded-2xl bg-neutral-50 border border-neutral-200/90 space-y-2 text-xs"
                            >
                              <div className="inline-flex items-center gap-1.5 font-mono font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200">
                                <Link2 className="w-3.5 h-3.5" />
                                Coupled With: {mc.coupled_with}
                              </div>
                              <p className="text-neutral-800 font-medium leading-relaxed">
                                <InlineMathText
                                  text={mc.how_board_combines_them}
                                />
                              </p>
                              <div className="p-3 rounded-xl bg-white border border-neutral-200 text-neutral-800">
                                <span className="font-mono font-bold text-emerald-700">
                                  Attack Strategy:{" "}
                                </span>
                                <InlineMathText text={mc.attack_strategy} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                </div>
              )}
            </div>
          </section>

          {/* =================================================================
              STAGE 2: LINKED DERIVATION CHECKPOINTS
             ================================================================= */}
          <section
            id="stage-2-derivations"
            className="rounded-2xl bg-white border border-neutral-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] p-4 sm:p-6 space-y-4 scroll-mt-18"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-indigo-600 text-white">
                  STAGE 2
                </span>
                <h2 className="text-base sm:text-lg font-bold text-neutral-900">
                  Linked Derivation Checkpoints ({linkedDerivations.length})
                </h2>
              </div>
              {topicStageStatus.isStage2Done && (
                <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Stage 2 Complete
                </span>
              )}
            </div>

            {linkedDerivations.length === 0 ? (
              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 text-xs text-neutral-600">
                No formal derivation is required for this topic — Stage 2 is
                automatically cleared!
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {linkedDerivations.map((deriv) => {
                  const isDone = completedDerivations.includes(
                    deriv.derivation_id
                  );
                  const anchor = deriv.three_step_memory_anchor;
                  return (
                    <div
                      key={deriv.derivation_id}
                      className={`p-4 rounded-2xl border transition-all space-y-3 ${
                        isDone
                          ? "bg-emerald-50/30 border-emerald-300"
                          : "bg-neutral-50/60 border-neutral-200/90"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-indigo-600 text-white">
                            {deriv.derivation_id}
                          </span>
                          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-white border border-neutral-200 text-neutral-700">
                            {deriv.total_marks || 3} Marks
                          </span>
                          <h3 className="text-sm font-bold text-neutral-900">
                            <InlineMathText text={deriv.title} />
                          </h3>
                        </div>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              openPeek("derivation", deriv.derivation_id)
                            }
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white hover:bg-neutral-100 text-xs font-semibold text-neutral-700 border border-neutral-200 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Peek Derivation & 3-Step Anchor</span>
                          </button>

                          <button
                            type="button"
                            onClick={() =>
                              toggleDerivationDone(deriv.derivation_id)
                            }
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                              isDone
                                ? "bg-emerald-600 text-white border-emerald-600"
                                : "bg-white text-neutral-800 border-neutral-300 hover:bg-neutral-100"
                            }`}
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>
                              {isDone
                                ? "Practiced ✓"
                                : "Mark Derivation Practiced"}
                            </span>
                          </button>
                        </div>
                      </div>

                      {anchor && (
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs">
                          <div className="p-2.5 rounded-xl bg-white border border-neutral-200/80">
                            <span className="font-mono font-bold text-indigo-700">
                              1. Start:{" "}
                            </span>
                            <InlineMathText text={anchor.step_1_start} />
                          </div>
                          <div className="p-2.5 rounded-xl bg-white border border-neutral-200/80">
                            <span className="font-mono font-bold text-indigo-700">
                              2. Pivot:{" "}
                            </span>
                            <InlineMathText
                              text={anchor.step_2_key_substitution}
                            />
                          </div>
                          <div className="p-2.5 rounded-xl bg-white border border-neutral-200/80">
                            <span className="font-mono font-bold text-indigo-700">
                              3. Land:{" "}
                            </span>
                            <InlineMathText
                              text={anchor.step_3_final_landing}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* =================================================================
              STAGE 3: LINKED GRAPH CHECKPOINTS
             ================================================================= */}
          <section
            id="stage-3-graphs"
            className="rounded-2xl bg-white border border-neutral-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] p-4 sm:p-6 space-y-4 scroll-mt-18"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-purple-600 text-white">
                  STAGE 3
                </span>
                <h2 className="text-base sm:text-lg font-bold text-neutral-900">
                  Linked Graph Checkpoints ({linkedGraphs.length})
                </h2>
              </div>
              {topicStageStatus.isStage3Done && (
                <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Stage 3 Complete
                </span>
              )}
            </div>

            {linkedGraphs.length === 0 ? (
              <div className="p-4 rounded-xl bg-neutral-50 border border-neutral-200 text-xs text-neutral-600">
                No standalone board graph is assigned for this topic — Stage 3
                is automatically cleared!
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {linkedGraphs.map((graph) => {
                  const isDone = completedGraphs.includes(graph.graph_id);
                  const mainDiag = graph.diagrams?.[0];
                  return (
                    <div
                      key={graph.graph_id}
                      className={`p-4 rounded-2xl border transition-all flex flex-col justify-between gap-3 ${
                        isDone
                          ? "bg-emerald-50/30 border-emerald-300"
                          : "bg-neutral-50/60 border-neutral-200/90"
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-purple-600 text-white">
                            {graph.graph_id}
                          </span>
                          <span className="font-mono text-[11px] text-neutral-500">
                            {graph.student_tier}
                          </span>
                        </div>
                        <h3 className="text-sm font-bold text-neutral-900">
                          <InlineMathText text={graph.title} />
                        </h3>
                        {mainDiag && (
                          <SvgBlueprintCard
                            diagram={mainDiag}
                            badgeLabel="Graph Plot"
                            compact
                          />
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-neutral-200/70">
                        <button
                          type="button"
                          onClick={() => openPeek("graph", graph.graph_id)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-white hover:bg-neutral-100 text-xs font-semibold text-neutral-700 border border-neutral-200 cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect Slope/Area Decoder</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleGraphDone(graph.graph_id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                            isDone
                              ? "bg-emerald-600 text-white border-emerald-600"
                              : "bg-white text-neutral-800 border-neutral-300 hover:bg-neutral-100"
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>
                            {isDone ? "Mastered ✓" : "Mark Graph Mastered"}
                          </span>
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* =================================================================
              STAGE 4: TIERED QUESTION GATES
             ================================================================= */}
          <section
            id="stage-4-questions"
            className="rounded-2xl bg-white border border-neutral-200/90 shadow-[0_1px_2px_rgba(0,0,0,0.03)] p-4 sm:p-6 space-y-4 scroll-mt-18"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-rose-600 text-white">
                  STAGE 4
                </span>
                <h2 className="text-base sm:text-lg font-bold text-neutral-900">
                  Tiered Question Gates (Solve in Flow)
                </h2>
              </div>

              {topicStageStatus.isStage4Done && (
                <span className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Stage 4 Gate Unlocked
                </span>
              )}
            </div>

            {/* 3 Progressive Gate Tabs */}
            <div className="flex flex-wrap items-center gap-2 border-b border-neutral-200 pb-3">
              <button
                type="button"
                onClick={() => setActiveGateTab("tier_1")}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  activeGateTab === "tier_1"
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-emerald-50/70 text-emerald-800 border-emerald-200 hover:bg-emerald-100/70"
                }`}
              >
                🛡️ Tier 1 Pass Gate ({gateQuestions.tier_1.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveGateTab("tier_2")}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  activeGateTab === "tier_2"
                    ? "bg-indigo-600 text-white border-indigo-600"
                    : "bg-indigo-50/70 text-indigo-800 border-indigo-200 hover:bg-indigo-100/70"
                }`}
              >
                🚀 Tier 2 Booster Gate ({gateQuestions.tier_2.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveGateTab("tier_3")}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  activeGateTab === "tier_3"
                    ? "bg-purple-600 text-white border-purple-600"
                    : "bg-purple-50/70 text-purple-800 border-purple-200 hover:bg-purple-100/70"
                }`}
              >
                👑 Tier 3 Topper Gate ({gateQuestions.tier_3.length})
              </button>
            </div>

            {/* Embedded Question Cards */}
            <div className="space-y-4">
              {(gateQuestions[activeGateTab] || []).length === 0 ? (
                <div className="p-6 rounded-xl bg-neutral-50 border border-neutral-200 text-center text-xs text-neutral-500">
                  No questions assigned to this specific tier gate for{" "}
                  {activeTopic.topic_id}. Try switching to another Gate tab above!
                </div>
              ) : (
                (gateQuestions[activeGateTab] || []).map((q) => (
                  <QuestionCard key={q.question_id} question={q} />
                ))
              )}
            </div>
          </section>
        </main>
      </div>

      {/* Mobile Floating Bottom-Sheet Pill for Topic Selection (< 1024px) */}
      <div className="lg:hidden fixed bottom-16 inset-x-0 z-30 flex justify-center px-4 pointer-events-none">
        <button
          type="button"
          onClick={() => setMobilePlaylistOpen(true)}
          className="pointer-events-auto inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-neutral-900/95 text-white shadow-xl border border-neutral-700 text-xs font-semibold backdrop-blur-md cursor-pointer"
        >
          <span>📍 {activeTopic.topic_id}:</span>
          <span className="truncate max-w-[180px]">
            {activeTopic.topic_name}
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-amber-300" />
        </button>
      </div>

      {/* Mobile Bottom Sheet Topic Playlist Drawer */}
      <AnimatePresence>
        {mobilePlaylistOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-neutral-950/60 backdrop-blur-xs flex items-end lg:hidden"
            onClick={() => setMobilePlaylistOpen(false)}
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", stiffness: 360, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-h-[82vh] bg-white rounded-t-3xl border-t border-neutral-200 flex flex-col overflow-hidden"
            >
              <div className="px-5 py-3.5 bg-neutral-50 border-b border-neutral-200 flex items-center justify-between">
                <span className="text-sm font-bold text-neutral-900">
                  Chapter 2 Topic Playlist
                </span>
                <button
                  type="button"
                  onClick={() => setMobilePlaylistOpen(false)}
                  className="p-1.5 rounded-xl bg-white border border-neutral-200 text-neutral-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 overflow-y-auto space-y-4">
                <div className="space-y-2">
                  <div className="text-[11px] font-mono font-bold uppercase text-neutral-500">
                    Assigned Plan Sequence
                  </div>
                  {assignedTopicsList.map((topic, idx) =>
                    renderTopicPlaylistItem(topic, idx, true)
                  )}
                </div>
                {extraTopicsList.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-neutral-200">
                    <div className="text-[11px] font-mono font-bold uppercase text-neutral-500">
                      Other Chapter Topics
                    </div>
                    {extraTopicsList.map((topic, idx) =>
                      renderTopicPlaylistItem(topic, idx, false)
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default CheatbookView;
