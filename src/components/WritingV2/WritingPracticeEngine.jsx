import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, BookOpen, PenTool, Sun, Moon } from 'lucide-react';
import { loadWritingPracticeUnit, buildPracticeQueue, loadPracticeState, savePracticeState } from './writingPracticeUtils';
import { recordLastActivity } from '../../utils/resumeActivity';
import CalmShell from '../EnglishV2/calm/CalmShell';
import CalmLevelPicker from '../EnglishV2/calm/CalmLevelPicker';
import { StepTransition, CalmStepHeader, CalmActionBar } from '../EnglishV2/calm/CalmStep';
import { stripLevelPrefix, formatMinutes, pickCheer } from '../EnglishV2/calmPath';
import McqDrillCard from './practice/McqDrillCard';
import MistakeSpotCard from './practice/MistakeSpotCard';
import PyqPracticeCard from './practice/PyqPracticeCard';
import '../EnglishV2/englishV2.css';
import '../EnglishV2/calmPath.css';
import '../EnglishV2/calmPractice.css';
import './writingV2.css';
import './writingCalm.css';

const TIER_ORDER = ['weak', 'moderate', 'topper'];
const TIER_COPY = {
  weak: { name: 'Foundation', promise: 'Quick format checks, then past-paper questions with a plan to lean on.' },
  moderate: { name: 'Board-Ready', promise: 'Spot the mistake, then real board questions on your own.' },
  topper: { name: 'Topper', promise: 'Tricky past-paper twists, with the traps and topper tips.' },
};

const STAGE_NAME = {
  'mcq-1': 'Quick checks',
  'pyq-1': 'Guided past papers',
  'mistake-2': 'Spot the mistake',
  'pyq-2': 'Board past papers',
  'pyq-3': 'Topper challenge',
};

function taskMinutes(t) {
  if (t.kind === 'mcq') return 1;
  if (t.kind === 'mistake') return 2;
  return t.level === 1 ? 6 : t.level === 2 ? 7 : 8;
}

function taskCopy(t) {
  if (t.kind === 'mcq') return { title: 'Quick check', sub: 'Pick one. You will see why straight away.', unit: 'Question' };
  if (t.kind === 'mistake') return { title: 'Spot the mistake', sub: 'Read it like an examiner. Then see what went wrong.', unit: 'Snippet' };
  if (t.variant === 'guided')
    return { title: t.item?.sub_type || 'Past-paper question', sub: 'Plan it, write it, then compare with a full-mark answer.', unit: 'Question' };
  if (t.variant === 'topper')
    return { title: t.item?.sub_type || 'Topper question', sub: 'There is a twist in this one. Read the question twice.', unit: 'Question' };
  return { title: t.item?.sub_type || 'Board question', sub: 'Write it on your own, then mark yourself honestly.', unit: 'Question' };
}

/** Builds the calm path (stages + tasks) for one tier: Level 1, 1–2 or 1–3. */
function buildCalmPracticePath(queue, tierLevel) {
  const tasks = queue.tasks
    .map((t, i) => ({ ...t, index: i }))
    .filter((t) => t.level <= tierLevel)
    .map((t) => {
      const sid = `${t.kind}-${t.level}`;
      return {
        ...t,
        levelNum: t.level,
        stageId: sid,
        stageLabel: `Level ${t.level} · ${STAGE_NAME[sid] || 'Practice'}`,
        shortTitle: t.kind === 'mcq' ? t.label : t.item?.sub_type || t.label,
      };
    });
  const stages = [];
  const map = new Map();
  tasks.forEach((t) => {
    if (!map.has(t.stageId)) {
      const s = { id: t.stageId, levelNum: t.levelNum, label: t.stageLabel, tasks: [] };
      map.set(t.stageId, s);
      stages.push(s);
    }
    map.get(t.stageId).tasks.push(t);
  });
  return { tasks, stages };
}

export default function WritingPracticeEngine() {
  const { skillId } = useParams();
  const navigate = useNavigate();
  const studyUrl = `/subjects/english/writing/${skillId}`;

  const [loadState, setLoadState] = useState({ loading: true, status: 'loading', data: null });
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('lumina_ev2_theme') || 'dark';
    } catch {
      return 'dark';
    }
  });
  const [practiceState, setPracticeState] = useState(() => loadPracticeState(skillId));
  const [stepsOpen, setStepsOpen] = useState(false);
  const [unlockEvent, setUnlockEvent] = useState(null);
  const [toast, setToast] = useState(null);
  const welcomedRef = useRef(false);

  useEffect(() => {
    let cancelled = false;
    setLoadState({ loading: true, status: 'loading', data: null });
    setPracticeState(loadPracticeState(skillId));
    welcomedRef.current = false;
    loadWritingPracticeUnit(skillId).then((res) => {
      if (!cancelled) setLoadState({ loading: false, status: res.status, data: res.data });
    });
    return () => {
      cancelled = true;
    };
  }, [skillId]);

  const queue = useMemo(() => buildPracticeQueue(loadState.data), [loadState.data]);
  const tier = practiceState.tier;
  const tierLevel = tier ? TIER_ORDER.indexOf(tier) + 1 : 1;
  const path = useMemo(() => buildCalmPracticePath(queue, tierLevel), [queue, tierLevel]);
  const posRaw = path.tasks.findIndex((t) => t.index === (practiceState.activeIndex || 0));
  const pos = posRaw >= 0 ? posRaw : 0;
  const currentTask = path.tasks[pos];
  const completed = practiceState.completed || [];
  const revealedMap = practiceState.revealed || {};

  useEffect(() => {
    if (!loadState.data?.meta?.unit_title || !path.tasks.length) return;
    recordLastActivity({
      path: `/subjects/english/writing/${skillId}/practice`,
      title: loadState.data.meta.unit_title,
      section: 'Writing Practice',
      detail: tier ? `Level ${tierLevel} · Task ${pos + 1} of ${path.tasks.length}` : 'Writing Practice',
    });
  }, [loadState.data, skillId, tier, tierLevel, pos, path.tasks.length]);

  useEffect(() => {
    if (welcomedRef.current || !tier || !currentTask || completed.length === 0) return;
    welcomedRef.current = true;
    setToast({ id: 'welcome', kind: 'welcome', title: 'Welcome back', detail: 'Picking up where you left off.', duration: 2800 });
  }, [tier, currentTask, completed.length]);

  const dismissToast = useCallback(() => setToast(null), []);
  const dismissUnlock = useCallback(() => setUnlockEvent(null), []);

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

  const isPaper = theme === 'paper';
  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  /* ── Loading / not added yet ──────────────────────────────────────── */
  if (loadState.loading) {
    return (
      <div className={`ev2-root ev2-calm is-zen ${isPaper ? 'is-paper' : ''}`} style={{ display: 'block' }}>
        <div className="ev2-prac-empty">
          <p>Getting your practice ready…</p>
        </div>
      </div>
    );
  }

  if (loadState.status !== 'ready' || !loadState.data || queue.tasks.length === 0) {
    return (
      <div className={`ev2-root ev2-calm is-zen ${isPaper ? 'is-paper' : ''}`} style={{ display: 'block' }}>
        <div className="ev2-onboard-wrap ev2-onboard-calm">
          <div className="ev2-onboard-top">
            <Link to={studyUrl} className="ev2-back">
              <ArrowLeft size={14} />
              <span>Study guide</span>
            </Link>
          </div>
          <div className="ev2-prac-empty">
            <PenTool size={26} style={{ color: 'var(--accent)' }} />
            <h1>Practice is on its way</h1>
            <p>Questions for this writing skill haven’t been added yet. The study guide already has the format, a ready template and full-mark answers, which is everything you need for now.</p>
            <button type="button" className="ev2-practice-btn" onClick={() => navigate(studyUrl)}>
              <BookOpen size={14} />
              <span>Open the study guide</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const { meta } = loadState.data;

  const setTier = (tid) => {
    updatePracticeState((prev) => {
      const lvl = TIER_ORDER.indexOf(tid) + 1;
      const p = buildCalmPracticePath(queue, lvl);
      const stillIn = p.tasks.some((t) => t.index === prev.activeIndex);
      const firstOpen = p.tasks.find((t) => !(prev.completed || []).includes(t.id));
      return { ...prev, tier: tid, activeIndex: stillIn && prev.tier ? prev.activeIndex : (firstOpen || p.tasks[0])?.index ?? 0 };
    });
    welcomedRef.current = true;
    scrollTop();
  };

  /* ── Level picker ─────────────────────────────────────────────────── */
  if (!tier) {
    const levels = TIER_ORDER.map((tid, i) => {
      const lvl = i + 1;
      const levelTasks = queue.tasks.filter((t) => t.level === lvl);
      const done = levelTasks.filter((t) => completed.includes(t.id)).length;
      const mins = levelTasks.reduce((n, t) => n + taskMinutes(t), 0);
      return {
        id: tid,
        levelNum: lvl,
        name: TIER_COPY[tid].name,
        promise: TIER_COPY[tid].promise,
        timeLabel: levelTasks.length ? `${levelTasks.length} tasks · about ${formatMinutes(mins)}` : null,
        started: done > 0,
        finished: levelTasks.length > 0 && done === levelTasks.length,
        pct: levelTasks.length ? Math.round((done / levelTasks.length) * 100) : 0,
        unavailable: !queue.availableLevels.includes(lvl) || levelTasks.length === 0,
      };
    });
    return (
      <CalmLevelPicker
        paperTheme={isPaper}
        backTo={studyUrl}
        backLabel="Study guide"
        topActions={
          <button type="button" className="ev2-icon-btn" onClick={toggleTheme} aria-label="Switch reading theme">
            {isPaper ? <Moon size={15} /> : <Sun size={15} />}
          </button>
        }
        eyebrow={[meta.board_question_slot || 'Section B', 'Practice', `${meta.marks_total || 4} marks`].join(' · ')}
        title={meta.unit_title}
        hook={<p className="ev2-onboard-hook">Real past-paper questions, one at a time. Write, compare, mark yourself. No timer.</p>}
        heading="Choose where to practise"
        intro="Each level includes the ones before it. Start where you feel ready today."
        levels={levels}
        onSelect={setTier}
        note="The model answers are full-mark answers, so use them to compare your format line by line."
      />
    );
  }

  /* ── Practice ─────────────────────────────────────────────────────── */
  if (!currentTask) return null;

  const goTo = (p) => {
    const t = path.tasks[Math.min(Math.max(0, p), path.tasks.length - 1)];
    if (!t) return;
    updatePracticeState((prev) => ({ ...prev, activeIndex: t.index }));
    scrollTop();
  };

  const markDone = (task) => {
    if (!task || completed.includes(task.id)) return null;
    const next = [...completed, task.id];
    updatePracticeState((prev) => ({ ...prev, completed: Array.from(new Set([...(prev.completed || []), task.id])) }));
    return next;
  };

  const isLast = pos === path.tasks.length - 1;
  const unfinishedPrior = path.tasks.slice(0, -1).filter((t) => !completed.includes(t.id));
  const nextLevel = tierLevel < 3 && queue.availableLevels.includes(tierLevel + 1) ? tierLevel + 1 : null;

  const completeAndNext = () => {
    const next = markDone(currentTask);
    if (next) {
      const stage = path.stages.find((s) => s.id === currentTask.stageId);
      const stageDone = stage && stage.tasks.every((t) => next.includes(t.id));
      setToast(
        stageDone && stage.tasks.length > 1
          ? { id: Date.now(), kind: 'milestone', title: `${stripLevelPrefix(stage.label)} done`, detail: 'Steady work. Keep this pace.', duration: 2400 }
          : { id: Date.now(), kind: 'check', title: pickCheer(next.length), duration: 1300 }
      );
    }
    if (!isLast) goTo(pos + 1);
  };

  const levelUp = () => {
    markDone(currentTask);
    const tid = TIER_ORDER[nextLevel - 1];
    const p = buildCalmPracticePath(queue, nextLevel);
    const first = p.tasks.find((t) => t.level === nextLevel);
    updatePracticeState((prev) => ({ ...prev, tier: tid, activeIndex: first ? first.index : prev.activeIndex }));
    setUnlockEvent({
      id: Date.now(),
      levelNum: nextLevel,
      title: `Level ${nextLevel} unlocked`,
      tierLabel: `Level ${nextLevel} · ${TIER_COPY[tid].name}`,
      subtitle:
        nextLevel === 2
          ? 'Spot-the-mistake drills and real board questions are ready.'
          : 'Topper questions with twists, traps and tips are ready.',
      mode: 'practice',
    });
    scrollTop();
  };

  const reveal = () => {
    updatePracticeState((prev) => ({ ...prev, revealed: { ...(prev.revealed || {}), [currentTask.id]: true } }));
  };

  const isRevealed = Boolean(revealedMap[currentTask.id]);
  const answered = Boolean(practiceState.mcqAnswers?.[currentTask.id]);

  let primary;
  if (currentTask.kind === 'mcq' && !answered) {
    primary = { tone: 'quiet', long: 'Skip for now', short: 'Skip', onClick: () => (isLast ? completeAndNext() : goTo(pos + 1)) };
  } else if (currentTask.kind === 'mistake' && !isRevealed) {
    primary = { tone: 'reveal', long: 'Show what’s wrong', short: 'Show', onClick: reveal };
  } else if (currentTask.kind === 'pyq' && !isRevealed) {
    primary = { tone: 'reveal', long: 'See full-mark answer', short: 'Model answer', onClick: reveal };
  } else if (!isLast) {
    primary = { tone: 'next', long: 'Next task', short: 'Next', onClick: completeAndNext };
  } else if (unfinishedPrior.length > 0) {
    primary = {
      tone: 'finish',
      long: `${unfinishedPrior.length} left to finish`,
      short: `${unfinishedPrior.length} left`,
      onClick: () => {
        markDone(currentTask);
        goTo(path.tasks.indexOf(unfinishedPrior[0]));
      },
    };
  } else if (nextLevel) {
    primary = { tone: 'finish', long: `Start Level ${nextLevel}`, short: `Level ${nextLevel}`, onClick: levelUp };
  } else if (!completed.includes(currentTask.id)) {
    primary = {
      tone: 'finish',
      long: 'Finish practice',
      short: 'Finish',
      onClick: () => {
        markDone(currentTask);
        setToast({ id: Date.now(), kind: 'milestone', title: 'Practice complete', detail: 'You have written every type of this question. Lovely work.', duration: 3200 });
      },
    };
  } else {
    primary = { tone: 'finish', long: 'Back to study guide', short: 'Done', onClick: () => navigate(studyUrl) };
  }

  const stage = path.stages.find((s) => s.id === currentTask.stageId);
  const posInStage = stage ? stage.tasks.findIndex((t) => t.id === currentTask.id) + 1 : 1;
  const stageTotal = stage ? stage.tasks.length : 1;
  const stageName = stripLevelPrefix(currentTask.stageLabel);
  const copy = taskCopy(currentTask);
  const doneInTier = path.tasks.filter((t) => completed.includes(t.id)).length;
  const minutesLeft = path.tasks.filter((t) => !completed.includes(t.id)).reduce((n, t) => n + taskMinutes(t), 0);

  return (
    <CalmShell
      paperTheme={isPaper}
      onToggleTheme={toggleTheme}
      backTo={studyUrl}
      backLabel="Study guide"
      eyebrow={`${meta.board_question_slot || 'Section B'} · Practice`}
      title={meta.unit_title}
      subtitle={meta.word_limit}
      levelLabel={`Practice · Level ${tierLevel} ${TIER_COPY[tier].name}`}
      stages={path.stages}
      itemsKey="tasks"
      completedIds={completed}
      currentItemId={currentTask.id}
      currentItemIndex={currentTask.index}
      currentStageId={currentTask.stageId}
      currentLevelNum={currentTask.levelNum}
      maxUnlockedLevelNum={tierLevel}
      onSelectIndex={(idx) => {
        updatePracticeState((prev) => ({ ...prev, activeIndex: idx }));
        scrollTop();
      }}
      onChangeLevel={() => updatePracticeState((prev) => ({ ...prev, tier: null }))}
      onReset={() => updatePracticeState((prev) => ({ ...prev, completed: [], mcqAnswers: {}, revealed: {}, activeIndex: path.tasks[0]?.index ?? 0 }))}
      progressDone={doneInTier}
      progressTotal={path.tasks.length}
      minutesLeft={minutesLeft}
      actions={[{ key: 'study', label: 'Study guide', icon: BookOpen, to: studyUrl }]}
      stepsOpen={stepsOpen}
      onStepsOpenChange={setStepsOpen}
      sheetTitle={`Practice · Level ${tierLevel}`}
      toast={toast}
      onToastDone={dismissToast}
      unlockEvent={unlockEvent}
      onUnlockDismiss={dismissUnlock}
      canvasStyle={{ maxWidth: 820 }}
    >
      <StepTransition stepKey={currentTask.id} index={pos}>
        <CalmStepHeader
          where={stageName}
          position={`${copy.unit} ${posInStage} of ${stageTotal}`}
          minutes={taskMinutes(currentTask)}
          isDone={completed.includes(currentTask.id)}
          title={copy.title}
          subtitle={copy.sub}
        />
        <div className={`wr2-root wr2-embed ${isPaper ? 'is-paper' : ''}`}>
          {currentTask.kind === 'mcq' && (
            <McqDrillCard
              task={currentTask}
              savedChoice={practiceState.mcqAnswers?.[currentTask.id]}
              onSelectChoice={(taskId, key) =>
                updatePracticeState((prev) => ({ ...prev, mcqAnswers: { ...(prev.mcqAnswers || {}), [taskId]: key } }))
              }
            />
          )}
          {currentTask.kind === 'mistake' && <MistakeSpotCard task={currentTask} revealed={isRevealed} />}
          {currentTask.kind === 'pyq' && <PyqPracticeCard task={currentTask} meta={meta} revealed={isRevealed} />}
        </div>
      </StepTransition>

      <CalmActionBar
        canBack={pos > 0}
        onBack={() => goTo(pos - 1)}
        where={`${stageName} · ${posInStage}/${stageTotal}`}
        hint={`${doneInTier} of ${path.tasks.length} done`}
        onOpenSteps={() => setStepsOpen(true)}
        primary={primary}
      />
    </CalmShell>
  );
}
