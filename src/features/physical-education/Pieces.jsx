/** The pieces PE pages are made of: a scene as a card, the answer sheet, lines to copy, and things to say before you look. */
import React, { useState } from 'react';
import { X } from 'lucide-react';
import { marksText } from '../chemistry/chemText';
import { Tick } from '../guided/bits';
import { Points, Say, choice, only, watch } from '../guided/pieces';
import { Prose, T } from '../maths/MathBits';
import { Table } from './PeBits';
import { fmt, rows } from './peText';
import Visual, { Scene } from './visuals';
import { WALL_SAYS } from './visuals/Community';
import { EVENT_SAYS, levelSays } from './visuals/Event';
import { cupSays } from './visuals/League';
import { Breather, KINDS } from './visuals/yoga/Breathing';
import { Still } from './visuals/yoga/Figure';
import { Ills, PosePlayer, SKETCH, SketchPlayer } from './visuals/yoga/Pose';
import { POSES } from './visuals/yoga/poses';

/* ── Pictures as cards ── */

/** What is worth writing down about a pose once you have moved through it. */
const PoseFacts = ({ id, avoid }) => (
  <dl className="gd-rows is-stacked">
    <div><dt>Write it for</dt><dd><Ills codes={POSES[id].ills} /></dd></div>
    {avoid?.[id] && <div><dt>Not safe with</dt><dd>{avoid[id].join(', ')}</dd></div>}
  </dl>
);

export const poseCard = (id, { avoid, after = [], ...more } = {}) => watch({
  key: id, name: POSES[id].name, label: POSES[id].en, picture: <PosePlayer id={id} bare />, words: POSES[id].frames.map((f) => f.say),
  after: [{ key: 'for', label: 'When to write it', node: <PoseFacts id={id} avoid={avoid} /> }, ...after], ...more,
});

const breathCard = (id) => watch({
  key: id, name: KINDS[id].tab, label: 'One round', picture: <Breather id={id} bare />, words: KINDS[id].steps.map((s) => s[3]),
  after: [{ key: 'for', label: 'When to write it', node: <><Say>{KINDS[id].key}</Say><Ills codes={KINDS[id].ills} /><p className="gd-small">{KINDS[id].count}</p></> }],
});

const sketchCard = (id) => watch({
  key: `draw-${id}`, name: `Draw ${POSES[id].name}`, label: 'Copy it on paper as it draws', noInside: true, picture: <SketchPlayer id={id} />, words: SKETCH[id],
});

/** Scenes that move on with the main button, and the words for each move. */
const TOLD = { event: () => EVENT_SAYS, walls: () => WALL_SAYS, levels: levelSays, combination: cupSays };
/** Scenes that need the whole width of the page. */
const BROAD = ['bracket', 'slots', 'committees', 'benefits', 'runs', 'names', 'avoid', 'picks', 'illnesses', 'cyclic', 'staircase', 'tabular'];
/** What to do with a picture you can play with. */
const PLAY = {
  committees: 'Tap a committee. See what it does before, during and after the event.',
  elimination: 'Change the number of teams, then play the matches. Count how many teams go home.',
  roundrobin: 'Add a team and watch the lines grow. Every line is one match.',
  seats: 'Change the number of teams. Watch which seats stay empty.',
  halves: 'Try an odd number, then an even one. See where the spare team and the spare bye go.',
  sixlines: 'Change the number of teams. The lines stay the same, only the numbers change. Write them before you draw: they can earn 2 of the 5 marks.',
  illnesses: 'Tap an illness and look through the lens. One thing goes wrong in each.',
  names: 'Learn the first word of each name and the pose draws itself.',
  picks: 'Learn these six and you can answer for any of the five illnesses.',
  slots: 'Tap the team that gets each bye. The order is lower, upper, lower, upper.',
  seeding: 'Switch seeding on and off. Watch who meets whom in round 1.',
  bracket: 'Tap a team to send it through, or let it play for you.',
  cyclic: 'Turn the wheel. One place stays pinned, and everyone else moves clockwise.',
  staircase: 'Build it one step at a time. Each step has one match fewer.',
  tabular: 'Move on one part at a time, then read a round off the grid.',
  ties: 'Change the results and compare the two methods.',
  slow: 'Switch between the two and watch three things change.',
  benefits: 'Say the word before you tap the letter.',
  runs: 'Tap a lane. The clue word waits at the finish line.',
};

/** Any scene by its name → the cards that show it. `after`: parts that belong to the picture. */
export function sceneCards(name, { n, visual, data, title, after = [], fixed }) {
  if (name === 'pose') return [poseCard(n, { after })];
  if (name === 'poses') return n.map((id) => poseCard(id, { avoid: data?.avoid }));
  if (name === 'breathing') return Object.keys(KINDS).map(breathCard);
  if (name === 'sketch') return (n ? [n] : Object.keys(SKETCH)).map(sketchCard);
  if (TOLD[name] && visual !== null) {
    const words = visual || !['levels', 'combination'].includes(name) ? TOLD[name](visual) : null;
    return words ? [watch({ key: name, name: title, picture: <Scene name={name} visual={visual} />, words, after })] : [];
  }
  const play = !fixed && PLAY[name];
  const parts = only(play && { key: 'play', label: 'Try it', node: <Say>{play}</Say> }, after);
  if (!parts.length) parts.push({ key: 'see', label: '', node: null });
  return [{ key: name, name: title, across: BROAD.includes(name), figFirst: true, noInside: BROAD.includes(name), fig: () => <Scene name={name} n={n} visual={visual} pick={!fixed} />, parts }];
}

export const PosePic = ({ id }) => <div className="pe-pose"><Still pose={POSES[id]} label="A yoga pose" /></div>;

/** A question about one thing, one card. A short question is the heading; a long one is read beside its choices. */
export function askCard({ id, ask, options, answer, why, whyLabel, picture, lead = 'Read this one twice' }, { after, fig = picture, title } = {}) {
  const short = !title && plainLength(ask) <= 74 && !/\$/.test(ask);
  return {
    key: id,
    name: title || (short ? ask : lead),
    say: 'Next question',
    noInside: true,
    figFirst: true,
    fig: fig && (() => fig),
    parts: [choice({
      label: '', ask: 'Choose one', options, answer,
      before: short ? null : <p className="gd-ask"><T>{ask}</T></p>,
      after: <>{why && <Say>{whyLabel && !why.startsWith(whyLabel) ? `\uE000${whyLabel}.\uE001 ${why}` : why}</Say>}{after}</>,
    })],
  };
}
const plainLength = (s) => s.replace(/[\uE000\uE001]/g, '').length;

/* ── What to write ── */

/** One idea in the words the board wants, with its example and the words that earn the mark. */
export function Idea({ card, clues, forExample = 'For example' }) {
  return (
    <>
      <div className="gd-read is-large"><Say>{card.plain_line}</Say></div>
      <p className="gd-small"><b>{forExample}</b> <T>{card.sport_example}</T></p>
      {clues && <p className="pe-keys"><span>Words that earn the mark</span>{clues.split(/,\s*/).map((t) => <mark key={t}><T>{t}</T></mark>)}</p>}
    </>
  );
}

export const FormulaBox = ({ f }) => (
  <>
    <div className="gd-rule pe-formula">{rows(f.expression).map((r) => <p key={r}><T>{r}</T></p>)}</div>
    {rows(f.quick_example).map((r) => <p key={r} className="gd-small"><T>{r}</T></p>)}
  </>
);

export const Hook = ({ hack }) => <Points items={rows(hack.rule).flatMap((r) => r.split(/(?<=[.!])\s+(?=[A-Z])/))} />;

/** Lines to learn by heart, written one at a time. */
export const copyLines = (template) => template.template_lines.map((l) => rows(l.replace(/^\d+\.\s*/, '')).map((r) => r.replace(/___/g, '……')));
export const Copied = ({ lines, upto, still }) => (
  <ol className="gd-work pe-copied">
    {lines.slice(0, upto).map((l, i) => <li key={i}><div className={still ? '' : 'gd-inked'}>{l.map((r) => <p key={r}><T>{r}</T></p>)}</div></li>)}
  </ol>
);

const real = (s) => (s && !/^none\.?$/i.test(s) ? s : null);

/** The answer sheet, a heading or a line at a time. The newest says why it earns its marks; tap an older one to ask again. */
export function PaperSheet({ lines, upto, still, words }) {
  const [open, setOpen] = useState(null);
  const now = open?.at === upto ? open.i : still ? -1 : upto - 1;
  return (
    <ol className="gd-work mt-sheet pe-paper">
      {lines.slice(0, upto).map((l, i) => {
        const ink = Array.isArray(l.ink) ? l.ink : rows(l.ink);
        const looks = (l.words || []).map((id) => words[id]?.examiner_trigger).filter(Boolean).slice(0, 2).join('; ').toLowerCase();
        const reason = real(l.why) || real(l.bleed) || looks;
        return (
          <li key={i} className={i === now ? 'is-now' : ''}>
            <button type="button" aria-expanded={reason ? i === now : undefined} onClick={() => setOpen({ at: upto, i: i === now ? -1 : i })}>
              <span className={still ? '' : 'gd-inked'}>
                {l.head && <strong><T>{l.head.replace(/^\d+\.\s*/, '')}</T></strong>}
                {ink.map((r, k) => <span key={k} className={l.head ? 'is-point' : ''}><T>{r}</T></span>)}
              </span>
              <small>{l.marks ? `+${marksText(l.marks).replace(/ marks?$/, '')}` : ''}</small>
            </button>
            {i === now && reason && (
              <div className="mt-why">
                {real(l.why) && <Prose text={l.why} />}
                {looks && <Prose text={`The examiner looks for: ${looks}.`} />}
                {real(l.bleed) && <p className="mt-care"><b>Careful.</b> <T>{l.bleed}</T></p>}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

/** Headings and their marks, drawn as long as they are worth. */
export const Budget = ({ lines }) => (
  <div className="gd-budget">{lines.map((l, i) => <i key={i} style={{ flexGrow: l.marks || 1 }}><b>{marksText(l.marks).replace(/ marks?$/, '')}</b></i>)}</div>
);

/* ── Say it, then look ── */

function Cover({ q, a, still }) {
  const [open, setOpen] = useState(false);
  return (
    <li>
      <h3><T>{q}</T></h3>
      {open || still ? <div className={open ? 'gd-inked' : ''} aria-live="polite">{a}</div> : <button type="button" className="gd-cover" onClick={() => setOpen(true)}>Say it, then tap</button>}
    </li>
  );
}
export const Covers = ({ items, still }) => <ul className="pe-covers">{items.map((x, i) => <Cover key={i} {...x} still={still} />)}</ul>;

/** "30 days (at least)" → the number large, its note small. */
export function Exact({ value }) {
  const note = /\(([^)$]*)\)\s*$/.exec(value)?.[1];
  return <>{rows(value.replace(/\s*\([^)$]*\)\s*$/, '')).map((r) => <p key={r} className="pe-exact"><T>{r}</T></p>)}{note && <p className="gd-small"><T>{fmt(note)}</T></p>}</>;
}

/** Slips and their cure. A cure is ticked once it feels automatic. */
export function Slips({ items, still }) {
  const [on, setOn] = useState(still ? items.map((s) => s.id) : []);
  return (
    <div className="pe-slips">
      {items.map((s) => (
        <div key={s.id}>
          <p><X size={18} aria-label="The slip" /><span><T>{s.student_mistake}</T> <em>Costs {String(s.marks_lost).toLowerCase()}</em></span></p>
          <Tick on={on.includes(s.id)} onClick={() => setOn(on.includes(s.id) ? on.filter((x) => x !== s.id) : [...on, s.id])}><T>{s.fix}</T></Tick>
        </div>
      ))}
    </div>
  );
}

/** "Head: body" lines, the night before. */
export const Strip = ({ items }) => (
  <dl className="gd-rows is-stacked pe-strip-lines">
    {items.map((line) => {
      const m = /^([^:=$]{3,40}):\s*(.*)$/s.exec(line);
      return <div key={line}>{m && <dt>{m[1]}</dt>}<dd>{rows(m ? m[2] : line).map((r) => <p key={r}><T>{r.replace(/\.$/, '')}</T></p>)}</dd></div>;
    })}
  </dl>
);

export const Grid = ({ columns, rows: list }) => <Table columns={columns} rows={list} fix={fmt} />;
export { Visual };
