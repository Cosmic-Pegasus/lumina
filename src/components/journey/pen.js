/**
 * Between a lesson and its quick summary. The line runs out from under the button, off the left of the screen, and comes
 * back in to write the name of the page (features/notes/Written.jsx takes over there). On the way back the name is
 * unwritten and the line returns under the button.
 */
const NS = 'http://www.w3.org/2000/svg';
const part = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const slow = (u) => (u < 0.5 ? 2 * u * u : 1 - (2 - 2 * u) ** 2 / 2);

export const PEN_IN = 620;
export const PEN_OUT = 980;

/** The written name on the page now: its strokes, and where they lie on the screen. Null when it is out of view. */
export function readWritten() {
  const svg = document.querySelector('.qs-written svg');
  const box = svg?.getBoundingClientRect();
  if (!box || box.bottom < 60 || box.top > window.innerHeight) return null;
  const strokes = [...svg.querySelectorAll('.qs-stroke')].map((p) => ({ d: p.getAttribute('d'), long: p.getTotalLength() }));
  const dots = [...svg.querySelectorAll('.qs-dot')].map((p) => p.getAttribute('d'));
  const first = strokes[0].d.match(/-?[\d.]+/g);
  return { svg, strokes, dots, x: box.left, y: box.top, line: box.top + Number(first[1]), width: getComputedStyle(svg.querySelector('.qs-stroke')).strokeWidth };
}

/** The name again, on the drawing surface over the pages, so it can be taken back while they change. → stand(u): how much of it is there */
export function copyWritten({ svg }, written) {
  const g = document.createElementNS(NS, 'g');
  g.setAttribute('transform', `translate(${written.x} ${written.y})`);
  const all = written.strokes.reduce((sum, s) => sum + s.long, 0);
  let sum = 0;
  const strokes = written.strokes.map((s) => {
    const el = document.createElementNS(NS, 'path');
    el.setAttribute('d', s.d);
    el.setAttribute('pathLength', '1');
    el.style.strokeWidth = written.width;
    el.style.strokeDasharray = '1 2';
    g.append(el);
    const from = sum / all;
    sum += s.long;
    return { el, from, to: sum / all };
  });
  const dots = written.dots.map((d) => {
    const el = document.createElementNS(NS, 'path');
    el.setAttribute('d', d);
    el.style.strokeWidth = `calc(${written.width} * 1.5)`;
    g.append(el);
    return el;
  });
  svg.append(g);
  return (u) => {
    strokes.forEach(({ el, from, to }) => {
      const here = part(u, from, to);
      el.style.strokeDashoffset = 1 - here;
      el.style.opacity = here > 0 ? 1 : 0;
    });
    dots.forEach((el) => { el.style.opacity = part(u, 0.8, 1); });
  };
}

/** → draw(t): 0 is under the button, 1 is where the name begins (going in) or stands finished (coming back, with `name` from copyWritten). */
export function pen({ path }, { under, written, name }) {
  const x0 = under.x;
  const y0 = under.y + under.h + 3;
  const x1 = under.x + under.w;
  const y1 = written.line;
  const r = Math.min(60, Math.abs(y0 - y1) / 3 + 14);
  // under the word from right to left, out over the edge, and in again at the height of the first letter
  path.setAttribute('d', `M${x1} ${y0}L${x0} ${y0}C${x0 * 0.4} ${y0} ${-r * 2} ${y0 + r * 0.3} ${-r * 2} ${(y0 + y1) / 2}S${-r} ${y1} ${-12} ${y1}`);
  path.setAttribute('pathLength', '1');
  const word = (x1 - x0) / path.getTotalLength();
  const snake = (t) => {
    const head = slow(part(t, 0, 0.86));
    const tail = slow(part(t, 0.2, 1));
    path.style.strokeDasharray = `${Math.max(0, head - tail)} 3`;
    path.style.strokeDashoffset = -tail;
    path.style.opacity = head - tail > 0.002 ? 1 : 0;
  };
  if (!name) return snake;

  return (t) => {
    const u = slow(part(t, 0.4, 1)); // how much of the name still stands
    name(u);
    // the line comes to rest under the word, and fades into it
    const k = part(t, 0, 0.44);
    snake(Math.max(k, word * 0.2));
    path.style.opacity = u > 0 ? 0 : Math.min(1, k * 6);
  };
}
