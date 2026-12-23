import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import { BOX, DETAILS, pointsOf, warmLines } from './lines';

const LEAD = 34;
const LEVEL = 6;
const BODY = 210;
const TAIL = 22;
const N = LEAD + BODY + TAIL;
const smooth = (t) => t * t * (3 - 2 * t);
const ease = (t) => 1 - (1 - t) ** 3;

/**
 * The one line. It comes in from the left edge of the screen, underlines the chosen subject,
 * draws that subject's picture in the space of `figRef`, and leaves on the right.
 * With `holdRef`, the line stays level until it has passed that block of text.
 * Moving a pointer across it plucks it like a string. Nothing runs while it is at rest.
 */
export default function LineStage({ subject, stageRef, figRef, wordRef, holdRef }) {
  const reduced = useReducedMotion();
  const svg = useRef(null);
  const line = useRef(null);
  const details = useRef(null);
  const state = useRef({ now: null, target: null, off: new Float32Array(N), vel: new Float32Array(N), raf: 0, start: 0, from: null });

  useEffect(() => (wordRef ? warmLines(BODY) : undefined), [wordRef]);

  useEffect(() => {
    const st = state.current;
    const stage = stageRef.current;

    const aim = () => {
      if (!figRef.current || !svg.current) return false; // the page has gone
      const s = stage.getBoundingClientRect();
      const f = figRef.current.getBoundingClientRect();
      if (!s.width || !f.width) return false;
      const k = Math.min(f.width / BOX.w, f.height / BOX.h);
      const ox = f.left - s.left + (f.width - BOX.w * k) / 2;
      const oy = f.top - s.top + (f.height - BOX.h * k) / 2;
      const body = pointsOf(subject, BODY).map(([x, y]) => [ox + x * k, oy + y * k]);
      let word = wordRef?.current?.offsetParent ? wordRef.current.getBoundingClientRect() : null;
      if (word && word.right > f.left) word = null; // stacked layout: the picture sits below the word
      const [bx, by] = body[0];
      const wx = word ? Math.max(word.right, holdRef?.current?.getBoundingClientRect().right || 0) - s.left + 6 : 0;
      const wy = word ? word.bottom - s.top - 1 : by;
      const pts = [];
      for (let i = 0; i < LEAD; i += 1) {
        // a few points for the level part, the rest for the curve, so it stays smooth
        const x = wx && i <= LEVEL ? (wx * i) / LEVEL : wx ? wx + ((bx - wx) * (i - LEVEL)) / (LEAD - LEVEL) : (bx * i) / LEAD;
        pts.push([x, x <= wx ? wy : wy + (by - wy) * smooth((x - wx) / Math.max(1, bx - wx))]);
      }
      pts.push(...body);
      const [ex, ey] = body[BODY - 1];
      for (let i = 1; i <= TAIL; i += 1) pts.push([ex + ((s.width + 4 - ex) * i) / TAIL, ey]);
      svg.current.setAttribute('viewBox', `0 0 ${s.width} ${s.height}`);
      details.current.setAttribute('transform', `translate(${ox} ${oy}) scale(${k})`);
      st.target = pts;
      return true;
    };

    const paint = () => {
      let d = '';
      for (let i = 0; i < N; i += 1) d += `${i ? 'L' : 'M'}${st.now[i][0].toFixed(1)} ${(st.now[i][1] + st.off[i]).toFixed(1)}`;
      line.current.setAttribute('d', d);
    };

    const tick = (t) => {
      let busy = false;
      if (st.from) {
        const past = t - st.start;
        st.now = st.target.map(([x, y], i) => {
          const p = Math.min(1, Math.max(0, (past - (i / N) * 260) / 520));
          if (p < 1) busy = true;
          const e = ease(p);
          return [st.from[i][0] + (x - st.from[i][0]) * e, st.from[i][1] + (y - st.from[i][1]) * e];
        });
        if (!busy) st.from = null;
      }
      const { off, vel } = st;
      let energy = 0;
      for (let i = 1; i < N - 1; i += 1) vel[i] = (vel[i] + (off[i - 1] + off[i + 1] - 2 * off[i]) * 0.32 - off[i] * 0.05) * 0.93;
      for (let i = 1; i < N - 1; i += 1) {
        off[i] += vel[i];
        energy = Math.max(energy, Math.abs(off[i]), Math.abs(vel[i]));
      }
      if (energy > 0.08) busy = true;
      else off.fill(0);
      paint();
      st.raf = busy ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
      if (!st.raf) st.raf = requestAnimationFrame(tick);
    };

    const settle = () => {
      if (!aim()) return;
      st.from = null;
      st.now = st.target;
      paint();
    };

    if (st.now && !reduced && aim()) {
      st.from = st.now;
      st.start = performance.now();
      wake();
    } else settle();

    let w = stage.offsetWidth;
    const ro = new ResizeObserver(() => {
      if (stage.offsetWidth === w && st.from) return;
      w = stage.offsetWidth;
      settle();
    });
    ro.observe(stage);
    document.fonts?.ready.then(() => !st.from && settle());

    let last = null;
    const pluck = (e) => {
      const s = stage.getBoundingClientRect();
      const x = e.clientX - s.left;
      const y = e.clientY - s.top;
      const dy = last ? Math.max(-22, Math.min(22, y - last)) : 0;
      last = y;
      if (!dy || !st.now) return;
      let hit = false;
      for (let i = 1; i < N - 1; i += 1) {
        const gap = (st.now[i][0] - x) ** 2 + (st.now[i][1] + st.off[i] - y) ** 2;
        if (gap < 3600) {
          st.vel[i] += dy * 0.16 * Math.exp(-gap / 900);
          hit = true;
        }
      }
      if (hit) wake();
    };
    if (!reduced) stage.addEventListener('pointermove', pluck, { passive: true });

    return () => {
      ro.disconnect();
      stage.removeEventListener('pointermove', pluck);
      cancelAnimationFrame(st.raf);
      st.raf = 0;
    };
  }, [subject, reduced, stageRef, figRef, wordRef, holdRef]);

  return (
    <svg ref={svg} className="ln" aria-hidden="true">
      <g ref={details}>
        <g key={subject} className="ln-details">
          {DETAILS[subject].map((d) => <path key={d} d={d} vectorEffect="non-scaling-stroke" />)}
        </g>
      </g>
      <path ref={line} pathLength="1" className="ln-line" />
    </svg>
  );
}
