import React, { useRef } from 'react';
import { chapters } from '../../../data/chapters';
import Drawing from '../../drawings/Drawing';
import { Tick } from '../../guided/bits';
import { Help } from '../../guided/Answers';
import { Parts } from '../../guided/Step';
import { Inked, Mark, Sheet, wordsIn } from './Pieces';

const bare = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
const idOf = (name) => chapters.english.find((c) => bare(c.name) === bare(name))?.id;

/** A question that joins two chapters shows both, drawn side by side. */
export function Pair({ here, name, other }) {
  const id = idOf(other);
  if (!id) return null;
  return (
    <div className="pr-pair">
      {[[here, name], [id, other]].map(([chapter, title], i) => (
        <figure key={chapter}>
          <Drawing subject="english" id={chapter} awake={false} wait={0.4 + i * 0.9} take={1.6} />
          <figcaption>{title}</figcaption>
        </figure>
      ))}
    </div>
  );
}

/** The marks an answer has earned. Long answers have no fixed marks for a point, so their points are counted instead. */
export function scoreOf(task, state = {}) {
  const ticked = (state.checkedPoints || []).filter((i) => task.steps[i]);
  const inMarks = task.steps.length > 0 && task.steps.every((s) => s.marks);
  const sum = (list) => list.reduce((n, s) => n + (inMarks ? s.marks : 1), 0);
  return { got: sum(ticked.map((i) => task.steps[i])), of: sum(task.steps), unit: inMarks ? 'marks' : 'points' };
}

const Steps = ({ steps }) => (
  <ol className="gd-numbered pr-steps">
    {steps.map((s, i) => <li key={i}><span>{s.marks && <small>{s.marks} {s.marks > 1 ? 'marks' : 'mark'}</small>}{s.name && <b>{s.name}</b>}{s.text}</span></li>)}
  </ol>
);

/** Write on the sheet, then lay the model answer beside it and mark your own. `guide` opens the plan from the start. */
export default function Written({ task, guide, state = {}, onState }) {
  const before = useRef(Boolean(state.revealed)).current; // an answer seen earlier is not written out again
  const { steps } = task;
  const ticked = state.checkedPoints || [];
  const save = (patch) => onState({ ...state, ...patch });
  const long = task.marks >= 5;
  const score = scoreOf(task, state);
  const parts = [
    guide && steps.length > 0 && { key: 'plan', label: 'What to put in it', node: <Steps steps={steps} /> },
    {
      key: 'try',
      label: 'Your answer',
      node: (
        <>
          <Sheet rows={long ? 7 : 4} range={task.words} value={state.draft || ''} onChange={(draft) => save({ draft })} placeholder={long ? 'Note your points first, then write. Paper is fine too.' : 'A rough try is enough. Paper is fine too.'} />
          {!guide && !state.revealed && steps.length > 0 && <Help ask="Show me what to put in it"><Steps steps={steps} /></Help>}
        </>
      ),
    },
    { key: 'model', label: 'Model answer', node: <><div className="pr-sheet is-model"><Inked text={task.model} laidOut={task.laidOut} fresh={!before} /></div><p className="gd-small">{wordsIn(task.model)} words</p></> },
    steps.length > 0 && {
      key: 'marks',
      label: 'Mark your own',
      node: (
        <>
          <p className="gd-lead">Tick what your answer has.</p>
          <div className="pr-marking">
            <div>
              {steps.map((s, i) => (
                <Tick key={i} on={ticked.includes(i)} onClick={() => save({ checkedPoints: ticked.includes(i) ? ticked.filter((x) => x !== i) : [...ticked, i] })}>
                  {s.name && <b>{s.name}</b>}{s.text}
                </Tick>
              ))}
            </div>
            <Mark {...score} />
          </div>
        </>
      ),
    },
    task.mistake && { key: 'avoid', label: 'Where marks are lost', node: <p className="gd-read">{task.mistake}</p> },
  ].filter(Boolean);
  const first = parts.findIndex((p) => p.key === 'model');
  return <Parts parts={parts} shown={state.revealed ? parts.length : first} />;
}
