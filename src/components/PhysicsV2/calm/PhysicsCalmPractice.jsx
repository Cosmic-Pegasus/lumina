import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen, Sun, Moon } from 'lucide-react';
import { recordLastActivity } from '../../../utils/resumeActivity';
import CalmShell from '../../EnglishV2/calm/CalmShell';
import CalmLevelPicker from '../../EnglishV2/calm/CalmLevelPicker';
import { StepTransition, CalmStepHeader, CalmActionBar } from '../../EnglishV2/calm/CalmStep';
import { stripLevelPrefix, formatMinutes, pickCheer } from '../../EnglishV2/calmPath';
import { normalizePhysicsPractice } from '../normalizePhysicsPractice';
import { normalizePhysicsCalm, PHYSICS_TIER_ORDER, shorten } from './physicsCalmPath';
import { McqTask, AssertionTask, StagedTask, MissingStepTask, SpotMistakeTask, CaseStudyTask } from './PhysicsPracticeTasks';
import '../../EnglishV2/calmPractice.css';
import '../physicsV2.css';
import './physicsCalm.css';

const TIER_COPY = {
  weak: { name: 'Foundation', promise: 'Quick unit checks, starter numericals and filling in core derivations.' },
  moderate: { name: 'Board-Ready', promise: 'Spot the mistake, real board numericals and a full 4-mark case study.' },
  topper: { name: 'Topper', promise: 'Assertion–reason traps, graph twists and the trickiest board questions.' },
};

const STAGE_NAMES = {
  1: { formula_unit_mcq: 'Quick checks', pen_paper_numerical: 'Numericals', missing_step_derivation: 'Fill the derivation' },
  2: {
    spot_the_mistake: 'Spot the mistake',
    pen_paper_numerical: 'Board numericals',
    board_pyq_subjective: 'Board questions',
    case_study_4m: 'Case study',
    missing_step_derivation: 'Fill the derivation',
  },
  3: {
    assertion_reason_trap: 'Assertion & reason',
    graph_diagram_twist: 'Graph twists',
    board_pyq_subjective: 'Topper questions',
    pen_paper_numerical: 'Topper numericals',
  },
};

const COPY = {
  formula_unit_mcq: { title: 'Quick check', sub: 'Pick one. You’ll see why straight away.', unit: 'Question', mins: 1 },
  assertion_reason_trap: {
    title: 'Assertion and reason',
    sub: 'Is each line true? Then, does the reason explain the assertion?',
    unit: 'Question',
    mins: 2,
  },
  pen_paper_numerical: { title: 'Solve it on paper', sub: 'Work it out first. Check your setup, then the full solution.', unit: 'Problem', mins: 5 },
  board_pyq_subjective: { title: 'Board question', sub: 'Write your answer, then mark yourself against the board points.', unit: 'Question', mins: 5 },
  graph_diagram_twist: { title: 'Read the graph', sub: 'Use what the graph shows, then check it step by step.', unit: 'Question', mins: 4 },
  missing_step_derivation: { title: 'Fill the missing lines', sub: 'Write the missing lines yourself, then open each to check.', unit: 'Derivation', mins: 4 },
  spot_the_mistake: { title: 'Spot the mistake', sub: 'Read it like an examiner. One line is wrong.', unit: 'Solution', mins: 3 },
  case_study_4m: { title: '4-mark case study', sub: 'Read the passage once, then go part by part.', unit: 'Case', mins: 8 },
};

const STAGED = new Set(['pen_paper_numerical', 'board_pyq_subjective', 'graph_diagram_twist']);

const plainText = (s) =>
  String(s || '')
    .replace(/\$([^$]*)\$/g, (_, m) => m.replace(/\\[a-zA-Z]+/g, '').replace(/[{}^_\\]/g, '').replace(/\s+/g, ' '))
    .replace(/\s+/g, ' ')
    .trim();

function taskPreview(item) {
  return (
    item.question_latex ||
    item.stage_1_prompt?.question_latex ||
    item.assertion_latex ||
    item.prompt_title ||
    item.problem_latex ||
    item.passage_latex ||
    ''
  );
}

function buildTasks(practice) {
  const all = [];
  PHYSICS_TIER_ORDER.forEach((tierId, ti) => {
    const level = ti + 1;
    const items = practice?.tiers?.[tierId]?.items || [];
    const order = [];
    items.forEach((it) => {
      if (!order.includes(it.drill_type)) order.push(it.drill_type);
    });
    const sorted = [...items].sort((a, b) => order.indexOf(a.drill_type) - order.indexOf(b.drill_type));
    sorted.forEach((item) => {
      const stageName = STAGE_NAMES[level][item.drill_type] || 'Practice';
      all.push({
        id: `${level}-${item.id}`,
        item,
        kind: item.drill_type,
        levelNum: level,
        stageId: `P${level}-${item.drill_type}`,
        stageLabel: `Level ${level} · ${stageName}`,
        shortTitle: shorten(plainText(taskPreview(item)), 34) || COPY[item.drill_type]?.title,
      });
    });
  });
  return all.map((t, index) => ({ ...t, index }));
}

function buildPath(allTasks, tierLevel) {
  const tasks = allTasks.filter((t) => t.levelNum <= tierLevel);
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

const stateKey = (chapterId) => `lumina-phc-practice-${chapterId}`;
const EMPTY = { tier: null, activeIndex: 0, completed: [], answers: {}, stage: {}, ticks: {}, picks: {}, blanks: {}, revealAll: {}, caseSub: {}, caseOpen: {} };

function loadState(chapterId) {
  try {
    const raw = localStorage.getItem(stateKey(chapterId));
    return raw ? { ...EMPTY, ...JSON.parse(raw) } : { ...EMPTY };
  } catch {
    return { ...EMPTY };
  }
}

export default function PhysicsCalmPractice({ questionContent, studyContent, chapterId = 'electric-charges' }) {
  const navigate = useNavigate();
  const studyUrl = `/subjects/physics/chapters/${chapterId}/notes`;
  const practice = useMemo(() => normalizePhysicsPractice(questionContent, chapterId), [questionContent, chapterId]);
  const study = useMemo(() => normalizePhysicsCalm(studyContent, chapterId), [studyContent, chapterId]);
  const graphMap = useMemo(() => {
    const map = {};
    [study?.l1, study?.l2, study?.l3].forEach((l) => (l?.graphs || []).forEach((g) => g?.id && (map[g.id] = g)));
    return map;
  }, [study]);
  const allTasks = useMemo(() => buildTasks(practice), [practice]);
  const levelsWithTasks = useMemo(() => [1, 2, 3].filter((l) => allTasks.some((t) => t.levelNum === l)), [allTasks]);

  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('lumina_ev2_theme') || 'dark';
    } catch {
      return 'dark';
    }
  });
  const [ps, setPs] = useState(() => loadState(chapterId));
  const [stepsOpen, setStepsOpen] = useState(false);
  const [unlockEvent, setUnlockEvent] = useState(null);
  const [toast, setToast] = useState(null);
  const welcomedRef = useRef(false);

  const tier = ps.tier;
  const tierLevel = tier ? PHYSICS_TIER_ORDER.indexOf(tier) + 1 : 1;
  const path = useMemo(() => buildPath(allTasks, tierLevel), [allTasks, tierLevel]);
  const posRaw = path.tasks.findIndex((t) => t.index === (ps.activeIndex || 0));
  const pos = posRaw >= 0 ? posRaw : 0;
  const current = path.tasks[pos];
  const completed = ps.completed || [];
  const chapterTitle = practice?.meta?.chapter_title || study?.meta?.chapter_title || 'Physics';

  useEffect(() => {
    if (!practice) return;
    recordLastActivity({
      path: `/subjects/physics/chapters/${chapterId}/practice`,
      title: chapterTitle,
      section: 'Physics Practice',
      detail: tier ? `Level ${tierLevel} · Task ${pos + 1} of ${path.tasks.length}` : 'Physics Practice',
    });
  }, [practice, chapterId, chapterTitle, tier, tierLevel, pos, path.tasks.length]);

  useEffect(() => {
    if (welcomedRef.current || !tier || !current || completed.length === 0) return;
    welcomedRef.current = true;
    setToast({ id: 'welcome', kind: 'welcome', title: 'Welcome back', detail: 'Picking up where you left off.', duration: 2800 });
  }, [tier, current, completed.length]);

  const dismissToast = useCallback(() => setToast(null), []);
  const dismissUnlock = useCallback(() => setUnlockEvent(null), []);

  const update = (updater) => {
    setPs((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try {
        localStorage.setItem(stateKey(chapterId), JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };
  const setIn = (field, id, value) => update((prev) => ({ ...prev, [field]: { ...(prev[field] || {}), [id]: value } }));

  const toggleTheme = () =>
    setTheme((prev) => {
      const next = prev === 'paper' ? 'dark' : 'paper';
      try {
        localStorage.setItem('lumina_ev2_theme', next);
      } catch {
        // ignore
      }
      return next;
    });

  const isPaper = theme === 'paper';
  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const minsOf = (t) => COPY[t.kind]?.mins || 3;

  const setTier = (tid) => {
    update((prev) => {
      const lvl = PHYSICS_TIER_ORDER.indexOf(tid) + 1;
      const p = buildPath(allTasks, lvl);
      const stillIn = p.tasks.some((t) => t.index === prev.activeIndex);
      const firstOpen = p.tasks.find((t) => !(prev.completed || []).includes(t.id));
      return { ...prev, tier: tid, activeIndex: stillIn && prev.tier ? prev.activeIndex : (firstOpen || p.tasks[0])?.index ?? 0 };
    });
    welcomedRef.current = true;
    scrollTop();
  };

  const themeButton = (
    <button type="button" className="ev2-icon-btn" onClick={toggleTheme} aria-label="Switch reading theme">
      {isPaper ? <Moon size={15} /> : <Sun size={15} />}
    </button>
  );

  /* ── Level picker ─────────────────────────────────────────────────── */
  if (!tier) {
    const levels = PHYSICS_TIER_ORDER.map((tid, i) => {
      const lvl = i + 1;
      const levelTasks = allTasks.filter((t) => t.levelNum === lvl);
      const done = levelTasks.filter((t) => completed.includes(t.id)).length;
      const mins = levelTasks.reduce((n, t) => n + minsOf(t), 0);
      return {
        id: tid,
        levelNum: lvl,
        name: TIER_COPY[tid].name,
        promise: TIER_COPY[tid].promise,
        timeLabel: levelTasks.length ? `${levelTasks.length} tasks · about ${formatMinutes(mins)}` : null,
        started: done > 0,
        finished: levelTasks.length > 0 && done === levelTasks.length,
        pct: levelTasks.length ? Math.round((done / levelTasks.length) * 100) : 0,
        unavailable: levelTasks.length === 0,
      };
    });
    return (
      <CalmLevelPicker
        paperTheme={isPaper}
        backTo={studyUrl}
        backLabel="Study guide"
        topActions={themeButton}
        eyebrow="Physics · Practice"
        title={chapterTitle}
        hook={<p className="ev2-onboard-hook">Real board questions, one at a time. Solve on paper, check your setup, then mark yourself. No timer.</p>}
        heading="Choose where to practise"
        intro="Each level includes the ones before it. Start where you feel ready today."
        levels={levels}
        onSelect={setTier}
        note="Keep a pen and rough paper next to you. Writing it out is what makes it stick."
      />
    );
  }

  if (!current) return null;

  /* ── Flow ─────────────────────────────────────────────────────────── */
  const goTo = (p) => {
    const t = path.tasks[Math.min(Math.max(0, p), path.tasks.length - 1)];
    if (!t) return;
    update((prev) => ({ ...prev, activeIndex: t.index }));
    scrollTop();
  };

  const markDone = (task) => {
    if (!task || completed.includes(task.id)) return null;
    const next = [...completed, task.id];
    update((prev) => ({ ...prev, completed: Array.from(new Set([...(prev.completed || []), task.id])) }));
    return next;
  };

  const isLast = pos === path.tasks.length - 1;
  const unfinishedPrior = path.tasks.slice(0, -1).filter((t) => !completed.includes(t.id));
  const nextLevel = tierLevel < 3 && levelsWithTasks.includes(tierLevel + 1) ? tierLevel + 1 : null;

  const completeAndNext = () => {
    const next = markDone(current);
    if (next) {
      const stage = path.stages.find((s) => s.id === current.stageId);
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
    markDone(current);
    const tid = PHYSICS_TIER_ORDER[nextLevel - 1];
    const first = allTasks.find((t) => t.levelNum === nextLevel);
    update((prev) => ({ ...prev, tier: tid, activeIndex: first ? first.index : prev.activeIndex }));
    setUnlockEvent({
      id: Date.now(),
      levelNum: nextLevel,
      title: `Level ${nextLevel} unlocked`,
      tierLabel: `Level ${nextLevel} · ${TIER_COPY[tid].name}`,
      subtitle: TIER_COPY[tid].promise,
      mode: 'practice',
    });
    scrollTop();
  };

  const { item, kind } = current;
  const id = current.id;
  const answer = ps.answers?.[id];
  const stage = ps.stage?.[id] || 1;
  const pick = ps.picks?.[id];
  const revealAll = Boolean(ps.revealAll?.[id]);
  const subs = item.sub_questions || [];
  const caseSub = Math.min(ps.caseSub?.[id] || 0, Math.max(0, subs.length - 1));
  const caseOpen = ps.caseOpen?.[id] || {};
  const toggleTick = (key) => setIn('ticks', key, !ps.ticks?.[key]);

  let primary = null;
  if ((kind === 'formula_unit_mcq' || kind === 'assertion_reason_trap') && !answer) {
    primary = { tone: 'quiet', long: 'Skip for now', short: 'Skip', onClick: () => (isLast ? completeAndNext() : goTo(pos + 1)) };
  } else if (STAGED.has(kind) && stage === 1) {
    primary = { tone: 'reveal', long: 'Check my setup', short: 'Setup', onClick: () => setIn('stage', id, 2) };
  } else if (STAGED.has(kind) && stage === 2) {
    primary = { tone: 'reveal', long: 'See the full solution', short: 'Solution', onClick: () => setIn('stage', id, 3) };
  } else if (kind === 'missing_step_derivation' && !revealAll) {
    primary = { tone: 'reveal', long: 'Show all missing lines', short: 'Show lines', onClick: () => setIn('revealAll', id, true) };
  } else if (kind === 'spot_the_mistake' && pick === undefined && !revealAll) {
    primary = { tone: 'reveal', long: 'Show the mistake', short: 'Show', onClick: () => setIn('revealAll', id, true) };
  } else if (kind === 'case_study_4m' && subs.length && !caseOpen[caseSub]) {
    primary = {
      tone: 'reveal',
      long: `See the answer to ${subs[caseSub]?.part_label || 'this part'}`,
      short: 'Answer',
      onClick: () => setIn('caseOpen', id, { ...caseOpen, [caseSub]: true }),
    };
  } else if (kind === 'case_study_4m' && caseSub < subs.length - 1) {
    primary = {
      tone: 'continue',
      long: `Next part · ${subs[caseSub + 1]?.part_label || ''}`,
      short: 'Next part',
      onClick: () => setIn('caseSub', id, caseSub + 1),
    };
  }

  if (!primary) {
    if (!isLast) {
      primary = { tone: 'next', long: 'Next task', short: 'Next', onClick: completeAndNext };
    } else if (unfinishedPrior.length > 0) {
      primary = {
        tone: 'finish',
        long: `${unfinishedPrior.length} left to finish`,
        short: `${unfinishedPrior.length} left`,
        onClick: () => {
          markDone(current);
          goTo(path.tasks.indexOf(unfinishedPrior[0]));
        },
      };
    } else if (nextLevel) {
      primary = { tone: 'finish', long: `Start Level ${nextLevel}`, short: `Level ${nextLevel}`, onClick: levelUp };
    } else if (!completed.includes(id)) {
      primary = {
        tone: 'finish',
        long: 'Finish practice',
        short: 'Finish',
        onClick: () => {
          markDone(current);
          setToast({ id: Date.now(), kind: 'milestone', title: 'Practice complete', detail: 'Every question in this chapter, done. Lovely work.', duration: 3200 });
        },
      };
    } else {
      primary = { tone: 'finish', long: 'Back to study guide', short: 'Done', onClick: () => navigate(studyUrl) };
    }
  }

  const stageObj = path.stages.find((s) => s.id === current.stageId);
  const posInStage = stageObj ? stageObj.tasks.findIndex((t) => t.id === id) + 1 : 1;
  const stageTotal = stageObj ? stageObj.tasks.length : 1;
  const stageName = stripLevelPrefix(current.stageLabel);
  const copy = COPY[kind] || { title: 'Practice', sub: '', unit: 'Task', mins: 3 };
  const doneInTier = path.tasks.filter((t) => completed.includes(t.id)).length;
  const minutesLeft = path.tasks.filter((t) => !completed.includes(t.id)).reduce((n, t) => n + minsOf(t), 0);
  const unitCount = STAGED.has(kind) ? 3 : kind === 'case_study_4m' ? subs.length : 0;
  const unitDone = STAGED.has(kind) ? stage : kind === 'case_study_4m' ? Object.keys(caseOpen).length : 0;

  return (
    <CalmShell
      paperTheme={isPaper}
      onToggleTheme={toggleTheme}
      backTo={studyUrl}
      backLabel="Study guide"
      eyebrow="Physics · Practice"
      title={chapterTitle}
      levelLabel={`Practice · Level ${tierLevel} ${TIER_COPY[tier].name}`}
      stages={path.stages}
      itemsKey="tasks"
      completedIds={completed}
      currentItemId={id}
      currentItemIndex={current.index}
      currentStageId={current.stageId}
      currentLevelNum={current.levelNum}
      maxUnlockedLevelNum={tierLevel}
      onSelectIndex={(idx) => {
        update((prev) => ({ ...prev, activeIndex: idx }));
        scrollTop();
      }}
      onChangeLevel={() => update((prev) => ({ ...prev, tier: null }))}
      onReset={() => update((prev) => ({ ...EMPTY, tier: prev.tier, activeIndex: path.tasks[0]?.index ?? 0 }))}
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
      <StepTransition stepKey={id} index={pos}>
        <CalmStepHeader
          where={stageName}
          position={`${copy.unit} ${posInStage} of ${stageTotal}`}
          minutes={copy.mins}
          isDone={completed.includes(id)}
          title={copy.title}
          subtitle={copy.sub}
        />
        <div className="ph-calm ph-prac">
          {kind === 'formula_unit_mcq' && <McqTask item={item} choice={answer} onChoose={(k) => setIn('answers', id, k)} graphMap={graphMap} />}
          {kind === 'assertion_reason_trap' && (
            <AssertionTask item={item} choice={answer} onChoose={(k) => setIn('answers', id, k)} graphMap={graphMap} />
          )}
          {STAGED.has(kind) && <StagedTask item={item} stage={stage} ticks={ps.ticks || {}} onToggleTick={toggleTick} graphMap={graphMap} />}
          {kind === 'missing_step_derivation' && (
            <MissingStepTask
              item={item}
              revealedAll={revealAll}
              shownBlanks={ps.blanks?.[id] || {}}
              onShowBlank={(n) => setIn('blanks', id, { ...(ps.blanks?.[id] || {}), [n]: true })}
              ticks={ps.ticks || {}}
              onToggleTick={toggleTick}
              graphMap={graphMap}
            />
          )}
          {kind === 'spot_the_mistake' && (
            <SpotMistakeTask item={item} pick={pick} revealed={revealAll} onPick={(n) => setIn('picks', id, n)} graphMap={graphMap} />
          )}
          {kind === 'case_study_4m' && (
            <CaseStudyTask
              item={item}
              subIdx={caseSub}
              onSubIdx={(i) => setIn('caseSub', id, i)}
              revealedSubs={caseOpen}
              ticks={ps.ticks || {}}
              onToggleTick={toggleTick}
              graphMap={graphMap}
            />
          )}
        </div>
      </StepTransition>

      <CalmActionBar
        canBack={pos > 0}
        onBack={() => goTo(pos - 1)}
        where={`${stageName} · ${posInStage}/${stageTotal}`}
        unitCount={unitCount}
        unitDone={unitDone}
        hint={`${doneInTier} of ${path.tasks.length} done`}
        onOpenSteps={() => setStepsOpen(true)}
        primary={primary}
      />
    </CalmShell>
  );
}
