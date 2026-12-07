import React, { useState, useEffect, useMemo } from 'react';
import rawChapterBatches from '../../data/Boards/Physics/electricfieldandcharges.json';
import {
  normalizeChapterData,
  NormalizedChapterData,
  ChapterTopic
} from '../../utils/normalizeChapterData';

// Screens & Modals
import LuminaCompanionGateway, { CompanionGoal } from './LuminaCompanionGateway';
import LuminaTopicRoadmapModal from './LuminaTopicRoadmapModal';
import LuminaVaultView, { VaultTab } from './LuminaVaultView';

// Level 1 Views
import L1Step1ConceptDiagram from './L1Step1ConceptDiagram';
import L1Step2BoardAnswers from './L1Step2BoardAnswers';
import L1Step3FormulasDrills from './L1Step3FormulasDrills';

// Level 2 Views
import L2Step1WhatIfSimulator from './L2Step1WhatIfSimulator';
import L2Step2NumericalClues from './L2Step2NumericalClues';
import L2Step3NCERTGiveReason from './L2Step3NCERTGiveReason';
import L2Step4SillyMistakes from './L2Step4SillyMistakes';

// Level 3 Views
import L3Step1MythBusters from './L3Step1MythBusters';
import L3Step2MixedChapter from './L3Step2MixedChapter';

// Icons
import {
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  CheckCircle2,
  Circle,
  BookOpen,
  Lightbulb,
  Sparkles
} from 'lucide-react';

interface LuminaPhysicsRevisionEngineProps {
  batches?: any[];
  initialTopicId?: string;
}

const STORAGE_KEY_COMPLETED = 'lumina_physics_ch1_completed_topics';
const STORAGE_KEY_GOAL = 'lumina_physics_active_goal';
const STORAGE_KEY_LAST_TOPIC = 'lumina_physics_last_topic';

export const LuminaPhysicsRevisionEngine: React.FC<LuminaPhysicsRevisionEngineProps> = ({
  batches,
  initialTopicId = 'TOPIC_01'
}) => {
  // Normalize batches
  const normalizedData: NormalizedChapterData = useMemo(() => {
    const source = batches && Array.isArray(batches) && batches.length > 0 ? batches : rawChapterBatches;
    return normalizeChapterData(source);
  }, [batches]);

  // Goal & View Mode: null = Companion Gateway, 'pass' | 'boost' | 'topper' = Guided Workspace
  const [activeGoal, setActiveGoal] = useState<CompanionGoal | null>(() => {
    const saved = localStorage.getItem(STORAGE_KEY_GOAL);
    return (saved as CompanionGoal) || null;
  });

  // Current active view: 'guided' | 'vault'
  const [activeView, setActiveView] = useState<'guided' | 'vault'>('guided');
  const [vaultTab, setVaultTab] = useState<VaultTab>('storyline');
  const [vaultTargetId, setVaultTargetId] = useState<string | null>(null);

  // Current active topic ID
  const [activeTopicId, setActiveTopicId] = useState<string>(() => {
    const savedTopic = localStorage.getItem(STORAGE_KEY_LAST_TOPIC);
    return savedTopic || initialTopicId;
  });

  // Level: 1 | 2 | 3
  const [currentLevel, setCurrentLevel] = useState<1 | 2 | 3>(1);

  // Step inside current level: 1-indexed
  const [currentStep, setCurrentStep] = useState<number>(1);

  // Completed Topics
  const [completedTopics, setCompletedTopics] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_COMPLETED);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Topic Roadmap Modal
  const [isRoadmapOpen, setIsRoadmapOpen] = useState(false);

  // Topics queue based on goal
  const queueTopics = useMemo(() => {
    if (activeGoal === 'pass') {
      const order = ['TOPIC_08', 'TOPIC_05', 'TOPIC_07'];
      return order
        .map((id) => normalizedData.chapter_topics.find((t) => t.topic_id === id))
        .filter(Boolean) as ChapterTopic[];
    }
    return normalizedData.chapter_topics;
  }, [activeGoal, normalizedData]);

  // Ensure active topic exists in list
  const currentTopic = useMemo(() => {
    const found = normalizedData.chapter_topics.find((t) => t.topic_id === activeTopicId);
    return found || queueTopics[0] || normalizedData.chapter_topics[0];
  }, [activeTopicId, normalizedData, queueTopics]);

  // Persist goal & topic changes
  const handleSelectGoal = (goal: CompanionGoal) => {
    setActiveGoal(goal);
    localStorage.setItem(STORAGE_KEY_GOAL, goal);

    if (goal === 'pass') {
      setActiveTopicId('TOPIC_08');
      localStorage.setItem(STORAGE_KEY_LAST_TOPIC, 'TOPIC_08');
      setCurrentLevel(1);
      setCurrentStep(1);
    } else if (goal === 'boost') {
      setActiveTopicId('TOPIC_01');
      localStorage.setItem(STORAGE_KEY_LAST_TOPIC, 'TOPIC_01');
      setCurrentLevel(1);
      setCurrentStep(1);
    } else if (goal === 'topper') {
      setActiveTopicId('TOPIC_01');
      localStorage.setItem(STORAGE_KEY_LAST_TOPIC, 'TOPIC_01');
      setCurrentLevel(1);
      setCurrentStep(1);
    }
    setActiveView('guided');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectTopic = (topicId: string) => {
    setActiveTopicId(topicId);
    localStorage.setItem(STORAGE_KEY_LAST_TOPIC, topicId);
    setCurrentStep(1);
    setActiveView('guided');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleComplete = (topicId: string) => {
    setCompletedTopics((prev) => {
      const next = prev.includes(topicId)
        ? prev.filter((id) => id !== topicId)
        : [...prev, topicId];
      try {
        localStorage.setItem(STORAGE_KEY_COMPLETED, JSON.stringify(next));
      } catch (err) {
        console.error('Error saving completed topics', err);
      }
      return next;
    });
  };

  // Open Vault Page
  const handleOpenVault = (tab: VaultTab = 'storyline', targetId: string | null = null) => {
    setVaultTab(tab);
    setVaultTargetId(targetId);
    setActiveView('vault');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenVaultTarget = (targetId: string) => {
    if (targetId.startsWith('DERIV')) handleOpenVault('derivations', targetId);
    else if (targetId.startsWith('GRAPH')) handleOpenVault('graphs', targetId);
    else if (targetId.startsWith('ARCH')) handleOpenVault('archetypes', targetId);
    else handleOpenVault('storyline', targetId);
  };

  // Step definitions per Level
  const stepsConfig = useMemo(() => {
    if (currentLevel === 1) {
      return [
        { id: 1, title: 'Concept & Visual Intuition', shortTitle: 'Concept & Diagram' },
        { id: 2, title: 'Board Answer Script', shortTitle: 'Board Answers' },
        { id: 3, title: 'Formula Deep Dive & Drill', shortTitle: 'Formulas & Drill' }
      ];
    }
    if (currentLevel === 2) {
      return [
        { id: 1, title: '"What If" Simulator', shortTitle: 'What If Simulator' },
        { id: 2, title: 'Numerical Clue Decoder', shortTitle: 'Numerical Clues' },
        { id: 3, title: 'Direct NCERT Give-Reasons', shortTitle: 'NCERT Give-Reasons' },
        { id: 4, title: 'Silly Mistake Shield', shortTitle: 'Silly Mistakes' }
      ];
    }
    // Level 3
    return [
      { id: 1, title: 'Myth vs. Truth Traps', shortTitle: 'A&R Trap Buster' },
      { id: 2, title: 'Mixed-Chapter Mechanics', shortTitle: 'Mechanics Coupling' }
    ];
  }, [currentLevel]);

  const maxSteps = stepsConfig.length;

  // Next / Previous Navigation Handlers
  const handleNextStep = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (currentStep < maxSteps) {
      setCurrentStep((p) => p + 1);
      return;
    }

    // End of level
    if (currentLevel === 1) {
      if (activeGoal === 'pass') {
        const curIdx = queueTopics.findIndex((t) => t.topic_id === activeTopicId);
        if (curIdx < queueTopics.length - 1) {
          handleSelectTopic(queueTopics[curIdx + 1].topic_id);
          setCurrentLevel(1);
          setCurrentStep(1);
        } else {
          setIsRoadmapOpen(true);
        }
      } else {
        setCurrentLevel(2);
        setCurrentStep(1);
      }
    } else if (currentLevel === 2) {
      if (activeGoal === 'boost') {
        const curIdx = normalizedData.chapter_topics.findIndex((t) => t.topic_id === activeTopicId);
        if (curIdx < normalizedData.chapter_topics.length - 1) {
          handleSelectTopic(normalizedData.chapter_topics[curIdx + 1].topic_id);
          setCurrentLevel(1);
          setCurrentStep(1);
        } else {
          setIsRoadmapOpen(true);
        }
      } else {
        setCurrentLevel(3);
        setCurrentStep(1);
      }
    } else {
      const curIdx = normalizedData.chapter_topics.findIndex((t) => t.topic_id === activeTopicId);
      if (curIdx < normalizedData.chapter_topics.length - 1) {
        handleSelectTopic(normalizedData.chapter_topics[curIdx + 1].topic_id);
        setCurrentLevel(1);
        setCurrentStep(1);
      } else {
        setIsRoadmapOpen(true);
      }
    }
  };

  const handlePrevStep = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (currentStep > 1) {
      setCurrentStep((p) => p - 1);
    } else if (currentLevel > 1) {
      const prevLevel = (currentLevel - 1) as 1 | 2;
      setCurrentLevel(prevLevel);
      setCurrentStep(prevLevel === 1 ? 3 : 4);
    }
  };

  // Dynamic Mentor Whisper Tip
  const mentorWhisperTip = useMemo(() => {
    if (currentTopic.topic_id === 'TOPIC_08' && currentLevel === 1 && currentStep === 1) {
      return '✦ Lumina Tip: In Topic 8, 0.5 mark is strictly reserved just for drawing the Gaussian surface with outward normal arrows—check the green box on the diagram!';
    }
    if (currentLevel === 1 && currentStep === 1) {
      return `✦ Lumina Tip: Always verify the angle and direction traps for ${currentTopic.topic_title} before attempting 3-mark derivations.`;
    }
    if (currentLevel === 1 && currentStep === 2) {
      return '✦ Lumina Tip: Turn Active Recall ON to test if you can recall the exact bolded keywords evaluators search for on their digital tablets.';
    }
    if (currentLevel === 1 && currentStep === 3) {
      return '✦ Lumina Tip: Tap "Spot the Exam Trap First" before looking at the 1-line solution—that is how top scorers eliminate careless errors.';
    }
    if (currentLevel === 2 && currentStep === 1) {
      return '✦ Lumina Tip: When radius or distance changes, always check if charge Q or potential V stays strictly constant first!';
    }
    if (currentLevel === 2 && currentStep === 2) {
      return '✦ Lumina Tip: In CBSE physics numericals, writing the correct formula with given symbols awards +1 mark even if the final arithmetic has an error.';
    }
    if (currentLevel === 2 && currentStep === 3) {
      return '✦ Lumina Tip: Examiners award 1 full mark per physics principle stated—always mention the law or conservation principle by exact name.';
    }
    if (currentLevel === 2 && currentStep === 4) {
      return '✦ Lumina Tip: 90% of students lose 0.5 mark on missing vector arrows or incorrect SI units like C·m instead of C m.';
    }
    if (currentLevel === 3 && currentStep === 1) {
      return '✦ Lumina Tip: Assertion-Reason traps test where a law ceases to hold—pay close attention to boundary conditions.';
    }
    if (currentLevel === 3 && currentStep === 2) {
      return '✦ Lumina Tip: In electrostatics-mechanics coupling, always resolve tension or gravitational forces into components before writing Coulomb’s law.';
    }
    return '✦ Lumina Tip: Focus on one point at a time. Minimalist calm clarity beats rushing through.';
  }, [currentTopic, currentLevel, currentStep]);

  const currentTopicIndex = normalizedData.chapter_topics.findIndex(
    (t) => t.topic_id === currentTopic.topic_id
  );

  const isCurrentCompleted = completedTopics.includes(currentTopic.topic_id);

  // ─────────────────────────────────────────────────────────────
  // SCREEN 1: COMPANION ONBOARDING GATE (Default View)
  // ─────────────────────────────────────────────────────────────
  if (!activeGoal) {
    return (
      <div className="min-h-screen bg-[#08090C] text-[#F4F4F6] font-sans selection:bg-amber-500/30 selection:text-amber-200">
        <LuminaCompanionGateway
          onSelectGoal={handleSelectGoal}
          onOpenVault={handleOpenVault}
          completedCount={completedTopics.length}
        />
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────
  // DEDICATED VAULT PAGE VIEW
  // ─────────────────────────────────────────────────────────────
  if (activeView === 'vault') {
    return (
      <LuminaVaultView
        onBack={() => setActiveView('guided')}
        initialTab={vaultTab}
        initialTargetId={vaultTargetId}
        storyline={normalizedData.chapter_gameplan.how_all_formulas_connect}
        registries={normalizedData.quick_link_registries}
        writingTips={normalizedData.board_exam_writing_tips}
      />
    );
  }

  // ─────────────────────────────────────────────────────────────
  // SCREEN 2: THE GUIDED WORKSPACE (Spacious, Breathable & Uncluttered)
  // ─────────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-[#08090C] text-[#F4F4F6] font-sans selection:bg-amber-500/30 selection:text-amber-200 flex flex-col justify-between relative overflow-x-hidden">
      {/* Top Ambient Glow */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-[400px] z-0 opacity-80"
        style={{
          background:
            'radial-gradient(ellipse 80% 40% at 50% -10%, rgba(245, 158, 11, 0.08), transparent)'
        }}
      />

      <div className="relative z-10 flex-1 flex flex-col">
        {/* ─────────────────────────────────────────────────────────────
            A. CLEAN, DECLUTTERED NAVBAR
           ───────────────────────────────────────────────────────────── */}
        <header className="sticky top-0 z-30 h-16 bg-[#08090C]/85 backdrop-blur-xl border-b border-white/[0.07]">
          <div className="max-w-7xl mx-auto px-4 sm:px-8 h-full flex items-center justify-between gap-4">
            {/* Left: Change Goal & Topic Selector Pill */}
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setActiveGoal(null)}
                className="flex items-center gap-1.5 text-xs font-mono font-medium text-[#8E929F] hover:text-white px-2.5 py-1.5 rounded-xl hover:bg-white/5 transition-all shrink-0"
                title="Return to Goal Gate"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Goals</span>
              </button>

              <span className="text-white/20 hidden sm:inline">/</span>

              {/* Clean Topic Dropdown Pill */}
              <button
                onClick={() => setIsRoadmapOpen(true)}
                className="flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-white/10 bg-[#11131A] hover:border-amber-500/40 hover:bg-[#161923] text-left transition-all min-w-0 group"
              >
                <span className="h-2 w-2 rounded-full bg-amber-400 shrink-0" />
                <span className="font-mono text-xs font-bold text-amber-400 shrink-0">
                  Topic {currentTopicIndex + 1}
                </span>
                <span className="text-xs text-[#F4F4F6] font-semibold truncate max-w-[140px] sm:max-w-xs">
                  {currentTopic.topic_title}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-[#8E929F] group-hover:text-amber-400 transition-colors shrink-0" />
              </button>
            </div>

            {/* Center: Clean 3-Level Segmented Control */}
            <div className="hidden md:flex items-center rounded-full border border-white/[0.08] bg-[#11131A] p-1 shadow-inner">
              <button
                onClick={() => {
                  setCurrentLevel(1);
                  setCurrentStep(1);
                }}
                className={`px-3.5 py-1 rounded-full text-xs font-mono font-semibold transition-all ${
                  currentLevel === 1
                    ? 'bg-amber-500 text-black shadow-sm'
                    : 'text-[#8E929F] hover:text-white'
                }`}
              >
                Level 1: Basics
              </button>

              <button
                onClick={() => {
                  setCurrentLevel(2);
                  setCurrentStep(1);
                }}
                className={`px-3.5 py-1 rounded-full text-xs font-mono font-semibold transition-all ${
                  currentLevel === 2
                    ? 'bg-amber-500 text-black shadow-sm'
                    : 'text-[#8E929F] hover:text-white'
                }`}
              >
                Level 2: Booster
              </button>

              <button
                onClick={() => {
                  setCurrentLevel(3);
                  setCurrentStep(1);
                }}
                className={`px-3.5 py-1 rounded-full text-xs font-mono font-semibold transition-all ${
                  currentLevel === 3
                    ? 'bg-amber-500 text-black shadow-sm'
                    : 'text-[#8E929F] hover:text-white'
                }`}
              >
                Level 3: Topper
              </button>
            </div>

            {/* Right: Dedicated Vault Link & Topic Completion */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleOpenVault('storyline')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-white/10 bg-[#11131A] hover:border-amber-500/30 text-xs font-mono text-[#D4D4D8] hover:text-white transition-all"
                title="Open Dedicated Vault Page"
              >
                <BookOpen className="h-3.5 w-3.5 text-amber-400" />
                <span className="hidden sm:inline">Quick Vault</span>
              </button>

              {/* Completion Toggle */}
              <button
                onClick={() => handleToggleComplete(currentTopic.topic_id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-mono font-bold transition-all ${
                  isCurrentCompleted
                    ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                    : 'border-white/10 bg-[#11131A] text-[#8E929F] hover:text-white hover:border-white/20'
                }`}
                title={isCurrentCompleted ? 'Topic Complete' : 'Mark Topic Done'}
              >
                {isCurrentCompleted ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    <span className="hidden sm:inline">Done</span>
                  </>
                ) : (
                  <>
                    <Circle className="h-3.5 w-3.5 stroke-[1.5]" />
                    <span className="hidden sm:inline">Mark</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* ─────────────────────────────────────────────────────────────
            B. THE "LUMINA MENTOR WHISPER" BANNER + GUIDED STEP BAR
           ───────────────────────────────────────────────────────────── */}
        <div className="max-w-7xl mx-auto w-full pt-6 pb-2 px-4 sm:px-8 space-y-4">
          {/* Mobile Level Tabs (shown if screen < md) */}
          <div className="flex md:hidden items-center justify-between gap-1 p-1 rounded-xl bg-[#11131A] border border-white/[0.08] text-xs font-mono">
            <button
              onClick={() => {
                setCurrentLevel(1);
                setCurrentStep(1);
              }}
              className={`flex-1 py-1.5 rounded-lg text-center font-bold transition-all ${
                currentLevel === 1 ? 'bg-amber-500 text-black' : 'text-[#8E929F]'
              }`}
            >
              L1: Basics
            </button>
            <button
              onClick={() => {
                setCurrentLevel(2);
                setCurrentStep(1);
              }}
              className={`flex-1 py-1.5 rounded-lg text-center font-bold transition-all ${
                currentLevel === 2 ? 'bg-amber-500 text-black' : 'text-[#8E929F]'
              }`}
            >
              L2: Booster
            </button>
            <button
              onClick={() => {
                setCurrentLevel(3);
                setCurrentStep(1);
              }}
              className={`flex-1 py-1.5 rounded-lg text-center font-bold transition-all ${
                currentLevel === 3 ? 'bg-amber-500 text-black' : 'text-[#8E929F]'
              }`}
            >
              L3: Topper
            </button>
          </div>

          {/* Mentor Whisper Strip */}
          <div className="bg-amber-500/[0.06] border border-amber-500/20 rounded-2xl px-5 py-3.5 flex items-center justify-between gap-3 text-xs sm:text-sm text-amber-200/95 font-sans leading-relaxed animate-fade-in max-w-5xl mx-auto">
            <div className="flex items-center gap-3">
              <span className="h-7 w-7 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
                <Lightbulb className="h-4 w-4" />
              </span>
              <p className="min-w-0">{mentorWhisperTip}</p>
            </div>

            <button
              onClick={() => handleOpenVault('osm')}
              className="text-[11px] font-mono text-amber-400 hover:text-amber-300 underline underline-offset-4 shrink-0 hidden md:inline"
            >
              OSM Rules →
            </button>
          </div>

          {/* Guided Step Bar (Single Active Sub-Section View) */}
          <div className="flex items-center justify-center gap-2 overflow-x-auto pb-2 scrollbar-none max-w-5xl mx-auto">
            {stepsConfig.map((step) => {
              const isActive = step.id === currentStep;
              const isPast = step.id < currentStep;

              return (
                <button
                  key={step.id}
                  onClick={() => {
                    setCurrentStep(step.id);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`flex items-center gap-2.5 px-4 py-2 rounded-xl border text-xs font-mono font-medium transition-all shrink-0 ${
                    isActive
                      ? 'border-amber-500/60 bg-[#161923] text-amber-200 shadow-md shadow-amber-500/10'
                      : isPast
                      ? 'border-white/[0.08] bg-[#11131A] text-[#D4D4D8] hover:border-white/[0.14]'
                      : 'border-white/[0.05] bg-[#0B0D13] text-[#8E929F] hover:text-[#D4D4D8]'
                  }`}
                >
                  <span
                    className={`h-5 w-5 rounded-md text-[11px] font-bold flex items-center justify-center transition-colors ${
                      isActive
                        ? 'bg-amber-500 text-black font-extrabold'
                        : isPast
                        ? 'bg-emerald-500/20 text-emerald-400'
                        : 'bg-white/5 text-[#8E929F]'
                    }`}
                  >
                    {isPast ? '✓' : step.id}
                  </span>
                  <span className="whitespace-nowrap font-sans font-semibold text-xs sm:text-sm">
                    {step.title}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────
            C. THE SINGLE-LENS INTERACTIVE VIEWS (Breathable, 1 Step on Stage)
           ───────────────────────────────────────────────────────────── */}
        <main className="max-w-7xl mx-auto w-full px-4 sm:px-8 py-4 flex-1">
          {/* LEVEL 1: MUST-KNOW BASICS */}
          {currentLevel === 1 && (
            <>
              {currentStep === 1 && <L1Step1ConceptDiagram topic={currentTopic} />}
              {currentStep === 2 && <L1Step2BoardAnswers topic={currentTopic} />}
              {currentStep === 3 && (
                <L1Step3FormulasDrills
                  topic={currentTopic}
                  onOpenVault={handleOpenVaultTarget}
                />
              )}
            </>
          )}

          {/* LEVEL 2: 55+ SCORE BOOSTER */}
          {currentLevel === 2 && (
            <>
              {currentStep === 1 && <L2Step1WhatIfSimulator topic={currentTopic} />}
              {currentStep === 2 && <L2Step2NumericalClues topic={currentTopic} />}
              {currentStep === 3 && <L2Step3NCERTGiveReason topic={currentTopic} />}
              {currentStep === 4 && <L2Step4SillyMistakes topic={currentTopic} />}
            </>
          )}

          {/* LEVEL 3: 70/70 TOPPER ZONE */}
          {currentLevel === 3 && (
            <>
              {currentStep === 1 && <L3Step1MythBusters topic={currentTopic} />}
              {currentStep === 2 && <L3Step2MixedChapter topic={currentTopic} />}
            </>
          )}
        </main>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          D. COMPANION BOTTOM BAR (Guided Flow Navigation)
         ───────────────────────────────────────────────────────────── */}
      <footer className="sticky bottom-4 z-20 max-w-5xl mx-auto w-full px-4 sm:px-8 my-4">
        <div className="rounded-2xl border border-white/10 bg-[#11131A]/95 backdrop-blur-xl p-3.5 sm:p-4 shadow-[0_10px_40px_rgba(0,0,0,0.6)] flex items-center justify-between gap-4">
          {/* Left: Previous Step */}
          <button
            onClick={handlePrevStep}
            disabled={currentLevel === 1 && currentStep === 1}
            className="flex items-center gap-2 px-3.5 py-2 rounded-xl border border-white/10 bg-white/5 hover:bg-white/10 text-xs sm:text-sm font-mono font-medium text-[#D4D4D8] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Previous Step</span>
          </button>

          {/* Center: Step Dots / Position */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-[#8E929F] hidden sm:inline">
              Step {currentStep} of {maxSteps}
            </span>
            <div className="flex items-center gap-1.5">
              {stepsConfig.map((s) => (
                <div
                  key={s.id}
                  className={`h-2 rounded-full transition-all ${
                    s.id === currentStep
                      ? 'w-6 bg-amber-400'
                      : s.id < currentStep
                      ? 'w-2 bg-emerald-400'
                      : 'w-2 bg-white/20'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Right: Continue to Next Step */}
          <button
            onClick={handleNextStep}
            className="group flex items-center gap-2 px-4 sm:px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-black font-semibold text-xs sm:text-sm shadow-lg shadow-amber-500/20 transition-all hover:translate-x-0.5"
          >
            <span>
              {currentStep < maxSteps
                ? `Continue: ${stepsConfig[currentStep]?.shortTitle || 'Next Step'} →`
                : currentLevel === 1
                ? 'Unlock Level 2: Score Booster →'
                : currentLevel === 2
                ? 'Unlock Level 3: Topper Zone →'
                : 'Move to Next Topic →'}
            </span>
            <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </footer>

      {/* TOPIC ROADMAP MODAL */}
      <LuminaTopicRoadmapModal
        isOpen={isRoadmapOpen}
        onClose={() => setIsRoadmapOpen(false)}
        topics={queueTopics}
        activeTopicId={activeTopicId}
        onSelectTopic={handleSelectTopic}
        completedTopics={completedTopics}
        onToggleComplete={handleToggleComplete}
        currentGoal={activeGoal}
      />
    </div>
  );
};

export default LuminaPhysicsRevisionEngine;
