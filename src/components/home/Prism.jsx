import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';

const SUBJECTS = ['english', 'physics', 'chemistry', 'mathematics', 'physical-education'];

/**
 * White light in, one colour a subject out.
 * `size` is the drawing area in px, `prism` its centre and height, `ends` where each colour lands.
 */
function Light({ size, prism, from, ends, active }) {
  const id = useId().replace(/:/g, '');
  const { x, y, h } = prism;
  const half = h * 0.577;
  const top = y - h * 0.6;
  const base = y + h * 0.4;
  const entry = [x - half * 0.5, y - h * 0.1];
  const exits = [-0.22, -0.13, -0.03, 0.08, 0.2].map((k) => {
    const py = y + h * k;
    return [x + (half * (py - top)) / h, py];
  });

  return (
    <svg className="pr" width={size.w} height={size.h} viewBox={`0 0 ${size.w} ${size.h}`} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-in`} gradientUnits="userSpaceOnUse" x1={from[0]} y1={from[1]} x2={entry[0]} y2={entry[1]}>
          <stop offset="0" stopColor="#fff6e2" stopOpacity="0" />
          <stop offset="0.45" stopColor="#fff6e2" stopOpacity="0.55" />
          <stop offset="1" stopColor="#fff6e2" />
        </linearGradient>
        <linearGradient id={`${id}-glass`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fff6e2" stopOpacity="0.2" />
          <stop offset="0.6" stopColor="#fff6e2" stopOpacity="0.03" />
          <stop offset="1" stopColor="#6bb8e0" stopOpacity="0.16" />
        </linearGradient>
        <radialGradient id={`${id}-halo`}>
          <stop offset="0" stopColor="#fff1d2" stopOpacity="0.17" />
          <stop offset="0.5" stopColor="#fff1d2" stopOpacity="0.06" />
          <stop offset="1" stopColor="#fff1d2" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx={x} cy={y} r={h * 1.8} fill={`url(#${id}-halo)`} className="pr-halo" />

      <g className="pr-in" stroke={`url(#${id}-in)`} strokeLinecap="round">
        <path pathLength="1" d={`M${from} L${entry}`} strokeWidth="16" opacity="0.1" />
        <path pathLength="1" d={`M${from} L${entry}`} strokeWidth="6" opacity="0.2" />
        <path pathLength="1" d={`M${from} L${entry}`} strokeWidth="2.2" />
      </g>

      {ends.map((end, i) => {
        const [ex, ey] = exits[i];
        const spread = Math.min(26, size.w * 0.022);
        return (
          <g key={SUBJECTS[i]} data-subject={SUBJECTS[i]} className={`pr-out ${active === SUBJECTS[i] ? 'is-on' : ''} ${active && active !== SUBJECTS[i] ? 'is-off' : ''}`}>
            <path className="pr-inside" d={`M${entry} L${ex} ${ey}`} />
            <path className="pr-fan" d={`M${ex} ${ey} L${end[0]} ${end[1] - spread} L${end[0]} ${end[1] + spread}Z`} />
            <path className="pr-beam" pathLength="1" d={`M${ex} ${ey} L${end}`} />
          </g>
        );
      })}

      <path className="pr-glass" d={`M${x} ${top} L${x + half} ${base} L${x - half} ${base}Z`} fill={`url(#${id}-glass)`} />
    </svg>
  );
}

/** Desktop: measures the page so each colour lands exactly on its subject. */
export function PrismStage({ stageRef, rowRefs, active }) {
  const [box, setBox] = useState(null);

  // After paint, because the stage and rows belong to the parent and are attached after this component
  useEffect(() => {
    const stage = stageRef.current;
    const measure = () => {
      const s = stage.getBoundingClientRect();
      const rows = rowRefs.current.filter(Boolean).map((el) => el.getBoundingClientRect());
      if (rows.length < SUBJECTS.length) return;
      setBox({ w: s.width, h: s.height, ends: rows.map((r) => [r.left - s.left, r.top - s.top + r.height / 2]) });
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    rowRefs.current.forEach((el) => el && ro.observe(el));
    document.fonts?.ready.then(measure);
    return () => ro.disconnect();
  }, [stageRef, rowRefs]);

  if (!box) return null;
  const h = Math.min(220, box.w * 0.16);
  const x = box.ends[0][0] - Math.max(170, box.w * 0.16);
  return <Light size={box} prism={{ x, y: box.h * 0.6, h }} from={[0, box.h * 0.97]} ends={box.ends} active={active} />;
}

/** Phone: the same light as a picture above the list, running off the right edge. */
export function PrismPicture() {
  const ref = useRef(null);
  const [w, setW] = useState(0);
  useLayoutEffect(() => {
    const ro = new ResizeObserver(([e]) => setW(e.contentRect.width));
    ro.observe(ref.current);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={ref} className="pr-picture">
      {w > 0 && (
        <Light
          size={{ w, h: 210 }}
          prism={{ x: w * 0.42, y: 112, h: 118 }}
          from={[0, 176]}
          ends={[[w, 20], [w, 62], [w, 106], [w, 150], [w, 194]]}
        />
      )}
    </div>
  );
}
