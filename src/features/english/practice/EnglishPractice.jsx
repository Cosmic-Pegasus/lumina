import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BookOpen, CheckCircle2, Sun, Moon } from 'lucide-react';
import '../../lesson/lesson.css';
import '../../lesson/path.css';
import '../../lesson/practice.css';
import { recordLastActivity } from '../../../utils/resumeActivity';
import { PRACTICE_TIER_PROFILES, normalizeEnglishPractice, buildPracticePath } from './normalizeEnglishPractice';
import McqTaskView from './McqTaskView';
import ExtractTaskView, { isSubDone } from './ExtractTaskView';
import SubjectiveTaskView from './SubjectiveTaskView';
import LessonShell from '../../lesson/LessonShell';
import LevelPicker from '../../lesson/LevelPicker';
import { StepTransition, StepHeader, ActionBar } from '../../lesson/StepParts';
import { stripLevelPrefix, formatMinutes, pickCheer } from '../../lesson/path';

const TIER_ORDER = ['weak', 'moderate', 'topper'];
const TIER_COPY = {
  weak: { name: 'Foundation', promise: 'Quick checks, one extract with hints, and short 2-mark answers.' },
  moderate: { name: 'Board-Ready', promise: 'Real board extracts, past-paper 2-mark questions and a 5-mark answer.' },
  topper: { name: 'Topper', promise: 'Tricky inference extracts, trap questions and cross-chapter 5-markers.' },
};

function taskMinutes(task) {
  if (!task) return 0;
  if (task.type === 'mcq' || task.type === 'briefing') return 1;
  if (task.type === 'extract') return Math.max(3, task.item?.sub_questions?.length || 4);
  if (task.type === 'subjective') return task.marks === 5 ? 9 : 4;
  return 2;
}

function taskCopy(task) {
  switch (task?.type) {
    case 'mcq':
      return { title: 'Quick check', sub: 'Pick one. You will see why straight away.', unit: 'Question' };
    case 'extract':
      return {
        title: task.guided ? 'Read, then answer (with hints)' : 'Read, then answer',
        sub: 'Read the extract once, slowly. Then take the questions one at a time.',
        unit: 'Extract',
      };
    case 'subjective':
      return task.marks === 5
        ? { title: 'Long answer · 5 marks', sub: 'Plan three clear points, then compare with the model.', unit: 'Question' }
        : { title: 'Short answer · 2 marks', sub: 'A rough try is enough. Then check it against the model.', unit: 'Question' };
    case 'briefing':
      return { title: task.title, sub: 'A quick look at what this level adds.', unit: 'Intro' };
    default:
      return { title: task?.title || '', sub: '', unit: 'Task' };
  }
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
  const [paperTheme, setPaperTheme] = useState(Boolean(saved.paperTheme));
  const [stepsOpen, setStepsOpen] = useState(false);
  const [unlockEvent, setUnlockEvent] = useState(null);
  const [toast, setToast] = useState(null);
  const [subIdx, setSubIdx] = useState(0);
  const welcomedRef = useRef(false);

  const practicePath = useMemo(() => buildPracticePath(practiceData, tier || 'weak'), [practiceData, tier]);
  const currentTaskIdx = tier ? taskByTier[tier] || 0 : 0;
  const safeTaskIdx = Math.min(Math.max(0, currentTaskIdx), Math.max(0, practicePath.tasks.length - 1));
  const activeTask = practicePath.tasks[safeTaskIdx];

  useEffect(() => {
    setSubIdx(0);
  }, [activeTask?.id]);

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
    if (welcomedRef.current || !tier || !activeTask || completedTasks.length === 0) return;
    welcomedRef.current = true;
    setToast({ id: 'welcome', kind: 'welcome', title: 'Welcome back', detail: 'Picking up where you left off.', duration: 2800 });
  }, [tier, activeTask, completedTasks.length]);

  const dismissToast = useCallback(() => setToast(null), []);
  const dismissUnlock = useCallback(() => setUnlockEvent(null), []);

  if (!practiceData) return null;

  const { meta } = practiceData;
  const notesUrl = `/subjects/english/chapters/${chapterId}/notes`;
  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  const setTaskIndex = (nextIdx) => {
    if (!tier) return;
    const clamped = Math.min(Math.max(0, nextIdx), Math.max(0, practicePath.tasks.length - 1));
    setTaskByTier((prev) => ({ ...prev, [tier]: clamped }));
    scrollTop();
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
              title: `${stripLevelPrefix(stage.label)} done`,
              detail: 'Steady work. Keep this pace.',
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
    setTaskByTier((prev) => ({ ...prev, [nextTierId]: typeof startAt === 'number' && startAt >= 0 ? startAt : 0 }));
    if (nextProfile) {
      setUnlockEvent({
        id: Date.now(),
        levelNum: nextProfile.levelNum,
        title: `Level ${nextProfile.levelNum} unlocked`,
        tierLabel: `Level ${nextProfile.levelNum} · ${TIER_COPY[nextTierId].name}`,
        subtitle:
          nextProfile.levelNum === 2
            ? 'Board extracts and past-paper questions are ready for you.'
            : 'Tricky extracts and topper 5-mark answers are ready for you.',
        mode: 'practice',
      });
    }
    scrollTop();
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

  /* ── Level picker ─────────────────────────────────────────────────── */
  if (!tier) {
    const levels = TIER_ORDER.map((tid) => {
      const profile = PRACTICE_TIER_PROFILES[tid];
      const lvl = profile.levelNum;
      const p = buildPracticePath(practiceData, tid);
      const levelTasks = p.tasks.filter((t) => t.levelNum === lvl);
      const done = levelTasks.filter((t) => completedTasks.includes(t.id)).length;
      const mins = levelTasks.reduce((n, t) => n + taskMinutes(t), 0);
      const questions = levelTasks.filter((t) => t.type !== 'briefing').length;
      return {
        id: tid,
        levelNum: lvl,
        name: TIER_COPY[tid].name,
        promise: TIER_COPY[tid].promise,
        timeLabel: questions ? `${questions} questions · about ${formatMinutes(mins)}` : null,
        started: done > 0,
        finished: levelTasks.length > 0 && done === levelTasks.length,
        pct: levelTasks.length ? Math.round((done / levelTasks.length) * 100) : 0,
        unavailable: questions === 0,
      };
    });
    return (
      <LevelPicker
        paperTheme={paperTheme}
        backTo={notesUrl}
        backLabel="Chapter study"
        topActions={
          <button
            type="button"
            className="ev2-icon-btn"
            onClick={() => setPaperTheme((p) => !p)}
            aria-label={paperTheme ? 'Switch to night reading' : 'Switch to day reading'}
          >
            {paperTheme ? <Moon size={15} /> : <Sun size={15} />}
          </button>
        }
        eyebrow={`${meta.book || 'English'} · Practice`}
        title={meta.chapter_title}
        hook={<p className="ev2-onboard-hook">One question at a time. Answer, see why, move on. No timer, no pressure.</p>}
        heading="Choose where to practise"
        intro="Each level builds on the one before. Pick the one that matches where you are today."
        levels={levels}
        onSelect={setTier}
        note="Wrong answers are fine here. Every one shows you exactly why."
      />
    );
  }

  /* ── Practice ─────────────────────────────────────────────────────── */
  const tierProfile = PRACTICE_TIER_PROFILES[tier];
  const doneInTier = practicePath.tasks.filter((t) => completedTasks.includes(t.id)).length;
  const isLastTask = safeTaskIdx === practicePath.tasks.length - 1;
  const unfinishedPrior = practicePath.tasks.slice(0, -1).filter((t) => !completedTasks.includes(t.id));
  const nextTierId = tierProfile.nextTier;
  const nextTierReady = nextTierId && levelHasContent(PRACTICE_TIER_PROFILES[nextTierId].levelNum);
  const minutesLeft = practicePath.tasks.filter((t) => !completedTasks.includes(t.id)).reduce((n, t) => n + taskMinutes(t), 0);

  const stage = practicePath.stages.find((s) => s.id === activeTask?.stageId);
  const posInStage = stage ? stage.tasks.findIndex((t) => t.id === activeTask.id) + 1 : 1;
  const stageTotal = stage ? stage.tasks.length : 1;
  const stageName = stripLevelPrefix(activeTask?.stageLabel || '');
  const copy = taskCopy(activeTask);

  // Units for the bottom bar (extract parts)
  const subQs = activeTask?.type === 'extract' ? activeTask.item?.sub_questions || [] : [];
  const subDoneCount = subQs.filter((sq) => isSubDone(extractStates[`${activeTask.id}-${sq.sub_no}`])).length;
  const currentSub = subQs[Math.min(subIdx, Math.max(0, subQs.length - 1))];
  const currentSubKey = currentSub ? `${activeTask.id}-${currentSub.sub_no}` : null;
  const currentSubState = currentSubKey ? extractStates[currentSubKey] || {} : {};
  const subjState = activeTask?.type === 'subjective' ? subjectiveStates[activeTask.id] || {} : {};

  const advanceLabel = isLastTask ? 'Finish' : 'Next question';
  const advance = () => {
    if (!isLastTask) return handleCompleteAndNext();
    if (nextTierReady && unfinishedPrior.length === 0) return handleLevelUp(nextTierId);
    if (unfinishedPrior.length > 0) {
      markDone(activeTask);
      return setTaskIndex(unfinishedPrior[0].index);
    }
    markDone(activeTask);
    setToast({ id: Date.now(), kind: 'milestone', title: 'Practice complete', detail: 'Lovely work. Come back before the exam for a quick round.', duration: 3200 });
    return undefined;
  };
  const finishPrimary = () => {
    if (!isLastTask) return { tone: 'next', long: 'Next question', short: 'Next', onClick: advance };
    if (unfinishedPrior.length > 0)
      return { tone: 'finish', long: `${unfinishedPrior.length} left to finish`, short: `${unfinishedPrior.length} left`, onClick: advance };
    if (nextTierReady)
      return {
        tone: 'finish',
        long: `Start Level ${PRACTICE_TIER_PROFILES[nextTierId].levelNum}`,
        short: `Level ${PRACTICE_TIER_PROFILES[nextTierId].levelNum}`,
        onClick: advance,
      };
    return completedTasks.includes(activeTask?.id)
      ? { tone: 'finish', long: 'Back to chapter', short: 'Done', onClick: () => navigate(notesUrl) }
      : { tone: 'finish', long: advanceLabel, short: 'Finish', onClick: advance };
  };

  let primary;
  if (activeTask?.type === 'mcq' && !mcqAnswers[activeTask.id]) {
    primary = { tone: 'quiet', long: 'Skip for now', short: 'Skip', onClick: () => (isLastTask ? advance() : setTaskIndex(safeTaskIdx + 1)) };
  } else if (activeTask?.type === 'extract' && currentSub && !currentSub.options?.length && !currentSubState.revealed) {
    primary = {
      tone: 'reveal',
      long: 'Check answer',
      short: 'Check',
      onClick: () => setExtractStates((prev) => ({ ...prev, [currentSubKey]: { ...currentSubState, revealed: true } })),
    };
  } else if (activeTask?.type === 'extract' && subIdx < subQs.length - 1) {
    const nextSub = subQs[subIdx + 1];
    primary = {
      tone: 'card',
      long: isSubDone(currentSubState) ? `Next part (${nextSub.sub_no})` : `Skip to (${nextSub.sub_no})`,
      short: `Next (${nextSub.sub_no})`,
      onClick: () => {
        setSubIdx((i) => i + 1);
        scrollTop();
      },
    };
  } else if (activeTask?.type === 'subjective' && !subjState.revealed) {
    primary = {
      tone: 'reveal',
      long: 'See model answer',
      short: 'Model answer',
      onClick: () => setSubjectiveStates((prev) => ({ ...prev, [activeTask.id]: { ...subjState, revealed: true } })),
    };
  } else if (activeTask?.type === 'briefing' && !isLastTask) {
    primary = { tone: 'next', long: 'Let’s begin', short: 'Begin', onClick: advance };
  } else {
    primary = finishPrimary();
  }

  return (
    <LessonShell
      paperTheme={paperTheme}
      onToggleTheme={() => setPaperTheme((p) => !p)}
      backTo={notesUrl}
      backLabel="Chapter study"
      eyebrow={`${meta.book || 'English'} · Practice`}
      title={meta.chapter_title}
      levelLabel={`Practice · Level ${tierProfile.levelNum} ${TIER_COPY[tier].name}`}
      stages={practicePath.stages}
      itemsKey="tasks"
      completedIds={completedTasks}
      currentItemId={activeTask?.id}
      currentItemIndex={safeTaskIdx}
      currentStageId={activeTask?.stageId}
      currentLevelNum={activeTask?.levelNum || tierProfile.levelNum}
      maxUnlockedLevelNum={tierProfile.levelNum}
      onSelectIndex={setTaskIndex}
      onChangeLevel={() => setTier(null)}
      onReset={handleResetProgress}
      progressDone={doneInTier}
      progressTotal={practicePath.tasks.length}
      minutesLeft={minutesLeft}
      actions={[{ key: 'study', label: 'Study notes', icon: BookOpen, to: notesUrl }]}
      stepsOpen={stepsOpen}
      onStepsOpenChange={setStepsOpen}
      sheetTitle={`Practice · Level ${tierProfile.levelNum}`}
      toast={toast}
      onToastDone={dismissToast}
      unlockEvent={unlockEvent}
      onUnlockDismiss={dismissUnlock}
      canvasStyle={{ maxWidth: activeTask?.type === 'extract' ? 1140 : 820 }}
    >
      {activeTask && (
        <>
          <StepTransition stepKey={activeTask.id} index={safeTaskIdx}>
            <StepHeader
              where={stageName}
              position={`${copy.unit} ${posInStage} of ${stageTotal}`}
              minutes={taskMinutes(activeTask)}
              isDone={completedTasks.includes(activeTask.id)}
              newLabel={activeTask.newLabel}
              title={copy.title}
              subtitle={copy.sub}
            />

            {activeTask.type === 'briefing' && (
              <div className="ev2-prac-card">
                <div className="ev2-prac-brief">
                  {(activeTask.unlockedItems || []).map((item, idx) => (
                    <div key={idx} className="ev2-prac-brief-item">
                      <span className="ev2-prac-brief-dot">{idx + 1}</span>
                      <div>
                        <strong>{item.label}</strong>
                        <p>{item.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
                {activeTask.alreadyMastered?.length > 0 && (
                  <div className="ev2-prac-mastered">
                    <span className="ev2-cell-label">Already done in earlier levels</span>
                    {activeTask.alreadyMastered.map((line, i) => (
                      <span key={i}>
                        <CheckCircle2 size={13} style={{ color: 'var(--positive)', flexShrink: 0, transform: 'translateY(2px)' }} />
                        {line}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeTask.type === 'mcq' && (
              <McqTaskView
                task={activeTask}
                savedAnswer={mcqAnswers[activeTask.id]}
                onAnswer={(id, ans) => setMcqAnswers((prev) => ({ ...prev, [id]: ans }))}
              />
            )}

            {activeTask.type === 'extract' && (
              <ExtractTaskView
                task={activeTask}
                savedExtractState={extractStates}
                onUpdateExtractState={(subKey, st) => setExtractStates((prev) => ({ ...prev, [subKey]: st }))}
                subIdx={subIdx}
                onSubIdxChange={setSubIdx}
              />
            )}

            {activeTask.type === 'subjective' && (
              <SubjectiveTaskView
                task={activeTask}
                savedState={subjectiveStates[activeTask.id]}
                onUpdateState={(id, st) => setSubjectiveStates((prev) => ({ ...prev, [id]: st }))}
              />
            )}
          </StepTransition>

          <ActionBar
            canBack={safeTaskIdx > 0 || subIdx > 0}
            onBack={() => (subIdx > 0 ? setSubIdx((i) => i - 1) : setTaskIndex(safeTaskIdx - 1))}
            where={`${stageName} · ${posInStage}/${stageTotal}`}
            unitCount={subQs.length}
            unitDone={subDoneCount}
            hint={`${doneInTier} of ${practicePath.tasks.length} done`}
            onOpenSteps={() => setStepsOpen(true)}
            primary={primary}
          />
        </>
      )}
    </LessonShell>
  );
}
