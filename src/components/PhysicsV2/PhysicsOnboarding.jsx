import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Calculator, Compass, Moon, PenTool, Sun, Zap } from 'lucide-react';
import { PHYSICS_TIER_PROFILES, buildPhysicsModulesForTier } from './normalizePhysicsV2';

export default function PhysicsOnboarding({
  data,
  practiceUrl,
  isPaper,
  onTogglePaper,
  onSelectTier,
  onOpenRecap,
  onOpenMathHelp,
  savedTier,
}) {
  const { meta } = data;
  const tiers = ['weak', 'moderate', 'topper'];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-8 pt-6 pb-16">
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-3 pb-5 border-b border-[var(--rule)]">
        <Link to="/subjects/physics/chapters" className="pv2-back-link">
          <ArrowLeft size={15} />
          <span>Physics Chapters</span>
        </Link>

        <div className="flex items-center gap-2">
          {practiceUrl && (
            <Link to={practiceUrl} className="pv2-practice-pill">
              <PenTool size={13} />
              <span>Practice</span>
            </Link>
          )}
          {data.level1?.unit_math_survival_strip && (
            <button type="button" className="pv2-ctrl-btn" onClick={onOpenMathHelp}>
              <Calculator size={13} />
              <span className="hidden sm:inline">Constants & Math</span>
            </button>
          )}
          {data.quickRevision && (
            <button type="button" className="pv2-ctrl-btn" onClick={onOpenRecap}>
              <Zap size={13} />
              <span>1-Min Recap</span>
            </button>
          )}
          <button
            type="button"
            className="pv2-ctrl-btn"
            onClick={onTogglePaper}
            aria-label={isPaper ? 'Switch to dark mode' : 'Switch to paper mode'}
          >
            {isPaper ? <Moon size={13} /> : <Sun size={13} />}
            <span className="hidden sm:inline">{isPaper ? 'Night' : 'Day'}</span>
          </button>
        </div>
      </header>

      {/* Calm Intro Hero */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
        className="pt-8 pb-8 sm:pt-12 sm:pb-10 max-w-3xl"
      >
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--accent)] bg-[var(--accent-soft)] border border-[var(--accent-line)] px-3 py-1 rounded-md mb-4">
          <Compass size={13} />
          <span>CBSE Class 12 Physics · Guided 3-Level Path</span>
        </div>

        <h1 className="pv2-serif text-3xl sm:text-4xl font-normal text-[var(--ink)] tracking-tight mb-3">
          {meta.chapter_title}
        </h1>

        <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed">
          One small card at a time — never a wall of equations. Pick where you feel comfortable right now; you can advance smoothly from <strong className="text-[var(--ink)] font-medium">Foundation → Board-Ready → Topper</strong> at your own pace.
        </p>
      </motion.section>

      {/* 3 Category Cards */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-4" aria-label="Choose your study level">
        {tiers.map((tierId, idx) => {
          const profile = PHYSICS_TIER_PROFILES[tierId];
          const preview = buildPhysicsModulesForTier(data, tierId);
          const moduleCount = Math.max(1, preview.modules.length - 1);
          const cardCount = preview.flatCards.length;
          const isSaved = savedTier === tierId;

          const tierGoal =
            tierId === 'weak'
              ? data.level1?.tier_goal
              : tierId === 'moderate'
              ? data.level2?.tier_goal
              : data.level3?.tier_goal;

          return (
            <motion.button
              key={tierId}
              type="button"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.28, delay: idx * 0.05, ease: [0.22, 1, 0.36, 1] }}
              onClick={() => onSelectTier(tierId)}
              className={`group text-left rounded-2xl p-6 border flex flex-col justify-between gap-5 transition-colors cursor-pointer ${
                isSaved
                  ? 'bg-[var(--raised)] border-[var(--accent-line)]'
                  : 'bg-[var(--surface)] border-[var(--border)] hover:border-[var(--accent-line)] hover:bg-[var(--raised)]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="pv2-mono text-xs font-semibold px-2.5 py-1 rounded-md bg-[var(--accent-soft)] border border-[var(--accent-line)] text-[var(--accent)]">
                    Level {profile.levelNum}
                  </span>
                  <span className="pv2-mono text-xs text-[var(--faint)]">
                    {moduleCount} modules · {cardCount} cards
                  </span>
                </div>

                <h2 className="pv2-serif text-xl font-medium text-[var(--ink)] mb-1">
                  {profile.name.replace(`Level ${profile.levelNum} · `, '')}
                </h2>
                <div className="text-xs font-medium text-[var(--accent)] mb-3">{profile.tagline}</div>
                <p className="text-sm text-[var(--muted)] leading-relaxed">
                  {tierGoal || profile.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[var(--rule)] flex items-center justify-between text-xs font-semibold text-[var(--accent)]">
                <span>{isSaved ? `Continue ${profile.shortName}` : `Start ${profile.shortName}`}</span>
                <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
              </div>
            </motion.button>
          );
        })}
      </section>
    </div>
  );
}

