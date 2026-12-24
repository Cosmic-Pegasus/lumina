import React, { useLayoutEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { H, W, clamp, ease, mixAt } from './draw';
import { sceneFor } from './scenes';
import './drawing.css';

const STILL_AT = 1.7; // the moment shown when motion is turned off

const point = ([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** Path data for a set of strokes, each drawn only up to a share `p` of its length. */
function path(strokes, p) {
  if (p <= 0) return '';
  return strokes
    .map((pts) => {
      if (p >= 1) return `M${pts.map(point).join('L')}`;
      const end = (pts.length - 1) * p;
      const i = Math.floor(end);
      return `M${[...pts.slice(0, i + 1), mixAt(pts[i], pts[i + 1], end - i)].map(point).join('L')}`;
    })
    .join('');
}

/**
 * The moving drawing of a chapter (or, with no `id`, of its subject). It draws itself after `wait` seconds, over `take`
 * seconds, then keeps moving while it is `awake`. Moving a pointer across it winds it forwards or back.
 */
export default function Drawing({ subject, id, wait = 0.5, take = 2.2, awake = true, className = '' }) {
  const still = useReducedMotion();
  const bold = useRef(null);
  const fine = useRef(null);
  const dots = useRef(null);
  const wound = useRef(0);
  const last = useRef(null);
  const moves = useRef(awake);
  const wake = useRef(null);

  // a layout effect, so the loop has stopped before the drawing is taken away
  useLayoutEffect(() => {
    const scene = sceneFor(subject, id);
    const paint = (t, p) => {
      const s = scene(t);
      bold.current.setAttribute('d', path(s.bold, ease(p)));
      fine.current.setAttribute('d', path(s.fine, ease(p * 1.3 - 0.3)));
      dots.current.setAttribute('d', s.dots.slice(0, Math.ceil(s.dots.length * clamp(p * 3 - 2))).map((d) => `M${point(d)}h.01`).join(''));
    };
    if (still) {
      paint(STILL_AT, 1);
      return undefined;
    }
    let raf = 0;
    let past = null;
    let t = 0;
    let shown = 0;
    const step = (now) => {
      t += past === null ? 0 : Math.min(0.1, (now - past) / 1000);
      past = now;
      shown += (wound.current - shown) * 0.12;
      // kept above zero, so winding back never runs out of drawing
      paint(600 + t + shown, clamp((t - wait) / take));
      const rests = !moves.current && t > wait + take;
      raf = rests ? 0 : requestAnimationFrame(step);
      if (rests) past = null;
    };
    wake.current = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };
    wake.current();
    return () => {
      wake.current = null;
      cancelAnimationFrame(raf);
    };
  }, [subject, id, still, wait, take]);

  useLayoutEffect(() => {
    moves.current = awake;
    if (awake) wake.current?.();
  }, [awake]);

  const wind = (e) => {
    if (last.current !== null) wound.current += Math.max(-40, Math.min(40, e.clientX - last.current)) * 0.012;
    last.current = e.clientX;
  };
  const release = () => {
    last.current = null;
  };

  return (
    <svg className={`dw ${className}`} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax meet" aria-hidden="true" onPointerMove={wind} onPointerLeave={release} onPointerUp={release}>
      <path ref={fine} className="dw-fine" />
      <path ref={bold} className="dw-bold" />
      <path ref={dots} className="dw-dots" />
    </svg>
  );
}
