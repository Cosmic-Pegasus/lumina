import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  ListChecks,
  Maximize2,
  Minimize2,
  Moon,
  MoreHorizontal,
  SlidersHorizontal,
  Sun,
} from 'lucide-react';
import '../englishV2.css';
import '../calmPath.css';
import JourneySidebar, { MobileJourneySheet } from '../components/JourneySidebar';
import PathProgress from '../components/PathProgress';
import CalmToast from '../components/CalmToast';
import LevelUnlockOverlay from '../components/LevelUnlockOverlay';

/**
 * The shared page frame for every guided English screen:
 * timeline sidebar, a top bar that always says where you are,
 * a segmented progress path, a tidy "more" menu on phones,
 * the steps sheet, gentle toasts and the level-unlock moment.
 *
 * actions: [{ key, label, icon: Icon, onClick?, to?, emphasis?: boolean }]
 */
export default function CalmShell({
  paperTheme,
  onToggleTheme,
  backTo,
  backLabel,
  eyebrow,
  title,
  subtitle,
  levelLabel,
  stages = [],
  itemsKey = 'steps',
  completedIds = [],
  currentItemId,
  currentItemIndex,
  currentStageId,
  currentLevelNum = 1,
  maxUnlockedLevelNum = 1,
  onSelectIndex,
  onChangeLevel,
  onReset,
  progressDone = 0,
  progressTotal = 0,
  minutesLeft,
  showPath = true,
  actions = [],
  stepsOpen,
  onStepsOpenChange,
  sheetTitle,
  toast,
  onToastDone,
  unlockEvent,
  onUnlockDismiss,
  canvasStyle,
  children,
}) {
  const reduceMotion = useReducedMotion();
  const [zenMode, setZenMode] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);
  const pct = progressTotal ? Math.round((progressDone / progressTotal) * 100) : 0;

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key !== 'Escape') return;
      if (moreOpen) setMoreOpen(false);
      else if (stepsOpen) onStepsOpenChange?.(false);
      else if (zenMode) setZenMode(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [moreOpen, stepsOpen, zenMode, onStepsOpenChange]);

  useEffect(() => {
    if (!moreOpen) return undefined;
    const onDown = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) setMoreOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [moreOpen]);

  const renderAction = (a, inMenu) => {
    const Icon = a.icon;
    const cls = inMenu ? '' : a.emphasis ? 'ev2-practice-btn ev2-desktop-only' : 'ev2-ctrl-btn ev2-desktop-only';
    const content = (
      <>
        {Icon && <Icon size={inMenu ? 15 : 14} />}
        <span>{a.label}</span>
      </>
    );
    const onClick = () => {
      setMoreOpen(false);
      a.onClick?.();
    };
    return a.to ? (
      <Link key={a.key} to={a.to} className={cls} onClick={onClick}>
        {content}
      </Link>
    ) : (
      <button key={a.key} type="button" className={cls} onClick={onClick}>
        {content}
      </button>
    );
  };

  return (
    <div className={`ev2-root ev2-calm ${paperTheme ? 'is-paper' : ''} ${zenMode ? 'is-zen' : ''}`}>
      {!zenMode && (
        <JourneySidebar
          backTo={backTo}
          backLabel={backLabel}
          eyebrow={eyebrow}
          title={title}
          subtitle={subtitle}
          maxUnlockedLevelNum={maxUnlockedLevelNum}
          currentLevelNum={currentLevelNum}
          currentStageId={currentStageId}
          currentItemIndex={currentItemIndex}
          stages={stages}
          itemsKey={itemsKey}
          completedIds={completedIds}
          onSelectIndex={onSelectIndex}
          onChangeLevel={onChangeLevel}
          progressDone={progressDone}
          progressTotal={progressTotal}
          progressPct={pct}
          minutesLeft={minutesLeft}
          onReset={onReset}
        />
      )}

      <div className="ev2-main">
        <header className="ev2-topbar">
          <div className="ev2-topbar-row">
            <div className="ev2-topbar-left">
              <Link to={backTo} className="ev2-icon-btn ev2-mobile-only" aria-label={`Back to ${backLabel}`}>
                <ArrowLeft size={17} />
              </Link>
              {zenMode && (
                <button type="button" className="ev2-icon-btn ev2-desktop-only" onClick={() => setZenMode(false)} title="Show sidebar">
                  <Minimize2 size={15} />
                </button>
              )}
              <div className="ev2-where">
                <span className="ev2-where-chapter">{title}</span>
                {levelLabel && <span className="ev2-where-level">{levelLabel}</span>}
              </div>
            </div>

            <div className="ev2-topbar-actions">
              {actions.map((a) => renderAction(a, false))}

              {onToggleTheme && (
                <button
                  type="button"
                  className="ev2-icon-btn ev2-desktop-only"
                  onClick={onToggleTheme}
                  title={paperTheme ? 'Switch to night reading' : 'Switch to day reading'}
                  aria-label={paperTheme ? 'Switch to night reading' : 'Switch to day reading'}
                >
                  {paperTheme ? <Moon size={15} /> : <Sun size={15} />}
                </button>
              )}

              <button
                type="button"
                className={`ev2-icon-btn ev2-desktop-only ${zenMode ? 'is-active' : ''}`}
                onClick={() => setZenMode((z) => !z)}
                title={zenMode ? 'Show sidebar' : 'Focus mode: hide sidebar'}
                aria-label={zenMode ? 'Show sidebar' : 'Focus mode'}
              >
                {zenMode ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
              </button>

              <div className="ev2-more ev2-mobile-only" ref={moreRef}>
                <button
                  type="button"
                  className={`ev2-icon-btn ${moreOpen ? 'is-active' : ''}`}
                  onClick={() => setMoreOpen((o) => !o)}
                  aria-label="More options"
                  aria-expanded={moreOpen}
                >
                  <MoreHorizontal size={18} />
                </button>
                <AnimatePresence>
                  {moreOpen && (
                    <motion.div
                      className="ev2-more-menu"
                      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: -6, scale: 0.97 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: -4, scale: 0.98 }}
                      transition={{ duration: 0.16 }}
                    >
                      {actions.map((a) => renderAction(a, true))}
                      {onStepsOpenChange && (
                        <button
                          type="button"
                          onClick={() => {
                            setMoreOpen(false);
                            onStepsOpenChange(true);
                          }}
                        >
                          <ListChecks size={15} /> All steps
                        </button>
                      )}
                      {onChangeLevel && (
                        <button
                          type="button"
                          onClick={() => {
                            setMoreOpen(false);
                            onChangeLevel();
                          }}
                        >
                          <SlidersHorizontal size={15} /> Change level
                        </button>
                      )}
                      {onToggleTheme && (
                        <button
                          type="button"
                          onClick={() => {
                            setMoreOpen(false);
                            onToggleTheme();
                          }}
                        >
                          {paperTheme ? <Moon size={15} /> : <Sun size={15} />} {paperTheme ? 'Night reading' : 'Day reading'}
                        </button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>

          {showPath && (
            <PathProgress
              stages={stages}
              itemsKey={itemsKey}
              completedIds={completedIds}
              currentStepId={currentItemId}
              minutesLeft={minutesLeft}
            />
          )}
        </header>

        <main className="ev2-canvas" style={canvasStyle}>
          {children}
        </main>
      </div>

      {onStepsOpenChange && (
        <MobileJourneySheet
          isOpen={Boolean(stepsOpen)}
          onClose={() => onStepsOpenChange(false)}
          title={sheetTitle || levelLabel}
          maxUnlockedLevelNum={maxUnlockedLevelNum}
          currentLevelNum={currentLevelNum}
          currentStageId={currentStageId}
          currentItemIndex={currentItemIndex}
          stages={stages}
          itemsKey={itemsKey}
          completedIds={completedIds}
          onSelectIndex={onSelectIndex}
          onChangeLevel={onChangeLevel}
          progressDone={progressDone}
          progressTotal={progressTotal}
          progressPct={pct}
          minutesLeft={minutesLeft}
          onReset={onReset}
        />
      )}

      <CalmToast toast={toast} onDone={onToastDone} />
      {onUnlockDismiss && <LevelUnlockOverlay unlockEvent={unlockEvent} onDismiss={onUnlockDismiss} />}
    </div>
  );
}
