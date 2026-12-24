import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Navigate, useParams, useNavigate } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { loadWritingPracticeUnit, buildPracticeQueue, loadPracticeState, savePracticeState } from './practiceQueue';
import { recordLastActivity } from '../../utils/resumeActivity';
import { stripLevelPrefix, formatMinutes, pickCheer } from '../lesson/path';
import { Choices, firstLetter, Why } from '../guided/Answers';
import Lesson, { Bar, go, wayOn } from '../guided/Lesson';
import Levels from '../guided/Levels';
import { openPart, Step } from '../guided/Step';
import { PastPaper, SpotTheSlip } from './Tasks';
import { aboutWords, slotName } from './writingUnits';

const TIER_ORDER = ['weak', 'moderate', 'topper'];
const TIER_COPY = {
  weak: { name: 'Foundation', promise: 'Quick format checks, then past-paper questions with a plan to lean on.' },
  moderate: { name: 'Board-ready', promise: 'Spot the mistake, then real board questions on your own.' },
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
  if (t.kind === 'mcq') return { name: 'Quick check', note: 'Pick one. You will see why straight away.' };
  if (t.kind === 'mistake') return { name: 'Spot the mistake', note: 'Read it like an examiner. Then see what went wrong.' };
  const name = t.item?.sub_type || 'Past-paper question';
  if (t.variant === 'guided') return { name, note: 'Plan it, write it, then compare with a full-mark answer.' };
  if (t.variant === 'topper') return { name, note: 'There is a twist in this one. Read the question twice.' };
  return { name, note: 'Write it on your own, then mark yourself honestly.' };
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
        friendlyTitle: taskCopy(t).name,
        note: taskCopy(t).note,
        listName: t.kind === 'pyq' ? taskCopy(t).name : t.label,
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

export default function WritingPractice() {
  const { skillId } = useParams();
  const navigate = useNavigate();
  const studyUrl = `/subjects/english/writing/${skillId}`;

  const [loadState, setLoadState] = useState({ loading: true, status: 'loading', data: null });
  const [practiceState, setPracticeState] = useState(() => loadPracticeState(skillId));
  const [stepsOpen, setStepsOpen] = useState(false);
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
    if (welcomedRef.current || !currentTask) return;
    welcomedRef.current = true;
    if (!tier || completed.length === 0) return;
    setToast({ id: 'welcome', kind: 'welcome', title: 'Welcome back', detail: 'carry on where you left off', duration: 2800 });
  }, [tier, currentTask, completed.length]);

  const dismissToast = useCallback(() => setToast(null), []);

  const updatePracticeState = (updater) => {
    setPracticeState((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      savePracticeState(skillId, next);
      return next;
    });
  };

  if (loadState.loading) return <div className="app-wait" />;
  if (loadState.status === 'missing') return <Navigate to={studyUrl} replace />;
  if (loadState.status !== 'ready' || queue.tasks.length === 0) throw new Error('These questions are not in the format the app reads.');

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
  };

  const frame = { title: meta.unit_title, about: ['Practice', slotName(meta.board_question_slot), `${meta.marks_total || 4} marks`, aboutWords(meta.word_limit)].filter(Boolean).join(', '), backTo: studyUrl, backLabel: 'The lesson' };

  if (!tier) {
    const levels = TIER_ORDER.map((id, i) => {
      const tasks = queue.tasks.filter((t) => t.level === i + 1);
      return {
        id,
        ...TIER_COPY[id],
        time: `${tasks.length} questions, about ${formatMinutes(tasks.reduce((n, t) => n + taskMinutes(t), 0))}`,
        steps: tasks.length,
        done: tasks.filter((t) => completed.includes(t.id)).length,
        unavailable: tasks.length === 0,
      };
    });
    return (
      <Levels {...frame} drawing={skillId} heading="Choose where to practise" levels={levels} onSelect={setTier}>
        <p>Real past-paper questions, one at a time. Write, compare, and mark yourself. There is no timer.</p>
      </Levels>
    );
  }

  if (!currentTask) return null;

  const goTo = (p) => {
    const t = path.tasks[Math.min(Math.max(0, p), path.tasks.length - 1)];
    if (!t) return;
    updatePracticeState((prev) => ({ ...prev, activeIndex: t.index }));
  };

  const markDone = (task) => {
    if (!task || completed.includes(task.id)) return null;
    const next = [...completed, task.id];
    updatePracticeState((prev) => ({ ...prev, completed: Array.from(new Set([...(prev.completed || []), task.id])) }));
    return next;
  };

  const isLast = pos === path.tasks.length - 1;
  const nextLevel = tierLevel < 3 && queue.availableLevels.includes(tierLevel + 1) ? tierLevel + 1 : null;

  const completeAndNext = () => {
    const next = markDone(currentTask);
    if (next) {
      const stage = path.stages.find((s) => s.id === currentTask.stageId);
      const stageDone = stage && stage.tasks.every((t) => next.includes(t.id));
      setToast(
        stageDone && stage.tasks.length > 1
          ? { id: Date.now(), kind: 'milestone', title: 'That part is done', duration: 2400 }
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
    setToast({ id: Date.now(), title: `Level ${nextLevel} is open.`, duration: 3200 });
  };

  const { kind, id } = currentTask;
  const shown = Boolean(revealedMap[id]);
  const picked = practiceState.mcqAnswers?.[id];
  const stage = path.stages.find((s) => s.id === currentTask.stageId);
  const jump = (p, from) => go(p > pos ? 1 : -1, () => goTo(p), from);
  const reveal = (from) => openPart(kind === 'mistake' ? 1 : 2, () => updatePracticeState((prev) => ({ ...prev, revealed: { ...(prev.revealed || {}), [id]: true } })), from);

  let primary;
  if (kind === 'mcq' && !picked && !isLast) primary = { long: 'Skip this one', tone: 'quiet', onClick: () => jump(pos + 1) };
  else if (kind !== 'mcq' && !shown) primary = { long: kind === 'mistake' ? 'What went wrong' : 'The full-mark answer', tone: 'reveal', fly: true, onClick: reveal };
  else {
    primary = wayOn({
      items: path.tasks,
      at: pos,
      done: completed,
      onNext: (from) => go(1, completeAndNext, from),
      onJump: (p, from) => go(-1, () => { markDone(currentTask); goTo(p); }, from),
      end: nextLevel
        ? { long: `Start level ${nextLevel}`, tone: 'finish', onClick: (from) => go(1, levelUp, from) }
        : { long: 'Back to the lesson', tone: 'finish', onClick: () => { markDone(currentTask); navigate(studyUrl); } },
    });
  }

  return (
    <Lesson
      {...frame}
      level={`Level ${tierLevel}, ${TIER_COPY[tier].name}`}
      stages={path.stages.map((s) => ({ ...s, tasks: s.tasks.map((t) => ({ ...t, index: path.tasks.indexOf(t) })) }))}
      itemsKey="tasks"
      completedIds={completed}
      currentItemId={id}
      minutesLeft={path.tasks.filter((t) => !completed.includes(t.id)).reduce((n, t) => n + taskMinutes(t), 0)}
      onSelectIndex={goTo}
      onChangeLevel={() => updatePracticeState((prev) => ({ ...prev, tier: null }))}
      onReset={() => updatePracticeState((prev) => ({ ...prev, completed: [], mcqAnswers: {}, revealed: {}, activeIndex: path.tasks[0]?.index ?? 0 }))}
      actions={[{ key: 'study', label: 'The lesson', icon: BookOpen, to: studyUrl }]}
      stepsOpen={stepsOpen}
      onStepsOpenChange={setStepsOpen}
      toast={toast}
      onToastDone={dismissToast}
    >
      <React.Fragment key={id}>
        <Step
          id={id}
          where={`${stripLevelPrefix(stage.label)}${stage.tasks.length > 1 ? `, ${stage.tasks.indexOf(currentTask) + 1} of ${stage.tasks.length}` : ''}`}
          title={currentTask.friendlyTitle}
          note={currentTask.note}
        >
          {kind === 'mcq' && (
            <>
              <h2 className="gd-ask">{currentTask.item.question}</h2>
              <Choices label={currentTask.item.question} options={currentTask.item.options} picked={picked} right={firstLetter(currentTask.item.correct_option)} onPick={(key) => updatePracticeState((prev) => ({ ...prev, mcqAnswers: { ...(prev.mcqAnswers || {}), [id]: key } }))} />
              <Why picked={picked} right={firstLetter(currentTask.item.correct_option)}><p className="gd-read">{currentTask.item.why_correct}</p></Why>
            </>
          )}
          {kind === 'mistake' && <SpotTheSlip q={currentTask.item} shown={shown} />}
          {kind === 'pyq' && <PastPaper q={currentTask.item} meta={meta} shown={shown} />}
        </Step>
        <Bar canBack={pos > 0} onBack={() => jump(pos - 1, document.querySelector('.gd-step h1'))} mid={`Question ${pos + 1} of ${path.tasks.length}`} read={0.6} primary={primary} />
      </React.Fragment>
    </Lesson>
  );
}
