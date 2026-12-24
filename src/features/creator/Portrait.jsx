import React, { useEffect, useRef } from 'react';
import { useCalm } from '../../utils/motion';
import { clamp, ease, mix } from '../drawings/draw';
import { bend, leavesAt } from './line';

const DATA = '/images/bharat-lines.webp'; // red: how bright, green: the figure, blue: how near
const PHOTO = '/images/bharat.webp'; // the same square of the same picture
const DRAWN = 3; // seconds the line takes to go through every row
const { sin, exp, hypot, sqrt, max, min, round, PI } = Math;

const load = (src) =>
  new Promise((done, fail) => {
    const img = new Image();
    img.onload = () => done(img);
    img.onerror = fail;
    img.src = src;
  });

/** Brightness, figure and nearness of every point of the picture, one row of numbers for each row of the drawing. */
function sample(img, rows, cols) {
  const c = document.createElement('canvas');
  c.width = cols;
  c.height = rows;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.imageSmoothingQuality = 'high';
  g.drawImage(img, 0, 0, cols, rows);
  return g.getImageData(0, 0, cols, rows).data;
}

/**
 * A face made of one line. It comes in from the left edge of the screen, runs back and forth through a circle, thick
 * where the picture is light and thin where it is dark, and leaves at the bottom. A pointer ripples it and carries a lens
 * that shows the photo underneath; `open` widens the lens to the whole circle. With `aside` the line comes in at `enter`,
 * as thick as the line it continues, and leaves on the right. Without `onToggle` it is only a picture.
 */
export default function Portrait({ slotRef, open, onToggle, mode, aside = false, enter = -4 }) {
  const still = useCalm();
  const canvas = useRef(null);
  const live = useRef({ open: false, mode, enter, wake: () => {} });

  useEffect(() => {
    Object.assign(live.current, { open, mode, enter });
    live.current.wake();
  }, [open, mode, enter]);

  useEffect(() => {
    const now = live.current;
    const el = canvas.current;
    const g = el.getContext('2d');
    const s = { raf: 0, from: 0, last: 0, seen: true, pulses: [], tilt: [0, 0], aim: [0, 0], at: null, touched: false, lens: { x: 0, y: 0, r: 0 } };
    const area = el.offsetParent; // the whole first screen
    let box;
    let map;
    let photo;
    let picture;
    let gone = false;

    const fit = () => {
      const a = area.getBoundingClientRect();
      const b = slotRef.current.getBoundingClientRect();
      const dpr = min(2, window.devicePixelRatio || 1);
      el.width = round(a.width * dpr);
      el.height = round(a.height * dpr);
      const size = b.width;
      const lines = round(min(100, max(58, size / 6.6)));
      const rows = aside ? lines - (lines % 2) + 1 : lines; // an odd number of rows ends on the right
      const cols = round(min(230, size / 2.6));
      box = { w: a.width, h: a.height, dpr, x: b.left - a.left, y: b.top - a.top, size, rows, cols, step: size / rows };
      box.out = leavesAt(b, a) - a.left;
      box.edge = a.width < 820 ? 4 : 5; // as thick as the rest of the page's line
      box.cx = box.x + size / 2;
      box.cy = box.y + size / 2;
      // the stretch of each row that lies inside the circle, and how much line comes before it
      let run = box.cx;
      box.spans = Array.from({ length: rows }, (_, r) => {
        const v = (r + 0.5) / rows - 0.5;
        const half = sqrt(max(0, 0.25 - v * v)) * size;
        const span = { half, before: run };
        run += half * 2 + box.step;
        return span;
      });
      box.total = run;
      if (picture) map = sample(picture, rows, cols);
      s.lens.x ||= box.cx;
      s.lens.y ||= box.cy;
    };

    const paint = (t) => {
      const { w, h, dpr, x, y, size, rows, cols, step, spans, cx } = box;
      const { open: whole } = now;
      const ink = getComputedStyle(el).color;
      const dark = el.closest('[data-mode]')?.dataset.mode !== 'paper';
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      g.fillStyle = ink;
      g.strokeStyle = ink;
      g.lineCap = 'round';
      const thin = max(0.8, step * 0.12);
      const done = still ? box.total : mix(now.enter, box.total, ease(t / DRAWN));
      const sway = still ? 0 : sin(t * 0.7) * 0.35;
      const lift = step * (1.5 + s.tilt[1] * 1.6);
      const slide = step * (s.tilt[0] * 2.6 + sway);

      // the way in
      g.lineWidth = thin;
      const top = y + step / 2;
      const door = spans[0].before - spans[0].half;
      const parts = aside && now.enter > 0 ? 24 : 1; // it thins out on its way when it carries on a thick line
      for (let i = 0; i < parts; i += 1) {
        const [a, b] = [mix(now.enter, door, i / parts), mix(now.enter, door, (i + 1) / parts)];
        if (a > done) break;
        if (parts > 1) g.lineWidth = mix(box.edge, thin, ease((i + 1) / parts));
        g.beginPath();
        g.moveTo(a, top);
        g.lineTo(min(done, b), top);
        g.stroke();
      }
      g.lineWidth = thin;

      for (let r = 0; r < rows; r += 1) {
        const { half, before } = spans[r];
        const drawn = clamp((done - before) / (half * 2 || 1));
        if (drawn <= 0) break;
        const back = r % 2 === 1; // every other row runs right to left
        const x0 = back ? cx + half - half * 2 * drawn : cx - half;
        const x1 = back ? cx + half : cx - half + half * 2 * drawn;
        const yy = y + (r + 0.5) * step;
        const grown = still ? 1 : ease((t - DRAWN * sqrt(before / box.total) * 0.9 - 0.25) / 1.1);
        const n = max(2, round((x1 - x0) / (size / cols)));
        const up = [];
        const down = [];
        for (let i = 0; i <= n; i += 1) {
          const px = mix(x0, x1, i / n);
          const col = min(cols - 1, max(0, round(((px - x) / size) * cols)));
          const k = (r * cols + col) * 4;
          const near = map[k + 2] / 255;
          const figure = map[k + 1] / 255;
          const tone = map[k] / 255;
          let dy = -near * lift * grown;
          for (const p of s.pulses) {
            const d = hypot(px - p.x, yy - p.y);
            const ring = (d - p.age * 300) / 58;
            if (ring > -3 && ring < 3) dy += p.by * exp(-p.age * 2.4 - ring * ring) * sin(d / 13 - p.age * 20);
          }
          const wide = (thin + figure * grown * step * 0.8 * (dark ? tone : 1 - tone)) / 2;
          const edge = px + near * slide * grown * (1 - ((px - cx) / (half || 1)) ** 2);
          up.push(edge, yy + dy - wide);
          down.push(edge, yy + dy + wide);
        }
        g.beginPath();
        g.moveTo(up[0], up[1]);
        for (let i = 2; i < up.length; i += 2) g.lineTo(up[i], up[i + 1]);
        for (let i = down.length - 2; i >= 0; i -= 2) g.lineTo(down[i], down[i + 1]);
        g.fill();
        // the turn into the next row
        if (drawn === 1 && r < rows - 1) {
          const side = back ? -1 : 1;
          const next = spans[r + 1].half;
          g.beginPath();
          g.moveTo(cx + side * half, yy);
          g.bezierCurveTo(cx + side * (max(half, next) + step * 0.7), yy, cx + side * (max(half, next) + step * 0.7), yy + step, cx + side * next, yy + step);
          g.stroke();
        }
      }

      // the way out, to the line that runs down the page
      const last = y + (rows - 0.5) * step;
      if (done >= box.total) {
        const u = still ? 1 : ease((t - DRAWN) / 0.5);
        const end = rows % 2 ? 1 : -1;
        const half = spans[rows - 1].half;
        const { out, edge } = box;
        const way = aside
          ? bend([cx + half, last], [cx + half + size * 0.3, last], [mix(x + size, w, 0.3), last - step], [w + 4, last - step], 40)
          : bend([cx + end * half, last], [cx + end * (half + step * 4), last], [out, mix(last, h, 0.05)], [out, h + 1], 40);
        for (let i = 1; i <= 40 * u; i += 1) {
          g.lineWidth = mix(thin, edge, ease(i / 30));
          g.beginPath();
          g.moveTo(...way[i - 1]);
          g.lineTo(...way[i]);
          g.stroke();
        }
      }

      // the lens
      const { lens } = s;
      if (lens.r > 1 && photo) {
        const full = lens.r / (size / 2);
        g.save();
        g.beginPath();
        g.arc(lens.x, lens.y, lens.r, 0, PI * 2);
        g.clip();
        g.drawImage(photo, x, y, size, size);
        g.restore();
        g.lineWidth = 5;
        g.beginPath();
        g.arc(lens.x, lens.y, lens.r, 0, PI * 2);
        if (!whole || full < 0.98) {
          const k = Math.SQRT1_2;
          const arm = min(lens.r * 0.6, 44) * clamp((1 - full) * 4);
          g.moveTo(lens.x + lens.r * k, lens.y + lens.r * k);
          g.lineTo(lens.x + (lens.r + arm) * k, lens.y + (lens.r + arm) * k);
        }
        g.stroke();
      }
    };

    /** Moves everything on by `dt` seconds. */
    const move = (t, dt) => {
      s.pulses = s.pulses.filter((p) => (p.age += dt) < 1.8);
      const soft = 1 - exp(-dt * 6);
      s.tilt = s.tilt.map((v, i) => v + (s.aim[i] - v) * soft);
      let to = { x: s.lens.x, y: s.lens.y, r: 0 };
      const small = max(52, box.size * 0.125);
      const tour = t - DRAWN - 1.1; // the lens crosses the face once, so people know it is there
      if (now.open) to = { x: box.cx, y: box.cy, r: box.size / 2 };
      else if (s.at) to = { ...s.at, r: small };
      else if (!s.touched && !still && tour > 0 && tour < 3) {
        const u = ease(tour / 2.8);
        to = { x: box.x + box.size * mix(0.2, 0.68, u), y: box.y + box.size * (0.36 + 0.1 * sin(u * PI * 2)), r: tour < 2.5 ? small : 0 };
        if (s.lens.r < 2) Object.assign(s.lens, { x: to.x, y: to.y });
      }
      const pull = still ? 1 : 1 - exp(-dt * (now.open ? 7 : 13));
      const grow = still ? 1 : 1 - exp(-dt * 8);
      s.lens.x += (to.x - s.lens.x) * pull;
      s.lens.y += (to.y - s.lens.y) * pull;
      s.lens.r += (to.r - s.lens.r) * grow;
    };

    const step = (time) => {
      s.raf = 0;
      if (!map || !s.seen) return;
      s.from ||= time;
      const dt = min(0.05, (time - (s.last || time)) / 1000);
      s.last = time;
      const t = (time - s.from) / 1000;
      move(t, dt);
      paint(t);
      if (!still) s.raf = requestAnimationFrame(step);
    };
    const wake = () => {
      if (!s.raf) s.raf = requestAnimationFrame(step);
    };
    now.wake = wake;

    const spot = (e) => {
      const b = el.getBoundingClientRect();
      return { x: e.clientX - b.left, y: e.clientY - b.top };
    };
    const inside = (p) => hypot(p.x - box.cx, p.y - box.cy) < box.size / 2;
    const onMove = (e) => {
      const p = spot(e);
      s.aim = [clamp((p.x - box.cx) / box.size + 0.5) * 2 - 1, clamp((p.y - box.cy) / box.size + 0.5) * 2 - 1];
      const was = s.at;
      s.at = inside(p) ? p : null;
      if (s.at) {
        s.touched = true;
        const far = s.mark ? hypot(p.x - s.mark.x, p.y - s.mark.y) : 999;
        if (!was && s.lens.r < 4) Object.assign(s.lens, p);
        if (far > 46 && !now.open) {
          s.mark = p;
          s.pulses = [...s.pulses.slice(-5), { ...p, age: 0, by: box.step * 1.1 }];
        }
      }
      wake();
    };
    const onLeave = () => {
      s.at = null;
      s.aim = [0, 0];
      wake();
    };
    const hit = slotRef.current;
    area.addEventListener('pointermove', onMove);
    area.addEventListener('pointerleave', onLeave);
    hit.addEventListener('pointerdown', onMove);

    fit();
    const ro = new ResizeObserver(() => {
      fit();
      wake();
    });
    ro.observe(area);
    const io = new IntersectionObserver(([e]) => {
      s.seen = e.isIntersecting;
      s.last = 0;
      if (s.seen) wake();
    });
    io.observe(area);
    load(DATA).then((img) => {
      if (gone) return;
      picture = img;
      fit();
      wake();
    }, () => {});
    load(PHOTO).then((img) => {
      photo = img;
      if (!gone) wake();
    }, () => {});

    return () => {
      gone = true;
      cancelAnimationFrame(s.raf);
      ro.disconnect();
      io.disconnect();
      area.removeEventListener('pointermove', onMove);
      area.removeEventListener('pointerleave', onLeave);
      hit.removeEventListener('pointerdown', onMove);
      now.wake = () => {};
    };
  }, [still, slotRef, aside]);

  return (
    <>
      <canvas ref={canvas} className="cr-canvas" aria-hidden="true" />
      {onToggle ? <button ref={slotRef} type="button" className="cr-slot" onClick={onToggle} aria-pressed={open} aria-label="Bharat's portrait, drawn with one line. Show the photo" /> : <span ref={slotRef} className="cr-slot" />}
    </>
  );
}
