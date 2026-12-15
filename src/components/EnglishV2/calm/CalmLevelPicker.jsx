import React from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Check, Clock } from 'lucide-react';
import { CALM_EASE } from './CalmStep';
import '../englishV2.css';
import '../calmPath.css';

/**
 * "Your path" screen shown before a student starts: three connected levels,
 * one gently recommended, with time estimates instead of step counts.
 *
 * levels: [{ id, levelNum, name, promise, timeLabel, started, finished, pct, unavailable }]
 */
export default function CalmLevelPicker({
  paperTheme,
  backTo,
  backLabel,
  topActions,
  eyebrow,
  title,
  hook,
  heading = 'Your path through this chapter',
  intro,
  levels = [],
  onSelect,
  note,
  children,
}) {
  const reduceMotion = useReducedMotion();
  const available = levels.filter((l) => !l.unavailable);
  const recommended = (available.find((l) => !l.finished) || available[available.length - 1])?.id;

  const fadeUp = (delay = 0) =>
    reduceMotion
      ? { initial: false }
      : {
          initial: { opacity: 0, y: 14 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.5, ease: CALM_EASE, delay },
        };

  return (
    <div className={`ev2-root ev2-calm is-zen ${paperTheme ? 'is-paper' : ''}`} style={{ display: 'block' }}>
      <div className="ev2-onboard-wrap ev2-onboard-calm">
        <div className="ev2-onboard-top">
          <Link to={backTo} className="ev2-back">
            <ArrowLeft size={14} />
            <span>{backLabel}</span>
          </Link>
          {topActions && <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>{topActions}</div>}
        </div>

        <div className="ev2-onboard-center">
          <motion.div {...fadeUp(0)} className="ev2-onboard-intro">
            {eyebrow && <span className="ev2-onboard-eyebrow">{eyebrow}</span>}
            <h1 className="ev2-onboard-title">{title}</h1>
            {hook}
          </motion.div>

          {children && <motion.div {...fadeUp(0.05)}>{children}</motion.div>}

          <motion.div {...fadeUp(0.08)} className="ev2-onboard-prompt">
            <h2>{heading}</h2>
            {intro && <p>{intro}</p>}
          </motion.div>

          <ol className="ev2-path-list">
            {levels.map((lvl, i) => {
              const isRecommended = lvl.id === recommended;
              const cta = lvl.unavailable
                ? 'Coming soon'
                : lvl.finished
                ? 'Review'
                : lvl.started
                ? 'Continue'
                : isRecommended
                ? 'Start here'
                : `Start Level ${lvl.levelNum}`;
              return (
                <motion.li
                  key={lvl.id}
                  {...fadeUp(0.14 + i * 0.07)}
                  className={`ev2-path-item ${isRecommended ? 'is-recommended' : ''} ${lvl.finished ? 'is-finished' : ''} ${
                    lvl.unavailable ? 'is-unavailable' : ''
                  }`}
                >
                  <span className="ev2-path-node" aria-hidden="true">
                    {lvl.finished ? <Check size={14} strokeWidth={3} /> : <span className="ev2-mono">{lvl.levelNum}</span>}
                  </span>

                  <button type="button" className="ev2-path-card" onClick={() => onSelect(lvl.id)} disabled={lvl.unavailable}>
                    <span className="ev2-path-card-top">
                      <span className="ev2-path-card-level ev2-mono">Level {lvl.levelNum}</span>
                      {isRecommended && !lvl.finished && (
                        <span className="ev2-path-badge">{lvl.started ? 'In progress' : 'Recommended'}</span>
                      )}
                      {lvl.finished && <span className="ev2-path-badge is-done">Completed</span>}
                    </span>
                    <span className="ev2-path-card-name">{lvl.name}</span>
                    {lvl.promise && <span className="ev2-path-card-promise">{lvl.promise}</span>}

                    {lvl.started && !lvl.finished && (
                      <span className="ev2-path-card-progress" aria-label={`${lvl.pct}% done`}>
                        <span style={{ width: `${lvl.pct}%` }} />
                      </span>
                    )}

                    <span className="ev2-path-card-foot">
                      <span className="ev2-path-card-time">
                        {lvl.timeLabel && (
                          <>
                            <Clock size={13} />
                            {lvl.timeLabel}
                          </>
                        )}
                      </span>
                      <span className="ev2-path-card-cta">
                        {cta}
                        {!lvl.unavailable && <ArrowRight size={15} />}
                      </span>
                    </span>
                  </button>
                </motion.li>
              );
            })}
          </ol>

          {note && (
            <motion.p {...fadeUp(0.4)} className="ev2-onboard-note">
              {note}
            </motion.p>
          )}
        </div>
      </div>
    </div>
  );
}
