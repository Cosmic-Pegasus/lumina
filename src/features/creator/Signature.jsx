import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { write } from '../../components/journey/letters';
import { isCalm } from '../../utils/motion';
import { play } from '../../utils/sound';
import { bend } from './line';
import Portrait from './Portrait';
import './creator.css';
import './signature.css';

const PACE = 1.5; // points of line a millisecond

/** The way of the line: in from the left, through the name, and up to the first row of the portrait. */
function lay(root) {
  const all = root.getBoundingClientRect();
  const box = (s) => {
    const r = root.querySelector(s).getBoundingClientRect();
    return { l: r.left - all.left, r: r.right - all.left, t: r.top - all.top, b: r.bottom - all.top };
  };
  const name = box('.sg-name');
  const face = box('.cr-slot');
  const y = name.b - 6;
  const high = (name.b - name.t) / 2.55;
  const got = write('Bharat', name.l, y, name.r - name.l, high, 10);
  const start = got.pts[0];
  const last = got.pts[got.pts.length - 1];
  const pts = [[-8, y], ...bend([name.l * 0.4, y], [name.l * 0.75, y], [name.l * 0.9, y], start), ...got.pts.slice(1)];
  const beside = face.l > name.r - 20;
  // beside the name the line climbs into the face; below it, it leaves on the right and the face takes it up from the left
  const to = beside ? [face.l + 10, face.t + 3.3] : [all.width + 8, y];
  const gap = to[0] - last[0];
  pts.push(...bend(last, [last[0] + gap * (beside ? 0.5 : 0.2), y + (beside ? 16 : 4)], [to[0] - gap * 0.45, to[1]], to, 40).slice(1));
  let long = 0;
  const at = pts.map((p, i) => (long += i ? Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0));
  const before = pts.length - 40 - got.pts.length;
  return {
    d: pts.map(([a, b], i) => `${i ? 'L' : 'M'}${a.toFixed(1)} ${b.toFixed(1)}`).join(''),
    marks: got.marks.map((m) => ({ d: m.d, wait: at[Math.min(at.length - 1, before + m.at)] / PACE })),
    take: long / PACE,
    enter: beside ? to[0] : -4,
  };
}

/**
 * The way to the creator's page. The site's line signs the name, runs on into the portrait and draws the face with the
 * same stroke. A pointer carries a lens over the face, and the photo comes up when the link itself is pointed at.
 */
export default function Signature() {
  const root = useRef(null);
  const slot = useRef(null);
  const [seen, setSeen] = useState(isCalm);
  const [drawing, setDrawing] = useState(isCalm);
  const [open, setOpen] = useState(false);
  const [plan, setPlan] = useState(null);

  useLayoutEffect(() => {
    const fit = () => root.current && setPlan(lay(root.current));
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(root.current);
    document.fonts?.ready.then(fit);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      setSeen(true);
      io.disconnect();
    }, { rootMargin: '0px 0px -34% 0px' });
    io.observe(root.current);
    return () => io.disconnect();
  }, []);

  const take = plan?.take;
  useEffect(() => {
    if (seen && take && !isCalm()) play('sign', { ms: Math.min(1600, take), unasked: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seen]);
  useEffect(() => {
    if (!seen || drawing || !take) return undefined;
    // the face waits for the name, and on a phone until it has been scrolled to
    const io = new IntersectionObserver(([e]) => e.isIntersecting && setDrawing(true), { threshold: 0.3 });
    const t = setTimeout(() => io.observe(root.current.querySelector('.cr-slot')), take - 60);
    return () => {
      clearTimeout(t);
      io.disconnect();
    };
  }, [seen, drawing, take]);

  return (
    <section className={`sg ${seen ? 'is-seen' : ''}`} aria-label="The creator">
      <Link ref={root} to="/creator" className="sg-link" onFocus={(e) => setOpen(e.target.matches(':focus-visible'))} onBlur={() => setOpen(false)}>
        <svg aria-hidden="true">
          {plan && (
            <>
              <path d={plan.d} pathLength="1" style={{ '--take': `${plan.take}ms` }} />
              {plan.marks.map((m) => <path key={m.d} d={m.d} pathLength="1" style={{ '--take': '160ms', '--wait': `${m.wait + 140}ms` }} />)}
            </>
          )}
        </svg>
        <span className="wr">
          <span className="sg-words">
            <span className="sg-by">Vesper is made by</span>
            <span className="sg-name" aria-hidden="true" />
            <strong>Bharat Singh Rajawat</strong>
            <span className="sg-why">“I built this website to help you all in your boards preparation.”</span>
            <span className="sg-go" onPointerEnter={(e) => e.pointerType === 'mouse' && setOpen(true)} onPointerLeave={() => setOpen(false)}>
              Meet the creator <ArrowRight size={20} aria-hidden="true" />
            </span>
          </span>
          {drawing ? <Portrait slotRef={slot} open={open} enter={plan?.enter} aside /> : <span className="cr-slot" />}
        </span>
      </Link>
    </section>
  );
}
