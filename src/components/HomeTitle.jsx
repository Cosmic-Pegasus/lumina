import React, { useEffect, useRef, useState } from 'react';
import { isCalm } from '../utils/motion';

const STEPS = ['one', 'step', 'at a', 'time'];
let climbed = false; // once it has been built, it stays built until the site is loaded again

/**
 * The heading of the home page: the words climb a flight of steps and grow stronger on the way up. The steps come up out
 * of the ground one by one and each word hops onto its own. Picking a subject runs down them like a hand along piano
 * keys, and a pointer presses the one it is on. Solid shapes only: the line belongs to the subjects below.
 */
export default function HomeTitle({ subject }) {
  const [fresh] = useState(() => !climbed && !isCalm() && !document.documentElement.classList.contains('is-going'));
  const stairs = useRef(null);
  const shown = useRef(subject);

  useEffect(() => {
    const t = setTimeout(() => { climbed = true; }, 600);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (shown.current === subject) return;
    shown.current = subject;
    if (isCalm()) return;
    [...stairs.current.children].forEach((step, i) => {
      step.animate(
        { transform: ['none', 'translateY(16px)', 'translateY(-5px)', 'none'], offset: [0, 0.34, 0.7, 1] },
        { duration: 560, delay: i * 75, easing: 'cubic-bezier(0.3, 0, 0.3, 1)' },
      );
    });
  }, [subject]);

  return (
    <div className={`hm-title ${fresh ? 'is-fresh' : ''}`}>
      <div className="wr"><h1>
        <span className="hm-hear">Class 12, one step at a time.</span>
        <span className="hm-class" data-title aria-hidden="true">Class 12</span>
        <span ref={stairs} className="hm-stairs" aria-hidden="true">
          {STEPS.map((word, i) => (
            <span key={word} style={{ '--i': i }}><span><b>{word}</b><i /></span></span>
          ))}
        </span>
      </h1></div>
    </div>
  );
}
