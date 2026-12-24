import React, { useMemo, useState } from 'react';
import { CopyLine } from '../guided/bits';
import { T } from '../maths/MathBits';
import { bracket, byeOrder, cyclic, knockout, league, roundName, staircase, tabular } from './fixtures';
import { Stepper } from './PeBits';
import Bracket from './visuals/Bracket';
import { SixLines } from './visuals/Knockout';
import { Cyclic, Staircase, Tabular } from './visuals/League';

const KINDS = { knockout: ['Knock-out', 4, 16], cyclic: ['Cyclic', 4, 9], staircase: ['Staircase', 4, 8], tabular: ['Tabular', 5, 8] };
const HINT = {
  knockout: 'Win or go home. Quick, and it needs the fewest matches.',
  cyclic: 'A league, round by round, with one place pinned.',
  staircase: 'A league with no rounds, only who meets whom.',
  tabular: 'A league read off a grid.',
};

/** The matches of a fixture, as [heading, [line, …]]. */
function timetable(kind, n, name) {
  if (kind === 'knockout') {
    const b = bracket(n);
    const bye = byeOrder(n);
    const label = (id) => { const e = b.cols.flat().find((x) => x.id === id); return e.team ? name(e.team) : `winner of match ${e.no}`; };
    return b.cols.slice(1).map((c, i) => [
      roundName(i + 1, b.rounds),
      [...c.filter((e) => e.no).map((e) => `Match ${e.no}: ${e.from.map(label).join(' v ')}`), ...(i || !bye.length ? [] : [`Straight to round 2: ${bye.map(name).join(', ')}`])],
    ]);
  }
  if (kind === 'staircase') return staircase(n).map((c, i) => [`Step ${i + 1}`, c.map(([a, b]) => `${name(a)} v ${name(b)}`)]);
  if (kind === 'cyclic') return Array.from({ length: league(n).rounds }, (_, r) => [`Round ${r + 1}`, cyclic(n, r).map(([a, b]) => (b === 'Bye' ? `${name(a)} rests` : `${name(a)} v ${name(b)}`))]);
  const t = tabular(n);
  return Array.from({ length: t.rounds }, (_, r) => [`Round ${r + 1}`, t.cells.filter((c) => c.round === r + 1).map((c) => (t.names[c.j] === 'Bye' ? `${name(c.i + 1)} rests` : `${name(c.i + 1)} v ${name(c.j + 1)}`))]);
}

/** Any fixture for any number of teams: the lines to write, the drawing, and the matches under your own team names. */
export default function FixtureMaker() {
  const [kind, setKind] = useState('knockout');
  const [n, setN] = useState(11);
  const [typed, setTyped] = useState('');
  const [, low, high] = KINDS[kind];
  const names = typed.split(/[\n,]+/).map((x) => x.trim()).filter(Boolean);
  const name = (t) => names[t - 1] || `Team ${t}`;
  const list = useMemo(() => timetable(kind, n, name), [kind, n, typed]); // eslint-disable-line react-hooks/exhaustive-deps
  const l = league(n);
  const swap = (k) => { setKind(k); setN(Math.min(KINDS[k][2], Math.max(KINDS[k][1], n))); };
  const type = (v) => {
    setTyped(v);
    const has = v.split(/[\n,]+/).filter((x) => x.trim()).length;
    if (has >= low && has <= high) setN(has);
  };
  const lines = kind === 'knockout' ? null : [
    ['Total matches', `$\\frac{${n} \\times ${n - 1}}{2} = ${l.single}$`],
    kind !== 'staircase' && ['Total rounds', l.odd ? `${n} is odd, so ${l.rounds}` : `${n} is even, so $${n} - 1 = ${l.rounds}$`],
    kind === 'tabular' && ['Squares in the grid', `$${l.grid} \\times ${l.grid} = ${l.grid ** 2}$`],
    kind !== 'staircase' && ['Bye', l.odd ? 'Yes, one team rests in every round' : 'None'],
    kind === 'staircase' && ['Bye', 'Never needed'],
  ].filter(Boolean);
  const text = list.map(([head, m]) => `${head}\n${m.join('\n')}`).join('\n\n');
  return (
    <div className="gd-wr mt-pad pe-maker">
      <div className="mt-pad-side">
        <h1>Fixture maker</h1>
        <p>Draw one on paper first, then make it here and compare. Or run a real tournament with it.</p>
        <div className="mt-chips" role="group" aria-label="Kind of fixture">{Object.entries(KINDS).map(([k, [text2]]) => <button key={k} type="button" aria-pressed={k === kind} onClick={() => swap(k)}>{text2}</button>)}</div>
        <p className="mt-tip">{HINT[kind]}</p>
        <div className="pe-many"><Stepper value={n} set={setN} min={low} max={high} /></div>
        <label className="pe-names"><h3>Team names, if you like</h3>
          <textarea rows={4} value={typed} onChange={(e) => type(e.target.value)} placeholder={'Red House\nBlue House\nGreen House'} spellCheck={false} />
        </label>
        <p className="gd-small">One on each line. The number of teams follows the list from {low} to {high} teams.</p>
      </div>
      <div className="mt-pad-main">
        <div key={`${kind}${n}`} className="pe-made">
          {kind === 'knockout' && <Bracket n={n} pick={false} titles={names.length ? Array.from({ length: n }, (_, i) => name(i + 1)) : null} />}
          {kind === 'cyclic' && <Cyclic n={n} pick={false} />}
          {kind === 'staircase' && <Staircase n={n} pick={false} done />}
          {kind === 'tabular' && <Tabular n={n} pick={false} done />}
        </div>
        <section>
          <h2>Write this above it</h2>
          {kind === 'knockout' ? <SixLines key={n} n={n} pick={false} /> : <dl className="gd-rows">{lines.map(([k, v]) => <div key={k}><dt>{k}</dt><dd><T>{v}</T></dd></div>)}</dl>}
        </section>
        <section>
          <div className="pe-list-head"><h2>All the matches</h2><CopyLine text={text} /></div>
          <div className="pe-timetable">{list.map(([head, m]) => <div key={head}><h3>{head}</h3><ul>{m.map((x) => <li key={x}>{x}</li>)}</ul></div>)}</div>
          {kind === 'knockout' && knockout(n).byes > 0 && <p className="gd-small">Byes go to the bottom of the lower half, the top of the upper half, the top of the lower half, then the bottom of the upper half.</p>}
        </section>
      </div>
    </div>
  );
}
