import React, { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  BookOpen,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ListChecks,
  Moon,
  PenTool,
  Sun,
  X,
} from 'lucide-react';
import {
  loadWritingPracticeUnit,
  buildPracticeQueue,
  loadPracticeState,
  savePracticeState,
} from './writingPracticeUtils';
import { recordLastActivity } from '../../utils/resumeActivity';
import LevelUnlockOverlay from '../EnglishV2/components/LevelUnlockOverlay';
import McqDrillCard from './practice/McqDrillCard';
import MistakeSpotCard from './practice/MistakeSpotCard';
import PyqPracticeCard from './practice/PyqPracticeCard';
import './writingV2.css';

function PracticeTaskList({ groups, tasks, activeIndex, completedSet, onSelect, onAfterSelect }) {
  const [openGroups, setOpenGroups] = useState(() =>
    groups.reduce((acc, g) => ({ ...acc, [g.title]: true }), {})
  );

  useEffect(() => {
    setOpenGroups((prev) => {
      const next = { ...prev };
      groups.forEach((g) => {
        if (next[g.title] === undefined) next[g.title] = true;
      });
      return next;
    });
  }, [groups]);

  return (
    <div className="wr2-stage-list">
      {groups.map((grp) => {
        const isOpen = !!openGroups[grp.title];
        const doneCount = grp.taskIndices.filter((i) => completedSet.has(tasks[i]?.id)).length;
        return (
          <div key={grp.title} className="wr2-stage-group">
            <button
              type="button"
              className="wr2-stage-head"
              onClick={() => setOpenGroups((p) => ({ ...p, [grp.title]: !p[grp.title] }))}
            >
              <span className="wr2-stage-chevron">
                {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </span>
              <span className="wr2-stage-name">{grp.title}</span>
              <span className="wr2-stage-ratio wr2-mono">
                {doneCount}/{grp.taskIndices.length}
              </span>
            </button>

            {isOpen && (
              <div className="wr2-stage-items">
                {grp.taskIndices.map((idx) => {
                  const t = tasks[idx];
                  const active = idx === activeIndex;
                  const done = completedSet.has(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      className={`wr2-step-link ${active ? 'is-active' : ''} ${done ? 'is-done' : ''}`}
                      onClick={() => {
                        onSelect(idx);
                        if (onAfterSelect) onAfterSelect();
                      }}
                    >
                      <span className="wr2-step-dot">
                        {done ? <Check size={11} strokeWidth={2.5} /> : <span className="wr2-mono">{idx + 1}</span>}
                      </span>
                      <span className="wr2-step-name">{t.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function WritingPracticeEngine() {
  const { skillId } = useParams();
  const navigate = useNavigate();

  const [loadState, setLoadState] = useState({ loading: true, status: 'loading', data: null });
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('lumina_ev2_theme') || 'dark';
    } catch {
      return 'dark';
    }
  });
  const [practiceState, setPracticeState] = useState(() => loadPracticeState(skillId));
  const [levelFilter, setLevelFilter] = useState('all'); // 'all' | 1 | 2 | 3
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [unlockEvent, setUnlockEvent] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoadState({ loading: true, status: 'loading', data: null });
    setLevelFilter('all');
    setPracticeState(loadPracticeState(skillId));

    loadWritingPracticeUnit(skillId).then((res) => {
      if (cancelled) return;
      setLoadState({ loading: false, status: res.status, data: res.data });
    });

    return () => {
      cancelled = true;
    };
  }, [skillId]);

  const queue = useMemo(() => buildPracticeQueue(loadState.data), [loadState.data]);

  const filteredIndices = useMemo(() => {
    if (levelFilter === 'all') return queue.tasks.map((_, i) => i);
    return queue.tasks
      .map((t, i) => (t.level === levelFilter ? i : -1))
      .filter((i) => i !== -1);
  }, [queue.tasks, levelFilter]);

  const safeIndex = useMemo(() => {
    if (!queue.tasks.length) return 0;
    const raw = practiceState.activeIndex || 0;
    if (filteredIndices.includes(raw)) return raw;
    return filteredIndices[0] ?? 0;
  }, [queue.tasks.length, practiceState.activeIndex, filteredIndices]);

  const currentTask = queue.tasks[safeIndex];
  const studyUrl = `/subjects/english/writing/${skillId}`;

  useEffect(() => {
    if (!loadState.data?.meta?.unit_title || queue.tasks.length === 0) return;
    recordLastActivity({
      path: `/subjects/english/writing/${skillId}/practice`,
      title: loadState.data.meta.unit_title,
      section: 'Writing Practice',
      detail: `Task ${Math.max(1, filteredIndices.indexOf(safeIndex) + 1)} of ${filteredIndices.length}`,
    });
  }, [loadState.data, skillId, queue.tasks.length, filteredIndices, safeIndex]);

  const maybeCelebrateLevelUnlock = (prevCompletedList, nextCompletedList) => {
    const prevSet = new Set(prevCompletedList || []);
    const nextSet = new Set(nextCompletedList || []);
    const checkTier = (lvl, nextLvl, tierLabel, subtitle) => {
      if (!queue.availableLevels.includes(nextLvl)) return false;
      const lvlTasks = queue.tasks.filter((t) => t.level === lvl);
      if (!lvlTasks.length) return false;
      const wasDone = lvlTasks.every((t) => prevSet.has(t.id));
      const nowDone = lvlTasks.every((t) => nextSet.has(t.id));
      if (!wasDone && nowDone) {
        setUnlockEvent({
          id: Date.now(),
          levelNum: nextLvl,
          title: `Level ${nextLvl} Unlocked`,
          tierLabel,
          subtitle,
          mode: 'practice',
        });
        return true;
      }
      return false;
    };
    if (
      !checkTier(
        1,
        2,
        'Level 2 · Standard Practice',
        'All Level 1 drills completed — board PYQ & format analysis tasks are now ready.'
      )
    ) {
      checkTier(
        2,
        3,
        'Level 3 · Topper Practice',
        'All Level 2 drills completed — full topper exam simulation tasks are now ready.'
      );
    }
  };

  const updatePracticeState = (updater) => {
    setPracticeState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      savePracticeState(skillId, next);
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

  const handleMarkDone = (taskId, forceDone = false) => {
    updatePracticeState((prev) => {
      const prevList = prev.completed || [];
      const set = new Set(prevList);
      if (forceDone) set.add(taskId);
      else if (set.has(taskId)) set.delete(taskId);
      else set.add(taskId);
      const nextList = Array.from(set);
      maybeCelebrateLevelUnlock(prevList, nextList);
      return { ...prev, completed: nextList };
    });
  };

  const handleSelectMcqChoice = (taskId, choiceKey) => {
    updatePracticeState((prev) => {
      const prevList = prev.completed || [];
      const nextAnswers = { ...(prev.mcqAnswers || {}) };
      const set = new Set(prevList);
      if (choiceKey == null) {
        delete nextAnswers[taskId];
      } else {
        nextAnswers[taskId] = choiceKey;
        set.add(taskId);
      }
      const nextList = Array.from(set);
      maybeCelebrateLevelUnlock(prevList, nextList);
      return { ...prev, mcqAnswers: nextAnswers, completed: nextList };
    });
  };

  const handleSelectIndex = (idx) => {
    updatePracticeState((prev) => ({ ...prev, activeIndex: idx }));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentFilteredPos = filteredIndices.indexOf(safeIndex);
  const hasPrev = currentFilteredPos > 0;
  const hasNext = currentFilteredPos >= 0 && currentFilteredPos < filteredIndices.length - 1;

  const handlePrev = () => {
    if (hasPrev) handleSelectIndex(filteredIndices[currentFilteredPos - 1]);
  };

  const handleNext = () => {
    if (hasNext) handleSelectIndex(filteredIndices[currentFilteredPos + 1]);
  };

  const isPaper = theme === 'paper';
  const rootClass = `wr2-root ${isPaper ? 'is-paper' : ''}`;

  if (loadState.loading) {
    return (
      <div className={`${rootClass} is-onboard`} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ color: 'var(--muted)', fontSize: 14 }}>Loading practice questions…</div>
      </div>
    );
  }

  if (loadState.status !== 'ready' || !loadState.data || queue.tasks.length === 0) {
    return (
      <div className={`${rootClass} is-onboard`}>
        <div className="wr2-onboard-wrap">
          <header className="wr2-onboard-top">
            <Link to={studyUrl} className="wr2-back-link">
              <ArrowLeft size={15} />
              <span>Back to Study Guide</span>
            </Link>
          </header>
          <div className="wr2-card" style={{ marginTop: 40, textAlign: 'center', padding: 36 }}>
            <PenTool size={24} style={{ color: 'var(--accent)', margin: '0 auto 12px' }} />
            <h1 className="wr2-step-title" style={{ marginBottom: 8 }}>
              Practice Set Coming Soon
            </h1>
            <p className="wr2-helper-line" style={{ maxWidth: 460, margin: '0 auto 20px' }}>
              Practice drills and PYQs for this writing unit have not been added yet. Review the step-by-step study format while we prepare them.
            </p>
            <button type="button" className="wr2-primary-btn" onClick={() => navigate(studyUrl)}>
              <BookOpen size={15} />
              <span>Open Study Guide</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { meta } = loadState.data;
  const completedSet = new Set(practiceState.completed || []);
  const doneCount = queue.tasks.filter((t) => completedSet.has(t.id)).length;
  const pct = Math.round((doneCount / queue.tasks.length) * 100);

  return (
    <div className={rootClass}>
      {/* Desktop Left Practice Rail */}
      <aside className="wr2-sidebar" aria-label="Practice task navigation">
        <div className="wr2-sb-head">
          <div className="wr2-sb-kicker">
            <span>{meta.board_question_slot || 'Section B'}</span>
            <span>·</span>
            <span>Practice</span>
            <span>·</span>
            <span>{meta.marks_total || 4} Marks</span>
          </div>
          <h2 className="wr2-sb-title">{meta.unit_title}</h2>

          <div className="wr2-progress-wrap" style={{ marginTop: 10 }}>
            <div className="wr2-progress-track">
              <div className="wr2-progress-fill" style={{ width: `${pct}%` }} />
            </div>
            <span className="wr2-progress-label wr2-mono">
              {doneCount}/{queue.tasks.length} practiced
            </span>
          </div>

          <Link
            to={studyUrl}
            className="wr2-ctrl-btn"
            style={{ width: '100%', justifyContent: 'center', marginTop: 4, textDecoration: 'none' }}
          >
            <BookOpen size={14} />
            <span>Back to Study Notes</span>
          </Link>
        </div>

        <div className="wr2-sb-scroll">
          <PracticeTaskList
            groups={queue.groups}
            tasks={queue.tasks}
            activeIndex={safeIndex}
            completedSet={completedSet}
            onSelect={handleSelectIndex}
          />
        </div>
      </aside>

      {/* Main Column */}
      <div className="wr2-main-col">
        <header className="wr2-topbar">
          <div className="wr2-topbar-left">
            <Link to={studyUrl} className="wr2-back-link">
              <ArrowLeft size={15} />
              <span className="wr2-hide-xs">Study Guide</span>
            </Link>
            <span className="wr2-topbar-sep wr2-hide-xs">/</span>
            <span className="wr2-topbar-unit">{meta.unit_title} · Practice</span>
          </div>

          <div className="wr2-topbar-right">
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

        <main className="wr2-canvas">
          <div className="wr2-step-container">
            {/* Level Filter Chips (only when multiple levels are present) */}
            {queue.availableLevels.length > 1 && (
              <div className="wr2-tab-strip" style={{ marginBottom: 18 }}>
                <button
                  type="button"
                  className={`wr2-tab-pill ${levelFilter === 'all' ? 'is-active' : ''}`}
                  onClick={() => setLevelFilter('all')}
                >
                  All ({queue.tasks.length})
                </button>
                {queue.availableLevels.map((lvl) => {
                  const count = queue.tasks.filter((t) => t.level === lvl).length;
                  const lbl = lvl === 1 ? 'L1 Starter' : lvl === 2 ? 'L2 Standard' : 'L3 Topper';
                  return (
                    <button
                      key={lvl}
                      type="button"
                      className={`wr2-tab-pill ${levelFilter === lvl ? 'is-active' : ''}`}
                      onClick={() => setLevelFilter(lvl)}
                    >
                      {lbl} ({count})
                    </button>
                  );
                })}
              </div>
            )}

            {/* Focused Question Header */}
            {currentTask && (
              <>
                <div className="wr2-step-header">
                  <div className="wr2-step-meta">
                    <span className="wr2-pill is-accent wr2-mono">
                      Task {currentFilteredPos + 1} of {filteredIndices.length}
                    </span>
                    <span className="wr2-step-stage">{currentTask.stageTitle}</span>
                  </div>

                  <div className="wr2-step-title-row">
                    <h1 className="wr2-step-title">{currentTask.label}</h1>
                    <button
                      type="button"
                      className={`wr2-done-toggle ${completedSet.has(currentTask.id) ? 'is-done' : ''}`}
                      onClick={() => handleMarkDone(currentTask.id)}
                    >
                      <Check size={14} />
                      <span>{completedSet.has(currentTask.id) ? 'Practiced' : 'Mark Done'}</span>
                    </button>
                  </div>
                </div>

                {/* Task Body */}
                {currentTask.kind === 'mcq' && (
                  <McqDrillCard
                    task={currentTask}
                    savedChoice={practiceState.mcqAnswers?.[currentTask.id]}
                    onSelectChoice={handleSelectMcqChoice}
                  />
                )}

                {currentTask.kind === 'mistake' && (
                  <MistakeSpotCard task={currentTask} onMarkDone={handleMarkDone} />
                )}

                {currentTask.kind === 'pyq' && (
                  <PyqPracticeCard task={currentTask} meta={meta} onMarkDone={handleMarkDone} />
                )}

                {/* Desktop Prev / Next Footer */}
                <div className="wr2-desktop-footer">
                  <button
                    type="button"
                    className="wr2-ctrl-btn"
                    disabled={!hasPrev}
                    onClick={handlePrev}
                  >
                    Prev Task
                  </button>
                  <span className="wr2-mono wr2-footer-pos">
                    {currentFilteredPos + 1} / {filteredIndices.length}
                  </span>
                  <button
                    type="button"
                    className="wr2-primary-btn"
                    disabled={!hasNext}
                    onClick={handleNext}
                  >
                    <span>Next Task</span>
                    <ChevronRight size={15} />
                  </button>
                </div>
              </>
            )}
          </div>
        </main>
      </div>

      {/* Single Mobile Bottom Bar */}
      <nav className="wr2-mobile-bar" aria-label="Writing practice navigation">
        <button
          type="button"
          className="wr2-mob-btn"
          disabled={!hasPrev}
          onClick={handlePrev}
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
            Tasks ({currentFilteredPos + 1}/{filteredIndices.length})
          </span>
        </button>

        <Link to={studyUrl} className="wr2-mob-btn" style={{ textDecoration: 'none' }}>
          <BookOpen size={16} />
          <span>Study</span>
        </Link>

        <button
          type="button"
          className="wr2-mob-btn is-next"
          disabled={!hasNext}
          onClick={handleNext}
        >
          <span>Next</span>
          <ChevronRight size={16} />
        </button>
      </nav>

      {/* Mobile Slide-Up Task Sheet */}
      <LevelUnlockOverlay unlockEvent={unlockEvent} onDismiss={() => setUnlockEvent(null)} />
      {mobileSheetOpen && (
        <div className="wr2-sheet-backdrop" role="dialog" aria-modal="true" aria-label="Practice task selector">
          <div className="wr2-sheet-overlay" onClick={() => setMobileSheetOpen(false)} />
          <div className="wr2-sheet-panel">
            <div className="wr2-sheet-handle" />
            <div className="wr2-sheet-header">
              <div>
                <div className="wr2-sheet-sub">
                  {doneCount}/{queue.tasks.length} practiced
                </div>
                <h3 className="wr2-sheet-title">{meta.unit_title} · Tasks</h3>
              </div>
              <button
                type="button"
                className="wr2-icon-close"
                onClick={() => setMobileSheetOpen(false)}
                aria-label="Close tasks"
              >
                <X size={18} />
              </button>
            </div>
            <div className="wr2-sheet-body">
              <PracticeTaskList
                groups={queue.groups}
                tasks={queue.tasks}
                activeIndex={safeIndex}
                completedSet={completedSet}
                onSelect={handleSelectIndex}
                onAfterSelect={() => setMobileSheetOpen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

