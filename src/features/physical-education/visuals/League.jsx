import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Pin, RotateCcw } from 'lucide-react';
import { StageBar, lerp, part, useStages } from '../../maths/visuals/Stages';
import { cyclic, league, staircase, tabular } from '../fixtures';
import { Disc, Readout, Stepper, Switch, T } from '../PeBits';
import { useWidth } from './tools';

/* ── Everyone meets everyone ──────────────────────────────────────────── */

export function RoundRobin() {
  const [n, setN] = useState(5);
  const [mode, setMode] = useState('single');
  const [on, setOn] = useState(null);
  const l = league(n);
  const at = (i) => { const a = (2 * Math.PI * i) / n - Math.PI / 2; return [170 + 122 * Math.cos(a), 150 + 122 * Math.sin(a)]; };
  const pairs = useMemo(() => staircase(n).flat(), [n]);
  const twice = mode === 'double';
  return (
    <figure className="mx-fig pe-fig">
      <div className="pe-tools">
        <Stepper value={n} set={(v) => { setN(v); setOn(null); }} min={3} max={9} />
        <Switch label="Kind of league" value={mode} set={setMode} options={[['single', 'Single'], ['double', 'Double']]} />
      </div>
      <div className="pe-side">
        <svg className="pe-web" viewBox="0 0 340 300" role="img" aria-label={`${n} teams, each joined to every other`}>
          <g key={`${n}${mode}`}>
            {pairs.map(([a, b], i) => {
              const [x1, y1] = at(a - 1);
              const [x2, y2] = at(b - 1);
              const cls = `pe-edge ${on ? (on === a || on === b ? 'is-on' : 'is-off') : ''}`;
              const [mx, my, dx, dy] = [(x1 + x2) / 2, (y1 + y2) / 2, y2 - y1, x1 - x2];
              const style = { animationDelay: `${i * (900 / pairs.length)}ms` };
              if (!twice) return <path key={i} pathLength="1" className={cls} style={style} d={`M${x1} ${y1}L${x2} ${y2}`} />;
              return [0.07, -0.07].map((k) => <path key={`${i}${k}`} pathLength="1" className={`${cls} ${k < 0 ? 'is-b' : ''}`} style={style} d={`M${x1} ${y1}Q${mx + dx * k} ${my + dy * k} ${x2} ${y2}`} />);
            })}
          </g>
          {Array.from({ length: n }, (_, i) => {
            const [x, y] = at(i);
            return (
              <g key={i} className={`pe-webnode ${on === i + 1 ? 'is-on' : ''}`} transform={`translate(${x} ${y})`} role="button" tabIndex={0} aria-label={`Team ${i + 1}`} onClick={() => setOn(on === i + 1 ? null : i + 1)} onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setOn(on === i + 1 ? null : i + 1))}>
                <circle r="26" className="pe-hit" /><circle r="18" /><text textAnchor="middle" dy="7">{i + 1}</text>
              </g>
            );
          })}
        </svg>
        <div>
          <Readout items={[
            ['Each team plays', `${n - 1} others${twice ? ', twice' : ''}`],
            ['Total matches', twice ? `$${n} \\times ${n - 1} = ${l.double}$` : `$\\frac{${n} \\times ${n - 1}}{2} = ${l.single}$`, true],
            ['A knock-out would need', `$${n} - 1 = ${n - 1}$`],
          ]} />
          <p className="mx-soft">{on ? `Team ${on} has ${twice ? (n - 1) * 2 : n - 1} matches, all lit.` : twice ? 'Every pair meets twice, so nothing is halved.' : 'We halve it because 1 v 2 and 2 v 1 are the same match. Tap a team to see its matches.'}</p>
        </div>
      </div>
    </figure>
  );
}

/* ── League, then knock-out ───────────────────────────────────────────── */

function cup(visual) {
  const spec = visual.spec;
  const num = (t) => Number(/\d+/.exec(t)[0]);
  const semis = spec.stage_2.semifinals.map((m) => m.map(num));
  const through = semis.flatMap((m) => m.slice(0, 2));
  const champ = num(spec.stage_2.final[2]);
  const captions = [
    `Stage 1. All ${spec.teams} teams play a league. That is ${spec.stage_1.matches} matches, and one bad day ruins nobody.`,
    `The top ${through.length} on points go through. The rest go home.`,
    `Stage 2. ${through.length} teams, a quick knock-out, ${spec.stage_2.matches} matches. Team ${champ} is the champion.`,
  ];
  return { spec, semis, through, champ, captions };
}
export const cupSays = (visual) => cup(visual).captions;

export function Combination({ visual }) {
  const { spec, semis, through, champ, captions } = cup(visual);
  const { ref, s, stage, go } = useStages(3, 1500);
  const ring = (i) => { const a = (2 * Math.PI * i) / spec.teams - Math.PI / 2; return [142, 142].map((c, k) => c + 104 * [Math.cos(a), Math.sin(a)][k]); };
  const slot = through.map((_, i) => [372, 50 + i * 61]);
  const move = part(s, 1.1, 1.9);
  const semi = part(s, 2.05, 2.4);
  const fin = part(s, 2.55, 2.9);
  const seat = (t) => {
    const from = ring(t - 1);
    const q = through.indexOf(t);
    if (q < 0) return from;
    let p = [lerp(from[0], slot[q][0], move), lerp(from[1], slot[q][1], move)];
    const m = Math.floor(q / 2);
    if (semis[m][2] === t) p = [lerp(p[0], 500, semi), lerp(p[1], 80.5 + m * 122, semi)];
    if (champ === t) p = [lerp(p[0], 628, fin), lerp(p[1], 141.5, fin)];
    return p;
  };
  return (
    <figure ref={ref} className="mx-fig pe-fig">
      <svg className="pe-scene" viewBox="0 0 680 284" role="img" aria-label="Eight teams play a league, four go into a knock-out">
        {staircase(spec.teams).flat().map(([a, b], i) => {
          const [p, q] = [ring(a - 1), ring(b - 1)];
          const d = part(s, (i / 28) * 0.7, (i / 28) * 0.7 + 0.25);
          return <line key={i} className="pe-thread" x1={p[0]} y1={p[1]} x2={lerp(p[0], q[0], d)} y2={lerp(p[1], q[1], d)} opacity={1 - 0.75 * move} />;
        })}
        <g opacity={part(s, 1.6, 2)}>
          {[0, 1].map((m) => <path key={m} className="pe-wire" d={`M372 ${50 + m * 122}H436V${111 + m * 122}H372M436 ${80.5 + m * 122}H500`} />)}
          <path className="pe-wire" d="M500 80.5H566V202.5H500M566 141.5H628" />
        </g>
        {Array.from({ length: spec.teams }, (_, i) => i + 1).map((t) => {
          const [x, y] = seat(t);
          const go2 = through.includes(t);
          return <g key={t} className={`pe-ball tone-${go2 && s > 1.05 ? 'c' : 'a'}`} transform={`translate(${x} ${y})`} opacity={go2 ? 1 : 1 - 0.75 * move}><circle r="26" /><text textAnchor="middle" dy="10">{t}</text></g>;
        })}
      </svg>
      <StageBar captions={captions} stage={stage} go={go} />
      {spec.real_world_tag && <p className="mx-soft">Seen on television: the FIFA World Cup. In the textbook version, 8 groups play a league and the top 2 of each enter a 16-team knock-out.</p>}
    </figure>
  );
}

/* ── Cyclic ───────────────────────────────────────────────────────────── */

export function Cyclic({ n: start = 6, pick = true }) {
  const [n, setN] = useState(start);
  const [r, setR] = useState(0);
  const l = league(n);
  const rounds = Array.from({ length: l.rounds }, (_, i) => cyclic(n, i));
  const where = {};
  rounds[r].forEach(([a, b], i) => { where[a] = [0, i]; where[b] = [1, i]; });
  const rowsN = rounds[0].length;
  const over = r === l.rounds - 1;
  const pin = l.odd ? 'Bye' : 1;
  return (
    <figure className="mx-fig pe-fig">
      {pick && <div className="pe-tools"><Stepper value={n} set={(v) => { setN(v); setR(0); }} min={4} max={9} /></div>}
      <div className="pe-side">
        <div className="pe-wheel" style={{ '--rows': rowsN }}>
          <svg viewBox={`0 0 200 ${rowsN * 56}`} preserveAspectRatio="none" aria-hidden="true"><rect x="40" y="28" width="120" height={(rowsN - 1) * 56} rx="26" /></svg>
          {rounds[r].map((_, i) => <em key={i} style={{ top: i * 56 + 28 }}>v</em>)}
          {Object.entries(where).map(([t, [c, i]]) => {
            const pinned = t === String(pin);
            return <span key={t} className={`pe-spot ${pinned ? 'is-pin' : ''}`} style={{ transform: `translate(${c * 120}px, ${i * 56}px)` }}><Disc tone={pinned ? 'c' : t === 'Bye' ? 'q' : 'a'}>{t}</Disc>{pinned && <Pin size={15} aria-hidden="true" />}</span>;
          })}
        </div>
        <div className="pe-sched">
          <Readout items={[['Rounds', l.odd ? `${n} is odd, so ${l.rounds}` : `${n} is even, so $${n} - 1 = ${l.rounds}$`], ['Matches', `$\\frac{${n} \\times ${n - 1}}{2} = ${l.single}$`]]} />
          <ol aria-label="Rounds so far">
            {rounds.map((m, i) => (
              <li key={i} className={i === r ? 'is-now' : i > r ? 'is-later' : ''}>
                <button type="button" onClick={() => setR(i)} aria-current={i === r ? 'step' : undefined}><b>{i + 1}</b>{m.map(([a, b]) => (b === 'Bye' ? <span key={a} className="is-bye">{a} rests</span> : <span key={a}>{a} v {b}</span>))}</button>
              </li>
            ))}
          </ol>
        </div>
      </div>
      <div className="pe-foot">
        <p role="status">{over ? <><b>Everyone has met everyone.</b> The next turn would bring back round 1.</> : r === 0 ? <><b>{l.odd ? 'The bye is pinned' : 'Team 1 is pinned'}</b> at the top right. {l.odd ? 'Whoever faces it rests.' : 'It never moves.'}</> : l.odd ? `Round ${r + 1}. Team ${rounds[r][0][0]} faces the bye, so it rests.` : `Round ${r + 1}. Everyone but Team 1 moved one place clockwise.`}</p>
        <button type="button" className="mx-stage-next" onClick={() => setR(over ? 0 : r + 1)}>{over ? <><RotateCcw size={15} aria-hidden="true" /> Start again</> : <>Turn once <ArrowRight size={15} aria-hidden="true" /></>}</button>
      </div>
    </figure>
  );
}

/* ── Staircase ────────────────────────────────────────────────────────── */

export function Staircase({ n: start = 6, pick = true, done = false }) {
  const [n, setN] = useState(start);
  const [shown, setShown] = useState(done ? start - 1 : 1);
  const cols = staircase(n);
  const over = shown >= n - 1;
  const so = cols.slice(0, shown).map((c) => c.length);
  return (
    <figure className="mx-fig pe-fig">
      {pick && <div className="pe-tools"><Stepper value={n} set={(v) => { setN(v); setShown(1); }} min={4} max={8} /></div>}
      <div className="pe-stairs" style={{ '--n': n - 1 }}>
        {cols.map((c, i) => (
          <ol key={`${n}-${i}`} className={i < shown ? 'is-on' : ''}>
            {c.map(([a, b], j) => <li key={b} style={{ gridRow: i + j + 1, transitionDelay: `${j * 45}ms` }}>{a}–{b}</li>)}
          </ol>
        ))}
      </div>
      {pick && (
        <div className="pe-foot">
          <p role="status">{over ? <><b>Done.</b> <T>{`$${so.join(' + ')} = ${league(n).single}$`}</T> matches, with no bye anywhere.</> : <>Team {shown} meets everyone it has not met yet. Then Team {shown + 1} starts one step lower.</>}</p>
          <button type="button" className="mx-stage-next" onClick={() => setShown(over ? 1 : shown + 1)}>{over ? <><RotateCcw size={15} aria-hidden="true" /> Build again</> : <>Next step <ArrowRight size={15} aria-hidden="true" /></>}</button>
        </div>
      )}
    </figure>
  );
}

/* ── Tabular ──────────────────────────────────────────────────────────── */

export function Tabular({ n: start = 6, pick = true, done = false }) {
  const [n, setN] = useState(start);
  const [box, w] = useWidth();
  const [round, setRound] = useState(1);
  const t = tabular(n);
  const odd = n % 2 === 1;
  const captions = [
    `${n} teams${odd ? ' and a bye' : ''}, plus one row and column for names. That is $${t.size} \\times ${t.size} = ${t.size ** 2}$ squares.`,
    'Draw the diagonal before any number. A team cannot play itself, and everything below the line stays empty.',
    `Row A counts 1 to ${t.rounds}. Every row below starts 2 later, and after ${t.rounds} it goes back to 1. The last column has its own order.`,
    `Now read it. All the ${round}s together are round ${round}: ${t.cells.filter((c) => c.round === round).map((c) => (t.names[c.j] === 'Bye' ? `${t.names[c.i]} rests` : `${t.names[c.i]} v ${t.names[c.j]}`)).join(', ')}.`,
  ];
  const { ref, s, stage, go } = useStages(4, 1300);
  const at = done ? 4 : s;
  const size = Math.min(44, Math.floor((w || 300) / t.size));
  const px = size * t.size;
  const reading = !done && stage === 3;
  const tones = 'abcd';
  return (
    <figure ref={ref} className="mx-fig pe-fig">
      {pick && <div className="pe-tools"><Stepper value={n} set={(v) => { setN(v); setRound(1); }} min={5} max={8} /></div>}
      <div ref={box} className="pe-gridbox">
        <div className="pe-grid" style={{ width: px, height: px, gridTemplateColumns: `repeat(${t.size}, 1fr)` }} role="img" aria-label={`Tabular fixture for ${n} teams`}>
          {Array.from({ length: t.size ** 2 }, (_, k) => {
            const [i, j] = [Math.floor(k / t.size) - 1, (k % t.size) - 1];
            const head = i < 0 || j < 0;
            const name = i < 0 ? t.names[j] : j < 0 ? t.names[i] : null;
            const c = !head && t.cells.find((x) => x.i === i && x.j === j);
            const order = c ? t.cells.indexOf(c) / t.cells.length : 0;
            const lit = c && reading && c.round === round;
            return (
              <span key={k} className={`${head ? 'is-name' : ''} ${c ? 'is-cell' : ''} ${!head && !c ? 'is-shade' : ''} ${lit ? `is-lit tone-${tones[round % 4]}` : reading && c ? 'is-dim' : ''}`}>
                {name && <b style={{ opacity: part(at, 0.2, 0.7) }} className={name === 'Bye' ? 'is-bye' : ''}>{name}</b>}
                {c && <i style={{ opacity: part(at, 2 + order * 0.8, 2.12 + order * 0.8) }}>{c.round}</i>}
              </span>
            );
          })}
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><line x1="0" y1="0" x2={100 * part(at, 1.05, 1.8)} y2={100 * part(at, 1.05, 1.8)} vectorEffect="non-scaling-stroke" /></svg>
        </div>
      </div>
      {!done && (
        <>
          <div className={`pe-rounds ${reading ? 'is-on' : ''}`} role="group" aria-label="Read one round" inert={reading ? undefined : ''}>
            {Array.from({ length: t.rounds }, (_, i) => <button key={i} type="button" aria-pressed={round === i + 1} onClick={() => setRound(i + 1)}>Round {i + 1}</button>)}
          </div>
          <StageBar captions={captions} stage={stage} go={go} />
        </>
      )}
    </figure>
  );
}

/* ── Ties ─────────────────────────────────────────────────────────────── */

export function Ties() {
  const [won, setWon] = useState(6);
  const [drawn, setDrawn] = useState(2);
  const [lost, setLost] = useState(2);
  const played = won + drawn + lost;
  const points = won * 2 + drawn;
  const pct = (a, b) => Math.round((a / b) * 1000) / 10;
  const bars = [
    ['British', 'points', points, played * 2, 'a'],
    ['American', 'wins', won, played, 'b'],
  ];
  return (
    <figure className="mx-fig pe-fig">
      <div className="pe-tools is-three">
        <Stepper label="Won" value={won} set={setWon} min={1} max={9} />
        <Stepper label="Drawn" value={drawn} set={setDrawn} min={0} max={9} />
        <Stepper label="Lost" value={lost} set={setLost} min={0} max={9} />
      </div>
      <div className="pe-strip" aria-hidden="true">
        {Array.from({ length: played }, (_, i) => <i key={i} className={i < won ? 'is-w' : i < won + drawn ? 'is-d' : 'is-l'}>{i < won ? 'W' : i < won + drawn ? 'D' : 'L'}</i>)}
      </div>
      <div className="pe-bars">
        {bars.map(([name, unit, a, b, tone]) => (
          <div key={name} className={`tone-${tone}`}>
            <p><strong>{name} method</strong><span><T>{`$\\frac{${a}}{${b}} \\times 100 = ${pct(a, b)}\\%$`}</T></span></p>
            <div className="pe-bar"><motion.i initial={false} animate={{ scaleX: a / b }} transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} /></div>
            <p className="mx-soft">{unit === 'points' ? `${a} points out of a possible ${b}. A win is 2, a draw is 1.` : `${a} wins from ${b} matches. A draw counts for nothing.`}</p>
          </div>
        ))}
      </div>
    </figure>
  );
}
