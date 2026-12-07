import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Clock,
  ListChecks,
  Sun,
  Moon,
  PenTool,
} from 'lucide-react';
import { recordLastActivity } from '../../utils/resumeActivity';
import LevelUnlockOverlay from '../EnglishV2/components/LevelUnlockOverlay';
import {
  normalizeWritingV2,
  buildWritingPath,
  loadWritingProgress,
  saveWritingProgress,
  getUnlockedLevelNum,
  WRITING_TIER_PROFILES,
} from './writingV2Utils';
import WritingOnboarding from './views/WritingOnboarding';
import WritingStepView from './views/WritingStepView';
import { WritingJourneyRail, MobileWritingSheet } from './components/WritingJourneyRail';
import QuickRecapModal from './components/QuickRecapModal';
import './writingV2.css';

export default function WritingV2Studio({ rawData, skillId }) {
  const data = useMemo(() => normalizeWritingV2(rawData, skillId), [rawData, skillId]);
  const unitKey = data.unit_id || skillId;

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('lumina_ev2_theme') || 'dark';
    } catch {
      return 'dark';
    }
  });

  const [progress, setProgress] = useState(() => loadWritingProgress(unitKey));
  const [showOnboarding, setShowOnboarding] = useState(() => !loadWritingProgress(unitKey).tier);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [recapOpen, setRecapOpen] = useState(false);
  const [unlockEvent, setUnlockEvent] = useState(null);

  // Sync when unit changes
  useEffect(() => {
    const loaded = loadWritingProgress(unitKey);
    setProgress(loaded);
    setShowOnboarding(!loaded.tier);
  }, [unitKey]);

  const activeTier = progress.tier || 'weak';
  const unlockedLevel = getUnlockedLevelNum(progress, activeTier);
  const path = useMemo(() => buildWritingPath(data, activeTier), [data, activeTier]);
  const safeIndex = Math.min(Math.max(0, progress.stepIndex || 0), Math.max(0, path.steps.length - 1));
  const currentStep = path.steps[safeIndex];

  useEffect(() => {
    if (!data?.meta?.unit_title) return;
    const tierProfile = WRITING_TIER_PROFILES[activeTier];
    recordLastActivity({
      path: `/subjects/english/writing/${skillId}`,
      title: data.meta.unit_title,
      section: 'Writing Study',
      detail: showOnboarding
        ? `${data.meta.board_question_slot || 'Section B'} · Writing Studio`
        : `${tierProfile?.shortName || 'Level 1'} · Step ${safeIndex + 1} of ${path.steps.length}`,
    });
  }, [data, skillId, activeTier, safeIndex, path.steps.length, showOnboarding]);

  const updateProgress = (updater) => {
    setProgress((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      saveWritingProgress(unitKey, next);
      return next;
    });
  };

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === 'paper' ? 'dark' : 'paper';
      try {
        localStorage.setItem('lumina_ev2_theme', next);
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleSelectTier = (tierId) => {
    const lvl = WRITING_TIER_PROFILES[tierId]?.levelNum || 1;
    updateProgress((prev) => ({
      ...prev,
      tier: tierId,
      unlockedLevel: Math.max(prev.unlockedLevel || 1, lvl),
      stepIndex: 0,
    }));
    setShowOnboarding(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpgradeTier = (targetTier) => {
    const targetLevel = WRITING_TIER_PROFILES[targetTier]?.levelNum || 2;
    const targetProfile = WRITING_TIER_PROFILES[targetTier];
    const newPath = buildWritingPath(data, targetTier);
    const firstNewIdx = newPath.steps.findIndex((s) => s.level === targetLevel);
    updateProgress((prev) => ({
      ...prev,
      tier: targetTier,
      unlockedLevel: Math.max(prev.unlockedLevel || 1, targetLevel),
      stepIndex: firstNewIdx >= 0 ? firstNewIdx : prev.stepIndex,
    }));
    setShowOnboarding(false);
    setUnlockEvent({
      id: Date.now(),
      levelNum: targetLevel,
      title: `Level ${targetLevel} Unlocked`,
      tierLabel: targetProfile?.name,
      subtitle:
        targetLevel === 2
          ? 'All CBSE question variations, board PYQ models, and the score clinic are now open.'
          : 'Word-budget plan, phrasing upgrades, and final topper polish are now open.',
      mode: 'study',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectStep = (idx) => {
    updateProgress((prev) => ({ ...prev, stepIndex: idx }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleComplete = (stepId, forceDone = false) => {
    updateProgress((prev) => {
      const set = new Set(prev.completedIds || []);
      if (forceDone) {
        set.add(stepId);
      } else if (set.has(stepId)) {
        set.delete(stepId);
      } else {
        set.add(stepId);
      }
      return { ...prev, completedIds: Array.from(set) };
    });
  };

  const handleNextStep = () => {
    if (!currentStep) return;
    // Mark current step done automatically on Next for calm momentum
    updateProgress((prev) => {
      const set = new Set(prev.completedIds || []);
      set.add(currentStep.id);
      const nextIndex = Math.min(path.steps.length - 1, safeIndex + 1);
      return {
        ...prev,
        completedIds: Array.from(set),
        stepIndex: nextIndex,
      };
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePrevStep = () => {
    handleSelectStep(Math.max(0, safeIndex - 1));
  };

  const isPaper = theme === 'paper';
  const rootClass = `wr2-root ${isPaper ? 'is-paper' : ''} ${showOnboarding ? 'is-onboard' : ''}`;

  if (showOnboarding) {
    return (
      <div className={rootClass}>
        <WritingOnboarding
          data={data}
          isPaper={isPaper}
          onToggleTheme={toggleTheme}
          onSelectTier={handleSelectTier}
          onOpenRecap={() => setRecapOpen(true)}
        />
        <QuickRecapModal open={recapOpen} onClose={() => setRecapOpen(false)} data={data} />
      </div>
    );
  }

  const completedSet = new Set(progress.completedIds || []);
  const isLastStep = safeIndex === path.steps.length - 1;
  const nextLockedLevel = activeTier === 'weak' ? 2 : activeTier === 'moderate' ? 3 : null;

  return (
    <div className={rootClass}>
      {/* Desktop Left Journey Rail */}
      <WritingJourneyRail
        meta={data.meta}
        tier={activeTier}
        mode="guided"
        onChangeMode={() => {}}
        onChangeLevel={() => setShowOnboarding(true)}
        steps={path.steps}
        stages={path.stages}
        currentIndex={safeIndex}
        completedIds={progress.completedIds || []}
        unlockedLevel={unlockedLevel}
        onSelectStep={handleSelectStep}
        onUpgradeTier={handleUpgradeTier}
      />

      {/* Right Main Column */}
      <div className="wr2-main-col">
        {/* Sticky Top Bar (with safe pr-16 clearance for global hamburger) */}
        <header className="wr2-topbar">
          <div className="wr2-topbar-left">
            <Link to="/subjects/english/writing" className="wr2-back-link">
              <ArrowLeft size={15} />
              <span className="wr2-hide-xs">Writing Skills</span>
            </Link>
            <span className="wr2-topbar-sep wr2-hide-xs">/</span>
            <span className="wr2-topbar-unit">{data.meta.unit_title}</span>
          </div>

          <div className="wr2-topbar-right">
            <Link to={`/subjects/english/writing/${skillId}/practice`} className="wr2-practice-btn">
              <PenTool size={14} />
              <span>Practice</span>
            </Link>

            <button type="button" className="wr2-ctrl-btn wr2-show-md" onClick={() => setRecapOpen(true)}>
              <Clock size={14} />
              <span>1-Min Recap</span>
            </button>

            <button
              type="button"
              className="wr2-ctrl-btn"
              onClick={toggleTheme}
              aria-label={isPaper ? 'Switch to dark mode' : 'Switch to paper mode'}
              title={isPaper ? 'Night mode' : 'Paper mode'}
            >
              {isPaper ? <Moon size={14} /> : <Sun size={14} />}
            </button>
          </div>
        </header>

        {/* Scrollable Study Canvas */}
        <main className="wr2-canvas">
          <WritingStepView
            step={currentStep}
            stepIndex={safeIndex}
            totalSteps={path.steps.length}
            data={data}
            isCompleted={completedSet.has(currentStep?.id)}
            onToggleComplete={handleToggleComplete}
            onPrev={handlePrevStep}
            onNext={handleNextStep}
            tier={activeTier}
            unlockedLevel={unlockedLevel}
            onUnlockAndContinue={handleUpgradeTier}
          />
        </main>
      </div>

      {/* Mobile Fixed Single Bottom Navigation Bar (<= 960px) */}
      <nav className="wr2-mobile-bar" aria-label="Writing step navigation">
        <button
          type="button"
          className="wr2-mob-btn"
          disabled={safeIndex === 0}
          onClick={handlePrevStep}
        >
          <ChevronLeft size={16} />
          <span>Prev</span>
        </button>

        <button
          type="button"
          className="wr2-mob-btn"
          onClick={() => setMobileSheetOpen(true)}
        >
          <ListChecks size={16} />
          <span>
            Steps ({safeIndex + 1}/{path.steps.length})
          </span>
        </button>

        <button
          type="button"
          className="wr2-mob-btn"
          onClick={() => setRecapOpen(true)}
        >
          <Clock size={16} />
          <span>Recap</span>
        </button>

        {isLastStep && nextLockedLevel ? (
          <button
            type="button"
            className="wr2-mob-btn is-next"
            onClick={() => handleUpgradeTier(nextLockedLevel === 2 ? 'moderate' : 'topper')}
          >
            <span>Unlock L{nextLockedLevel}</span>
            <ChevronRight size={16} />
          </button>
        ) : (
          <button
            type="button"
            className="wr2-mob-btn is-next"
            onClick={() => {
              if (!isLastStep) {
                handleNextStep();
              } else {
                setRecapOpen(true);
              }
            }}
          >
            <span>{isLastStep ? 'Finish' : 'Next'}</span>
            <ChevronRight size={16} />
          </button>
        )}
      </nav>

      {/* Mobile Slide-Up Step & Level Sheet */}
      <MobileWritingSheet
        open={mobileSheetOpen}
        onClose={() => setMobileSheetOpen(false)}
        meta={data.meta}
        tier={activeTier}
        mode="guided"
        onChangeMode={() => {}}
        onChangeLevel={() => setShowOnboarding(true)}
        steps={path.steps}
        stages={path.stages}
        currentIndex={safeIndex}
        completedIds={progress.completedIds || []}
        unlockedLevel={unlockedLevel}
        onSelectStep={handleSelectStep}
        onUpgradeTier={handleUpgradeTier}
      />

      {/* 1-Minute Pre-Exam Quick Recap Sheet */}
      <QuickRecapModal open={recapOpen} onClose={() => setRecapOpen(false)} data={data} />
      <LevelUnlockOverlay unlockEvent={unlockEvent} onDismiss={() => setUnlockEvent(null)} />
    </div>
  );
}

