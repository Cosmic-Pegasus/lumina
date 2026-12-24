import React, { useEffect, useRef, useState } from 'react';
import { isCalm } from '../utils/motion';
import Mark from './Mark';

/** The foot of a page: the line runs in from the left and out to the right, and the logo and the name stand on it. */
export default function SiteName() {
  const root = useRef(null);
  const [seen, setSeen] = useState(isCalm);
  useEffect(() => {
    if (seen) return undefined;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) setSeen(true);
    }, { threshold: 0.6 });
    io.observe(root.current);
    return () => io.disconnect();
  }, [seen]);
  return (
    <div ref={root} className={`fn ${seen ? 'is-seen' : ''}`} aria-hidden="true">
      <Mark id="foot" />
      <span>Vesper</span>
    </div>
  );
}
