import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, TriangleAlert } from 'lucide-react';
import { marksText } from '../ChemistryV3/chemText';
import { EASE, Eq, Label, Note, Prose } from './MathBits';

const real = (s) => (s && !/^none\.?$/i.test(s) ? s : null);

/** Marks earned so far, half a mark at a time. */
export function Tally({ earned, total }) {
  const halves = Math.round(total * 2);
  const got = Math.round(earned * 2);
  return (
    <div className="mx-tally" role="status" aria-label={`${marksText(earned) || 'No marks'} of ${total} so far`}>
      <span className="mx-tally-pips" aria-hidden="true">
        {Array.from({ length: Math.ceil(total) }, (_, i) => (
          <i key={i}>
            <b className={got > i * 2 ? 'is-on' : ''} />
            {halves > i * 2 + 1 && <b className={got > i * 2 + 1 ? 'is-on' : ''} />}
          </i>
        ))}
      </span>
      <span>{earned >= total ? `All ${marksText(total)}` : `${(marksText(earned) || '0').replace(/ marks?/, '')} of ${marksText(total)}`}</span>
    </div>
  );
}

/**
 * The answer sheet. One line is written at a time, with the reason beside it. Older lines keep only the
 * maths, so the page never fills up with notes; tap any line to bring its reason back.
 */
export default function AnswerSheet({ steps, upto, total, answer, slip, lineRef }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(null);
  const count = Math.min(upto, steps.length);
  const done = upto > steps.length;
  useEffect(() => setOpen(null), [upto]);
  const now = open ?? (done ? -1 : count - 1);
  const earned = steps.slice(0, count).reduce((t, s) => t + (s.cbse_marks || 0), 0);
  const fresh = useRef(upto);
  useEffect(() => { fresh.current = upto; }, [upto]);

  // The page follows the pen: once the reason has opened, the new line and its reason sit above the bottom bar
  const sheet = useRef(null);
  const opened = useRef(false);
  useEffect(() => {
    const first = !opened.current;
    opened.current = true;
    if (first && upto > 1) return undefined; // a finished sheet opened again stays where it is
    const t = setTimeout(() => {
      const el = sheet.current?.querySelector(upto > steps.length ? '.mx-final' : 'ol > li:last-child');
      if (!el) return;
      const { top, bottom } = el.getBoundingClientRect();
      const by = Math.min(bottom - (window.innerHeight - 116), top - 120);
      if (by > 4) window.scrollBy({ top: by, behavior: reduce ? 'auto' : 'smooth' });
    }, reduce ? 60 : 780);
    return () => clearTimeout(t);
  }, [upto, steps.length, reduce]);

  return (
    <div className="mx-sheet" ref={sheet}>
      <div className="mx-sheet-top">
        <Label>Your answer sheet</Label>
        <Tally earned={earned} total={total} />
      </div>
      <ol>
        {steps.slice(0, count).map((s, i) => {
          const lit = i === now;
          const isNew = i === count - 1 && upto !== fresh.current;
          return (
            <li key={s.step_no ?? i} ref={(el) => lineRef?.(i, el)} className={lit ? 'is-now' : ''}>
              <button type="button" className="mx-line" aria-expanded={lit} onClick={() => setOpen(lit ? -1 : i)}>
                <span className="mx-line-n" aria-hidden="true">{i + 1}</span>
                <motion.span className="mx-line-ink" initial={isNew && !reduce ? { clipPath: 'inset(-6px 100% -6px 0)' } : false} animate={{ clipPath: 'inset(-6px 0% -6px 0)' }} transition={{ duration: 0.75, ease: [0.4, 0.1, 0.3, 1] }}>
                  <Eq latex={s.board_line_latex} />
                </motion.span>
                <span className="mx-line-m">{s.cbse_marks ? `+${marksText(s.cbse_marks).replace(/ marks?/, '')}` : ''}</span>
              </button>
              <AnimatePresence initial={false}>
                {lit && (
                  <motion.div
                    className="mx-why"
                    initial={reduce ? false : { opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={reduce ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    transition={{ duration: 0.3, ease: EASE, delay: isNew && !reduce ? 0.4 : 0 }}
                  >
                    <div className="mx-why-in">
                      <Prose text={s.why_this_move} />
                      {real(s.mark_bleed_alert) && <div className="mx-alert"><TriangleAlert size={15} aria-hidden="true" /><Prose text={s.mark_bleed_alert} /></div>}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          );
        })}
      </ol>
      {done && (
        <motion.div className="mx-final" ref={(el) => lineRef?.(steps.length, el)} initial={reduce ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.36, ease: EASE }}>
          <Label tone="good">Final answer</Label>
          <Eq latex={answer} size="big" />
        </motion.div>
      )}
      {done && slip && <Note label="The common slip" tone="warn">{slip}</Note>}
    </div>
  );
}

/** The same sheet with its own button, for the short parts of a case study. */
export function SelfSheet({ steps, total, answer }) {
  const [upto, setUpto] = useState(0);
  if (!upto) return <button type="button" className="mx-write" onClick={() => setUpto(1)}>Try it, then write the first line</button>;
  return (
    <div className="mx-stack">
      <AnswerSheet steps={steps} upto={upto} total={total} answer={answer} />
      {upto <= steps.length && (
        <button type="button" className="mx-write" onClick={() => setUpto(upto + 1)}>
          {upto < steps.length ? 'Write the next line' : 'Box the final answer'} <ArrowDown size={16} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
