import React, { useLayoutEffect, useMemo, useRef, useState } from 'react';

const { sin, cos, PI, min, max } = Math;
const TALL = [1, 0.66, 0.72, 0.96, 0.64, 0.74, 1, 0.68]; // tall and short letters, as in the site's own handwriting

/** One loop of joined-up writing for every step, each its own stroke but meeting the next. */
export function loops(n, w, h, tall = []) {
  const long = w / max(1, n);
  const base = h - 3;
  return Array.from({ length: n }, (_, k) => {
    const up = (h - 7) * (tall.includes(k) ? 1 : TALL[k % TALL.length] * 0.78);
    const wide = min(long, up * 1.6); // the loop itself; the line runs on flat to fill a wider step
    const lean = min(wide * 0.55, up * 0.42);
    const from = long * k + (long - wide) / 2;
    let d = `M${(long * k).toFixed(1)} ${base}`;
    for (let i = 0; i <= 26; i += 1) {
      const t = (i / 26) * PI * 2;
      const y = (up * (1 - cos(t))) / 2;
      d += `L${(from + (wide * i) / 26 + lean * sin(t) + y * 0.14).toFixed(1)} ${(base - y).toFixed(1)}`;
    }
    return `${d}L${(long * (k + 1)).toFixed(1)} ${base}`;
  });
}

/**
 * The chapter as a line of handwriting. Every step is a loop: written when the step is done, and written bit by bit
 * while the student is in it. `done` is a list of true and false, `now` the step being read, `part` how much of it is read.
 */
export default function Thread({ done, now = -1, part = 0, tall }) {
  const box = useRef(null);
  const [size, setSize] = useState(null);
  useLayoutEffect(() => {
    const look = () => setSize([box.current.clientWidth, box.current.clientHeight]);
    look();
    const watch = new ResizeObserver(look);
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  const strokes = useMemo(() => (size?.[0] ? loops(done.length, size[0], size[1], tall) : []), [size, done.length, tall]);
  return (
    <span ref={box} className="gd-thread" aria-hidden="true">
      <svg>
        <path className="gd-thread-all" d={strokes.join('')} />
        {strokes.map((d, k) => {
          const share = done[k] ? 1 : k === now ? part : 0;
          return <path key={k} d={d} pathLength="1" className={k === now ? 'is-now' : ''} style={{ strokeDashoffset: 1 - share, opacity: share ? 1 : 0 }} />;
        })}
      </svg>
    </span>
  );
}
