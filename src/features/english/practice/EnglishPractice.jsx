import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { recordLastActivity } from '../../../utils/resumeActivity';
import { PRACTICE_TIER_PROFILES, normalizeEnglishPractice, buildPracticePath } from './normalizeEnglishPractice';
import { stripLevelPrefix, formatMinutes, pickCheer } from '../../lesson/path';
import useSiteTheme from '../../../components/useSiteTheme';
import Lesson, { Bar, go, wayOn } from '../../guided/Lesson';
import Levels from '../../guided/Levels';
import { openPart, slide, Step } from '../../guided/Step';
import { Briefing, ExtractQuestions, isSubDone, LongAnswer, QuickCheck } from './Tasks';

const TIER_ORDER = ['weak', 'moderate', 'topper'];
const TIER_COPY = {
  weak: { name: 'Foundation', promise: 'Quick checks, one extract with hints, and short 2-mark answers.' },
  moderate: { name: 'Board-ready', promise: 'Real board extracts, past-paper 2-mark questions and a 5-mark answer.' },
  topper: { name: 'Topper', promise: 'Tricky inference extracts, trap questions and cross-chapter 5-markers.' },
};

const STAGE = {
  'l1-mcq': 'Quick checks', 'l1-extract': 'An extract, with hints', 'l1-short': 'Short answers',
  'l2-briefing': 'Level 2', 'l2-extract': 'Board extracts', 'l2-short': 'Board short answers', 'l2-long': 'Long answers',
  'l3-briefing': 'Level 3', 'l3-extract': 'A harder extract', 'l3-short': 'Harder short answers', 'l3-long': 'Harder long answers',
};

function taskMinutes(task) {
  if (!task) return 0;
  if (task.type === 'mcq' || task.type === 'briefing') return 1;
  if (task.type === 'extract') return Math.max(3, task.item?.sub_questions?.length || 4);
  if (task.type === 'subjective') return task.marks === 5 ? 9 : 4;
  return 2;
}

function taskCopy(task) {
  if (task.type === 'mcq') return { name: 'Quick check', note: 'Pick one. You will see why straight away.' };
  if (task.type === 'extract') return { name: 'Read, then answer', note: null };
  if (task.type === 'subjective') return { name: task.marks === 5 ? 'Long answer, 5 marks' : 'Short answer, 2 marks', note: task.marks === 5 ? 'Plan three clear points, then compare with the model.' : 'Try it first, then compare with the model.' };
  return { name: `New in level ${task.levelNum}`, note: 'What this level adds.' };
}

/** The path for a level, with every task named the way the student sees it. */
function pathFor(data, tier) {
  const path = buildPracticePath(data, tier);
  const seen = {};
  const tasks = path.tasks.map((t) => {
    const { name, note } = taskCopy(t);
    seen[t.stageId] = (seen[t.stageId] || 0) + 1;
    const many = path.tasks.filter((x) => x.stageId === t.stageId).length > 1;
    return { ...t, friendlyTitle: name, note, listName: many ? `${name.split(',')[0]} ${seen[t.stageId]}` : name };
  });
  const stages = path.stages.map((s) => ({ ...s, label: STAGE[s.id] || s.label, tasks: tasks.filter((t) => t.stageId === s.id) }));
  return { ...path, tasks, stages };
}

function loadSavedPractice(storageKey) {
  try {
    const raw = localStorage.getItem(storageKey);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export default function EnglishPractice({ content, chapterId }) {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const levelParam = searchParams.get('level');
  const initialParamTier = TIER_ORDER.includes(levelParam) ? levelParam : null;

  const practiceData = useMemo(() => normalizeEnglishPractice(content), [content]);
  const storageKey = practiceData ? `lumina-ev3-practice-${practiceData.unitId}` : 'lumina-ev3-practice-default';
  const saved = useMemo(() => loadSavedPractice(storageKey), [storageKey]);

  const [tier, setTier] = useState(initialParamTier || saved.tier || null);
  const [taskByTier, setTaskByTier] = useState(saved.taskByTier || { weak: 0, moderate: 0, topper: 0 });
  const [completedTasks, setCompletedTasks] = useState(Array.isArray(saved.completedTasks) ? saved.completedTasks : []);
  const [mcqAnswers, setMcqAnswers] = useState(saved.mcqAnswers || {});
  const [extractStates, setExtractStates] = useState(saved.extractStates || {});
  const [subjectiveStates, setSubjectiveStates] = useState(saved.subjectiveStates || {});
  const paperTheme = useSiteTheme()[0] === 'paper';
  const [stepsOpen, setStepsOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const [subIdx, setSubIdx] = useState(0);
  const welcomedRef = useRef(false);

  const practicePath = useMemo(() => pathFor(practiceData, tier || 'weak'), [practiceData, tier]);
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
        : `${practiceData.meta.book || 'English'} · Practice`,
    });
  }, [practiceData, chapterId, tier, safeTaskIdx, practicePath.tasks.length]);

  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ tier, taskByTier, completedTasks, mcqAnswers, extractStates, subjectiveStates, paperTheme })
      );
    } catch {
      // Ignore quota errors
    }
  }, [storageKey, tier, taskByTier, completedTasks, mcqAnswers, extractStates, subjectiveStates, paperTheme]);

  // Gentle welcome back
  useEffect(() => {
    if (welcomedRef.current || !activeTask) return;
    welcomedRef.current = true;
    if (!tier || completedTasks.length === 0) return;
    setToast({ id: 'welcome', kind: 'welcome', title: 'Welcome back', detail: 'carry on where you left off', duration: 2800 });
  }, [tier, activeTask, completedTasks.length]);

  const dismissToast = useCallback(() => setToast(null), []);

  if (!practiceData) return null;

  const { meta } = practiceData;
  const notesUrl = `/subjects/english/chapters/${chapterId}/notes`;

  const setTaskIndex = (nextIdx) => {
    if (!tier) return;
    const clamped = Math.min(Math.max(0, nextIdx), Math.max(0, practicePath.tasks.length - 1));
    setTaskByTier((prev) => ({ ...prev, [tier]: clamped }));
    setSubIdx(0);
  };

  const markDone = (task) => {
    if (!task || completedTasks.includes(task.id)) return null;
    const next = [...completedTasks, task.id];
    setCompletedTasks(next);
    return next;
  };

  const handleCompleteAndNext = () => {
    const next = markDone(activeTask);
    if (next) {
      const stage = practicePath.stages.find((s) => s.id === activeTask.stageId);
      const stageDone = stage && stage.tasks.every((t) => next.includes(t.id));
      setToast(
        stageDone && stage.tasks.length > 1
          ? {
              id: Date.now(),
              kind: 'milestone',
              title: 'That part is done',
              
              duration: 2400,
            }
          : { id: Date.now(), kind: 'check', title: pickCheer(next.length), duration: 1300 }
      );
    }
    if (safeTaskIdx < practicePath.tasks.length - 1) setTaskIndex(safeTaskIdx + 1);
  };

  const handleLevelUp = (nextTierId) => {
    markDone(activeTask);
    const nextPath = buildPracticePath(practiceData, nextTierId);
    const nextProfile = PRACTICE_TIER_PROFILES[nextTierId];
    const startAt = nextPath.levelStartIndex?.[nextTierId];
    setTier(nextTierId);
    setSubIdx(0);
    setTaskByTier((prev) => ({ ...prev, [nextTierId]: typeof startAt === 'number' && startAt >= 0 ? startAt : 0 }));
    setToast({ id: Date.now(), title: `Level ${nextProfile.levelNum} is open.`, duration: 3200 });
  };

  const handleResetProgress = () => {
    setCompletedTasks([]);
    setMcqAnswers({});
    setExtractStates({});
    setSubjectiveStates({});
    setTaskByTier({ weak: 0, moderate: 0, topper: 0 });
  };

  // Which levels actually have questions yet
  const levelHasContent = (lvl) => {
    const p = buildPracticePath(practiceData, TIER_ORDER[lvl - 1]);
    return p.tasks.some((t) => t.levelNum === lvl && t.type !== 'briefing');
  };

  const frame = { title: meta.chapter_title, about: `Practice${meta.author_or_poet ? `, ${meta.author_or_poet}` : ''}`, backTo: notesUrl, backLabel: 'The lesson' };

  if (!tier) {
    const levels = TIER_ORDER.map((id) => {
      const lvl = PRACTICE_TIER_PROFILES[id].levelNum;
      const tasks = pathFor(practiceData, id).tasks.filter((t) => t.levelNum === lvl);
      const questions = tasks.filter((t) => t.type !== 'briefing').length;
      return {
        id,
        ...TIER_COPY[id],
        time: `${questions} questions, about ${formatMinutes(tasks.reduce((n, t) => n + taskMinutes(t), 0))}`,
        steps: tasks.length,
        done: tasks.filter((t) => completedTasks.includes(t.id)).length,
        unavailable: questions === 0,
      };
    });
    return (
      <Levels {...frame} drawing={chapterId} heading="Choose where to practise" levels={levels} onSelect={setTier}>
        <p>One question at a time. Answer, see why, move on. There is no timer, and a wrong answer shows you exactly why.</p>
      </Levels>
    );
  }

  const profile = PRACTICE_TIER_PROFILES[tier];
  const { tasks, stages } = practicePath;
  const nextTier = profile.nextTier && levelHasContent(PRACTICE_TIER_PROFILES[profile.nextTier].levelNum) ? profile.nextTier : null;
  const stage = stages.find((s) => s.id === activeTask.stageId);
  const place = stage.tasks.indexOf(activeTask) + 1;
  const { type } = activeTask;

  const jump = (index, from) => go(index > safeTaskIdx ? 1 : -1, () => setTaskIndex(index), from);
  const subs = type === 'extract' ? activeTask.item?.sub_questions || [] : [];
  const sub = subs[subIdx];
  const subKey = sub && `${activeTask.id}-${sub.sub_no}`;
  const toSub = (n) => n !== subIdx && n >= 0 && n < subs.length && slide(n > subIdx ? 1 : -1, () => setSubIdx(n));
  const longState = subjectiveStates[activeTask.id] || {};

  let primary;
  if (type === 'extract' && sub && !sub.options?.length && !extractStates[subKey]?.revealed) {
    primary = { long: 'Check the answer', tone: 'reveal', onClick: (el) => openPart(0, () => setExtractStates((prev) => ({ ...prev, [subKey]: { ...prev[subKey], revealed: true } })), el) };
  } else if (subIdx < subs.length - 1) {
    primary = { long: isSubDone(extractStates[subKey]) ? 'Next question' : 'Skip this one', tone: isSubDone(extractStates[subKey]) ? 'card' : 'quiet', onClick: () => toSub(subIdx + 1) };
  } else if (type === 'subjective' && !longState.revealed) {
    primary = { long: 'Model answer', tone: 'reveal', fly: true, onClick: (el) => openPart(2, () => setSubjectiveStates((prev) => ({ ...prev, [activeTask.id]: { ...longState, revealed: true } })), el) };
  } else if (type === 'mcq' && !mcqAnswers[activeTask.id] && safeTaskIdx < tasks.length - 1) {
    primary = { long: 'Skip this one', tone: 'quiet', onClick: () => jump(safeTaskIdx + 1) };
  } else {
    primary = wayOn({
      items: tasks,
      at: safeTaskIdx,
      done: completedTasks,
      onNext: (from) => go(1, handleCompleteAndNext, from),
      onJump: (index, from) => go(-1, () => { markDone(activeTask); setTaskIndex(index); }, from),
      end: nextTier
        ? { long: `Start level ${PRACTICE_TIER_PROFILES[nextTier].levelNum}`, tone: 'finish', onClick: (from) => go(1, () => handleLevelUp(nextTier), from) }
        : { long: 'Back to the lesson', tone: 'finish', onClick: () => { markDone(activeTask); navigate(notesUrl); } },
    });
  }

  return (
    <Lesson
      {...frame}
      level={`Level ${profile.levelNum}, ${TIER_COPY[tier].name}`}
      stages={stages}
      itemsKey="tasks"
      completedIds={completedTasks}
      currentItemId={activeTask.id}
      minutesLeft={tasks.filter((t) => !completedTasks.includes(t.id)).reduce((n, t) => n + taskMinutes(t), 0)}
      onSelectIndex={setTaskIndex}
      onChangeLevel={() => setTier(null)}
      onReset={handleResetProgress}
      actions={[{ key: 'study', label: 'The lesson', icon: BookOpen, to: notesUrl }]}
      stepsOpen={stepsOpen}
      onStepsOpenChange={setStepsOpen}
      toast={toast}
      onToastDone={dismissToast}
    >
      <React.Fragment key={activeTask.id}>
        <Step
          id={activeTask.id}
          where={`${stripLevelPrefix(stage.label)}${stage.tasks.length > 1 ? `, ${place} of ${stage.tasks.length}` : ''}`}
          title={activeTask.friendlyTitle}
          note={activeTask.note}
          aside={type === 'extract' && <blockquote className="gd-extract">{activeTask.item.extract_text}{activeTask.item.pyq_ref && <footer>{activeTask.item.pyq_ref}</footer>}</blockquote>}
        >
          {type === 'briefing' && <Briefing task={activeTask} />}
          {type === 'mcq' && <QuickCheck q={activeTask.item} picked={mcqAnswers[activeTask.id]?.selected} onPick={(selected, isCorrect) => setMcqAnswers((prev) => ({ ...prev, [activeTask.id]: { selected, isCorrect } }))} />}
          {type === 'extract' && <ExtractQuestions task={activeTask} at={subIdx} states={extractStates} onState={(key, state) => setExtractStates((prev) => ({ ...prev, [key]: state }))} onMove={toSub} />}
          {type === 'subjective' && <LongAnswer task={activeTask} state={longState} onState={(state) => setSubjectiveStates((prev) => ({ ...prev, [activeTask.id]: state }))} />}
        </Step>
        <Bar
          canBack={safeTaskIdx > 0 || subIdx > 0}
          onBack={() => (subIdx > 0 ? toSub(subIdx - 1) : jump(safeTaskIdx - 1, document.querySelector('.gd-step h1')))}
          mid={`Question ${safeTaskIdx + 1} of ${tasks.length}`}
          read={subs.length ? (subIdx + 0.6) / subs.length : 0.6}
          primary={primary}
        />
      </React.Fragment>
    </Lesson>
  );
}
