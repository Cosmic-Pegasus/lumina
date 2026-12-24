import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { asPath, drawLine, pointAt, runner, shake } from './lines';
import './thread.css';

const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const ease = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2);
const START = [0];

/** Runs `draw` with 0 to 1 over `time`. → stop() */
function play(time, draw, done) {
  const from = performance.now();
  let raf = requestAnimationFrame(function step(now) {
    const t = Math.min(1, Math.max(0, (now - from) / time));
    draw(t);
    if (t < 1) raf = requestAnimationFrame(step);
    else done?.();
  });
  return () => cancelAnimationFrame(raf);
}

/** What rides at the tip of the line, drawn round the point it stands on. */
const RIDERS = {
  english: <path className="is-full" d="M0 0L2.6 -8.4C5 -9.8 6.4 -12.6 11 -20L15 -17.6C10.8 -10.2 8.6 -7.8 8.6 -5Z" />,
  physics: <><ellipse rx="9.5" ry="3.6" /><circle className="is-full" r="3.4" /></>,
  chemistry: <><circle className="is-full" r="3" /><circle className="th-bubble" r="2.4" /><circle className="th-bubble" r="3.4" /><circle className="th-bubble" r="1.7" /></>,
  mathematics: <><path className="th-tangent" d="M-17 0H17" /><circle className="is-full" r="3.6" /></>,
  'physical-education': <path className="th-runner" />,
};

/** The surprise when a part of the chapter is finished. It comes out of the sign that part began with. */
const SURPRISES = {
  english: () => <g className="th-bird"><path d="M-13 -2C-8 -9 -3 -8 0 0C3 -8 8 -9 13 -2" /></g>,
  physics: (r) => [0, 1, 2].map((i) => <circle key={i} className="th-ripple" r={r} style={{ animationDelay: `${i * 220}ms` }} />),
  chemistry: (r) => [-0.8, -0.35, 0.1, 0.5, 0.85, -0.55, 0.3].map((x, i) => <circle key={i} className="th-fizz" cx={x * r} cy={-r * 0.2} r={2 + ((i * 5) % 4)} style={{ animationDelay: `${i * 90}ms` }} />),
  mathematics: (r) => <path className="th-bloom" d={asPath(Array.from({ length: 121 }, (_, i) => { const a = (i / 120) * Math.PI * 2; const far = r * 1.1 * Math.sin(4 * a); return [far * Math.cos(a), far * Math.sin(a)]; }))} />,
};

/**
 * The chapter as one drawn line, in the subject's own world (see lines.js). A step is drawn when it is done, and bit by
 * bit while the student is in it. `done` is a list of true and false, `now` the step being read, `part` how much of it
 * is read, and `starts` the steps where the parts of the chapter begin.
 */
export default function Thread({ subject = 'english', done, now = -1, part = 0, starts = START }) {
  const box = useRef(null);
  const rider = useRef(null);
  const place = useRef(0); // where the rider is
  const stopShake = useRef(null);
  const [size, setSize] = useState(null);
  const [fresh, setFresh] = useState(true); // the first time, the line is drawn from its beginning
  const [party, setParty] = useState(null);
  useLayoutEffect(() => {
    const look = () => setSize((s) => { const n = [box.current.clientWidth, box.current.clientHeight]; return s && s[0] === n[0] && s[1] === n[1] ? s : n; });
    look();
    const watch = new ResizeObserver(look);
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  const line = useMemo(() => (size?.[0] ? drawLine(subject, done.length, size[0], size[1], starts) : null), [subject, size, done.length, starts]);
  const target = now < 0 ? -1 : now + (done[now] ? 1 : Math.min(1, part));

  const wave = useCallback((time = 1500) => {
    if (!line || calm() || stopShake.current) return;
    const strokes = [...box.current.querySelectorAll('.th-step')];
    const all = box.current.querySelector('.gd-thread-all');
    const draw = (t) => {
      const move = shake(subject, line, t);
      const d = line.steps.map((p) => asPath(p.map(move)));
      strokes.forEach((s, k) => s.setAttribute('d', d[k]));
      all.setAttribute('d', d.join(''));
    };
    box.current.classList.add('is-shaking');
    const end = () => { stopShake.current = null; box.current?.classList.remove('is-shaking'); };
    const stop = play(time, draw, end);
    stopShake.current = () => { stop(); draw(0); end(); };
  }, [line, subject]);
  useEffect(() => () => stopShake.current?.(), [line]);

  // the rider goes along the line to where the student is, and rests there after a few seconds
  useEffect(() => {
    const el = rider.current;
    if (!el || !line || target < 0) return undefined;
    const runs = subject === 'physical-education';
    const tall = size[1] * 0.76;
    const signs = runs ? line.signs : [];
    const put = (at, phase = 0.9) => {
      const [x, y, slope] = pointAt(line.steps, at);
      if (runs) {
        // up and over the podium, not through it
        const near = signs.find((s) => Math.abs(s.x - x) < s.r * 1.2);
        const jump = near ? Math.cos(((x - near.x) / (near.r * 1.2)) * (Math.PI / 2)) * near.r * 0.8 : 0;
        el.setAttribute('transform', `translate(${x.toFixed(1)} ${(line.axis - jump).toFixed(1)})`);
        el.querySelector('.th-runner').setAttribute('d', asPath(runner(phase, tall).map(([a, b]) => [a, -b])));
      } else {
        el.setAttribute('transform', `translate(${x.toFixed(1)} ${y.toFixed(1)})`);
        if (subject === 'mathematics') el.querySelector('.th-tangent').setAttribute('transform', `rotate(${slope.toFixed(1)})`);
      }
    };
    const from = place.current;
    if (calm()) { place.current = target; put(target); return undefined; }
    const far = Math.abs(target - from);
    const time = Math.min(1900, 900 + far * 90);
    const turns = (Math.PI * 2) * (runs ? 2 + Math.min(6, far) : 0);
    let stopRest;
    put(from);
    const stop = play(time, (t) => {
      const e = ease(t);
      place.current = from + (target - from) * e;
      put(place.current, 0.9 + turns * e);
    }, () => {
      // a runner jogs on the spot for a moment, slower and slower, then stands
      if (runs) stopRest = play(2600, (t) => put(target, 0.9 + Math.PI * 2 * 4 * (1 - (1 - t) ** 2)));
    });
    return () => { stop(); stopRest?.(); };
  }, [line, target, subject, size]);

  useEffect(() => {
    if (!line || !fresh) return undefined;
    const t = setTimeout(() => setFresh(false), 1700);
    return () => clearTimeout(t);
  }, [line, fresh]);

  // a part of the chapter has just been finished
  const doneWas = useRef(done);
  useEffect(() => {
    const was = doneWas.current;
    doneWas.current = done;
    if (now < 0 || was.length !== done.length || calm()) return undefined;
    const ended = starts.findIndex((s, i) => {
      const inside = (list) => list.slice(s, starts[i + 1] ?? done.length);
      return inside(done).length > 0 && inside(done).every(Boolean) && !inside(was).every(Boolean);
    });
    if (ended < 0) return undefined;
    setParty({ id: performance.now(), sign: ended });
    const t = setTimeout(() => wave(2000), 500);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done.join('')]);
  useEffect(() => {
    if (!party) return undefined;
    const t = setTimeout(() => setParty(null), 3200);
    return () => clearTimeout(t);
  }, [party]);

  const reached = (at) => { const k = Math.min(done.length - 1, Math.floor(at)); return done[k] || (k === now && at - k <= part); };
  const sign = party && line?.signs[line.signOf[party.sign]];
  return (
    <span ref={box} className={`gd-thread is-${subject} ${fresh ? 'is-fresh' : ''}`} aria-hidden="true" onPointerEnter={(e) => e.pointerType === 'mouse' && wave()}>
      {line && (
        <svg>
          <path className="gd-thread-all" d={line.steps.map(asPath).join('')} />
          {line.steps.map((p, k) => {
            const share = done[k] ? 1 : k === now ? part : 0;
            return <path key={k} d={asPath(p)} pathLength="1" className={`th-step ${k === now ? 'is-now' : ''}`} style={{ '--share': share, '--wait': `${fresh ? (k / done.length) * 1200 : 0}ms` }} opacity={share ? 1 : 0} />;
          })}
          {line.marks.map((m, i) => <path key={`m${i}`} d={m.d} className={`th-mark ${reached(m.at) ? 'is-on' : ''}`} />)}
          {target >= 0 && <g ref={rider} className="th-rider"><g key={Math.round(target * 100)} className="th-alive">{RIDERS[subject] || RIDERS.english}</g></g>}
          {sign && <g key={party.id} transform={`translate(${sign.x} ${sign.y})`} className="th-party">{(SURPRISES[subject] || (() => null))(sign.r)}</g>}
        </svg>
      )}
    </span>
  );
}
