import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PenLine, Sigma } from 'lucide-react';
import { recordLastActivity } from '../../utils/resumeActivity';
import { hasContent } from '../../utils/content';
import { formatMinutes, pickCheer } from '../lesson/path';
import Lesson, { Bar, go } from '../guided/Lesson';
import Levels from '../guided/Levels';
import Frame from '../guided/Frame';
import FormulaSheet, { formulasIn } from './FormulaSheet';
import PhysicsStep from './PhysicsStep';
import { nameOfPage } from './pages';
import {
  PHYSICS_TIER_ORDER, PHYSICS_TIER_COPY, availableLevels, buildPhysicsPath, loadPhysicsProgress, minutesLeftIn, normalizePhysicsCalm, savePhysicsProgress, stepsOfLevel,
} from './physicsPath';
import './physics.css';
import './pages.css';

const count = (list, one) => (list?.length ? `${list.length} ${one}${list.length > 1 ? 's' : ''}` : null);

/** A physics chapter: its first page, its steps, and the formula sheet, all in one place the camera moves over. */
export default function PhysicsStudio({ content, chapterId }) {
  const navigate = useNavigate();
  const data = useMemo(() => normalizePhysicsCalm(content, chapterId), [content, chapterId]);
  if (!data) throw new Error('This lesson is not in the format the app reads.');
  const practiceUrl = hasContent('physics', chapterId, 'practice') ? `/subjects/physics/chapters/${chapterId}/practice` : null;

  const [progress, setProgress] = useState(() => loadPhysicsProgress(chapterId));
  const [picking, setPicking] = useState(!progress.tier);
  const [sheet, setSheet] = useState(false);
  const [target, setTarget] = useState(null); // a card opened from the formula sheet: { stepId, card, n }
  const [stepsOpen, setStepsOpen] = useState(false);
  const [toast, setToast] = useState(null);
  const welcomed = useRef(false);

  const tier = progress.tier || 'weak';
  const level = PHYSICS_TIER_ORDER.indexOf(tier) + 1;
  const path = useMemo(() => buildPhysicsPath(data, tier), [data, tier]);
  const at = Math.min(Math.max(0, progress.stepIndex || 0), Math.max(0, path.steps.length - 1));
  const step = path.steps[at];
  const done = progress.completedIds;
  const levels = useMemo(() => availableLevels(data), [data]);
  const hasFormulas = useMemo(() => formulasIn(data).length > 0, [data]);

  useEffect(() => savePhysicsProgress(chapterId, progress), [chapterId, progress]);

  useEffect(() => {
    recordLastActivity({
      path: `/subjects/physics/chapters/${chapterId}/notes`,
      title: data.meta.chapter_title,
      section: 'Physics Study',
      detail: picking ? 'Guided study' : `Level ${level} · Step ${at + 1} of ${path.steps.length}`,
    });
  }, [data, chapterId, picking, level, at, path.steps.length]);

  // told once, to a student who comes back in the middle of a level
  useEffect(() => {
    if (welcomed.current) return;
    welcomed.current = true;
    if (picking || !step || !done.length) return;
    setToast({ id: 'welcome', title: 'Welcome back', detail: `you were at “${nameOfPage(step, data)}”`, duration: 3200 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const dismissToast = useCallback(() => setToast(null), []);

  const openStep = (index, finished = false) => {
    setTarget(null);
    setProgress((p) => ({ ...p, stepIndex: index, completedIds: finished ? [...new Set([...p.completedIds, step.id])] : p.completedIds }));
  };
  const openTier = (id, index) => {
    const steps = buildPhysicsPath(data, id).steps;
    const first = Math.max(0, steps.findIndex((s) => !done.includes(s.id)));
    setTarget(null);
    setPicking(false);
    setProgress((p) => ({ ...p, tier: id, unlockedLevel: Math.max(p.unlockedLevel, PHYSICS_TIER_ORDER.indexOf(id) + 1), stepIndex: index ?? (p.tier === id ? p.stepIndex : first) }));
  };
  const openFormula = (f, from) => go('in', () => {
    const id = PHYSICS_TIER_ORDER[Math.max(progress.tier ? level : 1, f.level) - 1];
    openTier(id, buildPhysicsPath(data, id).steps.findIndex((s) => s.id === f.stepId));
    setTarget({ stepId: f.stepId, card: f.card, n: Date.now() });
    setSheet(false);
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
  const levelUp = () => {
    const id = PHYSICS_TIER_ORDER[level];
    setProgress((p) => ({ ...p, completedIds: [...new Set([...p.completedIds, step.id])] }));
    openTier(id, buildPhysicsPath(data, id).steps.findIndex((s) => s.levelNum === level + 1));
    setToast({ id: Date.now(), title: `Level ${level + 1} is open.`, duration: 3200 });
  };

  const openSheet = () => go('out', () => { setStepsOpen(false); setSheet(true); });
  const closeSheet = () => go('in', () => setSheet(false));
  const actions = [
    hasFormulas && !sheet && { key: 'sheet', label: 'Formula sheet', icon: Sigma, onClick: openSheet },
    practiceUrl && { key: 'practice', label: 'Practice', icon: PenLine, to: practiceUrl },
  ].filter(Boolean);
  const frame = { subject: 'physics', title: data.meta.chapter_title, backTo: '/subjects/physics/chapters', backLabel: 'Physics', actions };
  const sheetPage = sheet && (
    <>
      <FormulaSheet data={data} onOpen={openFormula} />
      <Bar onBack={closeSheet} backLabel="Close" mid="" primary={{ long: picking ? 'Choose a level' : 'Back to the lesson', tone: 'next', onClick: closeSheet }} />
    </>
  );

  if (picking) {
    if (sheet) return <Frame {...frame}>{sheetPage}</Frame>;
    const { l1 } = data;
    const inside = [count(l1?.must_know_definitions, 'definition'), count(l1?.survival_formula_card, 'formula'), count(l1?.derivations, 'derivation'), count(l1?.graphs, 'graph')].filter(Boolean);
    return (
      <Levels
        {...frame}
        about={data.meta.syllabus_year ? `Class 12 physics, ${data.meta.syllabus_year}` : 'Class 12 physics'}
        drawing={chapterId}
        notes={{ subject: 'physics', id: chapterId, path: `/subjects/physics/chapters/${chapterId}/notes`, content }}
        heading="Three levels, each building on the last"
        onSelect={(id) => openTier(id)}
        levels={PHYSICS_TIER_ORDER.map((id, i) => {
          const steps = stepsOfLevel(data, i + 1);
          return { id, ...PHYSICS_TIER_COPY[id], time: `About ${formatMinutes(minutesLeftIn(steps))}`, steps: steps.length, done: steps.filter((s) => done.includes(s.id)).length, unavailable: !levels.includes(i + 1) || !steps.length };
        })}
      >
        <p>Every page starts from a real question and a picture you can move. The rule comes after, when you can already see it.{inside.length > 1 ? ` Level 1 has ${inside.slice(0, -1).join(', ')} and ${inside[inside.length - 1]}.` : ''}</p>
      </Levels>
    );
  }

  const mine = target?.stepId === step.id ? target : null;
  const end = level < 3 && levels.includes(level + 1)
    ? { long: `Start level ${level + 1}`, tone: 'finish', onClick: (el) => go(1, levelUp, el) }
    : { long: practiceUrl ? 'Practise this chapter' : 'Formula sheet', tone: 'finish', onClick: () => { setProgress((p) => ({ ...p, completedIds: [...new Set([...p.completedIds, step.id])] })); if (practiceUrl) navigate(practiceUrl); else openSheet(); } };

  return (
    <Lesson
      {...frame}
      about={PHYSICS_TIER_COPY[tier].name}
      level={`level ${level}`}
      stages={path.stages}
      completedIds={done}
      currentItemId={step.id}
      minutesLeft={minutesLeftIn(path.steps, done)}
      showPath={!sheet}
      onSelectIndex={(i) => openStep(i)}
      onChangeLevel={() => setPicking(true)}
      onReset={() => { setTarget(null); setProgress((p) => ({ ...p, completedIds: [], stepIndex: 0 })); }}
      stepsOpen={stepsOpen && !sheet}
      onStepsOpenChange={setStepsOpen}
      toast={toast}
      onToastDone={dismissToast}
    >
      {sheetPage}
      {/* kept, only out of sight, so the student comes back to the same line */}
      <div hidden={sheet}>
        <PhysicsStep
          key={`${step.id}-${mine?.n || ''}`}
          step={step}
          path={path}
          data={data}
          completedIds={done}
          startCard={mine?.card}
          end={end}
          onNext={(from) => go(1, next, from)}
          onJump={(index, from, finished) => go(index > at ? 1 : -1, () => openStep(index, finished), from)}
        />
      </div>
    </Lesson>
  );
}
