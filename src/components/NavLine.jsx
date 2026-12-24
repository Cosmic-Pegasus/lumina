import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { smooth, write } from './journey/letters';
import { isCalm } from '../utils/motion';

const { abs, sin, cos, exp, max, min, PI } = Math;
const N = 121; // points in a picture
const n1 = (v) => v.toFixed(1);
/** The first letter of the name. It stands on the line: the pen goes up each arm of the V and comes back the same way. */
const V = [1.34, [[0, 0], [0.5, 0], [0.5, 0], [0.24, 1.05], [0, 2.1], [0, 2.1], [0.24, 1.05], [0.5, 0], [0.5, 0], [0.8, 1.05], [1.16, 2.1], [1.16, 2.1], [0.8, 1.05], [0.5, 0], [0.5, 0], [0.9, 0], [1.34, 0.16]]];
const draw = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${n1(x)} ${n1(y)}`).join('');

/** The same points, spaced evenly along the way, so one picture can turn into another. */
function evenly(pts) {
  const at = [0];
  for (let i = 1; i < pts.length; i += 1) at.push(at[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  let k = 1;
  return Array.from({ length: N }, (_, i) => {
    const want = (at[at.length - 1] * i) / (N - 1);
    while (k < pts.length - 1 && at[k] < want) k += 1;
    const u = min(1, max(0, (want - at[k - 1]) / (at[k] - at[k - 1] || 1)));
    return [pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * u, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * u];
  });
}
const along = (f, n = 240) => evenly(Array.from({ length: n + 1 }, (_, i) => f(i / n)));

/** What the line turns into under each link: 60 wide, starting and ending on the line, up is minus. */
const PICTURES = {
  english: along((u) => [60 * u + 4.6 * sin(u * 8 * PI) * sin(PI * u) ** 0.4, -5 * (1 - cos(u * 8 * PI)) * (0.72 + 0.28 * cos(u * 5))]),
  physics: along((u) => [60 * u, 8.5 * exp(-(((u - 0.5) / 0.21) ** 2)) * sin((u - 0.5) * 10 * PI)]),
  chemistry: evenly([[0, 0], [8, -5], [16, 0], [23, 0], [26.5, -7], [33.5, -7], [37, 0], [33.5, 7], [26.5, 7], [23, 0], [26.5, -7], [33.5, -7], [37, 0], [44, 0], [52, -5], [60, 0]]),
  mathematics: evenly(smooth([[0, 0], [6, 1], [10, 7], [14, 6], [17, -6], [21, -8.5], [24, -5], [29, 3], [36, 4], [44, -4], [51, -5], [60, 0]], 10)),
  'physical-education': along((u) => {
    const x = 60 * u;
    const [from, wide, high] = [[0, 24, 9.5], [24, 17, 6.4], [41, 11, 4.4], [52, 8, 1.8]].find(([a, b]) => x <= a + b) || [52, 8, 0];
    const v = (x - from) / wide;
    return [x, -4 * high * v * (1 - v)];
  }),
  all: along((u) => [60 * u + 15 * sin(u * 2 * PI), -4.8 * (1 - cos(u * 2 * PI))]),
};
const FLAT = along((u) => [60 * u, 0], 8);

/**
 * The line of the site bar. It comes in from the edge of the screen, writes the name of the site, runs under the subjects
 * and ends as the lens of the search. Under the link in use, or the one a pointer is on, it becomes that subject's picture.
 * `aim` is that link's id. Nothing runs while it is at rest.
 */
export default function NavLine({ aim, pathname }) {
  const [at, setAt] = useState(null);
  const svg = useRef(null);
  const run = useRef(null);
  const st = useRef({ raf: 0, x: null, v: 0, up: 0, from: FLAT, to: FLAT, now: FLAT, turn: 1 });

  useLayoutEffect(() => {
    const bar = svg.current.parentNode;
    const fit = () => {
      const box = (s) => bar.querySelector(s)?.getBoundingClientRect();
      const logo = box('.nv-logo');
      const find = box('.nv-search');
      if (!logo?.width) return;
      const line = logo.bottom - 1;
      const high = logo.width / 7;
      const got = write([V, ...'esper'], logo.left, line, logo.width, high, 8);
      const last = got.pts[got.pts.length - 1];
      const tail = Array.from({ length: 12 }, (_, i) => [last[0] + (i + 1) * 2, line - (line - last[1]) * exp(-(i + 1) * 0.42)]);
      const name = [[-4, line], [logo.left * 0.6, line], [logo.left * 0.86, line - 0.3], ...got.pts, ...tail];
      const word = find.width > 60;
      const r = word ? 8 : 8.5;
      const cx = word ? find.right - r - 2 : find.left + find.width / 2 + 2;
      const cy = find.top + find.height / 2 - 1;
      const k = r * 0.707;
      const end = word ? find.left - 4 : cx - 30;
      const lens = `M${n1(end)} ${n1(line)}H${n1(cx - k - 12)}C${n1(cx - k - 6)} ${n1(line)} ${n1(cx - k - 5)} ${n1(cy + k + 5)} ${n1(cx - k)} ${n1(cy + k)}A${r} ${r} 0 1 1 ${n1(cx - k + 0.1)} ${n1(cy + k + 0.1)}`;
      const links = {};
      bar.querySelectorAll('.nv-links a').forEach((a) => {
        const b = a.getBoundingClientRect();
        if (b.width) links[a.dataset.subject || 'all'] = b.left + b.width / 2;
      });
      setAt({ line, name: draw(name), dots: got.marks.map((m) => m.d), start: name[name.length - 1][0], end, lens, links });
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(bar);
    document.fonts?.ready.then(() => svg.current && fit());
    return () => ro.disconnect();
  }, [pathname]);

  useEffect(() => {
    if (!at) return undefined;
    const s = st.current;
    const goal = at.links[aim];
    const shape = goal === undefined ? null : PICTURES[aim];
    if (goal !== undefined && (s.x === null || s.up < 0.05)) s.x = goal; // grows where it is wanted, and slides only from link to link
    if (shape && s.to !== shape) Object.assign(s, { from: s.now, to: shape, turn: 0 });
    const paint = () => {
      const x0 = (s.x ?? 0) - 30;
      const pts = s.up > 0.004 ? s.now.map(([x, y]) => [x0 + x, at.line + y * s.up]) : [];
      run.current?.setAttribute('d', `M${n1(at.start)} ${n1(at.line)}${pts.map(([x, y]) => `L${n1(x)} ${n1(y)}`).join('')}L${n1(at.end)} ${n1(at.line)}`);
    };
    let last = 0;
    const step = (t) => {
      const dt = min(0.032, last ? (t - last) / 1000 : 0.016);
      last = t;
      const want = shape ? 1 : 0;
      if (goal !== undefined) {
        s.v += ((goal - s.x) * 210 - s.v * 25) * dt;
        s.x += s.v * dt;
      }
      s.up += (want - s.up) * (1 - exp(-dt * 11));
      s.turn = min(1, s.turn + dt / 0.36);
      const e = 1 - (1 - s.turn) ** 3;
      s.now = s.to.map((p, i) => [s.from[i][0] + (p[0] - s.from[i][0]) * e, s.from[i][1] + (p[1] - s.from[i][1]) * e]);
      const busy = abs(want - s.up) > 0.004 || s.turn < 1 || (goal !== undefined && abs(goal - s.x) + abs(s.v) * 0.05 > 0.1);
      if (!busy) Object.assign(s, { up: want, x: goal ?? s.x, v: 0 });
      paint();
      s.raf = busy ? requestAnimationFrame(step) : 0;
    };
    if (isCalm()) {
      Object.assign(s, { up: shape ? 1 : 0, x: goal ?? s.x, v: 0, turn: 1, now: shape || FLAT });
      paint();
    } else {
      paint();
      s.raf = requestAnimationFrame(step);
    }
    return () => cancelAnimationFrame(s.raf);
  }, [at, aim]);

  return (
    <svg ref={svg} className="nv-line" aria-hidden="true">
      {at && (
        <>
          <path className="nv-name" pathLength="1" d={at.name} />
          {at.dots.map((d) => <path key={d} className="nv-dot" d={d} />)}
          <path ref={run} className="nv-run" pathLength="1" />
          <path className="nv-lens" pathLength="1" d={at.lens} />
        </>
      )}
    </svg>
  );
}
