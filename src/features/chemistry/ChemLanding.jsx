import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Check } from 'lucide-react';
import ChemDdt from './ChemDdt';
import ChemIonRack from './ChemIonRack';

const EASE = [0.22, 1, 0.36, 1];

/**
 * The burette. It reads from the top down, like the levels beside it, and lets go one drop
 * at a time, like the steps inside them. `run` (0–1) is how much of the chapter is done:
 * the level in the tube falls by that much and the flask below collects it.
 */
function Burette({ run }) {
  const reduce = useReducedMotion();
  return (
    <div className="cl-burette" aria-hidden="true">
      <div className="cl-tube">
        <motion.div
          className="cl-column"
          initial={reduce ? false : { top: '0%' }}
          animate={{ top: `${run * 100}%` }}
          transition={{ duration: 1.1, ease: EASE, delay: 0.2 }}
        />
        <div className="cl-ticks" />
      </div>
      <svg className="cl-tap" viewBox="0 0 60 74">
        <path className="cl-tip" d="M24 0 V16 H36 V0" />
        <rect className="cl-cock" x="14" y="16" width="32" height="13" rx="4" />
        <path className="cl-cock-arm" d="M46 22.5 H56 M56 15 V30" />
        <path className="cl-tip" d="M26 29 V48 L28.5 58 H31.5 L34 48 V29" />
        <path className="cl-drop" d="M30 61 C33 65.5 34 67.5 34 69.3 A4 4 0 0 1 26 69.3 C26 67.5 27 65.5 30 61 Z" />
      </svg>
    </div>
  );
}

function Flask({ run }) {
  const reduce = useReducedMotion();
  const y = 104 - run * 58;
  return (
    <svg className="cl-flask" viewBox="0 0 120 118" aria-hidden="true">
      <defs>
        <clipPath id="cl-flask-clip"><path d="M49 8 V44 L15 99 Q9 112 22 112 H98 Q111 112 105 99 L71 44 V8 Z" /></clipPath>
      </defs>
      <g clipPath="url(#cl-flask-clip)">
        <motion.rect className="cl-column-fill" x="0" width="120" height="118" initial={reduce ? false : { y: 112 }} animate={{ y }} transition={{ duration: 1.1, ease: EASE, delay: 0.35 }} style={{ opacity: 0.45 + run * 0.55 }} />
      </g>
      <path className="cl-glass" d="M44 6 H76 M49 8 V44 L15 99 Q9 112 22 112 H98 Q111 112 105 99 L71 44 V8" />
    </svg>
  );
}

const PICTURES = { 'd-and-f-block': ChemIonRack, haloalkanes: ChemDdt };

/** levels: [{ id, n, name, promise, time, done, total }] */
export default function ChemLanding({ chapterId, isPaper, title, marks, levels, onStart, resume, actions, papers, onPapers }) {
  const reduce = useReducedMotion();
  const total = levels.reduce((t, l) => t + l.total, 0) || 1;
  const finished = levels.reduce((t, l) => t + l.done, 0);
  // each level owns an equal stretch of the tube, because the rows beside it are equal
  const run = levels.reduce((t, l) => t + (l.total ? l.done / l.total : 0), 0) / levels.length;
  const Picture = PICTURES[chapterId]; // these two open with a picture of their own
  const rack = Boolean(Picture);
  const next = levels.find((l) => l.done < l.total) || levels[levels.length - 1];

  return (
    <div className={`ev2-root ev2-calm is-zen cl-page ${isPaper ? 'is-paper' : ''}`}>
      <header className="cl-top">
        <Link to="/subjects/chemistry/chapters" className="ev2-back">
          <ArrowLeft size={15} aria-hidden="true" />
          <span>All chemistry chapters</span>
        </Link>
        {actions}
      </header>

      <motion.main className={`cl-main ${rack ? 'has-rack' : ''}`} initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
        {rack && (
          <div className="cl-head">
            <h1>{title.replace('f-Block', 'f\u2011Block')}</h1>
            <Picture chapterId={chapterId} run={finished / total} />
          </div>
        )}
        <section className="cl-intro">
          {!rack && <h1 className={title.length > 12 ? 'is-long' : ''}>{title.replace('f-Block', 'f\u2011Block')}</h1>}
          <p className="cl-lede">
            {marks ? `Worth ${marks} marks in your board paper. ` : ''}Three levels, one small step at a time. Everything you finish is saved.
          </p>
          <div className="cl-go">
            <button type="button" className="cl-start" onClick={() => (resume ? resume.go() : onStart(next.id))}>
              {resume ? 'Carry on' : finished ? `Continue Level ${next.n}` : 'Start Level 1'}
            </button>
            {resume && <p className="cl-resume">Next up: {resume.label}</p>}
            {!resume && !finished && <p className="cl-resume">New here? Begin with Level 1. It alone covers most of what the paper asks.</p>}
          </div>
          {papers > 0 && (
            <button type="button" className="cl-papers" onClick={onPapers}>
              Practise {papers} past-paper questions
            </button>
          )}
        </section>

        <section className="cl-rig" aria-label="Levels">
          {!rack && <Burette run={run} />}
          <ol className="cl-levels">
            {levels.map((l) => {
              const full = l.total > 0 && l.done === l.total;
              return (
                <li key={l.id}>
                  <button type="button" className={`cl-level ${l.id === next.id && !full ? 'is-next' : ''}`} onClick={() => onStart(l.id)} disabled={!l.total}>
                    <span className="cl-level-n">Level {l.n}</span>
                    <span className="cl-level-name">
                      {l.name}
                      {full && <Check size={18} strokeWidth={2.6} aria-label="Finished" />}
                    </span>
                    <span className="cl-level-promise">{l.promise}</span>
                    <span className="cl-level-meta">
                      {!l.total ? 'Coming soon' : full ? 'Finished. Open to review.' : l.done ? `${l.done} of ${l.total} steps done` : `${l.total} steps, about ${l.time}`}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
          {!rack && <Flask run={run} />}
          {!rack && <p className="cl-count">
            {finished ? `${Math.round((finished / total) * 100)}% of the chapter collected` : 'Each step you finish adds a drop'}
          </p>}
        </section>
      </motion.main>
    </div>
  );
}
