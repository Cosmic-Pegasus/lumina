import React, { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { FileText, Moon, Sun } from 'lucide-react';
import { recordLastActivity } from '../../utils/resumeActivity';
import { formatMinutes, pickCheer } from '../EnglishV2/calmPath';
import CalmShell from '../EnglishV2/calm/CalmShell';
import '../EnglishV2/englishV2.css';
import '../EnglishV2/calmPath.css';
import '../ChemistryV3/chemistry.css'; // the shared step frame and text pieces; maths re-colours them in maths.css
import { plainText } from '../ChemistryV3/chemText';
import { FormulaBook, T } from './MathBits';
import MathLanding from './MathLanding';
import MathPractice from './MathPractice';
import MathStepView from './MathStepView';
import { TIERS, buildPath, loadProgress, minutesLeft, normalizeMaths, saveProgress } from './mathPath';
import './maths.css';

/** The page colour, the same as --ground in maths.css. */
const GROUND = { dark: '#15152e', paper: '#f5f5fc' };

const THEME_KEY = 'lumina_ev2_theme'; // one reading theme across every subject
const readTheme = () => {
  try {
    return localStorage.getItem(THEME_KEY) || 'dark';
  } catch {
    return 'dark';
  }
};

/** "35M" is the whole unit, so say so. */
const worth = (meta) => {
  const n = parseInt(meta.unit_weightage, 10);
  return n ? `Calculus carries ${n} of your 80 marks, and most of it leans on this chapter.` : '';
};

export default function MathStudio({ content, chapterId, papers }) {
  const data = useMemo(() => normalizeMaths(content, chapterId), [content, chapterId]);
  const [theme, setTheme] = useState(readTheme);
  const [progress, setProgress] = useState(() => loadProgress(chapterId));
  const [view, setView] = useState('home'); // home, study, practice
  const [from, setFrom] = useState('home');
  const [stepsOpen, setStepsOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    setProgress(loadProgress(chapterId));
    setView('home');
  }, [chapterId]);

  const tier = progress.tier || 'weak';
  const level = TIERS.indexOf(tier) + 1;
  const path = useMemo(() => buildPath(data, tier), [data, tier]);
  const step = path.steps.find((s) => s.id === progress.stepId) || path.steps[0];
  const { done } = progress;
  const title = data.meta.chapter_title || 'Mathematics';
  const isPaper = theme === 'paper';
  const root = 'chem maths';
  const questions = papers?.questions || [];

  // The page behind matches the theme, so nothing flashes white while it fades in
  useLayoutEffect(() => {
    const { style } = document.body;
    const before = style.backgroundColor;
    style.backgroundColor = GROUND[isPaper ? 'paper' : 'dark'];
    return () => {
      style.backgroundColor = before;
    };
  }, [isPaper]);

  useEffect(() => {
    recordLastActivity({
      path: `/subjects/mathematics/chapters/${chapterId}/notes`,
      title,
      section: 'Maths Study',
      detail: view === 'study' ? `Level ${step.levelNum}, ${plainText(step.title)}` : 'Guided study',
    });
  }, [chapterId, title, view, step]);

  const update = (patch) =>
    setProgress((prev) => {
      const next = { ...prev, ...(typeof patch === 'function' ? patch(prev) : patch) };
      saveProgress(chapterId, next);
      return next;
    });
  const show = (next) => {
    setView(next);
    window.scrollTo({ top: 0 });
  };
  const openPractice = () => {
    setFrom(view);
    show('practice');
  };
  const toggleTheme = () => {
    const next = isPaper ? 'dark' : 'paper';
    setTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch {
      // the theme still changes for this visit
    }
  };

  const goTo = (id) => {
    update({ stepId: id });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /** Opening a level lands on its own first unfinished step, not back at the start of Level 1. */
  const openLevel = (id) => {
    const n = TIERS.indexOf(id) + 1;
    const own = data.stepsByLevel[n];
    const first = own.find((s) => !done.includes(s.id)) || own[0];
    update((p) => ({ tier: id, stepId: first.id, unlocked: Math.max(p.unlocked || 1, n) }));
    show('study');
  };

  /** A strip on the landing page opens its own step. */
  const openStep = (tierId, id) => {
    const n = TIERS.indexOf(tierId) + 1;
    update((p) => ({ tier: tierId, stepId: id, unlocked: Math.max(p.unlocked || 1, n) }));
    show('study');
  };

  const complete = () => {
    const nextDone = [...new Set([...done, step.id])];
    const after = path.steps.slice(step.index + 1);
    const next = after[0] || path.steps.find((s) => !nextDone.includes(s.id)) || step;
    if (!done.includes(step.id)) {
      const stage = path.stages.find((s) => s.id === step.stageId);
      const stageDone = stage.steps.length > 1 && stage.steps.every((s) => nextDone.includes(s.id));
      setToast(
        stageDone
          ? { id: Date.now(), kind: 'milestone', title: `${step.stage}: done`, detail: 'Good place for a sip of water.', duration: 2600 }
          : { id: Date.now(), kind: 'check', title: pickCheer(nextDone.length), duration: 1500 }
      );
    }
    update({ done: nextDone, stepId: next.id });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const nextLevel = level < 3 && data.stepsByLevel[level + 1].length ? level + 1 : null;
  const levelUp = () => {
    const id = TIERS[nextLevel - 1];
    update((p) => ({ tier: id, done: [...new Set([...p.done, step.id])], stepId: data.stepsByLevel[nextLevel][0].id, unlocked: Math.max(p.unlocked || 1, nextLevel) }));
    setToast({ id: Date.now(), kind: 'milestone', title: `Level ${nextLevel}: ${data.tiers[id].name}`, detail: data.tiers[id].promise, duration: 4200 });
    window.scrollTo({ top: 0 });
  };

  const finish = {
    tone: 'finish',
    long: questions.length ? 'Finish and practise' : 'Finish chapter',
    short: 'Finish',
    onClick: () => {
      update((p) => ({ done: [...new Set([...p.done, step.id])] }));
      if (questions.length) openPractice();
      else show('home');
    },
  };

  const closeToast = useCallback(() => setToast(null), []);

  const themeButton = (
    <button type="button" className="ev2-icon-btn" onClick={toggleTheme} aria-label={isPaper ? 'Switch to night reading' : 'Switch to day reading'}>
      {isPaper ? <Moon size={16} /> : <Sun size={16} />}
    </button>
  );

  if (view === 'practice') {
    return (
      <div className={root}>
        <MathPractice isPaper={isPaper} title={title} questions={questions} onClose={() => show(from === 'study' ? 'study' : 'home')} actions={themeButton} />
      </div>
    );
  }

  if (view === 'home') {
    const levels = TIERS.map((id, i) => {
      const steps = data.stepsByLevel[i + 1];
      return {
        id,
        n: i + 1,
        ...data.tiers[id],
        total: steps.length,
        done: steps.filter((s) => done.includes(s.id)).length,
        time: formatMinutes(minutesLeft(steps)),
        steps: steps.map((s) => ({ id: s.id, short: s.short, done: done.includes(s.id) })),
      };
    });
    const allDone = levels.every((l) => l.done === l.total);
    return (
      <div className={root}>
        <MathLanding
          isPaper={isPaper}
          title={title}
          marks={worth(data.meta)}
          levels={levels}
          onStart={openLevel}
          onStep={openStep}
          resume={progress.tier && !allDone ? { label: <T plain>{step.title}</T>, go: () => show('study') } : null}
          practice={questions.length}
          onPractice={openPractice}
          actions={themeButton}
        />
      </div>
    );
  }

  const shellStages = path.stages.map((s) => ({ ...s, steps: s.steps.map((x) => ({ ...x, shortTitle: <T plain>{x.short}</T> })) }));
  return (
    <div className={root}>
      <FormulaBook formulas={data.formulas}>
      <CalmShell
        paperTheme={isPaper}
        onToggleTheme={toggleTheme}
        backTo="/subjects/mathematics/chapters"
        backLabel="Mathematics"
        title={title}
        levelLabel={`Level ${step.levelNum}, ${data.tiers[TIERS[step.levelNum - 1]].name}`}
        stages={shellStages}
        completedIds={done}
        currentItemId={step.id}
        currentItemIndex={step.index}
        currentStageId={step.stageId}
        currentLevelNum={step.levelNum}
        maxUnlockedLevelNum={Math.max(progress.unlocked || 1, level)}
        onSelectIndex={(i) => goTo(path.steps[i].id)}
        onChangeLevel={() => show('home')}
        onReset={() => update({ done: [], stepId: path.steps[0].id })}
        progressDone={path.steps.filter((s) => done.includes(s.id)).length}
        progressTotal={path.steps.length}
        minutesLeft={minutesLeft(path.steps, done)}
        actions={questions.length ? [{ key: 'practice', label: 'Practice', icon: FileText, onClick: openPractice }] : []}
        stepsOpen={stepsOpen}
        onStepsOpenChange={setStepsOpen}
        sheetTitle={`Level ${level}, ${data.tiers[tier].name}`}
        toast={toast}
        onToastDone={closeToast}
      >
        <div className="ev2-guided-wrap">
          <MathStepView
            step={step}
            path={path}
            data={data}
            done={done}
            nextLevel={nextLevel}
            finish={finish}
            onPrev={() => goTo(path.steps[Math.max(0, step.index - 1)].id)}
            onNext={complete}
            onLevelUp={levelUp}
            onOpenSteps={() => setStepsOpen(true)}
          />
        </div>
      </CalmShell>
      </FormulaBook>
    </div>
  );
}
