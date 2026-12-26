import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import Drawing from '../drawings/Drawing';
import Frame from './Frame';
import Thread from './Thread';
import Words from './Words';
import { go } from './Lesson';
import { Scribble } from '../notes/Written';

/**
 * Before a lesson starts: what it is about, and its three levels along one written line.
 * levels: [{ id, name, promise, time, steps, done, unavailable, again }], where `again` is what a finished level offers
 * summary: the address of the page with the whole chapter on it at once. quick: another way in, beside it. after: what stands below the levels.
 */
export default function Levels({ subject = 'english', title, about, drawing, backTo, backLabel, actions, children, heading, levels, onSelect, summary, quick, after }) {
  const open = levels.filter((l) => !l.unavailable);
  const best = (open.find((l) => l.done < l.steps) || open[0])?.id;
  return (
    <Frame subject={subject} title={title} backTo={backTo} backLabel={backLabel} actions={actions}>
      <div className="gd-wr gd-start">
        <header>
          <div>
            <h1 data-title={title}>{title}</h1>
            {about && <p className="gd-by">{about}</p>}
            <div className="gd-hook">{children}</div>
            {summary && <Link to={summary} className="gd-quick"><Scribble /><strong>Quick summary</strong></Link>}
            {quick}
          </div>
          <Drawing subject={subject} id={drawing} className="gd-art" />
        </header>
        <h2>{heading}</h2>
        <ol className="gd-levels">
          {levels.map((l) => {
            const ended = l.steps > 0 && l.done === l.steps;
            const say = l.unavailable ? 'Not written yet' : ended ? l.again || 'Read again' : l.done ? 'Carry on' : 'Start';
            return (
              <li key={l.id} className={l.id === best ? 'is-best' : ''}>
                <button type="button" disabled={l.unavailable} onClick={(e) => go('in', () => onSelect(l.id), e.currentTarget.querySelector('strong'))}>
                  <Thread subject={subject} done={Array.from({ length: Math.max(3, l.steps) }, (_, i) => i < l.done)} />
                  <strong><Words text={l.name} /></strong>
                  <span className="gd-promise">{l.promise}</span>
                  <span className="gd-level-foot">
                    <span className="gd-start-go">{say}{!l.unavailable && <ArrowRight size={18} aria-hidden="true" />}</span>
                    {!l.unavailable && <span>{l.done && !ended ? `${l.done} of ${l.steps} done` : l.time}</span>}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
        {after}
      </div>
    </Frame>
  );
}
