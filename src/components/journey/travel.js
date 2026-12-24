import { flushSync } from 'react-dom';
import { LIVE_SUBJECTS, subjectOf } from '../../data/catalogue';
import { layLine, lineOnPage, underline } from './line';
import { ACTS } from './acts';
import { focus, lensAt, look } from './lens';
import { N, flat, mix, inOut, part, readDoor, readTitle, surface } from './stage';
import { PEN_IN, PEN_OUT, copyWritten, pen, readWritten } from './pen';
import { isCalm } from '../../utils/motion';

/**
 * Moving between pages as if they were one place. The next page already lies inside the word that was tapped, very small;
 * the camera flies into it until it fills the screen, and flies back out the same way. Pages on the same level lie side
 * by side. Neither page brings its own background: one ground lies under both, and changes colour on the way.
 *
 * Opening a chapter is more than a flight: each subject makes the chapter's name in its own way (acts.js).
 *
 * The browser's View Transitions take a picture of the old page and keep the new one live, so only two pictures move.
 */
const root = import.meta.env.SSR ? null : document.documentElement;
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

/** How deep a page lies: home, then the subjects, then lessons, then their practice and summary. */
function depth(path) {
  if (path === '/') return 0;
  if (path === '/subjects' || path === '/creator') return 1;
  if (/^\/subjects\/[^/]+\/(chapters|dashboard)$/.test(path)) return 2;
  return /\/(practice|summary)$/.test(path) ? 4 : 3;
}
const chapter = (path) => path.replace(/\/(notes|summary)$/, '');
/** Between a lesson and its own quick summary, which the pen opens and closes (pen.js). */
const byPen = (from, to) => chapter(from) === chapter(to) && from.endsWith('/summary') !== to.endsWith('/summary');
/** Whether this move opens a chapter ('in') or closes it back into its subject page ('out'), and in which subject. */
function opening(from, to, back, tapped) {
  if (depth(to) === 3 && (depth(from) < 3 || (depth(from) === 3 && !back && tapped && chapter(from) !== chapter(to)))) return ['in', subjectOf(to)];
  return depth(from) === 3 && depth(to) === 2 ? ['out', subjectOf(from)] : [];
}
const order = (path) => LIVE_SUBJECTS.findIndex((s) => s.id === subjectOf(path));

/** 'in', 'out', or for neighbours 1 (to the right) or -1. */
export function heading(from, to, back) {
  const d = depth(to) - depth(from);
  if (d) return d > 0 ? 'in' : 'out';
  return (order(to) - order(from) || (back ? -1 : 1)) > 0 ? 1 : -1;
}

let tapped = null;
if (!import.meta.env.SSR) document.addEventListener('click', (e) => {
  const el = e.target.closest?.('a[href^="/"], [data-to], [role="option"]');
  tapped = el ? { el, at: performance.now() } : null;
}, true);
/** What was tapped to start this move, if anything was. */
export const tappedNow = () => (tapped && performance.now() - tapped.at < 400 && tapped.el.isConnected ? tapped.el : null);

const words = (el) => el.textContent.trim().toLowerCase();
const nameIn = (el) => el.querySelector('.cw-name, .sh-name, strong') || el;
const title = () => [...document.querySelectorAll('[data-title]')].find((h) => h.getBoundingClientRect().width > 0) || [...document.querySelectorAll('h1')].find((h) => h.getBoundingClientRect().width > 0);

/** Where a text starts on the screen, its size, and whether it is on one line. */
function place(el) {
  if (!el) return null;
  const range = document.createRange();
  range.selectNodeContents(el);
  const lines = [...range.getClientRects()].filter((r) => r.width > 1);
  const box = range.getBoundingClientRect();
  if (!lines.length || box.bottom < 0 || box.top > window.innerHeight) return null;
  return { x: box.left, y: box.top, w: box.width, h: box.height, size: parseFloat(getComputedStyle(el).fontSize), single: getComputedStyle(el).writingMode === 'horizontal-tb' && box.height < lines[0].height * 1.6 };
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
  const door = doors.find((a) => words(nameIn(a)) === name) || doors.find((a) => a.closest('[data-i]')) || doors[0];
  if (!door) return null;
  const r = door.getBoundingClientRect();
  if (r.top < 64 || r.bottom > window.innerHeight - 8) window.scrollTo(0, window.scrollY + r.top - window.innerHeight * 0.45);
  return nameIn(door);
}

/** The moving drawing of a chapter on its subject page, which goes along to the chapter page. */
function pictureOf(door) {
  const li = door?.closest('[data-i]');
  return li?.querySelector('.cw-art') || (li?.classList.contains('is-lit') && li.closest('.ch')?.querySelector('.pr-art, .tr-art')) || null;
}

/** Sets an act up. title is the chapter's name on its own page, door what was tapped on the other. → draw(t) */
function prepare(act, line, { title, door, end, back }) {
  const brush = surface(line.svg);
  const set = brush.type(title);
  const moves = title.home !== title.letters;
  let settled = 0;
  const type = Object.assign((i, p) => {
    const l = title.letters[i];
    const at = { x: l.x, y: l.y, k: 1, ...p };
    if (settled) {
      const h = title.home[i];
      Object.assign(at, { x: mix(at.x, h.x, settled), y: mix(at.y, h.y, settled), k: mix(at.k, h.size / l.size, settled) });
      if (h.x + h.w > title.edge) at.o = (at.o ?? 1) * (1 - settled); // cut off at the end of a narrow bar
    }
    set.set(i, at);
  }, { g: set.g });
  const draw = act({ title, door, end, back, line: line.path, pen: (name) => brush.add('path', name), brush, type, faint: end.faint !== false, w: window.innerWidth });
  return (t) => {
    settled = moves ? inOut(part(t, 0.72, 0.93)) : 0;
    draw(t);
  };
}

let running = null;
const opened = new Set(); // chapters opened since the site loaded: the second time goes faster
const painted = new Set(); // pages opened since the site loaded: the first time, a page takes longer to paint

/** Moves from one page to the next. `swap` puts the next page in place, and is always called. */
export async function travel({ from, to, back, swap, link }) {
  running?.skipTransition();
  const found = document.querySelector('dialog[open] [aria-selected="true"]'); // leaving from the search screen
  const [opens, subject] = found && depth(to) !== 3 ? [] : opening(found ? '/' : from, to, back, found || link);
  const lens = found && !opens ? lensAt(found.closest('dialog')) : null;
  const way = opens || (lens ? 'lens' : heading(from, to, back));
  let scene = opens && ACTS[subject];
  let hand = !scene && !lens && (way === 'in' || way === 'out') && byPen(from, to);
  const written = hand && way === 'out' ? readWritten() : null;
  if (way === 'out' && !written) hand = false; // scrolled past the name: nothing to take back
  const near = found || (link && !link.closest('.nv, .sbar, .ft') ? link : null);
  const oldGround = ground();
  const oldTitle = title();
  const oldName = oldTitle && words(oldTitle);
  const start = way === 'out' ? oldTitle : hand ? doorTo(to) : near && nameIn(near);
  if (hand && way === 'in' && !start) hand = false;
  const a = place(start) || { x: window.innerWidth / 2, y: window.innerHeight * 0.45, w: 0, h: 0, size: 0 };
  const oldLine = lineOnPage();
  const colours = [inkOf(oldGround.els[0])];
  const line = layLine(hand ? null : oldLine || (a.w ? underline(a) : null), colours[0]);
  const marked = [];
  const played = [];
  const mark = (el, attr, value = '') => {
    if (!el) return;
    el.setAttribute(attr, value);
    marked.push([el, attr]);
  };
  let time = (window.innerWidth < 820 ? 780 : 960) * (lens ? 1.45 : 1);
  if (lens) root.classList.add('is-looking');
  // the name is drawn by the act, so on the page itself it waits unseen
  let name = scene && way === 'out' ? readTitle(oldTitle) : null;
  let door = scene && way === 'in' ? readDoor(near, a) : null;
  let brief = null;
  if (scene && way === 'out' && !name) scene = null;
  if (name) {
    brief = surface(line.svg).type(name);
    const { home } = name;
    home.forEach((l, i) => brief.set(i, { x: l.x, y: l.y, k: l.size / name.size, o: l.x + l.w > name.edge ? 0 : 1 }));
    mark(oldTitle, 'data-written');
  }
  if (scene) {
    time = scene.time(name?.letters.length || 16) * (window.innerWidth < 820 ? 0.9 : 1);
    if (way === 'out') time *= 0.62; // on the way back the name is known already
    else if (opened.has(chapter(to))) time *= 0.72;
    mark(way === 'in' ? pictureOf(near) : document.querySelector('.gd-art, .cs-art'), 'data-picture');
    root.classList.add('is-opening');
  }

  root.classList.add('is-going', 'is-held');
  root.style.setProperty('--go', `${time}ms`);
  root.style.setProperty('--go-ground', oldGround.colour);
  root.style.setProperty('--go-under', oldGround.colour);
  oldGround.els.forEach((el) => mark(el, 'data-ground'));
  let stand = null;
  if (hand) {
    time = way === 'in' ? PEN_IN : PEN_OUT;
    root.style.setProperty('--go', `${time}ms`);
    root.classList.add('is-penned');
    if (written) {
      stand = copyWritten(line, written);
      stand(1);
      mark(written.svg, 'data-written');
    }
  }
  const carries = !scene && !hand && way !== 1 && way !== -1 && a.single;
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
    if (scene) {
      if (way === 'in') {
        name = b && readTitle(end);
        if (name) mark(end, 'data-written');
        else scene = null;
      } else door = readDoor(end?.closest('a'), b || { x: window.innerWidth / 2, y: window.innerHeight * 0.6, w: 0, h: 0 });
      document.querySelectorAll('[data-picture]').forEach((el) => el.removeAttribute('data-picture'));
      const art = way === 'in' ? document.querySelector('.gd-art, .cs-art') : pictureOf(end);
      if (scene) mark(art, 'data-picture');
    }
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
      if (p.effect.pseudoElement === '::view-transition-new(world)' && (p.effect.getKeyframes()[0].transform || p.effect.getKeyframes()[0].clipPath)) p.currentTime = time;
    });
    play('::view-transition', { backgroundColor: [oldGround.colour, newGround.colour] });
    // both pictures hang from the top of the new page, however far each one is scrolled
    const at = (top) => (dx, dy, s) => `translate(${dx}px, ${dy + top * s - newTop}px) scale(${s})`;
    const oldAt = at(oldTop);
    const newAt = at(newTop);
    if (scene) {
      // the subject page goes, the stage is left to the name, and the chapter page comes round it
      const [before, room] = way === 'in' ? ['old', 'new'] : ['new', 'old'];
      const both = { direction: way === 'in' ? 'normal' : 'reverse', easing: 'linear' };
      const ats = way === 'in' ? [oldAt, newAt] : [newAt, oldAt];
      const come = name.home === name.letters ? 0.67 : 0.78; // a name played large goes to its place first
      const c = door.x ? [door.x, door.y] : [door.at.x, door.at.y];
      const [lx, ly, lk] = scene.leave;
      const [ax, ay, ak] = scene.arrive;
      const gone = ats[0](c[0] * (1 - lk) + lx, c[1] * (1 - lk) + ly, lk);
      const coming = ats[1]((w / 2) * (1 - ak) + ax, h * 0.4 * (1 - ak) + ay, ak);
      play(`::view-transition-${before}(world)`, [{ transform: ats[0](0, 0, 1), easing: 'cubic-bezier(0.5, 0, 0.7, 0.4)' }, { transform: gone, offset: 0.3 }, { transform: gone }], both);
      play(`::view-transition-${before}(world)`, [{ opacity: 1, easing: 'ease-in' }, { opacity: 0.002, offset: 0.24 }, { opacity: 0.002 }], both);
      play(`::view-transition-${room}(world)`, [{ transform: coming }, { transform: coming, offset: come, easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)' }, { transform: ats[1](0, 0, 1) }], both);
      play(`::view-transition-${room}(world)`, [{ opacity: 0.002 }, { opacity: 0.002, offset: come, easing: 'ease-out' }, { opacity: 1, offset: 0.95 }, { opacity: 1 }], both);
    } else if (lens) {
      // the lens of the search line goes to the name that was chosen, and the next page is seen through it
      const { inside, outside } = look(lens, a, { w, h, oldTop, newTop });
      play('::view-transition-old(world)', { transform: [oldAt(0, 0, 1), oldAt(0, 0, 1)] });
      play('::view-transition-old(world)', { clipPath: outside }, { easing: 'linear' });
      play('::view-transition-new(world)', { clipPath: inside }, { easing: 'linear' });
      play('::view-transition-new(world)', { opacity: [0.002, 1] }, { duration: 1 });
    } else if (hand) {
      // the pen makes this move; the page only changes under it
      play('::view-transition-old(world)', { transform: [oldAt(0, 0, 1), oldAt(0, 0, 1)] });
      play('::view-transition-new(world)', { transform: [newAt(0, 0, 1), newAt(0, 0, 1)] });
      play('::view-transition-old(world)', { opacity: [1, 0] }, { delay: time * 0.2, duration: time * 0.36, easing: 'ease-in' });
      play('::view-transition-new(world)', { opacity: [0.002, 1] }, { delay: time * 0.52, duration: time * 0.4, easing: 'ease-out' });
    } else if (way === 1 || way === -1) {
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
    let draw = null;
    if (hand) {
      const under = way === 'in' ? a : b;
      const there = written || readWritten();
      if (under?.w && there) {
        draw = pen(line, { under, written: there, name: stand });
        draw(way === 'in' ? 0 : 1);
      }
    }
    if (scene) {
      const end = way === 'in' ? newLine : oldLine;
      const last = name.rows[name.rows.length - 1];
      let target = end || underline({ x: last.x0, y: last.y - name.size, w: last.x1 - last.x0, h: name.size * 1.2 });
      if (end?.faint) target = flat(end[0][0], end[N - 1][0], end.reduce((sum, p) => sum + p[1], 0) / N); // the drawn thread itself is too fine to join
      else if (end) target.faint = false;
      const shut = way === 'in' ? oldLine : newLine;
      if (!door.line && shut && !door.kind) door.line = shut;
      brief?.g.remove();
      draw = prepare(scene.act, line, { title: name, door, end: target, back: way === 'out' });
      draw(way === 'in' ? 0 : 1);
    }
    hold();
    await steady(painted.has(to) ? 2 : 7);
    painted.add(to);
    if (running !== move) throw new Error('left again');
    root.classList.remove('is-held');
    played.forEach((p) => {
      p.currentTime = 0;
      p.play();
    });
    if (lens) line.act(focus(line, lens, a, newLine || underline(point), !newLine || newLine.faint, { w, h }), colours, time);
    else if (draw) line.act(draw, colours, time, way === 'out');
    else line.bend(oldLine || underline(a.w ? a : point), newLine || underline(point), colours, time, !newLine || newLine.faint);
  } catch {
    // the browser gave the move up (a hidden tab, a second tap): the next page is simply there
  }
  try {
    await move.finished;
  } catch {
    if (!swapped) swap();
  }
  if (way === 'in' && opens) opened.add(chapter(to));
  marked.forEach(([el, attr]) => el.removeAttribute(attr));
  played.forEach((p) => p.cancel()); // they would otherwise colour the first frame of the next move
  line.remove();
  if (running === move) {
    running = null;
    root.classList.remove('is-going', 'is-held', 'is-opening', 'is-looking', 'is-penned');
  }
}

/** A tap, a key or a turn of the wheel during a move means: enough, just open it. */
const enough = (e) => !e.repeat && root.matches('.is-opening, .is-looking, .is-penned') && !root.classList.contains('is-held') && running?.skipTransition();
if (!import.meta.env.SSR) ['pointerdown', 'keydown', 'wheel', 'touchmove'].forEach((what) => window.addEventListener(what, enough, { passive: true }));

export const canTravel = () => Boolean(document.startViewTransition) && !isCalm();

/** Runs a React change at once, and tells anything lying over the page (the search screen) that the page has changed. */
export function change(update) {
  flushSync(update);
  window.dispatchEvent(new Event('page-swap'));
}
