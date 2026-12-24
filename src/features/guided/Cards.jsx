/**
 * A step made of cards that lie side by side. A card has a picture and a few parts, one after another. On a computer the
 * picture stays in place while the words are written next to it; the next card is to the right, and the picture itself
 * can be flown into.
 *
 * pages: { noun, cards }
 *   card: { key, name, across, noInside, fig({ upto, shown }), figLate, figFirst, figWith, parts }
 *         across: the picture takes the whole width, and the parts stand under it in two columns.
 *         figLate: the picture would give the answer away, so it waits for the first choice.
 *         figFirst: on a phone it stands above the words. figWith: on a phone it stands in the part with this key.
 *         figTop: on a phone it stands above the first heading, clear of the drawn line.
 *         say: the button's words for going to this card, in place of its name.
 *         begin: how many lines are there before the first tap, when the first part is one of lines.
 *   part: { key, label, node, full, lines, right }
 *         full: across both columns. lines: these are written one tap at a time.
 *         right: a choice has to be made, and this letter is right. node may be a function of { upto, still, got, pick }.
 */
import React, { useEffect, useRef, useState } from 'react';
import { Maximize2 } from 'lucide-react';
import { glide } from '../../components/journey/glide';
import { formatMinutes, stripLevelPrefix } from '../lesson/path';
import { Bar } from './Lesson';
import { Parts, Pips, Step, openPart, swipes } from './Step';
import './cards.css';

/** True when the page has two columns, so the picture can stand beside the words. */
export function useWide() {
  const [wide, setWide] = useState(() => window.matchMedia('(min-width: 820px)').matches);
  useEffect(() => {
    const q = window.matchMedia('(min-width: 820px)');
    const on = () => setWide(q.matches);
    q.addEventListener('change', on);
    return () => q.removeEventListener('change', on);
  }, []);
  return wide;
}

/** The camera flies into the picture until nothing else is on show, and back to the same place on the page. */
export function useInside() {
  const [inside, setInside] = useState(false);
  const left = useRef(0);
  const leave = () => glide({ way: 'out', hold: '.gd-fig', swap: () => setInside(false), settle: () => window.scrollTo({ top: left.current, behavior: 'instant' }) });
  const enter = () => {
    left.current = window.scrollY;
    glide({ way: 'in', hold: '.gd-fig', swap: () => setInside(true), settle: () => window.scrollTo({ top: 0, behavior: 'instant' }) });
  };
  useEffect(() => {
    if (!inside) return undefined;
    const key = (e) => e.key === 'Escape' && leave();
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [inside]);
  return { inside, enter, leave };
}

export const StepInside = ({ onClick }) => <button type="button" className="gd-near" onClick={onClick}><Maximize2 size={15} aria-hidden="true" />Step inside the picture</button>;

const toTop = () => window.scrollTo({ top: 0, behavior: 'instant' });
/** Keeps the line just written in view, clear of the button. */
const seeLine = () => {
  const r = [...document.querySelectorAll('.gd-stage .gd-work > li')].pop()?.getBoundingClientRect();
  const y = r ? r.bottom - (window.innerHeight - 140) : 0;
  if (y > 0) window.scrollBy({ top: y, behavior: 'instant' });
};
const heading = () => document.querySelector('.gd-step h1');

/** nameOf(step): what the student meets first in a step. sayLine(line): the words for writing that line. */
export default function CardStep({ step, path, pages, nameOf, sayLine = (l) => l.do, completedIds, startCard = 0, end, onNext, onJump }) {
  const { noun = 'Part', cards } = pages;
  const wide = useWide();
  const still = completedIds.includes(step.id);
  const [at, setAt] = useState(Math.min(startCard, cards.length - 1));
  const [open, setOpen] = useState({}); // parts open, by card
  const [upto, setUpto] = useState({}); // lines written, by card
  const [got, setGot] = useState({}); // choices made, by card
  const { inside, enter, leave } = useInside();

  const card = cards[at];
  const { parts } = card;
  const shown = Math.min(parts.length, open[at] || (still ? parts.length : 1));
  const part = parts[shown - 1];
  const chosenOf = (c, p) => got[`${c}`] || (still ? p.right : undefined);
  const lines = parts.find((p) => p.lines)?.lines || [];
  const written = still ? lines.length : upto[at] || card.begin || 0;
  const waiting = part.right && !chosenOf(at, part);
  const figure = card.fig && !(card.figLate && parts[0].right && !chosenOf(at, parts[0])) ? card.fig({ upto: written, shown }) : null;

  const steps = path.steps;
  const last = step.index === steps.length - 1;
  const stage = path.stages.find((s) => s.id === step.stageId);
  const place = stage.steps.indexOf(step) + 1;
  const unfinished = steps.find((s) => s.id !== step.id && !completedIds.includes(s.id));
  const title = card.name || step.friendlyTitle;

  const toCard = (n, from) => n !== at && n >= 0 && n < cards.length && glide({ way: n > at ? 1 : -1, from, swap: () => setAt(n), settle: toTop });
  // a name the student has just read is not repeated on the button
  const another = `Next ${noun.toLowerCase()}`;
  const sayNext = (name) => (name && name.length < 46 && name !== title ? { long: name, fly: true } : { long: another });

  let primary;
  if (inside) primary = { long: 'Back to the page', tone: 'next', onClick: leave };
  else if (part.lines && written < lines.length) {
    const next = sayLine(lines[written]);
    primary = { long: next || 'Write the next line', tone: 'continue', fly: Boolean(next), onClick: (el) => glide({ way: 'down', from: el, swap: () => setUpto((u) => ({ ...u, [at]: written + 1 })), settle: seeLine }) };
  } else if (shown < parts.length && !waiting) {
    primary = { long: parts[shown].label, tone: 'continue', fly: true, onClick: (el) => openPart(shown, () => {
      setOpen((o) => ({ ...o, [at]: shown + 1 }));
      if (parts[shown].lines) setUpto((u) => ({ ...u, [at]: 1 })); // never an empty heading
    }, el) };
  } else if (at < cards.length - 1) {
    primary = waiting
      ? { long: 'Skip this one', tone: 'quiet', onClick: () => toCard(at + 1) }
      : { ...(cards[at + 1].say ? { long: cards[at + 1].say } : sayNext(cards[at + 1].name)), tone: 'card', onClick: (el) => toCard(at + 1, el) };
  } else if (waiting && !last) primary = { long: 'Skip this one', tone: 'quiet', onClick: (el) => onJump(step.index + 1, el) };
  else if (!last) {
    const name = nameOf(steps[step.index + 1]);
    primary = { ...(name === title ? { long: another } : { long: name, fly: true }), tone: 'next', onClick: onNext };
  } else if (unfinished) primary = { long: nameOf(unfinished), tone: 'next', fly: true, onClick: (el) => onJump(unfinished.index, el, true) };
  else primary = end;

  const beside = Boolean(wide && !card.across && card.fig && (figure || card.figLate));
  const picture = figure && (
    <div className="gd-fig" data-keep={`fig-${step.id}`}>
      {figure}
    </div>
  );
  // on a phone the picture stands in the middle of the words it belongs to
  const home = card.figWith ? parts.findIndex((p) => p.key === card.figWith) : 0;
  const shownParts = parts.map((p, i) => {
    const state = { upto: written, still, got: chosenOf(at, p), pick: (letter) => setGot((g) => ({ ...g, [at]: letter })) };
    const node = typeof p.node === 'function' ? p.node(state) : p.node;
    if (wide || card.figTop || i !== home) return { ...p, node };
    return { ...p, node: card.figFirst || card.figWith ? <>{picture}{node}</> : <>{node}{picture}</> };
  });

  return (
    <>
      <Step
        id={step.id}
        className={`${beside ? 'has-fig' : ''} ${wide && card.across ? 'is-across' : ''} ${inside ? 'is-inside' : ''}`}
        where={`${stripLevelPrefix(stage.label)}${stage.steps.length > 1 ? `, ${place} of ${stage.steps.length}` : ''}`}
        title={title}
        note={(figure && !card.across) || card.name ? null : step.subtitle}
        aside={(
          <>
            {(cards.length > 1 || (wide && figure)) && (
              <div className="gd-row">
                <Pips total={cards.length} at={at} noun={noun} onPick={(n) => toCard(n)} />
                {wide && figure && !card.noInside && <StepInside onClick={enter} />}
              </div>
            )}
            {cards.length < 2 && !card.fig && <p className="gd-time">{formatMinutes(step.minutes)}</p>}
            {wide && picture}
          </>
        )}
      >
        <div key={at} {...(cards.length > 1 ? swipes((d) => toCard(at + d)) : {})}>
          {!wide && card.figTop && picture}
          <Parts parts={shownParts} shown={shown} />
        </div>
      </Step>
      <Bar
        canBack={inside || at > 0 || step.index > 0}
        backLabel={inside ? 'Close' : 'Back'}
        onBack={() => (inside ? leave() : at > 0 ? toCard(at - 1, heading()) : onJump(step.index - 1, heading()))}
        mid={`Step ${step.index + 1} of ${steps.length}`}
        read={(at + (shown - 0.4) / parts.length) / cards.length}
        primary={primary}
      />
    </>
  );
}
