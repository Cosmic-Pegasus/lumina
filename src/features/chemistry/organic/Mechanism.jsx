import React, { memo, useEffect, useMemo, useRef, useState } from 'react';
import { useCalm } from '../../../utils/motion';
import { ArrowRight, Play, RotateCcw } from 'lucide-react';
import { Marks, Prose } from '../ChemBits';
import { Charge, Drawing, drawingsOf, useChapter } from './Molecule';
import { along, between, easeInOut, halfWay, pieces } from './morph';

const PAD = 9;
const view = (b) => `${b[0] - PAD} ${b[1] - PAD} ${b[2] - b[0] + PAD * 2} ${b[3] - b[1] + PAD * 2}`;
const n2 = (v) => Math.round(v * 100) / 100;
const part = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const soft = (t) => t * t * (3 - 2 * t);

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

/** Letters, charges and bonds, each where it is at this moment. */
const Pieces = ({ list }) => (
  <>
    {Object.entries(list).map(([k, p]) => p.kind === 'bond' && <path key={k} className="om-bond" opacity={n2(p.o)} d={`M${n2(p.x1)} ${n2(p.y1)}L${n2(p.x2)} ${n2(p.y2)}`} />)}
    {Object.entries(list).map(([k, p]) => p.kind === 'text' && <g key={k} className={`om-atom ${p.tone}`} opacity={n2(p.o)}><text x={n2(p.x)} y={n2(p.y)} className={p.small ? 'is-small' : ''}>{p.t}</text></g>)}
    {Object.entries(list).map(([k, p]) => p.kind === 'charge' && <g key={k} opacity={n2(p.o)}><Charge x={p.x} y={p.y} q={p.q} fine /></g>)}
  </>
);

/** Arrows that draw themselves (`draw`), and then let their two electrons run along them (`run`), each arrow closing up behind its pair. */
const Flowing = memo(function Flowing({ arrows, draw, run }) {
  const o = 1 - part(run, 0.86, 1);
  return (
    <g opacity={n2(o)}>
      {arrows.map((a, i) => {
        const at = a.d.match(/-?[\d.]+/g).map(Number);
        const [x, y] = along(at, 1);
        const tip = along(at, Math.max(0.02, draw));
        const near = along(at, Math.max(0, draw - 0.06));
        const deg = (Math.atan2(tip[1] - near[1], tip[0] - near[0]) * 180) / Math.PI;
        const rest = a.dots || along(at, 0);
        const [px, py] = run ? along(at, run) : rest;
        const join = part(run, 0, 0.16); // the pair steps from beside its atom onto the arrow
        const [cx, cy] = [rest[0] + (px - rest[0]) * join, rest[1] + (py - rest[1]) * join];
        const turn = join * (Math.atan2(y - at[1], x - at[0]) + Math.PI / 2);
        return (
          <g key={i}>
            {draw > 0 && <path className="om-curly" d={a.d} pathLength="1" strokeDasharray={`${n2(Math.max(0, draw - run) * 1000) / 1000} 2`} strokeDashoffset={-run} opacity={draw - run > 0.01 ? 1 : 0} />}
            {draw > 0.05 && <path className="om-curly-head" d="M1.5 0 L-7.5 -4.4 L-5.4 0 L-7.5 4.4 Z" transform={`translate(${n2(tip[0])} ${n2(tip[1])}) rotate(${n2(deg)})`} opacity={n2(part(draw, 0.05, 0.3))} />}
            {(a.dots || run > 0) && [-3.6, 3.6].map((k) => <circle key={k} className="om-pair" cx={n2(cx - Math.sin(turn) * k)} cy={n2(cy + Math.cos(turn) * k)} r="1.9" opacity={n2(a.dots ? 1 : join)} />)}
          </g>
        );
      })}
    </g>
  );
});

const MOVE = 1900; // electrons run, then the atoms follow
const FLOW = 950; // one structure turns into the start of the next
const DRAW = 650; // the arrows of a step draw themselves

const differ = (a, b) => Object.keys(a).length !== Object.keys(b).length || Object.entries(a).some(([k, p]) => !b[k] || Math.abs((p.x || 0) - (b[k].x || 0)) + Math.abs((p.y || 0) - (b[k].y || 0)) > 1);

/**
 * The moving picture. `at` is the step and `after` whether its electrons have moved.
 * Whatever is on show when these change, half way or not, flows on into what comes next.
 */
const Film = memo(function Film({ m, at, after, still, onRest }) {
  const f = m.frames[at];
  const rest = useMemo(() => m.frames.map((x, i) => ({
    before: pieces(x.before),
    after: pieces(x.after),
    push: halfWay(x.before, x.after),
    next: i > 0 && halfWay(m.frames[i - 1].after, x.before),
  })), [m]);
  const [now, setNow] = useState({ list: rest[at].before, arrows: f.arrows, draw: 1, run: 0, fade: null });
  const live = useRef(now);
  const was = useRef({ at, after });
  useEffect(() => {
    if (was.current.at === at && was.current.after === after) return undefined;
    const pushed = after && was.current.at === at;
    const onwards = !after && was.current.after && was.current.at === at - 1;
    const mid = live.current.busy ? null : pushed ? rest[at].push : onwards ? rest[at].next : null;
    was.current = { at, after };
    const from = live.current;
    const to = rest[at][after ? 'after' : 'before'];
    const show = (x) => { live.current = x; setNow(x); };
    const done = { list: to, arrows: f.arrows, draw: after ? 0 : 1, run: 0, fade: null };
    if (still) { show(done); onRest(); return undefined; }
    const flow = differ(from.list, to) ? FLOW : 140; // nothing to wait for when the next step starts from the same drawing
    const length = pushed ? MOVE : flow + DRAW;
    let raf;
    let start;
    const tick = (time) => {
      start ??= time;
      const t = Math.min(length, time - start);
      if (t >= length) { show(done); onRest(); return; }
      if (pushed) {
        const run = soft(part(t, 0, 1000));
        show({ busy: true, list: between(from.list, to, easeInOut(part(t, 560, MOVE)), mid), arrows: f.arrows, draw: from.draw, run, fade: null });
      } else {
        const gone = 1 - part(t, 0, 220);
        show({
          busy: true,
          list: between(from.list, to, easeInOut(part(t, 0, flow)), mid),
          arrows: f.arrows,
          draw: soft(part(t, flow - 120, length)),
          run: 0,
          fade: gone > 0 && from.draw > 0 ? { arrows: from.arrows, draw: from.draw, run: from.run, o: gone } : null,
        });
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [at, after, still, rest, f, onRest]);
  return (
    <svg data-own="" viewBox={view(m.box)} style={{ width: (m.box[2] - m.box[0] + PAD * 2) * 1.5 }} role="img" aria-label={`Step ${at + 1}, ${after ? 'after' : 'before'} the electrons move`}>
      <Pieces list={now.list} />
      {now.fade && <g opacity={n2(now.fade.o)}><Flowing arrows={now.fade.arrows} draw={now.fade.draw} run={now.fade.run} /></g>}
      {(now.draw > 0 || now.run > 0) && <g opacity={n2(now.run ? 1 : part(now.draw, 0, 0.25))}><Flowing arrows={now.arrows} draw={now.draw} run={now.run} /></g>}
    </svg>
  );
});

const Words = memo(function Words({ step }) {
  return (
    <div className="om-say" aria-live="polite">
      <Prose text={step.say} />
      <Marks n={step.cbse_marks} />
    </div>
  );
});

/** The mechanism as a small film the student runs, one push of electrons at a time. */
export function MechanismPlayer({ id, steps }) {
  const data = useChapter();
  const still = useCalm();
  const m = drawingsOf(data.chapterId).mechanisms[id];
  const [{ at, after }, setShot] = useState({ at: 0, after: false });
  const [moving, setMoving] = useState(false);
  const rest = useRef(() => setMoving(false)).current;
  if (!m) return null;
  const total = m.frames.length;
  const go = (n, moved = false) => {
    if (n === at && moved === after) return;
    setMoving(true);
    setShot({ at: n, after: moved });
  };
  // the button keeps its words until the film has come to rest
  const asks = moving || !after;

  return (
    <div className="om-player">
      <div className="om-stage"><Film m={m} at={at} after={after} still={still} onRest={rest} /></div>
      <div className="om-controls">
        {total > 1 && (
          <div className="om-pips" role="group" aria-label="Steps">
            {m.frames.map((_, k) => (
              <button key={k} type="button" aria-pressed={k === at} aria-label={`Step ${k + 1}`} onClick={() => go(k)}>{k + 1}</button>
            ))}
          </div>
        )}
        {asks ? (
          <button type="button" className={`om-go ${moving ? 'is-busy' : ''}`} onClick={() => !moving && go(at, true)} aria-disabled={moving}>
            <Play size={16} aria-hidden="true" /> Move the electrons
          </button>
        ) : at === total - 1 ? (
          <button type="button" className="om-go is-quiet" onClick={() => go(0)}>
            <RotateCcw size={16} aria-hidden="true" /> Watch again
          </button>
        ) : (
          <button type="button" className="om-go" onClick={() => go(at + 1)}>
            Next step <ArrowRight size={16} aria-hidden="true" />
          </button>
        )}
      </div>
      {steps[at] && <Words step={steps[at]} />}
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
