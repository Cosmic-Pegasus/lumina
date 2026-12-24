/** Pictures made of maths itself: one line turning into the next, an order to choose by, and a grid of results that look alike. */
import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useCalm } from '../../../utils/motion';
import { T } from '../MathBits';
import { Line } from '../Pieces';
import { StageBar, useStages } from './Stages';

const EASE = [0.22, 1, 0.36, 1];

/** One expression, changing in place. The line it came from stays above it, small, so the change can be seen. */
export function Rewrite({ visual }) {
  const reduce = useCalm();
  const { frames_latex: frames, alone } = visual.params;
  const { ref, stage, go } = useStages(visual.build_up_stages.length, 500);
  const at = Math.min(stage, frames.length - 1);
  return (
    <figure ref={ref} className="mx-fig">
      <div className="mx-rewrite">
        {!alone && <div className="mx-rewrite-was">{at > 0 && <Line key={at} latex={frames[at - 1]} />}</div>}
        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={at} className="mx-rewrite-now" initial={reduce ? false : { opacity: 0, y: 22 }} animate={{ opacity: 1, y: 0 }} exit={reduce ? { opacity: 0 } : { opacity: 0, y: -16 }} transition={{ duration: 0.26, ease: EASE }}>
            <Line latex={frames[at]} size="hero" />
          </motion.div>
        </AnimatePresence>
      </div>
      <StageBar captions={visual.build_up_stages} stage={stage} go={go} />
    </figure>
  );
}

/** Rungs in order. Each later stage puts one question on the ladder: the higher rung is taken first. */
export function Ladder({ visual }) {
  const { rungs, tries = [], first = 'first', second = 'second' } = visual.params;
  const { ref, stage, go } = useStages(visual.build_up_stages.length, 700);
  const now = tries[stage - 1];
  return (
    <figure ref={ref} className="mx-fig mx-ladder">
      <div className="mx-ladder-q">{now && <Line key={stage} latex={now.question_latex} size="big" />}</div>
      <ol>
        {rungs.map((r, i) => {
          const role = now ? (i === now.first ? 'is-first' : i === now.second ? 'is-second' : 'is-off') : '';
          return (
            <li key={r.name} className={role} style={{ '--i': i }}>
              <b><T>{r.name}</T></b>
              <Line latex={r.example_latex} />
              <em><T>{role === 'is-first' ? first : role === 'is-second' ? second : ''}</T></em>
            </li>
          );
        })}
      </ol>
      <StageBar captions={visual.build_up_stages} stage={stage} go={go} />
    </figure>
  );
}

/** Questions that look alike, side by side. Tap one to see its answer; colour shows which answers belong together. */
export function ResultGrid({ visual }) {
  const { cols, rows, light = [] } = visual.params;
  const { ref, stage, go } = useStages(visual.build_up_stages.length, 600);
  const [open, setOpen] = useState([0, 0]);
  const cell = rows[open[0]].cells[open[1]];
  const lit = light[stage];
  return (
    <figure ref={ref} className="mx-fig mx-results">
      <div className="mx-results-grid" style={{ '--cols': cols.length }}>
        <span />
        {cols.map((c) => <span key={c} className="mx-results-col"><T>{c}</T></span>)}
        {rows.map((r, i) => (
          <React.Fragment key={r.label_latex}>
            <span className="mx-results-row"><Line latex={r.label_latex} /></span>
            {r.cells.map((x, k) => (
              <button key={k} type="button" aria-pressed={open[0] === i && open[1] === k} className={`tone-${x.tone || 'a'} ${lit && lit !== x.tone ? 'is-off' : ''}`} onClick={() => setOpen([i, k])}><Line latex={x.question_latex} /></button>
            ))}
          </React.Fragment>
        ))}
      </div>
      <div className={`mx-results-a tone-${cell.tone || 'a'}`} aria-live="polite"><Line key={open.join()} latex={cell.answer_latex} size="big" /></div>
      <StageBar captions={visual.build_up_stages} stage={stage} go={go} />
    </figure>
  );
}
