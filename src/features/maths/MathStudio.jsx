import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ChartSpline, FileText, Shuffle, Sigma } from 'lucide-react';
import { recordLastActivity } from '../../utils/resumeActivity';
import { formatMinutes, pickCheer } from '../lesson/path';
import CardStep from '../guided/Cards';
import Frame from '../guided/Frame';
import Lesson, { Bar, go } from '../guided/Lesson';
import Levels from '../guided/Levels';
import GraphPad from './GraphPad';
import { FormulaBook } from './MathBits';
import MathPractice from './MathPractice';
import MathSheet from './MathSheet';
import MethodTrainer from './MethodTrainer';
import { TIERS, buildPath, loadProgress, minutesLeft, normalizeMaths, saveProgress } from './mathPath';
import { flat, sayMath } from './mathText';
import { nameOfPage, pagesOf, withNames } from './pages';
import './maths.css';
import './pages.css';

/** A maths chapter: its first page, its steps, and the rooms round it, all in one place the camera moves over. */
export default function MathStudio({ content, chapterId, papers }) {
  const data = useMemo(() => {
    const d = normalizeMaths(content, chapterId);
    if (d) TIERS.forEach((_, i) => { d.stepsByLevel[i + 1] = d.stepsByLevel[i + 1].map(withNames); });
    return d;
  }, [content, chapterId]);
  if (!data) throw new Error('This lesson is not in the format the app reads.');

  const [progress, setProgress] = useState(() => loadProgress(chapterId));
  const [picking, setPicking] = useState(!progress.tier);
  const [view, setView] = useState('lesson'); // lesson, sheet, methods, pad, practice
  const [target, setTarget] = useState(null); // a card opened from the sheet: { stepId, card, n }
  const [stepsOpen, setStepsOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const welcomed = useRef(false);

  const tier = progress.tier || 'weak';
  const level = TIERS.indexOf(tier) + 1;
  const path = useMemo(() => buildPath(data, tier), [data, tier]);
  const step = path.steps.find((s) => s.id === progress.stepId) || path.steps[0];
  const at = step.index;
  const { done } = progress;
  const title = data.meta.chapter_title || 'Mathematics';
  const questions = papers?.questions || [];

  useEffect(() => { if (progress.tier) saveProgress(chapterId, progress); }, [chapterId, progress]);

  useEffect(() => {
    recordLastActivity({
      path: `/subjects/mathematics/chapters/${chapterId}/notes`,
      title,
      section: 'Maths Study',
      detail: picking ? 'Guided study' : `Level ${step.levelNum}, ${flat(step.title)}`,
    });
  }, [chapterId, title, picking, step]);

  // told once, to a student who comes back in the middle of a level
  useEffect(() => {
    if (welcomed.current) return;
    welcomed.current = true;
    if (picking || !done.length) return;
    setToast({ id: 'welcome', title: 'Welcome back', detail: `you were at “${flat(step.title)}”`, duration: 3200 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);

  const openStep = (index, finished = false) => {
    setTarget(null);
    setProgress((p) => ({ ...p, stepId: path.steps[index].id, done: finished ? [...new Set([...p.done, step.id])] : p.done }));
  };
  /** Opening a level lands on its own first unfinished step, not back at the start of level 1. */
  const openTier = (id, stepId) => {
    const n = TIERS.indexOf(id) + 1;
    const own = data.stepsByLevel[n];
    const here = path.steps.find((s) => s.id === progress.stepId);
    const stay = progress.tier === id && here && !done.includes(here.id);
    setTarget(null);
    setPicking(false);
    setProgress((p) => ({ ...p, tier: id, stepId: stepId || (stay ? p.stepId : (own.find((s) => !p.done.includes(s.id)) || own[0]).id), unlocked: Math.max(p.unlocked || 1, n) }));
  };
  const openEntry = (x, from) => go('in', () => {
    openTier(TIERS[Math.max(progress.tier ? level : 1, x.level) - 1], x.stepId);
    setTarget({ stepId: x.stepId, card: x.card, n: Date.now() });
    setView('lesson');
  }, from);

  const next = () => {
    if (!done.includes(step.id)) {
      const now = [...done, step.id];
      const stage = path.stages.find((s) => s.id === step.stageId);
      const togo = path.steps.filter((s) => !now.includes(s.id)).length;
      const detail = togo ? `${togo} step${togo === 1 ? '' : 's'} to go` : 'level complete';
      setToast({ id: Date.now(), title: stage.steps.length > 1 && stage.steps.every((s) => now.includes(s.id)) ? 'That part is done' : pickCheer(now.length), detail });
    }
    openStep(at + 1, true);
  };
  const markDone = () => setProgress((p) => ({ ...p, done: [...new Set([...p.done, step.id])] }));
  const levelUp = () => {
    markDone();
    openTier(TIERS[level], data.stepsByLevel[level + 1][0].id);
    setToast({ id: Date.now(), title: `Level ${level + 1} is open.`, duration: 3200 });
  };

  const show = (to) => go('out', () => { setStepsOpen(false); setView(to); });
  const back = () => go('in', () => setView('lesson'));
  const backWords = picking ? 'Choose a level' : 'Back to the lesson';
  const actions = [
    { key: 'sheet', label: 'Formula sheet', icon: Sigma },
    { key: 'methods', label: 'Which method?', icon: Shuffle },
    { key: 'pad', label: 'Graph pad', icon: ChartSpline },
    questions.length > 0 && { key: 'practice', label: 'Practice', icon: FileText },
  ].filter((a) => a && a.key !== view).map((a) => ({ ...a, onClick: () => show(a.key) }));
  const frame = { subject: 'mathematics', title, backTo: '/subjects/mathematics/chapters', backLabel: 'Mathematics', actions };
  const inMaths = (page) => <FormulaBook formulas={data.formulas}><div className="maths">{page}</div></FormulaBook>;

  const close = <Bar onBack={back} backLabel="Close" mid="" primary={{ long: backWords, tone: 'next', onClick: back }} />;
  const other = {
    sheet: () => <><MathSheet data={data} onOpen={openEntry} />{close}</>,
    methods: () => <MethodTrainer data={data} onOpen={openEntry} onClose={back} closeWords={backWords} />,
    pad: () => <><GraphPad />{close}</>,
    practice: () => <MathPractice questions={questions} onClose={back} closeWords={backWords} />,
  }[view]?.();

  if (picking) {
    if (other) return <Frame {...frame}>{inMaths(other)}</Frame>;
    const unit = parseInt(data.meta.unit_weightage, 10);
    return (
      <Levels
        {...frame}
        about={unit ? `Class 12 maths, from the unit that carries ${unit} of your 80 marks` : 'Class 12 maths'}
        drawing={chapterId}
        notes={{ subject: 'mathematics', id: chapterId, path: `/subjects/mathematics/chapters/${chapterId}/notes`, content }}
        heading="Three levels, each building on the last"
        onSelect={(id) => openTier(id)}
        levels={TIERS.map((id, i) => {
          const steps = data.stepsByLevel[i + 1];
          return { id, ...data.tiers[id], time: `About ${formatMinutes(minutesLeft(steps))}`, steps: steps.length, done: steps.filter((s) => done.includes(s.id)).length, unavailable: !steps.length };
        })}
      >
        <p>Every page starts with a real question. You write it one line at a time, then see on a curve why the answer is right.</p>
      </Levels>
    );
  }

  const mine = target?.stepId === step.id ? target : null;
  const end = level < 3 && data.stepsByLevel[level + 1].length
    ? { long: `Start level ${level + 1}`, tone: 'finish', onClick: (el) => go(1, levelUp, el) }
    : { long: questions.length ? 'Practise with real questions' : 'Formula sheet', tone: 'finish', onClick: () => { markDone(); show(questions.length ? 'practice' : 'sheet'); } };

  return (
    <Lesson
      {...frame}
      about={data.tiers[tier].name}
      level={`level ${level}`}
      stages={path.stages}
      completedIds={done}
      currentItemId={step.id}
      minutesLeft={minutesLeft(path.steps, done)}
      showPath={view === 'lesson'}
      onSelectIndex={(i) => openStep(i)}
      onChangeLevel={() => setPicking(true)}
      onReset={() => { setTarget(null); setProgress((p) => ({ ...p, done: [], stepId: path.steps[0].id })); }}
      stepsOpen={stepsOpen && view === 'lesson'}
      onStepsOpenChange={setStepsOpen}
      toast={toast}
      onToastDone={dismissToast}
    >
      {inMaths(
        <>
          {other}
          {/* kept, only out of sight, so the student comes back to the same line */}
          <div hidden={view !== 'lesson'}>
            <MathStep
              key={`${step.id}-${mine?.n || ''}`}
              data={data}
              step={step}
              path={path}
              completedIds={done}
              startCard={mine?.card}
              end={end}
              onNext={(from) => go(1, next, from)}
              onJump={(index, from, finished) => go(index > at ? 1 : -1, () => openStep(index, finished), from)}
            />
          </div>
        </>
      )}
    </Lesson>
  );
}

function MathStep({ data, ...props }) {
  const pages = useMemo(() => pagesOf(props.step, data), [props.step, data]);
  return <CardStep {...props} pages={pages} nameOf={(s) => nameOfPage(s, data)} sayLine={(l) => (l.do ? sayMath(l.do) : l.w ? 'Next part' : '')} />;
}
