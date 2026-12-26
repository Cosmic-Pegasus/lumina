import React from 'react';
import { ArrowRight } from 'lucide-react';
import Written from '../../notes/Written';
import { letters } from './loops';

const SAY = { '': 'Not tried yet', seen: 'Not marked yet', again: 'Not right yet' };
const cut = (s, most) => (s.length <= most ? s : `${s.slice(0, s.lastIndexOf(' ', most))}…`);
const nameOf = ({ task, sub }) => cut((sub === undefined ? task.ask : task.subs[sub].prompt).replace(/\s+/g, ' ').replace(/_{3,}/g, '…'), 150);

/** The paper, marked: the score written by hand, and only the questions worth coming back to. */
export default function LevelEnd({ level, results, onOpen }) {
  const right = results.filter((r) => r.result === 'right').length;
  const left = results.filter((r) => r.result !== 'right');
  const score = `${right} of ${results.length}`;
  return (
    <article className="gd-wr pr-end">
      <Written key={score} rows={[letters(score)]} />
      <h1><span className="sr-only">{score}. </span>{left.length ? 'questions answered in full' : `answered in full. ${level.name} is yours.`}</h1>
      {left.length > 0 && (
        <section>
          <h2>Come back to these</h2>
          <ol className="pr-list">
            {left.map((r) => (
              <li key={`${r.task.id}-${r.sub}`}>
                <button type="button" onClick={(e) => onOpen(r, e.currentTarget)}>
                  <span>{nameOf(r)}</span>
                  <small>{r.got > 0 ? `${r.got} of ${r.of} points` : SAY[r.result]}</small>
                  <ArrowRight size={18} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ol>
        </section>
      )}
    </article>
  );
}
