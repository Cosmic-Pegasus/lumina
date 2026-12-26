import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BookOpen } from 'lucide-react';
import { summaryPath } from '../../../data/catalogue';
import { recordLastActivity } from '../../../utils/resumeActivity';
import { formatMinutes, pickCheer } from '../../lesson/path';
import { useWide } from '../../guided/Cards';
import Lesson, { Bar, go } from '../../guided/Lesson';
import Levels from '../../guided/Levels';
import { openPart, slide, Step } from '../../guided/Step';
import { Choices, Why } from '../../guided/Answers';
import { Scribble } from '../../notes/Written';
import BoardLine from './BoardLine';
import { Again, Numerals, Passage, Question, isOpen, linesFor, resultOf } from './Extract';
import LevelEnd from './LevelEnd';
import { About } from './Pieces';
import Written, { Pair } from './Written';
import { byYear, minutesFor, normalizeEnglishPractice } from './normalizeEnglishPractice';
import { resultsOf } from './results';
import './practice.css';

const NOUN = {
  mcq: (n) => `${n} quick checks`, ncert: (n) => `${n} NCERT questions`, short: (n) => `${n} short answers`,
  extract: (n) => (n > 1 ? `${n} extracts` : 'an extract'), long: (n) => (n > 1 ? `${n} long answers` : 'a long answer'),
};
const LIST = new Intl.ListFormat('en', { type: 'conjunction' });
const TELL = { weak: 'With the points to write shown first.', moderate: 'The way the board asks them.', topper: 'Harder reading, and two chapters in one answer.' };
/** "5 quick checks, 9 NCERT questions and an extract. With the points…" */
const promise = (level) => {
  const what = LIST.format(level.stages.map((s) => NOUN[s.id.split('-')[1]](s.tasks.length)));
  const tell = level.id === 'topper' && !level.tasks.some((t) => t.paired) ? 'Harder reading and fuller answers.' : TELL[level.id];
  return `${what[0].toUpperCase()}${what.slice(1)}. ${tell}`;
};

const LONG = (ask) => (ask.length > 260 ? 'is-longest' : ask.length > 120 ? 'is-longer' : '');

function read(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || {};
  } catch {
    return {}; // storage blocked, or something else was saved there
  }
}

/** Letters choose an answer and Enter goes on, so a whole set can be done without the mouse. */
function useKeys(on) {
  useEffect(() => {
    if (!on) return undefined;
    const key = (e) => {
      if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || e.target.closest?.('textarea, input, select, [role="tablist"]')) return;
      const at = 'abcd'.indexOf(e.key.toLowerCase()) >= 0 ? 'abcd'.indexOf(e.key.toLowerCase()) : '1234'.indexOf(e.key);
      if (at >= 0) document.querySelectorAll('.gd-stage :is(.gd-choices, .pr-picks):not(.is-marked) button')[at]?.click();
      else if (e.key === 'Enter' && !e.target.closest?.('a, button:not([aria-disabled="true"])')) {
        e.preventDefault();
        document.querySelector('.gd-go')?.click();
      }
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [on]);
}

/** Practice for one chapter: three levels, one question on the page at a time, and a marked paper at the end. */
export default function EnglishPractice({ content, chapterId }) {
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const wide = useWide();
  const data = useMemo(() => normalizeEnglishPractice(content), [content]);
  const { meta, levels } = data;
  const years = useMemo(() => byYear(data), [data]);
  const key = `lumina-ev3-practice-${data.unitId}`;
  const saved = useMemo(() => read(key), [key]);

  const has = (id) => levels.some((l) => l.id === id && l.tasks.length);
  const [tier, setTier] = useState(() => [params.get('level'), saved.tier].find(has) || null);
  const [places, setPlaces] = useState(saved.places || {}); // the question each level was left at, by its id
  const [completedTasks, setCompletedTasks] = useState(Array.isArray(saved.completedTasks) ? saved.completedTasks : []);
  const [mcqAnswers, setMcqAnswers] = useState(saved.mcqAnswers || {});
  const [extractStates, setExtractStates] = useState(saved.extractStates || {});
  const [subjectiveStates, setSubjectiveStates] = useState(saved.subjectiveStates || {});
  const [subAt, setSubAt] = useState(0);
  const [ended, setEnded] = useState(false);
  const [stepsOpen, setStepsOpen] = useState(false);
  const [toast, setToast] = useState(null);

  const level = levels.find((l) => l.id === tier) || levels.find((l) => l.tasks.length);
  const { tasks, stages } = level;
  const at = Math.max(0, tasks.findIndex((t) => t.id === places[level.id]));
  const task = tasks[at];
  const notes = `/subjects/english/chapters/${chapterId}/notes`;

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify({ tier, places, completedTasks, mcqAnswers, extractStates, subjectiveStates }));
    } catch {
      // full or blocked: the answers last until the page closes
    }
  }, [key, tier, places, completedTasks, mcqAnswers, extractStates, subjectiveStates]);
  useEffect(() => {
    recordLastActivity({
      path: `/subjects/english/chapters/${chapterId}/practice${tier ? `?level=${tier}` : ''}`,
      title: meta.chapter_title,
      section: 'Literature Practice',
      detail: tier ? `Level ${level.num} · Question ${at + 1} of ${tasks.length}` : `${meta.book || 'English'} · Practice`,
    });
  }, [chapterId, meta, tier, level.num, at, tasks.length]);

  const welcomed = useRef(false);
  useEffect(() => {
    if (welcomed.current) return;
    welcomed.current = true;
    if (tier && completedTasks.length) setToast({ id: 'welcome', title: 'Welcome back', detail: 'carry on where you left off', duration: 2800 });
  }, [tier, completedTasks.length]);
  const endToast = useCallback(() => setToast(null), []);
  useKeys(Boolean(tier) && !stepsOpen);

  const open = (t, sub = 0) => {
    setTier(levels.find((l) => l.num === t.level).id);
    setPlaces((p) => ({ ...p, [levels.find((l) => l.num === t.level).id]: t.id }));
    setSubAt(sub);
    setEnded(false);
  };
  const begin = (id) => {
    const next = levels.find((l) => l.id === id);
    const left = next.tasks.find((t) => !completedTasks.includes(t.id));
    setTier(id);
    setSubAt(0);
    setEnded(!left); // a finished level opens on its marked paper
    if (left && !next.tasks.some((t) => t.id === places[id])) setPlaces((p) => ({ ...p, [id]: left.id }));
  };

  const frame = { title: meta.chapter_title, about: 'Practice', backTo: notes, backLabel: 'The lesson' };

  if (!tier) {
    const ncert = levels.flatMap((l) => l.tasks).filter((t) => t.stageId === 'l1-ncert');
    const list = levels.map((l) => ({
      id: l.id, name: l.name, promise: l.tasks.length ? promise(l) : '', steps: l.tasks.length, unavailable: !l.tasks.length,
      time: `About ${formatMinutes(l.tasks.reduce((n, t) => n + minutesFor(t), 0))}`,
      done: l.tasks.filter((t) => completedTasks.includes(t.id)).length,
      again: 'See your marks',
    }));
    const visit = (t, el) => go('in', () => open(t), el);
    return (
      <Levels
        {...frame}
        drawing={chapterId}
        summary={summaryPath('english', chapterId)}
        heading="Choose where to practise"
        levels={list}
        onSelect={begin}
        quick={ncert.length > 0 && (
          <button type="button" className="gd-quick" onClick={(e) => visit(ncert.find((t) => !completedTasks.includes(t.id)) || ncert[0], e.currentTarget)}>
            <Scribble /><strong>NCERT questions</strong>
          </button>
        )}
        after={years.length > 0 && <BoardLine years={years} done={completedTasks} onOpen={visit} />}
      >
        <p>One question at a time. Write your answer, see how the board would mark it, then move on. There is no timer.</p>
      </Levels>
    );
  }

  const markDone = () => {
    if (completedTasks.includes(task.id)) return;
    const next = [...completedTasks, task.id];
    setCompletedTasks(next);
    const stage = stages.find((s) => s.id === task.stageId);
    const whole = stage.tasks.length > 1 && stage.tasks.every((t) => next.includes(t.id));
    setToast({ id: Date.now(), title: whole ? 'That part is done' : pickCheer(next.length), duration: whole ? 2400 : 1300 });
  };
  const jump = (index, from) => go(index > at ? 1 : -1, () => open(tasks[index]), from);
  const onward = (from) => go(1, () => { markDone(); open(tasks[at + 1]); }, from);
  const finish = (from) => go(1, () => { markDone(); setEnded(true); }, from);
  const reset = () => {
    const ids = tasks.map((t) => t.id);
    const without = (all) => Object.fromEntries(Object.entries(all).filter(([k]) => !ids.some((id) => k === id || k.startsWith(`${id}-`))));
    setCompletedTasks((done) => done.filter((id) => !ids.includes(id)));
    setMcqAnswers(without);
    setExtractStates(without);
    setSubjectiveStates(without);
    open(tasks[0]);
  };

  const shell = {
    ...frame,
    level: `Level ${level.num}, ${level.name}`,
    stages,
    itemsKey: 'tasks',
    completedIds: completedTasks,
    currentItemId: ended ? null : task.id,
    minutesLeft: tasks.filter((t) => !completedTasks.includes(t.id)).reduce((n, t) => n + minutesFor(t), 0),
    onSelectIndex: (index) => open(tasks[index]),
    onChangeLevel: () => { setTier(null); setEnded(false); },
    onReset: reset,
    actions: [{ key: 'study', label: 'The lesson', icon: BookOpen, to: notes }],
    stepsOpen,
    onStepsOpenChange: setStepsOpen,
    toast,
    onToastDone: endToast,
  };

  if (ended) {
    const next = levels.find((l) => l.num > level.num && l.tasks.length);
    return (
      <Lesson {...shell}>
        <LevelEnd level={level} results={resultsOf(tasks, { mcqAnswers, extractStates, subjectiveStates })} onOpen={(r, el) => go('in', () => open(r.task, r.sub), el)} />
        <Bar
          onBack={() => go(-1, () => open(tasks[tasks.length - 1]))}
          mid={`Level ${level.num}, ${level.name}`}
          read={1}
          primary={next ? { long: `Start level ${next.num}`, tone: 'finish', onClick: (el) => go(1, () => begin(next.id), el) } : { long: 'Back to the lesson', tone: 'finish', onClick: () => navigate(notes) }}
        />
      </Lesson>
    );
  }

  const stage = stages.find((s) => s.id === task.stageId);
  const place = stage.tasks.indexOf(task) + 1;
  const { kind } = task;
  const subs = kind === 'extract' ? task.subs : [];
  const sub = subs[subAt];
  const stateOf = (s) => extractStates[`${task.id}-${s.sub_no}`];
  const subState = sub && stateOf(sub);
  const setSub = (s, state) => setExtractStates((all) => ({ ...all, [`${task.id}-${s.sub_no}`]: state }));
  const toSub = (n) => n !== subAt && n >= 0 && n < subs.length && slide(n > subAt ? 1 : -1, () => {
    setSubAt(n);
    if (!wide) document.querySelector('.pr-numerals')?.scrollIntoView({ block: 'start', behavior: 'instant' }); // the extract above it fills a phone
  });
  const answer = subjectiveStates[task.id];
  const answered = kind === 'mcq' ? mcqAnswers[task.id] : kind === 'written' ? answer?.revealed : subs.some((s) => resultOf(stateOf(s)));

  let primary;
  if (kind === 'extract' && isOpen(sub) && !subState?.revealed) {
    primary = { long: 'Check the answer', tone: 'reveal', onClick: (el) => openPart(0, () => setSub(sub, { ...subState, revealed: true }), el) };
  } else if (subAt < subs.length - 1) {
    const done = resultOf(subState);
    primary = { long: done ? 'Next question' : 'Skip this one', tone: done ? 'card' : 'quiet', onClick: () => toSub(subAt + 1) };
  } else if (kind === 'written' && !answer?.revealed) {
    const model = level.num === 1 && task.steps.length ? 2 : 1; // the parts before it: the plan, if shown, and the sheet
    primary = { long: 'Model answer', tone: 'reveal', fly: true, onClick: (el) => openPart(model, () => setSubjectiveStates((all) => ({ ...all, [task.id]: { ...answer, revealed: true } })), el) };
  } else if (at === tasks.length - 1) {
    primary = { long: 'See your marks', tone: 'finish', onClick: answered ? finish : (el) => go(1, () => setEnded(true), el) };
  } else if (!answered) {
    primary = { long: 'Skip this one', tone: 'quiet', onClick: () => jump(at + 1) };
  } else {
    const coming = tasks[at + 1];
    primary = { long: coming.stageId === task.stageId ? 'Next question' : stages.find((s) => s.id === coming.stageId).label, tone: 'next', onClick: onward };
  }

  const where = `${stage.label}${stage.tasks.length > 1 ? `, ${place} of ${stage.tasks.length}` : ''}`;
  const passage = kind === 'extract' && <Passage text={task.text} lines={linesFor(task.text, sub, subState)} />;
  let about = null;
  if (kind === 'written') about = <About task={task} marks={`${task.marks} marks`} note={`${task.words[0]} to ${task.words[1]} words${task.section ? `. ${task.section}` : ''}${task.format ? `. Write it as ${/^[aeiou]/.test(task.format) ? 'an' : 'a'} ${task.format}` : ''}`} />;

  return (
    <Lesson {...shell}>
      <React.Fragment key={task.id}>
        <Step
          id={task.id}
          className={`pr-step is-${kind} ${LONG(kind === 'extract' ? '' : task.ask)}`}
          where={where}
          title={kind === 'extract' ? 'Read, then answer' : task.ask}
          aside={(
            <>
              {about}
              {task.paired && <Pair here={chapterId} name={meta.chapter_title} other={task.paired} />}
              {kind === 'mcq' && <p className="pr-keys">Press A, B, C or D to answer, and Enter to go on.</p>}
              {passage}
              {kind === 'extract' && task.refs.length > 0 && <About task={task} marks={`${task.marks} marks`} />}
            </>
          )}
        >
          {kind === 'mcq' && (
            <>
              <Choices label={task.ask} options={task.options} picked={mcqAnswers[task.id]?.selected} right={task.right} onPick={(selected, isCorrect) => setMcqAnswers((all) => ({ ...all, [task.id]: { selected, isCorrect } }))} />
              <Why picked={mcqAnswers[task.id]?.selected} right={task.right}><p className="gd-read">{task.why}</p></Why>
            </>
          )}
          {kind === 'written' && <Written task={task} guide={level.num === 1} state={answer} onState={(state) => setSubjectiveStates((all) => ({ ...all, [task.id]: state }))} />}
          {kind === 'extract' && (
            <>
              <Numerals subs={subs} at={subAt} stateOf={stateOf} onPick={toSub} />
              <Question key={sub.sub_no} q={sub} state={subState} onState={(state) => setSub(sub, state)} onMove={(d) => toSub(subAt + d)}>
                {!wide && <Again>{passage}</Again>}
              </Question>
            </>
          )}
        </Step>
        <Bar
          canBack={at > 0 || subAt > 0}
          onBack={() => (subAt > 0 ? toSub(subAt - 1) : jump(at - 1, document.querySelector('.gd-step h1')))}
          mid={`Question ${at + 1} of ${tasks.length}`}
          read={subs.length ? (subAt + 0.6) / subs.length : answered ? 0.8 : 0.4}
          primary={primary}
        />
      </React.Fragment>
    </Lesson>
  );
}
