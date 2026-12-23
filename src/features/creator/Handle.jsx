import React, { useEffect, useRef } from 'react';
import { useReducedMotion } from 'framer-motion';

const REST = 86; // the width of a letter, in the font's own percent
const letters = (el) => [...el.querySelectorAll('i')];

/** The Instagram name in very large letters that widen under the pointer and give way beside it. */
export default function Handle({ name, href }) {
  const still = useReducedMotion();
  const link = useRef(null);
  const centres = useRef([]);

  const rest = () => letters(link.current).forEach((l) => l.style.removeProperty('--w'));
  const bulge = (x, reach) => {
    letters(link.current).forEach((l, i) => {
      const near = Math.exp(-(((x - centres.current[i]) / reach) ** 2));
      l.style.setProperty('--w', (REST - 12 + 51 * near).toFixed(1));
    });
  };

  useEffect(() => {
    const el = link.current;
    const measure = () => {
      const left = el.getBoundingClientRect().left;
      centres.current = letters(el).map((l) => l.offsetLeft + l.offsetWidth / 2);
      return left;
    };
    let raf;
    // one swell runs through the name the first time it is seen
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      measure();
      if (still) return;
      let from;
      const step = (now) => {
        from ??= now;
        const u = (now - from) / 1500;
        if (u >= 1) return rest();
        bulge((u * 1.3 - 0.15) * el.offsetWidth, el.offsetWidth * 0.09);
        raf = requestAnimationFrame(step);
        return undefined;
      };
      raf = requestAnimationFrame(step);
    }, { threshold: 0.9 });
    io.observe(el);
    const again = () => {
      rest();
      setTimeout(measure, 300);
    };
    window.addEventListener('resize', again);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener('resize', again);
    };
  }, [still]);

  const onMove = (e) => {
    if (still || e.pointerType !== 'mouse' || !centres.current.length) return;
    bulge(e.clientX - link.current.getBoundingClientRect().left, link.current.offsetWidth * 0.08);
  };

  return (
    <a ref={link} className="cr-handle" href={href} target="_blank" rel="noopener noreferrer" aria-label={`${name} on Instagram`} onPointerMove={onMove} onPointerLeave={rest}>
      <span aria-hidden="true">{[...name].map((c, i) => <i key={i}>{c}</i>)}</span>
    </a>
  );
}
