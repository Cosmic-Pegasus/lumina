import { useSyncExternalStore } from 'react';

/**
 * The sounds of a study desk: pencil, paper, chalk, a glass, a tuning fork and an evening bell. They are worked out here as
 * they play, so nothing is downloaded and no two pencil strokes are the same. All bells and bars share one scale (D).
 * A sound only answers something the student did. The button in the top bar turns them all off.
 */
const KEY = 'lumina-sound'; // 'off', or missing
const listeners = new Set();
let choice = null;
try {
  choice = localStorage.getItem(KEY);
} catch {
  // no storage: the choice lasts until the page closes
}
const isOn = () => choice !== 'off';

let ctx = null;
let out = null;
let hiss = null;

/** Browsers allow sound only after a tap, so the first one that plays starts from there. */
function wake() {
  if (ctx) return;
  const Audio = window.AudioContext || window.webkitAudioContext;
  if (!Audio) return;
  ctx = new Audio();
  out = ctx.createGain();
  out.gain.value = 0.5;
  const soft = ctx.createDynamicsCompressor(); // two sounds at once never get loud
  out.connect(soft).connect(ctx.destination);
  hiss = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = hiss.getChannelData(0);
  for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
}

const about = (v, by = 0.08) => v * (1 + (Math.random() * 2 - 1) * by);

/** Something struck: `parts` are [times the note, loudness, seconds it rings]. */
function ring(at, note, loud, parts) {
  parts.forEach(([times, part, long]) => {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = note * times;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(loud * part, at + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, at + long);
    o.connect(g).connect(out);
    o.start(at);
    o.stop(at + long + 0.02);
  });
}

/** Something rubbed: a band of noise. `shape` is how hard it presses along the way. */
function rub(at, long, loud, from, to, narrow, shape) {
  const s = ctx.createBufferSource();
  const f = ctx.createBiquadFilter();
  const g = ctx.createGain();
  s.buffer = hiss;
  s.loop = true;
  f.type = 'bandpass';
  f.Q.value = narrow;
  f.frequency.setValueAtTime(from, at);
  f.frequency.exponentialRampToValueAtTime(to, at + long);
  g.gain.value = 0;
  g.gain.setValueCurveAtTime(Float32Array.from(shape, (v) => v * loud * 2.6), at, long); // noise sounds far quieter than a note
  s.connect(f).connect(g).connect(out);
  s.start(at, Math.random() * 1.5);
  s.stop(at + long + 0.02);
}

/** How hard a pencil presses: it lands, drags over the grain of the paper, and lifts. */
const grain = (n, rough) => Array.from({ length: n }, (_, i) => Math.min(1, i / 2) * Math.min(1, (n - 1 - i) / 4) * (1 - rough * Math.random()));
const pencil = (at, long, loud = 0.16) => rub(at, long, loud, about(2600), about(3600), 0.9, grain(Math.max(12, Math.round(long * 110)), 0.6));

const BAR = [[1, 1, 0.5], [3.93, 0.22, 0.12], [9.2, 0.05, 0.05]];
const BELL = [[0.5, 0.35, 2.4], [1, 1, 2.2], [1.19, 0.18, 1.2], [2, 0.4, 1.3], [2.74, 0.16, 0.7], [4.07, 0.07, 0.4]];
const BOWL = [[1, 1, 4], [1.006, 0.7, 4], [2.71, 0.28, 2], [5.15, 0.06, 0.9]];
const GLASS = [[1, 1, 0.42], [2.32, 0.4, 0.26], [4.25, 0.15, 0.12]];

/** Handwriting for `ms`: one up-and-down of the pen after another. */
function sign(at, ms) {
  let t = 0;
  while (t < ms / 1000 - 0.06) {
    const long = about(0.15, 0.3);
    pencil(at + t, long, about(0.13, 0.25));
    t += long * 0.86;
  }
}

const SOUNDS = {
  // the lesson
  line: (t) => pencil(t, about(0.2, 0.2)),
  page: (t) => rub(t, 0.26, 0.17, 900, about(2600), 0.6, [0, 0.35, 0.8, 1, 0.7, 0.4, 0.2, 0.08, 0]),
  right: (t) => { pencil(t, 0.22, 0.12); ring(t + 0.12, 440, 0.2, BAR); ring(t + 0.24, 587.3, 0.24, BAR); },
  wrong: (t) => { pencil(t, 0.09, 0.14); pencil(t + 0.12, 0.09, 0.14); ring(t + 0.1, 146.8, 0.24, [[1, 1, 0.26], [2.4, 0.2, 0.08]]); },
  done: (t) => { ring(t + 0.16, 587.3, 0.15, BELL); ring(t + 0.42, 880, 0.1, BELL); },
  // the site
  sign: (t, ms = 900) => sign(t, ms),
  star: (t) => ring(t, 1174.7, 0.09, BELL),
  light: (t) => { ring(t, 1600, 0.2, [[1, 1, 0.03], [1.7, 0.6, 0.02]]); ring(t + 0.03, 880, 0.12, BAR); },
  dark: (t) => { ring(t, 1100, 0.2, [[1, 1, 0.03], [1.7, 0.6, 0.02]]); ring(t + 0.03, 440, 0.15, BAR); },
  in: (t) => ring(t, 293.7, 0.2, BOWL),
  out: (t) => ring(t, 220, 0.22, BOWL),
  // the subjects, each heard as its line draws itself
  english: (t) => sign(t, 620),
  physics: (t) => ring(t, 440, 0.17, [[1, 1, 1.3], [1.007, 0.7, 1.3], [6.27, 0.06, 0.12]]),
  chemistry: (t) => { ring(t, 1760, 0.17, GLASS); ring(t + 0.11, 2349, 0.12, GLASS); },
  mathematics: (t) => {
    [0, 0.13].forEach((d) => ring(t + d, about(900), 0.1, [[1, 1, 0.03], [2.6, 0.5, 0.02]]));
    rub(t + 0.24, 0.34, 0.2, 1700, 2500, 2.2, grain(40, 0.8));
  },
  'physical-education': (t) => [0, 0.27, 0.46, 0.59].forEach((d, i) => {
    ring(t + d, 120 + i * 8, 0.42 / (1 + i * 0.7), [[1, 1, 0.15], [1.6, 0.4, 0.07], [3.4, 0.12, 0.03]]);
  }),
};

/** Plays a sound by name. `unasked` marks one that comes from scrolling: it is heard only once the student has tapped something. */
export function play(name, { ms, unasked = false } = {}) {
  if (!isOn() || !SOUNDS[name] || document.hidden || (unasked && ctx?.state !== 'running')) return;
  try {
    wake();
    if (!ctx) return;
    const now = () => SOUNDS[name](ctx.currentTime + 0.01, ms);
    if (ctx.state === 'running') now();
    else {
      const asked = performance.now();
      ctx.resume().then(() => performance.now() - asked < 400 && now(), () => {}); // one that comes late answers nothing
    }
  } catch {
    // a browser that will not play a sound still teaches
  }
}

export function toggleSound() {
  choice = isOn() ? 'off' : 'on';
  try {
    localStorage.setItem(KEY, choice);
  } catch {
    // see above
  }
  play('star');
  listeners.forEach((tell) => tell());
}

const watch = (tell) => {
  listeners.add(tell);
  return () => listeners.delete(tell);
};
export const useSound = () => useSyncExternalStore(watch, isOn, () => true);
