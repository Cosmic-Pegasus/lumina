import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Zap, PenTool } from 'lucide-react';
import { TIER_PROFILES, buildGuidedPath, getTierGoal } from '../guidedCurriculum';
import ProsePoints from '../components/ProsePoints';

export default function GuidedOnboarding({ data, practiceUrl, onSelectTier, onOpenLibrary }) {
  const { meta, level1 } = data;
  const tiers = ['weak', 'moderate', 'topper'];

  return (
    <div className="ev2-onboard-wrap">
      <div className="ev2-onboard-top">
        <Link to={`/subjects/english/literature?book=${meta.book || 'Vistas'}`} className="ev2-back">
          <ArrowLeft size={14} />
          <span>Back to {meta.book || 'Literature'}</span>
        </Link>

        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          {practiceUrl && (
            <Link
              to={practiceUrl}
              className="ev2-practice-btn"
            >
              <PenTool size={14} />
              <span>Practice</span>
            </Link>
          )}

          <button
            type="button"
            className="ev2-ctrl-btn"
            style={{ whiteSpace: 'nowrap' }}
            onClick={() => onOpenLibrary('revision')}
          >
            <Zap size={14} />
            <span>1-Min Recap</span>
          </button>

          <button
            type="button"
            className="ev2-ctrl-btn"
            style={{ whiteSpace: 'nowrap' }}
            onClick={() => onOpenLibrary('overview')}
          >
            <BookOpen size={14} />
            <span>All Notes</span>
          </button>
        </div>
      </div>

      <div className="ev2-onboard-center">
        <span className="ev2-pill is-accent" style={{ width: 'fit-content' }}>
          {meta.book} · {meta.author_or_poet} · Guided 3-Level Path
        </span>

        <h1 className="ev2-onboard-title">{meta.chapter_title}</h1>

        <ProsePoints text={level1.in_20_seconds} className="ev2-onboard-hook" />

        <div className="ev2-onboard-prompt">
          <h2 style={{ fontSize: 18, fontWeight: 600 }}>Pick your starting level</h2>
          <p style={{ fontSize: 14, color: 'var(--muted)', marginTop: 4 }}>
            Level 2 includes Level 1 + Level 2. Level 3 includes everything. Complete your current level to unlock the next.
          </p>
        </div>

        <div className="ev2-tier-grid" role="list">
          {tiers.map((tierId) => {
            const profile = TIER_PROFILES[tierId];
            const pathPreview = buildGuidedPath(data, tierId);
            const goal = getTierGoal(data, tierId);
            const scopeNote =
              tierId === 'weak'
                ? 'Level 1 only · Unlocks L2 after completion'
                : tierId === 'moderate'
                ? 'Includes Level 1 + Level 2 · Unlocks L3'
                : 'Includes Level 1 + Level 2 + Level 3';
            return (
              <button
                key={tierId}
                type="button"
                className="ev2-tier-card"
                onClick={() => onSelectTier(tierId)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                  <span className="ev2-pill is-accent ev2-mono">Level {profile.levelNum}</span>
                  <span className="ev2-mono" style={{ fontSize: 12, color: 'var(--faint)' }}>
                    {pathPreview.steps.length} steps
                  </span>
                </div>

                <div style={{ textAlign: 'left', marginTop: 10 }}>
                  <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--ink)' }}>
                    {profile.name.replace(`Level ${profile.levelNum} · `, '')}
                  </div>
                  <div style={{ fontSize: 12.5, color: 'var(--accent)', marginTop: 2 }}>{scopeNote}</div>
                </div>

                <p style={{ fontSize: 13.5, color: 'var(--muted)', lineHeight: 1.55, textAlign: 'left', marginTop: 10, flex: 1 }}>
                  {goal}
                </p>

                <div className="ev2-tier-cta">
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
