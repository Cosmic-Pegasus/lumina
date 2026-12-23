import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
import { T } from './PeBits';
import { useWidth } from './visuals/tools';

/** A point u (0 to 1) of the way round a running track, starting at the middle of the home straight. */
function walk({ x, y, w, h }, u) {
  const r = Math.min(w, h) / 2;
  const [sx, sy] = [w - 2 * r, h - 2 * r];
  const arc = Math.PI * r;
  const total = 2 * (sx + sy) + 2 * arc;
  let d = (((u % 1) + 1) % 1) * total;
  const [cx, cy] = [x + w / 2, y + h / 2];
  if (sx >= sy) {
    if (d <= sx / 2) return [cx + d, y + h];
    d -= sx / 2;
    if (d <= arc) { const a = Math.PI / 2 - d / r; return [cx + sx / 2 + r * Math.cos(a), cy + r * Math.sin(a)]; }
    d -= arc;
    if (d <= sx) return [cx + sx / 2 - d, y];
    d -= sx;
    if (d <= arc) { const a = -Math.PI / 2 - d / r; return [cx - sx / 2 + r * Math.cos(a), cy + r * Math.sin(a)]; }
    return [cx - sx / 2 + d - arc, y + h];
  }
  // taller than wide: the start is the lowest point of the bottom bend
  if (d <= arc / 2) { const a = Math.PI / 2 - d / r; return [cx + r * Math.cos(a), cy + sy / 2 + r * Math.sin(a)]; }
  d -= arc / 2;
  if (d <= sy) return [x + w, cy + sy / 2 - d];
  d -= sy;
  if (d <= arc) { const a = -d / r; return [cx + r * Math.cos(a), cy - sy / 2 + r * Math.sin(a)]; }
  d -= arc;
  if (d <= sy) return [x, cy - sy / 2 + d];
  d -= sy;
  const a = Math.PI - d / r;
  return [cx + r * Math.cos(a), cy + sy / 2 + r * Math.sin(a)];
}
const run = (box, a, b) => {
  const n = Math.max(4, Math.ceil((b - a) * 160));
  return Array.from({ length: n + 1 }, (_, i) => `${i ? 'L' : 'M'}${walk(box, a + ((b - a) * i) / n).map((v) => v.toFixed(1)).join(' ')}`).join('');
};

/**
 * The chapter as a running track. Each lane is a level, each stretch of a lane is one step, and the
 * stretch lights up when the step is done. The infield holds the title and the one button that matters.
 */
function Track({ levels, next, onStep, children }) {
  const [ref, w] = useWidth();
  const [over, setOver] = useState(null);
  const tall = w < 700;
  const lane = tall ? 17 : Math.min(34, w * 0.029);
  const h = tall ? Math.max(570, w * 1.36) : Math.min(600, Math.max(470, w * 0.49));
  const parts = useMemo(() => w > 0 && levels.map((l, i) => {
    const inset = lane * (2.5 - i) + (tall ? 3 : 4); // Level 1 is the inside lane, as it is the shortest lap
    const box = { x: inset, y: inset, w: w - inset * 2, h: h - inset * 2 };
    const gap = Math.min(0.0016, 0.06 / l.total);
    const at = l.steps.findIndex((s) => !s.done);
    return { ...l, box, at, own: l.steps.map((s, k) => ({ ...s, d: run(box, k / l.total + gap, (k + 1) / l.total - gap) })) };
  }), [levels, w, h, lane, tall]);
  const edge = (i) => { const inset = lane * i + (tall ? 3 : 4); return run({ x: inset, y: inset, w: w - inset * 2, h: h - inset * 2 }, 0, 1); };

  return (
    <div ref={ref} className="pl-track" style={{ height: h, '--lane': `${lane}px` }}>
      {parts && (
        <svg width={w} height={h} aria-hidden="true">
          {parts.map((l) => (
            <g key={l.id} className={`pl-lane is-l${l.n}`}>
              {l.own.map((s, k) => (
                <path
                  key={s.id} d={s.d} className={`${s.done ? 'is-done' : ''} ${over?.id === s.id ? 'is-over' : ''}`} strokeWidth={lane - (tall ? 3.5 : 6)} style={{ animationDelay: `${120 + (k / l.total) * 900 + l.n * 90}ms` }}
                  onPointerEnter={(e) => e.pointerType === 'mouse' && setOver({ ...s, n: l.n, p: walk(l.box, (k + 0.5) / l.total) })} onPointerLeave={() => setOver(null)} onClick={() => onStep(l.id, s.id)}
                />
              ))}
            </g>
          ))}
          {[0, 1, 2, 3].map((i) => <path key={i} className="pl-line" d={edge(i)} />)}
          <line className="pl-start" x1={w / 2} x2={w / 2} y1={h - 3} y2={h - lane * 3 - 4} />
          {parts.map((l) => {
            const [x, y] = walk(l.box, l.at < 0 ? 0 : (l.at + 0.5) / l.total);
            return <g key={l.id} className={`pl-runner is-l${l.n} ${l.id === next.id ? 'is-next' : ''}`} transform={`translate(${x} ${y})`}>{l.id === next.id && <circle className="pl-pulse" r={lane * 0.5} />}<circle r={tall ? 8 : lane * 0.38} /><text textAnchor="middle" dy={tall ? 4 : lane * 0.15} style={{ fontSize: tall ? 12 : lane * 0.46 }}>{l.n}</text></g>;
          })}
        </svg>
      )}
      <div className="pl-infield">{children}</div>
      {over && <p className={`pl-hover ${over.p[0] > w * 0.7 ? 'is-left' : ''}`} style={{ left: over.p[0], top: over.p[1] }}><span>Lane {over.n}</span><T plain>{over.short}</T></p>}
    </div>
  );
}

/** levels: [{ id, n, name, promise, time, done, total, steps: [{ id, short, done }] }] */
export default function PeLanding({ isPaper, title, lede, levels, onStart, onStep, resume, actions, practice, onPractice }) {
  const finished = levels.reduce((t, l) => t + l.done, 0);
  const total = levels.reduce((t, l) => t + l.total, 0);
  const next = levels.find((l) => l.done < l.total) || levels[levels.length - 1];
  return (
    <div className={`ev2-root ev2-calm is-zen cl-page ${isPaper ? 'is-paper' : ''}`}>
      <header className="cl-top">
        <Link to="/subjects/physical-education/chapters" className="ev2-back"><ArrowLeft size={15} aria-hidden="true" /><span>All PE chapters</span></Link>
        {actions}
      </header>
      <main className="pl-main">
        <Track levels={levels} next={next} onStep={onStep}>
          <h1 className={title.length > 38 ? "is-long" : undefined}>{title}</h1>
          <p className="pl-lede">{lede} <span>{total} short steps, one on screen at a time.</span></p>
          <button type="button" className="cl-start" onClick={() => (resume ? resume.go() : onStart(next.id))}>{resume ? 'Carry on' : finished ? `Continue Level ${next.n}` : 'Start the first lap'}</button>
          <p className="cl-resume">{resume ? <>Next: {resume.label}</> : finished ? `${finished} of ${total} steps done` : 'New here? Lane 1 assumes nothing.'}</p>
        </Track>
        <ol className="pl-levels">
          {levels.map((l) => {
            const full = l.total > 0 && l.done === l.total;
            return (
              <li key={l.id}>
                <button type="button" className={`pl-level is-l${l.n} ${l.id === next.id && !full ? 'is-next' : ''}`} onClick={() => onStart(l.id)} disabled={!l.total}>
                  <span className="pl-level-n" aria-hidden="true">{l.n}</span>
                  <span className="pl-level-name">{l.name}{full && <Check size={20} strokeWidth={2.6} aria-label="Finished" />}</span>
                  <span className="pl-level-promise">{l.promise}</span>
                  <span className="pl-level-meta">{full ? 'Finished. Open to review.' : l.done ? `${l.done} of ${l.total} steps done` : `Lane ${l.n}. ${l.total} steps, about ${l.time}`}</span>
                </button>
              </li>
            );
          })}
        </ol>
        {practice > 0 && <p className="ml-practice">Done with a level? <button type="button" className="cl-papers" onClick={onPractice}>Try {practice} practice questions</button></p>}
      </main>
    </div>
  );
}
