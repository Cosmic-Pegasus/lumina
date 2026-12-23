import React, { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { pointsOf } from '../../components/lines';
import { LIVE_SUBJECTS } from '../../data/catalogue';
import { mixAt, times } from '../drawings/draw';
import { bend, leavesAt } from './line';

/** The same line with points no more than a few pixels apart, so it can stop anywhere. */
const dense = (pts) => [pts[0], ...pts.slice(1).flatMap((p, i) => {
  const n = Math.max(1, Math.ceil(Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]) / 8));
  return times(n, (k) => mixAt(pts[i], p, (k + 1) / n));
})];
/** From going straight down to running sideways, or back again. */
const corner = (a, b, downFirst) => (downFirst ? bend(a, [a[0], b[1]], [a[0], b[1]], b) : bend(a, [b[0], a[1]], [b[0], a[1]], b));

/** The line's way down the page, as pieces: [subject or null, points]. */
function route(root) {
  const page = root.getBoundingClientRect();
  const at = (name) => {
    const r = root.querySelector(name).getBoundingClientRect();
    return { l: r.left - page.left, r: r.right - page.left, t: r.top - page.top, b: r.bottom - page.top };
  };
  const [hero, why, band, name, sheet] = ['.cr-hero', '.cr-why', '.cr-band', '.cr-handle', '.cr-sheet'].map(at);
  const x0 = leavesAt(...['.cr-slot', '.cr-hero'].map((n) => root.querySelector(n).getBoundingClientRect())) - page.left;
  const side = why.l + 3;
  const mid = (hero.b + why.t) / 2;
  const pieces = [[null, bend([x0, hero.b - 1], [x0, mid + 30], [side, mid - 30], [side, why.t])]];

  const perRow = band.r - band.l < 700 ? 2 : 5;
  const rows = Math.ceil(LIVE_SUBJECTS.length / perRow);
  const wide = (band.r - band.l) / perRow;
  const tall = (band.b - band.t) / rows;
  let pen = [side + 40, band.t + tall * 0.6];
  pieces.push([null, [[side, why.t], [side, pen[1] - 40], ...corner([side, pen[1] - 40], pen, true)]]);
  LIVE_SUBJECTS.forEach((s, i) => {
    const col = i % perRow;
    const row = Math.floor(i / perRow);
    if (i && !col) {
      const next = [band.l + 14, band.t + tall * (row + 0.6)];
      pieces.push([null, bend(pen, [pen[0] + 90, pen[1] + 20], [next[0] - 90, next[1] - 20], next)]);
      pen = next;
    }
    const end = band.l + wide * (col + 1);
    const k = (end - pen[0]) / 380;
    const own = pointsOf(s.id, 210);
    const from = pen;
    const pts = own.map(([x, y]) => [from[0] + x * k, from[1] + (y - own[0][1]) * k]);
    pieces.push([s.id, pts]);
    pen = pts[pts.length - 1];
  });

  const under = name.b + 6;
  const right = Math.min(Math.max(pen[0] + 30, name.r - 4), page.width - 12);
  // straight down into the sheet, or, when the sheet stands further right, back across to it
  const turn = (under + sheet.t) / 2;
  const home = sheet.l < name.l + 100
    ? corner([name.l + 46, under], [sheet.l, under + 46], false)
    : [...bend([name.l + 36, under], [name.l - 14, under], [name.l - 14, turn], [name.l + 36, turn]), ...corner([sheet.l - 46, turn], [sheet.l, turn + 46], false)];
  pieces.push([null, [
    ...corner(pen, [right, pen[1] + 46], false),
    ...corner([right, under - 46], [right - 46, under], true),
    ...home,
    [sheet.l, sheet.t],
  ]]);
  return pieces.map(([subject, pts]) => [subject, dense(pts)]);
}

/** Each piece with its length, and for the whole line how much of it lies above any height. */
function measure(pieces) {
  let sum = 0;
  let low = 0;
  const heights = [];
  const drawn = pieces.map(([subject, pts]) => {
    const start = sum;
    pts.forEach((p, i) => {
      if (i) sum += Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]);
      low = Math.max(low, p[1]);
      heights.push([low, sum, p]);
    });
    return { subject, start, length: sum - start, d: `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}` };
  });
  return { drawn, heights, total: sum };
}

/**
 * The line that leaves the portrait and draws itself down the page as it is read, through the five subjects and under the
 * name, until it reaches the sheet. It never undraws. `onEnd` is called once it arrives.
 */
export default function Thread({ rootRef, mode, onEnd }) {
  const still = useReducedMotion();
  const [line, setLine] = useState(null);
  const svg = useRef(null);
  const shown = useRef(0);
  const ended = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    const lay = () => setLine(measure(route(root)));
    lay();
    const ro = new ResizeObserver(lay);
    ro.observe(root);
    document.fonts?.ready.then(lay);
    return () => ro.disconnect();
  }, [rootRef]);

  useEffect(() => {
    if (!line) return undefined;
    const paths = [...svg.current.querySelectorAll('path')];
    const tip = svg.current.querySelector('circle');
    let raf = 0;
    let share = line.total ? shown.current : 0;
    const target = () => {
      if (still) return 1;
      const eye = window.innerHeight * 0.74 - rootRef.current.getBoundingClientRect().top;
      let to = 0;
      for (const [y, len] of line.heights) {
        if (y > eye) break;
        to = len;
      }
      return to / line.total;
    };
    const paint = () => {
      const len = share * line.total;
      line.drawn.forEach((p, i) => {
        const own = Math.max(0, Math.min(p.length, len - p.start));
        paths[i].style.strokeDasharray = `${own} ${p.length + 10}`;
        paths[i].style.visibility = own > 0 ? 'visible' : 'hidden';
      });
      const point = line.heights.find((h) => h[1] >= len)?.[2];
      const moving = point && len > 0 && len < line.total - 1;
      tip.style.visibility = moving && !still ? 'visible' : 'hidden';
      if (moving) tip.setAttribute('transform', `translate(${point[0]} ${point[1]})`);
      if (share > 0.998 && !ended.current) {
        ended.current = true;
        onEnd();
      }
    };
    const step = () => {
      raf = 0;
      const to = target();
      const gap = to - share;
      if (gap > 0) {
        share = still ? 1 : Math.min(to, share + Math.max(gap * 0.07, 3 / line.total));
        shown.current = share;
        paint();
        if (share < to) raf = requestAnimationFrame(step);
      }
    };
    const wake = () => {
      if (!raf) raf = requestAnimationFrame(step);
    };
    paint();
    wake();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', wake);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', wake);
    };
  }, [line, still, onEnd, rootRef]);

  return (
    <svg ref={svg} className="cr-thread" aria-hidden="true">
      {line?.drawn.map((p, i) => <path key={i} d={p.d} className={p.subject ? 'sk' : undefined} data-subject={p.subject || undefined} data-mode={mode} />)}
      <circle r="6" />
    </svg>
  );
}
