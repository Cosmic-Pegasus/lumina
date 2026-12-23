import React, { useCallback, useEffect, useLayoutEffect, useMemo, useState } from 'react';
import { FileText, Moon, Sun } from 'lucide-react';
import { recordLastActivity } from '../../utils/resumeActivity';
import { formatMinutes, pickCheer } from '../EnglishV2/calmPath';
import CalmShell from '../EnglishV2/calm/CalmShell';
import '../EnglishV2/englishV2.css';
import '../EnglishV2/calmPath.css';
import { T } from './ChemBits';
import ChemLanding from './ChemLanding';
import ChemPastPapers from './ChemPastPapers';
import ChemStepView from './ChemStepView';
import { TIERS, buildPath, loadProgress, minutesLeft, normalizeChemistry, saveProgress } from './chemPath';
import { tidyDeep } from './chemInorganic';
import { tidyOrganicDeep } from './chemOrganic';
import { OrganicChapter } from './organic/Molecule';
import { plainText } from './chemText';
import './chemistry.css';

/** The page colour behind each branch, the same as --ground in chemistry.css. */
const GROUND = { physical: { dark: '#0f191f', paper: '#f3f7f8' }, inorganic: { dark: '#17131c', paper: '#faf6f8' }, organic: { dark: '#191a12', paper: '#f6f8ee' } };

const THEME_KEY = 'lumina_ev2_theme'; // one reading theme across every subject
const readTheme = () => {
  try {
    return localStorage.getItem(THEME_KEY) || 'dark';
  } catch {
    return 'dark';
  }
};

export default function ChemStudio({ content, chapterId, papers }) {
  const data = useMemo(() => normalizeChemistry(content, chapterId), [content, chapterId]);
  const [theme, setTheme] = useState(readTheme);
  const [progress, setProgress] = useState(() => loadProgress(chapterId));
  const [view, setView] = useState('home'); // home, study, papers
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
  const title = data.meta.chapter_title || 'Chemistry';
  const isPaper = theme === 'paper';
  const root = `chem is-${data.branch}`;
  const questions = useMemo(() => {
    const list = papers?.questions || [];
    if (data.branch === 'organic') return tidyOrganicDeep(list, {});
    return data.branch === 'inorganic' ? tidyDeep(list) : list;
  }, [papers, data.branch]);

  // The page behind matches the theme, so nothing flashes white while it fades in
  useLayoutEffect(() => {
    const { style } = document.body;
    const before = style.backgroundColor;
    style.backgroundColor = GROUND[data.branch][isPaper ? 'paper' : 'dark'];
    return () => {
      style.backgroundColor = before;
    };
  }, [isPaper, data.branch]);

  useEffect(() => {
    recordLastActivity({
      path: `/subjects/chemistry/chapters/${chapterId}/notes`,
      title,
      section: 'Chemistry Study',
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
  const openPapers = () => {
    setFrom(view);
    show('papers');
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
    long: questions.length ? 'Finish and try past papers' : 'Finish chapter',
    short: 'Finish',
    onClick: () => {
      update((p) => ({ done: [...new Set([...p.done, step.id])] }));
      if (questions.length) openPapers();
      else show('home');
    },
  };

  const closeToast = useCallback(() => setToast(null), []);

  const themeButton = (
    <button type="button" className="ev2-icon-btn" onClick={toggleTheme} aria-label={isPaper ? 'Switch to night reading' : 'Switch to day reading'}>
      {isPaper ? <Moon size={16} /> : <Sun size={16} />}
    </button>
  );

  if (view === 'papers') {
    return (
      <div className={root}>
        <ChemPastPapers isPaper={isPaper} title={title} questions={questions} onClose={() => show(from === 'study' ? 'study' : 'home')} actions={themeButton} />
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
      };
    });
    const allDone = levels.every((l) => l.done === l.total);
    return (
      <div className={root}>
        <ChemLanding
          chapterId={chapterId}
          branch={data.branch}
          isPaper={isPaper}
          title={title}
          marks={parseInt(data.meta.board_weightage, 10) || null}
          levels={levels}
          onStart={openLevel}
          resume={progress.tier && !allDone ? { label: <T>{step.title}</T>, go: () => show('study') } : null}
          papers={questions.length}
          onPapers={openPapers}
          actions={themeButton}
        />
      </div>
    );
  }

  const shellStages = path.stages.map((s) => ({ ...s, steps: s.steps.map((x) => ({ ...x, shortTitle: <T>{x.short}</T> })) }));
  return (
    <div className={root}>
      <CalmShell
        paperTheme={isPaper}
        onToggleTheme={toggleTheme}
        backTo="/subjects/chemistry/chapters"
        backLabel="Chemistry"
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
        actions={questions.length ? [{ key: 'papers', label: 'Past papers', icon: FileText, onClick: openPapers }] : []}
        stepsOpen={stepsOpen}
        onStepsOpenChange={setStepsOpen}
        sheetTitle={`Level ${level}, ${data.tiers[tier].name}`}
        toast={toast}
        onToastDone={closeToast}
      >
        <div className="ev2-guided-wrap">
          <OrganicChapter.Provider value={data}>
          <ChemStepView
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
          </OrganicChapter.Provider>
        </div>
      </CalmShell>
    </div>
  );
}
