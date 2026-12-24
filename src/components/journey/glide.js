import { flushSync } from 'react-dom';
import { isCalm } from '../../utils/motion';

/**
 * Moving about inside a lesson, with the same camera that moves between pages (see travel.js). Steps lie side by side,
 * the parts of a step lie one under the other, and the list of steps is the same place seen from further away.
 *
 * Two things travel on their own while the rest moves:
 *  - words: text drawn with <Words> flies to where the same text stands next (a button's words become the heading)
 *  - anything marked data-keep, such as a line of a poem, goes to the element with the same mark
 */
const root = import.meta.env.SSR ? null : document.documentElement;
const EASE = 'cubic-bezier(0.62, 0, 0.12, 1)';
const MOST = 26; // things that may travel on their own at once

const still = () => !document.startViewTransition || isCalm();
const seen = (el) => {
  const r = el.getBoundingClientRect();
  return r.width > 0 && r.bottom > 0 && r.top < window.innerHeight && r.right > 0 && r.left < window.innerWidth;
};
const safe = (id) => `keep-${String(id).replace(/[^\w-]/g, '-')}`;
const stageNow = (part) => (part && document.querySelector(part)) || document.querySelector('.gd-stage');
const sameWords = (text) => [...document.querySelectorAll('[data-words]')].filter((el) => el.dataset.words === text && seen(el));

/** Where a drawing really is: an svg is centred in its box when the box has other proportions. */
const drawingIn = (selector) => {
  const svg = document.querySelector(selector)?.querySelector('svg');
  if (!svg) return null;
  const r = svg.getBoundingClientRect();
  const v = svg.viewBox.baseVal;
  const k = v?.width ? Math.min(r.width / v.width, r.height / v.height) : 0;
  const [width, height] = k ? [v.width * k, v.height * k] : [r.width, r.height];
  return { left: r.left + (r.width - width) / 2, top: r.top + (r.height - height) / 2, width };
};

let running = null;
let clearLast = null; // takes the names off a move that a newer one has replaced

/**
 * way: 1 and -1 for neighbours, 'down' for the next part of this step, 'in' and 'out' for the list of steps.
 * swap makes the change; settle then scrolls to where the camera should end.
 * hold (a selector) holds a drawing the camera flies into or out of. Both views are laid over it, so it simply grows.
 * from is the element whose words travel. part limits a sideways move to one area of the step.
 */
export async function glide({ way, swap, settle, from, part, hold }) {
  running?.skipTransition();
  clearLast?.();
  if (still()) {
    flushSync(swap);
    settle?.();
    return;
  }

  const named = [];
  const name = (el, value) => {
    el.style.viewTransitionName = value;
    named.push(el);
  };
  const clear = () => named.splice(0).forEach((el) => { el.style.viewTransitionName = ''; });
  clearLast = clear;
  const letters = (el) => [...el.children].forEach((w, i) => name(w, `word-${i}`));

  const wide = window.innerWidth >= 820;
  const time = part ? (wide ? 560 : 480) : wide ? 820 : 640;
  const wordsFrom = from?.matches?.('[data-words]') ? from : from?.querySelector?.('[data-words]');
  const text = wordsFrom && seen(wordsFrom) ? wordsFrom.dataset.words : '';
  const held = hold && drawingIn(hold);
  const start = held || (wordsFrom || from)?.getBoundingClientRect();
  const oldStage = stageNow(part);
  if (!oldStage) {
    flushSync(swap);
    settle?.();
    return;
  }
  const oldTop = oldStage.getBoundingClientRect().top;
  const zoom = way === 'in' || way === 'out';
  const kept = new Set();
  name(oldStage, 'stage');
  document.querySelectorAll('[data-bar]').forEach((el) => seen(el) && name(el, el.dataset.bar));
  if (text) letters(wordsFrom);
  if (!zoom) {
    document.querySelectorAll('.gd-stage [data-keep]').forEach((el) => {
      if (kept.size >= MOST || kept.has(safe(el.dataset.keep)) || !seen(el) || (part && !oldStage.contains(el))) return;
      kept.add(safe(el.dataset.keep));
      name(el, safe(el.dataset.keep));
    });
  }
  root.style.setProperty('--glide', `${time}ms`);
  root.classList.add('is-gliding');

  let end;
  let newTop = 0;
  let swapped = false;
  const alone = new Set(kept);
  const move = document.startViewTransition(() => {
    clear();
    swapped = true;
    flushSync(swap);
    settle?.();
    if (running !== move) return; // a newer move has already started
    const stage = stageNow(part) || stageNow();
    if (!stage) return;
    name(stage, 'stage');
    newTop = stage.getBoundingClientRect().top;
    document.querySelectorAll('[data-bar]').forEach((el) => seen(el) && name(el, el.dataset.bar));
    const to = text && sameWords(text)[0];
    if (to) {
      letters(to);
      end = to.getBoundingClientRect();
    }
    if (held) end = drawingIn(hold);
    if (zoom) return;
    document.querySelectorAll('.gd-stage [data-keep]').forEach((el) => {
      const id = safe(el.dataset.keep);
      if (!alone.has(id) || !seen(el)) return;
      alone.delete(id);
      name(el, id);
    });
  });
  running = move;
  const played = [];
  const play = (target, frames, extra) => played.push(root.animate(frames, { duration: time, easing: EASE, fill: 'both', ...extra, pseudoElement: `::view-transition-${target}` }));

  try {
    await move.ready;
    const w = window.innerWidth;
    const at = (x, y, k = 1) => `translate(${x}px, ${y}px) scale(${k})`;
    const drop = oldTop - newTop; // how far the old picture hangs from the top of the new one
    if (way === 'down') {
      play('old(stage)', { opacity: [0, 0] });
      play('new(stage)', { transform: [at(0, drop), at(0, 0)], opacity: [1, 1] });
    } else if (zoom) {
      const a = start || { left: w / 2, top: window.innerHeight * 0.4 };
      const b = end || { left: way === 'in' ? w * 0.08 : w / 2, top: window.innerHeight * 0.3 };
      const k = held && end ? end.width / start.width : way === 'in' ? 2.3 : 1 / 2.3;
      play('old(stage)', { transform: [at(0, drop), at(b.left - a.left * k, b.top - (a.top - oldTop) * k - newTop, k)] });
      play('new(stage)', { transform: [at(a.left - b.left / k, a.top - newTop - (b.top - newTop) / k, 1 / k), at(0, 0)] });
      play('old(stage)', { opacity: [1, 0] }, { duration: time * 0.45, easing: 'ease-in' });
      play('new(stage)', { opacity: [0, 1] }, { delay: time * 0.22, duration: time * 0.5, easing: 'ease-out' });
    } else {
      // when something stays (a verse, the answer sheet), the rest only gives way to it and re-forms around it
      const stays = alone.size < kept.size;
      const soft = stays || (part && wide);
      const far = stays ? Math.min(110, w * 0.16) : part ? Math.min(w, oldStage.offsetWidth || w) * (wide ? 0.5 : 1.06) : w;
      const slide = { transform: [at(0, drop), at(-way * far, drop)], opacity: soft ? [1, 0, 0] : [1, 1] };
      play('old(stage)', slide);
      play('new(stage)', { transform: [at(way * far, 0), at(0, 0)], opacity: soft ? [0, 0, 1] : [1, 1] });
      // where the writing on the sheet changes, the old words are gone before the new ones come, so they never overlap
      if (stays) kept.forEach((id) => {
        if (alone.has(id) || !/^keep-(bit|sheet)/.test(id)) return;
        play(`old(${id})`, { opacity: [1, 0, 0] });
        play(`new(${id})`, { opacity: id === 'keep-sheet' ? [0, 1, 1] : [0, 0, 1] });
      });
      alone.forEach((id) => {
        play(`group(${id})`, { translate: ['0px 0px', `${-way * far}px 0px`] });
        play(`old(${id})`, { opacity: slide.opacity });
      });
    }
    // the words leave one after another
    document.getAnimations().forEach((a) => {
      const i = /\(word-(\d+)\)/.exec(a.effect?.pseudoElement || '')?.[1];
      if (i) a.effect.updateTiming({ delay: Math.min(i, 9) * (zoom ? 9 : 26) });
    });
  } catch {
    // the browser gave the move up (a second tap, a hidden tab): the next step is simply there
  }
  try {
    await move.finished;
  } catch {
    if (!swapped) {
      flushSync(swap);
      settle?.();
    }
  }
  played.forEach((p) => p.cancel());
  if (running === move) {
    clear();
    running = null;
    root.classList.remove('is-gliding');
  }
}
