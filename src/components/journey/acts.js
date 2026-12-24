import { runner } from '../../features/guided/lines';
import { write } from './letters';
import { N, along, clamp, dots, drawn, evenly, flat, grains, inOut, mix, out, part, spring } from './stage';

/**
 * How a chapter opens. In every subject the line, or the shape that was tapped, leaves the subject page, makes the
 * chapter's name with it, and goes on into the chapter page:
 *   english      the line of the shelf writes the name, and leaves it printed behind
 *   physics      the wire comes loose, and its charges settle into the letters
 *   chemistry    the ring opens into a carbon chain, and every letter is bonded to it
 *   mathematics  the circle rolls its edge out into a straight line, and the letters rise from strips under it
 *   physical-education  the runner leaves the lane, and the letters jump up behind
 *
 * An act is made once and gives back draw(t) for any t from 0, on the subject page, to 1, on the chapter page.
 * So the way back is the same act from its end to its start (`back` is then true).
 * door: what was tapped; title: the name, see stage.js; end: the line of the chapter page; line: the path of the site's line.
 */
const { sin, cos, PI, min, max, ceil, hypot, floor } = Math;

/** Bends one shape into another; the front leads and a wave runs down the rest. */
export function bend(from, to, t, swell = 18) {
  return to.map(([x, y], i) => {
    const u = i / (N - 1);
    const e = inOut(clamp(t * 1.28 - u * 0.28));
    return [mix(from[i][0], x, e), mix(from[i][1], y, e) + swell * sin(e * PI) * sin(u * 15 - t * 9)];
  });
}
const under = (at) => flat(at.x, at.x + at.w, at.y + at.h + 3);

/** The rows of a title, moved apart by `gap` letters' heights so there is room to work between them. */
const spread = (title, gap) => {
  const mid = (title.rows.length - 1) / 2;
  return title.rows.map((r, k) => ({ ...r, up: (k - mid) * gap * title.size + mid * gap * title.size * 0.5 }));
};

/* ── English ── */

function english({ door, title, end, line, pen, type, faint }) {
  const { size, letters } = title;
  const from = door.kind === 'book' ? door.line : [...(door.line || under(door.at))].reverse(); // ends on the left, where the name starts
  const to = [...end].reverse();
  const way = []; // one path from the shelf, through the name, to the line of the chapter
  const cut = new Set();
  const marks = [];
  const ends = [];
  const curl = (p, q, a, b) => Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    return [0, 1].map((n) => p[n] * (1 - t) ** 3 + 3 * a[n] * t * (1 - t) ** 2 + 3 * b[n] * t * t * (1 - t) + q[n] * t ** 3);
  });
  way.push(...from);
  const leaves = way.length - 1;
  let starts = 0;
  const words = [];
  letters.forEach((l) => (l.first || !words.length || l.row !== words[words.length - 1][0].row ? words.push([l]) : words[words.length - 1].push(l)));
  words.forEach((word, k) => {
    const last = word[word.length - 1];
    const x = word[0].x + size * 0.02;
    const w = last.x + last.w - x;
    const got = write(word.map((l) => l.ch).join(''), x, word[0].y, w * 0.98, size * 0.36);
    const p = way[way.length - 1];
    const q = got.pts[0];
    const far = hypot(q[0] - p[0], q[1] - p[1]);
    if (!k) way.push(...curl(p, q, [p[0] - min(90, far * 0.4), p[1] - far * 0.1], [q[0] - min(120, far * 0.5), q[1] + size * 0.5]));
    else if (word[0].row !== words[k - 1][0].row) {
      // the pen is lifted on its way to the next row, or it would cross the name out
      for (let i = 0; i <= 41; i += 1) cut.add(way.length + i);
      way.push(...curl(p, q, [p[0] + size * 1.1, p[1] + size * 0.4], [q[0] - size * 1.1, q[1] - size * 0.2]));
    }
    if (!k) starts = way.length;
    got.lifts.forEach((i) => cut.add(way.length + i));
    got.marks.forEach((m) => marks.push({ ...m, at: way.length + m.at, i: word[m.letter].i }));
    got.ends.forEach((i) => ends.push(way.length + i));
    way.push(...got.pts);
  });
  const done = way.length - 1;
  const p = way[done];
  way.push(...curl(p, to[0], [p[0] + size * 1.6, p[1] + size * 0.1], [to[0][0] + min(140, size * 1.4), to[0][1] - size * 0.4]));
  const landed = way.length;
  way.push(...to);
  const far = [0];
  for (let i = 1; i < way.length; i += 1) far.push(far[i - 1] + hypot(way[i][0] - way[i - 1][0], way[i][1] - way[i - 1][1]));
  const all = far[far.length - 1];
  const head = along([[0, far[leaves]], [0.13, far[starts]], [0.64, far[done]], [0.75, far[landed]], [0.95, all]]);
  const tail = along([[0, 0], [0.2, far[leaves]], [0.34, far[starts]], [0.42, far[starts] + 1], [0.84, far[done]], [0.97, far[landed]], [1, far[landed]]]);
  const mark = pen('journey-pen');
  let a = 0;
  let b = 0;
  const at = (s) => {
    let lo = 0;
    let hi = far.length - 1;
    while (lo < hi - 1) {
      const m = (lo + hi) >> 1;
      if (far[m] <= s) lo = m;
      else hi = m;
    }
    return [lo, clamp((s - far[lo]) / (far[hi] - far[lo] || 1))];
  };
  const spot = ([i, u]) => [mix(way[i][0], way[i + 1][0], u), mix(way[i][1], way[i + 1][1], u)];
  return (t) => {
    const [h, k] = [head(t), tail(t)];
    [a, b] = [at(k), at(h)];
    const run = [spot(a), ...way.slice(a[0] + 1, b[0] + 1), spot(b)];
    let d = `M${run[0][0].toFixed(1)} ${run[0][1].toFixed(1)}`;
    for (let j = 1; j < run.length; j += 1) d += `${cut.has(a[0] + j) ? 'M' : 'L'}${run[j][0].toFixed(1)} ${run[j][1].toFixed(1)}`;
    line.setAttribute('d', d);
    const thick = 4.5 + max(0, min(7, size * 0.07) - 4.5) * sin(PI * part(t, 0.05, 0.92));
    line.style.strokeWidth = thick;
    mark.style.strokeWidth = thick;
    mark.setAttribute('d', marks.filter((m) => far[m.at] <= h && far[ends[m.i]] >= k).map((m) => m.d).join(''));
    if (faint) line.style.opacity = 1 - part(t, 0.9, 1);
    letters.forEach((l, i) => {
      const o = out(part(k, far[ends[i]] - size * 2.6, far[ends[i]] + size * 0.2)) * (t > 0.35 ? 1 : 0);
      type(i, { o });
    });
  };
}

/* ── Physics ── */

function physics({ door, title, end, line, pen, type, faint, w }) {
  const { size, letters, rows } = title;
  const from = evenly(door.line || under(door.at));
  const base = rows[rows.length - 1].y + size * 0.42;
  const wire = flat(-20, w + 20, base);
  const { pts, step } = grains(title, w < 820 ? 380 : 620);
  const x0 = min(...rows.map((r) => r.x0));
  const x1 = max(...rows.map((r) => r.x1));
  // each charge: its place, when it leaves the wire, how it swings
  const charges = pts.map((p, i) => {
    const r = ((i * 7919) % 997) / 997;
    const u = (p[0] - x0) / (x1 - x0 || 1);
    return { p, r, go: 0.2 + u * 0.2 + r * 0.07, side: i % 2 ? 1 : -1 };
  });
  const loose = pen('journey-charge');
  const set = pen('journey-charge');
  loose.style.strokeWidth = step * 1.05;
  set.style.strokeWidth = step * 1.05;
  return (t) => {
    const slack = inOut(part(t, 0, 0.22));
    const over = part(t, 0.68, 1);
    // a pulse runs down the wire when the charges have gone, and again on its way to the chapter's own line
    const pulse = (u) => {
      const c = mix(-0.2, 1.3, part(t, 0.3, 0.85));
      return size * 0.3 * Math.exp(-(((u - c) / 0.09) ** 2)) * sin((u - c) * 95) * slack * (1 - over);
    };
    const now = over ? bend(wire, end, over, 14) : wire.map(([x, y], i) => [mix(from[i][0], x, slack), mix(from[i][1], y, slack)]);
    line.setAttribute('d', drawn(now.map(([x, y], i) => [x, y + pulse(i / (N - 1))])));
    line.style.opacity = min(door.kind === 'part' ? part(t, 0, 0.07) : 1, faint ? 1 - part(t, 0.88, 1) : 1);
    const flying = [];
    const settled = [];
    charges.forEach((c) => {
      const u = part(t, c.go, c.go + 0.2);
      if (u >= 1) {
        settled.push(c.p);
        return;
      }
      // along the wire first, in from the left, slowing under its own letter
      const s = part(t, c.go - 0.2, c.go);
      const x = mix(c.p[0] - w * (0.5 + c.r * 0.5), c.p[0], out(s));
      if (!u) {
        if (s <= 0 || x < -8) return;
        const k = clamp((x + 20) / (w + 40)) * (N - 1);
        flying.push([x, now[floor(k)][1] + pulse(k / (N - 1))]);
        return;
      }
      const e = inOut(u);
      flying.push([c.p[0] + c.side * sin(u * PI) * size * (0.12 + c.r * 0.3), mix(base, c.p[1], e)]);
    });
    loose.setAttribute('d', dots(flying));
    set.setAttribute('d', dots(settled));
    letters.forEach((l, i) => {
      const full = 0.52 + ((l.x - x0) / (x1 - x0 || 1)) * 0.2;
      type(i, { o: part(t, full, full + 0.07) });
    });
    set.style.opacity = 1 - part(t, 0.74, 0.82);
  };
}

/* ── Chemistry ── */

function chemistry({ door, title, end, line, pen, type, faint }) {
  const { size, letters } = title;
  const rows = spread(title, 0.36);
  const tall = size * 0.15;
  const bond = size * 0.3;
  const drop = size * 0.33;
  // the chain runs under one row, turns, and comes back under the next
  const chain = [];
  const roots = [];
  rows.forEach((r, k) => {
    const n = max(3, ceil((r.x1 - r.x0) / bond));
    const place = Array.from({ length: n + 1 }, (_, i) => [mix(r.x0, r.x1, i / n), r.y + r.up + drop + (i % 2 ? tall : 0)]);
    if (k % 2) place.reverse();
    const at = chain.length;
    chain.push(...place);
    r.letters.forEach((l) => {
      const i = clamp(Math.round(((l.x + l.w / 2 - r.x0) / (r.x1 - r.x0)) * n), 0, n);
      roots[l.i] = at + (k % 2 ? n - i : i);
    });
  });
  const R = (door.kind === 'ring' ? door.size : min(120, size * 1.5)) * 0.577;
  const cx = door.kind === 'ring' ? door.x : door.at.x + door.at.w / 2;
  const cy = door.kind === 'ring' ? door.y : door.at.y + door.at.h / 2;
  // the seven corners of the closed ring, the last on top of the first
  const ring = Array.from({ length: 7 }, (_, i) => [cx + R * sin((i - 3) * (PI / 3)), cy - R * cos((i - 3) * (PI / 3))]);
  const bonds = pen('journey-bond');
  const atoms = pen('journey-atom');
  const reach = along([[0.14, 6], [0.3, min(9, chain.length - 1)], [0.68, chain.length - 1]]);
  const time = Array(chain.length).fill(1);
  for (let k = 0, i = 0; i <= 200; i += 1) {
    while (k < chain.length && reach(i / 200) >= k - 0.001) {
      time[k] = max(0.26, i / 200);
      k += 1;
    }
  }
  return (t) => {
    const over = part(t, 0.74, 1);
    const n = reach(t);
    // the ring breaks at one bond and unrolls, corner after corner
    const at = (i) => {
      if (i > 6) return chain[i];
      const u = inOut(part(t, 0.03 + i * 0.012, 0.27 + i * 0.012));
      const turn = sin(u * PI) * 0.5;
      const [x, y] = [mix(ring[i][0], chain[i][0], u), mix(ring[i][1], chain[i][1], u)];
      const mid = [mix(cx, chain[3][0], u), mix(cy, chain[3][1], u)];
      return [mid[0] + (x - mid[0]) * cos(turn) - (y - mid[1]) * sin(turn), mid[1] + (x - mid[0]) * sin(turn) + (y - mid[1]) * cos(turn)];
    };
    const whole = floor(n);
    const now = Array.from({ length: whole + 1 }, (_, i) => at(i));
    if (n > whole) {
      const [a, b] = [at(whole), at(whole + 1)];
      now.push([mix(a[0], b[0], n - whole), mix(a[1], b[1], n - whole)]);
    }
    line.setAttribute('d', drawn(over ? bend(evenly(chain), end, over, 10) : now));
    if (faint) line.style.opacity = 1 - part(t, 0.88, 1);
    const close = inOut(part(t, 0.7, 0.86));
    let d = '';
    letters.forEach((l, i) => {
      const { up } = rows[l.row];
      const root = chain[roots[i]];
      const go = time[roots[i]];
      const u = part(t, go, go + 0.17);
      const grown = spring(u);
      const mid = l.x + l.w / 2;
      const k = 0.15 + grown * 0.85;
      type(i, { x: mix(root[0], mid, min(1, grown)) - (l.w / 2) * k, y: mix(root[1], l.y + up * (1 - close), grown), k, o: min(1, u * 5) });
      const held = min(1, u * 1.6) * (1 - part(t, 0.68, 0.76));
      if (held > 0.02) d += `M${root[0].toFixed(1)} ${root[1].toFixed(1)}L${mix(root[0], mid, held).toFixed(1)} ${mix(root[1], l.y + up + size * 0.05, held).toFixed(1)}`;
    });
    bonds.setAttribute('d', d);
    // an atom shows at every corner the chain has reached, and is gone when its letter holds
    const lit = over ? [] : now.slice(0, whole + 1).filter((_, i) => t < time[i] + 0.16);
    atoms.setAttribute('d', dots(lit));
    atoms.style.strokeWidth = max(7, size * 0.13);
  };
}

/* ── Maths ── */

function mathematics({ door, title, end, line, pen, type, faint, brush }) {
  const { size, letters } = title;
  const rows = spread(title, 0.2);
  const r = size * 0.42;
  const from = door.kind === 'dial' ? door : { x: door.at.x + door.at.w / 2, y: door.at.y + door.at.h / 2, r: 30 };
  const id = 'journey-strips';
  const clip = brush.add('clipPath');
  clip.id = id;
  const cut = brush.add('path', '', clip);
  let cutting = false;
  const bars = pen('journey-bars');
  const trail = pen('journey-trail');
  const laid = pen('journey-laid');
  const wheel = pen('journey-wheel');
  const point = pen('journey-atom');
  point.style.strokeWidth = 15;
  const wide = max(5, size * 0.13);
  const START = 0.22;
  const LONG = rows.length > 1 ? 0.4 : 0.46;
  const runs = rows.map((row, k) => ({ ...row, go: START + k * 0.07, x0: row.x0 - 2, x1: row.x1 + size * 0.1, y0: row.y + row.up + size * 0.09 }));
  // how far a wheel has rolled, from 0 to 1
  const roll = (row, t) => inOut(part(t, row.go, row.go + LONG)) * 0.35 + part(t, row.go, row.go + LONG) * 0.65;
  const passed = runs.map((row) => {
    const table = Array.from({ length: 101 }, (_, i) => roll(row, i / 100));
    return (u) => max(0, table.findIndex((v) => v >= u)) / 100;
  });
  return (t) => {
    const over = part(t, 0.76, 1);
    const close = inOut(part(t, 0.76, 0.9));
    let hoops = '';
    let steps = '';
    let shapes = '';
    let low = '';
    const points = [];
    const curves = [];
    runs.forEach((row, k) => {
      const come = inOut(part(t, 0, row.go));
      const u = roll(row, t);
      const x = mix(row.x0, row.x1, u);
      const gone = part(t, row.go + LONG, row.go + LONG + 0.06);
      const R = mix(from.r, r, come) * (1 - gone);
      const cx = mix(from.x, x, come);
      const cy = mix(from.y, row.y0 - r, come) + r * gone;
      if (R > 0.5) {
        const a = (x - row.x0) / r + PI + (1 - come) * -4;
        const tip = [cx + R * sin(a), cy - R * cos(a)];
        hoops += `M${(cx - R).toFixed(1)} ${cy.toFixed(1)}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0`;
        if (come === 1) hoops += `M${cx.toFixed(1)} ${cy.toFixed(1)}L${tip.map((v) => v.toFixed(1)).join(' ')}`;
        points.push(tip);
        // the curve that point has drawn in the air, over the last turn
        if (u > 0) {
          const reach = min(x - row.x0, r * 5.2);
          curves.push(drawn(Array.from({ length: 34 }, (_, i) => {
            const at = x - row.x0 - (reach * i) / 33;
            return [row.x0 + at + r * sin(at / r + PI), row.y0 - r - r * cos(at / r + PI)];
          })));
        }
      }
      if (u > 0) {
        const edge = [`M${row.x0.toFixed(1)} ${row.y0.toFixed(1)}`, `H${x.toFixed(1)}`];
        if (k < runs.length - 1) low += edge.join('');
        else if (!over) line.setAttribute('d', edge.join(''));
      }
      const n = ceil((row.x1 - row.x0) / wide);
      for (let i = 0; i < n; i += 1) {
        const go = passed[k]((i + 1) / n);
        const grown = out(part(t, go, go + 0.2));
        if (grown > 0) {
          const left = row.x0 + i * wide;
          const high = size * 1.02 * grown;
          const foot = grown === 1 ? size * 0.34 : 0;
          shapes += `M${left.toFixed(1)} ${(row.y0 - high - close * row.up).toFixed(1)}h${(wide + 0.4).toFixed(1)}v${(high + foot).toFixed(1)}h${(-wide - 0.4).toFixed(1)}z`;
          if (grown < 1) steps += `M${left.toFixed(1)} ${row.y0.toFixed(1)}v${(-high).toFixed(1)}h${wide.toFixed(1)}v${high.toFixed(1)}`;
        }
      }
    });
    if (t < START) line.setAttribute('d', '');
    if (over) {
      const last = runs[runs.length - 1];
      line.setAttribute('d', drawn(bend(flat(last.x0, last.x1, last.y0), end, over, 14)));
      if (faint) line.style.opacity = 1 - part(t, 0.88, 1);
    }
    if (cutting !== !over) {
      cutting = !over;
      if (cutting) type.g.setAttribute('clip-path', `url(#${id})`);
      else type.g.removeAttribute('clip-path');
    }
    cut.setAttribute('d', shapes || 'M0 0');
    bars.setAttribute('d', steps);
    wheel.setAttribute('d', hoops);
    trail.setAttribute('d', curves.join(''));
    laid.setAttribute('d', low);
    laid.style.opacity = 1 - part(t, 0.72, 0.82);
    point.setAttribute('d', dots(points));
    letters.forEach((l, i) => type(i, { y: l.y + rows[l.row].up * (1 - close), o: t > START ? 1 : 0 }));
  };
}

/* ── Physical education ── */

function sport({ door, title, end, line, pen, type, faint, w, back }) {
  const { size, letters } = title;
  const rows = spread(title, 0.3);
  const tall = max(54, size * 1.05);
  const from = door.kind === 'lane' ? [door.x, door.y + 19] : [door.at.x, door.at.y + door.at.h + 3];
  const first = door.kind === 'lane' ? 42 : tall * 0.6;
  const lanes = pen('journey-laid');
  const bodies = rows.map(() => pen('journey-runner'));
  const START = 0.24;
  const later = min(0.09, 0.19 / max(1, rows.length - 1));
  const runs = rows.map((r, k) => ({ ...r, go: START + k * later, stop: START + k * later + 0.38, y0: r.y + r.up + size * 0.13 }));
  const track = (r, t) => mix(r.x0 - tall * 0.7, w + tall, part(t, r.go, r.stop) ** 1.25);
  const when = (r, x) => mix(r.go, r.stop, clamp((x - r.x0 + tall * 0.7) / (w + tall - r.x0 + tall * 0.7)) ** 0.8);
  return (t) => {
    const over = part(t, 0.72, 1);
    const close = inOut(part(t, 0.74, 0.88));
    let d = '';
    runs.forEach((r, k) => {
      const come = part(t, 0, r.go);
      let x = track(r, t);
      let y = r.y0;
      let high = tall;
      if (k === 0 && come < 1) {
        // out of the lane that was tapped, and round to the start of the name
        const e = inOut(come);
        x = mix(from[0], x, e) + sin(e * PI) * min(260, w * 0.24);
        y = mix(from[1], r.y0, e);
        high = mix(first, tall, e);
      }
      const seen = k === 0 || t >= r.go;
      const turn = k === 0 && come < 1 && inOut(come) > 0.5 ? -1 : 1;
      const ahead = (turn > 0) !== Boolean(back) ? 1 : -1;
      const phase = 0.9 + (k === 0 && come < 1 ? come * 3.4 : 3.4 + (x - r.x0) / (tall * 0.95));
      bodies[k].setAttribute('d', seen && x < w + tall * 0.8 ? drawn(runner(phase, high).map(([a, b]) => [x + a * ahead, y - b])) : '');
      const foot = clamp(x, r.x0, w + 20);
      if (come === 1) {
        if (k < runs.length - 1) d += `M${r.x0.toFixed(1)} ${r.y0.toFixed(1)}H${mix(foot, r.x0, over).toFixed(1)}`;
        else if (!over) line.setAttribute('d', `M${r.x0.toFixed(1)} ${r.y0.toFixed(1)}H${foot.toFixed(1)}`);
      }
    });
    const last = runs[runs.length - 1];
    if (t < last.go) line.setAttribute('d', door.kind === 'lane' && t < 0.2 ? drawn(flat(door.x - 30, door.x - 30 + door.w * (1 - inOut(part(t, 0, 0.2))), door.y + door.h / 2, 2)) : '');
    if (over) {
      line.setAttribute('d', drawn(bend(flat(last.x0, w + 20, last.y0), end, over, 14)));
      if (faint) line.style.opacity = 1 - part(t, 0.88, 1);
    }
    lanes.setAttribute('d', d);
    lanes.style.opacity = 1 - part(t, 0.7, 0.8);
    letters.forEach((l, i) => {
      const r = runs[l.row];
      const u = part(t, when(r, l.x + l.w * 0.5), when(r, l.x + l.w * 0.5) + 0.16);
      // up off the ground, stretched on the way, and a little squashed as it lands
      const hop = u < 0.62 ? sin((u / 0.62) * PI) : 0;
      const squash = u > 0.62 && u < 1 ? sin(((u - 0.62) / 0.38) * PI) * 0.16 : 0;
      const grow = out(min(1, u * 3));
      const kx = grow * (1 + squash - hop * 0.08);
      type(i, { x: l.x + (l.w / 2) * (1 - kx), y: l.y + r.up * (1 - close) - hop * size * 0.5, k: kx, ky: grow * (1 - squash + hop * 0.1), o: u > 0 ? 1 : 0, turn: (1 - grow) * -24 });
    });
  };
}

/** time in milliseconds; `leave` and `arrive` say how the subject page goes and the chapter page comes. */
export const ACTS = {
  english: { act: english, time: (n) => 1750 + min(26, n) * 24, leave: [0, 60, 1], arrive: [0, 34, 1] },
  physics: { act: physics, time: () => 1900, leave: [0, 0, 1.06], arrive: [0, 0, 1.02] },
  chemistry: { act: chemistry, time: (n) => 1750 + min(26, n) * 12, leave: [0, 0, 1.4], arrive: [0, 0, 0.94] },
  mathematics: { act: mathematics, time: (n) => 1750 + min(26, n) * 12, leave: [0, 0, 0.9], arrive: [0, 0, 0.96] },
  'physical-education': { act: sport, time: () => 1850, leave: [-150, 0, 1], arrive: [110, 0, 1] },
};
