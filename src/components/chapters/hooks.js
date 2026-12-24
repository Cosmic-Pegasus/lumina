import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';

const TOUCH = '(hover: none), (pointer: coarse)';

/** The width of an element, kept up to date. 0 until it is known. */
export function useWidth(ref) {
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const look = () => setWidth(ref.current?.clientWidth || 0);
    look();
    const watch = new ResizeObserver(look);
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [ref]);
  return width;
}

/**
 * The chapters inside `ref`, each marked data-i. → { seen, lit, over(i) }
 * seen: a list that turns true as each chapter first comes into view.
 * lit: the chapter being looked at. The one under the mouse or the keyboard, or on a phone the one in mid-screen.
 * back: true when the page is one the student comes back to, so nothing has to arrive again.
 */
export function useChapters(ref, n, first, ready, back) {
  const [seen, setSeen] = useState(() => Array(n).fill(back));
  const [lit, setLit] = useState(first);
  useEffect(() => {
    if (!ready) return undefined;
    const items = [...ref.current.querySelectorAll('[data-i]')];
    const arrive = new IntersectionObserver((list) => {
      const come = list.filter((e) => e.isIntersecting).map((e) => Number(e.target.dataset.i));
      list.forEach((e) => e.isIntersecting && arrive.unobserve(e.target));
      if (come.length) setSeen((s) => s.map((v, i) => v || come.includes(i)));
    }, { rootMargin: '0px 0px -6% 0px' });
    const middle = new IntersectionObserver((list) => {
      const hit = list.find((e) => e.isIntersecting);
      if (hit) setLit(Number(hit.target.dataset.i));
    }, { rootMargin: '-46% 0px -46% 0px' });
    items.forEach((el) => {
      arrive.observe(el);
      if (window.matchMedia(TOUCH).matches) middle.observe(el);
    });
    return () => {
      arrive.disconnect();
      middle.disconnect();
    };
  }, [ref, n, ready]);
  const over = useCallback((i) => ({ onPointerEnter: (e) => e.pointerType === 'mouse' && setLit(i), onFocus: () => setLit(i) }), []);
  return { seen, lit, over };
}

/** Moves a number to `target` over `time` ms, and tells `draw` about every step. The first value is drawn at once. */
export function useGoing(target, draw, time = 700) {
  const at = useRef(target);
  const paint = useRef(draw);
  paint.current = draw;
  useLayoutEffect(() => {
    const from = at.current;
    if (from === target || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      at.current = target;
      paint.current(target, false);
      return undefined;
    }
    const start = performance.now();
    let raf = requestAnimationFrame(function step(now) {
      const t = Math.min(1, Math.max(0, (now - start) / time));
      const e = t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2;
      at.current = from + (target - from) * e;
      paint.current(at.current, t < 1);
      if (t < 1) raf = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(raf);
  }, [target, time]);
}
