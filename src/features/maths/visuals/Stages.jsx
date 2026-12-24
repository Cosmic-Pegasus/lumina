import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { T } from '../MathBits';

/** How far through its own stretch something is: 0 before a, 1 after b, smooth between. */
export const part = (s, a, b) => {
  const k = Math.min(1, Math.max(0, (s - a) / (b - a)));
  return k * k * (3 - 2 * k);
};
export const lerp = (a, b, k) => a + (b - a) * k;

/** On a guided page the main button moves the picture on, and the captions are written beside it: { stage }. `ms` slows every stage to a breath of that length. */
export const Driven = createContext(null);

/**
 * One number runs every picture: `s` goes 0 → 1 while the first caption plays, 1 → 2 for the second, and so on.
 * A picture is a pure function of s, so it can be stepped, replayed or shown finished.
 */
export function useStages(count, ms = 1300) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const now = useRef(0);
  const [s, setS] = useState(0);
  const [stage, setStage] = useState(-1);
  const { stage: driven, ms: slow } = useContext(Driven) || {};
  const long = slow || ms;

  useEffect(() => { if (driven !== undefined) setStage(driven); }, [driven]);

  useEffect(() => {
    if (driven !== undefined) return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) {
        setStage((x) => Math.max(x, 0));
        io.disconnect();
      }
    }, { threshold: 0.35 });
    io.observe(ref.current);
    return () => io.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (stage < 0) return undefined;
    const to = stage + 1;
    if (reduce) {
      now.current = to;
      setS(to);
      return undefined;
    }
    const from = now.current >= to ? to - 1 : now.current;
    let raf;
    let start;
    const tick = (t) => {
      start ??= t;
      const k = Math.min(1, (t - start) / (long * (to - from)));
      now.current = from + (to - from) * k;
      setS(now.current);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [stage, reduce, long]);

  const go = useCallback((n) => {
    if (n === 0) now.current = 0;
    setStage(n);
  }, []);
  return { ref, s, stage: Math.max(stage, 0), go, last: stage >= count - 1 };
}

/** Caption, progress and one button. The caption box keeps the height of its longest line. */
export function StageBar({ captions, stage, go }) {
  const n = captions.length;
  const last = stage >= n - 1;
  const driven = useContext(Driven);
  return (
    <div className={`mx-stage ${driven ? `is-driven ${driven.stage < n - 1 ? 'is-going' : ''}` : ''}`}>
      <div className="mx-stage-says" aria-live="polite">
        {captions.map((c, i) => <p key={i} className={i === stage ? 'is-on' : ''} aria-hidden={i !== stage}><T>{c}</T></p>)}
      </div>
      {n > 1 && (
        <div className="mx-stage-go">
          <div className="mx-stage-dots" role="group" aria-label="Parts of this picture">
            {captions.map((_, i) => <button key={i} type="button" aria-label={`Part ${i + 1} of ${n}`} aria-current={i === stage ? 'step' : undefined} className={i <= stage ? 'is-on' : ''} onClick={() => go(i)} />)}
          </div>
          <button type="button" className="mx-stage-next" onClick={() => go(last ? 0 : stage + 1)}>
            {last ? <><RotateCcw size={15} aria-hidden="true" /> Play again</> : <>Next part <ArrowRight size={15} aria-hidden="true" /></>}
          </button>
        </div>
      )}
    </div>
  );
}
