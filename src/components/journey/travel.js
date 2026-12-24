import { flushSync } from 'react-dom';
import { LIVE_SUBJECTS, subjectOf } from '../../data/catalogue';
import { layLine, lineOnPage, underline } from './line';

/**
 * Moving between pages as if they were one place. The next page already lies inside the word that was tapped, very small;
 * the camera flies into it until it fills the screen, and flies back out the same way. Pages on the same level lie side
 * by side. Neither page brings its own background: one ground lies under both, and changes colour on the way.
 *
 * The browser's View Transitions take a picture of the old page and keep the new one live, so only two pictures move.
 */
const root = document.documentElement;
const EASE = 'cubic-bezier(0.66, 0, 0.14, 1)';
/** Resolves once frames come steadily: the next page has then been painted and the way is clear. */
async function steady(frames, limit = 800) {
  const start = performance.now();
  let last = start;
  for (let good = 0; good < frames && last - start < limit;) {
    const now = await new Promise(requestAnimationFrame);
    good = now - last < 40 ? good + 1 : 0;
    last = Math.max(last, now);
  }
}
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** How deep a page lies: home, then the subjects, then lessons, then their practice. */
function depth(path) {
  if (path === '/') return 0;
  if (path === '/subjects' || path === '/creator') return 1;
  if (/^\/subjects\/[^/]+\/(chapters|dashboard)$/.test(path)) return 2;
  return path.endsWith('/practice') ? 4 : 3;
}
const order = (path) => LIVE_SUBJECTS.findIndex((s) => s.id === subjectOf(path));

/** 'in', 'out', or for neighbours 1 (to the right) or -1. */
export function heading(from, to, back) {
  const d = depth(to) - depth(from);
  if (d) return d > 0 ? 'in' : 'out';
  return (order(to) - order(from) || (back ? -1 : 1)) > 0 ? 1 : -1;
}

let tapped = null;
document.addEventListener('click', (e) => {
  const el = e.target.closest?.('a[href^="/"], [data-to], [role="option"]');
  tapped = el ? { el, at: performance.now() } : null;
}, true);
/** What was tapped to start this move, if anything was. */
export const tappedNow = () => (tapped && performance.now() - tapped.at < 400 && tapped.el.isConnected ? tapped.el : null);

const words = (el) => el.textContent.trim().toLowerCase();
const nameIn = (el) => el.querySelector('.ix-name, .sh-name, strong') || el;
const title = () => [...document.querySelectorAll('[data-title]')].find((h) => h.getBoundingClientRect().width > 0) || [...document.querySelectorAll('h1')].find((h) => h.getBoundingClientRect().width > 0);

/** Where a text starts on the screen, its size, and whether it is on one line. */
function place(el) {
  if (!el) return null;
  const range = document.createRange();
  range.selectNodeContents(el);
  const lines = [...range.getClientRects()].filter((r) => r.width > 1);
  const box = range.getBoundingClientRect();
  if (!lines.length || box.bottom < 0 || box.top > window.innerHeight) return null;
  return { x: box.left, y: box.top, w: box.width, h: box.height, size: parseFloat(getComputedStyle(el).fontSize), single: box.height < lines[0].height * 1.6 };
}

/** What is being looked at: the page, or the search screen over it. */
const world = () => document.querySelector('dialog[open]') || document.getElementById('root');

/** The colour under the whole page, and the elements that paint it: a lesson has a few, one inside the other. */
function ground() {
  const els = [];
  let colour = getComputedStyle(document.body).backgroundColor;
  const look = (el, deep) => {
    const r = el.getBoundingClientRect();
    if (r.width < window.innerWidth * 0.6 || r.height < window.innerHeight * 0.8) return;
    const own = getComputedStyle(el);
    if (!/, 0\)$|transparent/.test(own.backgroundColor)) {
      els.push(el);
      colour = own.backgroundColor;
    } else if (own.backgroundImage !== 'none') els.push(el);
    if (deep) [...el.children].forEach((child) => look(child, deep - 1));
  };
  look(world(), 6);
  return { els, colour };
}
const inkOf = (el) => (el && getComputedStyle(el).getPropertyValue('--line').trim()) || '#dfa44d';

/** The link on this page that leads to `path`: where the page we came out of lies. */
function doorTo(path, name) {
  const doors = [...document.querySelectorAll(`#root [data-to="${path}"], #root a[href="${path}"], #root a[href^="${path}?"]`)].filter((a) => !a.closest('.nv, .sbar, .ft') && a.getBoundingClientRect().width > 0);
  const door = doors.find((a) => words(nameIn(a)) === name) || doors[0];
  if (!door) return null;
  const r = door.getBoundingClientRect();
  if (r.top < 64 || r.bottom > window.innerHeight - 8) window.scrollTo(0, window.scrollY + r.top - window.innerHeight * 0.45);
  return nameIn(door);
}

let running = null;
const painted = new Set(); // pages opened since the site loaded: the first time, a page takes longer to paint

/** Moves from one page to the next. `swap` puts the next page in place, and is always called. */
export async function travel({ from, to, back, swap, link }) {
  running?.skipTransition();
  const way = heading(from, to, back);
  const near = link && !link.closest('.nv, .sbar, .ft') ? link : null;
  const oldGround = ground();
  const oldTitle = title();
  const oldName = oldTitle && words(oldTitle);
  const start = way === 'out' ? oldTitle : near && nameIn(near);
  const a = place(start) || { x: window.innerWidth / 2, y: window.innerHeight * 0.45, w: 0, h: 0, size: 0 };
  const oldLine = lineOnPage();
  const colours = [inkOf(oldGround.els[0])];
  const line = layLine(oldLine || (a.w ? underline(a) : null), colours[0]);
  const marked = [];
  const played = [];
  const mark = (el, name, value = '') => {
    if (!el) return;
    el.setAttribute(name, value);
    marked.push([el, name]);
  };
  const time = window.innerWidth < 820 ? 780 : 960;

  root.classList.add('is-going', 'is-held');
  root.style.setProperty('--go', `${time}ms`);
  root.style.setProperty('--go-ground', oldGround.colour);
  root.style.setProperty('--go-under', oldGround.colour);
  oldGround.els.forEach((el) => mark(el, 'data-ground'));
  const carries = way !== 1 && way !== -1 && a.single;
  if (carries) mark(start, 'data-word');

  const oldTop = world().getBoundingClientRect().top;
  let newTop = 0;
  let b = null;
  let newGround;
  let joined = false;
  let swapped = false;
  const move = document.startViewTransition(async () => {
    start?.removeAttribute('data-word');
    swapped = true;
    swap();
    for (let i = 0; i < 60 && document.querySelector('.app-wait'); i += 1) await wait(16);
    await wait(0);
    newGround = ground();
    newGround.els.forEach((el) => mark(el, 'data-ground'));
    root.style.setProperty('--go-under', newGround.colour); // so nothing else shows when the ground is handed back
    const end = way === 'out' ? doorTo(from, oldName) : title();
    b = place(end);
    newTop = world().getBoundingClientRect().top;
    joined = Boolean(carries && b?.single && (words(end).startsWith(words(start)) || words(start).startsWith(words(end))));
    if (joined) mark(end, 'data-word');
    colours.push(inkOf(newGround.els[0]));
    document.querySelectorAll('.ln').forEach((el) => el.setAttribute('data-arrived', ''));
  });
  running = move;

  try {
    await move.ready;
    const w = window.innerWidth;
    const h = window.innerHeight;
    const opts = (extra) => ({ duration: time, easing: EASE, fill: 'both', ...extra });
    const play = (part, frames, extra) => played.push(root.animate(frames, { ...opts(extra), pseudoElement: part }));
    // while held, the next page lies unseen at its full size, so it is painted once and sharp
    const hold = () => played.forEach((p) => {
      p.pause();
      if (p.effect.pseudoElement === '::view-transition-new(world)' && p.effect.getKeyframes()[0].transform) p.currentTime = time;
    });
    play('::view-transition', { backgroundColor: [oldGround.colour, newGround.colour] });
    // both pictures hang from the top of the new page, however far each one is scrolled
    const at = (top) => (dx, dy, s) => `translate(${dx}px, ${dy + top * s - newTop}px) scale(${s})`;
    const oldAt = at(oldTop);
    const newAt = at(newTop);
    if (way === 1 || way === -1) {
      play('::view-transition-old(world)', { transform: [oldAt(0, 0, 1), oldAt(-way * w, 0, 1)] });
      play('::view-transition-new(world)', { transform: [newAt(way * w, 0, 1), newAt(0, 0, 1)] });
      play('::view-transition-new(world)', { opacity: [0.002, 1] }, { duration: 1 });
    } else {
      // one camera for both pages: the same point of the world stays under the same word all the way
      const q = b || { x: way === 'in' ? w * 0.12 : w / 2, y: h * 0.3, size: 0 };
      let k = a.size && q.size ? q.size / a.size : 0;
      if (way === 'in') k = Math.min(6, Math.max(1.5, k || 2.4));
      else k = Math.max(1 / 6, Math.min(1 / 1.5, k || 1 / 2.4));
      play('::view-transition-old(world)', { transform: [oldAt(0, 0, 1), oldAt(q.x - a.x * k, q.y - a.y * k, k)] });
      play('::view-transition-new(world)', { transform: [newAt(a.x - q.x / k, a.y - q.y / k, 1 / k), newAt(0, 0, 1)] });
      play('::view-transition-old(world)', { opacity: [1, 0] }, { duration: time * 0.42, easing: 'ease-in' });
      play('::view-transition-new(world)', { opacity: [0.002, 1] }, { delay: time * 0.26, duration: time * 0.44, easing: 'ease-out' });
    }
    const newLine = lineOnPage();
    const point = b?.w ? b : { x: w * 0.1, y: h * 0.3, w: w * 0.3, h: 0 };
    hold();
    await steady(painted.has(to) ? 2 : 7);
    painted.add(to);
    if (running !== move) throw new Error('left again');
    root.classList.remove('is-held');
    played.forEach((p) => {
      p.currentTime = 0;
      p.play();
    });
    line.bend(oldLine || underline(a.w ? a : point), newLine || underline(point), colours, time, !newLine || newLine.faint);
  } catch {
    // the browser gave the move up (a hidden tab, a second tap): the next page is simply there
  }
  try {
    await move.finished;
  } catch {
    if (!swapped) swap();
  }
  marked.forEach(([el, name]) => el.removeAttribute(name));
  played.forEach((p) => p.cancel()); // they would otherwise colour the first frame of the next move
  line.remove();
  if (running === move) {
    running = null;
    root.classList.remove('is-going', 'is-held');
  }
}

export const canTravel = () => Boolean(document.startViewTransition) && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Runs a React change at once, and tells anything lying over the page (the search screen) that the page has changed. */
export function change(update) {
  flushSync(update);
  window.dispatchEvent(new Event('page-swap'));
}
