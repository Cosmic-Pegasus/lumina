import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { stripLevelPrefix, formatMinutes } from '../calmPath';

/**
 * Thin segmented journey bar: one segment per stage of the current level.
 * Shows what is done, where the student is right now, and roughly how long is left.
 */
export default function PathProgress({ stages = [], itemsKey = 'steps', completedIds = [], currentStepId, minutesLeft, showText = true }) {
  const reduceMotion = useReducedMotion();
  const itemsOf = (stage) => stage[itemsKey] || [];
  const currentStage = stages.find((s) => itemsOf(s).some((st) => st.id === currentStepId));

  return (
    <div className="ev2-path">
      <div className="ev2-path-track" role="list" aria-label="Your progress through this level">
        {stages.map((stage) => {
          const items = itemsOf(stage);
          const len = items.length || 1;
          const done = items.filter((st) => completedIds.includes(st.id)).length;
          const isCurrent = stage.id === currentStage?.id;
          const posIdx = items.findIndex((st) => st.id === currentStepId);
          const label = stripLevelPrefix(stage.label);
          return (
            <div
              key={stage.id}
              role="listitem"
              className={`ev2-path-seg ${isCurrent ? 'is-current' : ''} ${done === len ? 'is-done' : ''}`}
              style={{ flexGrow: len }}
              title={`${label} · ${done} of ${len} done`}
              aria-label={`${label}: ${done} of ${len} done${isCurrent ? ', you are here' : ''}`}
            >
              <motion.div
                className="ev2-path-seg-fill"
                initial={false}
                animate={{ scaleX: done / len }}
                transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 120, damping: 22 }}
              />
              {isCurrent && posIdx >= 0 && (
                <motion.span
                  className="ev2-path-marker"
                  initial={false}
                  animate={{ left: `${((posIdx + 0.5) / len) * 100}%` }}
                  transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 200, damping: 26 }}
                />
              )}
            </div>
          );
        })}
      </div>

      {showText && (
        <div className="ev2-path-text">
          <span className="ev2-path-here">
            <span className="ev2-path-dot" aria-hidden="true" />
            {currentStage ? stripLevelPrefix(currentStage.label) : 'Your path'}
          </span>
          {typeof minutesLeft === 'number' && (
            <span className="ev2-path-left ev2-mono">
              {minutesLeft > 0 ? `About ${formatMinutes(minutesLeft)} left` : 'Level complete'}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
