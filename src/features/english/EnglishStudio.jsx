import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { PenLine, Timer } from 'lucide-react';
import useSiteTheme from '../../components/useSiteTheme';
import { hasContent } from '../../utils/content';
import { recordLastActivity } from '../../utils/resumeActivity';
import { normalizeEnglish } from './normalizeEnglish';
import { buildGuidedPath, TIER_PROFILES } from './guidedCurriculum';
import { estimatePathMinutes, friendlyStepTitle, locateStep, pickCheer } from '../lesson/path';
import Lesson, { Bar, go } from '../guided/Lesson';
import ChapterStart from './views/ChapterStart';
import ChapterStep from './views/ChapterStep';
import Recap from './views/Recap';

function loadSavedState(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function GuidedLesson({ content, chapterId }) {
  const hasPractice = hasContent('english', chapterId, 'practice');
  const practiceUrl = hasPractice ? `/subjects/english/chapters/${chapterId}/practice` : null;
  const data = useMemo(() => normalizeEnglish(content), [content]);
  const storageKey = data ? `lumina-ev3-${data.unitId}` : 'lumina-ev3-default';
  const saved = useMemo(() => loadSavedState(storageKey), [storageKey]);

  // Primary mode: 'guided' (step-by-step path) | 'revision' (1-Min Recap)
  const [mode, setMode] = useState(saved.mode === 'revision' ? 'revision' : 'guided');
  const [guidedTier, setGuidedTier] = useState(saved.guidedTier || null); // 'weak' | 'moderate' | 'topper' | null
  const [stepByTier, setStepByTier] = useState(saved.stepByTier || { weak: 0, moderate: 0, topper: 0 });
  const [completedSteps, setCompletedSteps] = useState(Array.isArray(saved.completedSteps) ? saved.completedSteps : []);

  const [siteTheme] = useSiteTheme();
  const paperTheme = siteTheme === 'paper';
  const [stepsOpen, setStepsOpen] = useState(false);
  const [toast, setToast] = useState(null);

  // Saved state helpers
  const [completedScenes, setCompletedScenes] = useState(Array.isArray(saved.completedScenes) ? saved.completedScenes : []);
  const [checkedCriteria, setCheckedCriteria] = useState(Array.isArray(saved.checkedCriteria) ? saved.checkedCriteria : []);

  const guidedPath = useMemo(() => buildGuidedPath(data, guidedTier || 'weak'), [data, guidedTier]);

  // clamped, as a chapter may have fewer steps than when it was last open
  const currentStepIndex = guidedTier ? Math.min(Math.max(0, stepByTier[guidedTier] || 0), guidedPath.steps.length - 1) : 0;

  // Persist system progress & record resume activity
  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          mode,
          guidedTier,
          stepByTier,
          completedSteps,
          paperTheme,
          completedScenes,
          checkedCriteria,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [storageKey, mode, guidedTier, stepByTier, completedSteps, paperTheme, completedScenes, checkedCriteria]);

  useEffect(() => {
    if (!data?.meta?.chapter_title) return;
    const tierInfo = guidedTier ? TIER_PROFILES[guidedTier] : null;
    recordLastActivity({
      path: `/subjects/english/chapters/${chapterId}/notes`,
      title: data.meta.chapter_title,
      section: 'Literature Study',
      detail:
        mode === 'revision'
          ? '1-Min Exam Recap'
          : tierInfo
          ? `${tierInfo.shortName} · Step ${currentStepIndex + 1} of ${guidedPath.steps.length}`
          : `${data.meta.book || 'English'} · Guided Study`,
    });
  }, [data, chapterId, guidedTier, currentStepIndex, guidedPath.steps.length, mode]);

  // "Welcome back" when a student returns mid-level, so they instantly know where they are
  const welcomedRef = useRef(false);
  useEffect(() => {
    if (welcomedRef.current || !data) return;
    welcomedRef.current = true;
    if (mode !== 'guided' || !guidedTier || completedSteps.length === 0) return;
    const step = guidedPath.steps[currentStepIndex];
    if (!step) return;
    setToast({
      id: 'welcome',
      kind: 'welcome',
      title: 'Welcome back',
      detail: `you were at “${friendlyStepTitle(step)}”`,
      duration: 3200,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const dismissToast = useCallback(() => setToast(null), []);

  if (!data) throw new Error('This lesson is not in the format the app reads.');

  const { meta } = data;
  const backTo = '/subjects/english/dashboard';

  // Guided handlers
  const handleSelectTier = (tierId) => {
    if (!stepByTier[tierId]) {
      // a level opened for the first time starts at the first step not done yet
      const first = buildGuidedPath(data, tierId).steps.findIndex((s) => !completedSteps.includes(s.id));
      setStepByTier((prev) => ({ ...prev, [tierId]: Math.max(0, first) }));
    }
    setGuidedTier(tierId);
    setMode('guided');
  };

  const setStepForCurrentTier = (nextIdx) => {
    if (!guidedTier) return;
    const clamped = Math.min(Math.max(0, nextIdx), Math.max(0, guidedPath.steps.length - 1));
    setStepByTier((prev) => ({ ...prev, [guidedTier]: clamped }));
  };

  const handleCompleteAndNext = () => {
    const activeStep = guidedPath.steps[currentStepIndex];
    const wasDone = activeStep && completedSteps.includes(activeStep.id);
    if (activeStep && !wasDone) {
      const nextCompleted = [...completedSteps, activeStep.id];
      setCompletedSteps(nextCompleted);

      // Gentle acknowledgement: stage milestone, or a quick "done · n to go"
      const { stage } = locateStep(guidedPath, activeStep);
      const stageDone = stage && stage.steps.every((s) => nextCompleted.includes(s.id));
      const remaining = guidedPath.steps.filter((s) => !nextCompleted.includes(s.id)).length;
      setToast(
        stageDone && stage.steps.length > 1
          ? {
              id: Date.now(),
              kind: 'milestone',
              title: 'That part is done',
              detail: remaining > 1 ? `${remaining} steps to go` : 'one last check',
              duration: 2600,
            }
          : {
              id: Date.now(),
              kind: 'check',
              title: pickCheer(nextCompleted.length),
              detail: remaining > 0 ? `${remaining} step${remaining === 1 ? '' : 's'} to go` : 'level complete',
            }
      );
    }
    if (activeStep?.scene?.scene_id && !completedScenes.includes(activeStep.scene.scene_id)) {
      setCompletedScenes((prev) => [...prev, activeStep.scene.scene_id]);
    }
    setStepForCurrentTier(currentStepIndex + 1);
  };

  const handleLevelUp = (nextTierId) => {
    const activeStep = guidedPath.steps[currentStepIndex];
    if (activeStep && !completedSteps.includes(activeStep.id)) {
      setCompletedSteps((prev) => [...prev, activeStep.id]);
    }
    const nextPath = buildGuidedPath(data, nextTierId);
    const nextProfile = TIER_PROFILES[nextTierId];
    const startAt = nextPath.levelStartIndex?.[nextTierId];
    setGuidedTier(nextTierId);
    setMode('guided');
    setStepByTier((prev) => ({
      ...prev,
      [nextTierId]: typeof startAt === 'number' && startAt >= 0 ? startAt : 0,
    }));
    setToast({ id: Date.now(), title: `Level ${nextProfile.levelNum} is open.`, duration: 3200 });
  };

  const openRecap = (from) => go('out', () => setMode('revision'), from);
  const closeRecap = (from) => go('in', () => setMode('guided'), from);

  const changeLevel = () => {
    setMode('guided');
    setGuidedTier(null);
  };

  const toggleCriterion = (id) => {
    setCheckedCriteria((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  if (mode === 'guided' && !guidedTier) {
    return <ChapterStart data={data} content={content} drawing={chapterId} practiceUrl={practiceUrl} completedSteps={completedSteps} onSelectTier={handleSelectTier} onOpenRecap={() => openRecap()} />;
  }

  const activeTierProfile = TIER_PROFILES[guidedTier || 'weak'];
  const currentStep = guidedPath.steps[currentStepIndex];
  const inRecap = mode === 'revision';

  return (
    <Lesson
      title={meta.chapter_title}
      about={meta.author_or_poet}
      level={activeTierProfile.name.replace(' · ', ', ')}
      backTo={backTo}
      backLabel={meta.book || 'English'}
      stages={guidedPath.stages}
      completedIds={completedSteps}
      currentItemId={currentStep?.id}
      minutesLeft={estimatePathMinutes(guidedPath.steps, data, completedSteps)}
      showPath={!inRecap}
      onSelectIndex={setStepForCurrentTier}
      onChangeLevel={changeLevel}
      actions={[
        !inRecap && { key: 'recap', label: 'One-minute recap', icon: Timer, onClick: () => openRecap() },
        practiceUrl && { key: 'practice', label: 'Practice', icon: PenLine, to: `${practiceUrl}?level=${guidedTier || 'weak'}` },
      ].filter(Boolean)}
      stepsOpen={stepsOpen}
      onStepsOpenChange={setStepsOpen}
      toast={toast}
      onToastDone={dismissToast}
    >
      {inRecap ? (
        <>
          <Recap data={data} checked={checkedCriteria} onToggle={toggleCriterion} onReset={() => setCheckedCriteria([])} />
          <Bar onBack={closeRecap} backLabel="Close" mid="" primary={{ long: guidedTier ? 'Back to the lesson' : 'Choose a level', tone: 'next', onClick: closeRecap }} />
        </>
      ) : (
        <ChapterStep
          key={currentStep.id}
          data={data}
          path={guidedPath}
          practiceUrl={practiceUrl}
          step={currentStep}
          completedSteps={completedSteps}
          checkedCriteria={checkedCriteria}
          onJump={(index, from) => go(index > currentStepIndex ? 1 : -1, () => setStepForCurrentTier(index), from)}
          onNext={(from) => go(1, handleCompleteAndNext, from)}
          onLevelUp={(from) => go(1, () => handleLevelUp(activeTierProfile.nextTier), from)}
          onToggleCriterion={toggleCriterion}
          onFinish={(from) => go('out', () => {
            if (!completedSteps.includes(currentStep.id)) setCompletedSteps([...completedSteps, currentStep.id]);
            setMode('revision');
          }, from)}
        />
      )}
    </Lesson>
  );
}

export default function EnglishStudio(props) {
  return <GuidedLesson {...props} />;
}
