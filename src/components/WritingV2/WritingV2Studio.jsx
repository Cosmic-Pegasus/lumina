import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, PenTool, Sun, Moon } from 'lucide-react';
import { recordLastActivity } from '../../utils/resumeActivity';
import {
  normalizeWritingV2,
  buildWritingPath,
  loadWritingProgress,
  saveWritingProgress,
  getUnlockedLevelNum,
  WRITING_TIER_PROFILES,
} from './writingV2Utils';
import { loadWritingPracticeUnit } from './writingPracticeUtils';
import { toCalmWritingPath, minutesLeftIn } from './writingCalm';
import { stripLevelPrefix, formatMinutes, pickCheer } from '../EnglishV2/calmPath';
import CalmShell from '../EnglishV2/calm/CalmShell';
import CalmLevelPicker from '../EnglishV2/calm/CalmLevelPicker';
import WritingStepView from './views/WritingStepView';
import QuickRecapModal from './components/QuickRecapModal';
import './writingV2.css';
import './writingCalm.css';

const TIER_ORDER = ['weak', 'moderate', 'topper'];
const TIER_COPY = {
  weak: { name: 'Foundation', promise: 'The exact format, a ready template and the rules that protect your marks.' },
  moderate: { name: 'Board-Ready', promise: 'Every question type, full-mark past-paper answers and the traps to avoid.' },
  topper: { name: 'Topper', promise: 'A word budget, sharper lines and using every clue in the question.' },
};
const LEVEL_DATA_KEY = { 1: 'level_1_weak', 2: 'level_2_moderate', 3: 'level_3_topper' };

export default function WritingV2Studio({ rawData, skillId }) {
  const navigate = useNavigate();
  const data = useMemo(() => normalizeWritingV2(rawData, skillId), [rawData, skillId]);
  const unitKey = data.unit_id || skillId;
  const practiceUrl = `/subjects/english/writing/${skillId}/practice`;

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('lumina_ev2_theme') || 'dark';
    } catch {
      return 'dark';
    }
  });
  const [progress, setProgress] = useState(() => loadWritingProgress(unitKey));
  const [showOnboarding, setShowOnboarding] = useState(() => !loadWritingProgress(unitKey).tier);
  const [stepsOpen, setStepsOpen] = useState(false);
  const [recapOpen, setRecapOpen] = useState(false);
  const [unlockEvent, setUnlockEvent] = useState(null);
  const [toast, setToast] = useState(null);
  const [hasPractice, setHasPractice] = useState(false);
  const welcomedRef = useRef(false);

  useEffect(() => {
    const loaded = loadWritingProgress(unitKey);
    setProgress(loaded);
    setShowOnboarding(!loaded.tier);
    welcomedRef.current = false;
  }, [unitKey]);

  useEffect(() => {
    let alive = true;
    loadWritingPracticeUnit(skillId).then((res) => {
      if (alive) setHasPractice(res.status === 'ready');
    });
    return () => {
      alive = false;
    };
  }, [skillId]);

  const activeTier = progress.tier || 'weak';
  const unlockedLevel = getUnlockedLevelNum(progress, activeTier);
  const path = useMemo(() => toCalmWritingPath(buildWritingPath(data, activeTier), data), [data, activeTier]);
  const safeIndex = Math.min(Math.max(0, progress.stepIndex || 0), Math.max(0, path.steps.length - 1));
  const currentStep = path.steps[safeIndex];
  const completedIds = progress.completedIds || [];
  const tierProfile = WRITING_TIER_PROFILES[activeTier];
  const tierLevelNum = tierProfile?.levelNum || 1;

  // The next level only exists if this unit actually has its content.
  const nextLevelNum = tierLevelNum < 3 && data[LEVEL_DATA_KEY[tierLevelNum + 1]] ? tierLevelNum + 1 : null;

  useEffect(() => {
    if (!data?.meta?.unit_title) return;
    recordLastActivity({
      path: `/subjects/english/writing/${skillId}`,
      title: data.meta.unit_title,
      section: 'Writing Study',
      detail: showOnboarding
        ? `${data.meta.board_question_slot || 'Section B'} · Writing Studio`
        : `${tierProfile?.shortName || 'Level 1'} · Step ${safeIndex + 1} of ${path.steps.length}`,
    });
  }, [data, skillId, tierProfile, safeIndex, path.steps.length, showOnboarding]);

  // Gentle welcome back
  useEffect(() => {
    if (welcomedRef.current || showOnboarding || !currentStep || completedIds.length === 0) return;
    welcomedRef.current = true;
    setToast({
      id: 'welcome',
      kind: 'welcome',
      title: 'Welcome back',
      detail: `Picking up at “${currentStep.friendlyTitle}”`,
      duration: 3200,
    });
  }, [showOnboarding, currentStep, completedIds.length]);

  const dismissToast = useCallback(() => setToast(null), []);
  const dismissUnlock = useCallback(() => setUnlockEvent(null), []);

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

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const handleSelectTier = (tierId) => {
    const lvl = WRITING_TIER_PROFILES[tierId]?.levelNum || 1;
    const tierPath = toCalmWritingPath(buildWritingPath(data, tierId), data);
    const firstOpen = tierPath.steps.findIndex((s) => !completedIds.includes(s.id));
    updateProgress((prev) => ({
      ...prev,
      tier: tierId,
      unlockedLevel: Math.max(prev.unlockedLevel || 1, lvl),
      stepIndex: prev.tier === tierId ? prev.stepIndex : Math.max(0, firstOpen),
    }));
    setShowOnboarding(false);
    welcomedRef.current = true;
    scrollTop();
  };

  const handleLevelUp = () => {
    if (!nextLevelNum) return;
    const targetTier = TIER_ORDER[nextLevelNum - 1];
    const newPath = buildWritingPath(data, targetTier);
    const firstNewIdx = newPath.steps.findIndex((s) => s.level === nextLevelNum);
    updateProgress((prev) => {
      const set = new Set(prev.completedIds || []);
      if (currentStep) set.add(currentStep.id);
      return {
        ...prev,
        tier: targetTier,
        completedIds: Array.from(set),
        unlockedLevel: Math.max(prev.unlockedLevel || 1, nextLevelNum),
        stepIndex: firstNewIdx >= 0 ? firstNewIdx : prev.stepIndex,
      };
    });
    setUnlockEvent({
      id: Date.now(),
      levelNum: nextLevelNum,
      title: `Level ${nextLevelNum} unlocked`,
      tierLabel: `Level ${nextLevelNum} · ${TIER_COPY[targetTier].name}`,
      subtitle:
        nextLevelNum === 2
          ? 'Every way the board asks this question, full-mark answers and the traps to avoid.'
          : 'A word budget, sharper lines and the topper’s final check.',
      mode: 'study',
    });
    scrollTop();
  };

  const handleSelectStep = (idx) => {
    updateProgress((prev) => ({ ...prev, stepIndex: idx }));
    scrollTop();
  };

  const handleCompleteAndNext = () => {
    if (!currentStep) return;
    const nextCompleted = Array.from(new Set([...completedIds, currentStep.id]));
    const isNew = !completedIds.includes(currentStep.id);
    // Move to the next unfinished step if the current one was the last of the path
    const isLast = safeIndex >= path.steps.length - 1;
    const nextIndex = isLast
      ? Math.max(0, path.steps.findIndex((s) => !nextCompleted.includes(s.id)))
      : safeIndex + 1;
    updateProgress((prev) => ({ ...prev, completedIds: nextCompleted, stepIndex: nextIndex }));

    if (isNew) {
      const stage = path.stages.find((s) => s.id === currentStep.stageId);
      const stageDone = stage && stage.steps.every((s) => nextCompleted.includes(s.id));
      const remaining = path.steps.filter((s) => !nextCompleted.includes(s.id)).length;
      setToast(
        stageDone && stage.steps.length > 1
          ? {
              id: Date.now(),
              kind: 'milestone',
              title: `${stripLevelPrefix(stage.label)} complete`,
              detail: remaining > 0 ? `Lovely. ${remaining} step${remaining === 1 ? '' : 's'} to go.` : 'Every step done.',
              duration: 2600,
            }
          : { id: Date.now(), kind: 'check', title: pickCheer(nextCompleted.length), duration: 1500 }
      );
    }
    scrollTop();
  };

  const handleFinish = () => {
    if (currentStep && !completedIds.includes(currentStep.id)) {
      updateProgress((prev) => ({ ...prev, completedIds: Array.from(new Set([...(prev.completedIds || []), currentStep.id])) }));
    }
    if (hasPractice) {
      navigate(practiceUrl);
    } else {
      setToast({
        id: Date.now(),
        kind: 'milestone',
        title: 'Unit complete',
        detail: 'You know this format. Open the 1-min recap before the exam.',
        duration: 3200,
      });
      setRecapOpen(true);
    }
  };

  const handleReset = () => {
    updateProgress((prev) => ({ ...prev, completedIds: [], stepIndex: 0 }));
  };

  const isPaper = theme === 'paper';

  /* ── Level picker ─────────────────────────────────────────────────── */
  if (showOnboarding) {
    const { meta } = data;
    const rubric = meta.rubric || [];
    const marksTotal = meta.marks_total || 4;
    const levels = TIER_ORDER.map((tierId) => {
      const profile = WRITING_TIER_PROFILES[tierId];
      const lvl = profile.levelNum;
      const tierPath = toCalmWritingPath(buildWritingPath(data, tierId), data);
      const levelSteps = tierPath.steps.filter((s) => s.levelNum === lvl);
      const done = levelSteps.filter((s) => completedIds.includes(s.id)).length;
      const mins = minutesLeftIn(levelSteps, []);
      return {
        id: tierId,
        levelNum: lvl,
        name: TIER_COPY[tierId].name,
        promise: TIER_COPY[tierId].promise,
        timeLabel: levelSteps.length ? (lvl === 1 ? `About ${formatMinutes(mins)}` : `+ about ${formatMinutes(mins)}`) : null,
        started: done > 0,
        finished: levelSteps.length > 0 && done === levelSteps.length,
        pct: levelSteps.length ? Math.round((done / levelSteps.length) * 100) : 0,
        unavailable: !data[LEVEL_DATA_KEY[lvl]] || levelSteps.length === 0,
      };
    });

    return (
      <>
        <CalmLevelPicker
          paperTheme={isPaper}
          backTo="/subjects/english/writing"
          backLabel="Writing Skills"
          topActions={
            <>
              {hasPractice && (
                <a
                  href={practiceUrl}
                  className="ev2-practice-btn"
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(practiceUrl);
                  }}
                >
                  <PenTool size={14} />
                  <span>Practice</span>
                </a>
              )}
              <button type="button" className="ev2-ctrl-btn" onClick={() => setRecapOpen(true)}>
                <Clock size={14} />
                <span>1-Min Recap</span>
              </button>
              <button type="button" className="ev2-icon-btn" onClick={toggleTheme} aria-label="Switch reading theme">
                {isPaper ? <Moon size={15} /> : <Sun size={15} />}
              </button>
            </>
          }
          eyebrow={[meta.board_question_slot || 'Section B', `${marksTotal} marks`, meta.word_limit].filter(Boolean).join(' · ')}
          title={meta.unit_title || 'Writing unit'}
          heading="Your path through this question"
          intro="Three short levels, each building on the last. Start where you feel comfortable; everything you finish is saved."
          levels={levels}
          onSelect={handleSelectTier}
          note="You only need Level 1 to write a correct, full-format answer. The rest is for extra marks."
        >
          {rubric.length > 0 && (
            <div className="ev2-calm-rubric" aria-label="How marks are given">
              {rubric.map((r) => (
                <div key={r.part} className="ev2-calm-rubric-cell">
                  <span className="ev2-calm-rubric-marks ev2-mono">{r.marks}</span>
                  <span className="ev2-calm-rubric-part">{r.part}</span>
                </div>
              ))}
            </div>
          )}
        </CalmLevelPicker>
        <div className={`wr2-root wr2-embed ${isPaper ? 'is-paper' : ''}`}>
          <QuickRecapModal open={recapOpen} onClose={() => setRecapOpen(false)} data={data} />
        </div>
      </>
    );
  }

  /* ── Guided study ─────────────────────────────────────────────────── */
  const doneInTier = path.steps.filter((s) => completedIds.includes(s.id)).length;
  const finishAction = hasPractice
    ? { tone: 'finish', long: 'Finish & practise', short: 'Practise', onClick: handleFinish }
    : { tone: 'finish', long: 'Finish unit', short: 'Finish', onClick: handleFinish };

  return (
    <>
      <CalmShell
        paperTheme={isPaper}
        onToggleTheme={toggleTheme}
        backTo="/subjects/english/writing"
        backLabel="Writing Skills"
        eyebrow={`${data.meta.board_question_slot || 'Section B'} · ${data.meta.marks_total || 4} marks`}
        title={data.meta.unit_title}
        subtitle={data.meta.word_limit}
        levelLabel={`Level ${tierLevelNum} · ${TIER_COPY[activeTier].name}`}
        stages={path.stages}
        itemsKey="steps"
        completedIds={completedIds}
        currentItemId={currentStep?.id}
        currentItemIndex={safeIndex}
        currentStageId={currentStep?.stageId}
        currentLevelNum={currentStep?.levelNum || 1}
        maxUnlockedLevelNum={Math.max(unlockedLevel, tierLevelNum)}
        onSelectIndex={handleSelectStep}
        onChangeLevel={() => setShowOnboarding(true)}
        onReset={handleReset}
        progressDone={doneInTier}
        progressTotal={path.steps.length}
        minutesLeft={minutesLeftIn(path.steps, completedIds)}
        actions={[
          { key: 'recap', label: '1-Min Recap', icon: Clock, onClick: () => setRecapOpen(true) },
          hasPractice && { key: 'practice', label: 'Practice', icon: PenTool, to: practiceUrl, emphasis: true },
        ].filter(Boolean)}
        stepsOpen={stepsOpen}
        onStepsOpenChange={setStepsOpen}
        sheetTitle={`Level ${tierLevelNum} · ${TIER_COPY[activeTier].name}`}
        toast={toast}
        onToastDone={dismissToast}
        unlockEvent={unlockEvent}
        onUnlockDismiss={dismissUnlock}
      >
        <WritingStepView
          step={currentStep}
          stepIndex={safeIndex}
          path={path}
          data={data}
          completedIds={completedIds}
          paperTheme={isPaper}
          nextLevelNum={nextLevelNum}
          finishAction={finishAction}
          onPrev={() => handleSelectStep(Math.max(0, safeIndex - 1))}
          onCompleteAndNext={handleCompleteAndNext}
          onLevelUp={handleLevelUp}
          onOpenSteps={() => setStepsOpen(true)}
        />
      </CalmShell>
      <div className={`wr2-root wr2-embed ${isPaper ? 'is-paper' : ''}`}>
        <QuickRecapModal open={recapOpen} onClose={() => setRecapOpen(false)} data={data} />
      </div>
    </>
  );
}
