import React, { useId, useState } from 'react';

/** One part of the page: its name on the left on a wide screen, above on a phone. Left out when there is nothing in it. */
export function Part({ title, note, items, children }) {
  const id = useId();
  if (!items.length) return null;
  return (
    <section className="sm-part" aria-labelledby={id}>
      <header><h2 id={id}>{title}</h2>{note && <p>{note}</p>}</header>
      <div>{children}</div>
    </section>
  );
}

/** The line comes down, goes once round the number and on to the next one. */
const LOOP = 'M17 0C27 3 31 10 31 18C31 27 25 33 17 33C9 33 3 27 3 18C3 10 9 4 17 4C25 4 31 10 31 18C31 28 24 34 17 40';

function Beats({ beats }) {
  return (
    <ol className="sm-beats">
      {beats.map((b, i) => (
        <li key={b.scene_id || i} style={{ '--n': i }}>
          <span className="sm-loop" aria-hidden="true"><svg viewBox="0 0 34 40"><path pathLength="1" d={LOOP} /></svg><b>{i + 1}</b><i /></span>
          <p>{b.beat}</p>
        </li>
      ))}
    </ol>
  );
}

function Cast({ characters }) {
  const [open, setOpen] = useState(0);
  const id = useId();
  const who = characters[open];
  return (
    <div className="sm-cast">
      <div className="sm-row" role="group" aria-label="Characters">
        {characters.map((c, i) => (
          <button
            key={c.figure_id || i} type="button" className="sm-chip" aria-expanded={i === open} aria-controls={id}
            onClick={(e) => {
              setOpen(i === open ? -1 : i);
              e.currentTarget.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' });
            }}
          >
            {c.name}
          </button>
        ))}
      </div>
      <p id={id} aria-live="polite">{who && <span key={open}>{who.in_one_line}</span>}</p>
    </div>
  );
}

function Word({ word }) {
  const [open, setOpen] = useState(false);
  return (
    <button type="button" className="sm-word" aria-expanded={open} onClick={() => setOpen(!open)}>
      <span><b>{word.word}</b> {word.plain_meaning}</span>
      {word.example_line && <span className="sm-example">{word.example_line}</span>}
    </button>
  );
}

/** Five minutes outside the exam hall: everything in short lines, in the order it helps most. */
export default function HallSprint({ sprint, isPoem }) {
  const { reminders, beats, facts, characters, devices, traps, words } = sprint;
  return (
    <>
      {reminders.length > 0 && (
        <section className="sm-rules" aria-labelledby="sm-rules">
          <h2 id="sm-rules">{reminders.length === 3 ? 'Top 3 golden rules' : 'Golden rules'}</h2>
          <ol>{reminders.map((r, i) => <li key={i}>{r}</li>)}</ol>
        </section>
      )}
      <Part title={isPoem ? 'The poem in points' : 'The chapter in points'} items={beats}><Beats beats={beats} /></Part>
      <Part title={characters.length ? 'Facts and characters' : 'Facts to remember'} items={[...facts, ...characters]}>
        {facts.length > 0 && <ul className="sm-facts">{facts.map((f, i) => <li key={i}>{f}</li>)}</ul>}
        {characters.length > 0 && <Cast characters={characters} />}
      </Part>
      <Part title="Quotes and devices" note="For the extract question" items={devices}>
        <ul className="sm-quotes">
          {devices.map((d, i) => (
            <li key={d.craft_id || i}>
              <p><b className="sm-tag">{d.name}</b>{d.line_range && <small>{d.line_range}</small>}</p>
              <blockquote>{d.key_quote}</blockquote>
            </li>
          ))}
        </ul>
      </Part>
      <Part title="Do not lose marks" note="Common traps" items={traps}>
        <ul className="sm-traps">
          {traps.map((t, i) => (
            <li key={t.trap_id || i}>
              <h3 className="is-no">Don’t write</h3><p>{t.dont_write}</p>
              <h3 className="is-yes">Write instead</h3><p>{t.write_instead}</p>
            </li>
          ))}
        </ul>
      </Part>
      <Part title="Power words" note="Tap one to see it in a line" items={words}>
        <div className="sm-words">{words.map((w, i) => <Word key={i} word={w} />)}</div>
      </Part>
    </>
  );
}
