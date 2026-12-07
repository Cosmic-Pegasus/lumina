import React, { useState, useEffect, useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Compass,
  BookOpen,
  Users,
  GraduationCap,
  Zap,
  Sun,
  Moon,
  Maximize2,
  Minimize2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  SlidersHorizontal,
  ListChecks,
  X,
  PenTool,
  Lock,
} from 'lucide-react';
import './englishV2.css';
import { hasEnglishPracticeAvailable } from '../../utils/contentLoader';
import { normalizeEnglishV2, LENS_OPTIONS } from './normalizeEnglishV2';
import { buildGuidedPath, TIER_PROFILES } from './guidedCurriculum';
import GuidedOnboarding from './views/GuidedOnboarding';
import GuidedPlayerView from './views/GuidedPlayerView';
import OverviewView from './views/OverviewView';
import StoryReaderView from './views/StoryReaderView';
import CharactersCraftView from './views/CharactersCraftView';
import ExamPlaybookView from './views/ExamPlaybookView';
import RapidRevisionView from './views/RapidRevisionView';
import QuickJumpModal from './components/QuickJumpModal';
import CraftPeekDrawer from './components/CraftPeekDrawer';
import JourneySidebar, { MobileJourneySheet } from './components/JourneySidebar';

const LIBRARY_NAV = [
  { id: 'overview', label: 'Chapter Summary', icon: Compass },
  { id: 'story', label: 'Story Scene-by-Scene', icon: BookOpen },
  { id: 'craft', label: 'Characters & Words', icon: Users },
  { id: 'playbook', label: 'Exam Answers', icon: GraduationCap },
  { id: 'revision', label: '1-Min Recap', icon: Zap },
];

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

  // Primary system mode: 'guided' (default step-by-step system) | 'library' (open reference)
  const [mode, setMode] = useState(saved.mode || 'guided');
  const [guidedTier, setGuidedTier] = useState(saved.guidedTier || null); // 'weak' | 'moderate' | 'topper' | null
  const [stepByTier, setStepByTier] = useState(saved.stepByTier || { weak: 0, moderate: 0, topper: 0 });
  const [completedSteps, setCompletedSteps] = useState(Array.isArray(saved.completedSteps) ? saved.completedSteps : []);

  // Theme & focus
  const [paperTheme, setPaperTheme] = useState(Boolean(saved.paperTheme));
  const [zenMode, setZenMode] = useState(false);
  const [mobileStepsOpen, setMobileStepsOpen] = useState(false);

  // Library mode state
  const [activeView, setActiveView] = useState('overview');
  const [lens, setLens] = useState(saved.lens || 'topper');
  const [activeSceneIndex, setActiveSceneIndex] = useState(0);
  const [activeFactIndex, setActiveFactIndex] = useState(0);
  const [craftTarget, setCraftTarget] = useState({ subTab: 'characters', itemIndex: 0, wordsTab: 'power' });
  const [playbookTarget, setPlaybookTarget] = useState({ tab: 'asks', itemIndex: 0 });
  const [completedScenes, setCompletedScenes] = useState(Array.isArray(saved.completedScenes) ? saved.completedScenes : []);
  const [checkedCriteria, setCheckedCriteria] = useState(Array.isArray(saved.checkedCriteria) ? saved.checkedCriteria : []);

  // Overlays
  const [peekTarget, setPeekTarget] = useState(null);

  const guidedPath = useMemo(
    () => buildGuidedPath(data, guidedTier || 'weak'),
    [data, guidedTier]
  );

  const currentStepIndex = guidedTier ? stepByTier[guidedTier] || 0 : 0;

  // Persist system progress
  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          mode,
          guidedTier,
          stepByTier,
          completedSteps,
          lens,
          paperTheme,
          completedScenes,
          checkedCriteria,
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [storageKey, mode, guidedTier, stepByTier, completedSteps, lens, paperTheme, completedScenes, checkedCriteria]);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || e.target?.isContentEditable;
      if (inInput) return;

      if (e.key === 'Escape') {
        if (peekTarget) setPeekTarget(null);
        else if (mobileStepsOpen) setMobileStepsOpen(false);
        else if (zenMode) setZenMode(false);
        return;
      }

      if (mode === 'library' && activeView === 'story' && !peekTarget && data?.walkthrough?.length) {
        if (e.key === 'ArrowRight') {
          setActiveSceneIndex((idx) => Math.min(idx + 1, data.walkthrough.length - 1));
        } else if (e.key === 'ArrowLeft') {
          setActiveSceneIndex((idx) => Math.max(idx - 1, 0));
        }
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mode, activeView, peekTarget, mobileStepsOpen, zenMode, data]);

  if (!data) return null;

  const { meta, walkthrough } = data;

  // Guided handlers
  const handleSelectTier = (tierId) => {
    setGuidedTier(tierId);
    setMode('guided');
    setLens(tierId);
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
    const startAt = nextPath.levelStartIndex?.[nextTierId];
    setGuidedTier(nextTierId);
    setLens(nextTierId);
    setStepByTier((prev) => ({
      ...prev,
      [nextTierId]: typeof startAt === 'number' && startAt >= 0 ? startAt : 0,
    }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Library handlers
  const switchView = (viewId = 'overview') => {
    setMode('library');
    setActiveView(viewId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const jumpToSceneById = (sceneId) => {
    const idx = (walkthrough || []).findIndex((s) => s.scene_id === sceneId);
    if (idx >= 0) {
      setActiveSceneIndex(idx);
      switchView('story');
    }
  };

  const handleQuickJumpSelect = (target) => {
    if (!target) return;
    setMode('library');
    if (target.view === 'story') {
      setActiveSceneIndex(target.sceneIndex ?? 0);
      switchView('story');
    } else if (target.view === 'craft') {
      setCraftTarget({
        subTab: target.subTab || 'characters',
        itemIndex: target.itemIndex ?? 0,
        wordsTab: target.wordsTab || 'power',
      });
      switchView('craft');
    } else if (target.view === 'playbook') {
      setPlaybookTarget({
        tab: target.playbookTab || 'asks',
        itemIndex: target.itemIndex ?? 0,
      });
      switchView('playbook');
    } else if (target.view === 'overview') {
      if (typeof target.factIndex === 'number') setActiveFactIndex(target.factIndex);
      switchView('overview');
    }
  };

  const toggleSceneComplete = (sceneId) => {
    setCompletedScenes((prev) =>
      prev.includes(sceneId) ? prev.filter((id) => id !== sceneId) : [...prev, sceneId]
    );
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
          onOpenLibrary={(viewId) => switchView(viewId)}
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

  const currentLensObj = LENS_OPTIONS.find((l) => l.id === lens) || LENS_OPTIONS[2];
  const libraryPct = walkthrough.length
    ? Math.round((completedScenes.length / walkthrough.length) * 100)
    : 0;

  const navMeta = {
    overview: `${data.mustRememberFacts?.length || 0}`,
    story: `${completedScenes.length}/${walkthrough.length}`,
    craft: `${data.characterMarksCards?.length || 0}`,
    playbook: `${data.whatCbseAsks?.length || 0}`,
    revision: `${checkedCriteria.length}`,
  };

  const activeNavLabel = LIBRARY_NAV.find((n) => n.id === activeView)?.label || 'Study';
  const activeScene = walkthrough[activeSceneIndex];
  const topbarTitle = mode === 'guided' ? activeTierProfile.name : activeNavLabel;
  const topbarSub =
    mode === 'guided'
      ? `Step ${currentStepIndex + 1} of ${guidedPath.steps.length} · ${currentStep?.stageLabel || ''}`
      : activeView === 'story' && activeScene
      ? `${activeScene.scene_id} · ${activeScene.title}`
      : `${meta.chapter_title} · ${currentLensObj.label}`;

  return (
    <div className={`ev2-root ${paperTheme ? 'is-paper' : ''} ${zenMode ? 'is-zen' : ''}`}>
      {/* Left Navigation Rail */}
      {!zenMode && mode === 'guided' && (
        <JourneySidebar
          backTo={`/subjects/english/literature?book=${meta.book || 'Vistas'}`}
          backLabel={meta.book || 'Literature'}
          eyebrow={`${meta.book} · ${meta.genre ? meta.genre.charAt(0).toUpperCase() + meta.genre.slice(1) : 'Prose'}`}
          title={meta.chapter_title}
          subtitle={meta.author_or_poet}
          topSlot={(
            <div className="ev2-mode-switch" role="group" aria-label="Study mode">
              <button
                type="button"
                className="ev2-mode-btn is-active"
                onClick={() => setMode('guided')}
              >
                Step-by-Step
              </button>
              <button
                type="button"
                className="ev2-mode-btn"
                onClick={() => setMode('library')}
              >
                All Notes
              </button>
            </div>
          )}
          maxUnlockedLevelNum={activeTierProfile.levelNum}
          currentLevelNum={currentStep?.levelNum || activeTierProfile.levelNum}
          currentStageId={currentStep?.stageId}
          currentItemIndex={currentStepIndex}
          stages={guidedPath.stages}
          itemsKey="steps"
          completedIds={completedSteps}
          onSelectIndex={setStepForCurrentTier}
          onChangeLevel={() => setGuidedTier(null)}
          progressDone={guidedDoneInTier}
          progressTotal={guidedPath.steps.length}
          progressPct={guidedPct}
        />
      )}

      {!zenMode && mode === 'library' && (
        <aside className="ev2-rail" aria-label="Chapter navigation">
          <div className="ev2-rail-top">
            <div className="ev2-rail-head-row">
              <Link to={`/subjects/english/literature?book=${meta.book || 'Vistas'}`} className="ev2-back">
                <ArrowLeft size={14} />
                <span>{meta.book || 'Literature'}</span>
              </Link>
              {practiceUrl && (
                <Link
                  to={`${practiceUrl}?level=${guidedTier || 'weak'}`}
                  className="ev2-text-action"
                  style={{ textDecoration: 'none' }}
                >
                  Practice →
                </Link>
              )}
            </div>

            <div className="ev2-chapter-id">
              <span className="ev2-chapter-book">
                {meta.book} · {meta.genre ? meta.genre.charAt(0).toUpperCase() + meta.genre.slice(1) : 'Prose'}
              </span>
              <div className="ev2-chapter-title">{meta.chapter_title}</div>
              <span className="ev2-chapter-author">{meta.author_or_poet}</span>
            </div>

            {/* Mode Switcher: Step-by-Step vs All Notes */}
            <div className="ev2-mode-switch" role="group" aria-label="Study mode">
              <button
                type="button"
                className="ev2-mode-btn"
                onClick={() => setMode('guided')}
              >
                Step-by-Step
              </button>
              <button
                type="button"
                className="ev2-mode-btn is-active"
                onClick={() => setMode('library')}
              >
                All Notes
              </button>
            </div>
          </div>

              <div className="ev2-lens-box">
                <span className="ev2-group-label">Study depth</span>
                <div className="ev2-lens-seg" role="group" aria-label="Study depth filter">
                  {LENS_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setLens(opt.id)}
                      className={`ev2-lens-btn ${lens === opt.id ? 'is-active' : ''}`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
                <span className="ev2-lens-hint">{currentLensObj.hint}</span>
              </div>

              <nav className="ev2-nav" aria-label="Study views">
                <span className="ev2-group-label" style={{ marginBottom: 4 }}>Reference Library</span>
                {LIBRARY_NAV.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeView === item.id;
                  const label =
                    item.id === 'story' && data?.isPoem
                      ? 'Poem Line-by-Line'
                      : item.id === 'overview' && data?.isPoem
                      ? 'Poem Overview'
                      : item.label;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => switchView(item.id)}
                      className={`ev2-nav-item ${isActive ? 'is-active' : ''}`}
                    >
                      <span className="ev2-nav-item-left">
                        <Icon size={16} strokeWidth={1.7} className="ev2-nav-icon" />
                        <span>{label}</span>
                      </span>
                      <span className="ev2-nav-meta">{navMeta[item.id]}</span>
                    </button>
                  );
                })}
              </nav>

              <div className="ev2-rail-foot">
                <div className="ev2-progress-row">
                  <span>Scene mastery</span>
                  <span className="ev2-mono">{libraryPct}%</span>
                </div>
                <div className="ev2-progress-track">
                  <div className="ev2-progress-fill" style={{ width: `${libraryPct}%` }} />
                </div>
              </div>
        </aside>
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
          {mode === 'guided' ? (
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
              onOpenLibrary={(viewId = 'overview') => switchView(viewId)}
            />
          ) : (
            <>
              {activeView === 'overview' && (
                <OverviewView
                  data={data}
                  lens={lens}
                  completedScenes={completedScenes}
                  activeFactIndex={activeFactIndex}
                  onSelectFactIndex={setActiveFactIndex}
                  onStartStory={(idx) => {
                    setActiveSceneIndex(idx);
                    switchView('story');
                  }}
                  onJumpToScene={jumpToSceneById}
                />
              )}

              {activeView === 'story' && (
                <StoryReaderView
                  data={data}
                  lens={lens}
                  activeSceneIndex={activeSceneIndex}
                  onSelectScene={setActiveSceneIndex}
                  completedScenes={completedScenes}
                  onToggleComplete={toggleSceneComplete}
                  onPeekCraft={(target) => setPeekTarget(target)}
                />
              )}

              {activeView === 'craft' && (
                <CharactersCraftView
                  data={data}
                  lens={lens}
                  initialSubTab={craftTarget.subTab}
                  initialItemIndex={craftTarget.itemIndex}
                  initialWordsTab={craftTarget.wordsTab}
                  onJumpToScene={jumpToSceneById}
                />
              )}

              {activeView === 'playbook' && (
                <ExamPlaybookView
                  data={data}
                  initialPlaybookTab={playbookTarget.tab}
                  initialItemIndex={playbookTarget.itemIndex}
                  onJumpToScene={jumpToSceneById}
                />
              )}

              {activeView === 'revision' && (
                <RapidRevisionView
                  data={data}
                  checkedCriteria={checkedCriteria}
                  onToggleCriterion={toggleCriterion}
                  onResetChecklist={() => setCheckedCriteria([])}
                  onJumpToScene={jumpToSceneById}
                />
              )}
            </>
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      {!zenMode && (
        mode === 'guided' ? (
          <nav className="ev2-mobile-bar" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }} aria-label="Mobile guided controls">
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

            <button
              type="button"
              className="ev2-mobile-tab"
              onClick={() => switchView('overview')}
            >
              <BookOpen size={18} />
              <span>All Notes</span>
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
                onClick={() => switchView('revision')}
              >
                <Zap size={18} />
                <span>Morning Card</span>
              </button>
            )}
          </nav>
        ) : (
          <nav className="ev2-mobile-bar" aria-label="Mobile study navigation">
            {LIBRARY_NAV.map((item) => {
              const Icon = item.icon;
              const isActive = activeView === item.id;
              const shortLabel =
                item.id === 'craft'
                  ? 'Craft'
                  : item.id === 'playbook'
                  ? 'Exam'
                  : item.id === 'revision'
                  ? 'Card'
                  : item.id === 'story'
                  ? (data?.isPoem ? 'Poem' : 'Story')
                  : 'Overview';
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => switchView(item.id)}
                  className={`ev2-mobile-tab ${isActive ? 'is-active' : ''}`}
                >
                  <Icon size={18} strokeWidth={1.8} />
                  <span>{shortLabel}</span>
                </button>
              );
            })}
          </nav>
        )
      )}

      {/* Mobile Guided Steps Sheet */}
      {mode === 'guided' && (
        <MobileJourneySheet
          isOpen={mobileStepsOpen}
          onClose={() => setMobileStepsOpen(false)}
          title={activeTierProfile.name}
          topSlot={(
            <div className="ev2-mode-switch" role="group" aria-label="Study mode">
              <button
                type="button"
                className="ev2-mode-btn is-active"
                onClick={() => {
                  setMode('guided');
                  setMobileStepsOpen(false);
                }}
              >
                Step-by-Step
              </button>
              <button
                type="button"
                className="ev2-mode-btn"
                onClick={() => {
                  switchView('overview');
                  setMobileStepsOpen(false);
                }}
              >
                All Notes
              </button>
            </div>
          )}
          maxUnlockedLevelNum={activeTierProfile.levelNum}
          currentLevelNum={currentStep?.levelNum || activeTierProfile.levelNum}
          currentStageId={currentStep?.stageId}
          currentItemIndex={currentStepIndex}
          stages={guidedPath.stages}
          itemsKey="steps"
          completedIds={completedSteps}
          onSelectIndex={setStepForCurrentTier}
          onChangeLevel={() => setGuidedTier(null)}
          progressDone={guidedDoneInTier}
          progressTotal={guidedPath.steps.length}
          progressPct={guidedPct}
        />
      )}

      <CraftPeekDrawer
        peekTarget={peekTarget}
        onClose={() => setPeekTarget(null)}
      />
    </div>
  );
}
