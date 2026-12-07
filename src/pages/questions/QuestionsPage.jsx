import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Filter,
  Flame,
  LayoutList,
  RotateCcw,
  Search,
  Shield,
  Sparkles,
  Target,
  Trophy,
  X,
} from 'lucide-react';
import { loadPhysicsQuestions } from '../../utils/contentLoader';
import { normalizeQuestionsData } from './normalizeQuestions';
import QuestionCard from './QuestionCard';

const TIER_TABS = [
  {
    key: '1',
    matchValue: 'Tier 1: Weak',
    icon: '🛡️',
    shortLabel: 'Tier 1: Weak',
    fullLabel: '🛡️ Tier 1: Weak (Pass 35+)',
    badgeText: 'Pass 35+',
    activeClasses:
      'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-600/20',
    inactiveClasses:
      'bg-white text-slate-700 border-slate-200 hover:bg-emerald-50/60 hover:text-emerald-800 hover:border-emerald-200',
    countPillActive: 'bg-emerald-700/80 text-emerald-50',
    countPillInactive: 'bg-emerald-50 text-emerald-700',
    progressBarColor: 'bg-emerald-500',
  },
  {
    key: '2',
    matchValue: 'Tier 2: Moderate',
    icon: '🚀',
    shortLabel: 'Tier 2: Moderate',
    fullLabel: '🚀 Tier 2: Moderate (Score 55+)',
    badgeText: 'Score 55+',
    activeClasses:
      'bg-blue-600 text-white border-blue-600 shadow-sm shadow-blue-600/20',
    inactiveClasses:
      'bg-white text-slate-700 border-slate-200 hover:bg-blue-50/60 hover:text-blue-800 hover:border-blue-200',
    countPillActive: 'bg-blue-700/80 text-blue-50',
    countPillInactive: 'bg-blue-50 text-blue-700',
    progressBarColor: 'bg-blue-500',
  },
  {
    key: '3',
    matchValue: 'Tier 3: Strong',
    icon: '👑',
    shortLabel: 'Tier 3: Strong',
    fullLabel: '👑 Tier 3: Strong (Topper 70/70)',
    badgeText: 'Topper 70/70',
    activeClasses:
      'bg-purple-600 text-white border-purple-600 shadow-sm shadow-purple-600/20',
    inactiveClasses:
      'bg-white text-slate-700 border-slate-200 hover:bg-purple-50/60 hover:text-purple-800 hover:border-purple-200',
    countPillActive: 'bg-purple-700/80 text-purple-50',
    countPillInactive: 'bg-purple-50 text-purple-700',
    progressBarColor: 'bg-purple-500',
  },
  {
    key: 'all',
    matchValue: null,
    icon: '📚',
    shortLabel: 'All',
    fullLabel: '📚 All',
    badgeText: 'Complete Bank',
    activeClasses:
      'bg-slate-900 text-white border-slate-900 shadow-sm shadow-slate-900/20',
    inactiveClasses:
      'bg-white text-slate-700 border-slate-200 hover:bg-slate-100 hover:text-slate-900',
    countPillActive: 'bg-slate-700 text-slate-100',
    countPillInactive: 'bg-slate-100 text-slate-700',
    progressBarColor: 'bg-indigo-600',
  },
];

const EXAM_FORMATS = [
  { key: 'ALL', label: 'All Formats' },
  { key: '1M_MCQ', label: '1M_MCQ' },
  { key: '1M_AR', label: '1M_AR' },
  { key: '2M_SA1', label: '2M_SA1' },
  { key: '3M_SA2', label: '3M_SA2' },
  { key: '4M_CASE', label: '4M_CASE' },
  { key: '5M_LA', label: '5M_LA' },
];

const TOPIC_TITLES = {
  TOPIC_01: 'Electrostatic Potential & Work Done',
  TOPIC_02: 'Potential Due to Point Charge & System of Charges',
  TOPIC_03: 'Electric Dipole Potential & Torque',
  TOPIC_04: 'Equipotential Surfaces & E = -dV/dr',
  TOPIC_05: 'Electrostatic Potential Energy of Charge Systems',
  TOPIC_06: 'Potential Energy in External Electric Field',
  TOPIC_07: 'Electrostatics of Conductors & Shielding',
  TOPIC_08: 'Capacitors & Parallel Plate Capacitance',
  TOPIC_09: 'Dielectrics, Polarization & Dielectric Slab',
  TOPIC_10: 'Combination of Capacitors (Series & Parallel)',
  TOPIC_11: 'Complex Capacitor Networks & Wheatstone Bridge',
  TOPIC_12: 'Energy Stored, Common Potential & Charge Sharing',
};

function getStorageKey(chapterCode) {
  if (!chapterCode || chapterCode === 'CH_02') {
    return 'lumina_ch02_mastered_questions';
  }
  return `lumina_${chapterCode.toLowerCase()}_mastered_questions`;
}

export default function QuestionsPage() {
  const params = useParams();
  const subjectId = params.subjectId || 'physics';
  const chapterId = params.chapterId || 'electrostatic-potential';

  const [searchParams, setSearchParams] = useSearchParams();

  // Read filters from URL search params
  const tierParam = searchParams.get('tier') || '1';
  const activeTierKey = ['1', '2', '3', 'all'].includes(tierParam.toLowerCase())
    ? tierParam.toLowerCase()
    : '1';
  const activeTopic = searchParams.get('topic') || 'ALL';
  const activeArch = searchParams.get('arch') || '';
  const activeFormat = searchParams.get('format') || 'ALL';
  const isParetoOnly = searchParams.get('pareto') === 'true';
  const targetQuestionId = searchParams.get('q') || '';
  const viewModeParam = searchParams.get('mode') || 'list';

  const [isFocusMode, setIsFocusMode] = useState(viewModeParam === 'focus');
  const [searchQuery, setSearchQuery] = useState('');
  const [rawQuestions, setRawQuestions] = useState(null);
  const [loading, setLoading] = useState(true);
  const [focusIndex, setFocusIndex] = useState(0);
  const [stepRevealSignal, setStepRevealSignal] = useState(0);

  // Celebratory Level-Up Modal state
  const [levelUpModal, setLevelUpModal] = useState(null);
  const celebratedKeysRef = useRef(new Set());

  // Load questions JSON
  useEffect(() => {
    let isMounted = true;
    async function fetchQuestions() {
      setLoading(true);
      const data = await loadPhysicsQuestions(chapterId);
      if (isMounted) {
        setRawQuestions(data);
        setLoading(false);
      }
    }
    fetchQuestions();
    return () => {
      isMounted = false;
    };
  }, [chapterId]);

  // Normalize questions array using exact normalizer contract
  const allQuestions = useMemo(
    () => normalizeQuestionsData(rawQuestions),
    [rawQuestions]
  );

  // Detect chapter metadata
  const chapterCode = allQuestions[0]?.chapter_id || 'CH_02';
  const chapterTitle =
    allQuestions[0]?.chapter || 'Electrostatic Potential & Capacitance';
  const storageKey = getStorageKey(chapterCode);

  // Mastered Question IDs persisted in localStorage
  const [masteredIds, setMasteredIds] = useState(() => {
    try {
      const saved = localStorage.getItem('lumina_ch02_mastered_questions');
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // Sync storage key when chapter loads
  useEffect(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          setMasteredIds(parsed);
        }
      }
    } catch {
      // ignore storage errors
    }
  }, [storageKey]);

  const masteredSet = useMemo(() => new Set(masteredIds), [masteredIds]);

  const updateUrlParams = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams);
      Object.entries(updates).forEach(([k, v]) => {
        if (
          v === null ||
          v === undefined ||
          v === '' ||
          v === 'ALL' ||
          (k === 'pareto' && !v)
        ) {
          next.delete(k);
        } else {
          next.set(k, String(v));
        }
      });
      setSearchParams(next, { replace: true });
    },
    [searchParams, setSearchParams]
  );

  // Compute tier counts across all questions (or within active topic if topic filter is active)
  const tierCounts = useMemo(() => {
    const counts = { '1': 0, '2': 0, '3': 0, all: allQuestions.length };
    allQuestions.forEach((q) => {
      if (q.student_tier?.includes('Tier 1')) counts['1'] += 1;
      else if (q.student_tier?.includes('Tier 2')) counts['2'] += 1;
      else if (q.student_tier?.includes('Tier 3')) counts['3'] += 1;
    });
    return counts;
  }, [allQuestions]);

  // Compute Topic list (TOPIC_01 to TOPIC_12) & counts matching active tier
  const topicStats = useMemo(() => {
    const activeTabObj =
      TIER_TABS.find((t) => t.key === activeTierKey) || TIER_TABS[0];

    const pool = activeTabObj.matchValue
      ? allQuestions.filter((q) => q.student_tier === activeTabObj.matchValue)
      : allQuestions;

    const countsMap = {};
    for (let i = 1; i <= 12; i++) {
      const id = `TOPIC_${String(i).padStart(2, '0')}`;
      countsMap[id] = 0;
    }

    pool.forEach((q) => {
      const tid = q.system_links?.topic_id;
      if (tid) {
        countsMap[tid] = (countsMap[tid] || 0) + 1;
      }
    });

    const topics = Object.keys(countsMap)
      .sort()
      .map((id) => ({
        id,
        count: countsMap[id],
        title: TOPIC_TITLES[id] || id,
      }));

    return {
      totalInTier: pool.length,
      topics,
    };
  }, [allQuestions, activeTierKey]);

  // Active Tier Playlist (for the Live Mastery Progress Bar in Zone 1)
  const activeTierQuestions = useMemo(() => {
    const activeTabObj =
      TIER_TABS.find((t) => t.key === activeTierKey) || TIER_TABS[0];
    return activeTabObj.matchValue
      ? allQuestions.filter((q) => q.student_tier === activeTabObj.matchValue)
      : allQuestions;
  }, [allQuestions, activeTierKey]);

  const activeTierMasteredCount = useMemo(
    () =>
      activeTierQuestions.filter((q) => masteredSet.has(q.question_id)).length,
    [activeTierQuestions, masteredSet]
  );

  const activeTierProgressPct =
    activeTierQuestions.length > 0
      ? Math.round(
          (activeTierMasteredCount / activeTierQuestions.length) * 100
        )
      : 0;

  // Filtered Questions for Zone 3 / Zone 4
  const filteredQuestions = useMemo(() => {
    const activeTabObj =
      TIER_TABS.find((t) => t.key === activeTierKey) || TIER_TABS[0];

    return allQuestions.filter((q) => {
      // If deep-linked to a specific question ID (?q=Q_59), allow it or filter by it
      if (targetQuestionId && q.question_id === targetQuestionId) {
        return true;
      }
      if (targetQuestionId && q.question_id !== targetQuestionId) {
        return false;
      }

      // 1. Tier filter
      if (
        activeTabObj.matchValue &&
        q.student_tier !== activeTabObj.matchValue
      ) {
        return false;
      }

      // 2. Topic filter
      if (
        activeTopic !== 'ALL' &&
        q.system_links?.topic_id !== activeTopic
      ) {
        return false;
      }

      // 3. Archetype filter
      if (activeArch && q.system_links?.arch_qid !== activeArch) {
        return false;
      }

      // 4. Exam Format filter
      if (activeFormat !== 'ALL' && q.exam_format !== activeFormat) {
        return false;
      }

      // 5. Must-Do Pareto filter
      if (isParetoOnly && q.priority !== 'MUST_DO_PARETO') {
        return false;
      }

      // 6. Search input filter
      if (searchQuery.trim()) {
        const needle = searchQuery.toLowerCase().trim();
        const hay = [
          q.question_id,
          q.title,
          q.question_statement?.text,
          q.source_citation,
          q.system_links?.topic_id,
          q.system_links?.arch_qid,
          ...(q.trigger_keywords || []),
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(needle)) return false;
      }

      return true;
    });
  }, [
    allQuestions,
    activeTierKey,
    activeTopic,
    activeArch,
    activeFormat,
    isParetoOnly,
    targetQuestionId,
    searchQuery,
  ]);

  // Keep focusIndex in bounds when filters change
  useEffect(() => {
    setFocusIndex(0);
  }, [
    activeTierKey,
    activeTopic,
    activeArch,
    activeFormat,
    isParetoOnly,
    targetQuestionId,
    searchQuery,
  ]);

  // Toggle question mastery and check if Level-Up Modal should fire
  const handleToggleMastered = useCallback(
    (questionId) => {
      setMasteredIds((prev) => {
        const exists = prev.includes(questionId);
        const next = exists
          ? prev.filter((id) => id !== questionId)
          : [...prev, questionId];

        try {
          localStorage.setItem(storageKey, JSON.stringify(next));
          if (storageKey !== 'lumina_ch02_mastered_questions') {
            localStorage.setItem(
              'lumina_ch02_mastered_questions',
              JSON.stringify(next)
            );
          }
        } catch {
          // ignore storage quota errors
        }

        // Only check level-up celebration when marking a question as newly mastered
        if (!exists) {
          const nextSet = new Set(next);

          // Check 1: Did the user complete 100% of the active Tier?
          if (
            activeTierQuestions.length > 0 &&
            activeTierQuestions.every((q) => nextSet.has(q.question_id))
          ) {
            const celebrationKey = `tier_${activeTierKey}`;
            if (!celebratedKeysRef.current.has(celebrationKey)) {
              celebratedKeysRef.current.add(celebrationKey);
              if (activeTierKey === '1') {
                setLevelUpModal({
                  type: 'tier_1',
                  title: '🎉 TIER 1 CLEARED!',
                  message:
                    'You have locked in your 35+/70 Pass Guarantee. Ready to unlock Tier 2: Moderate Mode (55+/70)?',
                  ctaText: '🚀 Unlock Tier 2: Moderate Mode (55+/70)',
                  nextTier: '2',
                });
              } else if (activeTierKey === '2') {
                setLevelUpModal({
                  type: 'tier_2',
                  title: '🎉 TIER 2 CLEARED!',
                  message:
                    'You have locked in your 55+/70 Score Booster! Ready to unlock Tier 3: Strong Mode (70/70 Topper Immunity)?',
                  ctaText: '👑 Unlock Tier 3: Strong Mode (70/70)',
                  nextTier: '3',
                });
              } else if (activeTierKey === '3') {
                setLevelUpModal({
                  type: 'tier_3',
                  title: '👑 TIER 3 CLEARED — 70/70 TOPPER IMMUNITY!',
                  message:
                    'Incredible! You have conquered the hardest CBSE conceptual traps and multi-concept problems in this chapter.',
                  ctaText: '📚 View Complete 75-Question Bank',
                  nextTier: 'all',
                });
              }
            }
          } else if (
            // Check 2: Did the user complete 100% of a filtered Topic's tier playlist?
            activeTopic !== 'ALL' &&
            filteredQuestions.length > 0 &&
            filteredQuestions.every((q) => nextSet.has(q.question_id))
          ) {
            const celebrationKey = `topic_${activeTopic}_tier_${activeTierKey}`;
            if (!celebratedKeysRef.current.has(celebrationKey)) {
              celebratedKeysRef.current.add(celebrationKey);
              const nextTier =
                activeTierKey === '1'
                  ? '2'
                  : activeTierKey === '2'
                  ? '3'
                  : 'all';
              setLevelUpModal({
                type: 'topic_cleared',
                title: `🎯 ${activeTopic} (Tier ${activeTierKey.toUpperCase()}) CLEARED!`,
                message:
                  activeTierKey === '1'
                    ? `You have mastered all Tier 1 Pass Guarantee questions for ${activeTopic}. Ready to level up to Tier 2: Moderate Mode for this topic?`
                    : `You have completed 100% of the ${activeTopic} playlist in this tier! Ready for the next challenge?`,
                ctaText:
                  nextTier !== 'all'
                    ? `🚀 Switch to Tier ${nextTier} for ${activeTopic}`
                    : '📚 Show All Topics',
                nextTier,
                resetTopic: nextTier === 'all',
              });
            }
          }
        }

        return next;
      });
    },
    [
      storageKey,
      activeTierQuestions,
      activeTierKey,
      activeTopic,
      filteredQuestions,
    ]
  );

  // Spacebar listener for Focus Mode progressive step reveal
  useEffect(() => {
    if (!isFocusMode) return;
    const handleKeyDown = (e) => {
      // Do not intercept Space if typing in an input or button
      const tag = document.activeElement?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      if (e.code === 'Space') {
        e.preventDefault();
        setStepRevealSignal((s) => s + 1);
      } else if (e.code === 'ArrowRight') {
        setFocusIndex((idx) =>
          Math.min(filteredQuestions.length - 1, idx + 1)
        );
      } else if (e.code === 'ArrowLeft') {
        setFocusIndex((idx) => Math.max(0, idx - 1));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFocusMode, filteredQuestions.length]);

  const activeTierTab =
    TIER_TABS.find((t) => t.key === activeTierKey) || TIER_TABS[0];

  const handleSelectTier = (tierKey) => {
    updateUrlParams({ tier: tierKey, q: null });
  };

  const handleSelectTopic = (topicId) => {
    updateUrlParams({
      topic: topicId === activeTopic ? 'ALL' : topicId,
      q: null,
    });
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    updateUrlParams({
      topic: null,
      arch: null,
      format: null,
      pareto: null,
      q: null,
    });
  };

  const toggleViewMode = (focus) => {
    setIsFocusMode(focus);
    updateUrlParams({ mode: focus ? 'focus' : null });
  };

  const activeFocusQuestion = filteredQuestions[focusIndex] || null;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center p-6">
        <div className="w-12 h-12 rounded-2xl border-2 border-indigo-600 border-t-transparent animate-spin mb-4" />
        <p className="text-slate-800 font-semibold text-base">
          Loading Chapter Master Question Bank...
        </p>
        <p className="text-slate-500 text-xs mt-1">
          Preparing 75 CBSE On-Screen Marking (OSM) questions & SVG blueprints
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 pb-24 selection:bg-indigo-600 selection:text-white">
      {/* =====================================================================
          ZONE 1: Sticky Adaptive Tier Header & Level-Up Progress Bar
      ===================================================================== */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-slate-200 transition-all">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pr-16 md:pr-24 py-3">
          <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-3.5">
            {/* LEFT: Back to Cheatbook + Chapter Title */}
            <div className="flex items-center gap-3 min-w-0">
              <Link
                to={`/subjects/${subjectId}/chapters/${chapterId}`}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 font-semibold text-xs transition-colors shrink-0 border border-slate-200/80"
                title="Back to Chapter Hub & Cheatbook"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back to Cheatbook</span>
              </Link>

              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200/80">
                    {chapterCode}
                  </span>
                  <span className="text-xs font-medium text-slate-500 hidden sm:inline">
                    Master Question Bank & Adaptive Practice Engine
                  </span>
                </div>
                <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate mt-0.5">
                  {chapterCode}: {chapterTitle}
                </h1>
              </div>
            </div>

            {/* CENTER: The 3-Tier Progression Switcher (4 Segmented Tabs) */}
            <div
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5"
              role="tablist"
              aria-label="Student Mastery Tier Switcher"
            >
              {TIER_TABS.map((tab) => {
                const isActive = activeTierKey === tab.key;
                const count = tierCounts[tab.key] || 0;
                return (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => handleSelectTier(tab.key)}
                    className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all duration-150 shrink-0 cursor-pointer ${
                      isActive ? tab.activeClasses : tab.inactiveClasses
                    }`}
                  >
                    <span>
                      {tab.key === 'all'
                        ? `📚 All ${count}`
                        : tab.fullLabel}
                    </span>
                    {tab.key !== 'all' && (
                      <span
                        className={`text-[11px] font-bold px-1.5 py-0.2 rounded-md ${
                          isActive
                            ? tab.countPillActive
                            : tab.countPillInactive
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* RIGHT: Live Mastery Progress Bar */}
            <div className="flex items-center gap-3 bg-slate-50 border border-slate-200/90 rounded-xl px-3.5 py-2 shrink-0">
              <div className="flex-1 min-w-[165px]">
                <div className="flex items-center justify-between gap-2 text-xs mb-1">
                  <span className="font-semibold text-slate-700">
                    {activeTierKey === 'all'
                      ? 'Overall Mastery:'
                      : `Tier ${activeTierKey} Mastery:`}
                  </span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {activeTierMasteredCount} / {activeTierQuestions.length}{' '}
                    <span className="text-slate-500 font-semibold">
                      ({activeTierProgressPct}%)
                    </span>
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-500 rounded-full ${activeTierTab.progressBarColor}`}
                    style={{ width: `${activeTierProgressPct}%` }}
                  />
                </div>
              </div>
              {activeTierProgressPct === 100 && (
                <span
                  className="inline-flex items-center justify-center w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 border border-emerald-200"
                  title="Tier 100% Mastered!"
                >
                  <Trophy className="w-4 h-4" />
                </span>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* =====================================================================
          ZONE 2: Smart Filter & Relational Deep-Link Bar
      ===================================================================== */}
      <section className="bg-white border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 space-y-3">
          {/* Active Topic Mission Banner (when filtered by a topic) */}
          {activeTopic !== 'ALL' && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 bg-indigo-50/90 border border-indigo-200 rounded-xl px-4 py-2.5">
              <div className="flex items-center gap-2.5 text-xs sm:text-sm text-indigo-950 font-medium">
                <span className="text-base">🎯</span>
                <div>
                  <span className="font-bold">
                    Active Topic Mission: {activeTopic} (
                    {activeTierKey === 'all'
                      ? 'All Tiers'
                      : `Tier ${activeTierKey} Playlist`}
                    )
                  </span>
                  {TOPIC_TITLES[activeTopic] && (
                    <span className="text-indigo-700 font-normal">
                      {' '}
                      • {TOPIC_TITLES[activeTopic]}
                    </span>
                  )}
                  <span className="text-indigo-800">
                    {' '}
                    — Complete these questions to graduate this topic!
                  </span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => updateUrlParams({ topic: null, q: null })}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-white hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold transition-colors shrink-0 self-start sm:self-auto cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Show All Questions</span>
              </button>
            </div>
          )}

          {/* Active Deep-Link Banner for ?arch= or ?q= */}
          {(activeArch || targetQuestionId) && (
            <div className="flex flex-wrap items-center justify-between gap-2 bg-amber-50/90 border border-amber-200 rounded-xl px-4 py-2 text-xs text-amber-900">
              <div className="flex items-center gap-2 font-semibold">
                <Target className="w-4 h-4 text-amber-700" />
                <span>
                  Deep-Link Filter Active:
                  {activeArch ? ` Archetype ${activeArch}` : ''}
                  {targetQuestionId ? ` Question ${targetQuestionId}` : ''}
                </span>
              </div>
              <button
                type="button"
                onClick={() => updateUrlParams({ arch: null, q: null })}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-white text-amber-800 border border-amber-300 font-semibold hover:bg-amber-100 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
                Clear Deep-Link
              </button>
            </div>
          )}

          {/* Row 1: Topic Filter Pills (All Topics, TOPIC_01 to TOPIC_12) */}
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 mr-1 shrink-0 flex items-center gap-1">
              <Filter className="w-3 h-3" />
              Topics:
            </span>

            <button
              type="button"
              onClick={() => updateUrlParams({ topic: null, q: null })}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all shrink-0 cursor-pointer ${
                activeTopic === 'ALL'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
              }`}
            >
              <span>All Topics</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded ${
                  activeTopic === 'ALL'
                    ? 'bg-slate-700 text-slate-100'
                    : 'bg-slate-200/80 text-slate-700'
                }`}
              >
                {topicStats.totalInTier}
              </span>
            </button>

            {topicStats.topics.map((t) => {
              const isSelected = activeTopic === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => handleSelectTopic(t.id)}
                  title={`${t.id}: ${t.title} (${t.count} questions)`}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all shrink-0 cursor-pointer ${
                    isSelected
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-2xs'
                      : t.count === 0
                      ? 'bg-slate-50/50 text-slate-400 border-slate-200/60 hover:bg-slate-100'
                      : 'bg-white text-slate-700 border-slate-200 hover:border-indigo-300 hover:text-indigo-700'
                  }`}
                >
                  <span>{t.id}</span>
                  <span
                    className={`text-[10px] font-bold px-1.5 py-0.2 rounded ${
                      isSelected
                        ? 'bg-indigo-800/80 text-indigo-100'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {t.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Row 2: Exam Format Filter + Pareto Toggle + Search + View Mode Toggle */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1 border-t border-slate-100">
            {/* Left group: Format pills + Must-Do Pareto toggle */}
            <div className="flex flex-wrap items-center gap-1.5">
              {EXAM_FORMATS.map((fmt) => {
                const active = activeFormat === fmt.key;
                return (
                  <button
                    key={fmt.key}
                    type="button"
                    onClick={() =>
                      updateUrlParams({
                        format: fmt.key === 'ALL' ? null : fmt.key,
                        q: null,
                      })
                    }
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                      active
                        ? 'bg-slate-800 text-white border-slate-800'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:text-slate-900'
                    }`}
                  >
                    {fmt.label}
                  </button>
                );
              })}

              <div className="h-4 w-px bg-slate-200 mx-1 hidden sm:block" />

              {/* Pareto Toggle */}
              <button
                type="button"
                onClick={() =>
                  updateUrlParams({
                    pareto: isParetoOnly ? null : 'true',
                    q: null,
                  })
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold border transition-all cursor-pointer ${
                  isParetoOnly
                    ? 'bg-amber-500 text-white border-amber-600 shadow-2xs'
                    : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-amber-100'
                }`}
              >
                <span>🔥 Must-Do Pareto Only</span>
              </button>
            </div>

            {/* Right group: Quick Search + View Mode Toggle (List View vs Focus Mode) */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative flex-1 sm:flex-initial sm:w-56">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Q_59, dipole, NCERT..."
                  className="w-full pl-8 pr-7 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-indigo-500 transition-colors"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* View Mode Segmented Toggle */}
              <div className="inline-flex items-center p-0.5 rounded-xl bg-slate-100 border border-slate-200">
                <button
                  type="button"
                  onClick={() => toggleViewMode(false)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    !isFocusMode
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>📋 List View</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleViewMode(true)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                    isFocusMode
                      ? 'bg-indigo-600 text-white shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span>🎯 Focus Mode</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          MAIN CONTENT: ZONE 3 (List View) OR ZONE 4 (Focus Mode Stepper)
      ===================================================================== */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {filteredQuestions.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center shadow-xs my-6">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
              <Filter className="w-6 h-6" />
            </div>
            <h2 className="text-lg font-bold text-slate-900">
              No questions match these exact filters
            </h2>
            <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
              Try switching to another Student Tier tab or clearing your active
              Topic / Format / Pareto filters.
            </p>
            <div className="mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleResetFilters}
                className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold transition-colors cursor-pointer"
              >
                Reset Topic & Format Filters
              </button>
              {activeTierKey !== 'all' && (
                <button
                  type="button"
                  onClick={() => handleSelectTier('all')}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                >
                  Show All 75 Questions
                </button>
              )}
            </div>
          </div>
        ) : !isFocusMode ? (
          /* =================================================================
             ZONE 3: Question Card Feed (List View)
          ================================================================= */
          <div className="space-y-6">
            {/* Subtle Playlist Status Bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 px-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-900">
                  Showing {filteredQuestions.length}{' '}
                  {filteredQuestions.length === 1 ? 'question' : 'questions'}
                </span>
                <span>•</span>
                <span>
                  {
                    filteredQuestions.filter((q) =>
                      masteredSet.has(q.question_id)
                    ).length
                  }{' '}
                  mastered in current view
                </span>
              </div>
              <div className="text-slate-500">
                Tip: Switch to{' '}
                <button
                  type="button"
                  onClick={() => toggleViewMode(true)}
                  className="text-indigo-600 font-semibold hover:underline cursor-pointer"
                >
                  🎯 Focus Mode
                </button>{' '}
                to practice one question at a time with Spacebar step reveal.
              </div>
            </div>

            {filteredQuestions.map((question) => (
              <QuestionCard
                key={question.question_id}
                question={question}
                subjectId={subjectId}
                chapterId={chapterId}
                isMastered={masteredSet.has(question.question_id)}
                onToggleMastered={handleToggleMastered}
                onSelectTopic={(tid) =>
                  updateUrlParams({ topic: tid, q: null })
                }
                isFocusMode={false}
              />
            ))}
          </div>
        ) : (
          /* =================================================================
             ZONE 4: Focus Mode (Single-Question Stepper)
          ================================================================= */
          <div className="max-w-3xl mx-auto space-y-5">
            {/* Focus Mode Top Progress Pill & Stepper Controls */}
            <div className="bg-white border border-slate-200/90 rounded-2xl p-3.5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold">
                  🎯 Question {focusIndex + 1} of {filteredQuestions.length} in{' '}
                  {activeTierKey === 'all'
                    ? 'All Tiers'
                    : `Tier ${activeTierKey}`}
                </span>
                {activeTopic !== 'ALL' && (
                  <span className="text-xs font-semibold text-slate-500">
                    ({activeTopic})
                  </span>
                )}
              </div>

              {/* Quick Question Selector & Reveal Next Step Trigger */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setStepRevealSignal((s) => s + 1)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 text-xs font-semibold transition-colors cursor-pointer"
                  title="Keyboard shortcut: Spacebar"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Reveal Next Step (Space)</span>
                </button>

                <select
                  aria-label="Jump to question"
                  value={focusIndex}
                  onChange={(e) => setFocusIndex(Number(e.target.value))}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none focus:border-indigo-500"
                >
                  {filteredQuestions.map((q, idx) => (
                    <option key={q.question_id} value={idx}>
                      {masteredSet.has(q.question_id) ? '✓ ' : ''}
                      {q.question_id} ({q.total_marks}M)
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Active Single Question Card */}
            {activeFocusQuestion && (
              <QuestionCard
                key={activeFocusQuestion.question_id}
                question={activeFocusQuestion}
                subjectId={subjectId}
                chapterId={chapterId}
                isMastered={masteredSet.has(activeFocusQuestion.question_id)}
                onToggleMastered={handleToggleMastered}
                onSelectTopic={(tid) =>
                  updateUrlParams({ topic: tid, q: null })
                }
                isFocusMode={true}
                stepRevealSignal={stepRevealSignal}
              />
            )}

            {/* Focus Mode Bottom Navigation Bar */}
            {activeFocusQuestion && (
              <div className="bg-white border border-slate-200/90 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={focusIndex === 0}
                  onClick={() => setFocusIndex((i) => Math.max(0, i - 1))}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 disabled:opacity-40 disabled:pointer-events-none text-slate-800 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>← Previous</span>
                </button>

                <button
                  type="button"
                  onClick={() => setStepRevealSignal((s) => s + 1)}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold transition-colors cursor-pointer"
                >
                  <span>Reveal Next Step (Space)</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (!masteredSet.has(activeFocusQuestion.question_id)) {
                      handleToggleMastered(activeFocusQuestion.question_id);
                    }
                    if (focusIndex < filteredQuestions.length - 1) {
                      setFocusIndex((i) => i + 1);
                    }
                  }}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {focusIndex < filteredQuestions.length - 1
                      ? '✓ Mark Mastered & Next →'
                      : '✓ Mark Mastered & Finish'}
                  </span>
                </button>
              </div>
            )}
          </div>
        )}
      </main>

      {/* =====================================================================
          LEVEL-UP CELEBRATORY MODAL
      ===================================================================== */}
      <AnimatePresence>
        {levelUpModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0, y: 12 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 8 }}
              className="bg-white border border-slate-200 rounded-3xl max-w-md w-full p-6 sm:p-8 shadow-2xl text-center relative"
            >
              <button
                type="button"
                onClick={() => setLevelUpModal(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              <div className="w-16 h-16 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto mb-4 shadow-xs">
                <Trophy className="w-8 h-8" />
              </div>

              <h3 className="text-xl font-extrabold text-slate-900">
                {levelUpModal.title}
              </h3>

              <p className="text-sm text-slate-600 mt-2.5 leading-relaxed">
                {levelUpModal.message}
              </p>

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    const nextTier = levelUpModal.nextTier || '2';
                    const resetTopic = levelUpModal.resetTopic;
                    setLevelUpModal(null);
                    updateUrlParams({
                      tier: nextTier,
                      topic: resetTopic ? null : activeTopic,
                      q: null,
                    });
                  }}
                  className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md shadow-indigo-600/20 transition-all cursor-pointer"
                >
                  {levelUpModal.ctaText}
                </button>
                <button
                  type="button"
                  onClick={() => setLevelUpModal(null)}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs transition-colors cursor-pointer"
                >
                  Stay on Current View
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
