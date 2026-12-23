/** Moving pictures about charges and the forces between them. */
import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Arrow, Ball, C, Dash, Pick, Say, Scene, Slider, sci, useClock, useDial } from './kit';

const E = 1.6;

/** Rubbing: electrons cross from the wool to the rod, protons stay where they are. */
export function Rub() {
  const ref = useRef(null);
  const [raw, set] = useDial(ref, 3, [6, 0]);
  const n = Math.round(raw);
  return (
    <Scene
      ref={ref} h={180} label={`${n} electrons have moved from the wool to the rod`}
      controls={<Slider label="Electrons moved" value={n} min={0} max={6} step={1} show={String(n)} onChange={set} />}
      read={n ? [`\\neg{q_{\\text{rod}}}=-${n}e=\\neg{-${(n * E).toFixed(1)}\\times10^{-19}}\\,\\text{C}`, `\\pos{q_{\\text{wool}}}=+${n}e=\\pos{+${(n * E).toFixed(1)}\\times10^{-19}}\\,\\text{C}`] : ['q_{\\text{rod}}=0', 'q_{\\text{wool}}=0']}
      note="Only electrons cross. The total stays zero."
    >
      <rect x={20} y={36} width={140} height={112} rx={14} fill={C.metal} stroke={C.line} />
      <rect x={218} y={70} width={124} height={44} rx={22} fill={C.metal} stroke={C.line} />
      <Say x={90} y={26}>Wool</Say>
      <Say x={280} y={60}>Rod</Say>
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const [px, py] = [46 + (i % 3) * 44, 66 + Math.floor(i / 3) * 50];
        const over = i < n;
        return (
          <g key={i}>
            <Ball x={px} y={py} s={1} r={11} />
            <g className="pl-move" style={{ transform: over ? `translate(${233 + i * 19}px, 92px)` : `translate(${px + 15}px, ${py + 13}px)` }}><Ball x={0} y={0} s={-1} r={7.5} /></g>
          </g>
        );
      })}
    </Scene>
  );
}

/** Two charges and the pull or push between them. Arrow length is the real force, to scale. */
export function Coulomb() {
  const ref = useRef(null);
  const [r, set] = useDial(ref, 3, [1.2, 4]);
  const [like, setLike] = useState(true);
  const f = 54 / (r * r);
  const gap = r * 58;
  const [a, b] = [180 - gap / 2, 180 + gap / 2];
  const L = f * 2;
  const out = like ? 1 : -1;
  return (
    <Scene
      ref={ref} h={170} label={`Two charges ${r.toFixed(1)} metres apart, ${like ? 'pushing' : 'pulling'} each other`}
      controls={<>
        <Pick label="Charges" value={like} options={[[true, 'Same sign'], [false, 'Opposite']]} onChange={setLike} />
        <Slider label="Distance r" value={r} min={1.2} max={4} step={0.1} show={`${r.toFixed(1)} m`} onChange={set} />
      </>}
      read={[`\\frc{F}=\\frac{9\\times10^9\\times2\\times10^{-6}\\times3\\times10^{-6}}{(${r.toFixed(1)})^2}=${sci(f)}\\times10^{-3}\\,\\text{N}`]}
      note={like ? 'Same signs push apart. Both arrows are always equal.' : 'Opposite signs pull together. Both arrows are always equal.'}
    >
      <Dash d={`M${a},128H${b}`} />
      <Say x={180} y={148} math size={15}>{`r = ${r.toFixed(1)} m`}</Say>
      <Arrow x={a - (like ? 16 : 0)} y={like ? 80 : 54} dx={-out * L} dy={0} c={C.force} w={3} />
      <Arrow x={b + (like ? 16 : 0)} y={like ? 80 : 106} dx={out * L} dy={0} c={C.force} w={3} />
      <Ball x={a} y={80} s={1} r={15} />
      <Ball x={b} y={80} s={like ? 1 : -1} r={15} />
      <Say x={a} y={30} math c={C.ink}>2 μC</Say>
      <Say x={b} y={30} math c={C.ink}>3 μC</Say>
    </Scene>
  );
}

const SETS = [[5, -1], [6, -2], [4, -4]];
const mc = (q) => `${q > 0 ? '+' : q < 0 ? '−' : ''}${Math.abs(q)} μC`;
const tone = (q) => (q > 0 ? C.pos : q < 0 ? C.neg : C.soft);
/** Two identical spheres touch, share, and part. */
export function Spheres() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const [set, pick] = useState(0);
  const [at, go] = useState(0);
  useEffect(() => {
    if (reduce) {
      go(2);
      return undefined;
    }
    let timers = [];
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      timers = [setTimeout(() => go(1), 900), setTimeout(() => go(2), 2600)];
      io.disconnect();
    }, { threshold: 0.5 });
    io.observe(ref.current);
    return () => { io.disconnect(); timers.forEach(clearTimeout); };
  }, [reduce]);
  const [a, b] = SETS[set];
  const q = (a + b) / 2;
  const [qa, qb] = at ? [q, q] : [a, b];
  const shift = at === 1 ? 52 : 0;
  return (
    <Scene
      ref={ref} h={170} label={['Two charged spheres apart', 'The spheres touch and share charge', 'The spheres are apart again with equal charge'][at]}
      controls={<>
        <Pick label="Start with" value={set} options={SETS.map(([x, y], i) => [i, `${x > 0 ? '+' : ''}${x}, ${y > 0 ? '+' : '−'}${Math.abs(y)}`])} onChange={(i) => { pick(i); go(0); }} />
        <button type="button" className="pl-btn" onClick={() => go((at + 1) % 3)}>{['Let them touch', 'Pull them apart', 'Start again'][at]}</button>
      </>}
      read={[at ? `q'=\\frac{${a}+(${b})}{2}=${q > 0 ? '+' : ''}${q}\\,\\mu\\text{C each}` : `q_1=\\pos{+${a}}\\,\\mu\\text{C}\\quad q_2=\\neg{${b}}\\,\\mu\\text{C}`]}
      note={['Two identical metal spheres.', 'Charge flows until both have the same.', q === 0 ? 'Equal and opposite charges leave nothing.' : 'Half of the total stays on each.'][at]}
    >
      {[[qa, 108, shift], [qb, 252, -shift]].map(([v, x, d], i) => (
        <g key={i} className="pl-move is-slow" style={{ transform: `translate(${d + (i ? 20 : -20)}px, 0)` }}>
          <circle cx={x} cy={78} r={40} fill={C.metal} />
          <circle cx={x} cy={78} r={40} fill={tone(v)} fillOpacity={0.12 + 0.05 * Math.abs(v)} stroke={tone(v)} strokeWidth={2} className="pl-tint" />
          <Say x={x} y={84} size={17} c={C.ink}>{mc(v)}</Say>
          <Say x={x} y={148}>{i ? 'Sphere 2' : 'Sphere 1'}</Say>
        </g>
      ))}
    </Scene>
  );
}

/** Two forces and the one that replaces them. */
export function AddForces() {
  const ref = useRef(null);
  const [deg, set] = useDial(ref, 90, [0, 180]);
  const th = (deg * Math.PI) / 180;
  const S = 24;
  const [ax, bx, by] = [3 * S, 4 * S * Math.cos(th), -4 * S * Math.sin(th)];
  const net = Math.sqrt(25 + 24 * Math.cos(th));
  const [ox, oy] = [134, 146];
  return (
    <Scene
      ref={ref} h={180} label={`Forces of 3 and 4 newtons at ${Math.round(deg)} degrees add to ${net.toFixed(1)} newtons`}
      controls={<Slider label="Angle between them" value={deg} min={0} max={180} step={1} show={`${Math.round(deg)}°`} onChange={set} />}
      read={[`\\frc{F}=\\sqrt{3^2+4^2+2(3)(4)\\cos${Math.round(deg)}^\\circ}=${net.toFixed(1)}\\,\\text{N}`]}
      note={deg < 3 ? 'Same direction: they add fully, 3 + 4 = 7.' : deg > 177 ? 'Opposite: they fight, 4 − 3 = 1.' : 'The net force is the diagonal.'}
    >
      <Dash d={`M${ox + ax},${oy}l${bx},${by}M${ox + bx},${oy + by}l${ax},0`} />
      <Arrow x={ox} y={oy} dx={ax} dy={0} c={C.soft} w={3} />
      <Arrow x={ox} y={oy} dx={bx} dy={by} c={C.soft} w={3} />
      <Arrow x={ox} y={oy} dx={ax + bx} dy={by} c={C.force} w={4} />
      <circle cx={ox} cy={oy} r={5} fill={C.ink} />
      <Say x={ox + ax - 14} y={oy + 20} c={C.ink}>3 N</Say>
      <Say x={ox + bx * 0.62 - 16 * Math.sin(th) + (deg > 160 ? 0 : -8)} y={oy + by * 0.62 + (deg > 160 ? 24 : deg < 20 ? -12 : 0)} c={C.ink}>4 N</Say>
    </Scene>
  );
}

const CORNER = { A: [-1, -1], B: [1, -1], C: [1, 1], D: [-1, 1] };
/** Four equal charges on a square, and what is left when one is taken away. */
export function Corners() {
  const ref = useRef(null);
  const [gone, set] = useState('B');
  const [cx, cy, h] = [180, 108, 70];
  return (
    <Scene
      ref={ref} h={216} label={gone === 'none' ? 'All four corners filled, field at the centre is zero' : `Corner ${gone} is empty, the field at the centre points to it`}
      controls={<Pick label="Take away" value={gone} options={[['none', 'None'], ['A', 'A'], ['B', 'B'], ['C', 'C'], ['D', 'D']]} onChange={set} />}
      read={[gone === 'none' ? '\\fld{E}_{\\text{centre}}=0' : `\\fld{E}_{\\text{centre}}=\\frac{kq}{r^2}\\ \\text{towards ${gone}}`]}
      note={gone === 'none' ? 'Every charge is cancelled by the one opposite.' : 'Its opposite charge has nobody left to cancel it.'}
    >
      <rect x={cx - h} y={cy - h} width={2 * h} height={2 * h} fill="none" stroke={C.line} strokeWidth={1.5} />
      {Object.entries(CORNER).map(([k, [x, y]]) => {
        const off = k === gone;
        const free = gone !== 'none' && CORNER[gone][0] === -x && CORNER[gone][1] === -y;
        return (
          <g key={k}>
            {off ? <circle cx={cx + x * h} cy={cy + y * h} r={13} fill={C.bg} stroke={C.soft} strokeDasharray="4 4" /> : <Ball x={cx + x * h} y={cy + y * h} s={1} r={13} />}
            <Say x={cx + x * (h + 27)} y={cy + y * h + 5} c={C.ink}>{k}</Say>
            {!off && <Arrow x={cx} y={cy} dx={-x * (free ? 46 : 30)} dy={-y * (free ? 46 : 30)} w={free ? 4 : 2} o={free ? 1 : 0.45} />}
          </g>
        );
      })}
      <circle cx={cx} cy={cy} r={4} fill={C.ink} />
    </Scene>
  );
}

/** The same field pushes one charge and pulls the other. */
export function TestCharge() {
  const ref = useRef(null);
  const t = useClock(ref, 0.9);
  const [s, set] = useState(1);
  const k = Math.min(1, ((t % 2.6) / 2));
  const x = 180 + s * 118 * k * k;
  return (
    <Scene
      ref={ref} h={170} label={s > 0 ? 'A positive charge speeds up along the field' : 'An electron speeds up against the field'}
      controls={<Pick label="Put in" value={s} options={[[1, 'Positive charge'], [-1, 'Electron']]} onChange={set} />}
      read={[s > 0 ? '\\frc{\\vec{F}}=+q\\,\\fld{\\vec{E}}\\quad\\text{along}\\ \\fld{\\vec{E}}' : '\\frc{\\vec{F}}=-e\\,\\fld{\\vec{E}}\\quad\\text{opposite to}\\ \\fld{\\vec{E}}']}
    >
      {[26, 62, 98, 134].map((y) => <g key={y}><Arrow x={16} y={y + 6} dx={328} dy={0} w={1.4} o={0.55} /></g>)}
      <Say x={336} y={22} math size={17} c={C.field}>E</Say>
      <Arrow x={x} y={86} dx={s * 46} dy={0} c={C.force} w={3.4} />
      <Ball x={x} y={86} s={s} r={13} />
      <Say x={x + s * 30} y={72} math size={16} c={C.force}>F</Say>
    </Scene>
  );
}

/** From one electron to a microcoulomb: the steps are there, but far too small to see. */
export function Quantised() {
  const ref = useRef(null);
  const [z, set] = useDial(ref, 0.7, [12.8]);
  const n = z < 3 ? Math.max(1, Math.round(10 ** z)) : 10 ** z;
  const shown = Math.min(120, Math.round(n));
  const [x0, y0, w, h] = [40, 156, 296, 128];
  let d = `M${x0},${y0}`;
  for (let i = 1; i <= shown; i += 1) d += `V${y0 - (h * i) / shown}H${x0 + (w * i) / shown}`;
  return (
    <Scene
      ref={ref} h={184} label="Charge rises in steps of e; with many electrons the steps are too small to see"
      controls={<Slider label="How many electrons" value={z} min={0.3} max={12.8} step={0.1} show={n < 1000 ? String(Math.round(n)) : n.toExponential(1).replace(/e\+?(\d+)/, (_, e) => ` × 10${[...e].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')}`)} onChange={set} />}
      read={[`q=ne=${sci(n * 1.6e-19)}\\,\\text{C}`, `\\text{one step}=\\frac{e}{q}=${sci(1 / n)}\\ \\text{of}\\ q`]}
      note={shown < 40 ? 'Charge climbs in steps of e. Nothing exists between them.' : 'The steps are still there. They are just too small to matter.'}
    >
      <path d={`M${x0},18V${y0}H346`} fill="none" stroke={C.soft} strokeWidth={1.3} />
      <path d={d} fill="none" stroke={C.pos} strokeWidth={2.6} strokeLinejoin="round" />
      <Say x={24} y={28} math size={16} c={C.ink}>q</Say>
      <Say x={318} y={176}>electrons</Say>
      {shown < 9 && <Say x={x0 + w / shown + 8} y={y0 - h / shown / 2 + 5} at="start" math size={16} c={C.pos}>e</Say>}
    </Scene>
  );
}

/** Speed changes the energy of an electron, never its charge. */
export function Frame() {
  const ref = useRef(null);
  const t = useClock(ref, 0.8);
  const [ride, set] = useState(false);
  const run = (t * 90) % 420;
  const x = ride ? 180 : run - 30;
  return (
    <Scene
      ref={ref} h={150} label={ride ? 'Seen while moving along with the electron, it stands still' : 'Seen from the ground, the electron moves'}
      controls={<Pick label="You are" value={ride} options={[[false, 'Standing still'], [true, 'Moving with it']]} onChange={set} />}
      read={['\\neg{q}=-1.6\\times10^{-19}\\,\\text{C}\\quad\\text{both times}', ride ? 'K=0' : 'K=\\frac{1}{2}mv^2']}
      note="Speed and energy depend on who is watching. Charge does not."
    >
      <path d="M0,116H360" stroke={C.line} strokeWidth={2} />
      {Array.from({ length: 9 }, (_, i) => {
        const px = ride ? ((i * 60 - run * 1) % 480 + 480) % 480 - 60 : i * 60 - 30;
        return <path key={i} d={`M${px},116l-10,14`} stroke={C.soft} strokeWidth={1.6} />;
      })}
      {!ride && <Arrow x={x + 16} y={78} dx={42} dy={0} c={C.soft} />}
      <Ball x={x} y={78} s={-1} r={15} />
      <Say x={x} y={48} math size={16} c={C.neg}>−e</Say>
    </Scene>
  );
}

/** Four sources, one slider: how quickly each field fades. */
export function Falloff() {
  const ref = useRef(null);
  const [r, set] = useDial(ref, 2, [1, 3]);
  const rows = [['Sheet', 0, '1'], ['Wire', 1, '1/r'], ['Charge', 2, '1/r²'], ['Dipole', 3, '1/r³']];
  return (
    <Scene
      ref={ref} h={186} label={`Fields at ${r.toFixed(1)} times the distance`}
      controls={<Slider label="Distance" value={r} min={1} max={3} step={0.05} show={`${r.toFixed(2).replace(/0$/, '')} × r₀`} onChange={set} />}
      note="All four start at 100 N/C. Only the sheet never fades."
    >
      {rows.map(([name, p, law], i) => {
        const v = 1 / r ** p;
        const y = 20 + i * 42;
        return (
          <g key={name}>
            <Say x={14} y={y + 17} at="start" c={C.ink}>{name}</Say>
            <Say x={14} y={y + 32} at="start" size={11.5} math>{law}</Say>
            <rect x={72} y={y} width={228} height={24} rx={4} fill={C.metal} />
            <rect x={72} y={y} width={228 * v} height={24} rx={4} fill={C.field} />
            <Say x={350} y={y + 17} at="end" c={C.ink}>{sci(100 * v)}</Say>
          </g>
        );
      })}
    </Scene>
  );
}

/** Shake one charge; the other feels nothing until the kink arrives. */
export function Wave() {
  const ref = useRef(null);
  const t = useClock(ref, 1.7);
  const T = t % 4.6;
  const bump = (u) => (u > 0 && u < 0.7 ? Math.sin((u / 0.7) * 2 * Math.PI) * 24 : 0);
  const [x0, x1, y0] = [40, 310, 82];
  const travel = 2.2;
  const pts = Array.from({ length: 91 }, (_, i) => {
    const x = x0 + ((x1 - x0) * i) / 90;
    return `${x.toFixed(1)},${(y0 + bump(T - 0.5 - (travel * i) / 90)).toFixed(1)}`;
  });
  const arrived = T > 0.5 + travel;
  return (
    <Scene
      ref={ref} h={170} label="A kink travels along the field line from the shaken charge to a second charge"
      read={['t=\\frac{3\\,\\text{m}}{3\\times10^8\\,\\text{m/s}}=10^{-8}\\,\\text{s}']}
      note={T < 0.5 ? 'Two charges, 3 m apart.' : arrived ? 'Now it feels the shake.' : 'The news travels at the speed of light. The other charge feels nothing yet.'}
    >
      <polyline points={pts.join(' ')} fill="none" stroke={C.field} strokeWidth={2.4} strokeLinejoin="round" />
      <Ball x={x0} y={y0 + bump(T - 0.5)} s={1} r={15} />
      <Ball x={x1} y={y0 + bump(T - 0.5 - travel)} s={1} r={15} />
      <Dash d={`M${x0},138H${x1}`} />
      <Say x={175} y={158}>3 m</Say>
      <Say x={x0} y={26}>Shaken</Say>
      <Say x={x1} y={26}>Waiting</Say>
    </Scene>
  );
}
