import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Clock, PenTool, Sun, Moon } from 'lucide-react';
import { WRITING_TIER_PROFILES, buildWritingPath, getTierGoal } from '../writingV2Utils';

export default function WritingOnboarding({
  data,
  isPaper,
  onToggleTheme,
  onSelectTier,
  onOpenLibrary,
  onOpenRecap,
}) {
  const { meta } = data;
  const tiers = ['weak', 'moderate', 'topper'];
  const rubric = meta.rubric || [];
  const marksTotal = meta.marks_total || 4;
  const practiceUrl = `/subjects/english/writing/${data.skillId}/practice`;

  return (
    <div className="wr2-onboard-wrap">
      {/* Top Bar */}
      <header className="wr2-onboard-top">
        <Link to="/subjects/english/writing" className="wr2-back-link">
          <ArrowLeft size={15} />
          <span>Writing Skills</span>
        </Link>

        <div className="wr2-onboard-actions">
          <Link to={practiceUrl} className="wr2-practice-btn">
            <PenTool size={14} />
            <span>Practice</span>
          </Link>
          <button type="button" className="wr2-ctrl-btn" onClick={onOpenRecap}>
            <Clock size={14} />
            <span>1-Min Recap</span>
          </button>
          <button type="button" className="wr2-ctrl-btn" onClick={onOpenLibrary}>
            <BookOpen size={14} />
            <span>Full Guide</span>
          </button>
          <button
            type="button"
            className="wr2-ctrl-btn"
            onClick={onToggleTheme}
            aria-label={isPaper ? 'Switch to dark mode' : 'Switch to paper mode'}
            title={isPaper ? 'Night mode' : 'Paper mode'}
          >
            {isPaper ? <Moon size={14} /> : <Sun size={14} />}
          </button>
        </div>
      </header>

      <div className="wr2-onboard-main">
        {/* Spec Meta Row */}
        <div className="wr2-spec-strip">
          <span className="wr2-pill is-accent wr2-mono">{meta.board_question_slot || 'Section B'}</span>
          <span className="wr2-pill wr2-mono">{marksTotal} Marks</span>
          {meta.word_limit && <span className="wr2-pill wr2-mono">{meta.word_limit}</span>}
          {String(meta.box_required).toLowerCase() === 'yes' && (
            <span className="wr2-pill">Box Mandatory</span>
          )}
          {String(meta.box_required).toLowerCase() === 'depends_on_type' && (
            <span className="wr2-pill">Box Depends on Format</span>
          )}
          {String(meta.box_required).toLowerCase() === 'no' && (
            <span className="wr2-pill">No Outer Box</span>
          )}
          {meta.syllabus_cycle && <span className="wr2-pill wr2-mono">CBSE {meta.syllabus_cycle}</span>}
        </div>

        <h1 className="wr2-onboard-title">{meta.unit_title || 'Writing Unit'}</h1>

        {/* Rubric Breakdown Card */}
        {rubric.length > 0 && (
          <div className="wr2-rubric-card">
            <div className="wr2-rubric-cols">
              {rubric.map((r) => {
                const pct = Math.round((r.marks / marksTotal) * 100);
                return (
                  <div key={r.part} className="wr2-rubric-cell">
                    <div className="wr2-rubric-cell-top">
                      <span className="wr2-rubric-part">{r.part}</span>
                      <span className="wr2-rubric-mark wr2-mono">
                        {r.marks} {r.marks === 1 ? 'Mark' : 'Marks'}
                      </span>
                    </div>
                    <div className="wr2-rubric-bar">
                      <div className="wr2-rubric-fill" style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
            {meta.format_marking_rule && (
              <p className="wr2-rubric-note">{meta.format_marking_rule}</p>
            )}
          </div>
        )}

        {/* Tier Picker */}
        <div className="wr2-tier-prompt">
          <h2 className="wr2-tier-heading">Choose your level</h2>
          <p className="wr2-tier-sub">
            Standard covers Level 1 + 2. Topper covers all 3 levels. Complete your path to unlock the next stage.
          </p>
        </div>

        <div className="wr2-tier-grid" role="list">
          {tiers.map((tierId) => {
            const profile = WRITING_TIER_PROFILES[tierId];
            const path = buildWritingPath(data, tierId);
            const goal = getTierGoal(data, tierId);
            const scopeNote =
              tierId === 'weak'
                ? 'Level 1 only · Unlocks Level 2'
                : tierId === 'moderate'
                ? 'Includes Level 1 + Level 2'
                : 'Complete Level 1 + 2 + 3';

            return (
              <button
                key={tierId}
                type="button"
                className="wr2-tier-card"
                onClick={() => onSelectTier(tierId)}
              >
                <div className="wr2-tier-card-top">
                  <span className="wr2-pill is-accent wr2-mono">Level {profile.levelNum}</span>
                  <span className="wr2-mono wr2-tier-count">{path.steps.length} steps</span>
                </div>

                <div className="wr2-tier-name">{profile.shortName}</div>
                <div className="wr2-tier-scope">{scopeNote}</div>
                <p className="wr2-tier-goal">{goal}</p>

                <div className="wr2-tier-cta">
                  <span>Start {profile.shortName}</span>
                  <ArrowRight size={15} />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

