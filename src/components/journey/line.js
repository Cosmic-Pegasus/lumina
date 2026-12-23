/** The site's one line, carried from the page being left to the page being opened. */
const N = 266;
const { sin, PI, min, max } = Math;
const ease = (u) => (u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2);

const flat = (x0, x1, y) => Array.from({ length: N }, (_, i) => [x0 + ((x1 - x0) * i) / (N - 1), y]);
const seen = (r) => r.width > 0 && r.bottom > 40 && r.top < window.innerHeight - 40;

/** The line on the page now, in screen points, or null when the page has none in view. */
export function lineOnPage() {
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
  if (points) draw(points);

  return {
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
        if (settles) path.style.opacity = min(1, (1 - t) * 4);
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
