import React, { useState, useEffect } from 'react';
import { Check, Lock, X, ChevronDown, ChevronRight, SlidersHorizontal } from 'lucide-react';
import { WRITING_TIER_PROFILES } from '../writingV2Utils';

function StageMapList({
  steps,
  stages,
  currentIndex,
  completedSet,
  unlockedLevel,
  tier,
  onSelectStep,
  onUpgradeTier,
  onAfterSelectStep,
}) {
  const activeStageTitle = steps[currentIndex]?.stageTitle;
  const [openStages, setOpenStages] = useState(() =>
    stages.reduce((acc, s) => {
      acc[s.title] = true;
      return acc;
    }, {})
  );

  useEffect(() => {
    setOpenStages((prev) => {
      const next = { ...prev };
      stages.forEach((s) => {
        if (next[s.title] === undefined) next[s.title] = true;
      });
      if (activeStageTitle) next[activeStageTitle] = true;
      return next;
    });
  }, [activeStageTitle, stages]);

  const toggleStage = (title) => {
    setOpenStages((prev) => ({ ...prev, [title]: !prev[title] }));
  };

  const nextLockedLevel =
    tier === 'weak' && unlockedLevel < 2 ? 2 : tier === 'moderate' && unlockedLevel < 3 ? 3 : null;

  return (
    <div className="wr2-stage-list">
      {stages.map((stage) => {
        const isOpen = !!openStages[stage.title];
        const doneCount = stage.stepIndices.filter((i) => completedSet.has(steps[i]?.id)).length;
        const allDone = doneCount === stage.stepIndices.length;

        return (
          <div key={stage.title} className="wr2-stage-group">
            <button
              type="button"
              className={`wr2-stage-head ${allDone ? 'is-complete' : ''}`}
              onClick={() => toggleStage(stage.title)}
            >
              <span className="wr2-stage-chevron">
                {isOpen ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
              </span>
              <span className="wr2-stage-name">{stage.title}</span>
              <span className="wr2-stage-ratio wr2-mono">
                {doneCount}/{stage.stepIndices.length}
              </span>
            </button>

            {isOpen && (
              <div className="wr2-stage-items">
                {stage.stepIndices.map((idx) => {
                  const st = steps[idx];
                  const active = idx === currentIndex;
                  const done = completedSet.has(st.id);
                  return (
                    <button
                      key={st.id}
                      type="button"
                      className={`wr2-step-link ${active ? 'is-active' : ''} ${done ? 'is-done' : ''}`}
                      onClick={() => {
                        onSelectStep(idx);
                        if (onAfterSelectStep) onAfterSelectStep();
                      }}
                    >
                      <span className="wr2-step-dot">
                        {done ? <Check size={11} strokeWidth={2.5} /> : <span className="wr2-mono">{idx + 1}</span>}
                      </span>
                      <span className="wr2-step-name">{st.title}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      {/* Next Tier Lock / Unlock Indicator */}
      {nextLockedLevel && (
        <div className="wr2-tier-lock-card">
          <div className="wr2-tier-lock-head">
            <Lock size={13} />
            <span>Level {nextLockedLevel} Locked</span>
          </div>
          <p className="wr2-tier-lock-copy">
            Finish all steps in this path to unlock Level {nextLockedLevel}, or jump ahead anytime.
          </p>
          <button
            type="button"
            className="wr2-tier-lock-btn"
            onClick={() => {
              onUpgradeTier(nextLockedLevel === 2 ? 'moderate' : 'topper');
              if (onAfterSelectStep) onAfterSelectStep();
            }}
          >
            Switch to Level {nextLockedLevel}
          </button>
        </div>
      )}
    </div>
  );
}

/**
 * Desktop Left Journey Rail
 */
export function WritingJourneyRail({
  meta,
  tier,
  mode,
  onChangeMode,
  onChangeLevel,
  steps,
  stages,
  currentIndex,
  completedIds,
  unlockedLevel,
  onSelectStep,
  onUpgradeTier,
}) {
  const profile = WRITING_TIER_PROFILES[tier] || WRITING_TIER_PROFILES.weak;
  const completedSet = new Set(completedIds);
  const doneInPath = steps.filter((s) => completedSet.has(s.id)).length;
  const pct = steps.length > 0 ? Math.round((doneInPath / steps.length) * 100) : 0;

  return (
    <aside className="wr2-sidebar" aria-label="Writing journey navigation">
      <div className="wr2-sb-head">
        <div className="wr2-sb-kicker">
          <span>{meta.board_question_slot || 'Section B'}</span>
          <span>·</span>
          <span>{meta.marks_total || 4} Marks</span>
          <span>·</span>
          <span>{meta.word_limit || '~50w'}</span>
        </div>
        <h2 className="wr2-sb-title">{meta.unit_title || 'Writing Skill'}</h2>

        <div className="wr2-sb-level-row">
          <span className="wr2-level-pill">{profile.name}</span>
          <button type="button" className="wr2-link-btn" onClick={onChangeLevel}>
            <SlidersHorizontal size={12} />
            <span>Change</span>
          </button>
        </div>

        {/* Progress strip */}
        <div className="wr2-progress-wrap">
          <div className="wr2-progress-track">
            <div className="wr2-progress-fill" style={{ width: `${pct}%` }} />
          </div>
          <span className="wr2-progress-label wr2-mono">
            {doneInPath}/{steps.length} complete
          </span>
        </div>

        {/* Mode toggle */}
        <div className="wr2-mode-switch" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'guided'}
            className={`wr2-mode-tab ${mode === 'guided' ? 'is-active' : ''}`}
            onClick={() => onChangeMode('guided')}
          >
            Guided Path
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'library'}
            className={`wr2-mode-tab ${mode === 'library' ? 'is-active' : ''}`}
            onClick={() => onChangeMode('library')}
          >
            Full Guide
          </button>
        </div>
      </div>

      <div className="wr2-sb-scroll">
        <StageMapList
          steps={steps}
          stages={stages}
          currentIndex={currentIndex}
          completedSet={completedSet}
          unlockedLevel={unlockedLevel}
          tier={tier}
          onSelectStep={(idx) => {
            if (mode !== 'guided') onChangeMode('guided');
            onSelectStep(idx);
          }}
          onUpgradeTier={onUpgradeTier}
        />
      </div>
    </aside>
  );
}

/**
 * Mobile Slide-Up Sheet for step selection, mode toggle, and level change
 */
export function MobileWritingSheet({
  open,
  onClose,
  meta,
  tier,
  mode,
  onChangeMode,
  onChangeLevel,
  steps,
  stages,
  currentIndex,
  completedIds,
  unlockedLevel,
  onSelectStep,
  onUpgradeTier,
}) {
  if (!open) return null;
  const completedSet = new Set(completedIds);
  const profile = WRITING_TIER_PROFILES[tier] || WRITING_TIER_PROFILES.weak;

  return (
    <div className="wr2-sheet-backdrop" role="dialog" aria-modal="true" aria-label="Writing steps navigation">
      <div className="wr2-sheet-overlay" onClick={onClose} />
      <div className="wr2-sheet-panel">
        <div className="wr2-sheet-handle" />
        <div className="wr2-sheet-header">
          <div>
            <div className="wr2-sheet-sub">{profile.name}</div>
            <h3 className="wr2-sheet-title">{meta.unit_title} · Steps</h3>
          </div>
          <div className="wr2-sheet-header-actions">
            <button
              type="button"
              className="wr2-ctrl-btn"
              onClick={() => {
                onClose();
                onChangeLevel();
              }}
            >
              Change Level
            </button>
            <button type="button" className="wr2-icon-close" onClick={onClose} aria-label="Close steps">
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Guided vs Full Guide switch inside sheet */}
        <div className="wr2-sheet-modes">
          <button
            type="button"
            className={`wr2-mode-tab ${mode === 'guided' ? 'is-active' : ''}`}
            onClick={() => {
              onChangeMode('guided');
              onClose();
            }}
          >
            Guided Steps
          </button>
          <button
            type="button"
            className={`wr2-mode-tab ${mode === 'library' ? 'is-active' : ''}`}
            onClick={() => {
              onChangeMode('library');
              onClose();
            }}
          >
            All Notes (Full Guide)
          </button>
        </div>

        <div className="wr2-sheet-body">
          <StageMapList
            steps={steps}
            stages={stages}
            currentIndex={currentIndex}
            completedSet={completedSet}
            unlockedLevel={unlockedLevel}
            tier={tier}
            onSelectStep={(idx) => {
              if (mode !== 'guided') onChangeMode('guided');
              onSelectStep(idx);
            }}
            onUpgradeTier={onUpgradeTier}
            onAfterSelectStep={onClose}
          />
        </div>
      </div>
    </div>
  );
}

