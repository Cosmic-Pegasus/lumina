import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { summaryPath } from '../../data/catalogue';
import { FileText, FlaskConical, Sigma } from 'lucide-react';
import { recordLastActivity } from '../../utils/resumeActivity';
import { formatMinutes, pickCheer } from '../lesson/path';
import CardStep from '../guided/Cards';
import Lesson, { Bar, go } from '../guided/Lesson';
import Levels from '../guided/Levels';
import Frame from '../guided/Frame';
import { paperSet } from './Asked';
import ChemPastPapers from './ChemPastPapers';
import ChemSheet, { sheetOf } from './ChemSheet';
import { spoken } from './chemNames';
import { TIERS, buildPath, loadProgress, minutesLeft, normalizeChemistry, saveProgress } from './chemPath';
import { tidyDeep } from './chemInorganic';
import { tidyOrganicDeep } from './chemOrganic';
import Flowing from './Flowing';
import { OrganicChapter } from './organic/Molecule';
import { nameOfPage, pagesOf, withNames } from './pages';
import './chemistry.css';
import './pages.css';

const HOOK = {
  physical: 'Every page puts a picture you can move beside the line you write in the exam. Numericals are solved one line at a time.',
  inorganic: 'Every page puts the colours and the electrons beside the line you write in the exam. Each equation is written out the whole width of the page.',
  organic: 'Every page puts the molecule in front of you. You name it, push its electrons, and guess the reagent before you see it. Tap any underlined compound name to see its structure.',
};

/** A chemistry chapter: its first page, its steps, its sheet and its practice questions, all in one place the camera moves over. */
export default function ChemStudio({ content, chapterId, papers }) {
  const data = useMemo(() => {
    const d = normalizeChemistry(content, chapterId);
    if (d) TIERS.forEach((_, i) => { d.stepsByLevel[i + 1] = d.stepsByLevel[i + 1].map((s) => withNames(s, d)); });
    return d;
  }, [content, chapterId]);
  if (!data) throw new Error('This lesson is not in the format the app reads.');

  const [progress, setProgress] = useState(() => loadProgress(chapterId));
  const [picking, setPicking] = useState(!progress.tier);
  const [view, setView] = useState('lesson'); // lesson, sheet, papers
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
  const title = data.meta.chapter_title || 'Chemistry';
  const sheet = useMemo(() => paperSet(papers), [papers]);
  const questions = useMemo(() => {
    const list = sheet?.questions || [];
    if (data.branch === 'organic') return tidyOrganicDeep(list, {});
    return data.branch === 'inorganic' ? tidyDeep(list) : list;
  }, [sheet, data.branch]);

  useEffect(() => { if (progress.tier) saveProgress(chapterId, progress); }, [chapterId, progress]);

  useEffect(() => {
    recordLastActivity({
      path: `/subjects/chemistry/chapters/${chapterId}/notes`,
      title,
      section: 'Chemistry Study',
      detail: picking ? 'Guided study' : `Level ${step.levelNum}, ${spoken(nameOfPage(step, data))}`,
    });
  }, [chapterId, title, picking, step, data]);

  // told once, to a student who comes back in the middle of a level
  useEffect(() => {
    if (welcomed.current) return;
    welcomed.current = true;
    if (picking || !done.length) return;
    setToast({ id: 'welcome', title: 'Welcome back', detail: `you were at “${spoken(nameOfPage(step, data))}”`, duration: 3200 });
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
  const { name: sheetName } = useMemo(() => sheetOf(data), [data]);
  const actions = [
    view !== 'sheet' && { key: 'sheet', label: sheetName, icon: data.branch === 'physical' ? Sigma : FlaskConical, onClick: () => show('sheet') },
    view !== 'papers' && questions.length > 0 && { key: 'papers', label: 'Practice', icon: FileText, onClick: () => show('papers') },
  ].filter(Boolean);
  const frame = { subject: 'chemistry', title, backTo: '/subjects/chemistry/chapters', backLabel: 'Chemistry', actions };
  const all = TIERS.flatMap((_, i) => data.stepsByLevel[i + 1]);
  const inBranch = (page) => <OrganicChapter.Provider value={data}><Flowing className={`chem is-${data.branch}`}>{page}</Flowing></OrganicChapter.Provider>;

  const other = view === 'sheet' ? (
    <>
      <ChemSheet data={data} run={all.filter((s) => done.includes(s.id)).length / all.length} onOpen={openEntry} />
      <Bar onBack={back} backLabel="Close" mid="" primary={{ long: backWords, tone: 'next', onClick: back }} />
    </>
  ) : view === 'papers' ? <ChemPastPapers questions={questions} analysis={sheet?.chapter_pattern_analysis} chapterId={chapterId} onClose={back} closeWords={backWords} /> : null;

  if (picking) {
    if (other) return <Frame {...frame}>{inBranch(other)}</Frame>;
    const marks = parseInt(data.meta.board_weightage, 10);
    return (
      <Levels
        {...frame}
        title={title.replace('f-Block', 'f\u2011Block')}
        about={marks ? `Class 12 chemistry, ${marks} marks in the board paper` : 'Class 12 chemistry'}
        drawing={chapterId}
        summary={summaryPath('chemistry', chapterId)}
        heading="Three levels, each building on the last"
        onSelect={(id) => openTier(id)}
        levels={TIERS.map((id, i) => {
          const steps = data.stepsByLevel[i + 1];
          return { id, ...data.tiers[id], time: `About ${formatMinutes(minutesLeft(steps))}`, steps: steps.length, done: steps.filter((s) => done.includes(s.id)).length, unavailable: !steps.length };
        })}
      >
        <p>{HOOK[data.branch]}</p>
      </Levels>
    );
  }

  const mine = target?.stepId === step.id ? target : null;
  const end = level < 3 && data.stepsByLevel[level + 1].length
    ? { long: `Start level ${level + 1}`, tone: 'finish', onClick: (el) => go(1, levelUp, el) }
    : { long: questions.length ? 'Practise with real questions' : sheetName, tone: 'finish', onClick: () => { markDone(); show(questions.length ? 'papers' : 'sheet'); } };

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
      {inBranch(
        <>
          {other}
          {/* kept, only out of sight, so the student comes back to the same line */}
          <div hidden={view !== 'lesson'}>
            <ChemStep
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

function ChemStep({ data, ...props }) {
  const pages = useMemo(() => pagesOf(props.step, data), [props.step, data]);
  return <CardStep {...props} pages={pages} nameOf={(s) => nameOfPage(s, data)} sayLine={() => ''} />;
}
