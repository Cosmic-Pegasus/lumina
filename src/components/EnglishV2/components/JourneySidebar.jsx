import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Lock, RotateCcw, SlidersHorizontal, X } from 'lucide-react';

const LEVEL_TAB_LABELS = [
  { num: 1, label: 'L1 · Basics' },
  { num: 2, label: 'L2 · Exam' },
  { num: 3, label: 'L3 · Topper' },
];

function stripLevelPrefix(label) {
  return String(label || '').replace(/^Level\s*\d+\s*·\s*/i, '');
}

/**
 * Shared level-tabbed roadmap content used inside both desktop sidebar
 * and slide-up mobile sheet.
 */
function JourneyRoadmap({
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

  useEffect(() => {
    setViewingLevel(currentLevelNum);
  }, [currentLevelNum]);

  const visibleStages = stages.filter((s) => s.levelNum === viewingLevel);

  return (
    <div className="ev2-journey-box">
      <div className="ev2-level-tabs" role="tablist" aria-label="Study levels">
        {LEVEL_TAB_LABELS.map((tab) => {
          const isLocked = tab.num > maxUnlockedLevelNum;
          const isViewing = viewingLevel === tab.num;
          const levelStages = stages.filter((s) => s.levelNum === tab.num);
          const levelItems = levelStages.flatMap((s) => s[itemsKey] || []);
          const isLevelDone =
            !isLocked &&
            levelItems.length > 0 &&
            levelItems.every((it) => completedIds.includes(it.id));

          return (
            <button
              key={tab.num}
              type="button"
              role="tab"
              aria-selected={isViewing}
              disabled={isLocked}
              onClick={() => !isLocked && setViewingLevel(tab.num)}
              className={`ev2-level-tab ${isViewing ? 'is-active' : ''} ${isLocked ? 'is-locked' : ''}`}
              title={isLocked ? `Complete Level ${maxUnlockedLevelNum} first` : tab.label}
            >
              <span>{tab.label}</span>
              {isLocked && <Lock size={10} />}
              {isLevelDone && <CheckCircle2 size={11} style={{ color: 'var(--positive)' }} />}
            </button>
          );
        })}
      </div>

      <div className="ev2-stage-list">
        {visibleStages.map((stage) => {
          const list = stage[itemsKey] || [];
          const isCurrentStage = currentStageId === stage.id;
          const stageDoneCount = list.filter((it) => completedIds.includes(it.id)).length;
          const allStageDone = list.length > 0 && stageDoneCount === list.length;
          const firstIdx = list[0]?.index ?? 0;

          return (
            <div key={stage.id}>
              <button
                type="button"
                onClick={() => onSelectIndex(firstIdx)}
                className={`ev2-stage-head ${isCurrentStage ? 'is-current' : ''}`}
              >
                <span style={{ display: 'flex', alignItems: 'center', gap: 7, minWidth: 0 }}>
                  {allStageDone ? (
                    <CheckCircle2 size={13} style={{ color: 'var(--positive)', flexShrink: 0 }} />
                  ) : (
                    <span
                      style={{
                        width: 6,
                        height: 6,
                        borderRadius: 999,
                        background: isCurrentStage ? 'var(--accent)' : 'var(--control)',
                        flexShrink: 0,
                      }}
                    />
                  )}
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {stripLevelPrefix(stage.label)}
                  </span>
                </span>
                <span className="ev2-mono" style={{ fontSize: 11, color: 'var(--faint)', flexShrink: 0 }}>
                  {stageDoneCount}/{list.length}
                </span>
              </button>

              {isCurrentStage && (
                <div className="ev2-stage-steps">
                  {list.map((it) => {
                    const isActive = it.index === currentItemIndex;
                    const isDone = completedIds.includes(it.id);
                    return (
                      <button
                        key={it.id}
                        type="button"
                        onClick={() => {
                          onSelectIndex(it.index);
                          if (onAfterSelectStep) onAfterSelectStep();
                        }}
                        className={`ev2-stage-step ${isActive ? 'is-active' : ''}`}
                      >
                        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {it.shortTitle || it.title}
                        </span>
                        {isDone ? (
                          <CheckCircle2 size={12} style={{ color: 'var(--positive)', flexShrink: 0 }} />
                        ) : it.newLabel ? (
                          <span style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--accent)', flexShrink: 0 }}>
                            {it.newLabel}
                          </span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function JourneyFooter({ progressDone, progressTotal, progressPct, onReset }) {
  return (
    <div className="ev2-rail-foot">
      <div className="ev2-progress-row">
        <span className="ev2-mono">
          {progressDone} / {progressTotal} done
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span className="ev2-mono" style={{ color: 'var(--ink)', fontWeight: 600 }}>
            {progressPct}%
          </span>
          {onReset && progressDone > 0 && (
            <button
              type="button"
              className="ev2-text-action"
              onClick={onReset}
              title="Reset progress"
            >
              <RotateCcw size={11} />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>
      <div className="ev2-progress-track">
        <div className="ev2-progress-fill" style={{ width: `${progressPct}%` }} />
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
            <button
              type="button"
              className="ev2-text-action"
              onClick={onChangeLevel}
              title="Change starting level"
            >
              <SlidersHorizontal size={12} />
              <span>Level</span>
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
  onReset,
}) {
  if (!isOpen) return null;

  return (
    <div className="ev2-drawer-backdrop is-sheet" onClick={onClose}>
      <aside className="ev2-drawer ev2-mobile-sheet" onClick={(e) => e.stopPropagation()} aria-label="Steps sheet">
        <div className="ev2-sheet-handle" />

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontSize: 16, fontWeight: 600, color: 'var(--ink)' }}>{title}</div>
            <div className="ev2-mono" style={{ fontSize: 12, color: 'var(--muted)', marginTop: 2 }}>
              {progressDone} / {progressTotal} done · {progressPct}%
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            {onChangeLevel && (
              <button
                type="button"
                className="ev2-ctrl-btn"
                style={{ height: 30, fontSize: 12 }}
                onClick={() => {
                  onClose();
                  onChangeLevel();
                }}
              >
                <SlidersHorizontal size={12} />
                <span>Level</span>
              </button>
            )}
            <button
              type="button"
              className="ev2-ctrl-btn"
              style={{ width: 32, padding: 0, justifyContent: 'center' }}
              onClick={onClose}
              aria-label="Close steps"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {topSlot}

        <JourneyRoadmap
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
      </aside>
    </div>
  );
}
