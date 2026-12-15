import React, { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { ArrowRight, Check, ChevronDown, ChevronLeft, ChevronRight, Clock } from 'lucide-react';

/**
 * Shared building blocks for every calm, guided screen
 * (literature study, writing study, and both practice pages).
 */

export const CALM_EASE = [0.22, 1, 0.36, 1];

/* ── Step-to-step slide, direction aware ─────────────────────────────── */

export function StepTransition({ stepKey, index, children, className = 'ev2-step' }) {
  const reduceMotion = useReducedMotion();
  const prevIdxRef = useRef(index);
  const dir = index >= prevIdxRef.current ? 1 : -1;
  useEffect(() => {
    prevIdxRef.current = index;
  }, [index]);

  const variants = {
    enter: (d) => (reduceMotion ? { opacity: 0 } : { opacity: 0, x: d * 36 }),
    center: { opacity: 1, x: 0 },
    exit: (d) => (reduceMotion ? { opacity: 0 } : { opacity: 0, x: d * -24 }),
  };

  return (
    <AnimatePresence mode="wait" initial={false} custom={dir}>
      <motion.div
        key={stepKey}
        custom={dir}
        variants={variants}
        initial="enter"
        animate="center"
        exit="exit"
        transition={{ duration: 0.3, ease: CALM_EASE }}
        className={className}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

/* ── Step header: where you are, how long it takes, what it is ───────── */

export function CalmStepHeader({ where, position, minutes, isDone, newLabel, title, subtitle }) {
  return (
    <header className="ev2-step-head">
      <div className="ev2-step-eyebrow">
        <span className="ev2-step-where">
          {where}
          {position && <span className="ev2-step-where-pos"> · {position}</span>}
        </span>
        <span className="ev2-step-meta">
          {isDone ? (
            <span className="ev2-done-chip">
              <Check size={12} strokeWidth={3} /> Done
            </span>
          ) : typeof minutes === 'number' ? (
            <span className="ev2-time-chip">
              <Clock size={12} /> {minutes} min
            </span>
          ) : null}
          {newLabel && !isDone && <span className="ev2-new-chip">{newLabel}</span>}
        </span>
      </div>
      <h1 className="ev2-step-title">{title}</h1>
      {subtitle && <p className="ev2-step-sub">{subtitle}</p>}
    </header>
  );
}

/* ── Progressive reveal: one part at a time ──────────────────────────── */

export function useBeatReveal(stepKey, total, startAll) {
  const reduceMotion = useReducedMotion();
  const [revealed, setRevealed] = useState(startAll ? 99 : 1);
  const beatRefs = useRef([]);
  const userRevealRef = useRef(false);

  useEffect(() => {
    setRevealed(startAll ? 99 : 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stepKey]);

  useEffect(() => {
    if (!userRevealRef.current) return;
    userRevealRef.current = false;
    const el = beatRefs.current[revealed - 1];
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.top > window.innerHeight * 0.55) {
      window.scrollTo({ top: rect.top + window.scrollY - 120, behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }, [revealed, reduceMotion]);

  const shown = Math.min(revealed, Math.max(1, total));
  const revealNext = () => {
    userRevealRef.current = true;
    setRevealed(Math.min(total, shown + 1));
  };
  const revealAll = () => setRevealed(99);

  return { shown, revealNext, revealAll, beatRefs, hasMore: shown < total };
}

export function BeatList({ beats, shown, beatRefs, onRevealNext, className = '' }) {
  const reduceMotion = useReducedMotion();
  const hasLabels = beats.length > 1;
  return (
    <article className={`ev2-story-sheet ev2-beats ${hasLabels ? 'has-labels' : ''} ${className}`}>
      {beats.slice(0, shown).map((beat, i) => (
        <motion.section
          key={beat.key}
          ref={(el) => {
            beatRefs.current[i] = el;
          }}
          className="ev2-beat"
          initial={i === 0 || reduceMotion ? false : { opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: CALM_EASE }}
        >
          {hasLabels && beat.label && (
            <div className="ev2-beat-label">
              <span className="ev2-beat-num ev2-mono">{i + 1}</span>
              <span>{beat.label}</span>
            </div>
          )}
          <div className="ev2-beat-body">{beat.node}</div>
        </motion.section>
      ))}

      {shown < beats.length && (
        <BeatTeaser number={shown + 1} kicker="Up next" label={beats[shown].label} onClick={onRevealNext} />
      )}
    </article>
  );
}

export function BeatTeaser({ number, kicker = 'Up next', label, onClick, icon }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.button
      type="button"
      className="ev2-beat-teaser"
      onClick={onClick}
      initial={reduceMotion ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 0.15, duration: 0.3 }}
    >
      {number != null && <span className="ev2-beat-num ev2-mono is-ghost">{number}</span>}
      <span className="ev2-beat-teaser-text">
        <span className="ev2-beat-teaser-kicker">{kicker}</span>
        <span>{label}</span>
      </span>
      {icon || <ChevronDown size={16} className="ev2-beat-teaser-icon" />}
    </motion.button>
  );
}

/* ── Action bar: one primary action, always in the same place ────────── */

export function CalmActionBar({ canBack, onBack, where, unitCount = 0, unitDone = 0, hint, onOpenSteps, primary }) {
  const reduceMotion = useReducedMotion();
  return (
    <nav className="ev2-actionbar" aria-label="Step navigation">
      <button type="button" className="ev2-actionbar-back" disabled={!canBack} onClick={onBack} aria-label="Previous">
        <ChevronLeft size={18} />
        <span className="ev2-actionbar-back-label">Back</span>
      </button>

      <button type="button" className="ev2-actionbar-mid" onClick={onOpenSteps} aria-label="Show all steps">
        <span className="ev2-actionbar-where">{where}</span>
        {unitCount > 1 && unitCount <= 14 ? (
          <span className="ev2-actionbar-units" aria-hidden="true">
            {Array.from({ length: unitCount }).map((_, i) => (
              <span key={i} className={`ev2-unit ${i < unitDone ? 'is-on' : ''}`} />
            ))}
          </span>
        ) : hint ? (
          <span className="ev2-actionbar-hint">{hint}</span>
        ) : null}
      </button>

      {primary && (
        <motion.button
          type="button"
          className={`ev2-actionbar-primary is-${primary.tone || 'next'}`}
          onClick={primary.onClick}
          disabled={primary.disabled}
          whileTap={reduceMotion || primary.disabled ? undefined : { scale: 0.96 }}
        >
          <span className="ev2-label-long">{primary.long || primary.short}</span>
          <span className="ev2-label-short">{primary.short}</span>
          {primary.tone === 'continue' || primary.tone === 'reveal' ? (
            <ChevronDown size={16} />
          ) : primary.tone === 'card' || primary.tone === 'quiet' ? (
            <ChevronRight size={16} />
          ) : (
            <ArrowRight size={16} />
          )}
        </motion.button>
      )}
    </nav>
  );
}
