import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Check, X } from 'lucide-react';
import { lerp } from '../../../maths/visuals/Stages';
import { EASE, Switch } from '../../PeBits';
import { Body, Still } from './Figure';
import { ILLS, POSES, SEATED, STRIDE, UPRIGHT, posesIn } from './poses';
import { blend, joints } from './rig';
import { useCalm } from '../../../../utils/motion';

/** Seconds since the picture came on screen. Stands still off screen and for people who ask for less motion. */
export function useClock() {
  const reduce = useCalm();
  const ref = useRef(null);
  const [t, setT] = useState(0.35);
  useEffect(() => {
    if (reduce) return undefined;
    let raf;
    let last;
    let sum = 0.35;
    const tick = (now) => {
      sum += last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      setT(sum);
      raf = requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(raf);
      last = undefined;
      if (e.isIntersecting) raf = requestAnimationFrame(tick);
    });
    io.observe(ref.current);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  }, [reduce]);
  return [ref, t];
}

/** Glides to a new value instead of jumping. */
function useGlide(to, ms = 700) {
  const reduce = useCalm();
  const now = useRef(to);
  const [v, setV] = useState(to);
  useEffect(() => {
    const from = now.current;
    if (reduce || from === to) { now.current = to; setV(to); return undefined; }
    let raf;
    let start;
    const tick = (t) => {
      start ??= t;
      const k = Math.min(1, (t - start) / ms);
      now.current = lerp(from, to, k * k * (3 - 2 * k));
      setV(now.current);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, ms, reduce]);
  return v;
}

/* ── Yoga slows the body, exercise speeds it up ───────────────────────── */

const METERS = { yoga: [['Breathing', 0.24, 'slow'], ['Body heat', 0.2, 'drops'], ['Catabolism', 0.12, 'arrested']], run: [['Breathing', 0.88, 'fast'], ['Body heat', 0.84, 'rises'], ['Catabolism', 0.9, 'promoted']] };

export function Slow() {
  const [mode, setMode] = useState('run');
  const [ref, t] = useClock();
  const heat = useGlide(mode === 'run' ? 1 : 0);
  const running = mode === 'run';
  const phase = (t * 5.2) % 4;
  const n = running ? blend(STRIDE[Math.floor(phase)], STRIDE[(Math.floor(phase) + 1) % 4], phase % 1) : SEATED;
  const j = joints(n);
  const pulse = (t / (running ? 0.8 : 4)) % 1;
  return (
    <figure ref={ref} className="mx-fig pe-fig yg-fig">
      <Switch label="What the body is doing" options={[['run', 'Exercise'], ['yoga', 'Yoga']]} value={mode} set={setMode} />
      <div className="yg-slow">
        <svg className="pe-scene yg-scene" viewBox="0 0 320 260" role="img" aria-label={running ? 'A person running, breathing fast' : 'A person sitting in Padmasana, breathing slowly'}>
          {[0, 0.5].map((d) => { const k = (pulse + d) % 1; return <circle key={d} className={running ? 'yg-ring is-hot' : 'yg-ring'} cx="160" cy={running ? 116 : 150} r={46 + 74 * k} opacity={(1 - k) * 0.5} />; })}
          <rect className="yg-mat" x="40" y="236" width="240" height="8" rx="4" />
          {running && [0, 1, 2, 3].map((i) => <path key={i} className="yg-dash" d={`M${300 - ((t * 260 + i * 80) % 320)} ${225 - i * 48}h34`} />)}
          <g transform={`translate(${running ? 160 : 146} ${236 - (running ? 5 * Math.abs(Math.sin(phase * Math.PI / 2)) : 0)}) scale(${running ? 0.9 : 1.24})`}><Body n={n} j={j} /></g>
        </svg>
        <dl className="yg-meters">
          {METERS[mode].map(([k, , word], i) => {
            const v = lerp(METERS.yoga[i][1], METERS.run[i][1], heat);
            return <div key={k}><dt>{k}</dt><dd><i><b style={{ width: `${v * 100}%`, background: `color-mix(in oklab, var(--c-a) ${heat * 100}%, var(--c-b))` }} /></i><span>{word}</span></dd></div>;
          })}
        </dl>
      </div>
      <p className="pe-prompt" role="status">{running ? <><b>Exercise</b> speeds up breathing and heat, and promotes catabolism, the breaking down of the body’s tissue.</> : <><b>Yoga</b> slows metabolism, cools the body and arrests catabolism.</>}</p>
    </figure>
  );
}

/* ── Five illnesses, each through a lens ──────────────────────────────── */

const SPOTS = { O: ['mid', 0, -20], D: ['mid', 5, -6], A: ['sh', 0, -14], H: ['sh', 9, -26], B: ['mid', 0, 4] };
const wave = (x) => 0.5 + 0.5 * Math.sin(x);

/** Each lens takes how ill the body is (0 well, 1 ill) and the time, and draws what changes. */
const LENS = {
  O: (v) => (
    <>
      <ellipse className="yg-l-skin" cx="110" cy="112" rx={62 + 32 * v} ry={50 + 30 * v} />
      <ellipse className="yg-l-fat" cx="110" cy="112" rx={56 + 32 * v} ry={44 + 30 * v} />
      <ellipse className="yg-l-flesh" cx="110" cy="112" rx="46" ry="34" />
      <text x="110" y="117" textAnchor="middle">organs</text>
      <text className="is-dark" x="110" y={156 + 14 * v} textAnchor="middle" opacity={v}>extra fat</text>
    </>
  ),
  D: (v, t) => {
    const sugar = Math.round(lerp(4, 15, v));
    return (
      <>
        <rect className="yg-l-vessel" x="-10" y="86" width="240" height="78" />
        <path className="yg-l-organ" d="M62 48q18-22 52-12t54 2q10 10-6 18-22 8-46 4T74 66q-20-2-12-18Z" />
        <text x="112" y="55" textAnchor="middle">pancreas</text>
        {Array.from({ length: sugar }, (_, i) => { const x = ((i * 53 + t * 26) % 236) - 8; return <rect key={i} className="yg-l-sugar" x={x} y={94 + ((i * 29) % 54)} width="11" height="11" rx="2" transform={`rotate(${i * 24} ${x + 5} ${100 + ((i * 29) % 54)})`} />; })}
        {Array.from({ length: 6 }, (_, i) => <circle key={i} className="yg-l-insulin" cx={56 + i * 22} cy={68 + ((t * 24 + i * 17) % 82)} r="4.5" opacity={i < Math.round(lerp(6, 1, v)) ? 1 : 0} />)}
        <text x="110" y="188" textAnchor="middle">{v > 0.5 ? 'high sugar' : 'enough insulin'}</text>
      </>
    );
  },
  A: (v, t) => {
    const r = lerp(56, 20, v) + 2 * wave(t * 2);
    return (
      <>
        <circle className="yg-l-flesh" cx="110" cy="106" r="82" />
        <circle className="yg-l-swell" cx="110" cy="106" r={r + lerp(8, 34, v)} />
        <circle className="yg-l-air" cx="110" cy="106" r={r} />
        {Array.from({ length: 9 }, (_, i) => { const a = i * 2.4 + t * 0.6; const d = (((i * 37) % 100) / 100) * Math.max(4, r - 8); return <circle key={i} className="yg-l-dot" cx={110 + Math.cos(a) * d} cy={106 + Math.sin(a) * d} r="4" opacity={i < Math.round(lerp(9, 3, v)) ? 1 : 0} />; })}
        <text className="is-dark" x="110" y="168" textAnchor="middle" opacity={v}>swollen wall</text>
      </>
    );
  },
  H: (v, t) => {
    const beat = Math.max(0, Math.sin(t * lerp(4, 7.5, v)));
    const gap = lerp(44, 30, v);
    const push = beat * lerp(3, 11, v);
    return (
      <>
        <path className="yg-l-flesh" d={`M-10 ${106 - gap - 22}Q110 ${106 - gap - 22 - push * 1.6} 230 ${106 - gap - 22}V${106 + gap + 22}Q110 ${106 + gap + 22 + push * 1.6} -10 ${106 + gap + 22}Z`} />
        <path className="yg-l-vessel" d={`M-10 ${106 - gap}Q110 ${106 - gap - push * 2} 230 ${106 - gap}V${106 + gap}Q110 ${106 + gap + push * 2} -10 ${106 + gap}Z`} />
        {Array.from({ length: 10 }, (_, i) => <ellipse key={i} className="yg-l-cell" cx={((i * 47 + t * lerp(34, 92, v)) % 250) - 14} cy={106 + (((i * 31) % 50) - 25) * (gap / 34)} rx="9" ry="6.5" />)}
        {[70, 150].map((x) => <g key={x} className="yg-l-push" opacity={v * beat}><path d={`M${x} 92V${74 - push}m-6 7l6-7 6 7`} /><path d={`M${x} 120V${138 + push}m-6 -7l6 7 6-7`} /></g>)}
      </>
    );
  },
  B: (v, t) => (
    <>
      {[0, 1, 2, 3, 4].map((i) => {
        const x = 104 + Math.sin(i * 0.9) * 8 + v * (i === 2 ? 9 : 0);
        const y = 26 + i * 38;
        const sore = i === 2 || i === 3;
        return (
          <g key={i}>
            {i < 4 && <rect className={sore && i === 2 ? 'yg-l-disc is-sore' : 'yg-l-disc'} style={sore && i === 2 ? { '--v': v } : undefined} x={x - 24} y={y + 25} width={50 + (i === 2 ? 14 * v : 0)} height={12 - (i === 2 ? 4 * v : 0)} rx="6" />}
            <path className="yg-l-bone" d={`M${x + 24} ${y + 8}l28 8-26 8Z`} />
            <rect className="yg-l-bone" x={x - 28} y={y} width="56" height="26" rx="8" />
          </g>
        );
      })}
      <circle className="yg-l-ache" cx="130" cy="134" r={18 + 12 * wave(t * 4)} opacity={v * 0.75} />
    </>
  ),
};

const NOTE = {
  O: ['Fat stays at a healthy level.', 'Too much body fat builds up, from inactivity, overeating and a sitting routine.'],
  D: ['The pancreas sends insulin, and sugar leaves the blood.', 'The body makes too little insulin, or cannot use it properly, so blood sugar stays high.'],
  A: ['Air moves freely through a wide airway.', 'The airways are inflamed and narrow. Breathing is hard and it wheezes.'],
  H: ['Blood pushes gently on the artery wall.', 'Blood pushes too hard on the artery wall, all the time. It is called the silent killer.'],
  B: ['Discs cushion the bones and joints move easily.', 'The spine aches and the joints are inflamed or stiff, so daily movement is limited.'],
};
const LONG = { ...ILLS, A: 'Bronchial asthma', B: 'Back pain and arthritis', D: 'Diabetes mellitus' };

export function Illnesses() {
  const [at, setAt] = useState('O');
  const [ill, setIll] = useState(true);
  const [ref, t] = useClock();
  const v = useGlide(ill ? 1 : 0);
  const j = joints(UPRIGHT);
  const [on, ox, oy] = SPOTS[at];
  const spot = [92 + (j[on][0] + ox) * 1.02, 262 - (j[on][1] + oy) * 1.02];
  return (
    <figure ref={ref} className="mx-fig pe-fig yg-fig">
      <div className="mx-tabs" role="group" aria-label="Choose an illness">{Object.keys(ILLS).map((c) => <button key={c} type="button" aria-pressed={c === at} onClick={() => { setAt(c); setIll(true); }}>{LONG[c]}</button>)}</div>
      <svg className="pe-scene yg-scene yg-lens" viewBox="0 0 460 286" role="img" aria-label={`${LONG[at]}. ${NOTE[at][ill ? 1 : 0]}`}>
        <defs><clipPath id="yg-lens"><circle cx="110" cy="106" r="104" /></clipPath></defs>
        <rect className="yg-mat" x="32" y="262" width="120" height="8" rx="4" />
        <g transform="translate(92 262) scale(1.02)"><Body n={UPRIGHT} j={j} /></g>
        <motion.g initial={false} animate={{ x: spot[0], y: spot[1] }} transition={{ duration: 0.45, ease: EASE }}><circle className="yg-spot" r={11 + 3 * wave(t * 3)} /></motion.g>
        <motion.path className="yg-beam" initial={false} animate={{ d: `M${spot[0]} ${spot[1]}L254 52M${spot[0]} ${spot[1]}L254 230` }} transition={{ duration: 0.45, ease: EASE }} />
        <g transform="translate(212 36)">
          <circle className="yg-glass" cx="110" cy="106" r="106" />
          <g clipPath="url(#yg-lens)">{LENS[at](v, t)}</g>
          <circle className="yg-rim" cx="110" cy="106" r="106" />
        </g>
      </svg>
      <div className="yg-says"><p className="pe-prompt" role="status">{NOTE[at][ill ? 1 : 0]}</p><Switch label="Show the body" options={[['0', 'Healthy'], ['1', 'With the illness']]} value={ill ? '1' : '0'} set={(x) => setIll(x === '1')} /></div>
    </figure>
  );
}

/* ── Six poses that cover all five ────────────────────────────────────── */

const SIX = ['tadasana', 'ushtrasana', 'bhujangasana', 'gomukhasana', 'katichakrasana', 'dhanurasana'];

export function Picks() {
  const [ill, setIll] = useState('O');
  const [pose, setPose] = useState(null);
  const count = SIX.filter((id) => POSES[id].ills.includes(ill)).length;
  return (
    <figure className="mx-fig pe-fig yg-fig">
      <p className="pe-prompt">Choose an illness and the poses you can write light up. Or tap a pose to see every illness it covers.</p>
      <div className="mx-tabs" role="group" aria-label="Illness">
        {Object.entries(ILLS).map(([c, name]) => <button key={c} type="button" className={pose && POSES[pose].ills.includes(c) ? 'is-lit' : ''} aria-pressed={!pose && ill === c} onClick={() => { setIll(c); setPose(null); }}>{name}</button>)}
      </div>
      <div className="yg-six">
        {SIX.map((id) => {
          const yes = pose ? pose === id : POSES[id].ills.includes(ill);
          return (
            <motion.button key={id} type="button" aria-pressed={pose === id} className={yes ? 'is-yes' : ''} onClick={() => setPose(pose === id ? null : id)} animate={{ scale: yes ? 1 : 0.955 }} transition={{ duration: 0.28, ease: EASE }}>
              <Still pose={POSES[id]} />
              <span>{POSES[id].name}</span>
              {yes && !pose && <motion.i initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ duration: 0.24, ease: EASE }}><Check size={15} strokeWidth={3} aria-label="Yes" /></motion.i>}
            </motion.button>
          );
        })}
      </div>
      <p className="yg-verdict" role="status">{pose ? <><b>{POSES[pose].name}</b> covers {POSES[pose].ills.length} of the 5: {[...POSES[pose].ills].map((c) => ILLS[c]).join(', ')}.</> : <><b>{ILLS[ill]}</b>: {count} of these six are on the list.{count >= 4 ? ' That is a full “name any four” answer.' : ''}</>}</p>
    </figure>
  );
}

/* ── Who must not do which pose ───────────────────────────────────────── */

export function Avoid({ visual }) {
  const { rows } = visual.spec;
  const [at, setAt] = useState(0);
  const [bad, good] = rows[at].cells;
  const list = posesIn(bad);
  const words = (s) => s.split(/,\s*/).filter((x) => !posesIn(x).length && !/^most active|^backbends|^abdominal/i.test(x));
  return (
    <figure className="mx-fig pe-fig yg-fig">
      <div className="mx-tabs" role="group" aria-label="Choose a condition">{rows.map((r, i) => <button key={r.label} type="button" aria-pressed={i === at} onClick={() => setAt(i)}>{r.label.replace(/ \/ /g, ' or ')}</button>)}</div>
      {/^Most/.test(bad) && <p className="pe-prompt">Avoid most active twists, backbends and abdominal presses.</p>}
      <motion.ul key={at} className="yg-ban" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.28, ease: EASE }}>
        {list.map((id) => <li key={id}><Still pose={POSES[id]} /><span><X size={15} strokeWidth={3} aria-label="Avoid" /> {POSES[id].name}</span></li>)}
        {words(bad).map((x) => <li key={x} className="is-word"><span><X size={15} strokeWidth={3} aria-label="Avoid" /> {x}</span></li>)}
      </motion.ul>
      <p className="yg-safe"><Check size={17} strokeWidth={2.8} aria-hidden="true" /><span><b>Safe instead:</b> {good}</span></p>
    </figure>
  );
}

/** pose id → the conditions the safety table bans it for */
export const bans = (visual) => (visual?.spec.rows || []).reduce((out, r) => {
  posesIn(r.cells[0]).forEach((id) => { out[id] = [...(out[id] || []), r.label.replace(/ \/ /g, ' or ')]; });
  return out;
}, {});
