import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  Calculator,
  Check,
  ChevronLeft,
  ChevronRight,
  Compass,
  Lock,
  Map as MapIcon,
  Maximize2,
  Minimize2,
  Moon,
  PenTool,
  Sun,
  X,
  Zap,
} from 'lucide-react';
import { SafeBlockMath, SafeInlineMath } from '../LatexText';
import LevelUnlockOverlay from '../EnglishV2/components/LevelUnlockOverlay';
import { recordLastActivity } from '../../utils/resumeActivity';
import {
  PHYSICS_TIER_PROFILES,
  normalizePhysicsV2,
  buildPhysicsModulesForTier,
} from './normalizePhysicsV2';
import PhysicsOnboarding from './PhysicsOnboarding';
import PhysicsGraphPlot from './PhysicsGraphPlot';
import PhysicsVisual, { hasPhysicsVisual } from './PhysicsVisual';
import PhysicsCardRenderer, {
  MathAndConstantsView,
  ScannablePhysicsPoints,
  SmartPhysicsText,
  WorkedExampleCard,
} from './PhysicsCardRenderer';
import './physicsV2.css';

const TIER_ORDER = ['weak', 'moderate', 'topper'];

const loadStoredState = (chapterId) => {
  try {
    const raw = localStorage.getItem(`lumina-pv2-state-${chapterId}`);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export default function PhysicsV2Studio({ content, chapterId = 'electric-charges' }) {
  const data = useMemo(() => normalizePhysicsV2(content, chapterId), [content, chapterId]);
  const stored = useMemo(() => loadStoredState(chapterId), [chapterId]);

  const [isPaper, setIsPaper] = useState(() => {
    try {
      return localStorage.getItem('lumina-pv2-paper') === '1';
    } catch {
      return false;
    }
  });

  // null = onboarding screen; 'weak' | 'moderate' | 'topper' = active studio tier
  const [activeTier, setActiveTier] = useState(null);
  const [unlockedTierNum, setUnlockedTierNum] = useState(() => stored?.unlockedTierNum || 1);
  const [cardIndexByTier, setCardIndexByTier] = useState(
    () => stored?.cardIndexByTier || { weak: 0, moderate: 0, topper: 0 }
  );
  const [visitedIds, setVisitedIds] = useState(() => new Set(stored?.visitedIds || []));

  const [isZen, setIsZen] = useState(false);
  const [mobileMapOpen, setMobileMapOpen] = useState(false);
  const [recapOpen, setRecapOpen] = useState(false);
  const [recapTab, setRecapTab] = useState('formulas');
  const [peekResource, setPeekResource] = useState(null); // { type: 'formula'|'diagram', item }
  const [unlockEvent, setUnlockEvent] = useState(null);

  const togglePaper = useCallback(() => {
    setIsPaper((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('lumina-pv2-paper', next ? '1' : '0');
      } catch {}
      return next;
    });
  }, []);

  // Persist user progress quietly
  useEffect(() => {
    try {
      localStorage.setItem(
        `lumina-pv2-state-${chapterId}`,
        JSON.stringify({
          lastTier: activeTier || stored?.lastTier || 'weak',
          unlockedTierNum,
          cardIndexByTier,
          visitedIds: Array.from(visitedIds),
        })
      );
    } catch {}
  }, [chapterId, activeTier, unlockedTierNum, cardIndexByTier, visitedIds, stored?.lastTier]);

  const activeBuild = useMemo(() => {
    if (!data || !activeTier) return { modules: [], flatCards: [] };
    return buildPhysicsModulesForTier(data, activeTier);
  }, [data, activeTier]);

  const { modules, flatCards } = activeBuild;
  const rawIdx = activeTier ? cardIndexByTier[activeTier] || 0 : 0;
  const currentIdx = Math.min(Math.max(0, rawIdx), Math.max(0, flatCards.length - 1));
  const currentCard = flatCards[currentIdx] || null;

  // Track visited cards & update floating "Continue Learning" pill on home screen
  useEffect(() => {
    if (!activeTier || !currentCard || !data) return;
    setVisitedIds((prev) => {
      if (prev.has(currentCard.id)) return prev;
      const next = new Set(prev);
      next.add(currentCard.id);
      return next;
    });

    const profile = PHYSICS_TIER_PROFILES[activeTier];
    recordLastActivity({
      path: `/subjects/physics/chapters/${chapterId}/notes`,
      title: data.meta.chapter_title,
      section: 'Physics Study',
      detail: `${profile.shortName} · ${currentCard.moduleTitle}`,
    });
  }, [activeTier, currentCard, data, chapterId]);

  const goToIndex = useCallback(
    (idx) => {
      if (!activeTier) return;
      const clamped = Math.min(Math.max(0, idx), Math.max(0, flatCards.length - 1));
      setCardIndexByTier((prev) => ({ ...prev, [activeTier]: clamped }));
      setMobileMapOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeTier, flatCards.length]
  );

  // Keyboard navigation (Left/Right arrows when no modal open)
  useEffect(() => {
    if (!activeTier || recapOpen || peekResource || mobileMapOpen) return undefined;
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight') goToIndex(currentIdx + 1);
      if (e.key === 'ArrowLeft') goToIndex(currentIdx - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [activeTier, currentIdx, goToIndex, recapOpen, peekResource, mobileMapOpen]);

  const handleSelectTierFromOnboarding = (tierId) => {
    const tierLevel = PHYSICS_TIER_PROFILES[tierId]?.levelNum || 1;
    setUnlockedTierNum((prev) => Math.max(prev, tierLevel));
    setActiveTier(tierId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSwitchTierInStudio = (tierId) => {
    const targetLevel = PHYSICS_TIER_PROFILES[tierId]?.levelNum || 1;
    if (targetLevel > unlockedTierNum) return;
    setActiveTier(tierId);
    setMobileMapOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdvanceTier = (nextTierId) => {
    const nextProfile = PHYSICS_TIER_PROFILES[nextTierId];
    if (!nextProfile) return;
    setUnlockedTierNum((prev) => Math.max(prev, nextProfile.levelNum));
    setActiveTier(nextTierId);
    setUnlockEvent({
      levelNum: nextProfile.levelNum,
      title: `${nextProfile.name} Unlocked`,
      subtitle: nextProfile.description,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenFormula = (fid) => {
    const item = data?.formulaMap?.[fid];
    if (item) setPeekResource({ type: 'formula', item });
  };

  const handleOpenDiagram = (vid) => {
    const diag = data?.diagramMap?.[vid];
    if (diag) {
      setPeekResource({ type: 'diagram', item: diag });
      return;
    }
    const graph = data?.graphMap?.[vid];
    if (graph) {
      setPeekResource({ type: 'graph', item: graph });
    }
  };

  const handleOpenExample = (eid) => {
    const ex = data?.exampleMap?.[eid];
    if (ex) setPeekResource({ type: 'example', item: ex });
  };

  if (!data) return null;

  const practiceUrl = `/subjects/physics/chapters/${chapterId}/practice${
    activeTier ? `?tier=${activeTier}` : ''
  }`;

  const tierProfile = activeTier ? PHYSICS_TIER_PROFILES[activeTier] : null;
  const pct = flatCards.length > 0 ? Math.round(((currentIdx + 1) / flatCards.length) * 100) : 0;

  return (
    <div className={`pv2-root ${isPaper ? 'is-paper' : ''}`}>
      {!activeTier ? (
        <PhysicsOnboarding
          data={data}
          practiceUrl={practiceUrl}
          isPaper={isPaper}
          onTogglePaper={togglePaper}
          onSelectTier={handleSelectTierFromOnboarding}
          onOpenRecap={() => {
            setRecapTab('formulas');
            setRecapOpen(true);
          }}
          onOpenMathHelp={() => {
            setRecapTab('constants');
            setRecapOpen(true);
          }}
          savedTier={stored?.lastTier || null}
        />
      ) : (
        <div className={`pv2-shell ${isZen ? 'is-zen' : ''}`}>
          {/* Desktop Guided Journey Rail */}
          {!isZen && (
            <aside className="pv2-rail" aria-label="Chapter guided map">
              <div className="pv2-rail-head">
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTier(null)}
                    className="pv2-back-link bg-transparent border-0 p-0 cursor-pointer"
                  >
                    <ArrowLeft size={14} />
                    <span>All Levels</span>
                  </button>
                  <Link to="/subjects/physics/chapters" className="text-[11px] text-[var(--faint)] hover:text-[var(--ink)]">
                    Chapters
                  </Link>
                </div>

                <h2 className="pv2-rail-title">{data.meta.chapter_title}</h2>

                {/* 3-Level Spatial Trail */}
                <div className="pv2-tier-trail" role="tablist" aria-label="Study levels">
                  {TIER_ORDER.map((tId) => {
                    const p = PHYSICS_TIER_PROFILES[tId];
                    const isActive = activeTier === tId;
                    const isLocked = p.levelNum > unlockedTierNum;
                    return (
                      <button
                        key={tId}
                        type="button"
                        disabled={isLocked}
                        onClick={() => handleSwitchTierInStudio(tId)}
                        className={`pv2-tier-chip ${isActive ? 'is-active' : ''} ${
                          isLocked ? 'is-locked' : ''
                        }`}
                        title={isLocked ? `Complete Level ${p.levelNum - 1} to unlock` : p.name}
                      >
                        {isLocked && <Lock size={10} />}
                        <span>L{p.levelNum}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="pv2-rail-scroll">
                <div className="px-2 pb-1 text-[11px] font-semibold text-[var(--faint)]">
                  {tierProfile?.name}
                </div>

                {modules.map((mod, mIdx) => {
                  const isCurrentMod = currentCard?.moduleId === mod.id;
                  const allVisited = mod.cards.every((c) => visitedIds.has(c.id));

                  return (
                    <div key={mod.id}>
                      <button
                        type="button"
                        onClick={() => goToIndex(mod.startIdx)}
                        className={`pv2-mod-btn ${isCurrentMod ? 'is-current' : ''}`}
                      >
                        <div className="min-w-0 flex items-center gap-2.5">
                          <span
                            className={`pv2-mono text-[11px] w-5 h-5 rounded-md flex items-center justify-center shrink-0 ${
                              isCurrentMod
                                ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                                : allVisited
                                ? 'bg-[var(--positive-bg)] text-[var(--positive)]'
                                : 'bg-[var(--ground)] text-[var(--faint)]'
                            }`}
                          >
                            {allVisited && !isCurrentMod ? <Check size={11} /> : mIdx + 1}
                          </span>
                          <span className="text-[13px] font-medium truncate">{mod.shortTitle}</span>
                        </div>
                        <span className="pv2-mono text-[11px] text-[var(--faint)] shrink-0">
                          {mod.cards.length}
                        </span>
                      </button>

                      {/* Only expand steps for the active module so student never sees an intimidating giant list */}
                      {isCurrentMod && mod.cards.length > 1 && (
                        <div className="pv2-mod-substeps">
                          {mod.cards.map((c, cIdx) => {
                            const activeStep = c.globalIndex === currentIdx;
                            return (
                              <button
                                key={c.id}
                                type="button"
                                onClick={() => goToIndex(c.globalIndex)}
                                className={`pv2-substep-btn ${activeStep ? 'is-active' : ''}`}
                              >
                                <span className="truncate">
                                  {cIdx + 1}. {c.title}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </aside>
          )}

          {/* Main Calm Focus Column */}
          <div className="pv2-main-col">
            <header className="pv2-topbar">
              <div className="pv2-topbar-inner">
                <div className="pv2-topbar-meta">
                  <div className="pv2-breadcrumb">
                    <button
                      type="button"
                      onClick={() => setActiveTier(null)}
                      className="md:hidden inline-flex items-center gap-1 text-[var(--muted)] bg-transparent border-0 p-0 mr-1 cursor-pointer"
                      aria-label="Back to levels"
                    >
                      <ArrowLeft size={13} />
                    </button>
                    <span className="whitespace-nowrap">{tierProfile?.shortName}</span>
                    <span>·</span>
                    <span className="truncate">{currentCard?.moduleTitle}</span>
                  </div>
                  <div className="pv2-where-line">
                    Step {currentIdx + 1} of {flatCards.length} — {currentCard?.title}
                  </div>
                </div>

                <div className="pv2-controls">
                  <Link to={practiceUrl} className="pv2-practice-pill">
                    <PenTool size={13} />
                    <span className="hidden sm:inline">Practice</span>
                  </Link>
                  {data.level1?.unit_math_survival_strip && (
                    <button
                      type="button"
                      className="pv2-ctrl-btn"
                      onClick={() => {
                        setRecapTab('constants');
                        setRecapOpen(true);
                      }}
                      aria-label="Constants and Math Help"
                    >
                      <Calculator size={13} />
                      <span className="hidden sm:inline">Math Help</span>
                    </button>
                  )}
                  {data.quickRevision && (
                    <button
                      type="button"
                      className="pv2-ctrl-btn"
                      onClick={() => {
                        setRecapTab('formulas');
                        setRecapOpen(true);
                      }}
                      aria-label="1-Minute Exam Recap"
                    >
                      <Zap size={13} />
                      <span className="hidden sm:inline">Recap</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="pv2-ctrl-btn pv2-hide-mobile"
                    onClick={() => setIsZen((z) => !z)}
                    aria-label={isZen ? 'Show sidebar map' : 'Focus mode'}
                  >
                    {isZen ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                    <span className="hidden lg:inline">{isZen ? 'Show Map' : 'Focus'}</span>
                  </button>
                  <button
                    type="button"
                    className="pv2-ctrl-btn"
                    onClick={togglePaper}
                    aria-label={isPaper ? 'Switch to dark mode' : 'Switch to paper mode'}
                  >
                    {isPaper ? <Moon size={13} /> : <Sun size={13} />}
                  </button>
                </div>
              </div>

              {/* Subtle 1-Line Progress Strip */}
              <div className="pv2-progress-bar-wrap">
                <div className="pv2-progress-track">
                  <motion.div
                    className="pv2-progress-fill"
                    initial={false}
                    animate={{ width: `${pct}%` }}
                    transition={{ duration: 0.28, ease: 'easeOut' }}
                  />
                </div>
                <span className="pv2-mono text-[11px] text-[var(--faint)] shrink-0">
                  {pct}% · {currentIdx + 1}/{flatCards.length}
                </span>
              </div>
            </header>

            <main className="pv2-workspace">
              <AnimatePresence mode="wait">
                <motion.article
                  key={currentCard?.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                  className="pv2-card"
                >
                  <PhysicsCardRenderer
                    card={currentCard}
                    practiceUrl={practiceUrl}
                    onOpenFormula={handleOpenFormula}
                    onOpenDiagram={handleOpenDiagram}
                    onOpenExample={handleOpenExample}
                    onAdvanceTier={handleAdvanceTier}
                  />

                  {/* Desktop Prev / Next Bar */}
                  <footer className="pv2-footer">
                    <button
                      type="button"
                      onClick={() => goToIndex(currentIdx - 1)}
                      disabled={currentIdx === 0}
                      className="pv2-secondary-btn"
                    >
                      <ChevronLeft size={15} />
                      <span>Previous</span>
                    </button>

                    <span className="pv2-mono text-xs text-[var(--faint)]">
                      {currentCard?.moduleTitle} · {currentCard?.localIndex + 1}/{currentCard?.localTotal}
                    </span>

                    {currentIdx < flatCards.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => goToIndex(currentIdx + 1)}
                        className="pv2-primary-btn"
                      >
                        <span>Next Card</span>
                        <ChevronRight size={15} />
                      </button>
                    ) : tierProfile?.nextTier ? (
                      <button
                        type="button"
                        onClick={() => handleAdvanceTier(tierProfile.nextTier)}
                        className="pv2-primary-btn"
                      >
                        <span>Unlock {tierProfile.nextLabel}</span>
                        <ArrowRight size={15} />
                      </button>
                    ) : (
                      <Link to={practiceUrl} className="pv2-primary-btn">
                        <PenTool size={14} />
                        <span>Go to Practice</span>
                      </Link>
                    )}
                  </footer>
                </motion.article>
              </AnimatePresence>
            </main>
          </div>
        </div>
      )}

      {/* Mobile Bottom Ergonomic Thumb Dock */}
      {activeTier && (
        <div className="pv2-mobile-dock" role="navigation" aria-label="Mobile navigation">
          <button
            type="button"
            className="pv2-dock-btn"
            disabled={currentIdx === 0}
            onClick={() => goToIndex(currentIdx - 1)}
          >
            <ChevronLeft size={15} />
            <span>Prev</span>
          </button>

          <button
            type="button"
            className="pv2-dock-btn"
            onClick={() => setMobileMapOpen(true)}
          >
            <MapIcon size={14} className="text-[var(--accent)]" />
            <span>Map {currentIdx + 1}/{flatCards.length}</span>
          </button>

          {currentIdx < flatCards.length - 1 ? (
            <button
              type="button"
              className="pv2-dock-btn is-primary"
              onClick={() => goToIndex(currentIdx + 1)}
            >
              <span>Next</span>
              <ChevronRight size={15} />
            </button>
          ) : tierProfile?.nextTier ? (
            <button
              type="button"
              className="pv2-dock-btn is-primary"
              onClick={() => handleAdvanceTier(tierProfile.nextTier)}
            >
              <span>L{tierProfile.levelNum + 1}</span>
              <ArrowRight size={15} />
            </button>
          ) : (
            <Link to={practiceUrl} className="pv2-dock-btn is-primary">
              <span>Practice</span>
            </Link>
          )}
        </div>
      )}

      {/* Mobile Bottom Sheet Map */}
      <AnimatePresence>
        {mobileMapOpen && activeTier && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end"
            onClick={() => setMobileMapOpen(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-h-[82vh] rounded-t-2xl bg-[var(--surface)] border-t border-[var(--border)] flex flex-col"
            >
              <div className="p-4 border-b border-[var(--rule)] flex items-center justify-between">
                <div>
                  <div className="text-xs font-semibold text-[var(--accent)]">{tierProfile?.name}</div>
                  <div className="text-sm font-medium text-[var(--ink)]">{data.meta.chapter_title}</div>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMapOpen(false)}
                  className="pv2-ctrl-btn"
                  aria-label="Close map"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="p-4 border-b border-[var(--rule)]">
                <div className="pv2-tier-trail">
                  {TIER_ORDER.map((tId) => {
                    const p = PHYSICS_TIER_PROFILES[tId];
                    const isLocked = p.levelNum > unlockedTierNum;
                    return (
                      <button
                        key={tId}
                        type="button"
                        disabled={isLocked}
                        onClick={() => handleSwitchTierInStudio(tId)}
                        className={`pv2-tier-chip ${activeTier === tId ? 'is-active' : ''} ${
                          isLocked ? 'is-locked' : ''
                        }`}
                      >
                        {isLocked && <Lock size={10} />}
                        <span>Level {p.levelNum}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-3 overflow-y-auto space-y-1.5">
                {modules.map((mod, mIdx) => {
                  const isCurrent = currentCard?.moduleId === mod.id;
                  return (
                    <div key={mod.id}>
                      <button
                        type="button"
                        onClick={() => goToIndex(mod.startIdx)}
                        className={`pv2-mod-btn ${isCurrent ? 'is-current' : ''}`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0">
                          <span className="pv2-mono text-xs text-[var(--accent)]">{mIdx + 1}.</span>
                          <span className="text-sm font-medium truncate">{mod.title}</span>
                        </div>
                        <span className="pv2-mono text-xs text-[var(--faint)]">{mod.cards.length}</span>
                      </button>

                      {isCurrent && mod.cards.length > 1 && (
                        <div className="pv2-mod-substeps">
                          {mod.cards.map((c, idx) => (
                            <button
                              key={c.id}
                              type="button"
                              onClick={() => goToIndex(c.globalIndex)}
                              className={`pv2-substep-btn ${c.globalIndex === currentIdx ? 'is-active' : ''}`}
                            >
                              <span className="truncate">{idx + 1}. {c.title}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Inline Formula / Diagram Peek Modal (zero navigation loss) */}
      <AnimatePresence>
        {peekResource && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setPeekResource(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-6 space-y-4 max-h-[85vh] overflow-y-auto ${
                peekResource.type === 'example' ||
                peekResource.type === 'graph' ||
                (peekResource.type === 'diagram' && hasPhysicsVisual(peekResource.item.id))
                  ? 'max-w-2xl'
                  : 'max-w-lg'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="pv2-mono text-xs font-semibold text-[var(--accent)]">
                  {peekResource.type === 'formula'
                    ? `Formula Peek · ${peekResource.item.id}`
                    : peekResource.type === 'graph'
                    ? `Graph Peek · ${peekResource.item.id}`
                    : peekResource.type === 'example'
                    ? `Example Peek · ${peekResource.item.id}`
                    : `CBSE Diagram Rule · ${peekResource.item.id}`}
                </span>
                <button
                  type="button"
                  onClick={() => setPeekResource(null)}
                  className="pv2-ctrl-btn"
                  aria-label="Close peek"
                >
                  <X size={14} />
                </button>
              </div>

              {peekResource.type === 'formula' && (
                <div className="space-y-3">
                  {peekResource.item.title && (
                    <h3 className="pv2-serif text-xl text-[var(--ink)]">{peekResource.item.title}</h3>
                  )}
                  <div className="pv2-math-box py-4">
                    <SafeBlockMath
                      math={peekResource.item.exam_formula_latex || peekResource.item.formula_latex}
                    />
                  </div>
                  {Array.isArray(peekResource.item.symbols_table) &&
                  peekResource.item.symbols_table.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {peekResource.item.symbols_table.map((row, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg bg-[var(--raised)] border border-[var(--border)] px-3 py-2 flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="text-[var(--ink)] truncate">
                            <span className="text-[var(--accent)] font-semibold mr-1.5">
                              <SafeInlineMath math={row.sym} />
                            </span>
                            {row.means}
                          </span>
                          <span className="pv2-mono text-[11px] text-[var(--muted)] shrink-0">
                            {row.unit}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    peekResource.item.symbols_and_units && (
                      <div className="pv2-well text-sm text-[var(--ink)]">
                        <SmartPhysicsText text={peekResource.item.symbols_and_units} />
                      </div>
                    )
                  )}
                  {peekResource.item.when_to_use && (
                    <p className="text-sm text-[var(--muted)]">
                      <strong className="text-[var(--ink)]">Use when: </strong>
                      <SmartPhysicsText text={peekResource.item.when_to_use} />
                    </p>
                  )}
                  {peekResource.item.sign_rule && (
                    <p className="text-xs text-[var(--accent)]">
                      <strong>Sign Rule: </strong>
                      <SmartPhysicsText text={peekResource.item.sign_rule} />
                    </p>
                  )}
                </div>
              )}

              {peekResource.type === 'graph' && (
                <div className="space-y-3">
                  <h3 className="pv2-serif text-xl text-[var(--ink)]">{peekResource.item.title}</h3>
                  <PhysicsGraphPlot graph={peekResource.item} />
                </div>
              )}

              {peekResource.type === 'example' && (
                <WorkedExampleCard
                  card={{ id: `peek-${peekResource.item.id}`, example: peekResource.item }}
                  onOpenFormula={handleOpenFormula}
                  onOpenDiagram={handleOpenDiagram}
                />
              )}

              {peekResource.type === 'diagram' && (
                <div className="space-y-3">
                  <h3 className="pv2-serif text-xl text-[var(--ink)]">{peekResource.item.title}</h3>
                  <PhysicsVisual id={peekResource.item.id} alt={peekResource.item.title} />
                  <div className="pv2-well space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                      <Compass size={13} />
                      <span>Examiner Drawing Checklist</span>
                    </div>
                    <ScannablePhysicsPoints text={peekResource.item.exam_drawing_rule} alwaysBullets />
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 1-Min Exam Recap & Constants Modal */}
      <AnimatePresence>
        {recapOpen && (data.quickRevision || data.level1?.unit_math_survival_strip) && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setRecapOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[85vh] rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex flex-col overflow-hidden"
            >
              <div className="p-5 border-b border-[var(--rule)] flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[var(--accent)] flex items-center gap-1.5">
                    <Zap size={13} />
                    <span>Quick Reference & Exam Sheet</span>
                  </div>
                  <h3 className="pv2-serif text-xl text-[var(--ink)] mt-0.5">
                    {data.meta.chapter_title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setRecapOpen(false)}
                  className="pv2-ctrl-btn"
                  aria-label="Close recap"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="px-5 pt-3 flex flex-wrap gap-2 border-b border-[var(--rule)] pb-3">
                {[
                  { id: 'constants', label: 'Constants & Math', show: !!data.level1?.unit_math_survival_strip },
                  { id: 'formulas', label: 'Top 5 Formulas', show: !!data.quickRevision },
                  { id: 'derivations', label: 'Top 3 Derivations', show: !!data.quickRevision },
                  { id: 'traps', label: 'Top 5 Traps', show: !!data.quickRevision },
                ]
                  .filter((t) => t.show)
                  .map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => setRecapTab(t.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border cursor-pointer transition-colors ${
                        recapTab === t.id
                          ? 'bg-[var(--accent-soft)] border-[var(--accent-line)] text-[var(--accent)]'
                          : 'bg-[var(--raised)] border-[var(--border)] text-[var(--muted)]'
                      }`}
                    >
                      {t.label}
                    </button>
                  ))}
              </div>

              <div className="p-5 overflow-y-auto space-y-3">
                {recapTab === 'constants' && data.level1?.unit_math_survival_strip && (
                  <MathAndConstantsView strip={data.level1.unit_math_survival_strip} />
                )}

                {recapTab === 'formulas' &&
                  (data.quickRevision?.top_5_formulas || []).map((f, idx) => (
                    <div key={f.formula_id || idx} className="pv2-well space-y-2">
                      <div className="pv2-mono text-xs text-[var(--accent)] font-semibold">
                        {f.formula_id}
                      </div>
                      <div className="pv2-math-box">
                        <SafeBlockMath math={f.formula_latex} />
                      </div>
                      <ScannablePhysicsPoints
                        text={f.trigger_cue}
                        className="text-[var(--muted)] !text-xs"
                      />
                    </div>
                  ))}

                {recapTab === 'derivations' &&
                  (data.quickRevision?.top_3_derivations || []).map((d, idx) => (
                    <div key={d.derivation_id || idx} className="pv2-well space-y-1.5">
                      <div className="pv2-mono text-xs text-[var(--accent)] font-semibold">
                        {d.derivation_id} · {d.title}
                      </div>
                      <ScannablePhysicsPoints text={d.first_move_anchor} />
                    </div>
                  ))}

                {recapTab === 'traps' &&
                  (data.quickRevision?.top_5_examiner_traps || []).map((trap, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-[var(--negative-line)] bg-[var(--negative-bg)] px-4 py-3 text-sm text-[var(--ink)] flex items-start gap-2.5"
                    >
                      <span className="pv2-mono text-xs font-semibold text-[var(--negative)] mt-0.5">
                        #{idx + 1}
                      </span>
                      <div className="min-w-0 flex-1">
                        <ScannablePhysicsPoints text={trap} />
                      </div>
                    </div>
                  ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Level Unlock Celebration Overlay */}
      <LevelUnlockOverlay unlockEvent={unlockEvent} onDismiss={() => setUnlockEvent(null)} />
    </div>
  );
}
