import { bend } from './acts';
import { along, drawn, flat, inOut, mix, out, part, surface } from './stage';

/**
 * Leaving the search screen. The magnifying glass its line starts from slides to the name that was chosen, still on its
 * string, and opens until the whole next page has come through it. The string goes on as the line of that page.
 */
const { hypot, max, min, sin, cos, PI } = Math;
const THERE = 0.34; // when the glass has reached the name

/** Where the glass of the search screen is now, and where its string starts. */
export function lensAt(dialog) {
  const i = dialog.querySelector('input').getBoundingClientRect();
  const y = i.bottom + 2;
  const r = i.height * 0.27;
  return { x: i.left - r * 1.95, y: y - r * 1.75, r, x0: i.left - 4, line: y };
}

function glass(lens, a, { w, h }) {
  const r1 = max(46, min(96, a.h * 1.5));
  const at = [a.x + min(a.w / 2, r1 * 1.1), a.y + a.h / 2];
  const mid = [mix(at[0], w / 2, 0.35), mix(at[1], h / 2, 0.35)];
  const all = hypot(max(mid[0], w - mid[0]), max(mid[1], h - mid[1])) + 40;
  const x = along([[0, lens.x], [THERE, at[0]], [0.9, mid[0]]]);
  const y = along([[0, lens.y], [THERE, at[1]], [0.9, mid[1]]]);
  return (t) => {
    const grown = part(t, THERE, 0.9);
    const r = grown ? r1 * (all / r1) ** (0.45 * grown + 0.55 * inOut(grown)) : mix(lens.r, r1, inOut(part(t, 0.04, THERE)));
    return { x: x(t), y: y(t), r, open: r * out(part(t, 0.2, 0.42)) };
  };
}

/** What of each page is seen: the next one inside the glass, the search screen round it. */
export function look(lens, a, { w, h, oldTop, newTop }) {
  const at = glass(lens, a, { w, h });
  const inside = [];
  const outside = [];
  for (let i = 0; i <= 60; i += 1) {
    const { x, y, open } = at(i / 60);
    const r = max(0.1, open);
    const n = (v) => v.toFixed(1);
    inside.push(`circle(${n(r)}px at ${n(x)}px ${n(y - newTop)}px)`);
    outside.push(`path(evenodd, "M-20 -20H${w + 20}V9000H-20ZM${n(x - r)} ${n(y - oldTop)}a${n(r)} ${n(r)} 0 1 0 ${n(2 * r)} 0a${n(r)} ${n(r)} 0 1 0 ${n(-2 * r)} 0Z")`);
  }
  return { inside, outside };
}

/** The glass and its string. → draw(t) */
export function focus(line, lens, a, end, settles, { w, h }) {
  const at = glass(lens, a, { w, h });
  const brush = surface(line.svg);
  const ring = brush.add('path');
  const shine = brush.add('path', 'journey-shine');
  const string = flat(lens.x0, w + 8, lens.line);
  const arc = (x, y, r, from, to) => drawn(Array.from({ length: 12 }, (_, i) => {
    const d = mix(from, to, i / 11) * (PI / 180);
    return [x + r * sin(d), y - r * cos(d)];
  }));
  return (t) => {
    const { x, y, r } = at(t);
    ring.setAttribute('d', `M${x - r} ${y}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0`);
    ring.style.strokeWidth = 5 + 3 * sin(PI * part(t, 0, 0.8));
    shine.setAttribute('d', arc(x, y, r * 0.76, -62, -22));
    shine.style.opacity = part(t, 0.12, 0.3) * (1 - part(t, 0.5, 0.64));
    // the string hangs from the glass until it is let go, then becomes the line of the next page
    const go = part(t, 0.42, 1);
    const held = 1 - inOut(part(t, 0.42, 0.62));
    const [hx, hy] = [x + r * 0.707, y + r * 0.707];
    const now = go ? bend(string, end, go, 16) : string;
    line.path.setAttribute('d', drawn(now.map(([px, py], i) => {
      const pull = held * (1 - i / now.length) ** 3.4;
      return [px + (hx - now[0][0]) * pull, py + (hy - now[0][1]) * pull];
    })));
    line.path.style.opacity = settles ? 1 - part(t, 0.88, 1) : 1;
  };
}
