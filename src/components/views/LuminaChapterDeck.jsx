import React, { useState, useMemo, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  Lightbulb,
  Compass,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Flame,
  CheckCircle2,
  PenTool,
  LineChart,
  Target,
  Sparkles,
  ShieldAlert,
  ArrowUpRight,
  FileText,
  Info,
  Lock,
  Unlock,
  Layers,
  Eye,
  Award,
} from "lucide-react";

import {
  useLuminaSystem,
  normalizeTierString,
} from "../../context/LuminaSystemContext";
import {
  MathBlock,
  InlineMathText,
  ForeignKeyBadge,
} from "../shared/MathBlock";
import { SvgBlueprintCard } from "../shared/SvgBlueprintCard";
import { QuestionCard } from "./QuestionCard";

const LENSES = [
  {
    id: "concept",
    label: "Concept & Board Answer",
    stageLabel: "Stage 1 · L1",
    icon: Lightbulb,
    color: "text-[#8fcab5]",
  },
  {
    id: "formulas",
    label: "Formulas & Examples",
    stageLabel: "Stage 1 · L1",
    icon: FileText,
    color: "text-[#e6c17a]",
  },
  {
    id: "whatif",
    label: "What-If & NCERT Clues",
    stageLabel: "Stage 1 · L2",
    icon: Compass,
    color: "text-[#a3bdea]",
  },
  {
    id: "mistakes",
    label: "Mistake Shield & Traps",
    stageLabel: "Stage 1 · L2/L3",
    icon: ShieldAlert,
    color: "text-[#eba198]",
  },
  {
    id: "derivations_graphs",
    label: "Derivations & Graphs",
    stageLabel: "Stage 2 & 3",
    icon: PenTool,
    color: "text-[#c4b5fd]",
  },
  {
    id: "questions",
    label: "Practice Questions",
    stageLabel: "Stage 4 Gates",
    icon: Target,
    color: "text-[#8fcab5]",
  },
];

function formatMarksBadge(rawMarks) {
  if (rawMarks == null) return "2 Marks";
  const s = String(rawMarks).trim();
  if (/mark/i.test(s)) return s;
  return `${s} Marks`;
}

/**
 * Reusable Fixed-Length Interactive Card Slider / Paginated Deck.
 * Ensures only ONE focused card is displayed at a time with Prev/Next buttons,
 * direct slide number pills, and mobile touch swipe support.
 */
function LuminaDeckSlider({
  items = [],
  deckKey = "deck",
  label = "Card",
  accentColor = "#8fcab5",
  renderItem,
  onCompleteDeck,
  completeDeckLabel,
}) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const touchStartX = useRef(null);

  useEffect(() => {
    setIndex(0);
  }, [deckKey, items.length]);

  if (!Array.isArray(items) || items.length === 0) return null;

  const safeIndex = Math.min(index, Math.max(0, items.length - 1));
  const currentItem = items[safeIndex];
  const total = items.length;

  const goTo = (nextIdx) => {
    if (nextIdx < 0 || nextIdx >= total || nextIdx === safeIndex) return;
    setDirection(nextIdx > safeIndex ? 1 : -1);
    setIndex(nextIdx);
  };

  const handleTouchStart = (e) => {
    touchStartX.current = e.touches?.[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e) => {
    if (touchStartX.current == null) return;
    const endX = e.changedTouches?.[0]?.clientX ?? touchStartX.current;
    const diff = touchStartX.current - endX;
    if (Math.abs(diff) > 48) {
      if (diff > 0 && safeIndex < total - 1) {
        goTo(safeIndex + 1);
      } else if (diff < 0 && safeIndex > 0) {
        goTo(safeIndex - 1);
      }
    }
    touchStartX.current = null;
  };

  return (
    <div
      className="rounded-2xl bg-[#12161a] border border-white/[0.08] overflow-hidden shadow-[0_12px_34px_rgba(0,0,0,0.34)]"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Top Slider Control Bar */}
      <div className="px-4 py-2.5 bg-[#161b21] border-b border-white/[0.07] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span
            className="font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md border"
            style={{
              color: accentColor,
              borderColor: `${accentColor}40`,
              backgroundColor: `${accentColor}15`,
            }}
          >
            {label} {safeIndex + 1} of {total}
          </span>

          {/* Direct Slide Number Pills */}
          {total > 1 && (
            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar max-w-[210px] sm:max-w-none">
              {items.map((_, i) => {
                const active = i === safeIndex;
                return (
                  <button
                    key={i}
                    type="button"
                    onClick={() => goTo(i)}
                    className={`w-6 h-6 rounded-lg font-mono text-[11px] font-bold transition-all cursor-pointer shrink-0 border ${
                      active
                        ? "bg-[#8fcab5] text-[#0b1512] border-[#8fcab5] shadow-xs"
                        : "bg-white/[0.04] text-[#9aa3a0] border-white/10 hover:bg-white/[0.1] hover:text-white"
                    }`}
                    title={`Go to ${label} ${i + 1}`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Prev / Next Controls */}
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safeIndex === 0}
            onClick={() => goTo(safeIndex - 1)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-mono text-xs font-semibold border transition-all ${
              safeIndex === 0
                ? "opacity-35 cursor-not-allowed bg-white/[0.02] text-[#6c7572] border-white/[0.05]"
                : "bg-white/[0.05] hover:bg-white/[0.1] text-[#ecebe6] border-white/12 cursor-pointer"
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Prev</span>
          </button>

          <button
            type="button"
            disabled={safeIndex === total - 1}
            onClick={() => goTo(safeIndex + 1)}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg font-mono text-xs font-semibold border transition-all ${
              safeIndex === total - 1
                ? "opacity-35 cursor-not-allowed bg-white/[0.02] text-[#6c7572] border-white/[0.05]"
                : "bg-[#8fcab5]/15 hover:bg-[#8fcab5]/25 text-[#8fcab5] border-[#8fcab5]/35 cursor-pointer"
            }`}
          >
            <span>Next</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Animated Single-Card Viewport */}
      <div className="p-4 sm:p-5">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={`${deckKey}-${safeIndex}`}
            initial={{ opacity: 0, x: direction * 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: direction * -18 }}
            transition={{ duration: 0.18, ease: "easeOut" }}
          >
            {renderItem(currentItem, safeIndex)}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Compact Stepper Footer */}
      {(total > 1 || onCompleteDeck) && (
        <div className="px-4 py-2.5 bg-[#15191f] border-t border-white/[0.06] flex items-center justify-between gap-2 text-xs">
          <button
            type="button"
            disabled={safeIndex === 0}
            onClick={() => goTo(safeIndex - 1)}
            className={`inline-flex items-center gap-1 font-mono text-xs font-medium ${
              safeIndex === 0
                ? "text-[#5a625f] cursor-not-allowed"
                : "text-[#b5bcba] hover:text-white cursor-pointer"
            }`}
          >
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>
              Previous {label} ({safeIndex + 1}/{total})
            </span>
          </button>

          <div className="flex items-center gap-1.5">
            {items.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Slide ${i + 1}`}
                className={`h-1.5 rounded-full transition-all cursor-pointer ${
                  i === safeIndex
                    ? "w-5 bg-[#8fcab5]"
                    : "w-1.5 bg-white/15 hover:bg-white/30"
                }`}
              />
            ))}
          </div>

          {safeIndex < total - 1 ? (
            <button
              type="button"
              onClick={() => goTo(safeIndex + 1)}
              className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#8fcab5] hover:text-[#a8decb] cursor-pointer"
            >
              <span>
                Next {label} ({safeIndex + 2}/{total})
              </span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          ) : onCompleteDeck ? (
            <button
              type="button"
              onClick={onCompleteDeck}
              className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-[#e6c17a] hover:underline cursor-pointer"
            >
              <span>{completeDeckLabel || "Next Stage →"}</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <span className="font-mono text-[11px] text-[#8fcab5]">
              End of {label}s ✓
            </span>
          )}
        </div>
      )}
    </div>
  );
}

export function LuminaChapterDeck() {
  const {
    data,
    activePlan,
    activeTier,
    daysLeft,
    planProgress,
    activeTopicId,
    setActiveTopicId,
    completedTopicLevels,
    toggleTopicLevelDone,
    completedDerivations,
    toggleDerivationDone,
    completedGraphs,
    toggleGraphDone,
    completedQuestions,
    getTopicStageStatus,
    openPeek,
    setIsDiagnosticOpen,
    setActiveTier,
  } = useLuminaSystem();

  const [activeLens, setActiveLens] = useState("concept");
  const [topicTrackMode, setTopicTrackMode] = useState("assigned"); // "assigned" | "all"
  const [isPlanDrawerOpen, setIsPlanDrawerOpen] = useState(false);
  const [isGameplanOpen, setIsGameplanOpen] = useState(false);
  const [gameplanTab, setGameplanTab] = useState("pareto"); // "pareto" | "storyline" | "osm"

  // Sub-deck tabs inside each lens so we never stack multiple sections vertically
  const [conceptSubTab, setConceptSubTab] = useState("answers"); // "answers" | "diagrams"
  const [whatIfSubTab, setWhatIfSubTab] = useState("perturbations"); // "perturbations" | "clues" | "givereason"
  const [mistakesSubTab, setMistakesSubTab] = useState("shield"); // "shield" | "traps" | "couplings"
  const [studioSubTab, setStudioSubTab] = useState("derivations"); // "derivations" | "graphs"
  const [activeGateTab, setActiveGateTab] = useState("tier_1");
  const [unlockedPreviewLevels, setUnlockedPreviewLevels] = useState({});

  const normTier = normalizeTierString(activeTier);

  // Sync gate tab to tier when tier changes
  useEffect(() => {
    if (normTier === "Tier 3: Strong") {
      setActiveGateTab("tier_3");
    } else if (normTier === "Tier 2: Moderate") {
      setActiveGateTab("tier_2");
    } else {
      setActiveGateTab("tier_1");
    }
  }, [normTier]);

  const cheatbook = data?.cheatbook || {};
  const gameplan = cheatbook.chapter_gameplan || {};
  const osmTips = cheatbook.board_exam_writing_tips || {};
  const allTopics = useMemo(
    () => cheatbook.chapter_topics || [],
    [cheatbook.chapter_topics]
  );
  const lookups = data?.lookups || {};

  // Build ordered playlist: put available assigned topics first so user never starts on a pending batch
  const { assignedTopicsList, extraTopicsList } = useMemo(() => {
    const assignedOrder = activePlan?.assigned_topic_ids_in_order || [];
    const assignedSet = new Set(assignedOrder);

    const assignedRaw = assignedOrder
      .map((tid) => lookups.topicsById?.[tid])
      .filter(Boolean);

    const assignedAvail = assignedRaw.filter((t) => !t.isPendingBatch);
    const assignedPending = assignedRaw.filter((t) => t.isPendingBatch);
    const assigned = [...assignedAvail, ...assignedPending];

    const extra = allTopics.filter((t) => !assignedSet.has(t.topic_id));

    return {
      assignedTopicsList: assigned,
      extraTopicsList: extra,
    };
  }, [activePlan, allTopics, lookups.topicsById]);

  const visibleTopicRail = useMemo(() => {
    if (topicTrackMode === "assigned" && assignedTopicsList.length > 0) {
      return assignedTopicsList;
    }
    return [...assignedTopicsList, ...extraTopicsList];
  }, [topicTrackMode, assignedTopicsList, extraTopicsList]);

  // Ensure activeTopicId points to a loaded, non-pending topic on mount/plan change
  useEffect(() => {
    const current = lookups.topicsById?.[activeTopicId];
    if (!current || current.isPendingBatch) {
      const firstAvail =
        assignedTopicsList.find((t) => !t.isPendingBatch) ||
        allTopics.find((t) => !t.isPendingBatch);
      if (firstAvail && firstAvail.topic_id !== activeTopicId) {
        setActiveTopicId(firstAvail.topic_id);
      }
    }
  }, [
    activeTopicId,
    assignedTopicsList,
    allTopics,
    lookups.topicsById,
    setActiveTopicId,
  ]);

  const activeTopic = useMemo(() => {
    return (
      lookups.topicsById?.[activeTopicId] ||
      assignedTopicsList.find((t) => !t.isPendingBatch) ||
      allTopics[0] ||
      null
    );
  }, [lookups.topicsById, activeTopicId, assignedTopicsList, allTopics]);

  if (!activeTopic) return null;

  const currentTopicIndex = visibleTopicRail.findIndex(
    (t) => t.topic_id === activeTopic.topic_id
  );
  const prevTopic =
    currentTopicIndex > 0 ? visibleTopicRail[currentTopicIndex - 1] : null;
  const nextTopic =
    currentTopicIndex >= 0 && currentTopicIndex < visibleTopicRail.length - 1
      ? visibleTopicRail[currentTopicIndex + 1]
      : null;

  const level1 = activeTopic.level_1_core_pass || {};
  const level2 = activeTopic.level_2_score_booster || {};
  const level3 = activeTopic.level_3_topper_edge || {};
  const links = activeTopic.system_links || {};
  const gates = links.tiered_question_gates || {};
  const rawLoopGates =
    activeTopic.topic_execution_loop?.stage_4_tiered_question_gates || {};

  const isL1Done = completedTopicLevels.includes(
    `${activeTopic.topic_id}:level_1`
  );
  const isL2Done = completedTopicLevels.includes(
    `${activeTopic.topic_id}:level_2`
  );
  const isL3Done = completedTopicLevels.includes(
    `${activeTopic.topic_id}:level_3`
  );

  // Merge rich stage_2_linked_derivations metadata with global derivations lookup
  const linkedDerivations = useMemo(() => {
    const rawStage2 =
      activeTopic.topic_execution_loop?.stage_2_linked_derivations || [];
    const ids =
      links.linked_deriv_ids?.length > 0
        ? links.linked_deriv_ids
        : rawStage2.map((d) => d.deriv_id);

    return ids
      .map((id) => {
        const fromLookup = lookups.derivationsById?.[id] || {};
        const fromStage = rawStage2.find((d) => d.deriv_id === id) || {};
        const anchorFromStage = Array.isArray(fromStage.three_step_memory_anchor)
          ? {
              step_1_start: fromStage.three_step_memory_anchor[0] || "",
              step_2_key_substitution:
                fromStage.three_step_memory_anchor[1] || "",
              step_3_final_landing: fromStage.three_step_memory_anchor[2] || "",
            }
          : null;
        return {
          ...fromLookup,
          ...fromStage,
          derivation_id: id,
          title: fromStage.title || fromLookup.title || id,
          total_marks:
            fromStage.usual_board_marks ||
            fromLookup.usual_board_marks ||
            `${fromLookup.total_marks || 3} Marks`,
          final_formula_latex:
            fromStage.final_formula_latex ||
            fromLookup.final_boxed_result?.equation ||
            fromLookup.final_formula_latex ||
            "",
          three_step_memory_anchor:
            anchorFromStage || fromLookup.three_step_memory_anchor || null,
        };
      })
      .filter(Boolean);
  }, [activeTopic, links.linked_deriv_ids, lookups.derivationsById]);

  // Merge rich stage_3_linked_graphs metadata with global graphs lookup
  const linkedGraphs = useMemo(() => {
    const rawStage3 =
      activeTopic.topic_execution_loop?.stage_3_linked_graphs || [];
    const ids =
      links.linked_graph_ids?.length > 0
        ? links.linked_graph_ids
        : rawStage3.map((g) => g.graph_id);

    return ids
      .map((id) => {
        const fromLookup = lookups.graphsById?.[id] || {};
        const fromStage = rawStage3.find((g) => g.graph_id === id) || {};
        return {
          ...fromLookup,
          ...fromStage,
          graph_id: id,
          title:
            fromStage.title_and_axes ||
            fromLookup.title_and_axes ||
            fromLookup.title ||
            id,
          what_the_graph_looks_like:
            fromStage.what_the_graph_looks_like ||
            fromLookup.governing_equations?.curve_shape_summary ||
            fromLookup.curve_shape_summary ||
            "",
        };
      })
      .filter(Boolean);
  }, [activeTopic, links.linked_graph_ids, lookups.graphsById]);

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

  // Gate completion & strict level-locking checks
  const isTier1GateSolved =
    gateQuestions.tier_1.length > 0 &&
    gateQuestions.tier_1.every((q) =>
      completedQuestions.includes(q.question_id)
    );
  const isTier2GateSolved =
    gateQuestions.tier_2.length > 0 &&
    gateQuestions.tier_2.every((q) =>
      completedQuestions.includes(q.question_id)
    );

  const assignedLevels = activePlan?.cheatbook_levels_to_read || ["level_1"];
  const planHasLevel2 = assignedLevels.some((l) => String(l).includes("2"));
  const planHasLevel3 = assignedLevels.some((l) => String(l).includes("3"));

  const isLevel2Unlocked =
    normTier === "Tier 2: Moderate" ||
    normTier === "Tier 3: Strong" ||
    planHasLevel2 ||
    (isL1Done && isTier1GateSolved) ||
    Boolean(unlockedPreviewLevels[`${activeTopic.topic_id}:L2`]);

  const isLevel3Unlocked =
    normTier === "Tier 3: Strong" ||
    planHasLevel3 ||
    (isL2Done && isTier2GateSolved) ||
    Boolean(unlockedPreviewLevels[`${activeTopic.topic_id}:L3`]);

  const isGate2Unlocked =
    normTier === "Tier 2: Moderate" ||
    normTier === "Tier 3: Strong" ||
    isTier1GateSolved ||
    gateQuestions.tier_1.length === 0 ||
    Boolean(unlockedPreviewLevels[`${activeTopic.topic_id}:G2`]);

  const isGate3Unlocked =
    normTier === "Tier 3: Strong" ||
    isTier2GateSolved ||
    (gateQuestions.tier_2.length === 0 && isGate2Unlocked) ||
    Boolean(unlockedPreviewLevels[`${activeTopic.topic_id}:G3`]);

  const isPending = Boolean(activeTopic.isPendingBatch);

  const nextTierName =
    normTier === "Tier 1: Weak"
      ? "Tier 2: Moderate (55+/70)"
      : normTier === "Tier 2: Moderate"
      ? "Tier 3: Strong (70/70)"
      : null;

  const boardAnswers = level1.definitions_and_ready_to_write_answers || [];
  const diagramGuides = level1.diagram_guides || [];
  const formulasList = level1.formulas || [];
  const whatIfRows = level2.what_happens_if_table || [];
  const triggerClues = level2.numerical_trigger_clues || [];
  const giveReasonList = level2.ncert_and_board_give_reason_questions || [];
  const sillyMistakes = level2.silly_mistake_shield || [];
  const topperTraps = level3.mcq_and_assertion_reason_traps || [];
  const multiCouplings = level3.multi_concept_couplings || [];

  return (
    <div className="max-w-6xl mx-auto px-3 sm:px-5 py-4 space-y-4">
      {/* 1. COMPACT ADAPTIVE PLAN & MASTER GAMEPLAN STRIP */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-2.5">
        {/* Left: Student's Active Structured Plan & Graduation Lock */}
        <div className="rounded-2xl bg-[#12161a] border border-white/[0.08] overflow-hidden">
          <button
            type="button"
            onClick={() => setIsPlanDrawerOpen((v) => !v)}
            className="w-full px-4 py-3 bg-[#161b21]/80 hover:bg-[#161b21] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#8fcab5]/15 text-[#8fcab5] border border-[#8fcab5]/30 font-mono text-[11px] font-bold shrink-0">
                <Award className="w-3 h-3" />
                {activePlan?.plan_id || "ACTIVE PLAN"}
              </span>
              <span className="text-xs font-semibold text-[#ecebe6] truncate">
                {normTier} • {daysLeft} ({planProgress.tierProgressPercent}% Done)
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {nextTierName && (
                <span
                  className={`hidden sm:inline-flex items-center gap-1 px-2 py-0.5 rounded-md font-mono text-[10px] font-semibold border ${
                    planProgress.tierProgressPercent === 100
                      ? "bg-[#8fcab5]/15 text-[#8fcab5] border-[#8fcab5]/35"
                      : "bg-white/[0.04] text-[#9aa3a0] border-white/10"
                  }`}
                >
                  {planProgress.tierProgressPercent === 100 ? (
                    <Unlock className="w-2.5 h-2.5 text-[#8fcab5]" />
                  ) : (
                    <Lock className="w-2.5 h-2.5 text-[#e6c17a]" />
                  )}
                  <span>
                    {planProgress.tierProgressPercent === 100
                      ? "Next Level Unlocked"
                      : `Next: ${nextTierName.split(" ")[0]} ${
                          nextTierName.split(" ")[1]
                        }`}
                  </span>
                </span>
              )}
              <ChevronDown
                className={`w-4 h-4 text-[#b5bcba] transition-transform duration-200 ${
                  isPlanDrawerOpen ? "rotate-180" : ""
                }`}
              />
            </div>
          </button>

          <AnimatePresence initial={false}>
            {isPlanDrawerOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden border-t border-white/[0.07]"
              >
                <div className="p-4 space-y-3 bg-[#12161a] text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-[#d5dcd9] font-medium">
                      Target Score Band:{" "}
                      <span className="font-mono font-bold text-[#8fcab5]">
                        {activePlan?.target_score_band ||
                          activePlan?.goal ||
                          "55+/70"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsDiagnosticOpen(true)}
                      className="px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] border border-white/10 text-[#a3bdea] font-mono text-[11px] cursor-pointer"
                    >
                      Reconfigure Plan ⚙
                    </button>
                  </div>

                  {/* 4-Pillar Progress Counters */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <div className="p-2.5 rounded-xl bg-[#161b21] border border-white/[0.07]">
                      <div className="font-mono text-[10px] text-[#889290] uppercase">
                        Assigned Topics
                      </div>
                      <div className="font-mono text-sm font-bold text-[#ecebe6] mt-0.5">
                        {planProgress.topicsDone}/{planProgress.topicsTotal}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#161b21] border border-white/[0.07]">
                      <div className="font-mono text-[10px] text-[#889290] uppercase">
                        Derivations
                      </div>
                      <div className="font-mono text-sm font-bold text-[#a3bdea] mt-0.5">
                        {planProgress.derivsDone}/{planProgress.derivsTotal}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#161b21] border border-white/[0.07]">
                      <div className="font-mono text-[10px] text-[#889290] uppercase">
                        Board Graphs
                      </div>
                      <div className="font-mono text-sm font-bold text-[#e6c17a] mt-0.5">
                        {planProgress.graphsDone}/{planProgress.graphsTotal}
                      </div>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#161b21] border border-white/[0.07]">
                      <div className="font-mono text-[10px] text-[#889290] uppercase">
                        Gate Questions
                      </div>
                      <div className="font-mono text-sm font-bold text-[#c4b5fd] mt-0.5">
                        {planProgress.questionsDone}/{planProgress.questionsTotal}
                      </div>
                    </div>
                  </div>

                  {/* Step-by-step Execution Instructions */}
                  {Array.isArray(
                    activePlan?.step_by_step_execution_instructions
                  ) && (
                    <div className="p-3 rounded-xl bg-[#161b21] border border-white/[0.07] space-y-1.5">
                      <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#e6c17a]">
                        Your Step-by-Step Execution Protocol
                      </div>
                      {activePlan.step_by_step_execution_instructions.map(
                        (inst, i) => (
                          <div
                            key={i}
                            className="text-[#d5dcd9] leading-relaxed flex items-start gap-2"
                          >
                            <span className="text-[#8fcab5] font-mono font-bold">
                              •
                            </span>
                            <span>
                              <InlineMathText text={inst} />
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  )}

                  {/* Strict Level-Up Gate Banner */}
                  {nextTierName && (
                    <div
                      className={`p-3 rounded-xl border flex flex-wrap items-center justify-between gap-2 ${
                        planProgress.tierProgressPercent === 100
                          ? "bg-[#8fcab5]/12 border-[#8fcab5]/35 text-[#ecebe6]"
                          : "bg-[#181612] border-[#e6c17a]/25 text-[#d5dcd9]"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {planProgress.tierProgressPercent === 100 ? (
                          <Unlock className="w-4 h-4 text-[#8fcab5] shrink-0" />
                        ) : (
                          <Lock className="w-4 h-4 text-[#e6c17a] shrink-0" />
                        )}
                        <div>
                          <span className="font-semibold text-[#ecebe6]">
                            Graduation Gate to {nextTierName}:{" "}
                          </span>
                          <span>
                            {planProgress.tierProgressPercent === 100
                              ? "100% Complete! You are ready to advance to the next tier."
                              : `Complete ${
                                  planProgress.totalAssignedItems -
                                  planProgress.completedAssignedItems
                                } more assigned checklist items (${
                                  planProgress.tierProgressPercent
                                }% done) to unlock ${nextTierName}.`}
                          </span>
                        </div>
                      </div>
                      {planProgress.tierProgressPercent === 100 && (
                        <button
                          type="button"
                          onClick={() =>
                            setActiveTier(
                              normTier === "Tier 1: Weak"
                                ? "Tier 2: Moderate"
                                : "Tier 3: Strong"
                            )
                          }
                          className="px-3 py-1.5 rounded-lg bg-[#8fcab5] text-[#0b1512] font-mono text-xs font-bold cursor-pointer"
                        >
                          Promote to {nextTierName.split(" ")[0]}{" "}
                          {nextTierName.split(" ")[1]} →
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: Master Gameplan (6 Pareto Topics, 6-Step Storyline, OSM Rules) */}
        <div className="rounded-2xl bg-[#12161a] border border-white/[0.08] overflow-hidden">
          <button
            type="button"
            onClick={() => setIsGameplanOpen((v) => !v)}
            className="w-full px-4 py-3 bg-[#161b21]/80 hover:bg-[#161b21] flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#e6c17a]/15 text-[#e6c17a] border border-[#e6c17a]/30 font-mono text-[11px] font-bold shrink-0">
                <Compass className="w-3 h-3" />
                MASTER GAMEPLAN
              </span>
              <span className="text-xs font-semibold text-[#ecebe6] truncate">
                6 Pareto Topics (78% Marks) • Formula Storyline • OSM Rules
              </span>
            </div>
            <ChevronDown
              className={`w-4 h-4 text-[#b5bcba] shrink-0 transition-transform duration-200 ${
                isGameplanOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          <AnimatePresence initial={false}>
            {isGameplanOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden border-t border-white/[0.07]"
              >
                <div className="p-4 space-y-3 bg-[#12161a]">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setGameplanTab("pareto")}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                        gameplanTab === "pareto"
                          ? "bg-[#e6c17a]/15 text-[#e6c17a] border-[#e6c17a]/35"
                          : "bg-white/[0.04] text-[#b5bcba] border-white/10"
                      }`}
                    >
                      🔥 6 Pareto Topics
                    </button>
                    <button
                      type="button"
                      onClick={() => setGameplanTab("storyline")}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                        gameplanTab === "storyline"
                          ? "bg-[#a3bdea]/15 text-[#a3bdea] border-[#a3bdea]/35"
                          : "bg-white/[0.04] text-[#b5bcba] border-white/10"
                      }`}
                    >
                      🔗 6-Step Storyline
                    </button>
                    <button
                      type="button"
                      onClick={() => setGameplanTab("osm")}
                      className={`px-2.5 py-1 rounded-lg text-xs font-semibold border cursor-pointer ${
                        gameplanTab === "osm"
                          ? "bg-[#8fcab5]/15 text-[#8fcab5] border-[#8fcab5]/35"
                          : "bg-white/[0.04] text-[#b5bcba] border-white/10"
                      }`}
                    >
                      🛡️ CBSE OSM Rules
                    </button>
                  </div>

                  {gameplanTab === "pareto" && (
                    <LuminaDeckSlider
                      items={gameplan.must_do_topics_to_pass || []}
                      deckKey="gameplan-pareto"
                      label="Pareto Topic"
                      accentColor="#e6c17a"
                      renderItem={(item) => (
                        <div className="space-y-2.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono font-bold px-2 py-0.5 rounded bg-[#e6c17a]/15 text-[#e6c17a] border border-[#e6c17a]/30">
                              Rank #{item.rank} • {item.topic_id}
                            </span>
                            <span className="font-mono font-bold text-[#8fcab5] bg-[#8fcab5]/12 px-2 py-0.5 rounded border border-[#8fcab5]/25">
                              {item.marks_share_percent} Board Weightage
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-[#ecebe6]">
                            <InlineMathText text={item.topic_name} />
                          </h4>
                          <p className="text-[#d5dcd9] leading-relaxed">
                            <InlineMathText
                              text={item.how_to_study_this_to_pass}
                            />
                          </p>
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTopicId(item.topic_id);
                              setIsGameplanOpen(false);
                            }}
                            className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[#a3bdea] hover:underline cursor-pointer pt-1"
                          >
                            <span>Jump to {item.topic_id}</span>
                            <ChevronRight className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    />
                  )}

                  {gameplanTab === "storyline" && (
                    <LuminaDeckSlider
                      items={gameplan.how_all_formulas_connect?.flow_steps || []}
                      deckKey="gameplan-storyline"
                      label="Storyline Step"
                      accentColor="#a3bdea"
                      renderItem={(st) => (
                        <div className="space-y-2 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono font-bold px-2 py-0.5 rounded bg-[#a3bdea]/15 text-[#a3bdea] border border-[#a3bdea]/30">
                              Chain Step {st.step}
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
                          <p className="text-[#d5dcd9] leading-relaxed">
                            <InlineMathText text={st.connection} />
                          </p>
                        </div>
                      )}
                    />
                  )}

                  {gameplanTab === "osm" && (
                    <LuminaDeckSlider
                      items={osmTips.universal_cbse_osm_hacks || []}
                      deckKey="gameplan-osm"
                      label="OSM Marking Rule"
                      accentColor="#8fcab5"
                      renderItem={(tip, idx) => (
                        <div className="space-y-2 text-xs">
                          <div className="font-mono font-bold text-[#8fcab5] uppercase">
                            CBSE Examiner Marking Rule #{idx + 1}
                          </div>
                          <p className="text-[#ecebe6] text-sm leading-relaxed">
                            <InlineMathText text={tip} />
                          </p>
                          {osmTips.chapter_2_specific_exam_rules?.[idx] && (
                            <p className="text-[#d5dcd9] bg-[#161b21] p-2.5 rounded-xl border border-white/[0.07]">
                              <span className="font-mono font-semibold text-[#e6c17a]">
                                How to Apply in Exam:{" "}
                              </span>
                              <InlineMathText
                                text={osmTips.chapter_2_specific_exam_rules[idx]}
                              />
                            </p>
                          )}
                        </div>
                      )}
                    />
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* 2. HORIZONTAL TOPIC SLIDER RAIL (Assigned Plan Track vs Full Chapter) */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setTopicTrackMode("assigned")}
              className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-semibold border transition-all cursor-pointer ${
                topicTrackMode === "assigned"
                  ? "bg-[#8fcab5]/15 text-[#8fcab5] border-[#8fcab5]/35"
                  : "bg-[#12161a] text-[#889290] border-white/[0.08] hover:text-[#ecebe6]"
              }`}
            >
              🎯 My Plan Track ({assignedTopicsList.length})
            </button>
            <button
              type="button"
              onClick={() => setTopicTrackMode("all")}
              className={`px-2.5 py-1 rounded-lg font-mono text-[11px] font-semibold border transition-all cursor-pointer ${
                topicTrackMode === "all"
                  ? "bg-[#a3bdea]/15 text-[#a3bdea] border-[#a3bdea]/35"
                  : "bg-[#12161a] text-[#889290] border-white/[0.08] hover:text-[#ecebe6]"
              }`}
            >
              📚 All Chapter Topics (
              {assignedTopicsList.length + extraTopicsList.length})
            </button>
          </div>

          <span className="hidden sm:inline font-mono text-[11px] text-[#889290]">
            Swipe or click topic cards • ●●○○ = Notes · Derivs · Graphs · Gates
          </span>
        </div>

        <div className="lumina-rail flex gap-2.5 pb-1.5 overflow-x-auto no-scrollbar">
          {visibleTopicRail.map((topic, idx) => {
            const isSelected = topic.topic_id === activeTopic.topic_id;
            const status = getTopicStageStatus(topic.topic_id);
            const isPareto = topic.priority === "MUST_DO_PARETO";
            const isTopicPending = Boolean(topic.isPendingBatch);
            const isAssigned = assignedTopicsList.some(
              (t) => t.topic_id === topic.topic_id
            );
            const dots = [
              status.isStage1Done,
              status.isStage2Done,
              status.isStage3Done,
              status.isStage4Done,
            ];

            return (
              <button
                key={topic.topic_id}
                id={`rail-topic-${topic.topic_id}`}
                type="button"
                onClick={() => setActiveTopicId(topic.topic_id)}
                className={`lumina-rail-item w-56 sm:w-64 p-3 rounded-2xl text-left border transition-all flex flex-col justify-between gap-2 cursor-pointer shrink-0 ${
                  isSelected
                    ? "bg-[#171d22] border-[#8fcab5] shadow-[0_0_20px_rgba(143,202,181,0.14)] ring-1 ring-[#8fcab5]/30"
                    : "bg-[#12161a] hover:bg-[#161b21] border-white/[0.08]"
                }`}
              >
                <div className="flex items-center justify-between gap-1.5 w-full">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`font-mono text-[10px] font-bold px-1.5 py-0.5 rounded ${
                        isSelected
                          ? "bg-[#8fcab5]/20 text-[#8fcab5]"
                          : "bg-white/[0.05] text-[#889290]"
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <span
                      className={`font-mono text-xs font-bold ${
                        isSelected ? "text-[#ecebe6]" : "text-[#d5dcd9]"
                      }`}
                    >
                      {topic.topic_id}
                    </span>
                    {isPareto && (
                      <span
                        className="inline-flex items-center font-mono text-[9px] font-bold px-1.5 py-0.5 rounded bg-[#e6c17a]/15 text-[#e6c17a] border border-[#e6c17a]/25"
                        title="Must-Do Pareto Topic"
                      >
                        🔥
                      </span>
                    )}
                    {isAssigned && topicTrackMode === "all" && (
                      <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-[#8fcab5]/12 text-[#8fcab5]">
                        PLAN
                      </span>
                    )}
                  </div>

                  {/* 4-Stage Dots */}
                  <div className="flex items-center gap-1">
                    {isTopicPending ? (
                      <span className="text-[9px] font-mono text-[#e6c17a]">
                        Summary
                      </span>
                    ) : (
                      dots.map((done, dIdx) => (
                        <span
                          key={dIdx}
                          className={`w-1.5 h-1.5 rounded-full ${
                            done
                              ? "bg-[#8fcab5]"
                              : isSelected
                              ? "bg-white/25"
                              : "bg-white/10"
                          }`}
                        />
                      ))
                    )}
                  </div>
                </div>

                <div
                  className={`text-xs font-semibold leading-snug line-clamp-2 ${
                    isSelected ? "text-[#ecebe6]" : "text-[#b5bcba]"
                  }`}
                >
                  <InlineMathText text={topic.topic_name} />
                </div>

                <div className="flex items-center justify-between text-[10px] font-mono text-[#889290]">
                  <span>NCERT {topic.ncert_section || "—"}</span>
                  <span>{topic.weightage_estimate?.split("(")[0] || ""}</span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. ACTIVE TOPIC HEADER & 6-LENS STAGE SELECTOR */}
      <div className="rounded-2xl bg-[#12161a] border border-white/[0.08] p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-lg bg-[#8fcab5]/15 text-[#8fcab5] border border-[#8fcab5]/30">
                {activeTopic.topic_id}
              </span>
              <span className="font-mono text-xs px-2.5 py-0.5 rounded-lg bg-white/[0.05] text-[#d5dcd9] border border-white/10">
                NCERT {activeTopic.ncert_section || "2.x"}
              </span>
              <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-[#a3bdea]/12 text-[#a3bdea] border border-[#a3bdea]/25">
                {activeTopic.weightage_estimate || "High Priority"}
              </span>
              {activeTopic.priority === "MUST_DO_PARETO" && (
                <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-[#e6c17a]/15 text-[#e6c17a] border border-[#e6c17a]/30">
                  <Flame className="w-3.5 h-3.5 text-[#e6c17a]" />
                  MUST-DO PARETO
                </span>
              )}
            </div>

            <h1 className="text-lg sm:text-xl font-bold text-[#ecebe6]">
              <InlineMathText text={activeTopic.topic_name} />
            </h1>
          </div>

          {/* Progressive Level Checkboxes for Current Topic */}
          {!isPending && (
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() =>
                  toggleTopicLevelDone(activeTopic.topic_id, "level_1")
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-semibold border transition-all cursor-pointer ${
                  isL1Done
                    ? "bg-[#8fcab5] text-[#0b1512] border-[#8fcab5]"
                    : "bg-white/[0.05] hover:bg-white/[0.1] text-[#ecebe6] border-white/12"
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>{isL1Done ? "L1 Mastered ✓" : "Mark L1 Done"}</span>
              </button>

              {isLevel2Unlocked && (
                <button
                  type="button"
                  onClick={() =>
                    toggleTopicLevelDone(activeTopic.topic_id, "level_2")
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-semibold border transition-all cursor-pointer ${
                    isL2Done
                      ? "bg-[#a3bdea] text-[#0d1624] border-[#a3bdea]"
                      : "bg-white/[0.05] hover:bg-white/[0.1] text-[#a3bdea] border-[#a3bdea]/30"
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isL2Done ? "L2 Mastered ✓" : "Mark L2 Done"}</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* 6-Lens Navigation Rail */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-2.5 border-t border-white/[0.07]">
          {LENSES.map((lens) => {
            const Icon = lens.icon;
            const isActive = activeLens === lens.id;
            const isLockedLens =
              lens.id === "whatif" && !isLevel2Unlocked;

            return (
              <button
                key={lens.id}
                id={`lens-tab-${lens.id}`}
                type="button"
                onClick={() => setActiveLens(lens.id)}
                className={`px-3 py-2 rounded-xl text-xs font-medium whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer border ${
                  isActive
                    ? "bg-[#192028] text-white font-semibold border-[#8fcab5]/45 shadow-xs"
                    : "bg-[#151a20] text-[#b5bcba] hover:bg-[#192028] hover:text-white border-white/[0.06]"
                }`}
              >
                {isLockedLens ? (
                  <Lock className="w-3.5 h-3.5 text-[#e6c17a]" />
                ) : (
                  <Icon className={`w-3.5 h-3.5 ${lens.color}`} />
                )}
                <span>{lens.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. BOUNDED SLIDER STAGE FOR ACTIVE LENS */}
      {isPending ? (
        <div className="rounded-2xl bg-[#12161a] border border-white/[0.08] p-6 sm:p-8 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-mono text-xs uppercase px-2.5 py-1 rounded-lg bg-[#e6c17a]/15 text-[#e6c17a] border border-[#e6c17a]/30 font-semibold">
              NCERT Core Synopsis • Curated 2027 Batch
            </span>
            <span className="font-mono text-xs text-[#8fcab5]">
              🛡️ Non-blocking for Tier Graduation
            </span>
          </div>
          <h3 className="text-base sm:text-lg font-bold text-[#ecebe6]">
            {activeTopic.topic_name}
          </h3>
          {activeTopic.ncert_summary && (
            <div className="p-4 rounded-xl bg-[#161b21] border border-white/[0.08] text-xs sm:text-sm text-[#d5dcd9] leading-relaxed">
              <InlineMathText text={activeTopic.ncert_summary} />
            </div>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
            <p className="text-xs text-[#889290]">
              Your active preparation plan automatically evaluates loaded
              topics so you can reach 100% and unlock the next tier immediately.
            </p>
            {nextTopic && (
              <button
                type="button"
                onClick={() => setActiveTopicId(nextTopic.topic_id)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8fcab5] text-[#0b1512] text-xs font-bold cursor-pointer shrink-0"
              >
                <span>Next Topic ({nextTopic.topic_id})</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {/* LENS 1: CONCEPT & READY-TO-WRITE BOARD ANSWERS (SLIDER) */}
          {activeLens === "concept" && (
            <div className="space-y-3.5">
              {/* Compact Plain-English Intuition Banner */}
              {level1.plain_english_intuition && (
                <div className="p-4 rounded-2xl bg-[#141d1b] border border-[#8fcab5]/25 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-mono font-bold uppercase tracking-wider text-[#8fcab5]">
                      <Lightbulb className="w-3.5 h-3.5" />
                      Level 1 · Plain-English Physical Intuition
                    </span>
                    <span className="font-mono text-[11px] text-[#889290]">
                      Pass Guarantee (35+/70)
                    </span>
                  </div>
                  <p className="text-xs sm:text-sm text-[#ecebe6] leading-relaxed">
                    <InlineMathText text={level1.plain_english_intuition} />
                  </p>
                </div>
              )}

              {/* Sub-deck Selector: Board Answers vs 0.5-Mark Diagram Guides */}
              {diagramGuides.length > 0 && (
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setConceptSubTab("answers")}
                    className={`px-3 py-1.5 rounded-xl font-mono text-xs font-semibold border transition-all cursor-pointer ${
                      conceptSubTab === "answers"
                        ? "bg-[#8fcab5]/15 text-[#8fcab5] border-[#8fcab5]/40"
                        : "bg-[#12161a] text-[#b5bcba] border-white/[0.08] hover:text-white"
                    }`}
                  >
                    📝 Ready-to-Write Board Answers ({boardAnswers.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => setConceptSubTab("diagrams")}
                    className={`px-3 py-1.5 rounded-xl font-mono text-xs font-semibold border transition-all cursor-pointer ${
                      conceptSubTab === "diagrams"
                        ? "bg-[#a3bdea]/15 text-[#a3bdea] border-[#a3bdea]/40"
                        : "bg-[#12161a] text-[#b5bcba] border-white/[0.08] hover:text-white"
                    }`}
                  >
                    📐 0.5-Mark NCERT Diagram Guides ({diagramGuides.length})
                  </button>
                </div>
              )}

              {conceptSubTab === "diagrams" && diagramGuides.length > 0 ? (
                <LuminaDeckSlider
                  items={diagramGuides}
                  deckKey={`${activeTopic.topic_id}-diagrams`}
                  label="Diagram Blueprint"
                  accentColor="#a3bdea"
                  onCompleteDeck={() => setConceptSubTab("answers")}
                  completeDeckLabel="View Ready Board Answers →"
                  renderItem={(diag) => (
                    <div className="space-y-2">
                      <SvgBlueprintCard
                        diagram={diag}
                        badgeLabel={
                          diag.ncert_figure_reference || "0.5M Exam Diagram"
                        }
                        defaultOpenGuide={true}
                        compact
                      />
                    </div>
                  )}
                />
              ) : (
                <LuminaDeckSlider
                  items={boardAnswers}
                  deckKey={`${activeTopic.topic_id}-answers`}
                  label="Board Answer"
                  accentColor="#8fcab5"
                  onCompleteDeck={() => setActiveLens("formulas")}
                  completeDeckLabel="Proceed to Formulas & Examples →"
                  renderItem={(ans) => (
                    <div className="space-y-3.5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-[#ecebe6]">
                          Q: <InlineMathText text={ans.question} />
                        </h3>
                        <div className="flex items-center gap-1.5 shrink-0">
                          {ans.board_paper_reference && (
                            <span className="font-mono text-[11px] px-2 py-0.5 rounded-md bg-white/[0.05] text-[#b5bcba] border border-white/10">
                              {ans.board_paper_reference}
                            </span>
                          )}
                          <span className="font-mono text-xs font-semibold px-2.5 py-0.5 rounded-lg bg-[#8fcab5]/15 text-[#8fcab5] border border-[#8fcab5]/30">
                            [{formatMarksBadge(ans.marks)}]
                          </span>
                        </div>
                      </div>

                      {Array.isArray(ans.answer_points_to_write) &&
                      ans.answer_points_to_write.length > 0 ? (
                        <div className="space-y-2">
                          {ans.answer_points_to_write.map((pt, pIdx) => (
                            <div
                              key={pIdx}
                              className="p-3.5 rounded-xl bg-[#161b21] border border-white/[0.07] flex items-start justify-between gap-3 text-xs sm:text-sm text-[#ecebe6] leading-relaxed"
                            >
                              <div className="flex items-start gap-2">
                                <span className="font-mono font-bold text-[#8fcab5] mt-0.5">
                                  {pIdx + 1}.
                                </span>
                                <div>
                                  <InlineMathText text={pt.point_text} />
                                </div>
                              </div>
                              {pt.marks_given && (
                                <span className="font-mono text-[11px] font-semibold text-[#8fcab5] bg-[#8fcab5]/10 px-2 py-0.5 rounded border border-[#8fcab5]/25 shrink-0">
                                  {pt.marks_given}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="p-3.5 rounded-xl bg-[#161b21] border border-white/[0.07] text-xs sm:text-sm text-[#ecebe6] leading-relaxed">
                          <InlineMathText text={ans.write_this_verbatim} />
                        </div>
                      )}

                      {ans.answer_svg && (
                        <SvgBlueprintCard
                          diagram={ans.answer_svg}
                          badgeLabel="0.5M Answer Diagram"
                          compact
                        />
                      )}
                    </div>
                  )}
                />
              )}
            </div>
          )}

          {/* LENS 2: FORMULAS & 3-LINE WORKED EXAMPLES (SLIDER) */}
          {activeLens === "formulas" && (
            <div className="space-y-3.5">
              {formulasList.length > 0 ? (
                <LuminaDeckSlider
                  items={formulasList}
                  deckKey={`${activeTopic.topic_id}-formulas`}
                  label="Formula Card"
                  accentColor="#e6c17a"
                  onCompleteDeck={() => setActiveLens("whatif")}
                  completeDeckLabel="Proceed to What-If & NCERT Clues →"
                  renderItem={(form) => {
                    const ex = form.three_line_worked_example;
                    const qbe = form.quick_board_example;
                    return (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/[0.07]">
                          <div className="flex items-center gap-2">
                            <ForeignKeyBadge
                              id={form.formula_id}
                              onClick={openPeek}
                            />
                            <h3 className="text-sm sm:text-base font-bold text-[#ecebe6]">
                              <InlineMathText text={form.title} />
                            </h3>
                          </div>
                          <div className="flex flex-wrap items-center gap-1">
                            {(form.related_links || []).map((rk) => (
                              <ForeignKeyBadge
                                key={rk}
                                id={rk}
                                onClick={openPeek}
                                size="xs"
                              />
                            ))}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                          {/* Left: Equation, Variables, Sign Rule */}
                          <div className="lg:col-span-6 space-y-3">
                            <MathBlock latex={form.equation} variant="amber" />

                            {Array.isArray(form.symbols_with_si_units) &&
                              form.symbols_with_si_units.length > 0 && (
                                <div className="p-3 rounded-xl bg-[#161b21] border border-white/[0.07] space-y-1.5">
                                  <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#889290]">
                                    SI Variables & Sign Conventions
                                  </div>
                                  <ul className="space-y-1 text-xs text-[#d5dcd9]">
                                    {form.symbols_with_si_units.map(
                                      (s, idx) => (
                                        <li
                                          key={idx}
                                          className="flex items-start gap-1.5"
                                        >
                                          <span className="text-[#e6c17a]">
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
                              <div className="p-3 rounded-xl bg-[#1c1914] border border-[#e6c17a]/25 text-xs text-[#ecebe6]">
                                <span className="font-mono font-bold text-[#e6c17a]">
                                  Vector & Sign Rule:{" "}
                                </span>
                                <InlineMathText
                                  text={form.sign_or_vector_rule}
                                />
                              </div>
                            )}
                          </div>

                          {/* Right: 3-Line Worked Board Example */}
                          {ex && (
                            <div className="lg:col-span-6 p-4 rounded-2xl bg-[#161b21] border border-white/[0.08] flex flex-col justify-between space-y-3 text-xs">
                              <div className="space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                  <span className="font-mono text-[11px] font-bold uppercase tracking-wider text-[#8fcab5]">
                                    ⚡ 3-Step Worked Board Numerical
                                  </span>
                                  {qbe?.asked_in_year && (
                                    <span className="font-mono text-[10px] px-2 py-0.5 rounded bg-white/[0.06] text-[#e6c17a] border border-white/10">
                                      {qbe.asked_in_year}
                                    </span>
                                  )}
                                </div>
                                <p className="text-[#ecebe6] font-medium leading-relaxed">
                                  <InlineMathText text={ex.question} />
                                </p>
                              </div>

                              <div className="space-y-1.5">
                                <div className="p-2.5 rounded-xl bg-[#12161a] border border-white/[0.07]">
                                  <span className="font-mono font-bold text-[#8fcab5]">
                                    Step 1:{" "}
                                  </span>
                                  <InlineMathText text={ex.line_1_given} />
                                </div>
                                <div className="p-2.5 rounded-xl bg-[#12161a] border border-white/[0.07]">
                                  <span className="font-mono font-bold text-[#a3bdea]">
                                    Step 2:{" "}
                                  </span>
                                  <InlineMathText text={ex.line_2_substitute} />
                                </div>
                                <div className="p-2.5 rounded-xl bg-[#131d1a] border border-[#8fcab5]/35 font-semibold text-[#ecebe6]">
                                  <span className="font-mono font-bold text-[#8fcab5]">
                                    Step 3:{" "}
                                  </span>
                                  <InlineMathText text={ex.line_3_answer} />
                                </div>
                              </div>

                              {qbe?.watch_out_for_this_trap && (
                                <div className="p-2.5 rounded-xl bg-[#eba198]/10 border border-[#eba198]/25 text-[#ecebe6]">
                                  <span className="font-mono font-bold text-[#eba198]">
                                    ⚠️ Examiner Trap:{" "}
                                  </span>
                                  <InlineMathText
                                    text={qbe.watch_out_for_this_trap}
                                  />
                                </div>
                              )}
                            </div>
                          )}
                        </div>

                        {ex?.example_svg && (
                          <SvgBlueprintCard
                            diagram={ex.example_svg}
                            badgeLabel="Worked Example Schematic"
                            compact
                          />
                        )}
                      </div>
                    );
                  }}
                />
              ) : (
                <div className="p-6 rounded-2xl bg-[#12161a] border border-white/[0.08] text-center text-xs text-[#889290]">
                  No standalone formula cards required for this conceptual topic.
                </div>
              )}
            </div>
          )}

          {/* LENS 3: LEVEL 2 WHAT-IF PERTURBATIONS, CLUES & GIVE REASON (SLIDER + LEVEL LOCK) */}
          {activeLens === "whatif" && (
            <div className="space-y-3.5">
              {!isLevel2Unlocked ? (
                <div className="rounded-2xl bg-[#12161a] border border-[#e6c17a]/30 p-6 sm:p-7 text-center space-y-4">
                  <div className="w-12 h-12 rounded-2xl bg-[#e6c17a]/15 border border-[#e6c17a]/30 flex items-center justify-center mx-auto text-[#e6c17a]">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div className="space-y-1.5 max-w-lg mx-auto">
                    <span className="font-mono text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#e6c17a]/15 text-[#e6c17a] border border-[#e6c17a]/30">
                      Level 2: Score Booster (55+/70) • Structured Gate Lock
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-[#ecebe6]">
                      Complete Level 1 Foundation First for Peace of Mind
                    </h3>
                    <p className="text-xs sm:text-sm text-[#b5bcba] leading-relaxed">
                      Your current plan (<strong className="text-[#ecebe6]">{normTier}</strong>) protects you from information overload by focusing on{" "}
                      <strong className="text-[#8fcab5]">Level 1: Pass Guarantee</strong> first. Complete{" "}
                      <strong className="text-[#ecebe6]">Level 1 Notes</strong> and the{" "}
                      <strong className="text-[#ecebe6]">Tier 1 Question Gate ({gateQuestions.tier_1.filter((q) => completedQuestions.includes(q.question_id)).length}/{gateQuestions.tier_1.length} solved)</strong>{" "}
                      to unlock Level 2 automatically!
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setActiveGateTab("tier_1");
                        setActiveLens("questions");
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#8fcab5] text-[#0b1512] font-mono text-xs font-bold cursor-pointer"
                    >
                      <Target className="w-3.5 h-3.5" />
                      <span>Go to Tier 1 Pass Gate</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setUnlockedPreviewLevels((prev) => ({
                          ...prev,
                          [`${activeTopic.topic_id}:L2`]: true,
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-[#d5dcd9] font-mono text-xs cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5 text-[#a3bdea]" />
                      <span>Unlock Level 2 Now</span>
                    </button>
                  </div>
                </div>
              ) : (
                <>
                  {/* Sub-deck Selector so only ONE slider deck is shown at a time */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setWhatIfSubTab("perturbations")}
                      className={`px-3 py-1.5 rounded-xl font-mono text-xs font-semibold border transition-all cursor-pointer ${
                        whatIfSubTab === "perturbations"
                          ? "bg-[#a3bdea]/15 text-[#a3bdea] border-[#a3bdea]/40"
                          : "bg-[#12161a] text-[#b5bcba] border-white/[0.08] hover:text-white"
                      }`}
                    >
                      🔄 What-If Scenarios ({whatIfRows.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setWhatIfSubTab("clues")}
                      className={`px-3 py-1.5 rounded-xl font-mono text-xs font-semibold border transition-all cursor-pointer ${
                        whatIfSubTab === "clues"
                          ? "bg-[#e6c17a]/15 text-[#e6c17a] border-[#e6c17a]/40"
                          : "bg-[#12161a] text-[#b5bcba] border-white/[0.08] hover:text-white"
                      }`}
                    >
                      🎯 5-Second Numerical Clues ({triggerClues.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setWhatIfSubTab("givereason")}
                      className={`px-3 py-1.5 rounded-xl font-mono text-xs font-semibold border transition-all cursor-pointer ${
                        whatIfSubTab === "givereason"
                          ? "bg-[#8fcab5]/15 text-[#8fcab5] border-[#8fcab5]/40"
                          : "bg-[#12161a] text-[#b5bcba] border-white/[0.08] hover:text-white"
                      }`}
                    >
                      📖 NCERT &ldquo;Give Reason&rdquo; ({giveReasonList.length})
                    </button>
                  </div>

                  {whatIfSubTab === "perturbations" && (
                    <LuminaDeckSlider
                      items={whatIfRows}
                      deckKey={`${activeTopic.topic_id}-whatif`}
                      label="What-If Scenario"
                      accentColor="#a3bdea"
                      onCompleteDeck={() => setWhatIfSubTab("clues")}
                      completeDeckLabel="Next: 5-Second Numerical Clues →"
                      renderItem={(row, idx) => (
                        <div className="space-y-3.5">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-[#a3bdea]/15 text-[#a3bdea] border border-[#a3bdea]/30">
                              Perturbation Scenario #{idx + 1}
                            </span>
                            {row.board_year_asked && (
                              <span className="font-mono text-xs text-[#889290]">
                                {row.board_year_asked}
                              </span>
                            )}
                          </div>

                          <div className="p-3.5 rounded-xl bg-[#161b21] border border-white/[0.08]">
                            <div className="font-mono text-[10px] font-bold uppercase text-[#a3bdea] mb-1">
                              If This Parameter Is Changed:
                            </div>
                            <p className="text-sm sm:text-base font-bold text-[#ecebe6]">
                              <InlineMathText text={row.parameter_changed} />
                            </p>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                            <div className="p-3 rounded-xl bg-[#131d1a] border border-[#8fcab5]/30">
                              <div className="font-mono text-[10px] font-bold uppercase text-[#8fcab5] mb-1">
                                Invariant (What Stays Constant)
                              </div>
                              <p className="text-[#ecebe6] font-medium leading-relaxed">
                                <InlineMathText
                                  text={row.invariant_that_stays_constant}
                                />
                              </p>
                            </div>

                            <div className="p-3 rounded-xl bg-[#161b21] border border-white/[0.08]">
                              <div className="font-mono text-[10px] font-bold uppercase text-[#e6c17a] mb-1">
                                What Happens to Answer
                              </div>
                              <p className="text-[#ecebe6] leading-relaxed">
                                <InlineMathText
                                  text={row.effect_on_quantity_1}
                                />
                              </p>
                            </div>

                            <div className="p-3 rounded-xl bg-[#161b21] border border-white/[0.08]">
                              <div className="font-mono text-[10px] font-bold uppercase text-[#c4b5fd] mb-1">
                                Mathematical Proof
                              </div>
                              <p className="text-[#d5dcd9] leading-relaxed">
                                <InlineMathText
                                  text={row.effect_on_quantity_2}
                                />
                              </p>
                            </div>
                          </div>

                          {idx === 0 && level2.what_happens_if_svg && (
                            <SvgBlueprintCard
                              diagram={level2.what_happens_if_svg}
                              badgeLabel="Perturbation Blueprint"
                              compact
                            />
                          )}
                        </div>
                      )}
                    />
                  )}

                  {whatIfSubTab === "clues" && (
                    <LuminaDeckSlider
                      items={triggerClues}
                      deckKey={`${activeTopic.topic_id}-clues`}
                      label="Trigger Clue"
                      accentColor="#e6c17a"
                      onCompleteDeck={() => setWhatIfSubTab("givereason")}
                      completeDeckLabel="Next: NCERT Give Reason →"
                      renderItem={(clue) => (
                        <div className="space-y-3 text-xs sm:text-sm">
                          <div className="p-3.5 rounded-xl bg-[#161b21] border border-white/[0.08]">
                            <div className="flex items-center justify-between gap-2 mb-1">
                              <span className="font-mono text-[10px] font-bold uppercase text-[#e6c17a]">
                                When the Board Question Says:
                              </span>
                              <span className="font-mono text-[11px] text-[#889290]">
                                {clue.hidden_meaning}
                              </span>
                            </div>
                            <p className="font-bold text-[#ecebe6] text-sm sm:text-base">
                              &ldquo;
                              <InlineMathText text={clue.if_question_says} />
                              &rdquo;
                            </p>
                          </div>

                          <div className="p-4 rounded-xl bg-[#131d1a] border border-[#8fcab5]/35 space-y-1">
                            <div className="font-mono text-[10px] font-bold uppercase text-[#8fcab5]">
                              5-Second Decoding & Starting Formula:
                            </div>
                            <div className="text-[#ecebe6] font-semibold leading-relaxed">
                              <InlineMathText text={clue.pick_formula} />
                            </div>
                          </div>
                        </div>
                      )}
                    />
                  )}

                  {whatIfSubTab === "givereason" && (
                    <LuminaDeckSlider
                      items={giveReasonList}
                      deckKey={`${activeTopic.topic_id}-givereason`}
                      label="Give Reason"
                      accentColor="#8fcab5"
                      onCompleteDeck={() => setActiveLens("mistakes")}
                      completeDeckLabel="Proceed to Mistake Shield & Traps →"
                      renderItem={(gr) => (
                        <div className="space-y-3 text-xs sm:text-sm">
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <h3 className="text-sm sm:text-base font-bold text-[#ecebe6]">
                              Why: <InlineMathText text={gr.question} />
                            </h3>
                            {gr.asked_in && (
                              <span className="font-mono text-[11px] px-2.5 py-0.5 rounded-md bg-white/[0.06] text-[#a3bdea] border border-white/10 shrink-0">
                                {gr.asked_in}
                              </span>
                            )}
                          </div>

                          {gr.exact_ncert_line && (
                            <div className="p-3 rounded-xl bg-[#161b21] border-l-2 border-l-[#e6c17a] border border-white/[0.07] text-xs text-[#b5bcba] italic">
                              <span className="font-mono not-italic font-bold text-[#e6c17a]">
                                Exact NCERT Line:{" "}
                              </span>
                              &ldquo;
                              <InlineMathText text={gr.exact_ncert_line} />
                              &rdquo;
                            </div>
                          )}

                          {Array.isArray(gr.answer_to_write_in_exam) &&
                          gr.answer_to_write_in_exam.length > 0 ? (
                            <div className="space-y-2">
                              {gr.answer_to_write_in_exam.map((pt, pIdx) => (
                                <div
                                  key={pIdx}
                                  className="p-3.5 rounded-xl bg-[#131d1a] border border-[#8fcab5]/25 flex items-start justify-between gap-3 text-[#ecebe6]"
                                >
                                  <div>
                                    <InlineMathText text={pt.point_text} />
                                  </div>
                                  {pt.marks_given && (
                                    <span className="font-mono text-[11px] font-semibold text-[#8fcab5] shrink-0">
                                      {pt.marks_given}
                                    </span>
                                  )}
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="p-3.5 rounded-xl bg-[#131d1a] border border-[#8fcab5]/25 text-[#ecebe6] leading-relaxed">
                              <InlineMathText text={gr.two_line_board_answer} />
                            </div>
                          )}
                        </div>
                      )}
                    />
                  )}
                </>
              )}
            </div>
          )}

          {/* LENS 4: MISTAKE SHIELD & LEVEL 3 TOPPER TRAPS (SLIDER + LEVEL 3 LOCK) */}
          {activeLens === "mistakes" && (
            <div className="space-y-3.5">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setMistakesSubTab("shield")}
                  className={`px-3 py-1.5 rounded-xl font-mono text-xs font-semibold border transition-all cursor-pointer ${
                    mistakesSubTab === "shield"
                      ? "bg-[#eba198]/15 text-[#eba198] border-[#eba198]/40"
                      : "bg-[#12161a] text-[#b5bcba] border-white/[0.08] hover:text-white"
                  }`}
                >
                  🛡️ Silly Mistake Shield ({sillyMistakes.length})
                </button>
                <button
                  type="button"
                  onClick={() => setMistakesSubTab("traps")}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-semibold border transition-all cursor-pointer ${
                    mistakesSubTab === "traps"
                      ? "bg-[#c4b5fd]/15 text-[#c4b5fd] border-[#c4b5fd]/40"
                      : "bg-[#12161a] text-[#b5bcba] border-white/[0.08] hover:text-white"
                  }`}
                >
                  {!isLevel3Unlocked && (
                    <Lock className="w-3 h-3 text-[#e6c17a]" />
                  )}
                  <span>👑 Topper MCQ & A-R Traps ({topperTraps.length})</span>
                </button>
                {multiCouplings.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setMistakesSubTab("couplings")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-semibold border transition-all cursor-pointer ${
                      mistakesSubTab === "couplings"
                        ? "bg-[#a3bdea]/15 text-[#a3bdea] border-[#a3bdea]/40"
                        : "bg-[#12161a] text-[#b5bcba] border-white/[0.08] hover:text-white"
                    }`}
                  >
                    {!isLevel3Unlocked && (
                      <Lock className="w-3 h-3 text-[#e6c17a]" />
                    )}
                    <span>
                      ⚡ Multi-Chapter Couplings ({multiCouplings.length})
                    </span>
                  </button>
                )}
              </div>

              {mistakesSubTab === "shield" && (
                <LuminaDeckSlider
                  items={sillyMistakes}
                  deckKey={`${activeTopic.topic_id}-shield`}
                  label="Mistake Shield"
                  accentColor="#eba198"
                  onCompleteDeck={() => setMistakesSubTab("traps")}
                  completeDeckLabel="Next: Topper Traps →"
                  renderItem={(sm, idx) => (
                    <div className="space-y-3 text-xs sm:text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold uppercase text-[#eba198]">
                          Examiner Mistake Trap #{idx + 1}:{" "}
                          {sm.mistake_name || "Common Error"}
                        </span>
                        <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-[#eba198]/15 text-[#eba198] border border-[#eba198]/30">
                          Saves {sm.marks_lost || "0.5M - 1M"}
                        </span>
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#1a1415] border border-[#eba198]/25 text-[#ecebe6] leading-relaxed">
                        <span className="font-mono font-bold text-[#eba198]">
                          What Students Do Wrong:{" "}
                        </span>
                        <InlineMathText
                          text={sm.what_students_do_wrong || sm.common_mistake}
                        />
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#131d1a] border border-[#8fcab5]/30 text-[#ecebe6] leading-relaxed">
                        <span className="font-mono font-bold text-[#8fcab5]">
                          What To Write Instead:{" "}
                        </span>
                        <InlineMathText text={sm.correction_rule} />
                      </div>
                    </div>
                  )}
                />
              )}

              {(mistakesSubTab === "traps" || mistakesSubTab === "couplings") &&
                !isLevel3Unlocked && (
                  <div className="rounded-2xl bg-[#12161a] border border-[#c4b5fd]/30 p-6 text-center space-y-4">
                    <div className="w-11 h-11 rounded-2xl bg-[#c4b5fd]/15 border border-[#c4b5fd]/30 flex items-center justify-center mx-auto text-[#c4b5fd]">
                      <Lock className="w-5 h-5" />
                    </div>
                    <div className="space-y-1.5 max-w-lg mx-auto">
                      <span className="font-mono text-[11px] font-bold uppercase px-2.5 py-0.5 rounded-full bg-[#c4b5fd]/15 text-[#c4b5fd] border border-[#c4b5fd]/30">
                        Level 3: Topper Zone (70/70) • Gate Protected
                      </span>
                      <h3 className="text-base font-bold text-[#ecebe6]">
                        Master Level 2 & Tier 2 Booster Gate First
                      </h3>
                      <p className="text-xs text-[#b5bcba] leading-relaxed">
                        Level 3 contains subtle Assertion-Reason traps and
                        multi-chapter Olympiad/Board couplings. Unlock it by
                        completing the{" "}
                        <strong className="text-[#a3bdea]">
                          Tier 2 Booster Gate
                        </strong>{" "}
                        or preview it now.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setActiveGateTab("tier_2");
                          setActiveLens("questions");
                        }}
                        className="px-4 py-2 rounded-xl bg-[#a3bdea] text-[#0d1624] font-mono text-xs font-bold cursor-pointer"
                      >
                        Go to Tier 2 Booster Gate
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setUnlockedPreviewLevels((prev) => ({
                            ...prev,
                            [`${activeTopic.topic_id}:L3`]: true,
                          }))
                        }
                        className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-[#d5dcd9] font-mono text-xs cursor-pointer"
                      >
                        Unlock Level 3 Now
                      </button>
                    </div>
                  </div>
                )}

              {mistakesSubTab === "traps" && isLevel3Unlocked && (
                <LuminaDeckSlider
                  items={topperTraps}
                  deckKey={`${activeTopic.topic_id}-traps`}
                  label="Topper Trap"
                  accentColor="#c4b5fd"
                  onCompleteDeck={() =>
                    multiCouplings.length > 0
                      ? setMistakesSubTab("couplings")
                      : setActiveLens("derivations_graphs")
                  }
                  completeDeckLabel={
                    multiCouplings.length > 0
                      ? "Next: Multi-Chapter Couplings →"
                      : "Proceed to Derivations & Graphs →"
                  }
                  renderItem={(trap, idx) => (
                    <div className="space-y-3 text-xs sm:text-sm">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded bg-[#c4b5fd]/15 text-[#c4b5fd] border border-[#c4b5fd]/30">
                          Topper Trap #{trap.trap_number || idx + 1}
                        </span>
                        {trap.source_reference && (
                          <span className="font-mono text-[11px] text-[#889290]">
                            {trap.source_reference}
                          </span>
                        )}
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#1a1416] border border-[#eba198]/30 text-[#ecebe6]">
                        <div className="font-mono text-[10px] font-bold uppercase text-[#eba198] mb-1">
                          ❌ The False Belief (Exam Trap):
                        </div>
                        <p className="font-semibold leading-relaxed">
                          <InlineMathText text={trap.trap_statement} />
                        </p>
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#131d1a] border border-[#8fcab5]/30 text-[#ecebe6]">
                        <div className="font-mono text-[10px] font-bold uppercase text-[#8fcab5] mb-1">
                          ✓ What Is Physically True:
                        </div>
                        <p className="leading-relaxed">
                          <InlineMathText text={trap.correct_physics_truth} />
                        </p>
                      </div>

                      {(trap.where_this_law_stops_working ||
                        trap.why_students_fall_for_it) && (
                        <div className="p-3 rounded-xl bg-[#161b21] border border-white/[0.08] text-xs text-[#d5dcd9]">
                          <span className="font-mono font-bold text-[#e6c17a]">
                            Boundary Limit (Where Formula Stops Working):{" "}
                          </span>
                          <InlineMathText
                            text={
                              trap.where_this_law_stops_working ||
                              trap.why_students_fall_for_it
                            }
                          />
                        </div>
                      )}
                    </div>
                  )}
                />
              )}

              {mistakesSubTab === "couplings" && isLevel3Unlocked && (
                <LuminaDeckSlider
                  items={multiCouplings}
                  deckKey={`${activeTopic.topic_id}-couplings`}
                  label="Multi-Concept Synthesis"
                  accentColor="#a3bdea"
                  onCompleteDeck={() => setActiveLens("derivations_graphs")}
                  completeDeckLabel="Proceed to Derivations & Graphs →"
                  renderItem={(mc) => (
                    <div className="space-y-3.5 text-xs sm:text-sm">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="text-sm sm:text-base font-bold text-[#ecebe6]">
                          <InlineMathText text={mc.coupled_with} />
                        </h3>
                        {mc.how_board_combines_them && (
                          <span className="font-mono text-xs px-2.5 py-0.5 rounded bg-[#a3bdea]/15 text-[#a3bdea] border border-[#a3bdea]/30">
                            {mc.how_board_combines_them}
                          </span>
                        )}
                      </div>

                      <div className="p-3.5 rounded-xl bg-[#161b21] border border-white/[0.08] text-[#ecebe6] leading-relaxed">
                        <div className="font-mono text-[10px] font-bold uppercase text-[#8fcab5] mb-1.5">
                          Step-by-Step Attack Strategy:
                        </div>
                        <InlineMathText text={mc.attack_strategy} />
                      </div>

                      {mc.coupling_svg && (
                        <SvgBlueprintCard
                          diagram={mc.coupling_svg}
                          badgeLabel="Multi-Chapter Coupling Schematic"
                          compact
                        />
                      )}
                    </div>
                  )}
                />
              )}
            </div>
          )}

          {/* LENS 5: STAGE 2 & 3 CANONICAL DERIVATIONS & GRAPHS REDIRECTION DECK */}
          {activeLens === "derivations_graphs" && (
            <div className="space-y-3.5">
              {/* Sub-tab toggle between Linked Derivations and Linked Graphs */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setStudioSubTab("derivations")}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-mono text-xs font-semibold border transition-all cursor-pointer ${
                      studioSubTab === "derivations"
                        ? "bg-[#a3bdea]/15 text-[#a3bdea] border-[#a3bdea]/40"
                        : "bg-[#12161a] text-[#b5bcba] border-white/[0.08] hover:text-white"
                    }`}
                  >
                    <PenTool className="w-3.5 h-3.5" />
                    <span>
                      Stage 2 · Linked Derivations ({linkedDerivations.length})
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setStudioSubTab("graphs")}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl font-mono text-xs font-semibold border transition-all cursor-pointer ${
                      studioSubTab === "graphs"
                        ? "bg-[#e6c17a]/15 text-[#e6c17a] border-[#e6c17a]/40"
                        : "bg-[#12161a] text-[#b5bcba] border-white/[0.08] hover:text-white"
                    }`}
                  >
                    <LineChart className="w-3.5 h-3.5" />
                    <span>
                      Stage 3 · Linked Graphs ({linkedGraphs.length})
                    </span>
                  </button>
                </div>

                <span className="font-mono text-[11px] text-[#889290]">
                  Canonical Single-Home Redirection • Zero Duplication
                </span>
              </div>

              {studioSubTab === "derivations" ? (
                linkedDerivations.length === 0 ? (
                  <div className="p-5 rounded-2xl bg-[#12161a] border border-white/[0.08] text-xs text-[#8fcab5]">
                    ✓ No formal derivation is required for {activeTopic.topic_id}. Proceed to Linked Graphs!
                  </div>
                ) : (
                  <LuminaDeckSlider
                    items={linkedDerivations}
                    deckKey={`${activeTopic.topic_id}-derivs`}
                    label="Derivation"
                    accentColor="#a3bdea"
                    onCompleteDeck={() => setStudioSubTab("graphs")}
                    completeDeckLabel="Next: Stage 3 Linked Graphs →"
                    renderItem={(deriv) => {
                      const isDone = completedDerivations.includes(
                        deriv.derivation_id
                      );
                      const anchor = deriv.three_step_memory_anchor;
                      return (
                        <div className="space-y-4">
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-[#a3bdea]/15 text-[#a3bdea] border border-[#a3bdea]/30">
                                  {deriv.derivation_id}
                                </span>
                                <span className="font-mono text-xs px-2 py-0.5 rounded bg-white/[0.06] text-[#d5dcd9] border border-white/10">
                                  {formatMarksBadge(deriv.total_marks)}
                                </span>
                                <span className="font-mono text-[11px] text-[#889290]">
                                  Canonical Derivation Studio
                                </span>
                              </div>
                              <h3 className="text-base sm:text-lg font-bold text-[#ecebe6]">
                                <InlineMathText text={deriv.title} />
                              </h3>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                              <Link
                                to={`/subjects/physics/chapters/electrostatic-potential/derivations#${deriv.derivation_id}`}
                                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#a3bdea] text-[#0d1624] font-mono text-xs font-bold hover:bg-[#b8cef3] transition-colors cursor-pointer shadow-sm"
                              >
                                <span>Open in Derivation Studio</span>
                                <ArrowUpRight className="w-4 h-4" />
                              </Link>

                              <button
                                type="button"
                                onClick={() =>
                                  toggleDerivationDone(deriv.derivation_id)
                                }
                                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-mono text-xs font-semibold border transition-all cursor-pointer ${
                                  isDone
                                    ? "bg-[#8fcab5] text-[#0b1512] border-[#8fcab5]"
                                    : "bg-white/[0.05] hover:bg-white/[0.1] text-[#ecebe6] border-white/12"
                                }`}
                              >
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>
                                  {isDone ? "Practiced ✓" : "Mark Practiced"}
                                </span>
                              </button>
                            </div>
                          </div>

                          {deriv.final_formula_latex && (
                            <div className="space-y-1">
                              <div className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#889290]">
                                Target Final Result to Box in Exam:
                              </div>
                              <MathBlock
                                latex={deriv.final_formula_latex}
                                variant="indigo"
                              />
                            </div>
                          )}

                          {anchor && (
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                              <div className="p-3 rounded-xl bg-[#161b21] border border-white/[0.07]">
                                <div className="font-mono text-[10px] font-bold uppercase text-[#a3bdea] mb-1">
                                  1. Memory Anchor: Start
                                </div>
                                <p className="text-[#d5dcd9] leading-relaxed">
                                  <InlineMathText text={anchor.step_1_start} />
                                </p>
                              </div>
                              <div className="p-3 rounded-xl bg-[#161b21] border border-white/[0.07]">
                                <div className="font-mono text-[10px] font-bold uppercase text-[#e6c17a] mb-1">
                                  2. Memory Anchor: Pivot
                                </div>
                                <p className="text-[#d5dcd9] leading-relaxed">
                                  <InlineMathText
                                    text={anchor.step_2_key_substitution}
                                  />
                                </p>
                              </div>
                              <div className="p-3 rounded-xl bg-[#161b21] border border-white/[0.07]">
                                <div className="font-mono text-[10px] font-bold uppercase text-[#8fcab5] mb-1">
                                  3. Memory Anchor: Land
                                </div>
                                <p className="text-[#d5dcd9] leading-relaxed">
                                  <InlineMathText
                                    text={anchor.step_3_final_landing}
                                  />
                                </p>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    }}
                  />
                )
              ) : linkedGraphs.length === 0 ? (
                <div className="p-5 rounded-2xl bg-[#12161a] border border-white/[0.08] text-xs text-[#8fcab5]">
                  ✓ No standalone graph is assigned for {activeTopic.topic_id}. Proceed to Stage 4 Question Gates!
                </div>
              ) : (
                <LuminaDeckSlider
                  items={linkedGraphs}
                  deckKey={`${activeTopic.topic_id}-graphs`}
                  label="Board Graph"
                  accentColor="#e6c17a"
                  onCompleteDeck={() => setActiveLens("questions")}
                  completeDeckLabel="Proceed to Stage 4 Question Gates →"
                  renderItem={(graph) => {
                    const isDone = completedGraphs.includes(graph.graph_id);
                    return (
                      <div className="space-y-4">
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-[#e6c17a]/15 text-[#e6c17a] border border-[#e6c17a]/30">
                                {graph.graph_id}
                              </span>
                              {graph.asked_in_board_exam && (
                                <span className="font-mono text-xs px-2 py-0.5 rounded bg-white/[0.06] text-[#d5dcd9] border border-white/10">
                                  {graph.asked_in_board_exam}
                                </span>
                              )}
                              <span className="font-mono text-[11px] text-[#889290]">
                                Canonical Graph Studio
                              </span>
                            </div>
                            <h3 className="text-base sm:text-lg font-bold text-[#ecebe6]">
                              <InlineMathText text={graph.title} />
                            </h3>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <Link
                              to={`/subjects/physics/chapters/electrostatic-potential/graphs#${graph.graph_id}`}
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#e6c17a] text-[#171208] font-mono text-xs font-bold hover:bg-[#f0cf8e] transition-colors cursor-pointer shadow-sm"
                            >
                              <span>Open in Graph Studio</span>
                              <ArrowUpRight className="w-4 h-4" />
                            </Link>

                            <button
                              type="button"
                              onClick={() => toggleGraphDone(graph.graph_id)}
                              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl font-mono text-xs font-semibold border transition-all cursor-pointer ${
                                isDone
                                  ? "bg-[#8fcab5] text-[#0b1512] border-[#8fcab5]"
                                  : "bg-white/[0.05] hover:bg-white/[0.1] text-[#ecebe6] border-white/12"
                              }`}
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>
                                {isDone ? "Mastered ✓" : "Mark Mastered"}
                              </span>
                            </button>
                          </div>
                        </div>

                        {graph.what_the_graph_looks_like && (
                          <div className="p-3.5 rounded-xl bg-[#161b21] border border-white/[0.08] space-y-1 text-xs sm:text-sm">
                            <div className="font-mono text-[10px] font-bold uppercase text-[#e6c17a]">
                              Curve Geometry & Crossover Landmarks:
                            </div>
                            <p className="text-[#ecebe6] leading-relaxed">
                              <InlineMathText
                                text={graph.what_the_graph_looks_like}
                              />
                            </p>
                          </div>
                        )}

                        {graph.slope_and_area_decoder && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                            <div className="p-3 rounded-xl bg-[#151b22] border border-[#a3bdea]/25">
                              <div className="font-mono text-[10px] font-bold uppercase text-[#a3bdea] mb-1">
                                Slope (dy/dx) Physical Meaning
                              </div>
                              <p className="text-[#d5dcd9]">
                                <InlineMathText
                                  text={
                                    graph.slope_and_area_decoder.slope
                                      ?.physical_quantity ||
                                    "See interactive slope decoder in Graph Studio"
                                  }
                                />
                              </p>
                            </div>
                            <div className="p-3 rounded-xl bg-[#131d1a] border border-[#8fcab5]/25">
                              <div className="font-mono text-[10px] font-bold uppercase text-[#8fcab5] mb-1">
                                Area Under Curve Physical Meaning
                              </div>
                              <p className="text-[#d5dcd9]">
                                <InlineMathText
                                  text={
                                    graph.slope_and_area_decoder
                                      .area_under_curve?.physical_quantity ||
                                    "See interactive area decoder in Graph Studio"
                                  }
                                />
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  }}
                />
              )}
            </div>
          )}

          {/* LENS 6: STAGE 4 TIERED QUESTION GATES (SLIDER + STRICT GATE PROGRESSION) */}
          {activeLens === "questions" && (
            <div className="space-y-3.5">
              {/* Gate Progression Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveGateTab("tier_1")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-semibold border transition-all cursor-pointer ${
                      activeGateTab === "tier_1"
                        ? "bg-[#8fcab5]/20 text-[#8fcab5] border-[#8fcab5]/45"
                        : "bg-[#12161a] text-[#b5bcba] border-white/[0.08] hover:text-white"
                    }`}
                  >
                    {isTier1GateSolved ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#8fcab5]" />
                    ) : (
                      <span>🛡️</span>
                    )}
                    <span>
                      Tier 1 Pass Gate (
                      {
                        gateQuestions.tier_1.filter((q) =>
                          completedQuestions.includes(q.question_id)
                        ).length
                      }
                      /{gateQuestions.tier_1.length})
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveGateTab("tier_2")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-semibold border transition-all cursor-pointer ${
                      activeGateTab === "tier_2"
                        ? "bg-[#a3bdea]/20 text-[#a3bdea] border-[#a3bdea]/45"
                        : "bg-[#12161a] text-[#b5bcba] border-white/[0.08] hover:text-white"
                    }`}
                  >
                    {!isGate2Unlocked ? (
                      <Lock className="w-3.5 h-3.5 text-[#e6c17a]" />
                    ) : isTier2GateSolved ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#8fcab5]" />
                    ) : (
                      <span>🚀</span>
                    )}
                    <span>
                      Tier 2 Booster Gate (
                      {
                        gateQuestions.tier_2.filter((q) =>
                          completedQuestions.includes(q.question_id)
                        ).length
                      }
                      /{gateQuestions.tier_2.length})
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveGateTab("tier_3")}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-mono text-xs font-semibold border transition-all cursor-pointer ${
                      activeGateTab === "tier_3"
                        ? "bg-[#c4b5fd]/20 text-[#c4b5fd] border-[#c4b5fd]/45"
                        : "bg-[#12161a] text-[#b5bcba] border-white/[0.08] hover:text-white"
                    }`}
                  >
                    {!isGate3Unlocked ? (
                      <Lock className="w-3.5 h-3.5 text-[#e6c17a]" />
                    ) : (
                      <span>👑</span>
                    )}
                    <span>
                      Tier 3 Topper Gate (
                      {
                        gateQuestions.tier_3.filter((q) =>
                          completedQuestions.includes(q.question_id)
                        ).length
                      }
                      /{gateQuestions.tier_3.length})
                    </span>
                  </button>
                </div>

                {/* Archetype Badges */}
                {Array.isArray(rawLoopGates.arch_qids) &&
                  rawLoopGates.arch_qids.length > 0 && (
                    <div className="flex items-center gap-1">
                      {rawLoopGates.arch_qids.map((aid) => (
                        <ForeignKeyBadge
                          key={aid}
                          id={aid}
                          onClick={openPeek}
                          size="xs"
                        />
                      ))}
                    </div>
                  )}
              </div>

              {/* Gate Skill Locked-In Summary Banner */}
              {(() => {
                const gateMeta =
                  activeGateTab === "tier_3"
                    ? rawLoopGates.tier_3_strong_gate
                    : activeGateTab === "tier_2"
                    ? rawLoopGates.tier_2_moderate_gate
                    : rawLoopGates.tier_1_weak_gate;
                if (!gateMeta?.skill_locked_in) return null;
                return (
                  <div className="p-3.5 rounded-xl bg-[#161b21] border border-white/[0.07] flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="text-[#d5dcd9]">
                      <span className="font-mono font-bold text-[#8fcab5] uppercase mr-1.5">
                        Skill Locked In:
                      </span>
                      <InlineMathText text={gateMeta.skill_locked_in} />
                    </div>
                    {gateMeta.unlocks_on_completion && (
                      <span className="font-mono text-[11px] px-2 py-0.5 rounded bg-white/[0.05] text-[#e6c17a] border border-white/10 shrink-0">
                        Unlocks: {gateMeta.unlocks_on_completion}
                      </span>
                    )}
                  </div>
                );
              })()}

              {/* Check if Gate 2 or Gate 3 is locked */}
              {activeGateTab === "tier_2" && !isGate2Unlocked ? (
                <div className="rounded-2xl bg-[#12161a] border border-[#a3bdea]/30 p-6 text-center space-y-3.5">
                  <Lock className="w-7 h-7 text-[#e6c17a] mx-auto" />
                  <h3 className="text-base font-bold text-[#ecebe6]">
                    Tier 2 Booster Gate Is Locked Until Tier 1 Pass Gate Is
                    Complete
                  </h3>
                  <p className="text-xs text-[#b5bcba] max-w-md mx-auto leading-relaxed">
                    Solve all {gateQuestions.tier_1.length} questions in the{" "}
                    <strong className="text-[#8fcab5]">Tier 1 Pass Gate</strong>{" "}
                    for {activeTopic.topic_id} to unlock the Tier 2 Booster Gate!
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveGateTab("tier_1")}
                      className="px-4 py-2 rounded-xl bg-[#8fcab5] text-[#0b1512] font-mono text-xs font-bold cursor-pointer"
                    >
                      Go to Tier 1 Pass Gate
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setUnlockedPreviewLevels((prev) => ({
                          ...prev,
                          [`${activeTopic.topic_id}:G2`]: true,
                        }))
                      }
                      className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-[#d5dcd9] font-mono text-xs cursor-pointer"
                    >
                      Unlock Gate 2 Anyway
                    </button>
                  </div>
                </div>
              ) : activeGateTab === "tier_3" && !isGate3Unlocked ? (
                <div className="rounded-2xl bg-[#12161a] border border-[#c4b5fd]/30 p-6 text-center space-y-3.5">
                  <Lock className="w-7 h-7 text-[#e6c17a] mx-auto" />
                  <h3 className="text-base font-bold text-[#ecebe6]">
                    Tier 3 Topper Gate Is Locked Until Tier 2 Booster Gate Is
                    Complete
                  </h3>
                  <p className="text-xs text-[#b5bcba] max-w-md mx-auto leading-relaxed">
                    Complete the{" "}
                    <strong className="text-[#a3bdea]">
                      Tier 2 Booster Gate
                    </strong>{" "}
                    first to build your numerical speed before tackling Topper
                    synthesis questions.
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveGateTab("tier_2")}
                      className="px-4 py-2 rounded-xl bg-[#a3bdea] text-[#0d1624] font-mono text-xs font-bold cursor-pointer"
                    >
                      Go to Tier 2 Booster Gate
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setUnlockedPreviewLevels((prev) => ({
                          ...prev,
                          [`${activeTopic.topic_id}:G3`]: true,
                        }))
                      }
                      className="px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/[0.12] border border-white/12 text-[#d5dcd9] font-mono text-xs cursor-pointer"
                    >
                      Unlock Gate 3 Anyway
                    </button>
                  </div>
                </div>
              ) : (gateQuestions[activeGateTab] || []).length === 0 ? (
                <div className="p-6 rounded-2xl bg-[#12161a] border border-white/[0.08] text-center space-y-2 text-xs text-[#b5bcba]">
                  <p>
                    All curated questions for this gate are either in another
                    tier tab or scheduled in the next question batch.
                  </p>
                </div>
              ) : (
                <LuminaDeckSlider
                  items={gateQuestions[activeGateTab] || []}
                  deckKey={`${activeTopic.topic_id}-gate-${activeGateTab}`}
                  label="Gate Question"
                  accentColor={
                    activeGateTab === "tier_3"
                      ? "#c4b5fd"
                      : activeGateTab === "tier_2"
                      ? "#a3bdea"
                      : "#8fcab5"
                  }
                  onCompleteDeck={() => {
                    if (activeGateTab === "tier_1") setActiveGateTab("tier_2");
                    else if (activeGateTab === "tier_2")
                      setActiveGateTab("tier_3");
                    else if (nextTopic) setActiveTopicId(nextTopic.topic_id);
                  }}
                  completeDeckLabel={
                    activeGateTab === "tier_1"
                      ? "Unlock Tier 2 Booster Gate →"
                      : activeGateTab === "tier_2"
                      ? "Unlock Tier 3 Topper Gate →"
                      : nextTopic
                      ? `Next Topic (${nextTopic.topic_id}) →`
                      : "Topic Complete ✓"
                  }
                  renderItem={(q) => (
                    <QuestionCard key={q.question_id} question={q} />
                  )}
                />
              )}
            </div>
          )}
        </div>
      )}

      {/* 5. COMPACT TOPIC STEPPER FOOTER */}
      <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/[0.08]">
        {prevTopic ? (
          <button
            type="button"
            onClick={() => setActiveTopicId(prevTopic.topic_id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#12161a] hover:bg-[#171d22] border border-white/10 text-xs font-semibold text-[#ecebe6] cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 text-[#8fcab5]" />
            <span className="hidden sm:inline">Prev Topic:</span>
            <span className="font-mono text-[#8fcab5]">
              {prevTopic.topic_id}
            </span>
          </button>
        ) : (
          <div />
        )}

        <div className="font-mono text-xs text-[#889290]">
          Topic {currentTopicIndex + 1} of {visibleTopicRail.length}
        </div>

        {nextTopic ? (
          <button
            type="button"
            onClick={() => setActiveTopicId(nextTopic.topic_id)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#171d22] hover:bg-[#1e262d] border border-[#8fcab5]/30 text-xs font-semibold text-[#ecebe6] cursor-pointer"
          >
            <span className="hidden sm:inline">Next Topic:</span>
            <span className="font-mono text-[#8fcab5]">
              {nextTopic.topic_id}
            </span>
            <ChevronRight className="w-4 h-4 text-[#8fcab5]" />
          </button>
        ) : (
          <div />
        )}
      </div>
    </div>
  );
}

export default LuminaChapterDeck;
