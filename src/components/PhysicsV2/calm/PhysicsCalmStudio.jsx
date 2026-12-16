import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { PenTool, Sun, Moon } from 'lucide-react';
import { recordLastActivity } from '../../../utils/resumeActivity';
import { loadPhysicsQuestions } from '../../../utils/contentLoader';
import { isPhysicsPracticeV2 } from '../normalizePhysicsPractice';
import { stripLevelPrefix, formatMinutes, pickCheer } from '../../EnglishV2/calmPath';
import CalmShell from '../../EnglishV2/calm/CalmShell';
import CalmLevelPicker from '../../EnglishV2/calm/CalmLevelPicker';
import PhysicsStepView from './PhysicsStepView';
import {
  PHYSICS_TIER_ORDER,
  PHYSICS_TIER_COPY,
  normalizePhysicsCalm,
  buildPhysicsCalmPath,
  availableLevels,
  stepsOfLevel,
  minutesLeftIn,
  loadPhysicsProgress,
  savePhysicsProgress,
} from './physicsCalmPath';
import '../physicsV2.css';
import './physicsCalm.css';

const UNLOCK_COPY = {
  2: 'Pick the right formula every time, write “give reason” answers and solve 4-mark case studies.',
  3: 'Sign traps, hidden NCERT lines, ratio twists and graph conversions, for the last few marks.',
};

export default function PhysicsCalmStudio({ content, chapterId = 'electric-charges' }) {
  const navigate = useNavigate();
  const data = useMemo(() => normalizePhysicsCalm(content, chapterId), [content, chapterId]);
  const practiceUrl = `/subjects/physics/chapters/${chapterId}/practice`;
  const levelsAvailable = useMemo(() => availableLevels(data), [data]);

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('lumina_ev2_theme') || 'dark';
    } catch {
      return 'dark';
    }
  });
  const [progress, setProgress] = useState(() => loadPhysicsProgress(chapterId));
  const [showPicker, setShowPicker] = useState(() => !loadPhysicsProgress(chapterId).tier);
  const [stepsOpen, setStepsOpen] = useState(false);
  const [unlockEvent, setUnlockEvent] = useState(null);
  const [toast, setToast] = useState(null);
  const [hasPractice, setHasPractice] = useState(false);
  const welcomedRef = useRef(false);

  useEffect(() => {
    const loaded = loadPhysicsProgress(chapterId);
    setProgress(loaded);
    setShowPicker(!loaded.tier);
    welcomedRef.current = false;
  }, [chapterId]);

  useEffect(() => {
    let alive = true;
    loadPhysicsQuestions(chapterId)
      .then((q) => {
        if (alive) setHasPractice(isPhysicsPracticeV2(q));
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [chapterId]);

  const activeTier = progress.tier || 'weak';
  const tierLevelNum = PHYSICS_TIER_ORDER.indexOf(activeTier) + 1;
  const path = useMemo(() => buildPhysicsCalmPath(data, activeTier), [data, activeTier]);
  const safeIndex = Math.min(Math.max(0, progress.stepIndex || 0), Math.max(0, path.steps.length - 1));
  const currentStep = path.steps[safeIndex];
  const completedIds = progress.completedIds || [];
  const nextLevelNum = tierLevelNum < 3 && levelsAvailable.includes(tierLevelNum + 1) ? tierLevelNum + 1 : null;
  const chapterTitle = data?.meta?.chapter_title || 'Physics';

  useEffect(() => {
    if (!data) return;
    recordLastActivity({
      path: `/subjects/physics/chapters/${chapterId}/notes`,
      title: chapterTitle,
      section: 'Physics Study',
      detail: showPicker ? 'Guided study' : `Level ${tierLevelNum} · Step ${safeIndex + 1} of ${path.steps.length}`,
    });
  }, [data, chapterId, chapterTitle, showPicker, tierLevelNum, safeIndex, path.steps.length]);

  useEffect(() => {
    if (welcomedRef.current || showPicker || !currentStep || completedIds.length === 0) return;
    welcomedRef.current = true;
    setToast({
      id: 'welcome',
      kind: 'welcome',
      title: 'Welcome back',
      detail: `Picking up at “${currentStep.shortTitle || currentStep.friendlyTitle}”`,
      duration: 3200,
    });
  }, [showPicker, currentStep, completedIds.length]);

  const dismissToast = useCallback(() => setToast(null), []);
  const dismissUnlock = useCallback(() => setUnlockEvent(null), []);

  if (!data) return null;

  const updateProgress = (updater) => {
    setProgress((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      savePhysicsProgress(chapterId, next);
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
  const isPaper = theme === 'paper';

  const handleSelectTier = (tierId) => {
    const lvl = PHYSICS_TIER_ORDER.indexOf(tierId) + 1;
    const tierPath = buildPhysicsCalmPath(data, tierId);
    const firstOpen = tierPath.steps.findIndex((s) => !completedIds.includes(s.id));
    updateProgress((prev) => ({
      ...prev,
      tier: tierId,
      unlockedLevel: Math.max(prev.unlockedLevel || 1, lvl),
      stepIndex: prev.tier === tierId ? prev.stepIndex : Math.max(0, firstOpen),
    }));
    setShowPicker(false);
    welcomedRef.current = true;
    scrollTop();
  };

  const handleLevelUp = () => {
    if (!nextLevelNum) return;
    const targetTier = PHYSICS_TIER_ORDER[nextLevelNum - 1];
    const newPath = buildPhysicsCalmPath(data, targetTier);
    const firstNewIdx = newPath.steps.findIndex((s) => s.levelNum === nextLevelNum);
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
      tierLabel: `Level ${nextLevelNum} · ${PHYSICS_TIER_COPY[targetTier].name}`,
      subtitle: UNLOCK_COPY[nextLevelNum],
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
    const isLast = safeIndex >= path.steps.length - 1;
    const nextIndex = isLast ? Math.max(0, path.steps.findIndex((s) => !nextCompleted.includes(s.id))) : safeIndex + 1;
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
              detail: remaining > 0 ? `Nicely done. ${remaining} step${remaining === 1 ? '' : 's'} to go.` : 'Every step done.',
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
        title: 'Chapter complete',
        detail: 'Every level done. Come back to the exam-eve recap before the paper.',
        duration: 3400,
      });
    }
  };

  const handleReset = () => updateProgress((prev) => ({ ...prev, completedIds: [], stepIndex: 0 }));

  const themeButton = (
    <button type="button" className="ev2-icon-btn" onClick={toggleTheme} aria-label="Switch reading theme">
      {isPaper ? <Moon size={15} /> : <Sun size={15} />}
    </button>
  );

  /* ── Level picker ─────────────────────────────────────────────────── */
  if (showPicker) {
    const levels = PHYSICS_TIER_ORDER.map((tierId, i) => {
      const lvl = i + 1;
      const levelSteps = stepsOfLevel(data, lvl);
      const done = levelSteps.filter((s) => completedIds.includes(s.id)).length;
      const mins = minutesLeftIn(levelSteps, []);
      return {
        id: tierId,
        levelNum: lvl,
        name: PHYSICS_TIER_COPY[tierId].name,
        promise: PHYSICS_TIER_COPY[tierId].promise,
        timeLabel: levelSteps.length ? `${levelSteps.length} steps · ${lvl === 1 ? '' : '+ '}about ${formatMinutes(mins)}` : null,
        started: done > 0,
        finished: levelSteps.length > 0 && done === levelSteps.length,
        pct: levelSteps.length ? Math.round((done / levelSteps.length) * 100) : 0,
        unavailable: !levelsAvailable.includes(lvl) || levelSteps.length === 0,
      };
    });

    const l1 = data.l1 || {};
    const stats = [
      { n: (l1.must_know_definitions || l1.concepts || []).length, label: l1.must_know_definitions ? 'definitions' : 'core ideas' },
      { n: (l1.survival_formula_card || []).length, label: 'formulas' },
      { n: (l1.derivations || []).length, label: 'derivations' },
      { n: (l1.graphs || []).length, label: 'graphs' },
      { n: (l1.worked_examples || []).length, label: 'solved examples' },
    ].filter((s) => s.n > 0);

    return (
      <CalmLevelPicker
        paperTheme={isPaper}
        backTo="/subjects/physics/chapters"
        backLabel="Physics"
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
            {themeButton}
          </>
        }
        eyebrow={['Physics', data.meta.syllabus_year ? `CBSE ${data.meta.syllabus_year}` : null].filter(Boolean).join(' · ')}
        title={chapterTitle}
        heading="Your path through this chapter"
        intro="Three calm levels, each building on the last. One small step at a time, and everything you finish is saved."
        levels={levels}
        onSelect={handleSelectTier}
        note="Level 1 alone covers what most of the paper asks from this chapter. The rest is for extra marks."
      >
        {stats.length > 0 && (
          <div className="ph-picker-stats" aria-label="What Level 1 covers">
            {stats.map((s) => (
              <div key={s.label} className="ph-picker-stat">
                <span className="ph-picker-stat-n">{s.n}</span>
                <span className="ph-picker-stat-l">{s.label}</span>
              </div>
            ))}
          </div>
        )}
      </CalmLevelPicker>
    );
  }

  /* ── Guided study ─────────────────────────────────────────────────── */
  const doneInTier = path.steps.filter((s) => completedIds.includes(s.id)).length;
  const finishAction = hasPractice
    ? { tone: 'finish', long: 'Finish & practise', short: 'Practise', onClick: handleFinish }
    : { tone: 'finish', long: 'Finish chapter', short: 'Finish', onClick: handleFinish };

  return (
    <CalmShell
      paperTheme={isPaper}
      onToggleTheme={toggleTheme}
      backTo="/subjects/physics/chapters"
      backLabel="Physics"
      eyebrow="Physics · Guided study"
      title={chapterTitle}
      subtitle={data.meta.syllabus_year ? `CBSE ${data.meta.syllabus_year}` : undefined}
      levelLabel={`Level ${tierLevelNum} · ${PHYSICS_TIER_COPY[activeTier].name}`}
      stages={path.stages}
      itemsKey="steps"
      completedIds={completedIds}
      currentItemId={currentStep?.id}
      currentItemIndex={safeIndex}
      currentStageId={currentStep?.stageId}
      currentLevelNum={currentStep?.levelNum || 1}
      maxUnlockedLevelNum={Math.max(progress.unlockedLevel || 1, tierLevelNum)}
      onSelectIndex={handleSelectStep}
      onChangeLevel={() => setShowPicker(true)}
      onReset={handleReset}
      progressDone={doneInTier}
      progressTotal={path.steps.length}
      minutesLeft={minutesLeftIn(path.steps, completedIds)}
      actions={hasPractice ? [{ key: 'practice', label: 'Practice', icon: PenTool, to: practiceUrl, emphasis: true }] : []}
      stepsOpen={stepsOpen}
      onStepsOpenChange={setStepsOpen}
      sheetTitle={`Level ${tierLevelNum} · ${PHYSICS_TIER_COPY[activeTier].name}`}
      toast={toast}
      onToastDone={dismissToast}
      unlockEvent={unlockEvent}
      onUnlockDismiss={dismissUnlock}
    >
      <PhysicsStepView
        step={currentStep}
        stepIndex={safeIndex}
        path={path}
        data={data}
        completedIds={completedIds}
        nextLevelNum={nextLevelNum}
        finishAction={finishAction}
        onPrev={() => handleSelectStep(Math.max(0, safeIndex - 1))}
        onCompleteAndNext={handleCompleteAndNext}
        onLevelUp={handleLevelUp}
        onOpenSteps={() => setStepsOpen(true)}
      />
    </CalmShell>
  );
}
