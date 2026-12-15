import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Zap, PenTool } from 'lucide-react';
import { useReducedMotion } from 'framer-motion';
import './englishV2.css';
import './calmPath.css';
import { hasEnglishPracticeAvailable } from '../../utils/contentLoader';
import { recordLastActivity } from '../../utils/resumeActivity';
import { normalizeEnglishV2 } from './normalizeEnglishV2';
import { buildGuidedPath, TIER_PROFILES } from './guidedCurriculum';
import { estimatePathMinutes, friendlyStepTitle, locateStep, pickCheer, stripLevelPrefix } from './calmPath';
import GuidedOnboarding from './views/GuidedOnboarding';
import GuidedPlayerView from './views/GuidedPlayerView';
import RapidRevisionView from './views/RapidRevisionView';
import CalmShell from './calm/CalmShell';

function loadSavedState(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function EnglishV2Renderer({ content }) {
  const { chapterId = 'the-third-level' } = useParams();
  const hasPractice = hasEnglishPracticeAvailable(chapterId);
  const practiceUrl = hasPractice ? `/subjects/english/chapters/${chapterId}/practice` : null;
  const data = useMemo(() => normalizeEnglishV2(content), [content]);
  const storageKey = data ? `lumina-ev3-${data.unitId}` : 'lumina-ev3-default';
  const saved = useMemo(() => loadSavedState(storageKey), [storageKey]);
  const reduceMotion = useReducedMotion();

  // Primary mode: 'guided' (step-by-step path) | 'revision' (1-Min Recap)
  const [mode, setMode] = useState(saved.mode === 'revision' ? 'revision' : 'guided');
  const [guidedTier, setGuidedTier] = useState(saved.guidedTier || null); // 'weak' | 'moderate' | 'topper' | null
  const [stepByTier, setStepByTier] = useState(saved.stepByTier || { weak: 0, moderate: 0, topper: 0 });
  const [completedSteps, setCompletedSteps] = useState(Array.isArray(saved.completedSteps) ? saved.completedSteps : []);

  // Theme & focus
  const [paperTheme, setPaperTheme] = useState(Boolean(saved.paperTheme));
  const [mobileStepsOpen, setMobileStepsOpen] = useState(false);
  const [unlockEvent, setUnlockEvent] = useState(null);
  const [toast, setToast] = useState(null);

  // Saved state helpers
  const [completedScenes, setCompletedScenes] = useState(Array.isArray(saved.completedScenes) ? saved.completedScenes : []);
  const [checkedCriteria, setCheckedCriteria] = useState(Array.isArray(saved.checkedCriteria) ? saved.checkedCriteria : []);

  const guidedPath = useMemo(() => buildGuidedPath(data, guidedTier || 'weak'), [data, guidedTier]);

  const currentStepIndex = guidedTier ? stepByTier[guidedTier] || 0 : 0;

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
      detail: `Picking up at “${friendlyStepTitle(step)}”`,
      duration: 3200,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const dismissToast = useCallback(() => setToast(null), []);
  const dismissUnlock = useCallback(() => setUnlockEvent(null), []);

  if (!data) return null;

  const { meta } = data;
  const backTo = `/subjects/english/literature?book=${meta.book || 'Vistas'}`;

  // Guided handlers
  const handleSelectTier = (tierId) => {
    setGuidedTier(tierId);
    setMode('guided');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setStepForCurrentTier = (nextIdx) => {
    if (!guidedTier) return;
    const clamped = Math.min(Math.max(0, nextIdx), Math.max(0, guidedPath.steps.length - 1));
    setStepByTier((prev) => ({ ...prev, [guidedTier]: clamped }));
    window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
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
              title: `${stripLevelPrefix(stage.label)} complete`,
              detail: remaining > 1 ? `Lovely. ${remaining} steps to go in this level.` : 'Almost there. One last check.',
              duration: 2600,
            }
          : {
              id: Date.now(),
              kind: 'check',
              title: pickCheer(nextCompleted.length),
              detail: remaining > 0 ? `${remaining} step${remaining === 1 ? '' : 's'} to go` : 'Level complete',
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
    if (nextProfile) {
      setUnlockEvent({
        id: Date.now(),
        levelNum: nextProfile.levelNum,
        title: `Level ${nextProfile.levelNum} Unlocked`,
        tierLabel: nextProfile.name,
        subtitle:
          nextProfile.levelNum === 2
            ? 'Character arcs, poetic craft, and CBSE answer templates are now ready.'
            : 'Cross-chapter synthesis, top-mark phrasing, and examiner polish are now ready.',
        mode: 'study',
      });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openRecap = () => {
    setMode('revision');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const changeLevel = () => {
    setMode('guided');
    setGuidedTier(null);
  };

  const toggleCriterion = (id) => {
    setCheckedCriteria((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  // Onboarding Screen when in guided mode and no tier chosen yet
  if (mode === 'guided' && !guidedTier) {
    return (
      <GuidedOnboarding
        data={data}
        practiceUrl={practiceUrl}
        completedSteps={completedSteps}
        paperTheme={paperTheme}
        onSelectTier={handleSelectTier}
        onOpenLibrary={openRecap}
      />
    );
  }

  const activeTierProfile = TIER_PROFILES[guidedTier || 'weak'];
  const currentStep = guidedPath.steps[currentStepIndex];
  const guidedDoneInTier = guidedPath.steps.filter((s) => completedSteps.includes(s.id)).length;
  const guidedPct = guidedPath.steps.length ? Math.round((guidedDoneInTier / guidedPath.steps.length) * 100) : 0;
  const minutesLeft = estimatePathMinutes(guidedPath.steps, data, completedSteps);
  const levelLabel = mode === 'revision' ? '1-Min Recap' : activeTierProfile.name;

  const shellActions = [
    mode === 'revision'
      ? { key: 'back', label: 'Back to path', icon: ArrowLeft, onClick: () => setMode('guided') }
      : { key: 'recap', label: '1-Min Recap', icon: Zap, onClick: openRecap },
    practiceUrl && { key: 'practice', label: 'Practice', icon: PenTool, to: `${practiceUrl}?level=${guidedTier || 'weak'}`, emphasis: true },
  ].filter(Boolean);

  return (
    <>
      <CalmShell
        paperTheme={paperTheme}
        onToggleTheme={() => setPaperTheme((p) => !p)}
        backTo={backTo}
        backLabel={meta.book || 'Literature'}
        eyebrow={`${meta.book} · ${meta.genre ? meta.genre.charAt(0).toUpperCase() + meta.genre.slice(1) : 'Prose'}`}
        title={meta.chapter_title}
        subtitle={meta.author_or_poet}
        levelLabel={levelLabel}
        stages={guidedPath.stages}
        itemsKey="steps"
        completedIds={completedSteps}
        currentItemId={currentStep?.id}
        currentItemIndex={mode === 'guided' ? currentStepIndex : -1}
        currentStageId={mode === 'guided' ? currentStep?.stageId : null}
        currentLevelNum={currentStep?.levelNum || activeTierProfile.levelNum}
        maxUnlockedLevelNum={activeTierProfile.levelNum}
        onSelectIndex={(idx) => {
          setMode('guided');
          setStepForCurrentTier(idx);
        }}
        onChangeLevel={changeLevel}
        progressDone={guidedDoneInTier}
        progressTotal={guidedPath.steps.length}
        minutesLeft={minutesLeft}
        showPath={mode === 'guided'}
        actions={shellActions}
        stepsOpen={mobileStepsOpen}
        onStepsOpenChange={setMobileStepsOpen}
        sheetTitle={activeTierProfile.name}
        toast={toast}
        onToastDone={dismissToast}
        unlockEvent={unlockEvent}
        onUnlockDismiss={dismissUnlock}
      >
        {mode === 'revision' ? (
          <RapidRevisionView
            data={data}
            checkedCriteria={checkedCriteria}
            onToggleCriterion={toggleCriterion}
            onResetChecklist={() => setCheckedCriteria([])}
          />
        ) : (
          <GuidedPlayerView
            data={data}
            path={guidedPath}
            practiceUrl={practiceUrl}
            stepIndex={currentStepIndex}
            completedSteps={completedSteps}
            checkedCriteria={checkedCriteria}
            onPrevStep={() => setStepForCurrentTier(currentStepIndex - 1)}
            onJumpToStep={setStepForCurrentTier}
            onCompleteAndNext={handleCompleteAndNext}
            onLevelUp={handleLevelUp}
            onToggleCriterion={toggleCriterion}
            onOpenLibrary={openRecap}
            onOpenSteps={() => setMobileStepsOpen(true)}
          />
        )}
      </CalmShell>

      {/* Phone bar while in the recap */}
      {mode === 'revision' && (
        <div className={`ev2-root ${paperTheme ? 'is-paper' : ''}`} style={{ minHeight: 0, display: 'contents' }}>
          <nav className="ev2-mobile-bar" style={{ gridTemplateColumns: practiceUrl ? 'repeat(2, 1fr)' : '1fr' }} aria-label="Recap controls">
            <button type="button" className="ev2-mobile-tab is-active" onClick={() => setMode('guided')}>
              <ArrowLeft size={18} />
              <span>Back to path</span>
            </button>
            {practiceUrl && (
              <Link to={`${practiceUrl}?level=${guidedTier || 'weak'}`} className="ev2-mobile-tab" style={{ textDecoration: 'none' }}>
                <PenTool size={18} />
                <span>Practice</span>
              </Link>
            )}
          </nav>
        </div>
      )}
    </>
  );
}
