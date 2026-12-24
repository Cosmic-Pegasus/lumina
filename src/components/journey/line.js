/** The site's one line, carried from the page being left to the page being opened. */
const N = 266;
const { sin, PI, min, max } = Math;
const ease = (u) => (u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2);

const flat = (x0, x1, y) => Array.from({ length: N }, (_, i) => [x0 + ((x1 - x0) * i) / (N - 1), y]);
const seen = (r) => r.width > 0 && r.bottom > 24 && r.top < window.innerHeight - 40;

/** The line on the page now, in screen points, or null when the page has none in view. */
export function lineOnPage() {
  const search = document.querySelector('dialog[open] .sh-line path');
  if (search) {
    // the search screen lies over the page: its line, with the lens it starts from
    const far = search.getTotalLength();
    return Array.from({ length: N }, (_, i) => {
      const p = search.getPointAtLength((far * i) / (N - 1));
      return [p.x, p.y];
    });
  }
  const path = document.querySelector('.ln-line');
  if (path) {
    const box = path.ownerSVGElement.getBoundingClientRect();
    const n = path.getAttribute('d')?.match(/-?[\d.]+/g)?.map(Number);
    if (!n || !seen(box)) return null;
    return Array.from({ length: N }, (_, i) => {
      const k = min(n.length / 2 - 1, i) * 2;
      return [box.left + n[k], box.top + n[k + 1]];
    });
  }
  const threads = [...document.querySelectorAll('.gd-thread-all')].filter((t) => seen(t.ownerSVGElement.getBoundingClientRect()));
  if (threads.length) {
    // a lesson's drawn line: the three levels of a chapter lie side by side and count as one line
    const top = (t) => t.ownerSVGElement.getBoundingClientRect().top;
    const all = threads.filter((t) => Math.abs(top(t) - top(threads[0])) < 2).flatMap((t) => {
      const box = t.ownerSVGElement.getBoundingClientRect();
      const n = t.getAttribute('d')?.match(/-?[\d.]+/g)?.map(Number) || [];
      return Array.from({ length: Math.floor(n.length / 2) }, (_, i) => [box.left + n[i * 2], box.top + n[i * 2 + 1]]);
    });
    if (all.length > 1) {
      // its atoms, rings and runners are far too fine to travel, so only the sweep of it goes along
      const at = Array.from({ length: N }, (_, i) => all[Math.round((i / (N - 1)) * (all.length - 1))]);
      const calm = (i, d) => {
        const near = at.slice(max(0, i - 14), i + 15);
        return near.reduce((sum, p) => sum + p[d], 0) / near.length;
      };
      return Object.assign(at.map((_, i) => [calm(i, 0), calm(i, 1)]), { faint: true });
    }
  }
  const pen = document.querySelector('.cs-in')?.getBoundingClientRect();
  return pen && pen.top < window.innerHeight ? flat(-6, window.innerWidth + 6, (pen.top + pen.bottom) / 2) : null;
}

/** With no line to join, it grows out of the word, or settles under it. */
export const underline = ({ x, y, w, h }) => flat(x, x + w, y + h + 3);

/** A drawing surface above everything, which stays live while the pages move. */
export function layLine(points, colour) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  svg.setAttribute('class', 'journey-line');
  svg.setAttribute('aria-hidden', 'true');
  svg.append(path);
  document.body.append(svg);
  let raf = 0;
  const draw = (pts) => path.setAttribute('d', `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}`);
  path.style.stroke = colour;
  svg.style.setProperty('--now', colour);
  if (points) draw(points);
  if (points?.faint) path.style.opacity = 0.2;

  return {
    svg,
    path,
    /** Bends the line into its next shape. The front of it leads and a wave runs down the rest. */
    bend(from, to, colours, time, settles) {
      const start = performance.now();
      const swell = min(30, window.innerWidth * 0.03);
      const step = (now) => {
        const t = min(1, (now - start) / time);
        draw(to.map(([x, y], i) => {
          const u = i / (N - 1);
          const e = ease(min(1, max(0, t * 1.28 - u * 0.28)));
          const lift = sin(e * PI);
          return [from[i][0] + (x - from[i][0]) * e, from[i][1] + (y - from[i][1]) * e + swell * lift * sin(u * 15 - t * 11)];
        }));
        path.style.stroke = `color-mix(in srgb, ${colours[1]} ${(ease(t) * 100).toFixed(1)}%, ${colours[0]})`;
        path.style.opacity = min(settles ? (1 - t) * 4 : 1, from.faint ? 0.2 + t * 6 : 1, 1);
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    },
    /** Plays an act, or plays it from its end to its start. */
    act(draw, colours, time, back) {
      const start = performance.now();
      path.style.stroke = '';
      svg.style.setProperty('--now', colours[0]);
      const step = (now) => {
        const t = min(1, max(0, (now - start) / time));
        draw(back ? 1 - t : t);
        svg.style.setProperty('--now', `color-mix(in srgb, ${colours[1]} ${(ease(t) * 100).toFixed(1)}%, ${colours[0]})`);
        if (t < 1) raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    },
    remove() {
      cancelAnimationFrame(raf);
      svg.remove();
    },
  };
}
