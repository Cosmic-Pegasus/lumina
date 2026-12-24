import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { asPath, drawLine, followed, runner, shake } from './lines';
import './thread.css';
import { isCalm } from '../../utils/motion';

const calm = () => isCalm();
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

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

/** Moves s = { at, v } towards `to` and never past it. It keeps its speed when `to` changes, so nothing starts with a jerk. */
function follow(s, to, pull, dt) {
  const d = s.at - to;
  const c = s.v + pull * d;
  const e = Math.exp(-pull * dt);
  s.at = to + (d + c * dt) * e;
  s.v = (s.v - pull * c * dt) * e;
}

const REST = 0.9; // how the runner stands
const TURN = Math.PI * 2;

/** What rides at the tip of the line, drawn round the point it stands on. */
const RIDERS = {
  english: <path className="is-full th-turn" d="M0 0L2.6 -8.4C5 -9.8 6.4 -12.6 11 -20L15 -17.6C10.8 -10.2 8.6 -7.8 8.6 -5Z" />,
  physics: <><ellipse className="th-turn" rx="9.5" ry="3.6" /><circle className="is-full" r="3.4" /></>,
  chemistry: <><circle className="is-full" r="3" /><circle className="th-bubble" r="2.4" /><circle className="th-bubble" r="3.4" /><circle className="th-bubble" r="1.7" /></>,
  mathematics: <><path className="th-turn" d="M-17 0H17" /><circle className="is-full" r="3.6" /></>,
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
 * bit while the student is in it. Every step is equally wide. One motion, `head`, moves the colour and the rider together:
 * the colour is uncovered from left to right, and the rider goes over the shapes of the line, not round every loop. `done` is a list of true and false, `now` the step being read, `part` how much of it
 * is read, and `starts` the steps where the parts of the chapter begin.
 */
export default function Thread({ subject = 'english', done, now = -1, part = 0, starts = START }) {
  const box = useRef(null);
  const rider = useRef(null);
  const cover = useRef(null);
  const [clip] = useState(() => `th-${Math.random().toString(36).slice(2)}`);
  const run = useRef({ head: { at: 0, v: 0 }, up: null, turn: null, phase: REST, shown: [], raf: 0, last: 0, wait: 0, pace: 1 / 60 }).current;
  const stopShake = useRef(null);
  const [size, setSize] = useState(null);
  const [party, setParty] = useState(null);
  useLayoutEffect(() => {
    const look = () => setSize((s) => { const n = [box.current.clientWidth, box.current.clientHeight]; return s && s[0] === n[0] && s[1] === n[1] ? s : n; });
    look();
    const watch = new ResizeObserver(look);
    watch.observe(box.current);
    return () => watch.disconnect();
  }, []);
  const line = useMemo(() => (size?.[0] ? drawLine(subject, done.length, size[0], size[1], starts) : null), [subject, size, done.length, starts]);
  const goals = done.map((d, k) => (d ? 1 : k === now ? clamp(part) : 0));
  const target = now < 0 ? -1 : now + goals[now];

  const wave = useCallback((time = 1500) => {
    if (!line || calm() || stopShake.current) return;
    const lines = box.current.querySelectorAll('.gd-thread-all, .th-done');
    const draw = (t) => {
      const move = shake(subject, line, t);
      const d = line.steps.map((p) => asPath(p.map(move))).join('');
      lines.forEach((l) => l.setAttribute('d', d));
    };
    box.current.classList.add('is-shaking');
    const end = () => { stopShake.current = null; box.current?.classList.remove('is-shaking'); };
    const stop = play(time, draw, end);
    stopShake.current = () => { stop(); draw(0); end(); };
  }, [line, subject]);
  useEffect(() => () => stopShake.current?.(), [line]);

  // The colour and the rider go to where the student is. A new goal only changes where they are heading.
  useLayoutEffect(() => {
    if (!line) return undefined;
    const n = goals.length;
    const [w, h] = size;
    const step = w / n;
    const el = rider.current;
    const runs = subject === 'physical-education';
    const turning = el?.querySelector('.th-turn');
    const marks = [...box.current.querySelectorAll('.th-mark')];
    const lastDone = goals.reduce((m, g, k) => (g ? k + g : m), 0);
    const goal = target < 0 ? lastDone : target;
    const { head } = run;
    const podiums = runs ? line.signs : [];
    const still = calm();
    if (run.shown.length !== n) run.shown = goals.map(() => 0);

    const heightAt = (x) => {
      if (!runs) return followed(line, x);
      // up and over the podium, not through it
      const near = podiums.find((s) => Math.abs(s.x - x) < s.r * 1.35);
      return line.axis - (near ? ((1 + Math.cos(((x - near.x) / (near.r * 1.35)) * Math.PI)) / 2) * near.r * 0.85 : 0);
    };

    const paint = () => {
      const x = head.at * step;
      let d = '';
      let from = -1; // where a coloured stretch began
      run.shown.forEach((s, k) => {
        if (s > 0 && from < 0) from = k;
        if (from >= 0 && (s < 1 || k === n - 1)) {
          const a = from ? from * step : -20;
          const b = k === n - 1 && s === 1 ? w + 20 : (k + s) * step;
          d += `M${a.toFixed(2)} ${-h}H${b.toFixed(2)}V${2 * h}H${a.toFixed(2)}Z`;
          from = -1;
        }
      });
      cover.current.setAttribute('d', d || 'M0 0');
      marks.forEach((m, i) => {
        const at = line.marks[i].x / step;
        const k = clamp(Math.floor(at), 0, n - 1);
        m.classList.toggle('is-on', run.shown[k] > 0 && run.shown[k] >= Math.min(1, at - k));
      });
      if (!el) return;
      el.setAttribute('transform', `translate(${x.toFixed(2)} ${run.up.at.toFixed(2)})`);
      if (runs) el.querySelector('.th-runner').setAttribute('d', asPath(runner(run.phase, h * 0.76).map(([a, b]) => [a, -b]), 2));
      else turning?.setAttribute('transform', `rotate(${run.turn.at.toFixed(2)})`);
    };

    const angle = () => {
      const x = head.at * step;
      if (subject === 'physics') return x - 20; // the orbit rolls along
      if (subject === 'mathematics') return (Math.atan2(heightAt(x + 3) - heightAt(x - 3), 6) * 180) / Math.PI;
      return clamp(head.v * step * 0.09, -16, 16); // the pen leans into its movement
    };

    if (still) {
      head.at = goal;
      head.v = 0;
      run.shown = [...goals];
      run.phase = REST;
    }
    if (still || !run.up || run.line !== line) {
      run.up = { at: heightAt(head.at * step), v: 0 };
      run.turn = { at: angle(), v: 0 };
      run.line = line;
    }
    paint();
    if (still) return undefined;

    const tick = (time) => {
      const gone = run.last ? (time - run.last) / 1000 : 1;
      run.last = time;
      // the page is changing at the same moment: set off once its frames come evenly
      if (run.wait > 0) {
        run.wait = gone < 0.024 ? 0 : run.wait - 1;
        run.raf = requestAnimationFrame(tick);
        return;
      }
      // after a late frame it goes on at its own pace, it does not leap
      const dt = Math.min(gone, run.pace * 1.35, 1 / 24);
      run.pace += (clamp(gone, 1 / 240, 1 / 24) - run.pace) * 0.12;
      const before = head.at;
      follow(head, goal, 4.6, dt);
      if (Math.abs(head.at - goal) * step < 0.05 && Math.abs(head.v) * step < 0.5) { head.at = goal; head.v = 0; }
      let busy = head.at !== goal;

      const soft = 1 - Math.exp(-7 * dt);
      run.shown = run.shown.map((s, k) => {
        const g = goals[k];
        if (s === g) return s;
        const reach = Math.min(g, clamp(head.at - k));
        let next = s;
        if (reach > s) next = reach;
        // it is behind, or it has to shrink: the head will not pass here
        else if (s > g || goal < k + g) next = s + (g - s) * soft;
        if (Math.abs(next - g) * step < 0.05) next = g;
        if (next !== g) busy = true;
        return next;
      });

      if (el) {
        const x = head.at * step;
        const y = heightAt(x);
        follow(run.up, y, 16, dt);
        if (Math.abs(run.up.at - y) > 0.03) busy = true; else if (!busy) run.up = { at: y, v: 0 };
        if (runs) {
          run.phase += Math.min(14 * dt, Math.abs(head.at - before) * step * 0.085);
          // near the end of the run the legs come together into the standing pose
          if (Math.abs(head.v) * step < 26) {
            const stand = Math.ceil((run.phase - REST) / TURN - 0.001) * TURN + REST;
            run.phase += (stand - run.phase) * (1 - Math.exp(-4 * dt));
            if (stand - run.phase > 0.01) busy = true; else run.phase = REST;
          }
        } else {
          const to = angle();
          follow(run.turn, to, 14, dt);
          if (Math.abs(run.turn.at - to) > 0.1) busy = true;
        }
      }
      paint();
      if (busy) run.raf = requestAnimationFrame(tick);
      else run.last = 0;
    };
    if (!head.v) run.wait = 10;
    run.raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(run.raf);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [line, goals.join(), target, subject]);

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

  const sign = party && line?.signs[line.signOf[party.sign]];
  return (
    <span ref={box} className={`gd-thread is-${subject}`} aria-hidden="true" onPointerEnter={(e) => e.pointerType === 'mouse' && wave()}>
      {line && (
        <svg>
          <path className="gd-thread-all" d={line.steps.map((p) => asPath(p)).join('')} />
          <clipPath id={clip}><path ref={cover} /></clipPath>
          <path className="th-done" clipPath={`url(#${clip})`} d={line.steps.map((p) => asPath(p)).join('')} />
          {line.marks.map((m, i) => <path key={`m${i}`} d={m.d} className="th-mark" />)}
          {target >= 0 && <g ref={rider} className="th-rider"><g key={now} className="th-alive">{RIDERS[subject] || RIDERS.english}</g></g>}
          {sign && <g key={party.id} transform={`translate(${sign.x} ${sign.y})`} className="th-party">{(SURPRISES[subject] || (() => null))(sign.r)}</g>}
        </svg>
      )}
    </span>
  );
}
