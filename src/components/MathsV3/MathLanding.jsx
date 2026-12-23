import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { ArrowLeft, Check } from 'lucide-react';
import { T } from './MathBits';

const W = 1000;
const H = 340;
const FLOOR = 318;
/** The curve over the whole chapter. It climbs, because the levels do. */
const curve = (u) => 70 + 175 * u + 34 * Math.sin(u * 9.2 - 0.9);
const topAt = (x) => FLOOR - curve(x / W);
const CURVE = Array.from({ length: 101 }, (_, i) => `${i ? 'L' : 'M'}${i * 10} ${topAt(i * 10).toFixed(1)}`).join('');

/**
 * The chapter as an area. Each step is one thin strip under the curve. The strips begin as three tall
 * blocks, one a level, and split until they are thin: big things are only small things added up.
 */
function Area({ levels, onOpen, onStep, next }) {
  const reduce = useReducedMotion();
  const [cut, setCut] = useState(reduce ? 3 : 0);
  const [over, setOver] = useState(null);
  useEffect(() => {
    if (reduce) return undefined;
    const timers = [650, 1250, 1850].map((ms, i) => setTimeout(() => setCut(i + 1), ms));
    return () => timers.forEach(clearTimeout);
  }, [reduce]);

  const strips = useMemo(() => {
    const total = levels.reduce((t, l) => t + l.steps.length, 0);
    let x = 0;
    return levels.map((l) => {
      const w = (W * l.steps.length) / total;
      const own = l.steps.map((s, i) => ({ ...s, x: x + (w * i) / l.steps.length, w: w / l.steps.length }));
      const region = { ...l, x, w, own };
      x += w;
      return region;
    });
  }, [levels]);

  // how many strips share one height at each stage of the cutting
  const share = (n) => [n, Math.ceil(n / 3), Math.ceil(n / 9), 1][cut];
  const hover = over && strips.flatMap((r) => r.own.map((s) => ({ ...s, level: r.n }))).find((s) => s.id === over);

  return (
    <div className="ml-area">
      <div className="ml-frame">
        <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true">
          {strips.map((r) => {
            const g = share(r.own.length);
            return (
              <g key={r.id}>
                {r.own.map((s, i) => {
                  const from = Math.floor(i / g) * g;
                  const size = Math.min(g, r.own.length - from);
                  const mid = r.x + (r.w * (from + size / 2)) / r.own.length;
                  const h = curve(mid / W);
                  const edge = (i + 1) % g === 0 || i === r.own.length - 1;
                  return (
                    <rect
                      key={s.id} className={`ml-strip is-l${r.n} ${s.done ? 'is-done' : ''} ${s.id === over ? 'is-over' : ''}`}
                      x={s.x} width={Math.max(0.5, s.w - (edge ? 1.6 : -0.4))} y={FLOOR - h} height={h}
                      style={{ transitionDelay: `${(s.x / W) * 260}ms` }}
                      onPointerEnter={(e) => e.pointerType === 'mouse' && setOver(s.id)} onPointerLeave={() => setOver(null)} onClick={() => onStep(r.id, s.id)}
                    />
                  );
                })}
              </g>
            );
          })}
          <line className="ml-floor" x1="0" x2={W} y1={FLOOR} y2={FLOOR} vectorEffect="non-scaling-stroke" />
          {strips.slice(1).map((r) => <line key={r.id} className="ml-wall" x1={r.x} x2={r.x} y1={topAt(r.x) - 26} y2={FLOOR} vectorEffect="non-scaling-stroke" />)}
        </svg>
        <svg className="ml-over" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" aria-hidden="true"><path className="ml-curve" d={CURVE} vectorEffect="non-scaling-stroke" /></svg>
        {hover && <p className={`ml-hover ${hover.x > W * 0.66 ? 'is-left' : ''}`} style={{ left: `${(hover.x / W) * 100}%` }}><span>Level {hover.level}</span><T plain>{hover.short}</T></p>}
      </div>
      <ol className="ml-levels" style={{ '--a': `${strips[0].w}fr`, '--b': `${strips[1].w}fr`, '--c': `${strips[2].w}fr` }}>
        {levels.map((l) => {
          const full = l.total > 0 && l.done === l.total;
          return (
            <li key={l.id}>
              <button type="button" className={`ml-level is-l${l.n} ${l.id === next.id && !full ? 'is-next' : ''}`} onClick={() => onOpen(l.id)} disabled={!l.total}>
                <span className="ml-level-n">Level {l.n}</span>
                <span className="ml-level-name">{l.name}{full && <Check size={18} strokeWidth={2.6} aria-label="Finished" />}</span>
                <span className="ml-level-promise">{l.promise}</span>
                <span className="ml-level-meta">{full ? 'Finished. Open to review.' : l.done ? `${l.done} of ${l.total} steps done` : `${l.total} short steps, about ${l.time}`}</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

/** levels: [{ id, n, name, promise, time, done, total, steps: [{ id, short, done }] }] */
export default function MathLanding({ isPaper, title, marks, levels, onStart, onStep, resume, actions, practice, onPractice }) {
  const finished = levels.reduce((t, l) => t + l.done, 0);
  const total = levels.reduce((t, l) => t + l.total, 0);
  const next = levels.find((l) => l.done < l.total) || levels[levels.length - 1];
  return (
    <div className={`ev2-root ev2-calm is-zen cl-page ${isPaper ? 'is-paper' : ''}`}>
      <header className="cl-top">
        <Link to="/subjects/mathematics/chapters" className="ev2-back">
          <ArrowLeft size={15} aria-hidden="true" />
          <span>All maths chapters</span>
        </Link>
        {actions}
      </header>
      <main className="ml-main">
        <section className="ml-intro">
          <h1>{title}</h1>
          <div className="ml-say">
            <p className="cl-lede">Any big area is only thin strips added together. So is this chapter: {total} short steps, one on screen at a time.{marks ? ` ${marks}` : ''}</p>
            <div className="ml-go">
              <button type="button" className="cl-start" onClick={() => (resume ? resume.go() : onStart(next.id))}>
                {resume ? 'Carry on' : finished ? `Continue Level ${next.n}` : 'Start with the first strip'}
              </button>
              <p className="cl-resume">{resume ? <>Next: {resume.label}</> : finished ? `${finished} of ${total} strips filled` : 'New to integrals? Begin at Level 1. Nothing is assumed.'}</p>
            </div>
          </div>
        </section>
        <Area levels={levels} onOpen={onStart} onStep={onStep} next={next} />
        {practice > 0 && (
          <p className="ml-practice">
            Done with a level? <button type="button" className="cl-papers" onClick={onPractice}>Try {practice} practice questions</button>
          </p>
        )}
      </main>
    </div>
  );
}
