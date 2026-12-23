import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Brain, HeartPulse, IndianRupee, Users } from 'lucide-react';
import { StageBar, lerp, part, useStages } from '../../MathsV3/visuals/Stages';
import { EASE, T } from '../PeBits';
import { fmt } from '../peText';

/* ── Inside the walls, outside the walls ──────────────────────────────── */

const HOUSES = [['a', 92, 92], ['b', 238, 92], ['c', 92, 196], ['d', 238, 196]];
const RIVALS = [[620, 104], [650, 142], [620, 180], [588, 142]];

export function Walls() {
  const { ref, s, stage, go } = useStages(3, 1500);
  const inplay = part(s, 0.4, 1);
  const pick = part(s, 1.05, 1.5);
  const out = part(s, 1.5, 2);
  const meet = part(s, 2.05, 2.8);
  return (
    <figure ref={ref} className="mx-fig pe-fig">
      <svg className="pe-scene" viewBox="0 0 700 284" role="img" aria-label="House teams play inside the school wall, then a chosen team goes out to meet another school">
        <rect className="pe-yard" x="24" y="24" width="288" height="236" rx="10" />
        <path className="pe-wall" pathLength="1" d="M312 118V34a10 10 0 0 0-10-10H34a10 10 0 0 0-10 10V250a10 10 0 0 0 10 10H302a10 10 0 0 0 10-10V166" strokeDasharray="1" strokeDashoffset={1 - part(s, 0, 0.6)} />
        <path className="pe-wall is-far" pathLength="1" d="M558 118V52H684V232H558V166" strokeDasharray="1" strokeDashoffset={1 - part(s, 1.2, 1.9)} />
        <ellipse className="pe-field" cx="435" cy="142" rx={100 * meet} ry={62 * meet} />
        {HOUSES.map(([tone, x, y], h) => [[-20, -14], [20, -14], [0, 20]].map(([dx, dy], i) => {
          const star = i === 2;
          const sway = 7 * Math.sin(s * 9 + h * 2 + i) * inplay * (1 - out);
          const [tx, ty] = [386 + (h % 2) * 38, 122 + Math.floor(h / 2) * 40];
          const px = star ? lerp(lerp(x + dx, 300, out), tx, meet) : x + dx;
          const py = star ? lerp(lerp(y + dy, 142 + (h - 1.5) * 8, out), ty, meet) : y + dy;
          return <circle key={`${h}${i}`} className={`pe-person tone-${tone} ${star && pick > 0.5 ? 'is-star' : ''}`} cx={px + sway} cy={py} r={star ? 13 + 3 * pick : 13} opacity={star ? 1 : 1 - 0.65 * pick} />;
        }))}
        {RIVALS.map(([x, y], i) => <circle key={i} className="pe-person tone-q" cx={lerp(x, 468 + (i % 2) * 32, meet)} cy={lerp(y, 122 + Math.floor(i / 2) * 40, meet)} r="14" opacity={part(s, 1.4, 1.9)} />)}
      </svg>
      <StageBar
        captions={[
          '\uE000Intramural\uE001 means within the walls. Four houses of one school play each other. Every student can join.',
          'The best from each house stand out. That is why intramurals are the selection base for the school team.',
          '\uE000Extramural\uE001 means outside the walls. The chosen team meets other schools, and now the aim is peak performance.',
        ]}
        stage={stage} go={go}
      />
    </figure>
  );
}

/* ── HSPE ─────────────────────────────────────────────────────────────── */

const ICON = [HeartPulse, Users, Brain, IndianRupee];
const parse = (b) => /^(\w):\s*(\w+)\s*\((.*)\)$/.exec(b).slice(1);

export function Benefits({ visual }) {
  const [open, setOpen] = useState([]);
  const list = visual.spec.top_strip_benefits.map(parse);
  return (
    <figure className="mx-fig pe-fig">
      <p className="pe-prompt" role="status">{open.length < 4 ? 'What does each letter stand for? Think first, then tap it.' : <><b>H, S, P, E.</b> Four benefits, four easy marks.</>}</p>
      <div className="pe-hspe">
        {list.map(([letter, name, text], i) => {
          const Icon = ICON[i];
          const on = open.includes(i);
          return (
            <button key={letter} type="button" className={`tone-${'abcd'[i]} ${on ? 'is-on' : ''}`} aria-expanded={on} onClick={() => setOpen(on ? open.filter((x) => x !== i) : [...open, i])}>
              <b>{letter}</b>
              <AnimatePresence initial={false}>
                {on && <motion.span initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.26, ease: EASE }}><strong><Icon size={17} aria-hidden="true" /> {name}</strong>{text.split(', ').map((x) => <em key={x}>{fmt(x)}</em>)}</motion.span>}
              </AnimatePresence>
            </button>
          );
        })}
      </div>
    </figure>
  );
}

/* ── Five programmes, five lanes ──────────────────────────────────────── */

export function Runs({ visual }) {
  const reduce = useReducedMotion();
  const { rows, top_strip_benefits: strip } = visual.spec;
  const [at, setAt] = useState(0);
  const names = strip.map((b) => parse(b)[1]);
  return (
    <figure className="mx-fig pe-fig">
      <p className="pe-prompt">Tap a lane. The clue word waits at the finish line.</p>
      <div className="pe-lanes">
        {rows.map((r, i) => {
          const on = i === at;
          const [purpose, clue, ...gives] = r.cells;
          return (
            <div key={r.label} className={`pe-lane ${on ? 'is-on' : ''}`}>
              <button type="button" aria-expanded={on} onClick={() => setAt(i)}>
                <motion.i initial={false} animate={{ left: on ? 'calc(100% - 40px)' : '0%' }} transition={reduce ? { duration: 0 } : { duration: on ? 0.75 : 0.35, ease: [0.4, 0, 0.2, 1] }}><b>{i + 1}</b></motion.i>
                <strong>{fmt(r.label)}</strong>
              </button>
              <AnimatePresence initial={false}>
                {on && (
                  <motion.div className="pe-lane-in" initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.32, ease: EASE }}>
                    <div>
                      <p className="pe-clue"><T plain>{fmt(clue)}</T></p>
                      <p className="mx-p"><T plain>{fmt(purpose)}</T></p>
                      <ul aria-label="Benefits">{names.map((x, k) => <li key={x} className={gives[k] ? 'is-yes' : ''}>{x}<span className="ev2-sr-only">{gives[k] ? ', yes' : ', not the main benefit'}</span></li>)}</ul>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>
    </figure>
  );
}
