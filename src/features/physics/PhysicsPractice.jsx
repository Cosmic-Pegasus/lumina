import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { recordLastActivity } from '../../utils/resumeActivity';
import { formatMinutes, pickCheer, stripLevelPrefix } from '../lesson/path';
import Lesson, { Bar, go, wayOn } from '../guided/Lesson';
import Levels from '../guided/Levels';
import { Parts, Pips, Step, openPart, slide, swipes } from '../guided/Step';
import { normalizePhysicsPractice } from './normalizePhysicsPractice';
import { plainLabel } from './mathText';
import { PHYSICS_TIER_ORDER, normalizePhysicsCalm, shorten } from './physicsPath';
import { StepInside, useInside, useWide } from '../guided/Cards';
import { Picture, firstPicture, markWords } from './Pieces';
import { partsOf } from './PhysicsPracticeTasks';
import './physics.css';
import './pages.css';

const TIER_COPY = {
  weak: { name: 'Foundation', promise: 'Quick unit checks, starter numericals and the missing lines of core derivations.' },
  moderate: { name: 'Board-ready', promise: 'Spot the mistake, real board numericals and a full 4-mark case study.' },
  topper: { name: 'Topper', promise: 'Assertion and reason traps, graph twists and the trickiest board questions.' },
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
    assertion_reason_trap: 'Assertion and reason',
    graph_diagram_twist: 'Graph twists',
    board_pyq_subjective: 'Topper questions',
    pen_paper_numerical: 'Topper numericals',
  },
};

const COPY = {
  formula_unit_mcq: { title: 'Quick check', note: 'Pick one. You will see why straight away.', mins: 1 },
  assertion_reason_trap: { title: 'Assertion and reason', note: 'Is each line true? Then, does the reason explain the assertion?', mins: 2 },
  pen_paper_numerical: { title: 'Solve it on paper', note: 'Work it out first. Then check your setup, then the full solution.', mins: 5 },
  board_pyq_subjective: { title: 'Board question', note: 'Write your answer, then mark yourself the way the board does.', mins: 5 },
  graph_diagram_twist: { title: 'Read the graph', note: 'Use what the graph shows, then check it step by step.', mins: 4 },
  missing_step_derivation: { title: 'Fill the missing lines', note: 'Write each missing line yourself, then open it to check.', mins: 4 },
  spot_the_mistake: { title: 'Spot the mistake', note: 'Read it like an examiner. One line is wrong.', mins: 3 },
  case_study_4m: { title: 'Case study, 4 marks', note: null, mins: 8 },
};
const copyOf = (t) => COPY[t.kind] || { title: 'Practice', note: null, mins: 3 };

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
        friendlyTitle: COPY[item.drill_type]?.title || 'Practice',
        listName: shorten(plainLabel(taskPreview(item)), 34) || COPY[item.drill_type]?.title,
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

export default function PhysicsPractice({ questionContent, studyContent, chapterId = 'electric-charges' }) {
  const navigate = useNavigate();
  const studyUrl = `/subjects/physics/chapters/${chapterId}/notes`;
  const practice = useMemo(() => normalizePhysicsPractice(questionContent, chapterId), [questionContent, chapterId]);
  const study = useMemo(() => normalizePhysicsCalm(studyContent, chapterId), [studyContent, chapterId]);
  const allTasks = useMemo(() => buildTasks(practice), [practice]);
  const wide = useWide();
  const { inside, enter, leave } = useInside();

  const [ps, setPs] = useState(() => loadState(chapterId));
  const [stepsOpen, setStepsOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const welcomed = useRef(false);

  const { tier, completed } = ps;
  const level = tier ? PHYSICS_TIER_ORDER.indexOf(tier) + 1 : 1;
  const { tasks, stages } = useMemo(() => buildPath(allTasks, level), [allTasks, level]);
  const at = Math.max(0, tasks.findIndex((t) => t.index === ps.activeIndex));
  const task = tasks[at];
  const chapterTitle = practice?.meta?.chapter_title || study?.meta?.chapter_title || 'Physics';

  useEffect(() => {
    try {
      localStorage.setItem(stateKey(chapterId), JSON.stringify(ps));
    } catch {
      // storage is full or blocked: practice still works, it is just not remembered
    }
  }, [chapterId, ps]);

  useEffect(() => {
    recordLastActivity({
      path: `/subjects/physics/chapters/${chapterId}/practice`,
      title: chapterTitle,
      section: 'Physics Practice',
      detail: tier ? `Level ${level} · Task ${at + 1} of ${tasks.length}` : 'Physics Practice',
    });
  }, [chapterId, chapterTitle, tier, level, at, tasks.length]);

  useEffect(() => {
    if (welcomed.current) return;
    welcomed.current = true;
    if (tier && completed.length) setToast({ id: 'welcome', title: 'Welcome back', detail: 'carry on where you left off', duration: 2800 });
  }, [tier, completed.length]);
  const dismissToast = useCallback(() => setToast(null), []);

  const patch = (more) => setPs((p) => ({ ...p, ...(typeof more === 'function' ? more(p) : more) }));
  const setIn = (field, id, value) => patch((p) => ({ [field]: { ...p[field], [id]: value } }));
  const openTask = (i) => patch({ activeIndex: tasks[Math.min(Math.max(0, i), tasks.length - 1)].index });
  const markDone = () => patch((p) => ({ completed: [...new Set([...p.completed, task.id])] }));
  const minutes = (list) => list.reduce((n, t) => n + copyOf(t).mins, 0);

  const frame = { subject: 'physics', title: chapterTitle, about: 'Practice', backTo: studyUrl, backLabel: 'The lesson' };

  if (!tier || !task) {
    const pick = (id) => patch((p) => {
      const list = buildPath(allTasks, PHYSICS_TIER_ORDER.indexOf(id) + 1).tasks;
      const first = list.find((t) => !p.completed.includes(t.id)) || list[0];
      return { tier: id, activeIndex: p.completed.length && list.some((t) => t.index === p.activeIndex) ? p.activeIndex : first?.index || 0 };
    });
    return (
      <Levels
        {...frame}
        drawing={chapterId}
        heading="Choose where to practise"
        onSelect={pick}
        levels={PHYSICS_TIER_ORDER.map((id, i) => {
          const mine = allTasks.filter((t) => t.levelNum === i + 1);
          return { id, ...TIER_COPY[id], time: `${mine.length} questions, about ${formatMinutes(minutes(mine))}`, steps: mine.length, done: mine.filter((t) => completed.includes(t.id)).length, unavailable: !mine.length };
        })}
      >
        <p>Real board questions, one at a time. Solve each on paper, check your setup, then mark yourself. There is no timer, so keep a pen near you.</p>
      </Levels>
    );
  }

  const { item, id } = task;
  const last = at === tasks.length - 1;
  const stage = stages.find((s) => s.id === task.stageId);
  const place = stage.tasks.indexOf(task) + 1;
  const subs = item.sub_questions || [];
  const sub = Math.min(ps.caseSub[id] || 0, Math.max(0, subs.length - 1));

  const jump = (i, from) => go(i > at ? 1 : -1, () => openTask(i), from);
  const toSub = (n) => n !== sub && n >= 0 && n < subs.length && slide(n > sub ? 1 : -1, () => setIn('caseSub', id, n));
  const next = () => {
    if (!completed.includes(id)) {
      const now = [...completed, id];
      setToast({ id: Date.now(), title: stage.tasks.length > 1 && stage.tasks.every((t) => now.includes(t.id)) ? 'That part is done' : pickCheer(now.length), duration: 1800 });
    }
    markDone();
    openTask(at + 1);
  };
  const levelUp = () => {
    markDone();
    patch({ tier: PHYSICS_TIER_ORDER[level], activeIndex: allTasks.find((t) => t.levelNum === level + 1).index });
    setToast({ id: Date.now(), title: `Level ${level + 1} is open.`, duration: 3200 });
  };

  const { parts, shown, reveal, waiting } = partsOf({ task, ps, sub, setIn });
  let primary;
  if (inside) primary = { long: 'Back to the question', tone: 'next', onClick: leave };
  else if (reveal) primary = { long: reveal.label, tone: 'reveal', fly: reveal.fly, onClick: (el) => openPart(reveal.at, reveal.open, el) };
  else if (sub < subs.length - 1) primary = { long: 'Next question', tone: 'card', onClick: () => toSub(sub + 1) };
  else if (waiting && !last) primary = { long: 'Skip this one', tone: 'quiet', onClick: () => jump(at + 1) };
  else {
    primary = wayOn({
      items: tasks,
      at,
      done: completed,
      onNext: (from) => go(1, next, from),
      onJump: (i, from) => go(-1, () => { markDone(); openTask(i); }, from),
      end: allTasks.some((t) => t.levelNum === level + 1)
        ? { long: `Start level ${level + 1}`, tone: 'finish', onClick: (from) => go(1, levelUp, from) }
        : { long: 'Back to the lesson', tone: 'finish', onClick: () => { markDone(); navigate(studyUrl); } },
    });
  }

  const figure = firstPicture(item.visual_refs || [], study?.graphMap);
  const picture = figure && <div className="gd-fig" data-keep={`fig-${id}`}><Picture id={figure} graphMap={study?.graphMap} /></div>;
  const facts = [markWords(item.cbse_marks), item.source_tag].filter(Boolean).join(', ');
  const all = !wide && picture ? parts.map((p, i) => (i ? p : { ...p, node: <>{p.node}{picture}</> })) : parts;

  return (
    <Lesson
      {...frame}
      level={`Level ${level}, ${TIER_COPY[tier].name}`}
      stages={stages}
      itemsKey="tasks"
      completedIds={completed}
      currentItemId={id}
      minutesLeft={minutes(tasks.filter((t) => !completed.includes(t.id)))}
      onSelectIndex={openTask}
      onChangeLevel={() => patch({ tier: null })}
      onReset={() => setPs({ ...EMPTY, tier })}
      actions={[{ key: 'study', label: 'The lesson', icon: BookOpen, to: studyUrl }]}
      stepsOpen={stepsOpen}
      onStepsOpenChange={setStepsOpen}
      toast={toast}
      onToastDone={dismissToast}
    >
      <React.Fragment key={id}>
        <Step
          id={id}
          className={`${wide && picture ? 'has-fig' : ''} ${inside ? 'is-inside' : ''}`}
          where={`${stripLevelPrefix(stage.label)}${stage.tasks.length > 1 ? `, ${place} of ${stage.tasks.length}` : ''}`}
          title={copyOf(task).title}
          note={copyOf(task).note}
          aside={(
            <>
              <div className="gd-row">{facts && <p className="gd-time">{facts}</p>}{wide && picture && <StepInside onClick={enter} />}</div>
              {wide && picture}
            </>
          )}
        >
          <div {...(subs.length > 1 ? swipes((d) => toSub(sub + d)) : {})}>
            {subs.length > 1 && <Pips total={subs.length} at={sub} noun="Question" onPick={toSub} />}
            <div key={sub}><Parts parts={all} shown={shown} /></div>
          </div>
        </Step>
        <Bar
          canBack={inside || at > 0 || sub > 0}
          backLabel={inside ? 'Close' : 'Back'}
          onBack={() => (inside ? leave() : sub > 0 ? toSub(sub - 1) : jump(at - 1, document.querySelector('.gd-step h1')))}
          mid={`Question ${at + 1} of ${tasks.length}`}
          read={(sub + (shown - 0.4) / parts.length) / Math.max(1, subs.length)}
          primary={primary}
        />
      </React.Fragment>
    </Lesson>
  );
}
