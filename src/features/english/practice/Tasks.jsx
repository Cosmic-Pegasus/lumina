import React from 'react';
import { Tick, Ticks, Note } from '../../guided/bits';
import { Choices, Draft, firstLetter, Help, Why } from '../../guided/Answers';
import { Parts, Pips, swipes } from '../../guided/Step';
import ProsePoints from '../ProsePoints';

export const isSubDone = (state) => Boolean(state?.selected || state?.revealed);

export function Briefing({ task }) {
  return (
    <>
      <dl className="gd-rows is-stacked">{(task.unlockedItems || []).map((i) => <div key={i.label}><dt>{i.label}</dt><dd>{i.detail}</dd></div>)}</dl>
      {task.alreadyMastered?.length > 0 && <div className="gd-sub"><h3>What you have done already</h3><Ticks items={task.alreadyMastered} /></div>}
    </>
  );
}

export function QuickCheck({ q, picked, onPick }) {
  const right = firstLetter(q.correct_option);
  return (
    <>
      <h2 className="gd-ask">{q.question}</h2>
      <Choices label={q.question} options={q.options} picked={picked} right={right} onPick={onPick} />
      <Why picked={picked} right={right}>{q.why_correct && <ProsePoints text={q.why_correct} className="gd-read" />}</Why>
    </>
  );
}

const KIND = { assertion_reason: 'Assertion and reason', analogy: 'Analogy', bracket_choice: 'Choose the word', one_line_short: 'Answer in one line', complete_sentence: 'Complete the sentence' };

/** The questions on an extract, one at a time. The extract itself stays beside them. */
export function ExtractQuestions({ task, at, states, onState, onMove }) {
  const all = task.item.sub_questions || [];
  const q = all[at];
  if (!q) return null;
  const key = `${task.id}-${q.sub_no}`;
  const state = states[key] || {};
  const right = firstLetter(q.answer);
  const save = (patch) => onState(key, { ...state, ...patch });
  return (
    <div className="gd-card" {...swipes((d) => onMove(at + d))}>
      <Pips total={all.length} at={at} noun="Question" onPick={onMove} />
      <div key={key}>
        {KIND[q.sub_type] && <p className="gd-small">{KIND[q.sub_type]}</p>}
        <h2 className="gd-ask">{q.prompt}</h2>
        {q.options?.length > 0 ? (
          <>
            <Choices label={q.prompt} options={q.options} picked={state.selected} right={right} onPick={(k, good) => save({ selected: k, isCorrect: good })} />
            {q.hint && !state.selected && <Help ask="Give me a hint"><p>{q.hint}</p></Help>}
            <Why picked={state.selected} right={right}>{q.explanation && <ProsePoints text={q.explanation} className="gd-read" />}</Why>
          </>
        ) : (
          <>
            <Draft rows={2} value={state.draft || ''} onChange={(draft) => save({ draft })} placeholder="Try it in one line, or say it in your head" />
            {q.hint && !state.revealed && <Help ask="Give me a hint"><p>{q.hint}</p></Help>}
            {state.revealed && <div className="gd-part gd-body gd-sub"><Note title="Answer"><p><b>{q.answer}</b></p>{q.explanation && <ProsePoints text={q.explanation} />}</Note></div>}
          </>
        )}
      </div>
    </div>
  );
}

/** A 2-mark or 5-mark answer: read, try, then compare. */
export function LongAnswer({ task, state = {}, onState }) {
  const q = task.item;
  const covered = Array.isArray(state.checkedPoints) ? state.checkedPoints : [];
  const points = q.value_points_checklist || q.marking_checklist || q.value_points || q.marking_points || [];
  const save = (patch) => onState({ ...state, ...patch });
  // letters, diary entries and speeches keep the lines they were written in
  const laidOut = q.type === 'creative_format' || /^(?:Saturday|Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Dear |Good morning|Good evening|Respected )/m.test(q.model_answer || '');
  const parts = [
    {
      key: 'ask',
      label: 'The question',
      node: (
        <>
          <p className="gd-ask">{q.question}</p>
          {(q.pyq_ref || q.paired_chapter) && <p className="gd-small">{[q.pyq_ref, q.paired_chapter && `With ${q.paired_chapter}`].filter(Boolean).join('. ')}</p>}
          {q.common_mistake && !state.revealed && <Help ask="What do most students get wrong?"><p>{q.common_mistake}</p></Help>}
        </>
      ),
    },
    { key: 'try', label: 'Your answer', node: <Draft rows={task.marks === 5 ? 7 : 4} range={task.wordRange || [40, 50]} value={state.draft || ''} onChange={(draft) => save({ draft })} placeholder={task.marks === 5 ? 'Jot down three points, then write it out. Paper is fine too.' : 'A rough try is enough. Paper is fine too.'} /> },
    { key: 'model', label: 'Model answer', node: <Note><ProsePoints text={q.model_answer} preserveBlocks={laidOut} /></Note> },
    points.length > 0 && {
      key: 'points',
      label: 'What did yours cover?',
      node: (
        <>
          <div>{points.map((p, i) => <Tick key={i} on={covered.includes(i)} onClick={() => save({ checkedPoints: covered.includes(i) ? covered.filter((x) => x !== i) : [...covered, i] })}>{p}</Tick>)}</div>
          <p className="gd-small" role="status">{covered.length === points.length ? 'Every point covered. That is a full-mark answer.' : `${covered.length} of ${points.length} covered`}</p>
        </>
      ),
    },
    q.common_mistake && { key: 'avoid', label: 'Avoid this', node: <p className="gd-read">{q.common_mistake}</p> },
  ].filter(Boolean);
  return <Parts parts={parts} shown={state.revealed ? parts.length : 2} />;
}
