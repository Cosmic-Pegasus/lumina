import React, { useEffect, useMemo, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Play, RotateCcw } from 'lucide-react';
import { bracket, roundName } from '../fixtures';
import { Stepper } from '../PeBits';
import { coin, useWidth } from './tools';

/**
 * A knock-out fixture you can play. Tap a team to send it through; the line behind it lights up.
 * `titles` are full team names: they stand in the first column, and the matches keep the short numbers.
 * `rank` turns it into a demonstration: the stronger team (lower rank) always wins, and `names` relabels the slots.
 */
export default function Bracket({ n: start = 11, pick = true, rank = null, names = null, play = false, stars = 0, titles = null }) {
  const reduce = useReducedMotion();
  const [ref, w] = useWidth();
  const [n, setN] = useState(start);
  const b = useMemo(() => bracket(n), [n]);
  const [won, setWon] = useState({});
  const [auto, setAuto] = useState(play);

  const matches = useMemo(() => b.cols.slice(1).flat().filter((e) => e.no), [b]);
  const all = useMemo(() => Object.fromEntries(b.cols.flat().map((e) => [e.id, e])), [b]);
  const teamIn = (id, map = won) => all[id].team || map[id];
  const next = matches.find((m) => !won[m.id]);

  useEffect(() => {
    if (!auto || !next) return undefined;
    const t = setTimeout(() => setWon((x) => {
      const [p, q] = next.from.map((id) => teamIn(id, x));
      return { ...x, [next.id]: rank ? (rank[p - 1] < rank[q - 1] ? p : q) : coin(next.no * 3 + n) ? p : q };
    }), reduce ? 0 : 420);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [auto, next, reduce]);

  const change = (v) => { setN(v); setWon({}); setAuto(false); };
  const send = (e) => {
    const m = matches.find((x) => x.from.includes(e.id));
    const team = teamIn(e.id);
    if (!m || !team || m.from.some((id) => !teamIn(id))) return;
    setAuto(false);
    setWon((x) => {
      const out = { ...x, [m.id]: team };
      // a changed result empties every later match that relied on the old one
      let at = m;
      for (;;) {
        const up = matches.find((y) => y.from.includes(at.id));
        if (!up) break;
        if (x[m.id] !== team) delete out[up.id];
        at = up;
      }
      return out;
    });
  };

  // geometry, in real pixels
  const small = w < 560;
  const row = n > 12 ? 31 : 35;
  const gap = 22;
  const head = 34;
  const node = small ? 36 : 46;
  const lead = titles ? (small ? 126 : 170) : names ? 50 : small ? 40 : 58;
  const col = b.rounds ? (w - lead - node / 2 - 2) / b.rounds : 0;
  const x = (c) => (c ? lead + col * c : titles ? 0 : lead / 2);
  const pos = {};
  b.cols[0].forEach((e, i) => { pos[e.id] = head + row / 2 + i * row + (i >= b.upper ? gap : 0); });
  b.cols.slice(1).forEach((c) => c.forEach((e) => { pos[e.id] = e.from.reduce((t, id) => t + pos[id], 0) / e.from.length; }));
  const height = head + n * row + gap;
  const cut = head + b.upper * row + gap / 2;
  const label = (t) => (names ? names[t - 1] : t);
  const tone = (t) => (stars && rank && rank[t - 1] <= stars ? 'a' : rank ? 'q' : 'a');
  const last = matches[matches.length - 1];
  const champ = won[last.id];

  return (
    <figure className="mx-fig pe-fig">
      {pick && <div className="pe-tools"><Stepper value={n} set={change} min={4} max={16} /></div>}
      <div ref={ref} className="pe-bracket" style={{ height }}>
        {w > 0 && (
          <>
            <svg width={w} height={height} aria-hidden="true">
              <line className="pe-cut" x1="0" x2={w} y1={cut} y2={cut} />
              {b.cols.slice(1).flatMap((c, i) => c.flatMap((e) => e.from.map((id) => {
                const mid = x(i + 1) - (e.through ? 0 : Math.min(col * 0.5, 34));
                const live = teamIn(id) && teamIn(e.id) === teamIn(id);
                const from = i ? x(i) + node / 2 : titles ? lead - 14 : x(i) + 14;
                const to = x(i + 1) - node / 2;
                return <path key={`${id}-${e.id}`} className={`pe-wire ${live ? 'is-live' : ''} ${e.through ? 'is-bye' : ''}`} d={e.through ? `M${from} ${pos[id]}H${to}` : `M${from} ${pos[id]}H${mid}V${pos[e.id]}H${to}`} />;
              })))}
            </svg>
            {Array.from({ length: b.rounds }, (_, i) => (
              <span key={i} className="pe-round" style={{ left: x(i + 1) }}>{small ? (i + 1 === b.rounds ? 'Final' : i + 2 === b.rounds ? 'Semi' : `R${i + 1}`) : roundName(i + 1, b.rounds)}</span>
            ))}
            <span className="pe-half" style={{ top: cut, left: x(1) + node / 2 }}>{small ? '' : 'Lower half'}</span>
            {b.cols.flatMap((c, i) => c.map((e) => {
              const t = teamIn(e.id);
              const first = i === 0;
              const m = matches.find((y) => y.from.includes(e.id));
              const canGo = t && m && m.from.every((id) => teamIn(id)) && !(first && e.bye);
              const out = m && won[m.id] && won[m.id] !== t;
              const style = { left: x(i), top: pos[e.id], maxWidth: first && titles ? lead - 18 : undefined };
              const text = t ? (first && titles ? `${t}. ${titles[t - 1]}` : label(t)) : e.no ? `M${e.no}` : '';
              const cls = `pe-node ${first ? 'is-team' : ''} ${first && titles ? 'is-named' : ''} ${t ? `is-set tone-${tone(t)}` : ''} ${out ? 'is-out' : ''} ${e === last && t ? 'is-champ' : ''} ${canGo && !won[m.id] ? 'is-ready' : ''}`;
              return (
                <React.Fragment key={e.id}>
                  {canGo && !rank ? (
                    <button type="button" className={cls} style={style} onClick={() => send(e)} aria-label={`Team ${t} wins match ${m.no}`}>{text}</button>
                  ) : <span className={cls} style={style}>{text}</span>}
                  {first && e.bye > 0 && <span className="pe-byetag" style={{ left: titles ? (lead - 14 + x(1) - node / 2) / 2 : x(0) + 16 + (x(1) - x(0) - node / 2 - 16) / 2, top: pos[e.id] }}>{small ? `B${e.bye}` : `Bye ${e.bye}`}</span>}
                </React.Fragment>
              );
            }))}
          </>
        )}
      </div>
      <div className="pe-foot">
        <p role="status">
          {champ ? <><b>{names ? label(champ) : titles ? titles[champ - 1] : `Team ${champ}`} wins.</b> {n} teams, {n - 1} matches.</> : rank ? 'Watch the draw play out.' : <>{Object.keys(won).length} of {n - 1} matches played{next ? `. Next is match ${next.no}.` : ''}</>}
        </p>
        <button type="button" className="mx-stage-next" onClick={() => { if (champ) setWon({}); setAuto(!champ || Boolean(rank)); }}>
          {champ ? <><RotateCcw size={15} aria-hidden="true" /> {rank ? 'Play again' : 'Clear'}</> : <><Play size={15} aria-hidden="true" /> Play it for me</>}
        </button>
      </div>
    </figure>
  );
}
