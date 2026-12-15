import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowLeft, Check, Lock, RotateCcw, SlidersHorizontal, X } from 'lucide-react';
import { stripLevelPrefix, formatMinutes } from '../calmPath';
import '../calmPath.css';

const LEVEL_TAB_LABELS = [
  { num: 1, label: 'Foundation' },
  { num: 2, label: 'Board-Ready' },
  { num: 3, label: 'Topper' },
];

/**
 * Shared level-tabbed roadmap used inside both the desktop sidebar
 * and the slide-up mobile sheet. Reads as a vertical timeline:
 * done stages are ticked, the current stage is open, upcoming stages are quiet.
 */
function JourneyRoadmap({
  scope,
  maxUnlockedLevelNum,
  currentLevelNum,
  currentStageId,
  currentItemIndex,
  stages,
  itemsKey,
  completedIds,
  onSelectIndex,
  onAfterSelectStep,
}) {
  const [viewingLevel, setViewingLevel] = useState(currentLevelNum);
  const activeRef = useRef(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    setViewingLevel(currentLevelNum);
  }, [currentLevelNum]);

  // Keep "you are here" visible inside long lists
  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest' });
  }, [currentItemIndex, viewingLevel]);

  const visibleStages = stages.filter((s) => s.levelNum === viewingLevel);

  return (
    <div className="ev2-journey-box">
      <div className="ev2-level-tabs" role="tablist" aria-label="Study levels">
        {LEVEL_TAB_LABELS.map((tab) => {
          const levelStages = stages.filter((s) => s.levelNum === tab.num);
          const levelItems = levelStages.flatMap((s) => s[itemsKey] || []);
          const isEmpty = tab.num <= maxUnlockedLevelNum && levelItems.length === 0;
          const isLocked = tab.num > maxUnlockedLevelNum || isEmpty;
          const isViewing = viewingLevel === tab.num;
          const isLevelDone = !isLocked && levelItems.length > 0 && levelItems.every((it) => completedIds.includes(it.id));

          return (
            <button
              key={tab.num}
              type="button"
              role="tab"
              aria-selected={isViewing}
              disabled={isLocked}
              onClick={() => !isLocked && setViewingLevel(tab.num)}
              className={`ev2-level-tab ${isViewing ? 'is-active' : ''} ${isLocked ? 'is-locked' : ''}`}
              title={isEmpty ? 'Not added yet' : isLocked ? `Opens after Level ${maxUnlockedLevelNum}` : `Level ${tab.num} · ${tab.label}`}
            >
              {isViewing && (
                <motion.span
                  layoutId={`${scope}-level-tab`}
                  className="ev2-level-tab-bg"
                  transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 420, damping: 34 }}
                />
              )}
              <span className="ev2-level-tab-inner">
                <span className="ev2-mono ev2-level-tab-num">
                  Level {tab.num}
                  {isLocked && !isEmpty && <Lock size={9} />}
                  {isLevelDone && <Check size={10} strokeWidth={3} style={{ color: 'var(--positive)' }} />}
                </span>
                <span className="ev2-level-tab-name">{isEmpty ? 'Soon' : tab.label}</span>
              </span>
            </button>
          );
        })}
      </div>

      <ol className="ev2-timeline">
        {visibleStages.map((stage) => {
          const list = stage[itemsKey] || [];
          const isCurrentStage = currentStageId === stage.id;
          const stageDoneCount = list.filter((it) => completedIds.includes(it.id)).length;
          const allStageDone = list.length > 0 && stageDoneCount === list.length;
          const firstIdx = list[0]?.index ?? 0;
          const state = allStageDone ? 'is-done' : isCurrentStage ? 'is-current' : 'is-upcoming';

          return (
            <li key={stage.id} className={`ev2-tl-stage ${state}`}>
              <button type="button" onClick={() => onSelectIndex(firstIdx)} className="ev2-tl-head">
                <span className="ev2-tl-node" aria-hidden="true">
                  {allStageDone ? <Check size={11} strokeWidth={3} /> : null}
                </span>
                <span className="ev2-tl-label">{stripLevelPrefix(stage.label)}</span>
                <span className="ev2-tl-count ev2-mono">
                  {stageDoneCount}/{list.length}
                </span>
              </button>

              {isCurrentStage && (
                <ul className="ev2-tl-steps">
                  {list.map((it) => {
                    const isActive = it.index === currentItemIndex;
                    const isDone = completedIds.includes(it.id);
                    return (
                      <li key={it.id}>
                        <button
                          type="button"
                          ref={isActive ? activeRef : undefined}
                          onClick={() => {
                            onSelectIndex(it.index);
                            if (onAfterSelectStep) onAfterSelectStep();
                          }}
                          className={`ev2-tl-step ${isActive ? 'is-active' : ''} ${isDone ? 'is-done' : ''}`}
                          aria-current={isActive ? 'step' : undefined}
                        >
                          {isActive && (
                            <motion.span
                              layoutId={`${scope}-active-step`}
                              className="ev2-tl-step-bg"
                              transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 32 }}
                            />
                          )}
                          <span className="ev2-tl-step-dot" aria-hidden="true">
                            {isDone ? <Check size={9} strokeWidth={3.5} /> : null}
                          </span>
                          <span className="ev2-tl-step-text">{it.shortTitle || it.title}</span>
                          {isActive ? (
                            <span className="ev2-tl-here">You’re here</span>
                          ) : !isDone && it.newLabel ? (
                            <span className="ev2-tl-new">{it.newLabel}</span>
                          ) : null}
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function JourneyFooter({ progressDone, progressTotal, progressPct, minutesLeft, onReset }) {
  return (
    <div className="ev2-rail-foot">
      <div className="ev2-progress-row">
        <span className="ev2-mono">
          {progressDone} of {progressTotal} steps
        </span>
        <span className="ev2-mono" style={{ color: 'var(--ink)', fontWeight: 600 }}>
          {progressPct}%
        </span>
      </div>
      <div className="ev2-progress-track">
        <motion.div
          className="ev2-progress-fill"
          initial={false}
          animate={{ width: `${progressPct}%` }}
          transition={{ type: 'spring', stiffness: 120, damping: 22 }}
        />
      </div>
      <div className="ev2-progress-row" style={{ marginTop: 2 }}>
        <span>{typeof minutesLeft === 'number' && minutesLeft > 0 ? `About ${formatMinutes(minutesLeft)} left` : 'Level complete'}</span>
        {onReset && progressDone > 0 && (
          <button type="button" className="ev2-text-action" onClick={onReset} title="Reset progress">
            <RotateCcw size={11} />
            <span>Reset</span>
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Desktop left navigation rail.
 */
export default function JourneySidebar({
  backTo,
  backLabel,
  eyebrow,
  title,
  subtitle,
  topSlot,
  maxUnlockedLevelNum = 1,
  currentLevelNum = 1,
  currentStageId,
  currentItemIndex,
  stages = [],
  itemsKey = 'steps',
  completedIds = [],
  onSelectIndex,
  onChangeLevel,
  progressDone,
  progressTotal,
  progressPct,
  minutesLeft,
  onReset,
}) {
  return (
    <aside className="ev2-rail" aria-label="Chapter roadmap">
      <div className="ev2-rail-top">
        <div className="ev2-rail-head-row">
          <Link to={backTo} className="ev2-back">
            <ArrowLeft size={14} />
            <span>{backLabel}</span>
          </Link>

          {onChangeLevel && (
            <button type="button" className="ev2-text-action" onClick={onChangeLevel} title="Change level">
              <SlidersHorizontal size={12} />
              <span>Change level</span>
            </button>
          )}
        </div>

        <div className="ev2-chapter-id">
          <span className="ev2-chapter-book">{eyebrow}</span>
          <div className="ev2-chapter-title">{title}</div>
          {subtitle && <span className="ev2-chapter-author">{subtitle}</span>}
        </div>

        {topSlot}
      </div>

      <JourneyRoadmap
        scope="rail"
        maxUnlockedLevelNum={maxUnlockedLevelNum}
        currentLevelNum={currentLevelNum}
        currentStageId={currentStageId}
        currentItemIndex={currentItemIndex}
        stages={stages}
        itemsKey={itemsKey}
        completedIds={completedIds}
        onSelectIndex={onSelectIndex}
      />

      <JourneyFooter
        progressDone={progressDone}
        progressTotal={progressTotal}
        progressPct={progressPct}
        minutesLeft={minutesLeft}
        onReset={onReset}
      />
    </aside>
  );
}

/**
 * Calm slide-up mobile sheet reusing the same level-tabbed roadmap.
 */
export function MobileJourneySheet({
  isOpen,
  onClose,
  title,
  topSlot,
  maxUnlockedLevelNum = 1,
  currentLevelNum = 1,
  currentStageId,
  currentItemIndex,
  stages = [],
  itemsKey = 'steps',
  completedIds = [],
  onSelectIndex,
  onChangeLevel,
  progressDone,
  progressTotal,
  progressPct,
  minutesLeft,
  onReset,
}) {
  const reduceMotion = useReducedMotion();
  if (!isOpen) return null;

  return (
    <motion.div
      className="ev2-drawer-backdrop is-sheet"
      onClick={onClose}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
    >
      <motion.aside
        className="ev2-drawer ev2-mobile-sheet"
        onClick={(e) => e.stopPropagation()}
        aria-label="All steps"
        initial={reduceMotion ? { opacity: 0 } : { y: 40, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 340, damping: 32 }}
      >
        <div className="ev2-sheet-handle" />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--ink)' }}>{title}</div>
            <div className="ev2-mono" style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
              {progressDone} of {progressTotal} steps
              {typeof minutesLeft === 'number' && minutesLeft > 0 ? ` · about ${formatMinutes(minutesLeft)} left` : ''}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {onChangeLevel && (
              <button
                type="button"
                className="ev2-ctrl-btn"
                style={{ height: 32, fontSize: 12 }}
                onClick={() => {
                  onClose();
                  onChangeLevel();
                }}
              >
                <SlidersHorizontal size={12} />
                <span>Level</span>
              </button>
            )}
            <button type="button" className="ev2-icon-btn" onClick={onClose} aria-label="Close steps">
              <X size={17} />
            </button>
          </div>
        </div>

        <div className="ev2-progress-track">
          <div className="ev2-progress-fill" style={{ width: `${progressPct}%` }} />
        </div>

        {topSlot}

        <JourneyRoadmap
          scope="sheet"
          maxUnlockedLevelNum={maxUnlockedLevelNum}
          currentLevelNum={currentLevelNum}
          currentStageId={currentStageId}
          currentItemIndex={currentItemIndex}
          stages={stages}
          itemsKey={itemsKey}
          completedIds={completedIds}
          onSelectIndex={onSelectIndex}
          onAfterSelectStep={onClose}
        />

        {onReset && progressDone > 0 && (
          <button
            type="button"
            className="ev2-secondary-btn"
            style={{ width: '100%', justifyContent: 'center' }}
            onClick={() => {
              onReset();
              onClose();
            }}
          >
            <RotateCcw size={13} />
            <span>Reset Progress</span>
          </button>
        )}
      </motion.aside>
    </motion.div>
  );
}
