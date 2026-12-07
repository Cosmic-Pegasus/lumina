import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BlockMath, InlineMath } from 'react-katex';
import 'katex/dist/katex.min.css';
import { FormatText, normalizeLatex, BulletListText } from './FormatText';
import ChemistryBadge from './ChemistryBadge';
import { ChevronLeft, ChevronRight, ChevronDown, X, Search } from 'lucide-react';

/* ─────────────────────────────────────────────────────────
   InorganicTopicExplorer
   Premium dashboard for inorganic chemistry chapters
   (d&f block, coordination compounds, etc.)
   Data shape: mixed array of topics, exceptions, and graphs
   ───────────────────────────────────────────────────────── */

// ── Micro-components ──────────────────────────────────────

const GlowCard = ({ children, className = '', accent = 'teal', onClick, active, hoverGlow = true }) => (
    <motion.div
        whileHover={hoverGlow ? { y: -2 } : {}}
        transition={{ type: 'spring', stiffness: 400, damping: 25 }}
        onClick={onClick}
        className={`
            relative rounded-2xl border backdrop-blur-sm transition-all duration-300
            ${active
                ? 'bg-gradient-to-br from-teal-950/30 to-[#0d0d0f] border-teal-500/30 shadow-[0_0_30px_rgba(20,184,166,0.08)]'
                : 'bg-[#111114] border-white/[0.06] hover:border-white/[0.12] hover:bg-[#141418]'
            }
            ${onClick ? 'cursor-pointer' : ''}
            ${className}
        `}
    >
        {active && (
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-teal-500/[0.03] to-transparent pointer-events-none" />
        )}
        {children}
    </motion.div>
);

const SectionLabel = ({ icon, children, className = '' }) => (
    <div className={`flex items-center gap-2.5 mb-4 ${className}`}>
        {icon && <span className="text-base">{icon}</span>}
        <h4 className="text-[11px] font-extrabold uppercase tracking-[0.15em] text-teal-400">{children}</h4>
    </div>
);

const AccentDivider = ({ className = '' }) => (
    <div className={`h-px bg-gradient-to-r from-transparent via-white/[0.06] to-transparent ${className}`} />
);

const PriorityChip = ({ tier }) => {
    const t = (tier || '').toUpperCase();
    const variant = t.includes('HIGH') ? 'danger' : t.includes('MEDIUM') || t.includes('MODERATE') ? 'warning' : 'primary';
    return <ChemistryBadge variant={variant}>{tier}</ChemistryBadge>;
};

const StatChip = ({ label, value }) => (
    <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/[0.05] text-[11px]">
        <span className="text-stone-500 font-medium">{label}</span>
        <span className="text-teal-400 font-bold">{value}</span>
    </div>
);

// Safe KaTeX rendering with error fallback
const SafeBlockMath = ({ math }) => {
    if (!math) return null;
    const normalized = normalizeLatex(math);
    return (
        <BlockMath
            math={normalized}
            renderError={() => <span className="text-stone-400 text-sm font-mono">{normalized}</span>}
        />
    );
};

const SafeInlineMath = ({ math }) => {
    if (!math) return null;
    const normalized = normalizeLatex(math);
    return (
        <InlineMath
            math={normalized}
            renderError={() => <span className="text-stone-400 text-xs font-mono">{normalized}</span>}
        />
    );
};

// ── Exception Focus Slider Component ─────────────────────────────

const ExceptionFocusSlider = ({ exceptions = [], title = "Exception Decoder", subtitle }) => {
    const [currentIndex, setCurrentIndex] = useState(0);
    const [direction, setDirection] = useState(1);
    const [showSheet, setShowSheet] = useState(false);
    const [revealedAnswers, setRevealedAnswers] = useState({});
    const sliderRef = useRef(null);

    // Reset index if exceptions array changes or out of bounds
    useEffect(() => {
        if (currentIndex >= exceptions.length) {
            setCurrentIndex(0);
        }
    }, [exceptions, currentIndex]);

    const handlePrev = useCallback(() => {
        if (exceptions.length <= 1) return;
        setDirection(-1);
        setCurrentIndex(prev => (prev === 0 ? exceptions.length - 1 : prev - 1));
    }, [exceptions.length]);

    const handleNext = useCallback(() => {
        if (exceptions.length <= 1) return;
        setDirection(1);
        setCurrentIndex(prev => (prev === exceptions.length - 1 ? 0 : prev + 1));
    }, [exceptions.length]);

    const handleSelectIndex = (idx) => {
        if (idx === currentIndex) return;
        setDirection(idx > currentIndex ? 1 : -1);
        setCurrentIndex(idx);
        setShowSheet(false);
    };

    // Keyboard navigation (Left/Right Arrow keys)
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (showSheet) return;
            if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;

            if (e.key === 'ArrowLeft') {
                handlePrev();
            } else if (e.key === 'ArrowRight') {
                handleNext();
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [handlePrev, handleNext, showSheet]);

    const toggleAnswer = (key) => {
        setRevealedAnswers(prev => ({ ...prev, [key]: !prev[key] }));
    };

    if (!exceptions || exceptions.length === 0) {
        return (
            <div className="p-8 text-center bg-[#111114] border border-white/[0.05] rounded-3xl text-stone-500">
                <span className="text-3xl block mb-2">⚡</span>
                No exception anomalies cataloged for this section.
            </div>
        );
    }

    const currentExc = exceptions[currentIndex] || exceptions[0];

    const anomalyTitle = currentExc.anomaly_title || currentExc.chemical_context || `Exception Anomaly #${currentIndex + 1}`;
    const whatBaffles = currentExc.what_baffles_students || currentExc.anomaly_profile?.the_standard_periodic_rule;
    const killerReason = currentExc.the_killer_reason || currentExc.anomaly_profile?.the_observed_deviation || currentExc.pedagogical_breakdown?.plain_english_explanation;
    const plainEnglish = currentExc.pedagogical_breakdown?.plain_english_explanation;
    const boardDefense = currentExc.pedagogical_breakdown?.board_defense_key;
    const questions = currentExc.exhaustive_question_blueprints || [];
    const equations = currentExc.associated_chemical_data?.relevant_equations || [];
    const exceptionId = currentExc.exception_id || `EXP-${String(currentIndex + 1).padStart(2, '0')}`;

    const slideVariants = {
        enter: (dir) => ({
            x: dir > 0 ? 60 : -60,
            opacity: 0,
            scale: 0.96
        }),
        center: {
            x: 0,
            opacity: 1,
            scale: 1,
            transition: { duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }
        },
        exit: (dir) => ({
            x: dir < 0 ? 60 : -60,
            opacity: 0,
            scale: 0.96,
            transition: { duration: 0.25, ease: [0.25, 0.46, 0.45, 0.94] }
        })
    };

    return (
        <div ref={sliderRef} className="space-y-6 relative">
            {/* Top Deck Bar with Story Segments */}
            <div className="p-4 sm:p-5 bg-[#111116] border border-white/[0.06] rounded-3xl shadow-lg space-y-3">
                {/* Segmented Story Progress Bar */}
                <div className="flex items-center gap-1.5 w-full">
                    {exceptions.map((_, idx) => {
                        const isCompleted = idx < currentIndex;
                        const isActive = idx === currentIndex;
                        return (
                            <button
                                key={idx}
                                onClick={() => handleSelectIndex(idx)}
                                className="flex-1 h-1.5 rounded-full overflow-hidden bg-white/10 transition-all hover:bg-white/20 focus:outline-none"
                                title={`Jump to Card ${idx + 1}`}
                            >
                                <div
                                    className={`h-full transition-all duration-300 ${
                                        isCompleted
                                            ? 'bg-amber-400'
                                            : isActive
                                                ? 'bg-gradient-to-r from-amber-400 to-teal-400 shadow-[0_0_8px_rgba(245,158,11,0.5)]'
                                                : 'bg-transparent'
                                    }`}
                                />
                            </button>
                        );
                    })}
                </div>

                {/* Deck Title Header */}
                <div className="flex items-center justify-between gap-3 pt-1">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                        <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 text-sm font-black shadow-[0_0_12px_rgba(245,158,11,0.15)] shrink-0">
                            ⚡
                        </span>
                        <div className="min-w-0 flex-1">
                            <span className="text-[10px] font-black uppercase tracking-[0.18em] text-amber-400 block">
                                Exception {String(currentIndex + 1).padStart(2, '0')} of {String(exceptions.length).padStart(2, '0')}
                            </span>
                            <h3 className="text-sm font-bold text-white tracking-tight leading-none mt-0.5 truncate">
                                <FormatText>{title}</FormatText>
                            </h3>
                        </div>
                    </div>

                    {/* Top Right Header Prev / Next Buttons */}
                    {exceptions.length > 1 && (
                        <div className="flex items-center gap-1.5 bg-black/40 border border-white/[0.08] p-1 rounded-2xl shrink-0">
                            <button
                                onClick={handlePrev}
                                disabled={currentIndex === 0}
                                className="w-8 h-8 rounded-xl flex items-center justify-center text-stone-300 hover:text-white hover:bg-white/10 active:scale-95 disabled:opacity-30 disabled:pointer-events-none transition-all focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                                aria-label="Previous Exception Card"
                                title="Previous Exception (Left Arrow)"
                            >
                                <span className="text-base font-bold leading-none">‹</span>
                            </button>

                            <span className="text-[10px] font-mono font-bold text-stone-400 px-1 min-w-[36px] text-center">
                                {currentIndex + 1}/{exceptions.length}
                            </span>

                            <button
                                onClick={handleNext}
                                disabled={currentIndex === exceptions.length - 1}
                                className="w-8 h-8 rounded-xl flex items-center justify-center text-stone-300 hover:text-white hover:bg-white/10 active:scale-95 disabled:opacity-30 disabled:pointer-events-none transition-all focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                                aria-label="Next Exception Card"
                                title="Next Exception (Right Arrow)"
                            >
                                <span className="text-base font-bold leading-none">➔</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* MAIN FOCUS DECK AREA */}
            <div className="relative min-h-[420px] pb-16">
                {/* 3D Stack Peek Effect (Card #N+1 underneath active card) */}
                {currentIndex + 1 < exceptions.length && (
                    <div className="absolute inset-0 translate-y-3.5 scale-[0.96] opacity-40 bg-[#111116] border border-white/[0.06] rounded-3xl pointer-events-none z-0 transition-all duration-300" />
                )}

                <AnimatePresence initial={false} custom={direction} mode="wait">
                    <motion.div
                        key={currentIndex}
                        custom={direction}
                        variants={slideVariants}
                        initial="enter"
                        animate="center"
                        exit="exit"
                        drag="x"
                        dragConstraints={{ left: 0, right: 0 }}
                        dragElastic={0.2}
                        onDragEnd={(e, { offset }) => {
                            const swipe = offset.x;
                            if (swipe < -50) {
                                handleNext();
                            } else if (swipe > 50) {
                                handlePrev();
                            }
                        }}
                        className="bg-gradient-to-b from-[#141419] via-[#101014] to-[#0c0c0f] border border-white/[0.09] rounded-3xl p-6 sm:p-8 shadow-2xl relative overflow-hidden z-10 cursor-grab active:cursor-grabbing"
                    >
                        {/* Ambient lighting glow */}
                        <div className="absolute -top-24 -right-24 w-72 h-72 bg-amber-500/[0.04] rounded-full blur-3xl pointer-events-none" />
                        <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-teal-500/[0.04] rounded-full blur-3xl pointer-events-none" />

                        {/* Card Top Metadata Header */}
                        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-white/[0.06]">
                            <div className="flex items-center gap-2.5 min-w-0">
                                <span className="px-2.5 py-1 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 text-[10px] font-mono font-black uppercase tracking-wider shrink-0">
                                    {exceptionId}
                                </span>
                                {currentExc.topic_name && (
                                    <span className="text-[10px] text-stone-300 bg-white/[0.04] px-2.5 py-1 rounded-lg border border-white/[0.06] truncate max-w-[220px]">
                                        <FormatText>{currentExc.topic_name}</FormatText>
                                    </span>
                                )}
                            </div>
                            <div className="text-[10px] font-bold text-stone-500">
                                Swipe or use ⬅ ➡ arrow keys
                            </div>
                        </div>

                        {/* Exception Title */}
                        <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight leading-snug mb-7">
                            <FormatText>{anomalyTitle}</FormatText>
                        </h2>

                        {/* Anatomy Grid: Misconception vs Killer Reason */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-7">
                            {/* What Baffles Students / Standard Rule */}
                            {whatBaffles && (
                                <div className="p-5 rounded-2xl bg-rose-950/30 border border-rose-500/40 relative overflow-hidden group/box hover:border-rose-500/60 shadow-[0_0_20px_rgba(244,63,94,0.06)] transition-all">
                                    <div className="absolute top-0 right-0 bg-rose-500/10 text-rose-400 font-black text-[10px] px-3 py-1 rounded-bl-xl border-b border-l border-rose-500/20">TRAP</div>
                                    <div className="flex items-center gap-2.5 mb-3 mt-1">
                                        <span className="flex items-center justify-center w-7 h-7 rounded-xl bg-rose-500/20 text-rose-400 text-xs font-black shadow-[0_0_10px_rgba(244,63,94,0.2)]">
                                            ⚠️
                                        </span>
                                        <div>
                                            <h4 className="text-[11px] font-black uppercase tracking-[0.15em] text-rose-400">
                                                What Baffles Students
                                            </h4>
                                            <p className="text-[10px] text-rose-300/70 font-bold">Standard Rule / Misconception</p>
                                        </div>
                                    </div>
                                    <div className="text-[13.5px] text-stone-100 font-medium">
                                        <BulletListText text={whatBaffles} bulletColor="rose" />
                                    </div>
                                </div>
                            )}

                            {/* The Killer Reason / Core Scientific Cause */}
                            {killerReason && (
                                <div className="p-5 rounded-2xl bg-teal-950/30 border border-teal-500/40 shadow-[0_0_25px_rgba(20,184,166,0.15)] relative overflow-hidden group/box hover:border-teal-500/60 transition-all">
                                    <div className="absolute top-0 right-0 bg-teal-500/10 text-teal-400 font-black text-[10px] px-3 py-1 rounded-bl-xl border-b border-l border-teal-500/20">SOLUTION</div>
                                    <div className="flex items-center gap-2.5 mb-3 mt-1">
                                        <span className="flex items-center justify-center w-7 h-7 rounded-xl bg-teal-500/20 text-teal-300 text-xs font-black shadow-[0_0_10px_rgba(20,184,166,0.2)]">
                                            💡
                                        </span>
                                        <div>
                                            <h4 className="text-[11px] font-black uppercase tracking-[0.15em] text-teal-400">
                                                The Killer Reason
                                            </h4>
                                            <p className="text-[10px] text-teal-300/80 font-bold">Core Scientific Explanation</p>
                                        </div>
                                    </div>
                                    <div className="text-[13.5px] text-white font-semibold">
                                        <BulletListText text={killerReason} bulletColor="teal" />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Additional Plain English Explanation */}
                        {plainEnglish && plainEnglish !== killerReason && (
                            <div className="mb-6 p-4 rounded-2xl bg-white/[0.03] border border-white/[0.06]">
                                <span className="text-[9px] font-extrabold uppercase tracking-[0.15em] text-amber-400 block mb-1.5">
                                    Simplified Breakdown
                                </span>
                                <div className="text-[13px] text-stone-300">
                                    <BulletListText text={plainEnglish} bulletColor="amber" />
                                </div>
                            </div>
                        )}

                        {/* Board Defense Key */}
                        {boardDefense && (
                            <div className="mb-6 p-4.5 rounded-2xl bg-emerald-950/25 border border-emerald-500/30">
                                <div className="flex items-center gap-2 mb-1.5">
                                    <span className="text-emerald-400 text-xs">🛡️</span>
                                    <span className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-emerald-400">
                                        Board Defense Key Script
                                    </span>
                                </div>
                                <div className="text-[13px] text-emerald-200 font-medium">
                                    <BulletListText text={boardDefense} bulletColor="emerald" />
                                </div>
                            </div>
                        )}

                        {/* Question Blueprints */}
                        {questions.length > 0 && (
                            <div className="space-y-3 mb-6">
                                <SectionLabel icon="🏆">High-Yield Question Blueprints</SectionLabel>
                                {questions.map((qb, qIdx) => {
                                    const qaKey = `card-${currentIndex}-q-${qIdx}`;
                                    const isQARevealed = revealedAnswers[qaKey];
                                    return (
                                        <div key={qIdx} className="bg-black/40 border border-white/[0.06] rounded-2xl overflow-hidden">
                                            <div className="p-4">
                                                <div className="flex items-center gap-2 mb-2">
                                                    <ChemistryBadge variant="primary">{qb.question_type}</ChemistryBadge>
                                                </div>
                                                <p className="text-[13px] font-semibold text-white/95 leading-snug">
                                                    <FormatText>{qb.question_prompt}</FormatText>
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => toggleAnswer(qaKey)}
                                                className="w-full px-4 py-2.5 border-t border-white/[0.05] text-[10px] font-bold uppercase tracking-[0.15em] text-stone-300 hover:text-teal-400 transition-colors flex items-center justify-center gap-1.5"
                                            >
                                                <span>{isQARevealed ? '▲ Hide Model Answer' : '▼ Reveal Perfect Response Script'}</span>
                                            </button>
                                            <AnimatePresence initial={false}>
                                                {isQARevealed && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: 'auto', opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        transition={{ duration: 0.25 }}
                                                        className="overflow-hidden"
                                                    >
                                                        <div className="px-4 pb-4 pt-1">
                                                            <div className="p-3.5 bg-teal-500/[0.04] border-l-3 border-teal-500/50 rounded-r-xl">
                                                                <span className="text-[8px] font-black uppercase tracking-[0.2em] text-teal-400 block mb-1">
                                                                    Model Answer — Full Marks
                                                                </span>
                                                                <div className="text-[12.5px] text-stone-100 font-normal">
                                                                    <BulletListText text={qb.perfect_response_script} bulletColor="teal" />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    );
                                })}
                            </div>
                        )}

                        {/* Chemical Equations */}
                        {equations.length > 0 && (
                            <div>
                                <SectionLabel icon="🔬">Relevant Chemical Equations</SectionLabel>
                                <div className="space-y-2">
                                    {equations.map((eq, eqIdx) => (
                                        <div key={eqIdx} className="p-3.5 bg-black/50 border border-white/[0.06] rounded-xl overflow-x-auto">
                                            <div className="flex justify-center text-sm text-stone-100">
                                                <SafeBlockMath math={normalizeLatex(eq)} />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>

                {/* FLOATING MOBILE GLASSMOPHISM DOCK */}
                {exceptions.length > 1 && (
                    <div className="sticky bottom-4 z-30 pt-4 flex justify-center pointer-events-none">
                        <div className="pointer-events-auto bg-[#161620]/95 backdrop-blur-xl border border-white/[0.14] rounded-full p-1.5 shadow-[0_12px_35px_rgba(0,0,0,0.7)] flex items-center justify-between gap-2 max-w-md w-full mx-2 sm:mx-auto">
                            {/* Previous Button */}
                            <button
                                onClick={handlePrev}
                                disabled={currentIndex === 0}
                                className="px-4 py-2.5 rounded-full bg-white/[0.06] hover:bg-white/12 active:scale-95 border border-white/[0.08] text-white text-xs font-bold flex items-center gap-1.5 disabled:opacity-30 disabled:pointer-events-none transition-all"
                                title="Previous Card"
                            >
                                <span className="text-base leading-none">‹</span>
                                <span className="hidden sm:inline">Prev</span>
                            </button>

                            {/* Center Quick-Jump Drawer Trigger */}
                            <button
                                onClick={() => setShowSheet(true)}
                                className="px-3.5 py-2 rounded-full bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/35 text-amber-300 text-xs font-bold flex items-center gap-2 transition-all flex-1 min-w-0 justify-center"
                                title="Open Exception Drawer"
                            >
                                <span className="font-mono text-[10px] text-amber-300 bg-amber-500/25 px-1.5 py-0.5 rounded shrink-0 font-black">
                                    {currentIndex + 1}/{exceptions.length}
                                </span>
                                <span className="truncate max-w-[130px] sm:max-w-[170px] text-white font-semibold text-left">
                                    <FormatText>{anomalyTitle}</FormatText>
                                </span>
                                <span className="text-amber-400 text-[9px] shrink-0">▲</span>
                            </button>

                            {/* Next Button */}
                            <button
                                onClick={handleNext}
                                disabled={currentIndex === exceptions.length - 1}
                                className="px-4 sm:px-5 py-2.5 rounded-full bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-black text-xs font-extrabold flex items-center gap-1.5 active:scale-95 disabled:opacity-30 disabled:pointer-events-none transition-all shadow-[0_0_15px_rgba(245,158,11,0.35)] shrink-0"
                                title="Next Card"
                            >
                                <span>{currentIndex === exceptions.length - 1 ? 'Done ⚡' : 'Next'}</span>
                                <span className="text-base leading-none">➔</span>
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {/* MOBILE QUICK-JUMP BOTTOM SHEET DRAWER MODAL */}
            <AnimatePresence>
                {showSheet && (
                    <div className="fixed inset-0 z-50 flex flex-col justify-end">
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowSheet(false)}
                            className="absolute inset-0 bg-black/80 backdrop-blur-md"
                        />

                        {/* Sheet Panel */}
                        <motion.div
                            initial={{ y: '100%' }}
                            animate={{ y: 0 }}
                            exit={{ y: '100%' }}
                            transition={{ type: 'spring', damping: 28, stiffness: 300 }}
                            className="relative z-10 bg-[#121218] border-t border-white/10 rounded-t-3xl p-6 max-h-[80vh] flex flex-col shadow-2xl"
                        >
                            {/* Drag handle pill */}
                            <div className="w-12 h-1.5 rounded-full bg-white/20 mx-auto mb-4" />

                            <div className="flex items-center justify-between mb-4">
                                <div>
                                    <h3 className="text-lg font-bold text-white">Exception Index</h3>
                                    <p className="text-xs text-stone-400">Select any card to jump directly</p>
                                </div>
                                <button
                                    onClick={() => setShowSheet(false)}
                                    className="w-8 h-8 rounded-full bg-white/10 text-stone-300 flex items-center justify-center text-sm font-bold hover:bg-white/20"
                                >
                                    ✕
                                </button>
                            </div>

                            {/* Exception List */}
                            <div className="overflow-y-auto space-y-3 pr-1">
                                {exceptions.map((exc, idx) => {
                                    const isActive = idx === currentIndex;
                                    const titleText = exc.anomaly_title || exc.chemical_context || exc.exception_id || `Exception ${idx + 1}`;
                                    const summaryText = exc.the_killer_reason || exc.anomaly_profile?.the_observed_deviation || exc.what_baffles_students;
                                    return (
                                        <button
                                            key={idx}
                                            onClick={() => handleSelectIndex(idx)}
                                            className={`
                                                w-full text-left p-4 rounded-2xl border transition-all flex items-start gap-3.5
                                                ${isActive
                                                    ? 'bg-amber-500/15 border-amber-500/50 text-white shadow-[0_0_20px_rgba(245,158,11,0.1)]'
                                                    : 'bg-white/[0.02] border-white/[0.06] text-stone-300 hover:bg-white/[0.05] hover:border-white/10'
                                                }
                                            `}
                                        >
                                            <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold shrink-0 mt-0.5 ${isActive ? 'bg-amber-400 text-black' : 'bg-white/10 text-stone-400'}`}>
                                                #{idx + 1}
                                            </span>
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-xs font-bold leading-snug mb-1 truncate text-white">
                                                    <FormatText>{titleText}</FormatText>
                                                </h4>
                                                {summaryText && (
                                                    <p className="text-[11px] text-stone-300 line-clamp-2 leading-relaxed font-normal">
                                                        <FormatText>{summaryText}</FormatText>
                                                    </p>
                                                )}
                                            </div>
                                            {isActive && (
                                                <span className="text-amber-400 text-xs font-bold shrink-0 mt-1">✓ Active</span>
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};




// ── Main Component ────────────────────────────────────────

const InorganicTopicExplorer = ({ content }) => {
    const allItems = Array.isArray(content) ? content : [];

    // Separate items by type
    const topics = allItems.filter(item => item.topic_name);
    const exceptions = allItems.filter(item => item.exception_id);
    const graphs = allItems.filter(item => item.graph_id);

    // Gather all chapter-level standalone exceptions + all topic-nested exceptions
    const chapterExceptions = exceptions;
    const topicExceptions = topics.flatMap((t, tIdx) => 
        (t.exceptions_decoded || []).map((exc, eIdx) => ({
            ...exc,
            exception_id: exc.exception_id || `EXP-${String(tIdx + 1).padStart(2, '0')}-${eIdx + 1}`,
            topic_name: t.topic_name,
            chemical_context: exc.chemical_context || exc.anomaly_title
        }))
    );

    const allExceptions = chapterExceptions.length > 0 && topicExceptions.length > 0
        ? [...chapterExceptions, ...topicExceptions]
        : chapterExceptions.length > 0
            ? chapterExceptions
            : topicExceptions;

    const [activeTopicIndex, setActiveTopicIndex] = useState(0);
    const [expandedExceptions, setExpandedExceptions] = useState({});
    const [revealedAnswers, setRevealedAnswers] = useState({});
    const [activeView, setActiveView] = useState('topics'); // 'topics' | 'exceptions' | 'graphs'
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    
    // Master Index State
    const [isIndexOpen, setIsIndexOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedPriority, setSelectedPriority] = useState('ALL');

    const filteredTopics = topics.filter(t => {
        const searchTarget = (t.topic_name || '').toLowerCase();
        const matchesSearch = searchTarget.includes(searchQuery.toLowerCase());
        const matchesPriority = selectedPriority === 'ALL' || (t.metadata?.priority_tier || 'LOW').toUpperCase() === selectedPriority;
        return matchesSearch && matchesPriority;
    });

    const mainRef = useRef(null);

    // Scroll to top of main content on topic change
    useEffect(() => {
        mainRef.current?.scrollTo({ top: 0, behavior: 'smooth' });
    }, [activeTopicIndex]);

    if (topics.length === 0) {
        return (
            <div className="text-center py-24 text-stone-500">
                <span className="text-4xl block mb-4">📭</span>
                No topic data found for this chapter.
            </div>
        );
    }

    const currentTopic = topics[activeTopicIndex];

    const toggleException = (id) => {
        setExpandedExceptions(prev => ({ ...prev, [id]: !prev[id] }));
    };

    const toggleAnswer = (key) => {
        setRevealedAnswers(prev => ({ ...prev, [key]: !prev[key] }));
    };

    // ── View Tabs ─────────────────────────────────────────
    const viewTabs = [
        { id: 'topics', label: 'Concept Explorer', icon: '⚛️', count: topics.length },
        { id: 'exceptions', label: 'Exception Decoder', icon: '🧩', count: allExceptions.length },
        { id: 'graphs', label: 'Graph Lab', icon: '📊', count: graphs.length },
    ].filter(tab => tab.count > 0);

    // ── Render Topic Content ──────────────────────────────
    const renderTopicContent = () => (
        <AnimatePresence mode="wait">
            <motion.div
                key={activeTopicIndex}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.35, ease: [0.25, 0.46, 0.45, 0.94] }}
                className="space-y-8"
            >
                {/* ─── Hero Banner ─── */}
                <div className="relative p-7 sm:p-8 bg-gradient-to-br from-[#111116] via-[#0e0e12] to-[#0a0a0e] border border-white/[0.05] rounded-3xl overflow-hidden">
                    {/* Top accent line */}
                    <div className={`absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r ${
                        currentTopic.metadata?.priority_tier?.toUpperCase() === 'HIGH'
                            ? 'from-rose-500 via-red-400 to-orange-500'
                            : currentTopic.metadata?.priority_tier?.toUpperCase() === 'MEDIUM'
                                ? 'from-amber-400 via-yellow-400 to-orange-400'
                                : 'from-teal-400 via-emerald-400 to-cyan-400'
                    }`} />

                    {/* Ambient glow */}
                    <div className="absolute -top-20 -right-20 w-60 h-60 bg-teal-500/[0.03] rounded-full blur-3xl pointer-events-none" />

                    <div className="relative z-10">
                        <span className="text-[10px] font-extrabold tracking-[0.2em] text-teal-400/70 uppercase block mb-2">
                            Topic {String(activeTopicIndex + 1).padStart(2, '0')} of {topics.length}
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight leading-tight mb-5">
                            <FormatText>{currentTopic.topic_name}</FormatText>
                        </h2>
                        <div className="flex flex-wrap gap-2">
                            {currentTopic.metadata?.priority_tier && (
                                <PriorityChip tier={currentTopic.metadata.priority_tier} />
                            )}
                            {currentTopic.metadata?.pyq_frequency && (
                                <StatChip label="PYQs" value={currentTopic.metadata.pyq_frequency} />
                            )}
                            {currentTopic.metadata?.weightage_pattern && (
                                <StatChip label="Pattern" value={currentTopic.metadata.weightage_pattern} />
                            )}
                        </div>
                    </div>
                </div>

                {/* ─── Dual Understanding Cards ─── */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                    {/* Plain English */}
                    {currentTopic.simplified_core?.plain_english_explanation && (
                        <GlowCard className="p-6">
                            <div className="flex items-start gap-3 mb-3">
                                <span className="text-xl mt-0.5">💡</span>
                                <div>
                                    <h5 className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-amber-400/80">
                                        Simplified Understanding
                                    </h5>
                                    <p className="text-[10px] text-stone-600 mt-0.5">In plain, everyday language</p>
                                </div>
                            </div>
                            <div className="pl-9 text-[13.5px] text-stone-300">
                                <BulletListText text={currentTopic.simplified_core.plain_english_explanation} bulletColor="amber" />
                            </div>
                        </GlowCard>
                    )}

                    {/* Textbook Anchor */}
                    {currentTopic.simplified_core?.textbook_anchor && (
                        <GlowCard className="p-6">
                            <div className="flex items-start gap-3 mb-3">
                                <span className="text-xl mt-0.5">📖</span>
                                <div>
                                    <h5 className="text-[10px] font-extrabold uppercase tracking-[0.15em] text-emerald-400/80">
                                        NCERT Textbook Anchor
                                    </h5>
                                    <p className="text-[10px] text-stone-600 mt-0.5">Exact standard definition</p>
                                </div>
                            </div>
                            <div className="pl-9 border-l-2 border-emerald-500/20 ml-4 text-[13px] italic text-stone-200/90 font-serif">
                                <BulletListText text={currentTopic.simplified_core.textbook_anchor} bulletColor="emerald" />
                            </div>
                        </GlowCard>
                    )}
                </div>

                {/* ─── Board Scoring Notes ─── */}
                {currentTopic.board_scoring_notes && currentTopic.board_scoring_notes.length > 0 && (
                    <div>
                        <SectionLabel icon="🎯">Board Scoring Key Points</SectionLabel>
                        <div className="space-y-3">
                            {currentTopic.board_scoring_notes.map((note, idx) => (
                                <div key={idx} className="flex gap-3.5 items-start p-4 bg-[#111114] border border-white/[0.04] rounded-2xl hover:border-teal-500/15 transition-all duration-300 group">
                                    <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-teal-500/10 text-teal-400 text-[10px] font-black shrink-0 mt-0.5 group-hover:bg-teal-500/20 transition-colors">
                                        {idx + 1}
                                    </span>
                                    <div className="flex-1 text-[13px] text-stone-300">
                                        <BulletListText text={note} bulletColor="teal" className="space-y-1.5" />
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* ─── Exceptions Decoded Focus Slider ─── */}
                {currentTopic.exceptions_decoded && currentTopic.exceptions_decoded.length > 0 && (
                    <div className="space-y-4">
                        <SectionLabel icon="🧩">Exceptions Decoded (Focus Mode)</SectionLabel>
                        <ExceptionFocusSlider
                            exceptions={currentTopic.exceptions_decoded.map((exc, idx) => ({
                                ...exc,
                                topic_name: currentTopic.topic_name,
                                exception_id: exc.exception_id || `EXC-${activeTopicIndex + 1}.${idx + 1}`
                            }))}
                            title={`${currentTopic.topic_name} — Anomalies`}
                        />
                    </div>
                )}

                {/* ─── High-Yield Q&A Cards ─── */}
                {currentTopic.high_yield_reasoning_cards && currentTopic.high_yield_reasoning_cards.length > 0 && (
                    <div>
                        <SectionLabel icon="🏆">High-Yield Reasoning Cards</SectionLabel>
                        <div className="space-y-4">
                            {currentTopic.high_yield_reasoning_cards.map((card, idx) => {
                                const cardKey = `topic-${activeTopicIndex}-qa-${idx}`;
                                const isRevealed = revealedAnswers[cardKey];
                                return (
                                    <div key={idx} className="bg-[#111114] border border-white/[0.04] rounded-2xl overflow-hidden">
                                        {/* Question */}
                                        <div className="p-5">
                                            <div className="flex items-start gap-3">
                                                <span className="flex items-center justify-center w-7 h-7 rounded-lg bg-violet-500/10 text-violet-400 text-xs font-black shrink-0">
                                                    Q{idx + 1}
                                                </span>
                                                <p className="text-[13.5px] font-semibold text-white/90 leading-relaxed">
                                                    <FormatText>{card.question}</FormatText>
                                                </p>
                                            </div>
                                        </div>

                                        {/* Reveal Button */}
                                        <button
                                            onClick={() => toggleAnswer(cardKey)}
                                            className="w-full px-5 py-3 border-t border-white/[0.04] flex items-center justify-center gap-2 text-[11px] font-bold uppercase tracking-[0.15em] transition-all duration-300 hover:bg-white/[0.02]"
                                        >
                                            <span className={`transition-colors ${isRevealed ? 'text-teal-400' : 'text-stone-500'}`}>
                                                {isRevealed ? '▲ Hide Model Answer' : '▼ Reveal Perfect Answer Script'}
                                            </span>
                                        </button>

                                        {/* Answer */}
                                        <AnimatePresence initial={false}>
                                            {isRevealed && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
                                                    className="overflow-hidden"
                                                >
                                                    <div className="px-5 pb-5 pt-1">
                                                        <div className="p-4 bg-teal-500/[0.02] border-l-3 border-teal-500/30 rounded-r-xl">
                                                            <span className="text-[8px] font-black uppercase tracking-[0.2em] text-teal-400/60 block mb-2">
                                                                Model Response — Full Credit
                                                            </span>
                                                            <div className="text-[13px] text-stone-300">
                                                                <BulletListText text={card.perfect_answer_script} bulletColor="teal" />
                                                            </div>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}

                {/* ─── Visual Chemistry Strip ─── */}
                {currentTopic.flowchart_and_visual_nodes && (
                    <div>
                        <SectionLabel icon="🔬">Visual Chemistry</SectionLabel>
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                            {/* Chemical Equations */}
                            {currentTopic.flowchart_and_visual_nodes.chemical_equations?.length > 0 && (
                                <GlowCard className="p-5 lg:col-span-3">
                                    <h5 className="text-[9px] font-bold uppercase tracking-[0.15em] text-stone-500 mb-4">Chemical Equations</h5>
                                    <div className="space-y-3">
                                        {currentTopic.flowchart_and_visual_nodes.chemical_equations.map((eq, idx) => (
                                            <div key={idx} className="p-3 bg-black/20 border border-white/[0.03] rounded-xl overflow-x-auto">
                                                <div className="flex justify-center items-center min-w-0 text-sm">
                                                    <SafeBlockMath math={normalizeLatex(eq)} />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </GlowCard>
                            )}

                            {/* Color & State Milestones */}
                            {currentTopic.flowchart_and_visual_nodes.color_and_state_milestones && (
                                <GlowCard className="p-5">
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className="text-base">🎨</span>
                                        <h5 className="text-[9px] font-bold uppercase tracking-[0.15em] text-stone-500">Color & State</h5>
                                    </div>
                                    <div className="text-[12.5px] text-stone-300">
                                        <BulletListText text={currentTopic.flowchart_and_visual_nodes.color_and_state_milestones} bulletColor="purple" />
                                    </div>
                                </GlowCard>
                            )}

                            {/* Structural Geometry */}
                            {currentTopic.flowchart_and_visual_nodes.structural_geometry && (
                                <GlowCard className="p-5 lg:col-span-2">
                                    <div className="flex items-center gap-2 mb-3">
                                        <span className="text-base">🔷</span>
                                        <h5 className="text-[9px] font-bold uppercase tracking-[0.15em] text-stone-500">Structural Geometry</h5>
                                    </div>
                                    <div className="text-[12.5px] text-stone-300">
                                        <BulletListText text={currentTopic.flowchart_and_visual_nodes.structural_geometry} bulletColor="sky" />
                                    </div>
                                </GlowCard>
                            )}
                        </div>
                    </div>
                )}
            </motion.div>
        </AnimatePresence>
    );

    // ── Render Exceptions View ─────────────────────────────
    const renderExceptionsView = () => (
        <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="space-y-6"
        >
            <div className="p-7 bg-gradient-to-br from-[#111116] via-[#0d0d10] to-[#09090c] border border-white/[0.06] rounded-3xl relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-[3px] bg-gradient-to-r from-amber-500 via-yellow-400 to-teal-400" />
                <h2 className="text-2xl font-extrabold text-white tracking-tight mb-1 flex items-center gap-2.5">
                    <span>🧩 Exception Decoder Deck</span>
                </h2>
                <p className="text-[12.5px] text-stone-400">
                    Master every chemical anomaly and rule break — focus on one exception card at a time with interactive slider controls.
                </p>
            </div>

            <ExceptionFocusSlider
                exceptions={allExceptions}
                title="Chapter Exception Deck"
            />
        </motion.div>
    );

    // ── Render Graphs View ─────────────────────────────────
    const [activeGraphIndex, setActiveGraphIndex] = useState(0);

    const renderGraphsView = () => {
        if (graphs.length === 0) return null;
        const activeGraph = graphs[activeGraphIndex] || graphs[0];

        // Theme the SVG for dark mode
        const themeSvg = (svgStr) => {
            if (!svgStr) return '';
            return svgStr
                .replace(/fill='#F8FAFC'/g, "fill='#0d0d0f'")
                .replace(/fill='#0F172A'/g, "fill='#e7e5e4'")
                .replace(/fill='#1E293B'/g, "fill='#a8a29e'")
                .replace(/stroke='#1E293B'/g, "stroke='#57534e'")
                .replace(/stroke='#E2E8F0'/g, "stroke='#292524'")
                .replace(/fill=' #F8FAFC'/g, "fill='#0d0d0f'");
        };

        return (
            <motion.div
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35 }}
                className="space-y-5"
            >
                {/* Graph Navigation */}
                <div className="flex gap-3 overflow-x-auto py-2 scrollbar-none custom-scrollbar">
                    {graphs.map((graph, idx) => (
                        <button
                            key={graph.graph_id}
                            onClick={() => setActiveGraphIndex(idx)}
                            className={`px-4 py-3 rounded-xl border shrink-0 text-left transition-all duration-300 flex flex-col gap-1 min-w-[170px] ${
                                activeGraphIndex === idx
                                    ? 'bg-teal-950/25 text-white border-teal-500/40 shadow-[0_0_15px_rgba(20,184,166,0.12)]'
                                    : 'bg-[#111114] text-stone-400 border-white/[0.04] hover:border-white/[0.1] hover:text-stone-200'
                            }`}
                        >
                            <span className="text-[9px] font-mono font-bold tracking-wider opacity-60">{graph.graph_id}</span>
                            <span className="text-xs font-extrabold truncate w-full">{graph.graph_name}</span>
                        </button>
                    ))}
                </div>

                {/* Active Graph Display */}
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeGraphIndex}
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -8 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-5"
                    >
                        {/* Title */}
                        <div className="p-6 bg-gradient-to-br from-[#111116] to-[#0d0d10] border border-white/[0.05] rounded-3xl">
                            <span className="text-[10px] font-bold tracking-[0.15em] text-teal-400/70 uppercase block mb-1">{activeGraph.graph_id}</span>
                            <h2 className="text-lg font-extrabold text-white tracking-tight">{activeGraph.graph_name}</h2>
                            {activeGraph.metadata && (
                                <div className="flex flex-wrap gap-2 mt-3">
                                    <PriorityChip tier={activeGraph.metadata.priority_tier} />
                                    {activeGraph.metadata.pyq_frequency && (
                                        <StatChip label="PYQs" value={activeGraph.metadata.pyq_frequency} />
                                    )}
                                    {activeGraph.metadata.max_mark_yield && (
                                        <StatChip label="Yield" value={activeGraph.metadata.max_mark_yield} />
                                    )}
                                </div>
                            )}
                        </div>

                        {/* SVG Canvas */}
                        {activeGraph.svg_rendering_block && (
                            <div className="bg-[#0c0c0e] border border-white/[0.04] rounded-2xl p-6 overflow-hidden">
                                <div className="flex items-center gap-2 mb-4">
                                    <span className="w-1.5 h-1.5 rounded-full bg-teal-500 animate-pulse" />
                                    <span className="text-[10px] font-bold tracking-widest text-stone-600 uppercase">Graph Canvas</span>
                                </div>
                                <div
                                    className="w-full max-w-2xl mx-auto [&>svg]:w-full [&>svg]:h-auto [&>svg]:max-h-[400px] [&_text:not([fill])]:fill-stone-300 [&_text]:stroke-none"
                                    dangerouslySetInnerHTML={{ __html: themeSvg(activeGraph.svg_rendering_block) }}
                                />
                            </div>
                        )}

                        {/* Knowledge Grid */}
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                            {/* Concept */}
                            {activeGraph.core_concept_mapping && (
                                <GlowCard className="p-5 space-y-3">
                                    <h5 className="text-[9px] font-bold uppercase tracking-[0.15em] text-teal-400/70">Governing Principle</h5>
                                    <div className="text-[12.5px] text-white/80 font-semibold">
                                        <BulletListText text={activeGraph.core_concept_mapping.governing_principle} bulletColor="teal" />
                                    </div>
                                    {activeGraph.core_concept_mapping.molecular_interpretation && (
                                        <>
                                            <AccentDivider />
                                            <div>
                                                <h6 className="text-[8px] font-bold uppercase tracking-[0.12em] text-stone-500 mb-1.5">Molecular Interpretation</h6>
                                                <div className="text-[11.5px] text-stone-400">
                                                    <BulletListText text={activeGraph.core_concept_mapping.molecular_interpretation} bulletColor="teal" />
                                                </div>
                                            </div>
                                        </>
                                    )}
                                </GlowCard>
                            )}

                            {/* Axes & Math */}
                            {activeGraph.cartesian_mechanics && (
                                <GlowCard className="p-5 space-y-3">
                                    <h5 className="text-[9px] font-bold uppercase tracking-[0.15em] text-teal-400/70">Axes & Boundaries</h5>
                                    <div className="space-y-2">
                                        <div className="p-2.5 bg-white/[0.02] border border-white/[0.03] rounded-lg">
                                            <span className="text-[8px] text-stone-500 font-bold uppercase tracking-wider block mb-0.5">X-Axis</span>
                                            <p className="text-[11px] text-stone-300"><FormatText>{activeGraph.cartesian_mechanics.x_axis_parameter}</FormatText></p>
                                        </div>
                                        <div className="p-2.5 bg-white/[0.02] border border-white/[0.03] rounded-lg">
                                            <span className="text-[8px] text-stone-500 font-bold uppercase tracking-wider block mb-0.5">Y-Axis</span>
                                            <p className="text-[11px] text-stone-300"><FormatText>{activeGraph.cartesian_mechanics.y_axis_parameter}</FormatText></p>
                                        </div>
                                    </div>
                                    {activeGraph.cartesian_mechanics.boundary_conditions && (
                                        <div className="p-2.5 bg-white/[0.02] border border-white/[0.03] rounded-lg">
                                            <span className="text-[8px] text-stone-500 font-bold uppercase tracking-wider block mb-0.5">Boundary Conditions</span>
                                            <div className="text-[11px] text-stone-400 leading-relaxed">
                                                <BulletListText text={activeGraph.cartesian_mechanics.boundary_conditions} bulletColor="stone" />
                                            </div>
                                        </div>
                                    )}
                                </GlowCard>
                            )}

                            {/* Peaks & Troughs */}
                            {activeGraph.mathematical_and_electronic_anatomy && (
                                <GlowCard className="p-5 space-y-3 lg:col-span-2">
                                    <h5 className="text-[9px] font-bold uppercase tracking-[0.15em] text-teal-400/70">Critical Landmarks</h5>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                        {activeGraph.mathematical_and_electronic_anatomy.governing_factors && (
                                            <div className="p-3 bg-white/[0.02] border border-white/[0.03] rounded-xl">
                                                <span className="text-[8px] text-stone-500 font-bold uppercase tracking-wider block mb-1">Governing Factors</span>
                                                <div className="text-[11px] text-stone-300 leading-relaxed">
                                                    <BulletListText text={activeGraph.mathematical_and_electronic_anatomy.governing_factors} bulletColor="stone" />
                                                </div>
                                            </div>
                                        )}
                                        {activeGraph.mathematical_and_electronic_anatomy.peak_identities && (
                                            <div className="p-3 bg-rose-500/[0.02] border border-rose-500/10 rounded-xl">
                                                <span className="text-[8px] text-rose-400/70 font-bold uppercase tracking-wider block mb-1">📈 Peak Identities</span>
                                                <div className="text-[11px] text-stone-300 leading-relaxed">
                                                    <BulletListText text={activeGraph.mathematical_and_electronic_anatomy.peak_identities} bulletColor="rose" />
                                                </div>
                                            </div>
                                        )}
                                        {activeGraph.mathematical_and_electronic_anatomy.trough_identities && (
                                            <div className="p-3 bg-blue-500/[0.02] border border-blue-500/10 rounded-xl">
                                                <span className="text-[8px] text-blue-400/70 font-bold uppercase tracking-wider block mb-1">📉 Trough Identities</span>
                                                <div className="text-[11px] text-stone-300 leading-relaxed">
                                                    <BulletListText text={activeGraph.mathematical_and_electronic_anatomy.trough_identities} bulletColor="blue" />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </GlowCard>
                            )}

                            {/* Examiner Tricks */}
                            {activeGraph.examiner_tricks_and_traps && (
                                <GlowCard className="p-5 space-y-3 lg:col-span-2">
                                    <h5 className="text-[9px] font-bold uppercase tracking-[0.15em] text-amber-400/70">⚠️ Examiner Tricks & Traps</h5>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        {activeGraph.examiner_tricks_and_traps.trend_break_targeting && (
                                            <div className="p-3 bg-amber-500/[0.02] border border-amber-500/10 rounded-xl">
                                                <span className="text-[8px] text-amber-400/60 font-bold uppercase tracking-wider block mb-1">Trend Break Targeting</span>
                                                <div className="text-[11px] text-stone-300 leading-relaxed">
                                                    <BulletListText text={activeGraph.examiner_tricks_and_traps.trend_break_targeting} bulletColor="amber" />
                                                </div>
                                            </div>
                                        )}
                                        {activeGraph.examiner_tricks_and_traps.period_vs_group_confusion && (
                                            <div className="p-3 bg-rose-500/[0.02] border border-rose-500/10 rounded-xl">
                                                <span className="text-[8px] text-rose-400/60 font-bold uppercase tracking-wider block mb-1">Common Confusion</span>
                                                <div className="text-[11px] text-stone-300 leading-relaxed">
                                                    <BulletListText text={activeGraph.examiner_tricks_and_traps.period_vs_group_confusion} bulletColor="rose" />
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </GlowCard>
                            )}
                        </div>

                        {/* Question Bank */}
                        {activeGraph.exhaustive_question_bank?.length > 0 && (
                            <div className="space-y-3">
                                <SectionLabel icon="📋">Question Bank</SectionLabel>
                                {activeGraph.exhaustive_question_bank.map((q, qIdx) => {
                                    const qaKey = `graph-${activeGraphIndex}-q-${qIdx}`;
                                    const isQARevealed = revealedAnswers[qaKey];
                                    return (
                                        <div key={qIdx} className="bg-[#111114] border border-white/[0.04] rounded-2xl overflow-hidden">
                                            <div className="p-5">
                                                <ChemistryBadge variant="primary" className="mb-2">{q.question_type}</ChemistryBadge>
                                                <p className="text-[13px] font-semibold text-white/85 leading-snug">
                                                    <FormatText>{q.question_text}</FormatText>
                                                </p>
                                            </div>
                                            <button
                                                onClick={() => toggleAnswer(qaKey)}
                                                className="w-full px-5 py-2.5 border-t border-white/[0.03] text-[10px] font-bold uppercase tracking-[0.12em] text-stone-500 hover:text-teal-400 transition-colors"
                                            >
                                                {isQARevealed ? '▲ Hide' : '▼ Show Perfect Response'}
                                            </button>
                                            <AnimatePresence initial={false}>
                                                {isQARevealed && (
                                                    <motion.div
                                                        initial={{ height: 0, opacity: 0 }}
                                                        animate={{ height: 'auto', opacity: 1 }}
                                                        exit={{ height: 0, opacity: 0 }}
                                                        transition={{ duration: 0.25 }}
                                                        className="overflow-hidden"
                                                    >
                                                        <div className="px-5 pb-5">
                                                            <div className="p-3 bg-teal-500/[0.02] border-l-2 border-teal-500/20 rounded-r-lg">
                                                                <div className="text-[12px] text-stone-300">
                                                                    <BulletListText text={q.perfect_response_script} bulletColor="teal" />
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </motion.div>
                </AnimatePresence>
            </motion.div>
        );
    };

    // ── Main Render ────────────────────────────────────────
    return (
        <div className="w-full flex flex-col items-center select-none relative">
            
            {/* Top Navigation Island */}
            <div className="sticky top-20 z-40 w-full flex flex-col items-center gap-3 mb-6 md:mb-10 pointer-events-none px-2">
                <div className="pointer-events-auto flex items-center gap-1 p-1 md:p-1.5 bg-[#09090b]/90 backdrop-blur-2xl border border-white/10 rounded-full shadow-[0_10px_40px_rgba(0,0,0,0.5)] max-w-full">
                    <button 
                        onClick={() => setActiveTopicIndex(Math.max(0, activeTopicIndex - 1))}
                        disabled={activeTopicIndex === 0 || filteredTopics.length === 0}
                        className="w-8 h-8 md:w-10 md:h-10 shrink-0 flex items-center justify-center rounded-full text-stone-400 hover:text-white hover:bg-white/10 transition-all disabled:opacity-30 disabled:hover:bg-transparent"
                    >
                        <ChevronLeft size={20} className="w-4 h-4 md:w-5 md:h-5" />
                    </button>
                    
                    <button 
                        onClick={() => setIsIndexOpen(true)}
                        className="flex items-center justify-center gap-2 sm:gap-4 px-3 sm:px-6 py-2 rounded-full hover:bg-white/5 transition-all group min-w-0"
                    >
                        <span className="hidden sm:inline text-[10px] font-mono text-teal-500 font-bold tracking-widest uppercase shrink-0">
                            {filteredTopics.length > 0 ? `${String(activeTopicIndex + 1).padStart(2, '0')} / ${String(filteredTopics.length).padStart(2, '0')}` : '00 / 00'}
                        </span>
                        <span className="text-xs md:text-sm font-bold text-white group-hover:text-teal-300 transition-colors truncate max-w-[160px] sm:max-w-xs md:max-w-md text-center">
                            {currentTopic ? currentTopic.topic_name : 'No Topics Found'}
                        </span>
                        <ChevronDown size={14} className="text-stone-500 group-hover:text-teal-400 transition-colors shrink-0" />
                    </button>
                    
                    <button 
                        onClick={() => setActiveTopicIndex(Math.min(filteredTopics.length - 1, activeTopicIndex + 1))}
                        disabled={activeTopicIndex === filteredTopics.length - 1 || filteredTopics.length === 0}
                        className="w-8 h-8 md:w-10 md:h-10 shrink-0 flex items-center justify-center rounded-full text-stone-400 hover:text-white hover:bg-white/10 transition-all disabled:opacity-30 disabled:hover:bg-transparent"
                    >
                        <ChevronRight size={20} className="w-4 h-4 md:w-5 md:h-5" />
                    </button>
                </div>

                {/* Segmented View Switcher (Floating under the Island) */}
                {viewTabs.length > 1 && (
                    <div className="pointer-events-auto flex items-center gap-1 p-1 bg-[#09090b]/80 backdrop-blur-xl border border-white/[0.08] rounded-full shadow-lg">
                        {viewTabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveView(tab.id)}
                                className={`relative flex items-center gap-1.5 px-4 py-1.5 rounded-full text-[11px] font-bold transition-all duration-300 ${
                                    activeView === tab.id
                                        ? 'bg-white/[0.1] text-white shadow-sm'
                                        : 'text-stone-500 hover:text-stone-300 hover:bg-white/[0.03]'
                                }`}
                            >
                                <span className="text-xs">{tab.icon}</span>
                                <span>{tab.label}</span>
                                <span className="text-[9px] font-mono opacity-50 ml-0.5">{tab.count}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Master Index Overlay */}
            <AnimatePresence>
                {isIndexOpen && (
                    <motion.div 
                        initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
                        animate={{ opacity: 1, backdropFilter: 'blur(12px)' }}
                        exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60"
                        onClick={() => setIsIndexOpen(false)}
                    >
                        <motion.div 
                            initial={{ scale: 0.95, y: 20, opacity: 0 }}
                            animate={{ scale: 1, y: 0, opacity: 1 }}
                            exit={{ scale: 0.95, y: 20, opacity: 0 }}
                            transition={{ type: "spring", damping: 30, stiffness: 400 }}
                            className="w-full max-w-2xl max-h-[85vh] bg-[#09090b] border border-white/10 rounded-[2rem] shadow-2xl flex flex-col overflow-hidden"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="flex flex-col gap-4 p-6 sm:p-8 border-b border-white/5 bg-white/[0.02]">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <h3 className="text-xl font-black text-white">Topic Master Index</h3>
                                        <p className="text-sm text-stone-400 mt-1">Search and jump to any topic.</p>
                                    </div>
                                    <button onClick={() => setIsIndexOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white transition-all">
                                        <X size={20} />
                                    </button>
                                </div>
                                <div className="relative w-full">
                                    <input
                                        type="text"
                                        placeholder="Search topics, anomalies, graphs..."
                                        value={searchQuery}
                                        onChange={(e) => {
                                            setSearchQuery(e.target.value);
                                            setActiveTopicIndex(0);
                                        }}
                                        className="w-full bg-[#1e1e1e] border border-white/5 hover:border-white/10 focus:border-teal-500/40 rounded-xl px-4 py-3 pl-10 text-sm text-white placeholder-stone-500 focus:outline-none transition-all duration-300"
                                    />
                                    <Search size={16} className="absolute left-3.5 top-3.5 text-stone-500" />
                                </div>
                                
                                {/* Priority Selection Bar */}
                                <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                                    <span className="text-[10px] text-stone-500 font-bold uppercase tracking-wider mr-1 shrink-0">Priority:</span>
                                    {['ALL', 'HIGH', 'MEDIUM'].map((prio) => (
                                        <button
                                            key={prio}
                                            onClick={() => {
                                                setSelectedPriority(prio);
                                                setActiveTopicIndex(0);
                                            }}
                                            className={`px-3 py-1.5 rounded-lg text-[10px] font-bold tracking-wider transition-all duration-300 uppercase shrink-0 ${
                                                selectedPriority === prio
                                                    ? 'bg-teal-500/20 text-teal-300 border border-teal-500/30'
                                                    : 'bg-white/5 text-stone-400 border border-white/5 hover:text-stone-200'
                                            }`}
                                        >
                                            {prio}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            
                            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-2 custom-scrollbar">
                                {filteredTopics.length > 0 ? (
                                    filteredTopics.map((topic, idx) => {
                                        const isActive = idx === activeTopicIndex;
                                        const priority = topic.metadata?.priority_tier || 'LOW';
                                        return (
                                            <button
                                                key={idx}
                                                onClick={() => {
                                                    setActiveTopicIndex(idx);
                                                    setIsIndexOpen(false);
                                                    setExpandedExceptions({});
                                                    setRevealedAnswers({});
                                                    setActiveView('topics');
                                                }}
                                                className={`w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 p-4 rounded-2xl border transition-all duration-300 text-left ${isActive ? 'bg-teal-500/10 border-teal-500/30' : 'bg-[#121214] border-white/5 hover:border-white/10 hover:bg-white/[0.04]'}`}
                                            >
                                                <div className="flex items-center gap-4">
                                                    <span className={`text-xs font-mono font-bold ${isActive ? 'text-teal-400' : 'text-stone-600'}`}>
                                                        {String(idx + 1).padStart(2, '0')}
                                                    </span>
                                                    <div className="flex flex-col">
                                                        <span className={`text-sm sm:text-base font-medium ${isActive ? 'text-white' : 'text-stone-300'}`}>
                                                            {topic.topic_name}
                                                        </span>
                                                        <span className="text-[10px] text-stone-500 font-mono tracking-wider opacity-60">
                                                            PYQ Freq: {topic.metadata?.pyq_frequency?.split(' ')[0] || '?'}/10
                                                        </span>
                                                    </div>
                                                </div>
                                                <PriorityChip tier={priority} />
                                            </button>
                                        );
                                    })
                                ) : (
                                    <div className="text-center py-10 text-stone-500 text-sm">
                                        No topics match your search.
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Content Area */}
            <div className="w-full max-w-[1200px] flex flex-col relative px-2 md:px-0">
                {/* ─── Topics View ─── */}
                {activeView === 'topics' && (
                    <main ref={mainRef} className="flex-1 min-w-0 w-full animate-fade-in">
                        {renderTopicContent()}
                    </main>
                )}

                {/* ─── Exceptions View ─── */}
                {activeView === 'exceptions' && (
                    <div className="animate-fade-in w-full">
                        {renderExceptionsView()}
                    </div>
                )}

                {/* ─── Graphs View ─── */}
                {activeView === 'graphs' && (
                    <div className="animate-fade-in w-full">
                        {renderGraphsView()}
                    </div>
                )}
            </div>
        </div>
    );
};

export default InorganicTopicExplorer;
