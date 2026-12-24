import React, { useEffect, useRef, useState } from 'react';
import { isCalm } from '../utils/motion';
import { play } from '../utils/sound';
import { draw, writeName } from './name';

const W = 210;
const BASE = 68;
const name = writeName(0, BASE, W, 10);
const end = name.pts[name.pts.length - 1];
const tail = [6, 12, 20].map((x, i) => [end[0] + x, BASE - (BASE - end[1]) * [0.42, 0.12, 0][i]]);
const NAME = draw([...name.pts, ...tail]);
const TAKE = 1400;

/** The line signs off at the foot of a page: in from the left, through the name, and out to the right, and the evening star sets in the V. */
export default function SiteName() {
  const root = useRef(null);
  const [seen, setSeen] = useState(isCalm);
  useEffect(() => {
    if (seen) return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setSeen(true);
      play('sign', { ms: TAKE, unasked: true });
    }, { threshold: 0.6 });
    io.observe(root.current);
    return () => io.disconnect();
  }, [seen]);
  return (
    <div ref={root} className={`fn ${seen ? 'is-seen' : ''}`} style={{ '--take': `${TAKE}ms` }} aria-hidden="true">
      <svg viewBox={`0 0 ${W + 20} 100`} width={W + 20} height="100">
        <path pathLength="1" d={NAME} />
        <path className="fn-star" d={name.marks[0].d} />
      </svg>
    </div>
  );
}
