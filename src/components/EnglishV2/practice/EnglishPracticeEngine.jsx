import React, { useState, useEffect, useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ListChecks,
  Maximize2,
  Minimize2,
  Moon,
  RotateCcw,
  SlidersHorizontal,
  Sun,
  X,
  Lock,
} from 'lucide-react';
import '../englishV2.css';
import { recordLastActivity } from '../../../utils/resumeActivity';
import LevelUnlockOverlay from '../components/LevelUnlockOverlay';
import {
  PRACTICE_TIER_PROFILES,
  normalizeEnglishPractice,
  buildPracticePath,
} from './normalizeEnglishPractice';
import McqTaskView from './McqTaskView';
import ExtractTaskView from './ExtractTaskView';
import SubjectiveTaskView from './SubjectiveTaskView';
import JourneySidebar, { MobileJourneySheet } from '../components/JourneySidebar';

function loadSavedPractice(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function EnglishPracticeEngine({ content, chapterId }) {
  const [searchParams] = useSearchParams();
  const levelParam = searchParams.get('level');
  const initialParamTier = ['weak', 'moderate', 'topper'].includes(levelParam) ? levelParam : null;

  const practiceData = useMemo(() => normalizeEnglishPractice(content), [content]);
  const storageKey = practiceData ? `lumina-ev3-practice-${practiceData.unitId}` : 'lumina-ev3-practice-default';
  const saved = useMemo(() => loadSavedPractice(storageKey), [storageKey]);

  const [tier, setTier] = useState(initialParamTier || saved.tier || null); // 'weak' | 'moderate' | 'topper' | null
  const [taskByTier, setTaskByTier] = useState(saved.taskByTier || { weak: 0, moderate: 0, topper: 0 });
  const [completedTasks, setCompletedTasks] = useState(Array.isArray(saved.completedTasks) ? saved.completedTasks : []);
  const [mcqAnswers, setMcqAnswers] = useState(saved.mcqAnswers || {});
  const [extractStates, setExtractStates] = useState(saved.extractStates || {});
  const [subjectiveStates, setSubjectiveStates] = useState(saved.subjectiveStates || {});

  const [paperTheme, setPaperTheme] = useState(Boolean(saved.paperTheme));
  const [zenMode, setZenMode] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [unlockEvent, setUnlockEvent] = useState(null);

  const practicePath = useMemo(
    () => buildPracticePath(practiceData, tier || 'weak'),
    [practiceData, tier]
  );

  const currentTaskIdx = tier ? taskByTier[tier] || 0 : 0;
  const safeTaskIdx = Math.min(Math.max(0, currentTaskIdx), Math.max(0, practicePath.tasks.length - 1));
  const activeTask = practicePath.tasks[safeTaskIdx];

  useEffect(() => {
    if (!practiceData?.meta?.chapter_title) return;
    const tierInfo = tier ? PRACTICE_TIER_PROFILES[tier] : null;
    recordLastActivity({
      path: `/subjects/english/chapters/${chapterId}/practice${tier ? `?level=${tier}` : ''}`,
      title: practiceData.meta.chapter_title,
      section: 'Literature Practice',
      detail: tierInfo
        ? `${tierInfo.shortName} · Task ${safeTaskIdx + 1} of ${practicePath.tasks.length}`
        : `${practiceData.meta.book || 'English'} · Practice Arena`,
    });
  }, [practiceData, chapterId, tier, safeTaskIdx, practicePath.tasks.length]);

  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({
          tier,
          taskByTier,
          completedTasks,
          mcqAnswers,
          extractStates,
          subjectiveStates,
          paperTheme,
        })
      );
    } catch {
      // Ignore quota errors
    }
  }, [storageKey, tier, taskByTier, completedTasks, mcqAnswers, extractStates, subjectiveStates, paperTheme]);

  useEffect(() => {
    if (!practiceData?.meta?.chapter_title) return;
    const tierInfo = tier ? PRACTICE_TIER_PROFILES[tier] : null;
    recordLastActivity({
      path: `/subjects/english/chapters/${chapterId}/practice${tier ? `?level=${tier}` : ''}`,
      title: practiceData.meta.chapter_title,
      section: 'Literature Practice',
      detail: tierInfo
        ? `${tierInfo.shortName} · Task ${safeTaskIdx + 1} of ${practicePath.tasks.length}`
        : `${practiceData.meta.book || 'English'} · Practice Arena`,
    });
  }, [practiceData, chapterId, tier, safeTaskIdx, practicePath.tasks.length]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') {
        if (mobileDrawerOpen) setMobileDrawerOpen(false);
        else if (zenMode) setZenMode(false);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileDrawerOpen, zenMode]);

  if (!practiceData) return null;

  const { meta } = practiceData;
  const notesUrl = `/subjects/english/chapters/${chapterId}/notes`;

  const setTaskIndex = (nextIdx) => {
    if (!tier) return;
    const clamped = Math.min(Math.max(0, nextIdx), Math.max(0, practicePath.tasks.length - 1));
    setTaskByTier((prev) => ({ ...prev, [tier]: clamped }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteAndNext = () => {
    if (activeTask && !completedTasks.includes(activeTask.id)) {
      setCompletedTasks((prev) => [...prev, activeTask.id]);
    }
    if (safeTaskIdx < practicePath.tasks.length - 1) {
      setTaskIndex(safeTaskIdx + 1);
    }
  };

  const handleLevelUp = (nextTierId) => {
    if (activeTask && !completedTasks.includes(activeTask.id)) {
      setCompletedTasks((prev) => [...prev, activeTask.id]);
    }
    const nextPath = buildPracticePath(practiceData, nextTierId);
    const nextProfile = PRACTICE_TIER_PROFILES[nextTierId];
    const startAt = nextPath.levelStartIndex?.[nextTierId];
    setTier(nextTierId);
    setTaskByTier((prev) => ({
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
            ? 'Guided 4-mark extract drills and board-style PYQs are now unlocked.'
            : '5-mark cross-chapter synthesis and topper essay drills are now unlocked.',
        mode: 'practice',
      });
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetProgress = () => {
    setCompletedTasks([]);
    setMcqAnswers({});
    setExtractStates({});
    setSubjectiveStates({});
    setTaskByTier({ weak: 0, moderate: 0, topper: 0 });
  };

  // Calibration Onboarding Screen when no tier selected
  if (!tier) {
    const tiers = ['weak', 'moderate', 'topper'];
    return (
      <div className={`ev2-root is-zen ${paperTheme ? 'is-paper' : ''}`} style={{ display: 'block' }}>
        <div className="ev2-onboard-wrap">
          <div className="ev2-onboard-top">
            <Link to={notesUrl} className="ev2-back">
              <ArrowLeft size={14} />
              <span>Back to Chapter Study</span>
            </Link>

            <button
              type="button"
              className="ev2-ctrl-btn"
              onClick={() => setPaperTheme((p) => !p)}
            >
              {paperTheme ? <Moon size={14} /> : <Sun size={14} />}
              <span>{paperTheme ? 'Night' : 'Day'}</span>
            </button>
          </div>

          <div className="ev2-onboard-center">
            <span className="ev2-pill is-accent" style={{ width: 'fit-content' }}>
              {meta.book} · Practice Arena · 21 Verified Questions
            </span>

            <h1 className="ev2-onboard-title">{meta.chapter_title}</h1>
            <p className="ev2-onboard-hook">
              Practice one question at a time—from quick fact checks and guided 4-mark extracts to 5-mark cross-chapter essays.
            </p>

            <div className="ev2-onboard-prompt">
              <h2 style={{ fontSize: 18, fontWeight: 600 }}>Pick your practice level</h2>
              <p style={{ fontSize: 14, color: 'var(--muted)', marginTop: 4 }}>
                Level 2 includes Level 1 + Level 2. Level 3 includes everything. Complete your current level to unlock the next.
              </p>
            </div>

            <div className="ev2-tier-grid">
              {tiers.map((tid) => {
                const profile = PRACTICE_TIER_PROFILES[tid];
                const preview = buildPracticePath(practiceData, tid);
                const scopeNote =
                  tid === 'weak'
                    ? 'Level 1 only · Unlocks L2 after completion'
                    : tid === 'moderate'
                    ? 'Includes Level 1 + Level 2 · Unlocks L3'
                    : 'Includes Level 1 + Level 2 + Level 3';
                return (
                  <button
                    key={tid}
                    type="button"
                    className="ev2-tier-card"
                    onClick={() => setTier(tid)}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                      <span className="ev2-pill is-accent ev2-mono">Level {profile.levelNum}</span>
                      <span className="ev2-mono" style={{ fontSize: 12, color: 'var(--faint)' }}>
                        {preview.tasks.length} tasks
                      </span>
                    </div>

                    <div style={{ textAlign: 'left', marginTop: 10 }}>
                      <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--ink)' }}>
                        {profile.name.replace(`Level ${profile.levelNum} · `, '')}
                      </div>
                      <div style={{ fontSize: 12.5, color: 'var(--accent)', marginTop: 2 }}>{scopeNote}</div>
                    </div>

                    <p style={{ fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.55, textAlign: 'left', marginTop: 10, flex: 1 }}>
                      {profile.description}
                    </p>

                    <div className="ev2-tier-cta">
                      <span>Start {profile.shortName} Practice</span>
                      <ArrowRight size={15} />
                    </div>
                  </button>
                );
              })}

              {(practicePath.lockedLevels || []).map((locked) => (
                <div
                  key={locked.levelNum}
                  className="ev2-stage-head"
                  style={{ opacity: 0.45, cursor: 'default' }}
                  title="Complete your current level tasks to unlock"
                >
                  <span>{locked.label}</span>
                  <Lock size={12} />
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const tierProfile = PRACTICE_TIER_PROFILES[tier];
  const doneInTier = practicePath.tasks.filter((t) => completedTasks.includes(t.id)).length;
  const pct = practicePath.tasks.length ? Math.round((doneInTier / practicePath.tasks.length) * 100) : 0;
  const isLastTask = safeTaskIdx === practicePath.tasks.length - 1;
  const nextTask = !isLastTask ? practicePath.tasks[safeTaskIdx + 1] : null;
  const unfinishedPriorTasks = practicePath.tasks
    .slice(0, Math.max(0, practicePath.tasks.length - 1))
    .filter((t) => !completedTasks.includes(t.id));
  const canLevelUpPractice = unfinishedPriorTasks.length === 0;

  return (
    <div className={`ev2-root ${paperTheme ? 'is-paper' : ''} ${zenMode ? 'is-zen' : ''}`}>
      {/* Left Practice Journey Rail */}
      {!zenMode && (
        <JourneySidebar
          backTo={notesUrl}
          backLabel="Study Notes"
          eyebrow={`${meta.book} · Practice`}
          title={meta.chapter_title}
          maxUnlockedLevelNum={tierProfile.levelNum}
          currentLevelNum={activeTask?.levelNum || tierProfile.levelNum}
          currentStageId={activeTask?.stageId}
          currentItemIndex={safeTaskIdx}
          stages={practicePath.stages}
          itemsKey="tasks"
          completedIds={completedTasks}
          onSelectIndex={setTaskIndex}
          onChangeLevel={() => setTier(null)}
          progressDone={doneInTier}
          progressTotal={practicePath.tasks.length}
          progressPct={pct}
          onReset={handleResetProgress}
        />
      )}

      {/* Main Practice Canvas */}
      <div className="ev2-main">
        <header className="ev2-topbar">
          <div className="ev2-topbar-left">
            <Link
              to={notesUrl}
              className="ev2-ctrl-btn ev2-mobile-only"
              style={{ width: 32, padding: 0, justifyContent: 'center' }}
              aria-label="Back to Study Notes"
            >
              <ArrowLeft size={15} />
            </Link>
            {zenMode && (
              <button type="button" className="ev2-ctrl-btn" onClick={() => setZenMode(false)}>
                <Minimize2 size={14} />
                <span>Show Sidebar</span>
              </button>
            )}
            <span className="ev2-topbar-crumb">{tierProfile.name}</span>
            <span className="ev2-topbar-sub">
              · Task {safeTaskIdx + 1} of {practicePath.tasks.length} · {activeTask?.stageLabel}
            </span>
          </div>

          <div className="ev2-topbar-actions">
            <button
              type="button"
              className="ev2-ctrl-btn ev2-mobile-only"
              onClick={() => setTier(null)}
            >
              <SlidersHorizontal size={13} />
              <span>{tierProfile.shortName}</span>
            </button>

            <button
              type="button"
              className="ev2-ctrl-btn"
              onClick={() => setPaperTheme((p) => !p)}
              title={paperTheme ? 'Switch to Night view' : 'Switch to Day view'}
            >
              {paperTheme ? <Moon size={14} /> : <Sun size={14} />}
              <span className="hidden sm:inline">{paperTheme ? 'Night' : 'Day'}</span>
            </button>

            <button
              type="button"
              className={`ev2-ctrl-btn ${zenMode ? 'is-active' : ''}`}
              onClick={() => setZenMode((z) => !z)}
              title="Hide sidebar"
            >
              {zenMode ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              <span className="hidden sm:inline">{zenMode ? 'Exit Full' : 'Focus'}</span>
            </button>
          </div>
        </header>

        <main className="ev2-canvas" style={{ maxWidth: activeTask?.type === 'extract' ? 1140 : 840 }}>
          {activeTask && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              <div className="ev2-step-head">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span className="ev2-pill is-accent ev2-mono">
                    Task {safeTaskIdx + 1} of {practicePath.tasks.length} · {activeTask.stageLabel}
                  </span>
                  {activeTask.newLabel && (
                    <span className="ev2-pill is-warning">{activeTask.newLabel}</span>
                  )}
                </div>
                <h1 className="ev2-h1" style={{ marginTop: 10 }}>{activeTask.title}</h1>
              </div>

              {activeTask.type === 'briefing' && (
                <div className="ev2-card" style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                  {activeTask.alreadyMastered?.length > 0 && (
                    <div className="ev2-well" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <div className="ev2-cell-label">Already Practiced Earlier (Skipped Here)</div>
                      {activeTask.alreadyMastered.map((line, i) => (
                        <p key={i} style={{ fontSize: 13.5, color: 'var(--muted)', display: 'flex', alignItems: 'baseline', gap: 8 }}>
                          <CheckCircle2 size={13} style={{ color: 'var(--positive)', flexShrink: 0, transform: 'translateY(2px)' }} />
                          <span>{line}</span>
                        </p>
                      ))}
                    </div>
                  )}

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    <div className="ev2-cell-label" style={{ color: 'var(--accent)' }}>
                      What's New in {tierProfile.shortName} Practice
                    </div>
                    {(activeTask.unlockedItems || []).map((item, idx) => (
                      <div
                        key={idx}
                        className="ev2-well"
                        style={{ borderColor: 'var(--accent-line)', display: 'flex', flexDirection: 'column', gap: 4 }}
                      >
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                          <span className="ev2-pill is-accent ev2-mono">New</span>
                          <strong style={{ fontSize: 14.5 }}>{item.label}</strong>
                        </div>
                        <p style={{ fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.55, marginTop: 2 }}>
                          {item.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeTask.type === 'mcq' && (
                <div className="ev2-card">
                  <McqTaskView
                    task={activeTask}
                    savedAnswer={mcqAnswers[activeTask.id]}
                    onAnswer={(id, ans) => setMcqAnswers((prev) => ({ ...prev, [id]: ans }))}
                  />
                </div>
              )}

              {activeTask.type === 'extract' && (
                <ExtractTaskView
                  task={activeTask}
                  savedExtractState={extractStates}
                  onUpdateExtractState={(subKey, st) =>
                    setExtractStates((prev) => ({ ...prev, [subKey]: st }))
                  }
                />
              )}

              {activeTask.type === 'subjective' && (
                <div className="ev2-card">
                  <SubjectiveTaskView
                    task={activeTask}
                    savedState={subjectiveStates[activeTask.id]}
                    onUpdateState={(id, st) =>
                      setSubjectiveStates((prev) => ({ ...prev, [id]: st }))
                    }
                  />
                </div>
              )}

              {/* Bottom Progression Footer */}
              <div className="ev2-guided-footer">
                <button
                  type="button"
                  className="ev2-secondary-btn"
                  disabled={safeTaskIdx === 0}
                  onClick={() => setTaskIndex(safeTaskIdx - 1)}
                >
                  <ChevronLeft size={16} />
                  <span>Back</span>
                </button>

                <span className="ev2-mono" style={{ fontSize: 12, color: 'var(--faint)' }}>
                  {safeTaskIdx + 1} / {practicePath.tasks.length}
                </span>

                {!isLastTask ? (
                  <button
                    type="button"
                    className="ev2-primary-btn"
                    onClick={handleCompleteAndNext}
                  >
                    <span>Next: {nextTask?.shortTitle || 'Continue'}</span>
                    <ArrowRight size={15} />
                  </button>
                ) : tierProfile.nextTier ? (
                  canLevelUpPractice ? (
                    <button
                      type="button"
                      className="ev2-primary-btn"
                      onClick={() => handleLevelUp(tierProfile.nextTier)}
                    >
                      <span>Move to {tierProfile.nextLabel}</span>
                      <ArrowRight size={15} />
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="ev2-secondary-btn"
                      onClick={() => setTaskIndex(unfinishedPriorTasks[0].index)}
                    >
                      <span>{unfinishedPriorTasks.length} left · Go to Task {unfinishedPriorTasks[0].index + 1}</span>
                      <ArrowRight size={15} />
                    </button>
                  )
                ) : (
                  <Link to={notesUrl} className="ev2-primary-btn" style={{ textDecoration: 'none' }}>
                    <span>Back to Study Notes</span>
                    <ArrowRight size={15} />
                  </Link>
                )}
              </div>
            </div>
          )}
        </main>
      </div>

      {/* Mobile Guided Practice Bar */}
      {!zenMode && (
        <nav className="ev2-mobile-bar" style={{ gridTemplateColumns: 'repeat(4, 1fr)' }} aria-label="Mobile practice controls">
          <button
            type="button"
            className="ev2-mobile-tab"
            disabled={safeTaskIdx === 0}
            onClick={() => setTaskIndex(safeTaskIdx - 1)}
          >
            <ChevronLeft size={18} />
            <span>Prev</span>
          </button>

          <button
            type="button"
            className="ev2-mobile-tab"
            onClick={() => setMobileDrawerOpen(true)}
          >
            <ListChecks size={18} />
            <span>Tasks ({safeTaskIdx + 1}/{practicePath.tasks.length})</span>
          </button>

          <Link to={notesUrl} className="ev2-mobile-tab" style={{ textDecoration: 'none' }}>
            <BookOpen size={18} />
            <span>Study</span>
          </Link>

          {!isLastTask ? (
            <button
              type="button"
              className="ev2-mobile-tab is-active"
              onClick={handleCompleteAndNext}
            >
              <ChevronRight size={18} />
              <span>Next</span>
            </button>
          ) : tierProfile.nextTier ? (
            canLevelUpPractice ? (
              <button
                type="button"
                className="ev2-mobile-tab is-active"
                onClick={() => handleLevelUp(tierProfile.nextTier)}
              >
                <ChevronRight size={18} />
                <span>Level Up</span>
              </button>
            ) : (
              <button
                type="button"
                className="ev2-mobile-tab is-active"
                onClick={() => setTaskIndex(unfinishedPriorTasks[0].index)}
              >
                <ChevronRight size={18} />
                <span>{unfinishedPriorTasks.length} Left</span>
              </button>
            )
          ) : (
            <Link to={notesUrl} className="ev2-mobile-tab is-active" style={{ textDecoration: 'none' }}>
              <CheckCircle2 size={18} />
              <span>Done</span>
            </Link>
          )}
        </nav>
      )}

      {/* Mobile Tasks Bottom Sheet */}
      <MobileJourneySheet
        isOpen={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        title={`${tierProfile.shortName} Practice`}
        maxUnlockedLevelNum={tierProfile.levelNum}
        currentLevelNum={activeTask?.levelNum || tierProfile.levelNum}
        currentStageId={activeTask?.stageId}
        currentItemIndex={safeTaskIdx}
        stages={practicePath.stages}
        itemsKey="tasks"
        completedIds={completedTasks}
        onSelectIndex={setTaskIndex}
        onChangeLevel={() => setTier(null)}
        progressDone={doneInTier}
        progressTotal={practicePath.tasks.length}
        progressPct={pct}
        onReset={handleResetProgress}
      />

      <LevelUnlockOverlay unlockEvent={unlockEvent} onDismiss={() => setUnlockEvent(null)} />
    </div>
  );
}

