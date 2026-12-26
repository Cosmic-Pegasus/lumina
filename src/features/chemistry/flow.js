/**
 * Keeps every picture and panel of a chemistry page in motion between two states.
 *
 * A scene only says where things are now. When a tap changes that, the page is caught before it is painted, put back to
 * how it looked, and led to the new state: shapes glide, words and shapes that come or go fade over each other, and boxes
 * grow or shrink so that nothing below them jumps. A second tap half way carries on from what is on show.
 *
 * An svg marked data-own moves by itself and is left alone. Colours and see-through states move by css (chemistry.css).
 */
import { isCalm } from '../../utils/motion';

const SHAPE = ['d', 'x', 'y', 'x1', 'y1', 'x2', 'y2', 'cx', 'cy', 'r', 'rx', 'ry', 'width', 'height', 'points', 'transform', 'viewBox'];
const NUMBER = /-?(?:\d+\.?\d*|\.\d+)(?:e-?\d+)?/gi;
const MOVE = 560;
const EASE = 'cubic-bezier(0.45, 0, 0.15, 1)';
const inOut = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
const out = (t) => 1 - (1 - t) ** 3;
const nums = (s) => (s.match(NUMBER) || []).map(Number);
const words = (s) => s.replace(NUMBER, '#').replace(/[\s,]+/g, ' ').trim();

/* ── Shapes ───────────────────────────────────────────────────────────── */

const moving = new Map(); // element → { attribute: glide }
const touched = new WeakMap(); // svg → when it last changed
let raf = 0;
let watcher = null;

/** "ML" next to "MLML": a double bond opens out of the single one, and closes back into it. */
function evenOut(a, b) {
  const split = (s) => s.match(/M[^M]*/g) || [];
  const [p, q] = [split(a), split(b)];
  if (p.length === q.length || !p.length || !q.length) return null;
  const plain = (l) => l.every((s) => words(s) === words(p[0]));
  if (!plain(p) || !plain(q)) return null;
  const n = Math.max(p.length, q.length);
  const fill = (l) => Array.from({ length: n }, (_, i) => l[i] || l[0]).join('');
  return [fill(p), fill(q)];
}

/** The way from one value to another, or null when their shapes have nothing in common. */
function path(name, a, b) {
  let [p, q] = [a, b];
  if (words(p) !== words(q)) {
    const even = name === 'd' && evenOut(p, q);
    if (!even) return null;
    [p, q] = even;
  }
  const [from, to] = [nums(p), nums(q)];
  if (from.length !== to.length) return null;
  if (name === 'd' && /a/i.test(q)) {
    // the two flags of an arc are not lengths: they cannot be half way
    let i = 0;
    for (const part of q.match(/[a-z][^a-z]*/gi) || []) {
      const n = nums(part).length;
      if (/a/i.test(part[0])) for (let k = 0; k < n; k += 7) if (from[i + k + 3] !== to[i + k + 3] || from[i + k + 4] !== to[i + k + 4]) return null;
      i += n;
    }
  }
  return { from, to, shape: q.split(NUMBER) };
}

const write = (g, k) => g.shape.reduce((s, x, i) => s + x + (i < g.to.length ? `${i && !g.shape[i] ? ' ' : ''}${Math.round((g.from[i] + (g.to[i] - g.from[i]) * k) * 100) / 100}` : ''), '');

function tick(now) {
  raf = 0;
  moving.forEach((all, el) => {
    Object.entries(all).forEach(([name, g]) => {
      g.start ??= now;
      const t = Math.min(1, (now - g.start) / g.ms);
      g.shown = t < 1 ? write(g, g.ease(t)) : g.end;
      el.setAttribute(name, g.shown);
      if (t === 1) delete all[name];
    });
    if (!Object.keys(all).length || !el.isConnected) moving.delete(el);
  });
  watcher?.takeRecords(); // these were ours
  if (moving.size) raf = requestAnimationFrame(tick);
}

function glide(el, name, from, end, quick) {
  const g = path(name, from, end);
  const all = moving.get(el) || {};
  if (!g) {
    delete all[name];
    return false;
  }
  const again = Boolean(all[name]);
  all[name] = { ...g, end, shown: from, ms: quick ? 130 : MOVE, ease: quick || again ? out : inOut };
  moving.set(el, all);
  el.setAttribute(name, from);
  raf ||= requestAnimationFrame(tick);
  return true;
}

/* ── Things that come and go ──────────────────────────────────────────── */

const appear = (el, ms = 420, delay = 90) => el.animate([{ opacity: 0 }, {}], { duration: ms, delay, easing: 'ease-out', fill: 'backwards' });

function ghost(el, ms = 300) {
  el.setAttribute('aria-hidden', 'true');
  el.setAttribute('data-ghost', '');
  el.removeAttribute('id');
  const a = el.animate([{}, { opacity: 0 }], { duration: ms, easing: 'ease-in-out', fill: 'forwards' });
  a.onfinish = () => { el.remove(); watcher?.takeRecords(); };
}

/** A copy of a picture laid over itself, fading away while the picture starts on something else. */
export function leaveGhost(svg, ms = 340) {
  if (!svg || isCalm()) return;
  const copy = svg.cloneNode(true);
  copy.setAttribute('data-own', '');
  Object.assign(copy.style, { position: 'absolute', left: `${svg.offsetLeft ?? 0}px`, top: '0', pointerEvents: 'none' });
  const [r, p] = [svg.getBoundingClientRect(), (svg.parentNode.offsetParent === null ? document.body : svg.parentNode).getBoundingClientRect()];
  Object.assign(copy.style, { left: `${r.left - p.left}px`, top: `${r.top - p.top}px`, width: `${r.width}px`, height: `${r.height}px`, margin: 0, maxWidth: 'none' });
  svg.parentNode.append(copy);
  ghost(copy, ms);
}

/* ── Boxes ────────────────────────────────────────────────────────────── */

const BOX = 'div, p, figure, ul, ol, li, dl, section, figcaption, h3, button, .cn-shelf, svg';
let before = null; // the page as it was when the student last touched it

/** Where a box stands in the box it is placed against. An svg has no offset of its own. */
function spotOf(el, r) {
  if (el.offsetParent !== undefined) return { left: el.offsetLeft, top: el.offsetTop };
  let p = el.parentElement;
  while (p !== document.body && getComputedStyle(p).position === 'static') p = p.parentElement;
  const o = p.getBoundingClientRect();
  return { left: r.left - o.left + p.scrollLeft, top: r.top - o.top + p.scrollTop };
}

/** Taken at the start of a tap, while the page is still laid out, so it costs next to nothing. */
function remember(e) {
  if (isCalm() || !e.target.closest) return;
  const root = e.target.closest('.gd-part, .gd-fig, .gd-head, .ch-stack, .om-player, .sc-panel') || e.target.closest('.chem');
  if (!root?.closest('.chem')) return;
  const boxes = new Map();
  const tall = window.innerHeight;
  root.querySelectorAll(BOX).forEach((el) => {
    if (boxes.size > 400 || el.ownerSVGElement) return;
    const r = el.getBoundingClientRect();
    if (r.bottom < -tall || r.top > tall * 2 || !r.height) return;
    boxes.set(el, { height: r.height, width: r.width, ...spotOf(el, r) });
  });
  const drag = e.type === 'input';
  if (!drag) root.querySelectorAll('.ch-prose').forEach((el) => { const b = boxes.get(el); if (b) b.copy = el.cloneNode(true); });
  before = { boxes, at: performance.now(), root };
}

const place = (el, b) => Object.assign(el.style, { position: 'absolute', left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px`, margin: 0, pointerEvents: 'none', overflow: 'clip' });

const lead = (el, from, to, extra = [{}, {}]) => el.animate(
  [from, to].map((h, i) => ({ height: `${h}px`, overflowY: 'clip', boxSizing: 'border-box', ...extra[i] })),
  { duration: 460, easing: EASE },
);
/** A box that opens or closes takes the space around it along. */
const shut = (el) => {
  const css = getComputedStyle(el.parentElement);
  const gap = css.display.includes('flex') ? parseFloat(css.rowGap) || 0 : 0;
  return { minHeight: 0, paddingTop: 0, paddingBottom: 0, marginTop: 0, marginBottom: `${-gap}px` };
};

function settleBoxes(changed, added, removed) {
  const { boxes } = before;
  // the words of a paragraph change: the old ones fade while the new ones come
  changed.forEach((el) => {
    const b = boxes.get(el);
    if (!b?.copy || el.dataset.ghost !== undefined || !el.isConnected) return;
    place(b.copy, b);
    el.after(b.copy);
    ghost(b.copy, 170);
    appear(el, 340, 110);
  });

  const come = [...added].filter((el) => el.isConnected && !el.parentElement.closest('[data-ghost]'));
  const free = come.filter((el) => el.matches(BOX) && getComputedStyle(el).position !== 'absolute');
  removed.forEach(([el, parent, next]) => {
    const b = boxes.get(el);
    if (!b || !parent.isConnected || el.isConnected) return;
    const heir = free.findIndex((x) => x.parentElement === parent);
    const spot = next?.parentNode === parent ? next : null;
    if (heir >= 0) {
      const [x] = free.splice(heir, 1);
      place(el, b);
      parent.insertBefore(el, spot);
      lead(x, b.height, x.getBoundingClientRect().height);
      ghost(el, 240);
    } else {
      parent.insertBefore(el, spot);
      lead(el, b.height, 0, [{}, shut(el)]);
      ghost(el, 440);
    }
  });
  free.forEach((el) => {
    if (el.nodeName !== 'svg' || el.parentElement.matches(BOX)) lead(el, 0, el.getBoundingClientRect().height, [shut(el), {}]);
  });
  come.forEach((el) => { if (!getComputedStyle(el).animationName.replace('none', '')) appear(el); });

  // whatever still changed its height: only the smallest boxes are led, and the ones around them follow
  const grew = [...boxes].filter(([el]) => el.isConnected && el.nodeName !== 'svg' && el.dataset.ghost === undefined)
    .map(([el, b]) => [el, b.height, el.getBoundingClientRect().height]).filter(([, a, z]) => Math.abs(a - z) > 1);
  const list = new Set(grew.map(([el]) => el));
  const holds = new Set();
  list.forEach((el) => { for (let p = el.parentElement; p; p = p.parentElement) if (list.has(p)) holds.add(p); });
  grew.forEach(([el, a, z]) => { if (!holds.has(el)) lead(el, a, z); });
}

/* ── Watching ─────────────────────────────────────────────────────────── */

const svgOf = (el) => (el.nodeName === 'svg' ? el : el.ownerSVGElement);
const isGhost = (el) => Boolean(el.closest?.('[data-ghost]'));

function onChange(records) {
  if (isCalm() || document.documentElement.classList.contains('is-gliding')) return;
  const now = performance.now();
  const fresh = new Set(); // new elements, whose own insides need no leading
  const was = new Map(); // svg element → { attribute: old value }
  const texts = new Map(); // text element → the words it had
  const [come, gone] = [[], []];
  const [changed, added, removed] = [new Set(), new Set(), []];
  records.forEach((r) => {
    const el = r.target.nodeType === 3 ? r.target.parentElement : r.target;
    if (!el || isGhost(el)) return;
    const svg = svgOf(el);
    if (svg) {
      if (svg.closest('[data-own]')) return;
      if (r.type === 'attributes') {
        const all = was.get(el) || {};
        if (!(r.attributeName in all)) all[r.attributeName] = r.oldValue;
        was.set(el, all);
      } else if (r.type === 'characterData') {
        const text = el.closest('text');
        if (text && !texts.has(text)) texts.set(text, []);
        if (text) texts.get(text).push([r.target, r.oldValue]);
      } else {
        r.addedNodes.forEach((n) => { if (n.nodeType === 1) { fresh.add(n); come.push(n); } });
        r.removedNodes.forEach((n) => { if (n.nodeType === 1 && !isGhost(n)) gone.push([n, r.target, r.nextSibling]); });
      }
      return;
    }
    if (r.type === 'attributes') return;
    const say = el.closest('.ch-prose');
    if (say) changed.add(say);
    else if (r.type === 'childList') {
      r.addedNodes.forEach((n) => { if (n.nodeType === 1) added.add(n); });
      r.removedNodes.forEach((n) => { if (n.nodeType === 1 && !isGhost(n)) removed.push([n, r.target, r.nextSibling]); });
    }
  });
  const isNew = (el) => { for (let p = el; p; p = p.parentElement) if (fresh.has(p) || added.has(p)) return true; return false; };

  const seen = new Set();
  const quick = (svg) => { seen.add(svg); return now - (touched.get(svg) || -1e4) < 150; };
  const copies = new Map();
  texts.forEach((list, el) => {
    const svg = svgOf(el);
    if (isNew(el) || quick(svg)) return;
    // the old words, on a copy that stands where the text stood
    const copy = el.cloneNode(true);
    const [mine, its] = [document.createTreeWalker(el, 4), document.createTreeWalker(copy, 4)];
    while (mine.nextNode() && its.nextNode()) { const o = list.find(([n]) => n === mine.currentNode); if (o) its.currentNode.data = o[1]; }
    copies.set(el, copy);
  });
  was.forEach((all, el) => {
    if (isNew(el)) return;
    const fast = quick(svgOf(el));
    const lost = [];
    Object.entries(all).forEach(([name, old]) => {
      const live = moving.get(el)?.[name];
      const end = el.getAttribute(name);
      if (live && end === live.shown) return; // our own hand
      const from = live ? live.shown : old;
      if (from === null || end === null || from === end) { if (live) delete moving.get(el)[name]; return; }
      const copy = copies.get(el);
      if (glide(el, name, from, end, fast)) { if (copy) glide(copy, name, from, end, fast); } else if (!fast) lost.push([name, from]);
    });
    if (lost.length && el.nodeName !== 'svg') {
      const copy = el.cloneNode(true);
      lost.forEach(([name, from]) => copy.setAttribute(name, from));
      el.before(copy);
      ghost(copy);
      appear(el);
    }
  });
  copies.forEach((copy, el) => { el.before(copy); ghost(copy, 220); appear(el, 320, 90); });
  come.forEach((el) => { if (el.isConnected && !quick(svgOf(el)) && !el.getAnimations().length) appear(el); });
  gone.forEach(([el, parent, next]) => {
    if (el.isConnected || !parent.isConnected || isNew(parent) || quick(svgOf(parent))) return;
    parent.insertBefore(el, next?.parentNode === parent ? next : null);
    ghost(el);
  });
  seen.forEach((svg) => touched.set(svg, now));

  if (before && now - before.at < 120) settleBoxes(changed, added, removed);
  watcher.takeRecords();
}

/** Watches one chemistry page. Returns the way to stop. */
export function keepFlowing(root) {
  if (!root || !('MutationObserver' in window) || !root.animate) return undefined;
  watcher = new MutationObserver(onChange);
  watcher.observe(root, { subtree: true, childList: true, characterData: true, characterDataOldValue: true, attributes: true, attributeOldValue: true, attributeFilter: SHAPE });
  const heard = ['click', 'input'];
  heard.forEach((n) => window.addEventListener(n, remember, true));
  const mine = watcher;
  return () => {
    mine.disconnect();
    heard.forEach((n) => window.removeEventListener(n, remember, true));
    if (watcher === mine) watcher = null;
  };
}
