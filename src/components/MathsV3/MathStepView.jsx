import React, { useMemo } from 'react';
import { StepTransition, CalmStepHeader, BeatList, CalmActionBar, useBeatReveal } from '../EnglishV2/calm/CalmStep';
import { sourceLabel } from '../ChemistryV3/chemText';
import AnswerSheet from './AnswerSheet';
import { Choices, Disclosure, Eq, FormulaChips, Label, Note, T, shuffled } from './MathBits';
import { short } from './mathPath';
import { Ask, BUILD } from './mathSteps';
import Picture from './visuals/Picture';

/** Three names to choose from: the real type and two others the student has met by this level. */
function typeOptions(data, example, level) {
  const near = Object.values(data.forms).filter((f) => f.id !== example.form_id && Number(f.tier[1]) <= level && Number(f.tier[1]) >= Math.min(level, 2) - 1);
  const others = shuffled(near, example.id).slice(0, 2);
  return shuffled([data.forms[example.form_id], ...others], `${example.id}x`).map((f) => ({ id: f.id, text: f.pattern_name }));
}

/** A full answer, written line by line by the one main button. */
function Example({ step, data, shown, beatRefs }) {
  const e = step.payload.example;
  const options = useMemo(() => typeOptions(data, e, step.levelNum), [data, e, step.levelNum]);
  const [hit, setHit] = React.useState(null);
  const v = data.visuals[short(e.visual_ref)];
  const spare = (step.payload.pictures || []).map((id) => data.visuals[id]);
  const upto = shown - 1;
  return (
    <article className="mx-example">
      <div className="mx-example-q">
        <Ask latex={e.problem_statement_latex} />
        <p className="mx-soft">{sourceLabel(e.source_tag).replace(/,? ?(?:CBSE )?(?:PYQ|Board)? ?(?:pattern|Classic|High-Freq|Core|Standard|High-Frequency CBSE 5M)$/i, '')}</p>
      </div>
      <section className="mx-example-type">
        <Label>Before you write: which type is this?</Label>
        <Choices options={options} answer={e.form_id} picked={upto > 0 && hit === null ? e.form_id : undefined} onPick={setHit} />
        {hit !== null && <Note tone={hit ? 'good' : ''}><p className="mx-p"><T>{hit ? 'Yes. Now write it, one line at a time.' : data.forms[e.form_id].what_you_see}</T></p></Note>}
        <Disclosure label="What to notice in the question"><Eq latex={e.given_extracted} /></Disclosure>
      </section>
      {upto > 0 && (
        <AnswerSheet
          steps={e.steps} upto={upto} total={e.cbse_marks} answer={e.final_answer_latex} slip={e.common_slip}
          lineRef={(i, el) => { beatRefs.current[i + 1] = el; }}
        />
      )}
      {upto > e.steps.length && (
        <div className="mx-stack">
          <FormulaChips ids={e.formula_ids} label="Formulas you used" />
          {[v, ...spare].filter(Boolean).map((x) => <Disclosure key={x.id} label={<T plain>{`See it: ${x.title}`}</T>}><Picture visual={x} /></Disclosure>)}
        </div>
      )}
    </article>
  );
}

export function beatsFor(step, data, done = false) {
  if (step.kind === 'example') return Array.from({ length: step.payload.example.steps.length + 2 }, (_, i) => ({ key: `${step.id}-${i}` }));
  return (BUILD[step.kind]?.(step.payload, { data, level: step.levelNum, done }) || []).map((b, i) => ({ ...b, key: `${step.id}-${i}` }));
}

export default function MathStepView({ step, path, data, done, nextLevel, finish, onPrev, onNext, onLevelUp, onOpenSteps }) {
  const isDone = done.includes(step.id);
  const beats = useMemo(() => beatsFor(step, data, isDone), [step, data, isDone]);
  const { shown, revealNext, beatRefs, hasMore } = useBeatReveal(step.id, beats.length, isDone);

  const stage = path.stages.find((s) => s.id === step.stageId);
  const pos = stage.steps.findIndex((s) => s.id === step.id) + 1;
  const last = step.index === path.steps.length - 1;
  const left = path.steps.filter((s) => s.levelNum === step.levelNum && s.id !== step.id && !done.includes(s.id)).length;
  const writing = step.kind === 'example';

  let primary;
  if (hasMore && writing) {
    const [long, small] = shown === 1 ? ['Write the first line', 'First line'] : shown < beats.length - 1 ? ['Write the next line', 'Next line'] : ['Box the final answer', 'Final answer'];
    primary = { tone: 'continue', long, short: small, onClick: revealNext };
  } else if (hasMore) primary = { tone: 'continue', long: 'Continue', short: 'Continue', onClick: revealNext };
  else if (!last) primary = { tone: 'next', long: 'Done, next step', short: 'Next', onClick: onNext };
  else if (nextLevel && left === 0) primary = { tone: 'finish', long: `Start Level ${nextLevel}`, short: `Level ${nextLevel}`, onClick: onLevelUp };
  else if (left > 0) primary = { tone: 'finish', long: `Go to the ${left === 1 ? 'step' : `${left} steps`} you skipped`, short: `${left} left`, onClick: onNext };
  else primary = finish;

  return (
    <>
      <StepTransition stepKey={step.id} index={step.index}>
        <CalmStepHeader
          where={step.stage}
          position={stage.steps.length > 1 ? `${pos} of ${stage.steps.length}` : null}
          minutes={step.minutes}
          isDone={isDone}
          title={<T plain>{step.title}</T>}
          subtitle={<T plain>{step.subtitle}</T>}
        />
        <div className="ch-body">
          {writing ? <Example step={step} data={data} shown={shown} beatRefs={beatRefs} /> : <BeatList beats={beats} shown={shown} beatRefs={beatRefs} onRevealNext={revealNext} />}
        </div>
      </StepTransition>
      <CalmActionBar
        canBack={step.index > 0} onBack={onPrev} where={step.stage} unitCount={beats.length} unitDone={shown}
        hint={`Step ${step.index + 1} of ${path.steps.length}`} onOpenSteps={onOpenSteps} primary={primary}
      />
    </>
  );
}
