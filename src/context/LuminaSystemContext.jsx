// src/context/LuminaSystemContext.jsx
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { cleanId, useLuminaData } from "../utils/normalizeLuminaData";

const STORAGE_KEY = "lumina_ch02_progress_v1";

const LuminaSystemContext = createContext(null);

export function normalizeDaysBucket(raw) {
  const s = String(raw || "1-2 Days");
  if (s.includes("1-2") || s.toLowerCase().includes("crunch")) return "1-2 Days";
  if (s.includes("3-5") || s.toLowerCase().includes("standard")) return "3-5 Days";
  if (s.includes("6+") || s.toLowerCase().includes("mastery")) return "6+ Days";
  return "1-2 Days";
}

export function normalizeTierString(raw) {
  const s = String(raw || "Tier 1: Weak");
  if (s.includes("Tier 3") || s.toLowerCase().includes("strong"))
    return "Tier 3: Strong";
  if (s.includes("Tier 2") || s.toLowerCase().includes("moderate"))
    return "Tier 2: Moderate";
  return "Tier 1: Weak";
}

export function getTierShortLabel(tier) {
  const norm = normalizeTierString(tier);
  if (norm === "Tier 1: Weak") return "Tier 1: Weak (35+)";
  if (norm === "Tier 2: Moderate") return "Tier 2: Moderate (55+)";
  return "Tier 3: Strong (70/70)";
}

/**
 * Normalizes note level identifiers ("level_1_pass_guarantee" | "level_1" | 1) -> "level_1"
 */
export function normalizeLevelKey(level) {
  const s = String(level || "level_1").toLowerCase();
  if (s.includes("3") || s.includes("topper") || s.includes("strong"))
    return "level_3";
  if (s.includes("2") || s.includes("booster") || s.includes("moderate"))
    return "level_2";
  return "level_1";
}

/**
 * Maps activeTier string to default note level key ("level_1" | "level_2" | "level_3")
 */
export function tierToLevelKey(tier) {
  const s = String(tier || "Tier 1: Weak").toLowerCase();
  if (s.includes("tier 3") || s.includes("strong")) return "level_3";
  if (s.includes("tier 2") || s.includes("moderate")) return "level_2";
  return "level_1";
}

/**
 * Auto-detects foreign-key entity type from its ID prefix.
 */
export function detectEntityTypeFromId(rawId) {
  const id = cleanId(rawId).toUpperCase();
  if (id.startsWith("DERIV_")) return "derivation";
  if (id.startsWith("GRAPH_")) return "graph";
  if (id.startsWith("Q_")) return "question";
  if (id.startsWith("FORM_")) return "formula";
  if (id.startsWith("TOPIC_")) return "topic";
  if (id.startsWith("ARCH_Q")) return "archetype";
  return "topic";
}

function loadSavedProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export function LuminaSystemProvider({
  children,
  data: preloadedData,
  rawCheatbook,
  rawDerivations,
  rawGraphs,
  rawQuestions,
  initialModule = "cheatbook",
}) {
  const fallbackData = useLuminaData({
    rawCheatbook,
    rawDerivations,
    rawGraphs,
    rawQuestions,
  });

  const data = preloadedData || fallbackData;

  const saved = useMemo(() => loadSavedProgress(), []);

  // 1. Diagnostic State
  const [daysLeft, setDaysLeft] = useState(() => saved?.daysLeft || "1-2 Days");
  const [activeTier, setActiveTier] = useState(
    () => saved?.activeTier || "Tier 1: Weak"
  );

  // Open Diagnostic Wizard automatically on first visit if no plan was saved yet
  const [isDiagnosticOpen, setIsDiagnosticOpen] = useState(
    () => !(saved?.daysLeft && saved?.activeTier)
  );

  // 2. Granular Completion Checklists synchronized with Studio LocalStorage keys
  const [completedTopicLevels, setCompletedTopicLevels] = useState(() =>
    Array.isArray(saved?.completedTopicLevels) ? saved.completedTopicLevels : []
  );

  const [completedDerivations, setCompletedDerivations] = useState(() => {
    try {
      const studioList = JSON.parse(
        localStorage.getItem("dv-mastered-electrostatic-potential") || "[]"
      );
      const savedList = Array.isArray(saved?.completedDerivations)
        ? saved.completedDerivations
        : [];
      return Array.from(new Set([...savedList, ...studioList]));
    } catch {
      return Array.isArray(saved?.completedDerivations) ? saved.completedDerivations : [];
    }
  });

  const [completedGraphs, setCompletedGraphs] = useState(() => {
    try {
      const studioList = JSON.parse(
        localStorage.getItem("gl-mastered-electrostatic-potential") || "[]"
      );
      const savedList = Array.isArray(saved?.completedGraphs)
        ? saved.completedGraphs
        : [];
      return Array.from(new Set([...savedList, ...studioList]));
    } catch {
      return Array.isArray(saved?.completedGraphs) ? saved.completedGraphs : [];
    }
  });

  const [completedQuestions, setCompletedQuestions] = useState(() =>
    Array.isArray(saved?.completedQuestions) ? saved.completedQuestions : []
  );
  const [graduatedPlanIds, setGraduatedPlanIds] = useState(() =>
    Array.isArray(saved?.graduatedPlanIds) ? saved.graduatedPlanIds : []
  );

  // Synchronize from studios on window focus / tab switch
  useEffect(() => {
    const handleSync = () => {
      try {
        const dvList = JSON.parse(
          localStorage.getItem("dv-mastered-electrostatic-potential") || "[]"
        );
        if (Array.isArray(dvList) && dvList.length > 0) {
          setCompletedDerivations((prev) =>
            Array.from(new Set([...prev, ...dvList]))
          );
        }
        const glList = JSON.parse(
          localStorage.getItem("gl-mastered-electrostatic-potential") || "[]"
        );
        if (Array.isArray(glList) && glList.length > 0) {
          setCompletedGraphs((prev) => Array.from(new Set([...prev, ...glList])));
        }
      } catch {
        // ignore
      }
    };

    window.addEventListener("focus", handleSync);
    window.addEventListener("storage", handleSync);
    return () => {
      window.removeEventListener("focus", handleSync);
      window.removeEventListener("storage", handleSync);
    };
  }, []);

  // 3. Navigation & Active Entity Workspace State
  const [activeModule, setActiveModule] = useState(
    initialModule || "cheatbook"
  );
  const [activeTopicId, setActiveTopicId] = useState(() => {
    if (saved?.activeTopicId && data?.topicsById?.[saved.activeTopicId] && !data?.topicsById?.[saved.activeTopicId]?.isPendingBatch) {
      return saved.activeTopicId;
    }
    return "TOPIC_01";
  });
  const [activeDerivationId, setActiveDerivationId] = useState("DERIV_01");
  const [activeGraphId, setActiveGraphId] = useState("GRAPH_01");
  const [activeQuestionId, setActiveQuestionId] = useState(null);
  const [activeStage, setActiveStage] = useState(1);
  const [focusedItemId, setFocusedItemId] = useState(null);

  useEffect(() => {
    if (initialModule) {
      setActiveModule(initialModule);
    }
  }, [initialModule]);

  // 4. Modals & Universal Quick-Peek Drawer State
  const [peekItem, setPeekItem] = useState(null);
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [levelUpModalData, setLevelUpModalData] = useState(null);

  // 5. Match activePlan from routing_matrix
  const routingMatrix = useMemo(
    () =>
      data.cheatbook?.chapter_gameplan?.adaptive_progression_engine
        ?.routing_matrix || [],
    [data.cheatbook]
  );

  const activePlan = useMemo(() => {
    const effDays = normalizeDaysBucket(daysLeft);
    const effTier = normalizeTierString(activeTier);
    const matched = routingMatrix.find(
      (p) =>
        normalizeDaysBucket(p.days_left_bucket) === effDays &&
        normalizeTierString(p.starting_tier) === effTier
    );
    return matched || routingMatrix[0] || null;
  }, [routingMatrix, daysLeft, activeTier]);

  const completedTopicLevelsSet = useMemo(
    () => new Set(completedTopicLevels),
    [completedTopicLevels]
  );
  const completedDerivationsSet = useMemo(
    () => new Set(completedDerivations),
    [completedDerivations]
  );
  const completedGraphsSet = useMemo(
    () => new Set(completedGraphs),
    [completedGraphs]
  );
  const completedQuestionsSet = useMemo(
    () => new Set(completedQuestions),
    [completedQuestions]
  );

  // Persist to localStorage and sync studios
  useEffect(() => {
    try {
      const payload = {
        daysLeft,
        activeTier,
        activeTopicId,
        completedTopicLevels,
        completedDerivations,
        completedGraphs,
        completedQuestions,
        graduatedPlanIds,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
      localStorage.setItem(
        "dv-mastered-electrostatic-potential",
        JSON.stringify(completedDerivations)
      );
      localStorage.setItem(
        "gl-mastered-electrostatic-potential",
        JSON.stringify(completedGraphs)
      );
    } catch {
      // ignore storage quota errors
    }
  }, [
    daysLeft,
    activeTier,
    activeTopicId,
    completedTopicLevels,
    completedDerivations,
    completedGraphs,
    completedQuestions,
    graduatedPlanIds,
  ]);

  // Checklist Toggle Helpers
  const isTopicLevelDone = useCallback(
    (topicId, levelKey = "level_1") => {
      const normKey = normalizeLevelKey(levelKey);
      return (
        completedTopicLevelsSet.has(`${topicId}:${normKey}`) ||
        completedTopicLevelsSet.has(`${topicId}:${levelKey}`)
      );
    },
    [completedTopicLevelsSet]
  );

  const toggleTopicLevelDone = useCallback(
    (topicId, levelKey = "level_1", forceValue) => {
      const normKey = normalizeLevelKey(levelKey);
      const token = `${cleanId(topicId)}:${normKey}`;
      setCompletedTopicLevels((prev) => {
        const exists = prev.includes(token);
        const nextState =
          typeof forceValue === "boolean" ? forceValue : !exists;
        if (nextState && !exists) return [...prev, token];
        if (!nextState && exists) return prev.filter((x) => x !== token);
        return prev;
      });
    },
    []
  );

  const toggleDerivationDone = useCallback((derivId, forceValue) => {
    const id = cleanId(derivId);
    if (!id) return;
    setCompletedDerivations((prev) => {
      const exists = prev.includes(id);
      const nextState = typeof forceValue === "boolean" ? forceValue : !exists;
      const nextList = nextState
        ? (exists ? prev : [...prev, id])
        : prev.filter((x) => x !== id);
      try {
        localStorage.setItem(
          "dv-mastered-electrostatic-potential",
          JSON.stringify(nextList)
        );
      } catch {
        // ignore
      }
      return nextList;
    });
  }, []);

  const toggleGraphDone = useCallback((graphId, forceValue) => {
    const id = cleanId(graphId);
    if (!id) return;
    setCompletedGraphs((prev) => {
      const exists = prev.includes(id);
      const nextState = typeof forceValue === "boolean" ? forceValue : !exists;
      const nextList = nextState
        ? (exists ? prev : [...prev, id])
        : prev.filter((x) => x !== id);
      try {
        localStorage.setItem(
          "gl-mastered-electrostatic-potential",
          JSON.stringify(nextList)
        );
      } catch {
        // ignore
      }
      return nextList;
    });
  }, []);

  const toggleQuestionDone = useCallback((questionId, forceValue) => {
    const id = cleanId(questionId);
    if (!id) return;
    setCompletedQuestions((prev) => {
      const exists = prev.includes(id);
      const nextState = typeof forceValue === "boolean" ? forceValue : !exists;
      return nextState
        ? (exists ? prev : [...prev, id])
        : prev.filter((x) => x !== id);
    });
  }, []);

  // Per-Topic 4-Stage Completion Calculator
  const getTopicStageStatus = useCallback(
    (topicId) => {
      const topic = data.topicsById?.[cleanId(topicId)];
      if (!topic) {
        return {
          isStage1Done: false,
          isStage2Done: false,
          isStage3Done: false,
          isStage4Done: false,
          completedStagesCount: 0,
        };
      }

      if (topic.isPendingBatch) {
        return {
          isStage1Done: false,
          isStage2Done: false,
          isStage3Done: false,
          isStage4Done: false,
          completedStagesCount: 0,
          isPendingBatch: true,
        };
      }

      const targetLevelKey = tierToLevelKey(activeTier);
      const isStage1Done =
        isTopicLevelDone(topic.topic_id, targetLevelKey) ||
        isTopicLevelDone(topic.topic_id, "level_1");

      const stage2Ids = (topic.system_links?.linked_deriv_ids || []).filter(
        (did) => data.derivationsById?.[did] && !data.derivationsById?.[did]?.isPendingBatch
      );
      const stage2DoneCount = stage2Ids.filter((did) =>
        completedDerivationsSet.has(cleanId(did))
      ).length;
      const isStage2Done =
        stage2Ids.length === 0 || stage2DoneCount === stage2Ids.length;

      const stage3Ids = (topic.system_links?.linked_graph_ids || []).filter(
        (gid) => data.graphsById?.[gid] && !data.graphsById?.[gid]?.isPendingBatch
      );
      const stage3DoneCount = stage3Ids.filter((gid) =>
        completedGraphsSet.has(cleanId(gid))
      ).length;
      const isStage3Done =
        stage3Ids.length === 0 || stage3DoneCount === stage3Ids.length;

      const gates = topic.system_links?.tiered_question_gates || {};
      const activeGateList =
        targetLevelKey === "level_3"
          ? gates.tier_3_strong_topper_qids || []
          : targetLevelKey === "level_2"
          ? gates.tier_2_moderate_booster_qids || []
          : gates.tier_1_weak_pass_qids || [];
      const fallbackGateList = (
        activeGateList.length > 0
          ? activeGateList
          : gates.tier_1_weak_pass_qids || []
      ).filter(
        (qid) => data.questionsById?.[qid] && !data.questionsById?.[qid]?.isPendingBatch
      );

      const stage4DoneCount = fallbackGateList.filter((qid) =>
        completedQuestionsSet.has(cleanId(qid))
      ).length;
      const isStage4Done =
        fallbackGateList.length === 0 || stage4DoneCount === fallbackGateList.length;

      const completedStagesCount = [
        isStage1Done,
        isStage2Done,
        isStage3Done,
        isStage4Done,
      ].filter(Boolean).length;

      return {
        isStage1Done,
        isStage2Done,
        isStage3Done,
        isStage4Done,
        completedStagesCount,
      };
    },
    [
      data.topicsById,
      data.derivationsById,
      data.graphsById,
      data.questionsById,
      activeTier,
      isTopicLevelDone,
      completedDerivationsSet,
      completedGraphsSet,
      completedQuestionsSet,
    ]
  );

  // Computed Active Plan Progress & Module Counters (Non-blocking for pending items)
  const planProgress = useMemo(() => {
    const assignedTopics = activePlan?.assigned_topic_ids_in_order || [];
    const assignedDerivs = activePlan?.assigned_deriv_ids || [];
    const assignedGraphs = activePlan?.assigned_graph_ids || [];
    const assignedQuestions = activePlan?.assigned_question_ids || [];

    const targetLevelKey = tierToLevelKey(
      activePlan?.starting_tier || activeTier
    );

    // Only count available topics/items in denominators so pending batches don't block 100%
    const availTopics = assignedTopics.filter(
      (tid) => data.topicsById?.[tid] && !data.topicsById?.[tid]?.isPendingBatch
    );
    const availDerivs = assignedDerivs.filter(
      (did) => data.derivationsById?.[did] && !data.derivationsById?.[did]?.isPendingBatch
    );
    const availGraphs = assignedGraphs.filter(
      (gid) => data.graphsById?.[gid] && !data.graphsById?.[gid]?.isPendingBatch
    );
    const availQuestions = assignedQuestions.filter(
      (qid) => data.questionsById?.[qid] && !data.questionsById?.[qid]?.isPendingBatch
    );

    const topicsDone = availTopics.filter(
      (tid) =>
        isTopicLevelDone(tid, targetLevelKey) || isTopicLevelDone(tid, "level_1")
    ).length;
    const derivsDone = availDerivs.filter((did) =>
      completedDerivationsSet.has(cleanId(did))
    ).length;
    const graphsDone = availGraphs.filter((gid) =>
      completedGraphsSet.has(cleanId(gid))
    ).length;
    const questionsDone = availQuestions.filter((qid) =>
      completedQuestionsSet.has(cleanId(qid))
    ).length;

    const totalAssignedItems =
      availTopics.length +
      availDerivs.length +
      availGraphs.length +
      availQuestions.length;

    const completedAssignedItems =
      topicsDone + derivsDone + graphsDone + questionsDone;

    const tierProgressPercent =
      totalAssignedItems > 0
        ? Math.min(
            100,
            Math.round((completedAssignedItems / totalAssignedItems) * 100)
          )
        : 0;

    return {
      tierProgressPercent,
      totalAssignedItems,
      completedAssignedItems,
      topicsDone,
      topicsTotal: availTopics.length,
      topicsAllAssignedCount: assignedTopics.length,
      derivsDone,
      derivsTotal: availDerivs.length,
      derivsAllAssignedCount: assignedDerivs.length,
      graphsDone,
      graphsTotal: availGraphs.length,
      graphsAllAssignedCount: assignedGraphs.length,
      questionsDone,
      questionsTotal: availQuestions.length,
      questionsAllAssignedCount: assignedQuestions.length,
    };
  }, [
    activePlan,
    activeTier,
    data.topicsById,
    data.derivationsById,
    data.graphsById,
    data.questionsById,
    isTopicLevelDone,
    completedDerivationsSet,
    completedGraphsSet,
    completedQuestionsSet,
  ]);

  const moduleCounters = useMemo(
    () => ({
      cheatbook: {
        done: planProgress.topicsDone,
        total: planProgress.topicsTotal,
      },
      derivations: {
        done: planProgress.derivsDone,
        total: planProgress.derivsTotal,
      },
      graphs: {
        done: planProgress.graphsDone,
        total: planProgress.graphsTotal,
      },
      questions: {
        done: planProgress.questionsDone,
        total: planProgress.questionsTotal,
      },
    }),
    [planProgress]
  );

  // Auto Level-Up Trigger when tierProgressPercent === 100
  useEffect(() => {
    if (
      activePlan &&
      planProgress.tierProgressPercent === 100 &&
      !graduatedPlanIds.includes(activePlan.plan_id)
    ) {
      const currentTier = normalizeTierString(
        activeTier || activePlan.starting_tier
      );
      const nextTier =
        currentTier === "Tier 1: Weak"
          ? "Tier 2: Moderate"
          : currentTier === "Tier 2: Moderate"
          ? "Tier 3: Strong"
          : null;

      setLevelUpModalData({
        planId: activePlan.plan_id,
        fromTier: currentTier,
        toTier: nextTier,
        graduationMessage:
          activePlan.graduation_message ||
          activePlan.level_up_graduation_gate?.graduation_message ||
          "Congratulations! You have completed 100% of your assigned Tier checklist.",
      });
    }
  }, [activePlan, activeTier, planProgress.tierProgressPercent, graduatedPlanIds]);

  const configureDiagnosticPlan = useCallback(
    (selectedDays, selectedTier) => {
      const normDays = normalizeDaysBucket(selectedDays);
      const normTier = normalizeTierString(selectedTier);
      setDaysLeft(normDays);
      setActiveTier(normTier);
      const matched = routingMatrix.find(
        (p) =>
          normalizeDaysBucket(p.days_left_bucket) === normDays &&
          normalizeTierString(p.starting_tier) === normTier
      );
      if (matched?.assigned_topic_ids_in_order?.length) {
        const firstAvail =
          matched.assigned_topic_ids_in_order.find(
            (tid) =>
              data.topicsById?.[tid] && !data.topicsById?.[tid]?.isPendingBatch
          ) || matched.assigned_topic_ids_in_order[0];
        setActiveTopicId(firstAvail);
        setActiveStage(1);
      }
      if (matched?.assigned_deriv_ids?.[0]) {
        setActiveDerivationId(matched.assigned_deriv_ids[0]);
      }
      if (matched?.assigned_graph_ids?.[0]) {
        setActiveGraphId(matched.assigned_graph_ids[0]);
      }
      setIsDiagnosticOpen(false);
    },
    [routingMatrix, data.topicsById]
  );

  const confirmLevelUp = useCallback(() => {
    if (activePlan) {
      setGraduatedPlanIds((prev) =>
        prev.includes(activePlan.plan_id) ? prev : [...prev, activePlan.plan_id]
      );
    }
    if (levelUpModalData?.toTier) {
      setActiveTier(levelUpModalData.toTier);
    }
    setLevelUpModalData(null);
  }, [activePlan, levelUpModalData]);

  const dismissLevelUp = useCallback(() => {
    if (activePlan) {
      setGraduatedPlanIds((prev) =>
        prev.includes(activePlan.plan_id) ? prev : [...prev, activePlan.plan_id]
      );
    }
    setLevelUpModalData(null);
  }, [activePlan]);

  const resetProgress = useCallback(() => {
    setCompletedTopicLevels([]);
    setCompletedDerivations([]);
    setCompletedGraphs([]);
    setCompletedQuestions([]);
    setGraduatedPlanIds([]);
    setLevelUpModalData(null);
  }, []);

  // Universal Quick-Peek Drawer & Full Studio Navigation
  // Supports both openPeek("DERIV_01") and openPeek("derivation", "DERIV_01")
  const openPeek = useCallback((typeOrId, optionalId) => {
    if (optionalId !== undefined) {
      const cleaned = cleanId(optionalId);
      if (!cleaned) return;
      const resolvedType = typeOrId || detectEntityTypeFromId(cleaned);
      setPeekItem({ type: resolvedType, id: cleaned });
    } else {
      const cleaned = cleanId(typeOrId);
      if (!cleaned) return;
      const resolvedType = detectEntityTypeFromId(cleaned);
      setPeekItem({ type: resolvedType, id: cleaned });
    }
  }, []);

  const closePeek = useCallback(() => {
    setPeekItem(null);
  }, []);

  // Supports both navigateToFullStudio({ type, id }) and navigateToFullStudio(type, id)
  const navigateToFullStudio = useCallback(
    (itemOrType, optionalId) => {
      let type;
      let id;
      if (itemOrType && typeof itemOrType === "object") {
        type = itemOrType.type;
        id = itemOrType.id;
      } else {
        type = itemOrType;
        id = optionalId;
      }
      const cleaned = cleanId(id);
      if (!cleaned) return;
      const resolvedType = type || detectEntityTypeFromId(cleaned);

      setPeekItem(null);
      setIsCommandPaletteOpen(false);

      if (resolvedType === "topic") {
        setActiveTopicId(cleaned);
        setActiveStage(1);
        setActiveModule("cheatbook");
      } else if (resolvedType === "formula") {
        const formula = data.formulasById?.[cleaned];
        if (formula?.topic_id) {
          setActiveTopicId(formula.topic_id);
          setActiveStage(1);
        }
        setFocusedItemId(cleaned);
        setActiveModule("cheatbook");
      } else if (resolvedType === "derivation") {
        window.location.href = `/subjects/physics/chapters/electrostatic-potential/derivations#${cleaned}`;
      } else if (resolvedType === "graph") {
        window.location.href = `/subjects/physics/chapters/electrostatic-potential/graphs#${cleaned}`;
      } else if (resolvedType === "question") {
        setActiveQuestionId(cleaned);
        setFocusedItemId(cleaned);
        setActiveModule("questions");
      } else if (resolvedType === "archetype") {
        const firstMatchingQ = (data.questions || []).find(
          (q) => q.system_links?.arch_qid === cleaned
        );
        if (firstMatchingQ) {
          setActiveQuestionId(firstMatchingQ.question_id);
        }
        setFocusedItemId(cleaned);
        setActiveModule("questions");
      }
    },
    [data.formulasById, data.questions]
  );

  const value = useMemo(
    () => ({
      data,
      ...data,
      routingMatrix,

      // Diagnostic state
      daysLeft: daysLeft || "1-2 Days",
      activeTier: activeTier || "Tier 1: Weak",
      activePlan,
      setDaysLeft,
      setActiveTier,
      configureDiagnosticPlan,
      applyDiagnosticPlan: configureDiagnosticPlan,

      // Checklists & toggles
      completedTopicLevels,
      completedDerivations,
      completedGraphs,
      completedQuestions,
      completedTopicLevelsSet,
      completedDerivationsSet,
      completedGraphsSet,
      completedQuestionsSet,
      isTopicLevelDone,
      toggleTopicLevelDone,
      toggleTopicLevel: toggleTopicLevelDone,
      toggleDerivationDone,
      toggleDerivation: toggleDerivationDone,
      toggleGraphDone,
      toggleGraph: toggleGraphDone,
      toggleQuestionDone,
      toggleQuestion: toggleQuestionDone,

      // Progress & Graduation
      planProgress,
      moduleCounters,
      tierProgressPercent: planProgress.tierProgressPercent,
      getTopicStageStatus,
      levelUpModalData,
      confirmLevelUp,
      dismissLevelUp,
      resetProgress,
      resetAllProgress: resetProgress,

      // Active navigation & workspace state
      activeModule,
      setActiveModule,
      activeTopicId,
      setActiveTopicId,
      activeDerivationId,
      setActiveDerivationId,
      activeGraphId,
      setActiveGraphId,
      activeQuestionId,
      setActiveQuestionId,
      activeStage,
      setActiveStage,
      focusedItemId,
      setFocusedItemId,

      // Quick-Peek Drawer & Modals
      peekItem,
      openPeek,
      openPeekById: openPeek,
      closePeek,
      navigateToFullStudio,
      isDiagnosticOpen,
      setIsDiagnosticOpen,
      isCommandPaletteOpen,
      setIsCommandPaletteOpen,
    }),
    [
      data,
      routingMatrix,
      daysLeft,
      activeTier,
      activePlan,
      configureDiagnosticPlan,
      completedTopicLevels,
      completedDerivations,
      completedGraphs,
      completedQuestions,
      completedTopicLevelsSet,
      completedDerivationsSet,
      completedGraphsSet,
      completedQuestionsSet,
      isTopicLevelDone,
      toggleTopicLevelDone,
      toggleDerivationDone,
      toggleGraphDone,
      toggleQuestionDone,
      planProgress,
      moduleCounters,
      getTopicStageStatus,
      levelUpModalData,
      confirmLevelUp,
      dismissLevelUp,
      resetProgress,
      activeModule,
      activeTopicId,
      activeDerivationId,
      activeGraphId,
      activeQuestionId,
      activeStage,
      focusedItemId,
      peekItem,
      openPeek,
      closePeek,
      navigateToFullStudio,
      isDiagnosticOpen,
      isCommandPaletteOpen,
    ]
  );

  return (
    <LuminaSystemContext.Provider value={value}>
      {children}
    </LuminaSystemContext.Provider>
  );
}

export function useLuminaSystem() {
  const ctx = useContext(LuminaSystemContext);
  if (!ctx) {
    throw new Error(
      "useLuminaSystem must be used inside <LuminaSystemProvider>"
    );
  }
  return ctx;
}

export default LuminaSystemContext;
