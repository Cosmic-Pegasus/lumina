import { useLayoutEffect, useRef, useState } from 'react';

/** The width a picture really has, so it can be laid out in true pixels and never scaled until it is unreadable. */
export function useWidth() {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(Math.floor(e.contentRect.width)));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return [ref, w];
}

/** The same "random" result every time, so a picture never surprises its own caption. */
export const coin = (n) => ((n * 7919 + 13) >>> 2) % 2;
