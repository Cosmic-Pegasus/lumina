import React, { useMemo } from 'react';
import { BeatList, CalmActionBar, CalmStepHeader, StepTransition, useBeatReveal } from '../EnglishV2/calm/CalmStep';
import { Disclosure } from '../MathsV3/MathBits';
import { Sheet, T } from './PeBits';
import { BUILD } from './peSteps';
import { Scene } from './visuals';

/** A full answer. The one main button writes the next line; the plan of marks stays in sight above it. */
function Answer({ step, data, shown, beatRefs }) {
  const p = step.payload;
  const upto = shown - 1;
  const total = p.lines.reduce((t, l) => t + l.marks, 0);
  const [name, n] = p.picture || [];
  // the source has its own line, and a question that is already the title is not asked twice
  const question = p.source ? p.ask.replace(` (${p.source})`, '') : p.ask;
  const repeated = question.replace(/\W+$/, '') === step.title.replace(/ \([^)]*\)/, '').replace(/\W+$/, '');
  return (
    <article className="mx-example">
      <div className="mx-example-q">
        {!repeated && <p className="pe-ask"><T>{question}</T></p>}
        {p.source && <p className="mx-soft">{p.source}</p>}
      </div>
      {upto === 0 && (
        <div className="pe-plan">
          <span className="ch-label">{p.plan ? 'How the marks are split' : `${p.lines.length} lines to write`}</span>
          <ol>{p.lines.map((l, i) => <li key={i} style={{ flexGrow: l.marks }}><b>{String(l.marks).replace(/^0\.5$/, '½').replace('.5', '½')}</b><span>{l.head ? <T plain>{l.head.replace(/^\d+\.\s*/, '')}</T> : `Line ${i + 1}`}</span></li>)}</ol>
          <p className="mx-soft">{p.plan ? 'Say your points under each heading, then write the first one.' : 'Try it on paper first. Then write it here with me, line by line.'}</p>
        </div>
      )}
      {upto > 0 && <Sheet lines={p.lines} upto={upto} total={total} words={data.words} lineRef={(i, el) => { beatRefs.current[i + 1] = el; }} />}
      {upto >= p.lines.length && name && <Disclosure label={p.plan ? 'See the idea behind it' : 'See the finished drawing'} startOpen={!p.plan}><Scene name={name} n={n} pick={name === 'sixlines'} play visual={data.visuals[p.visual]} /></Disclosure>}
    </article>
  );
}

export function beatsFor(step, data, done = false) {
  if (step.kind === 'sheet') return Array.from({ length: step.payload.lines.length + 1 }, (_, i) => ({ key: `${step.id}-${i}` }));
  return (BUILD[step.kind]?.(step.payload, { data, level: step.levelNum, done }) || []).map((b, i) => ({ ...b, key: `${step.id}-${i}` }));
}

export default function PeStepView({ step, path, data, done, nextLevel, finish, onPrev, onNext, onLevelUp, onOpenSteps }) {
  const isDone = done.includes(step.id);
  const beats = useMemo(() => beatsFor(step, data, isDone), [step, data, isDone]);
  const { shown, revealNext, beatRefs, hasMore } = useBeatReveal(step.id, beats.length, isDone);

  const stage = path.stages.find((s) => s.id === step.stageId);
  const pos = stage.steps.findIndex((s) => s.id === step.id) + 1;
  const last = step.index === path.steps.length - 1;
  const left = path.steps.filter((s) => s.levelNum === step.levelNum && s.id !== step.id && !done.includes(s.id)).length;
  const writing = step.kind === 'sheet';

  let primary;
  if (hasMore && writing) {
    const unit = step.payload.plan ? 'heading' : 'line';
    primary = { tone: 'continue', long: `Write the ${shown === 1 ? 'first' : 'next'} ${unit}`, short: `${shown === 1 ? 'First' : 'Next'} ${unit}`, onClick: revealNext };
  } else if (hasMore) primary = { tone: 'continue', long: 'Continue', short: 'Continue', onClick: revealNext };
  else if (!last) primary = { tone: 'next', long: 'Done, next step', short: 'Next', onClick: onNext };
  else if (nextLevel && left === 0) primary = { tone: 'finish', long: `Start Level ${nextLevel}`, short: `Level ${nextLevel}`, onClick: onLevelUp };
  else if (left > 0) primary = { tone: 'finish', long: `Go to the ${left === 1 ? 'step' : `${left} steps`} you skipped`, short: `${left} left`, onClick: onNext };
  else primary = finish;

  return (
    <>
      <StepTransition stepKey={step.id} index={step.index}>
        <CalmStepHeader
          where={step.stage} position={stage.steps.length > 1 ? `${pos} of ${stage.steps.length}` : null} minutes={step.minutes} isDone={isDone}
          title={<T plain>{step.title}</T>} subtitle={<T plain>{step.subtitle}</T>}
        />
        <div className="ch-body">
          {writing ? <Answer step={step} data={data} shown={shown} beatRefs={beatRefs} /> : <BeatList beats={beats} shown={shown} beatRefs={beatRefs} onRevealNext={revealNext} />}
        </div>
      </StepTransition>
      <CalmActionBar
        canBack={step.index > 0} onBack={onPrev} where={step.stage} unitCount={beats.length} unitDone={shown}
        hint={`Step ${step.index + 1} of ${path.steps.length}`} onOpenSteps={onOpenSteps} primary={primary}
      />
    </>
  );
}
