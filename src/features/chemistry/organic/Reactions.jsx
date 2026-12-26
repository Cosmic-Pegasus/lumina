/** Reactions as things to try: a hidden reagent, a map of a whole chapter, a chain of unknowns. */
import React, { useState } from 'react';
import { Choices, Help, Why } from '../../guided/Answers';
import { T } from '../ChemBits';
import { tidyName } from '../chemNames';
import { chainOf, rankOf, resonanceOf, shortId } from '../chemOrganic';
import { Say } from '../Pieces';
import { MechanismPlayer, Resonance } from './Mechanism';
import { Mol, MolRow, Reaction, drawingsOf, nameOf, useChapter } from './Molecule';
import { Ladder } from './Pictures';
import { SCENES } from './Scenes';

export const Reactions = ({ list = [] }) => (list.length ? <div className="om-rxs">{list.map((r, i) => <Reaction key={i} {...r} />)}</div> : null);

/** The picture an idea needs when structures alone do not show it. */
export const Picture = ({ id }) => SCENES[useChapter().code]?.[id] || null;

/** Several structures in order, best first or last, with a word at each end. */
export function Ranking({ card, ids }) {
  const r = rankOf(card, useChapter());
  if (!r || ids.length < 2) return null;
  if (r.ladder) return <Ladder />;
  return (
    <ol className="om-rank">
      {ids.map((m, i) => (
        <li key={m}>
          <span className="om-end">{i === 0 ? r.first : i === ids.length - 1 ? r.last : ''}</span>
          <Mol id={m} tight />
        </li>
      ))}
    </ol>
  );
}

/** Resonance forms, or, for a FILM, the reaction itself, one push of electrons at a time. */
export function Drawn({ id }) {
  const m = drawingsOf(useChapter().chapterId).mechanisms[id];
  return /^FILM/.test(id) ? <MechanismPlayer id={id} steps={m.say.map((say) => ({ say }))} /> : <Resonance id={id} />;
}

export function Extra({ card }) {
  const data = useChapter();
  const { mechanisms } = drawingsOf(data.chapterId);
  return resonanceOf(card, data).filter((r) => mechanisms[r]).map((r) => <Help key={r} ask={mechanisms[r].title}><Drawn id={r} /></Help>);
}

/** One arrow. The reagent stays hidden until the student has named it. */
export function HiddenArrow({ from, to, times, reagents, conditions, ask = 'Name the reagent, then tap to check', children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="ct-arrow">
      <Reaction from={from} to={to} times={times} reagents={open ? reagents : '?'} conditions={open ? conditions : ''} />
      {open ? <div className="ct-uncovered" aria-live="polite">{children}</div> : <button type="button" className="gd-cover ct-cover" onClick={() => setOpen(true)}>{ask}</button>}
    </div>
  );
}

/** The chapter as a wheel: the compound in the middle, one road out for each reaction. */
export function ReactionMap({ spokes }) {
  const [at, setAt] = useState(0);
  const n = spokes.length;
  const place = (i) => {
    const a = (i / n) * Math.PI * 2 - Math.PI / 2;
    return [50 + Math.cos(a) * 38, 50 + Math.sin(a) * 42];
  };
  return (
    <div className="ct-map">
      <div className="ct-wheel" role="group" aria-label="Reactions">
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          {spokes.map((s, i) => { const [x, y] = place(i); return <line key={i} x1="50" y1="50" x2={x} y2={y} className={i === at ? 'is-on' : ''} />; })}
        </svg>
        {spokes.map((s, i) => { const [x, y] = place(i); return <button key={i} type="button" aria-pressed={i === at} style={{ left: `${x}%`, top: `${y}%` }} onClick={() => setAt(i)}><T>{s.tag}</T></button>; })}
        <span className="ct-hub" aria-hidden="true"><T>{spokes[at].hub}</T></span>
      </div>
      <div key={at} className="ct-road" aria-live="polite">
        <h3><T>{spokes[at].tag}</T></h3>
        <Reaction {...spokes[at]} />
      </div>
    </div>
  );
}

/** The same map as a quiz: which reagent goes over the arrow? */
export function MapQuiz({ spokes }) {
  const [at, setAt] = useState(0);
  const [picks, setPicks] = useState({});
  const n = spokes.length;
  const s = spokes[at];
  // three other reagents of the same map, always the same ones for the same arrow
  const say = (x) => x.reagents;
  const others = [];
  for (let i = 1; i < n && others.length < 3; i += 1) {
    const x = spokes[(at + i * 2 + 1) % n];
    if (say(x) !== say(s) && !others.some((o) => say(o) === say(x))) others.push(x);
  }
  const options = others.map(say);
  options.splice(at % (options.length + 1), 0, say(s));
  const right = String.fromCharCode(65 + (at % (others.length + 1)));
  const picked = picks[at];
  const good = Object.entries(picks).filter(([k, v]) => v === 'right' && k !== 'x').length;
  return (
    <div className="ct-quiz">
      <p className="gd-small" role="status">Arrow {at + 1} of {n}{good ? `, ${good} right so far` : ''}</p>
      <Reaction from={s.from} to={s.to} times={s.times} reagents={picked ? s.reagents : '?'} conditions={picked ? s.conditions : ''} />
      <Choices key={at} label="What goes over the arrow?" options={options} right={right} picked={picked && (picked === 'right' ? right : picked)} onPick={(k, ok) => setPicks({ ...picks, [at]: ok ? 'right' : k })} show={(o) => <T>{o}</T>} />
      <Why picked={picked && (picked === 'right' ? right : picked)} right={right}><p><T>{s.tag}</T></p></Why>
      {picked && <button type="button" className="gd-text-btn" onClick={() => { if (at === n - 1) setPicks({}); setAt((at + 1) % n); }}>{at === n - 1 ? 'Go round again' : 'Next arrow'}</button>}
    </div>
  );
}

/** Clue, deduction, and the reactions that prove it. */
export function Chain({ card }) {
  const data = useChapter();
  const byLabel = Object.fromEntries(card.chain_steps.map((s) => [s.label, s]));
  return (
    <ol className="om-chain">
      {card.chain_steps.map((s) => {
        const [title, from, times] = chainOf(card, s, data);
        const mol = shortId(s.mol_id);
        return (
          <li key={s.label}>
            <h3><T>{title}</T></h3>
            {byLabel[from]
              ? <Reaction from={[shortId(byLabel[from].mol_id)]} times={times} to={[mol]} reagents={s.reagents} conditions={s.conditions} />
              : <MolRow ids={[mol]} caption="both" />}
            <Say soft>{s.why}</Say>
            <span className="om-sr">{tidyName(nameOf(data, mol))}</span>
          </li>
        );
      })}
    </ol>
  );
}
