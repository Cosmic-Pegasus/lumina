import { useLayoutEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

const N = 120;

/**
 * The line you type on. It comes out of a drawn lens and runs to the edge of the screen like a tight string.
 * `pluck(x, by)` strikes it at x; `slack` lets it sag. Nothing runs while it is at rest.
 */
export default function useString({ boxRef, inputRef, pathRef, slack }) {
  const reduced = useReducedMotion();
  const st = useRef({ off: new Float32Array(N), vel: new Float32Array(N), raf: 0, sag: 0, x0: 0, x1: 1 });
  const wake = useRef(() => {});

  useLayoutEffect(() => {
    const s = st.current;
    const lens = { d: '', y: 0 };
    const measure = () => {
      const b = boxRef.current.getBoundingClientRect();
      const i = inputRef.current.getBoundingClientRect();
      const y = i.bottom - b.top + 2;
      const r = i.height * 0.27;
      const cx = i.left - b.left - r * 1.95;
      const cy = y - r * 1.75;
      const k = r * 0.707;
      s.x0 = i.left - b.left - 4;
      s.x1 = b.width + 8;
      lens.y = y;
      lens.d = `M${cx + k} ${cy + k}A${r} ${r} 0 1 0 ${cx + k - 0.1} ${cy + k + 0.1}C${cx + r * 1.05} ${cy + r * 1.1} ${s.x0 - r * 0.7} ${y} ${s.x0} ${y}`;
      boxRef.current.style.setProperty('--at', `${y}px`);
    };
    const paint = () => {
      let d = lens.d;
      for (let i = 1; i < N; i += 1) {
        const u = i / (N - 1);
        d += `L${(s.x0 + (s.x1 - s.x0) * u).toFixed(1)} ${(lens.y + s.off[i] + s.sag * Math.sin(Math.PI * u) ** 1.5).toFixed(1)}`;
      }
      pathRef.current.setAttribute('d', d);
    };
    const step = () => {
      const { off, vel } = s;
      const to = s.slack ? 30 : 0;
      s.sag += (to - s.sag) * 0.14;
      let energy = Math.abs(to - s.sag);
      for (let twice = 0; twice < 2; twice += 1) {
        for (let i = 1; i < N - 1; i += 1) vel[i] = (vel[i] + (off[i - 1] + off[i + 1] - 2 * off[i]) * 0.42 - off[i] * 0.012) * 0.972;
        for (let i = 1; i < N - 1; i += 1) off[i] += vel[i];
      }
      for (let i = 1; i < N - 1; i += 1) energy = Math.max(energy, Math.abs(off[i]), Math.abs(vel[i]) * 3);
      if (energy < 0.12) {
        off.fill(0);
        vel.fill(0);
        s.sag = to;
      }
      paint();
      s.raf = energy < 0.12 ? 0 : requestAnimationFrame(step);
    };
    wake.current = () => {
      if (reduced) {
        s.sag = s.slack ? 30 : 0;
        paint();
      } else if (!s.raf) s.raf = requestAnimationFrame(step);
    };
    const fit = () => {
      measure();
      paint();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(boxRef.current);
    ro.observe(inputRef.current);
    return () => {
      ro.disconnect();
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, [reduced, boxRef, inputRef, pathRef]);

  useLayoutEffect(() => {
    st.current.slack = slack;
    wake.current();
  }, [slack]);

  return useRef((x, by) => {
    if (reduced) return;
    const s = st.current;
    const at = ((x - s.x0) / (s.x1 - s.x0)) * (N - 1);
    for (let i = 1; i < N - 1; i += 1) s.vel[i] += by * Math.exp(-(((i - at) / 2.6) ** 2));
    wake.current();
  }).current;
}
