import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Play, RotateCcw, SkipForward } from 'lucide-react';
import { StageBar, useStages } from '../../MathsV3/visuals/Stages';
import { BYE_PLACE, byeOrder, knockout } from '../fixtures';
import { Disc, EASE, Readout, Stepper, Switch, T } from '../PeBits';
import Bracket from './Bracket';
import { coin } from './tools';

const list = (n) => Array.from({ length: n }, (_, i) => i + 1);
const s = (n, word) => `${n} ${word}${n === 1 ? '' : /(ch)$/.test(word) ? 'es' : 's'}`;

/* ── Every match sends one team home ──────────────────────────────────── */

function results(n) {
  let still = list(n);
  const out = [];
  let winners = [];
  while (out.length < n - 1) {
    if (still.length < 2) { still = [...still, ...winners]; winners = []; }
    const [a, b, ...rest] = still;
    const lost = coin(a * 5 + b) ? a : b;
    out.push({ a, b, lost });
    winners.push(lost === a ? b : a);
    still = rest;
  }
  return out;
}

export function Elimination() {
  const reduce = useReducedMotion();
  const [n, setN] = useState(8);
  const [done, setDone] = useState(0);
  const [run, setRun] = useState(false);
  const games = useMemo(() => results(n), [n]);
  const over = done === n - 1;
  useEffect(() => {
    if (!run || over) { if (over) setRun(false); return undefined; }
    const t = setTimeout(() => setDone((d) => d + 1), reduce ? 0 : 340);
    return () => clearTimeout(t);
  }, [run, done, over, reduce]);
  const out = new Set(games.slice(0, done).map((g) => g.lost));
  const up = games[done];
  return (
    <figure className="mx-fig pe-fig">
      <div className="pe-tools"><Stepper value={n} set={(v) => { setN(v); setDone(0); setRun(false); }} min={3} max={32} /></div>
      <div className="pe-arena" style={{ '--per': n > 16 ? 8 : Math.min(8, Math.max(4, Math.ceil(n / 2))) }}>
        {list(n).map((t) => {
          const state = out.has(t) ? 'is-out' : over ? 'is-champ' : up && (up.a === t || up.b === t) ? 'is-up' : '';
          return <Disc key={t} className={state}>{t}</Disc>;
        })}
      </div>
      <Readout items={[['Matches played', String(done)], ['Teams sent home', String(done)], ['Still in', String(n - done), over]]} />
      <div className="pe-foot">
        <p role="status">{over ? <><b>One champion left.</b> {n - 1} teams had to lose, so there were <T plain>{`$${n} - 1 = ${n - 1}$`}</T> matches.</> : done ? 'One match, one team home. Every time.' : `Team ${up.a} meets Team ${up.b}. The loser goes home.`}</p>
        <div className="pe-btns">
          {over ? <button type="button" className="mx-stage-next" onClick={() => setDone(0)}><RotateCcw size={15} aria-hidden="true" /> Play again</button> : (
            <>
              <button type="button" className="mx-stage-next" onClick={() => setDone(done + 1)}><Play size={15} aria-hidden="true" /> Play a match</button>
              <button type="button" className="mx-stage-next" onClick={() => setRun(true)}><SkipForward size={15} aria-hidden="true" /> Play all</button>
            </>
          )}
        </div>
      </div>
    </figure>
  );
}

/* ── Byes are empty seats ─────────────────────────────────────────────── */

export function Seats() {
  const [n, setN] = useState(11);
  const k = knockout(n);
  return (
    <figure className="mx-fig pe-fig">
      <div className="pe-tools"><Stepper value={n} set={setN} min={3} max={32} /></div>
      <div className="pe-powers" aria-hidden="true">
        {[4, 8, 16, 32].map((p) => <span key={p} className={p === k.size ? 'is-on' : ''}>{p}</span>)}
        <em>A bracket only closes with one of these</em>
      </div>
      <div className="pe-arena is-seats" style={{ '--per': k.size > 4 ? 8 : 4 }}>
        {list(k.size).map((i) => (
          <motion.span key={`${k.size}-${i}`} className="pe-seat" initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.24, delay: i * 0.012, ease: EASE }}>
            <AnimatePresence initial={false}>{i <= n && <motion.span key="t" className="pe-disc tone-a" initial={{ y: -18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -18, opacity: 0 }} transition={{ duration: 0.26, ease: EASE }}>{i}</motion.span>}</AnimatePresence>
            {i > n && <em>bye</em>}
          </motion.span>
        ))}
      </div>
      <Readout items={[
        ['Empty seats are byes', `$${k.size} - ${n} = ${k.byes}$`, true],
        ['Teams that play round 1', `$${n} - ${k.byes} = ${k.playing}$`],
        ['Round 1 matches', `$\\frac{${k.playing}}{2} = ${k.first}$`],
        ['Rounds', `$2^{${k.rounds}} = ${k.size}$, so ${k.rounds}`],
      ]} />
      <figcaption className="mx-soft">{k.byes ? `${s(k.byes, 'seat')} stay empty, so ${k.byes === 1 ? 'one team walks' : `${k.byes} teams walk`} straight into round 2.` : `${n} is already a power of 2. Every seat is full, so nobody gets a bye.`}</figcaption>
    </figure>
  );
}

/* ── Halves ───────────────────────────────────────────────────────────── */

function HalfRow({ name, teams, byes, spare, spareBye, showByes }) {
  return (
    <div className="pe-halfrow">
      <strong>{name}</strong>
      <div>{teams.map((t) => <Disc key={t} tone={spare === t ? 'c' : 'a'} className={`${showByes && byes.includes(t) ? 'has-bye' : ''} ${showByes && spareBye === t ? 'is-spare' : ''}`}>{t}</Disc>)}</div>
      <span><b>{teams.length}</b> teams{showByes && <>, <b>{byes.length}</b> {byes.length === 1 ? 'bye' : 'byes'}</>}</span>
    </div>
  );
}

export function Halves() {
  const [n, setN] = useState(11);
  const k = knockout(n);
  const { ref, stage, go } = useStages(2, 700);
  const order = byeOrder(n);
  const up = list(k.upper);
  const low = list(n).slice(k.upper);
  const captions = [
    n % 2 ? `${n} is odd. The spare team goes up, so the upper half has $\\frac{${n}+1}{2} = ${k.upper}$.` : `${n} is even, so each half gets $\\frac{${n}}{2} = ${k.upper}$ teams.`,
    !k.byes ? `${n} is a power of 2. There are no byes to share.` : k.byes % 2 ? `${s(k.byes, 'bye')} is odd too. The spare bye goes down, so the lower half gets $\\frac{${k.byes}+1}{2} = ${k.lowerByes}$.` : `${k.byes} byes is even. Each half gets $\\frac{${k.byes}}{2} = ${k.lowerByes}$.`,
  ];
  return (
    <figure ref={ref} className="mx-fig pe-fig">
      <div className="pe-tools"><Stepper value={n} set={setN} min={5} max={16} /></div>
      <div className="pe-halves">
        <HalfRow name="Upper half" teams={up} byes={order.filter((t) => t <= k.upper)} spare={n % 2 ? k.upper : null} showByes={stage > 0} />
        <div className="pe-net" aria-hidden="true" />
        <HalfRow name="Lower half" teams={low} byes={order.filter((t) => t > k.upper)} spareBye={k.byes % 2 ? order[k.byes - 1] : null} showByes={stage > 0} />
      </div>
      <StageBar captions={captions} stage={stage} go={go} />
    </figure>
  );
}

/* ── Placing the byes ─────────────────────────────────────────────────── */

export function Slots() {
  const reduce = useReducedMotion();
  const [n, setN] = useState(11);
  const k = knockout(n);
  const order = byeOrder(n);
  const [placed, setPlaced] = useState(0);
  const [miss, setMiss] = useState(null);
  const over = placed >= order.length;
  const place = BYE_PLACE[placed % 4];
  const reset = (v) => { setN(v); setPlaced(0); setMiss(null); };
  const tap = (t) => {
    if (over || order.slice(0, placed).includes(t)) return;
    if (order[placed] === t) { setPlaced(placed + 1); setMiss(null); } else setMiss(t);
  };
  return (
    <figure className="mx-fig pe-fig">
      <div className="pe-tools">
        <Stepper value={n} set={reset} min={5} max={15} />
        <div className="pe-order" aria-hidden="true">{['Lower', 'Upper', 'Lower', 'Upper'].map((x, i) => <span key={i} className={!over && placed % 4 === i ? 'is-on' : ''}>{x}</span>)}</div>
      </div>
      <p className="pe-prompt" role="status">
        {!order.length ? `${n} is a power of 2, so there are no byes. Change the number of teams.` : over ? <><b>All {order.length} placed.</b> Everyone else plays round 1.</> : miss ? <>Not there. Look for the <b>{place.toLowerCase()}</b>{placed > 3 ? ', one place inward' : ''}.</> : <>Tap the team that gets <b>bye {placed + 1}</b>. {place}{placed > 3 ? ', one place inward' : ''}.</>}
      </p>
      <div className="pe-slots">
        {list(n).map((t) => {
          const at = order.indexOf(t);
          const has = at >= 0 && at < placed;
          return (
            <React.Fragment key={t}>
              {t === k.upper + 1 && <div className="pe-net" aria-hidden="true"><span>Lower half</span></div>}
              <motion.button type="button" className={`pe-slot ${has ? 'has-bye' : ''}`} onClick={() => tap(t)} aria-label={has ? `Team ${t}, bye ${at + 1}` : `Team ${t}`} animate={miss === t && !reduce ? { x: [0, -8, 7, -3, 0] } : { x: 0 }} transition={{ duration: 0.34 }}>
                <Disc tone={has ? 'c' : 'a'}>{t}</Disc>
                <i />
                {has ? <motion.span initial={reduce ? false : { x: 44, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ duration: 0.36, ease: EASE }}>Bye {at + 1}</motion.span> : null}
              </motion.button>
            </React.Fragment>
          );
        })}
      </div>
      <div className="pe-foot">
        <p>{over && order.length ? 'Seeds use these same four places.' : ''}</p>
        <button type="button" className="mx-stage-next" onClick={() => { setMiss(null); setPlaced(over ? 0 : placed + 1); }} disabled={!order.length}>{over ? <><RotateCcw size={15} aria-hidden="true" /> Place them again</> : <><Play size={15} aria-hidden="true" /> Show me this one</>}</button>
      </div>
    </figure>
  );
}

/* ── Seeding ──────────────────────────────────────────────────────────── */

const DRAWS = {
  without: { names: ['S1', 'S2', 'E', 'F', 'S3', 'S4', 'G', 'H'], rank: [1, 2, 5, 6, 3, 4, 7, 8] },
  with: { names: ['S1', 'E', 'F', 'S4', 'S3', 'G', 'H', 'S2'], rank: [1, 5, 6, 4, 3, 7, 8, 2] },
};

export function Seeding() {
  const [mode, setMode] = useState('without');
  return (
    <div className="mx-stack">
      <Switch label="Draw" value={mode} set={setMode} options={[['without', 'Without seeding'], ['with', 'With seeding']]} />
      <Bracket key={mode} n={8} pick={false} play {...DRAWS[mode]} stars={4} />
      <P2>{mode === 'without' ? 'S1 to S4 are the four best teams. Here S1 meets S2 in round 1, so the second-best team is out on day one.' : 'Now each top team starts in its own corner. S1 and S2 can only meet in the final.'}</P2>
    </div>
  );
}
const P2 = ({ children }) => <p className="mx-p">{children}</p>;

/* ── The six lines ────────────────────────────────────────────────────── */

export function SixLines({ n: start = 11 }) {
  const [n, setN] = useState(start);
  const k = knockout(n);
  const half = (x, up) => (x % 2 ? `\\frac{${x}${up ? '+' : '-'}1}{2}` : `\\frac{${x}}{2}`);
  const lines = [
    ['Total matches', `$${n} - 1 = ${k.matches}$`],
    ['Teams in each half', `Upper $${half(n, true)} = ${k.upper}$`, `Lower $${half(n, false)} = ${k.lower}$`],
    ['Total byes', `$${k.size} - ${n} = ${k.byes}$`],
    ['Byes in each half', ...(k.byes ? [`Upper $${half(k.byes, false)} = ${k.upperByes}$`, `Lower $${half(k.byes, true)} = ${k.lowerByes}$`] : ['None'])],
    ['Total rounds', `$2^{${k.rounds}} = ${k.size}$, so ${k.rounds}`],
    ['Round 1 matches', `$\\frac{${n} - ${k.byes}}{2} = ${k.first}$`],
  ];
  return (
    <figure className="mx-fig pe-fig">
      <div className="pe-tools"><Stepper value={n} set={setN} min={4} max={32} /></div>
      <ol className="mx-sheet pe-six">
        {lines.map(([label, ...v], i) => (
          <li key={label}>
            <span className="mx-line-n" aria-hidden="true">{i + 1}</span>
            <strong>{label}</strong>
            <motion.span key={n} initial={{ clipPath: 'inset(-6px 100% -6px 0)' }} animate={{ clipPath: 'inset(-6px 0% -6px 0)' }} transition={{ duration: 0.45, delay: i * 0.09, ease: 'easeOut' }}>{v.map((x) => <span key={x}><T plain>{x}</T></span>)}</motion.span>
          </li>
        ))}
      </ol>
      <figcaption className="mx-soft">Change the number of teams. The six lines never change, only the numbers do.</figcaption>
    </figure>
  );
}
