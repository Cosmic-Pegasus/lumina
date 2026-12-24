/** What the openings (acts.js) are played with: the letters of a title, the shape that was tapped, and a few brushes. */
const NS = 'http://www.w3.org/2000/svg';
const { min, max, hypot, floor } = Math;
export const N = 266;

export const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
export const mix = (a, b, t) => a + (b - a) * t;
export const part = (t, a, b) => clamp((t - a) / (b - a));
export const inOut = (u) => (u < 0.5 ? 4 * u ** 3 : 1 - (2 - 2 * u) ** 3 / 2);
export const out = (u) => 1 - (1 - u) ** 3;
export const spring = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : 1 - Math.cos(u * 7.6) * (1 - u) ** 2.4);

/** A number that passes each [time, value] in turn without stopping or turning back in between. */
export function along(stops) {
  const n = stops.length;
  const d = stops.slice(1).map(([t, v], i) => (v - stops[i][1]) / (t - stops[i][0]));
  const m = stops.map((_, i) => (i === 0 || i === n - 1 ? 0 : d[i - 1] * d[i] <= 0 ? 0 : (2 * d[i - 1] * d[i]) / (d[i - 1] + d[i])));
  return (t) => {
    if (t <= stops[0][0]) return stops[0][1];
    if (t >= stops[n - 1][0]) return stops[n - 1][1];
    const i = stops.findIndex((s) => s[0] > t) - 1;
    const h = stops[i + 1][0] - stops[i][0];
    const u = (t - stops[i][0]) / h;
    return stops[i][1] * (2 * u ** 3 - 3 * u * u + 1) + h * m[i] * (u ** 3 - 2 * u * u + u) + stops[i + 1][1] * (3 * u * u - 2 * u ** 3) + h * m[i + 1] * (u ** 3 - u * u);
  };
}

/** `n` points spread evenly along a line of points. */
export function evenly(pts, n = N) {
  const far = [0];
  for (let i = 1; i < pts.length; i += 1) far.push(far[i - 1] + hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  let k = 0;
  return Array.from({ length: n }, (_, i) => {
    const s = (far[far.length - 1] * i) / (n - 1);
    while (k < pts.length - 2 && far[k + 1] < s) k += 1;
    const u = clamp((s - far[k]) / (far[k + 1] - far[k] || 1));
    return [mix(pts[k][0], pts[k + 1][0], u), mix(pts[k][1], pts[k + 1][1], u)];
  });
}
export const flat = (x0, x1, y, n = N) => Array.from({ length: n }, (_, i) => [mix(x0, x1, i / (n - 1)), y]);
export const drawn = (pts) => (pts.length ? `M${pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L')}` : '');
export const dots = (pts) => pts.map(([x, y]) => `M${x.toFixed(1)} ${y.toFixed(1)}h0`).join('');

/** Every letter of an element: { ch, x, y (the line it stands on), w, size, row, i }. */
function lettersIn(el) {
  const own = getComputedStyle(el);
  const size = parseFloat(own.fontSize);
  const pen = document.createElement('canvas').getContext('2d');
  pen.font = `${own.fontWeight} ${size}px ${own.fontFamily}`;
  const m = pen.measureText('Hg');
  const up = m.fontBoundingBoxAscent / (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent);
  const range = document.createRange();
  const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  const all = [];
  let row = -1;
  let last = null;
  let gap = true;
  while (walk.nextNode()) {
    const text = walk.currentNode.data;
    for (let k = 0; k < text.length; k += 1) {
      if (/\s/.test(text[k])) gap = true;
      else {
        range.setStart(walk.currentNode, k);
        range.setEnd(walk.currentNode, k + 1);
        const r = range.getBoundingClientRect();
        if (r.width) {
          const y = r.top + r.height * up;
          if (last === null || Math.abs(y - last) > size * 0.4) {
            row += 1;
            last = y;
          }
          all.push({ ch: text[k], x: r.left, y, w: r.width, size, row, first: gap, i: all.length });
          gap = false;
        }
      }
    }
  }
  return all;
}

/**
 * The title of the chapter page, `el`. A lesson that is carried on shows it small at the top, so then it is played
 * large first: `letters` is where the act writes them, `home` where they belong in the end.
 */
export function readTitle(el) {
  const home = lettersIn(el);
  if (!home.length) return null;
  const own = getComputedStyle(el);
  const look = { font: own.fontFamily, weight: own.fontWeight, stretch: own.fontStretch, ink: own.color };
  let letters = home;
  if (home[0].size < 32) {
    const big = document.createElement('div');
    big.className = 'journey-big';
    big.style.cssText = `font-family:${own.fontFamily.replace(/"/g, "'")};font-stretch:${own.fontStretch}`;
    big.textContent = el.textContent.trim();
    document.body.append(big);
    letters = lettersIn(big);
    look.weight = getComputedStyle(big).fontWeight;
    big.remove();
    if (letters.length !== home.length) letters = home;
  }
  const size = letters[0].size;
  const rows = [];
  letters.forEach((l) => (rows[l.row] ||= []).push(l));
  return {
    el, home, letters, look, size,
    edge: el.getBoundingClientRect().right + (own.overflow === 'visible' ? size : -home[0].size * 0.6), // letters past this are cut off on the page
    rows: rows.map((r) => ({ letters: r, x0: r[0].x, x1: r[r.length - 1].x + r[r.length - 1].w, y: r[0].y })),
  };
}

const box = (el) => {
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height, cx: r.left + r.width / 2, cy: r.top + r.height / 2 };
};

/** What was tapped, as the subject page draws it. */
export function readDoor(link, name) {
  const li = link?.closest('[data-i]');
  const base = { at: name, line: null };
  if (!li) return base;
  const b = box(li);
  const shelf = li.closest('.bk-shelf ul');
  if (shelf) {
    const s = box(shelf);
    return { ...base, kind: 'book', line: flat(s.x + s.w, s.x, s.y + s.h) };
  }
  if (li.closest('.mo')) return { ...base, kind: 'ring', x: b.cx, y: b.cy, size: b.w };
  if (li.closest('.ci')) {
    const all = box(li.closest('.ci'));
    const art = box(li.querySelector('.cw-art'));
    return { ...base, kind: 'part', line: flat(all.x, all.x + all.w, art.cy) };
  }
  if (li.closest('.pr')) {
    const round = li.closest('.is-round') && li.closest('.pr').querySelector('.pr-circle');
    if (round) {
      const c = box(round);
      return { ...base, kind: 'dial', x: c.cx, y: c.cy, r: c.w / 2 };
    }
    return { ...base, kind: 'dial', x: max(40, b.x - 22), y: b.cy, r: 26 };
  }
  if (li.closest('.tr')) return { ...base, kind: 'lane', x: b.x + 30, y: b.cy, w: b.w, h: b.h };
  return base;
}

/** The surface an act is drawn on. Everything on it is live while the two pages lie under it as pictures. */
export function surface(svg) {
  const add = (tag, name, at = svg) => {
    const el = document.createElementNS(NS, tag);
    if (name) el.setAttribute('class', name);
    at.append(el);
    return el;
  };
  return {
    svg,
    add,
    /** The letters of a title, each its own: set(i, { x, y, k, o }) moves, scales and shows one. */
    type(title) {
      const g = add('g', 'journey-type');
      Object.assign(g.style, { fontFamily: title.look.font, fontWeight: title.look.weight, fontStretch: title.look.stretch, fontSize: `${title.size}px`, fill: title.look.ink });
      const els = title.letters.map((l) => {
        const el = add('text', '', g);
        el.textContent = l.ch;
        return el;
      });
      const shown = [];
      return {
        g,
        set(i, { x, y, k = 1, ky = k, o = 1, turn = 0 }) {
          if (o <= 0.004) {
            if (shown[i] !== 0) els[i].style.opacity = 0;
            shown[i] = 0;
            return;
          }
          els[i].setAttribute('transform', `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${turn.toFixed(1)}) scale(${k.toFixed(4)} ${ky.toFixed(4)})`);
          if (shown[i] !== o) els[i].style.opacity = o;
          shown[i] = o;
        },
      };
    },
  };
}

/** Points spread through the shapes of the letters. */
export function grains(title, most) {
  const { letters, size, look } = title;
  const x0 = min(...letters.map((l) => l.x));
  const y0 = min(...letters.map((l) => l.y)) - size;
  const w = max(...letters.map((l) => l.x + l.w)) - x0;
  const h = max(...letters.map((l) => l.y)) + size * 0.4 - y0;
  const c = document.createElement('canvas');
  c.width = Math.ceil(w);
  c.height = Math.ceil(h);
  const pen = c.getContext('2d', { willReadFrequently: true });
  pen.font = `${look.weight} ${size}px ${look.font}`;
  letters.forEach((l) => pen.fillText(l.ch, l.x - x0, l.y - y0, l.w));
  const { data } = pen.getImageData(0, 0, c.width, c.height);
  const on = (x, y) => data[(floor(y) * c.width + floor(x)) * 4 + 3] > 120;
  for (let step = max(2.6, size * 0.055); ; step *= 1.1) {
    const pts = [];
    for (let y = step / 2, r = 0; y < h; y += step * 0.87, r += 1) for (let x = (r % 2) * step * 0.5; x < w; x += step) if (on(x, y)) pts.push([x + x0, y + y0]);
    if (pts.length <= most) return { pts, step };
  }
}
