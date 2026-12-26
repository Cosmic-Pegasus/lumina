import React, { useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { useWidth } from './Pieces';
import { loopGroups } from './loops';

const TALL = 88;

/**
 * Everything the board has asked from the chapter, on one line: a loop for each question, year after year, tall for the
 * long ones. A year is opened by touching its loops.
 */
export default function BoardLine({ years, done, onOpen }) {
  const [box, w] = useWidth();
  const [at, setAt] = useState(years.length - 1);
  const size = Math.min(1, Math.max(0.56, w / 900)); // narrow screens draw the same hand, smaller
  const base = TALL * size + 20;
  const line = useMemo(() => {
    if (!w) return null;
    const groups = years.map((y) => y.tasks.map((t) => ((t.marks >= 5 ? TALL : 38) * size)).sort((a, b) => a - b));
    const side = Math.max(0, (document.documentElement.clientWidth - w) / 2) + 10;
    return loopGroups(groups, { w, base, from: -side, to: w + side });
  }, [w, years, size, base]);
  const tasks = [...years[at].tasks].sort((a, b) => a.marks - b.marks);
  const move = (e) => {
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: years.length - 1 }[e.key];
    if (to === undefined || !years[to]) return;
    e.preventDefault();
    setAt(to);
    e.currentTarget.children[to].focus();
  };
  return (
    <section className="pr-board">
      <h2>What the board has asked</h2>
      <p>A loop for every question, tall for the long ones. Pick a year.</p>
      <div ref={box} className="pr-years" style={{ height: base + 60 }}>
        {line && (
          <>
            <svg height={base + 20} aria-hidden="true">
              <path className="pr-line" pathLength="1" d={line.d} />
              <path key={at} className="pr-year" pathLength="1" d={line.groups[at].d} />
            </svg>
            <div role="tablist" aria-label="Year" onKeyDown={move}>
              {years.map((y, i) => (
                <button key={y.year} id={`pr-tab-${y.year}`} type="button" role="tab" aria-selected={i === at} aria-controls="pr-asked" tabIndex={i === at ? 0 : -1} style={{ left: line.groups[i].left, width: line.groups[i].width }} onClick={() => setAt(i)}>
                  {y.year}<span className="sr-only">, {y.tasks.length} questions</span>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
      <ol key={at} id="pr-asked" role="tabpanel" aria-labelledby={`pr-tab-${years[at].year}`} className="pr-list is-two">
        {tasks.map((t, i) => (
          <li key={t.id} style={{ '--i': i }}>
            <button type="button" onClick={(e) => onOpen(t, e.currentTarget)}>
              <span>{t.kind === 'extract' ? t.listName : t.ask}</span>
              <small>{t.kind === 'extract' ? 'Extract, ' : ''}{t.marks} marks</small>
              {done.includes(t.id) ? <Check size={18} aria-label="Done" /> : <ArrowRight size={18} aria-hidden="true" />}
            </button>
          </li>
        ))}
      </ol>
    </section>
  );
}
