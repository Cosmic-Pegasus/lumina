import React, { useState, useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Zap,
  Sun,
  Moon,
  Maximize2,
  Minimize2,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  ListChecks,
  PenTool,
} from 'lucide-react';
import './englishV2.css';
import { hasEnglishPracticeAvailable } from '../../utils/contentLoader';
import { recordLastActivity } from '../../utils/resumeActivity';
import { normalizeEnglishV2 } from './normalizeEnglishV2';
import { buildGuidedPath, TIER_PROFILES } from './guidedCurriculum';
import GuidedOnboarding from './views/GuidedOnboarding';
import GuidedPlayerView from './views/GuidedPlayerView';
import RapidRevisionView from './views/RapidRevisionView';
import JourneySidebar, { MobileJourneySheet } from './components/JourneySidebar';
import LevelUnlockOverlay from './components/LevelUnlockOverlay';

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

  // Primary mode: 'guided' (step-by-step path) | 'revision' (1-Min Recap)
  const [mode, setMode] = useState(saved.mode === 'revision' ? 'revision' : 'guided');
  const [guidedTier, setGuidedTier] = useState(saved.guidedTier || null); // 'weak' | 'moderate' | 'topper' | null
  const [stepByTier, setStepByTier] = useState(saved.stepByTier || { weak: 0, moderate: 0, topper: 0 });
  const [completedSteps, setCompletedSteps] = useState(Array.isArray(saved.completedSteps) ? saved.completedSteps : []);

  // Theme & focus
  const [paperTheme, setPaperTheme] = useState(Boolean(saved.paperTheme));
  const [zenMode, setZenMode] = useState(false);
  const [mobileStepsOpen, setMobileStepsOpen] = useState(false);
  const [unlockEvent, setUnlockEvent] = useState(null);

  // Saved state helpers
  const [completedScenes, setCompletedScenes] = useState(Array.isArray(saved.completedScenes) ? saved.completedScenes : []);
  const [checkedCriteria, setCheckedCriteria] = useState(Array.isArray(saved.checkedCriteria) ? saved.checkedCriteria : []);

  const guidedPath = useMemo(
    () => buildGuidedPath(data, guidedTier || 'weak'),
    [data, guidedTier]
  );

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

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable;
      if (inInput) return;

      if (e.key === 'Escape') {
        if (mobileStepsOpen) setMobileStepsOpen(false);
        else if (zenMode) setZenMode(false);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileStepsOpen, zenMode]);

  if (!data) return null;

  const { meta } = data;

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
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteAndNext = () => {
    const activeStep = guidedPath.steps[currentStepIndex];
    if (activeStep && !completedSteps.includes(activeStep.id)) {
      setCompletedSteps((prev) => [...prev, activeStep.id]);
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

  const toggleCriterion = (id) => {
    setCheckedCriteria((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  // Onboarding Screen when in guided mode and no tier chosen yet
  if (mode === 'guided' && !guidedTier) {
    return (
      <div className={`ev2-root is-zen ${paperTheme ? 'is-paper' : ''}`} style={{ display: 'block' }}>
        <GuidedOnboarding
          data={data}
          practiceUrl={practiceUrl}
          onSelectTier={handleSelectTier}
          onOpenLibrary={openRecap}
        />
      </div>
    );
  }

  const activeTierProfile = TIER_PROFILES[guidedTier || 'weak'];
  const currentStep = guidedPath.steps[currentStepIndex];
  const guidedDoneInTier = guidedPath.steps.filter((s) => completedSteps.includes(s.id)).length;
  const guidedPct = guidedPath.steps.length
    ? Math.round((guidedDoneInTier / guidedPath.steps.length) * 100)
    : 0;

  const topbarTitle = mode === 'revision' ? '1-Min Exam Recap' : activeTierProfile.name;
  const topbarSub =
    mode === 'revision'
      ? `${meta.chapter_title} · Rapid Revision`
      : `Step ${currentStepIndex + 1} of ${guidedPath.steps.length} · ${currentStep?.stageLabel || ''}`;

  return (
    <div className={`ev2-root ${paperTheme ? 'is-paper' : ''} ${zenMode ? 'is-zen' : ''}`}>
      {/* Left Navigation Rail */}
      {!zenMode && (
        <JourneySidebar
          backTo={`/subjects/english/literature?book=${meta.book || 'Vistas'}`}
          backLabel={meta.book || 'Literature'}
          eyebrow={`${meta.book} · ${meta.genre ? meta.genre.charAt(0).toUpperCase() + meta.genre.slice(1) : 'Prose'}`}
          title={meta.chapter_title}
          subtitle={meta.author_or_poet}
          maxUnlockedLevelNum={activeTierProfile.levelNum}
          currentLevelNum={currentStep?.levelNum || activeTierProfile.levelNum}
          currentStageId={currentStep?.stageId}
          currentItemIndex={currentStepIndex}
          stages={guidedPath.stages}
          itemsKey="steps"
          completedIds={completedSteps}
          onSelectIndex={(idx) => {
            setMode('guided');
            setStepForCurrentTier(idx);
          }}
          onChangeLevel={() => {
            setMode('guided');
            setGuidedTier(null);
          }}
          progressDone={guidedDoneInTier}
          progressTotal={guidedPath.steps.length}
          progressPct={guidedPct}
        />
      )}

      {/* Main Content Shell */}
      <div className="ev2-main">
        <header className="ev2-topbar">
          <div className="ev2-topbar-left">
            <Link
              to={`/subjects/english/literature?book=${meta.book || 'Vistas'}`}
              className="ev2-ctrl-btn ev2-mobile-only"
              style={{ width: 32, padding: 0, justifyContent: 'center' }}
              aria-label={`Back to ${meta.book || 'Literature'}`}
            >
              <ArrowLeft size={15} />
            </Link>
            {zenMode && (
              <button
                type="button"
                className="ev2-ctrl-btn"
                onClick={() => setZenMode(false)}
                title="Show sidebar"
              >
                <Minimize2 size={14} />
                <span>Show Sidebar</span>
              </button>
            )}
            <span className="ev2-topbar-crumb">{topbarTitle}</span>
            <span className="ev2-topbar-sub">· {topbarSub}</span>
          </div>

          <div className="ev2-topbar-actions">
            {mode === 'revision' && (
              <button
                type="button"
                className="ev2-ctrl-btn"
                onClick={() => setMode('guided')}
              >
                <ArrowLeft size={13} />
                <span>Step-by-Step</span>
              </button>
            )}

            {mode === 'guided' && (
              <button
                type="button"
                className="ev2-ctrl-btn ev2-mobile-only"
                onClick={() => setGuidedTier(null)}
                title="Switch level"
              >
                <SlidersHorizontal size={13} />
                <span>{activeTierProfile.shortName}</span>
              </button>
            )}

            {mode === 'guided' && (
              <button
                type="button"
                className="ev2-ctrl-btn hidden sm:inline-flex"
                onClick={openRecap}
                title="1-Minute Exam Recap"
              >
                <Zap size={14} />
                <span>1-Min Recap</span>
              </button>
            )}

            {practiceUrl && (
              <Link
                to={`${practiceUrl}?level=${guidedTier || 'weak'}`}
                className="ev2-practice-btn"
                title="Practice questions for this level"
              >
                <PenTool size={14} />
                <span>Practice</span>
              </Link>
            )}

            <button
              type="button"
              className="ev2-ctrl-btn"
              onClick={() => setPaperTheme((p) => !p)}
              title={paperTheme ? 'Switch to Night reading' : 'Switch to Day reading'}
            >
              {paperTheme ? <Moon size={14} /> : <Sun size={14} />}
              <span className="hidden sm:inline">{paperTheme ? 'Night' : 'Day'}</span>
            </button>

            <button
              type="button"
              className={`ev2-ctrl-btn ${zenMode ? 'is-active' : ''}`}
              onClick={() => setZenMode((z) => !z)}
              title="Hide sidebar for distraction-free reading"
            >
              {zenMode ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              <span className="hidden sm:inline">{zenMode ? 'Exit Full' : 'Focus'}</span>
            </button>
          </div>
        </header>

        <main className="ev2-canvas">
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
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      {!zenMode && (
        mode === 'revision' ? (
          <nav className="ev2-mobile-bar" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }} aria-label="Mobile recap controls">
            <button
              type="button"
              className="ev2-mobile-tab is-active"
              onClick={() => setMode('guided')}
            >
              <ArrowLeft size={18} />
              <span>Back to Study</span>
            </button>
            {practiceUrl && (
              <Link
                to={`${practiceUrl}?level=${guidedTier || 'weak'}`}
                className="ev2-mobile-tab"
                style={{ textDecoration: 'none' }}
              >
                <PenTool size={18} />
                <span>Practice</span>
              </Link>
            )}
          </nav>
        ) : (
          <nav className="ev2-mobile-bar" style={{ gridTemplateColumns: 'repeat(3, 1fr)' }} aria-label="Mobile guided controls">
            <button
              type="button"
              className="ev2-mobile-tab"
              disabled={currentStepIndex === 0}
              onClick={() => setStepForCurrentTier(currentStepIndex - 1)}
            >
              <ChevronLeft size={18} />
              <span>Prev</span>
            </button>

            <button
              type="button"
              className="ev2-mobile-tab"
              onClick={() => setMobileStepsOpen(true)}
            >
              <ListChecks size={18} />
              <span>Steps ({currentStepIndex + 1}/{guidedPath.steps.length})</span>
            </button>

            {currentStepIndex < guidedPath.steps.length - 1 ? (
              <button
                type="button"
                className="ev2-mobile-tab is-active"
                onClick={handleCompleteAndNext}
              >
                <ChevronRight size={18} />
                <span>Next</span>
              </button>
            ) : activeTierProfile.nextTier ? (
              (() => {
                const unfinished = guidedPath.steps
                  .slice(0, Math.max(0, guidedPath.steps.length - 1))
                  .filter((s) => !completedSteps.includes(s.id));
                return unfinished.length === 0 ? (
                  <button
                    type="button"
                    className="ev2-mobile-tab is-active"
                    onClick={() => handleLevelUp(activeTierProfile.nextTier)}
                  >
                    <ChevronRight size={18} />
                    <span>Level Up</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    className="ev2-mobile-tab is-active"
                    onClick={() => setStepForCurrentTier(unfinished[0].index)}
                  >
                    <ChevronRight size={18} />
                    <span>{unfinished.length} Left</span>
                  </button>
                );
              })()
            ) : (
              <button
                type="button"
                className="ev2-mobile-tab is-active"
                onClick={openRecap}
              >
                <Zap size={18} />
                <span>Morning Card</span>
              </button>
            )}
          </nav>
        )
      )}

      {/* Mobile Guided Steps Sheet */}
      <MobileJourneySheet
        isOpen={mobileStepsOpen}
        onClose={() => setMobileStepsOpen(false)}
        title={activeTierProfile.name}
        maxUnlockedLevelNum={activeTierProfile.levelNum}
        currentLevelNum={currentStep?.levelNum || activeTierProfile.levelNum}
        currentStageId={currentStep?.stageId}
        currentItemIndex={currentStepIndex}
        stages={guidedPath.stages}
        itemsKey="steps"
        completedIds={completedSteps}
        onSelectIndex={(idx) => {
          setMode('guided');
          setStepForCurrentTier(idx);
        }}
        onChangeLevel={() => {
          setMode('guided');
          setGuidedTier(null);
        }}
        progressDone={guidedDoneInTier}
        progressTotal={guidedPath.steps.length}
        progressPct={guidedPct}
      />

      <LevelUnlockOverlay unlockEvent={unlockEvent} onDismiss={() => setUnlockEvent(null)} />
    </div>
  );
}
