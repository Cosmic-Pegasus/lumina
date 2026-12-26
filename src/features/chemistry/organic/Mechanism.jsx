import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useCalm } from '../../../utils/motion';
import { ArrowRight, Play, RotateCcw } from 'lucide-react';
import { Marks, Prose, T } from '../ChemBits';
import { AtomLabel, BondLine, Drawing, drawingsOf, useChapter } from './Molecule';

const PAD = 9;
const view = (b) => `${b[0] - PAD} ${b[1] - PAD} ${b[2] - b[0] + PAD * 2} ${b[3] - b[1] + PAD * 2}`;
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

/** The curly arrows of one step, each with its lone pair if it starts from one. */
function Curly({ arrows, opacity = 1, draw = 1 }) {
  return (
    <g opacity={opacity}>
      {arrows.map((a, i) => {
        const [x1, y1, x2, y2] = a.d.match(/-?[\d.]+/g).slice(-4).map(Number);
        const deg = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
        return (
          <g key={i}>
            {a.dots && [-3.6, 3.6].map((k) => <circle key={k} className="om-pair" cx={a.dots[0]} cy={a.dots[1] + k} r="1.9" />)}
            <path className="om-curly" d={a.d} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - draw} />
            <path className="om-curly-head" d="M1.5 0 L-7.5 -4.4 L-5.4 0 L-7.5 4.4 Z" transform={`translate(${x2} ${y2}) rotate(${deg})`} opacity={draw > 0.85 ? 1 : 0} />
          </g>
        );
      })}
    </g>
  );
}

const charges = (d) => d.atoms.filter((a) => a.q).map((a) => `${a.m}${a.q}`).join();

/** Everything between "before" and "after": atoms glide, bonds fade in and out. */
function Between({ f, t }) {
  const bonds = useMemo(() => {
    const all = {};
    ['before', 'after'].forEach((side) =>
      f[side].bonds.forEach((b) => {
        const pair = [f[side].atoms[b.a].m, f[side].atoms[b.b].m].sort((x, y) => x - y);
        (all[pair.join('-')] ||= { pair })[side] = b;
      })
    );
    return Object.values(all);
  }, [f]);
  const atoms = f.before.atoms.map((a) => {
    const b = f.after.atoms.find((x) => x.m === a.m) || a;
    return { ...(t < 0.5 ? a : b), x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t };
  });
  const at = (m) => atoms.find((a) => a.m === m);
  return (
    <>
      {bonds.map(({ pair, before, after }) => {
        const b = t < 0.5 ? before || after : after || before;
        const opacity = before && after ? 1 : before ? 1 - t : t;
        return <BondLine key={pair.join('-')} a={at(pair[0])} b={at(pair[1])} o={b.o} c={b.c} opacity={opacity} />;
      })}
      {atoms.map((a) => (a.t || a.q ? <AtomLabel key={a.m} a={a} /> : null))}
    </>
  );
}

/**
 * The mechanism as a small film the student runs, one push of electrons at a time.
 * `t` runs 0 → 1: arrows draw first, then the atoms move to their new places.
 */
export function MechanismPlayer({ id, steps }) {
  const data = useChapter();
  const reduce = useCalm();
  const m = drawingsOf(data.chapterId).mechanisms[id];
  const [i, setI] = useState(0);
  const [t, setT] = useState(0);
  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  if (!m) return null;
  const f = m.frames[i];
  const total = m.frames.length;
  const moving = t > 0 && t < 1;

  const go = (n) => {
    cancelAnimationFrame(raf.current);
    setI(n);
    setT(0);
  };
  const push = () => {
    if (reduce) return setT(1);
    let start;
    const tick = (now) => {
      start ??= now;
      const k = Math.min(1, (now - start) / 2300);
      setT(k);
      if (k < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return undefined;
  };

  const draw = moving ? Math.min(1, t / 0.4) : 1;
  const move = t < 0.45 ? 0 : ease((t - 0.45) / 0.55);
  const last = i === total - 1;
  const step = steps[i];

  return (
    <div className="om-player">
      <div className="om-stage">
        <svg viewBox={view(m.box)} style={{ width: (m.box[2] - m.box[0] + PAD * 2) * 1.5 }} role="img" aria-label={t < 1 ? `Step ${i + 1}, before the electrons move` : `Step ${i + 1}, after the electrons move`}>
          <Between f={f} t={move} />
          {t < 1 && <Curly arrows={f.arrows} draw={draw} opacity={1 - Math.min(1, move * 2.5)} />}
        </svg>
      </div>
      <div className="om-controls">
        {total > 1 && (
          <div className="om-pips" role="group" aria-label="Steps">
            {m.frames.map((_, k) => (
              <button key={k} type="button" aria-pressed={k === i} aria-label={`Step ${k + 1}`} onClick={() => go(k)}>{k + 1}</button>
            ))}
          </div>
        )}
        {t < 1 ? (
          <button type="button" className="om-go" onClick={push} disabled={moving}>
            <Play size={16} aria-hidden="true" /> Move the electrons
          </button>
        ) : last ? (
          <button type="button" className="om-go is-quiet" onClick={() => go(0)}>
            <RotateCcw size={16} aria-hidden="true" /> Watch again
          </button>
        ) : (
          <button type="button" className="om-go" onClick={() => go(i + 1)}>
            Next step <ArrowRight size={16} aria-hidden="true" />
          </button>
        )}
      </div>
      {step && (
        <div className="om-say" aria-live="polite">
          <Prose text={step.say} />
          <Marks n={step.cbse_marks} />
        </div>
      )}
    </div>
  );
}

/** The same mechanism held still, ready to copy: each structure with its arrows, then what is left. */
export function MechanismStill({ id }) {
  const data = useChapter();
  const m = drawingsOf(data.chapterId).mechanisms[id];
  if (!m) return null;
  const { frames } = m;
  const cells = [];
  frames.forEach((f, i) => {
    cells.push({ d: f.before, arrows: f.arrows });
    const next = frames[i + 1];
    if (!next || next.before.atoms.length !== f.after.atoms.length || charges(next.before) !== charges(f.after)) cells.push({ d: f.after, ends: Boolean(next) });
  });
  return <StillRow cells={cells} box={m.box} />;
}

function StillRow({ cells, box, sign }) {
  return (
    <ol className={`om-still ${sign ? 'is-resonance' : ''}`}>
      {cells.map((c, i) => (
        <li key={i} className={c.ends ? 'is-end' : ''}>
          <Drawing d={c.d} box={c.box || box} scale={1.08} label={`Structure ${i + 1}`}>{c.arrows && <Curly arrows={c.arrows} />}</Drawing>
        </li>
      ))}
    </ol>
  );
}

/** Resonance forms side by side, with the arrows that turn each into the next. */
export function Resonance({ id }) {
  const data = useChapter();
  const m = drawingsOf(data.chapterId).mechanisms[id];
  if (!m) return null;
  const last = m.frames.length - 1;
  const cells = [...m.frames.map((f) => ({ d: f.before, arrows: f.arrows })), { d: m.frames[last].after }];
  return (
    <div className="ch-stack">
      <StillRow cells={cells} box={[m.box[0] - 7, m.box[1], m.box[2], m.box[3]]} sign />
      <Prose text={m.say[last]} />
    </div>
  );
}
