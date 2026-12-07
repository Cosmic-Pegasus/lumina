import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    ChevronLeft,
    ChevronRight,
    BookOpen,
    Sparkles,
    Award,
    Flame,
    Bookmark,
    Filter,
    Check,
    X,
    LayoutGrid,
    CheckCircle2
} from 'lucide-react';
import QuestionCard from './QuestionCard';

const MathQuestionBank = ({ cards = [] }) => {
    // State
    const [activeSection, setActiveSection] = useState('ALL'); // 'ALL' | 'A' | 'B' | 'C'
    const [activePriority, setActivePriority] = useState('ALL'); // 'ALL' | 'must-do' | 'should-do' | 'stretch'
    const [activeFormat, setActiveFormat] = useState('ALL'); // 'ALL' | 'MCQ' | 'short' | 'long' | 'assertion-reason'
    const [currentIndex, setCurrentIndex] = useState(0);
    const [isDrawerOpen, setIsDrawerOpen] = useState(false);
    const [bookmarkedIds, setBookmarkedIds] = useState(() => {
        try {
            const saved = localStorage.getItem('math_bookmarked_cards');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });
    const [masteredIds, setMasteredIds] = useState(() => {
        try {
            const saved = localStorage.getItem('math_mastered_cards');
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });
    const [showOnlyBookmarked, setShowOnlyBookmarked] = useState(false);

    // Save bookmarks & mastered to localStorage
    useEffect(() => {
        try {
            localStorage.setItem('math_bookmarked_cards', JSON.stringify(bookmarkedIds));
        } catch {}
    }, [bookmarkedIds]);

    useEffect(() => {
        try {
            localStorage.setItem('math_mastered_cards', JSON.stringify(masteredIds));
        } catch {}
    }, [masteredIds]);

    // Lock body scroll when question directory drawer is open
    useEffect(() => {
        if (isDrawerOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => {
            document.body.style.overflow = '';
        };
    }, [isDrawerOpen]);

    const toggleBookmark = (id) => {
        setBookmarkedIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    };

    const toggleMastered = (id) => {
        setMasteredIds(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
    };

    // Filter cards based on section, priority, format, and bookmarks
    const filteredCards = useMemo(() => {
        return cards.filter(card => {
            // Section filter
            if (activeSection !== 'ALL' && card.section !== activeSection) return false;

            // Priority filter
            if (activePriority !== 'ALL' && card.priority?.toLowerCase() !== activePriority) return false;

            // Format filter
            if (activeFormat !== 'ALL') {
                const fmt = card.format_and_marks?.toLowerCase() || '';
                if (activeFormat === 'MCQ' && !fmt.includes('mcq')) return false;
                if (activeFormat === 'short' && !fmt.includes('short')) return false;
                if (activeFormat === 'long' && !fmt.includes('long')) return false;
                if (activeFormat === 'assertion-reason' && !fmt.includes('assertion')) return false;
            }

            // Bookmark filter
            if (showOnlyBookmarked && !bookmarkedIds.includes(card.card_id)) return false;

            return true;
        });
    }, [cards, activeSection, activePriority, activeFormat, showOnlyBookmarked, bookmarkedIds]);

    // Ensure valid currentIndex when filteredCards change
    useEffect(() => {
        if (currentIndex >= filteredCards.length) {
            setCurrentIndex(Math.max(0, filteredCards.length - 1));
        }
    }, [filteredCards.length, currentIndex]);

    const goToQuestion = (index) => {
        setCurrentIndex(index);
        window.scrollTo({ top: 120, behavior: 'smooth' });
    };

    const handlePrev = () => {
        if (currentIndex > 0) {
            goToQuestion(currentIndex - 1);
        }
    };

    const handleNext = () => {
        if (currentIndex < filteredCards.length - 1) {
            goToQuestion(currentIndex + 1);
        }
    };

    // Keyboard navigation
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (['input', 'textarea'].includes(document.activeElement?.tagName?.toLowerCase())) return;

            if (e.key === 'Escape') {
                setIsDrawerOpen(false);
            } else if (e.key === 'ArrowRight') {
                if (currentIndex < filteredCards.length - 1) {
                    goToQuestion(currentIndex + 1);
                }
            } else if (e.key === 'ArrowLeft') {
                if (currentIndex > 0) {
                    goToQuestion(currentIndex - 1);
                }
            } else if (e.key.toLowerCase() === 'm' && filteredCards[currentIndex]) {
                toggleMastered(filteredCards[currentIndex].card_id);
            } else if (e.key.toLowerCase() === 'b' && filteredCards[currentIndex]) {
                toggleBookmark(filteredCards[currentIndex].card_id);
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [filteredCards, currentIndex]);

    const currentCard = filteredCards[currentIndex];

    // Summary counts
    const totalCount = cards.length;
    const ncertCount = cards.filter(c => c.section === 'A').length;
    const exemplarCount = cards.filter(c => c.section === 'B').length;
    const pyqCount = cards.filter(c => c.section === 'C').length;
    const mustDoCount = cards.filter(c => c.priority?.toLowerCase() === 'must-do').length;
    const masteredCount = cards.filter(c => masteredIds.includes(c.card_id)).length;
    const progressPercent = totalCount > 0 ? Math.round((masteredCount / totalCount) * 100) : 0;

    return (
        <div className="w-full flex flex-col items-center pb-24 md:pb-12">
            {/* ──────── PROGRESS & OVERVIEW STATS ──────── */}
            <div className="w-full max-w-4xl mx-auto mb-4 sm:mb-6 px-1">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 p-3.5 sm:p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
                    <div>
                        <div className="flex items-center gap-2">
                            <span className="text-white font-bold text-sm sm:text-base md:text-lg">Board Question Bank</span>
                            <span className="px-2 py-0.5 rounded-full bg-white/[0.06] text-white/60 text-[11px] sm:text-xs font-mono">
                                {totalCount} Cards
                            </span>
                        </div>
                        <p className="text-white/40 text-[11px] sm:text-xs mt-0.5">
                            NCERT Textbook · NCERT Exemplar · CBSE Board PYQs (2023–2025)
                        </p>
                    </div>

                    <div className="flex items-center gap-3 sm:gap-4 self-end sm:self-auto">
                        <div className="text-right">
                            <div className="text-xs font-semibold text-white/80">
                                {masteredCount} of {totalCount} Mastered
                            </div>
                            <div className="text-[10px] sm:text-[11px] text-emerald-400 font-mono">
                                {progressPercent}% Exam Ready
                            </div>
                        </div>
                        <div className="w-20 sm:w-28 h-2 rounded-full bg-white/[0.06] overflow-hidden">
                            <motion.div
                                className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-400 rounded-full"
                                initial={{ width: 0 }}
                                animate={{ width: `${progressPercent}%` }}
                                transition={{ duration: 0.5 }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* ──────── SECTION CATEGORY TABS (A, B, C, ALL) ──────── */}
            <div className="w-full max-w-4xl mx-auto mb-4 sm:mb-5 px-1">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {/* ALL */}
                    <button
                        onClick={() => { setActiveSection('ALL'); setCurrentIndex(0); }}
                        className={`p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border text-left transition-all ${
                            activeSection === 'ALL'
                                ? 'bg-white/10 border-white/20 text-white shadow-lg'
                                : 'bg-white/[0.02] border-white/[0.05] text-white/50 hover:bg-white/[0.04] hover:text-white/80'
                        }`}
                    >
                        <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-0.5 sm:mb-1">
                            <span>All Sets</span>
                            <span className="font-mono text-white/40">{totalCount}</span>
                        </div>
                        <div className="text-[11px] sm:text-xs text-white/60 truncate">Full Coverage</div>
                    </button>

                    {/* SECTION A: NCERT */}
                    <button
                        onClick={() => { setActiveSection('A'); setCurrentIndex(0); }}
                        className={`p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border text-left transition-all ${
                            activeSection === 'A'
                                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-200 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                                : 'bg-white/[0.02] border-white/[0.05] text-white/50 hover:bg-emerald-500/5 hover:text-emerald-300'
                        }`}
                    >
                        <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-0.5 sm:mb-1">
                            <span className="flex items-center gap-1.5 text-emerald-300">
                                <BookOpen className="w-3.5 h-3.5" />
                                <span>NCERT</span>
                            </span>
                            <span className="font-mono text-emerald-400/80">{ncertCount}</span>
                        </div>
                        <div className="text-[11px] sm:text-xs text-white/50 truncate">Core Exercises</div>
                    </button>

                    {/* SECTION B: EXEMPLAR */}
                    <button
                        onClick={() => { setActiveSection('B'); setCurrentIndex(0); }}
                        className={`p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border text-left transition-all ${
                            activeSection === 'B'
                                ? 'bg-cyan-500/15 border-cyan-500/40 text-cyan-200 shadow-[0_0_20px_rgba(6,182,212,0.2)]'
                                : 'bg-white/[0.02] border-white/[0.05] text-white/50 hover:bg-cyan-500/5 hover:text-cyan-300'
                        }`}
                    >
                        <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-0.5 sm:mb-1">
                            <span className="flex items-center gap-1.5 text-cyan-300">
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>Exemplar</span>
                            </span>
                            <span className="font-mono text-cyan-400/80">{exemplarCount}</span>
                        </div>
                        <div className="text-[11px] sm:text-xs text-white/50 truncate">Tricky Branches</div>
                    </button>

                    {/* SECTION C: BOARD PYQs */}
                    <button
                        onClick={() => { setActiveSection('C'); setCurrentIndex(0); }}
                        className={`p-2.5 sm:p-3 rounded-xl sm:rounded-2xl border text-left transition-all ${
                            activeSection === 'C'
                                ? 'bg-amber-500/15 border-amber-500/40 text-amber-200 shadow-[0_0_20px_rgba(245,158,11,0.2)]'
                                : 'bg-white/[0.02] border-white/[0.05] text-white/50 hover:bg-amber-500/5 hover:text-amber-300'
                        }`}
                    >
                        <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold uppercase tracking-wider mb-0.5 sm:mb-1">
                            <span className="flex items-center gap-1.5 text-amber-300">
                                <Award className="w-3.5 h-3.5" />
                                <span>Board PYQs</span>
                            </span>
                            <span className="font-mono text-amber-400/80">{pyqCount}</span>
                        </div>
                        <div className="text-[11px] sm:text-xs text-white/50 truncate">CBSE 2023–25</div>
                    </button>
                </div>
            </div>

            {/* ──────── FILTERS & QUESTION PICKER TOOLBAR ──────── */}
            <div className="w-full max-w-4xl mx-auto mb-4 sm:mb-5 px-1 flex flex-wrap items-center justify-between gap-2.5">
                {/* Left: Priority & Saved Filters */}
                <div className="flex items-center gap-1.5 sm:gap-2">
                    <div className="flex items-center gap-1 p-1 rounded-xl bg-white/[0.02] border border-white/[0.06]">
                        <button
                            onClick={() => { setActivePriority('ALL'); setCurrentIndex(0); }}
                            className={`px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                                activePriority === 'ALL' ? 'bg-white/10 text-white font-bold' : 'text-white/40 hover:text-white'
                            }`}
                        >
                            All
                        </button>
                        <button
                            onClick={() => { setActivePriority(activePriority === 'must-do' ? 'ALL' : 'must-do'); setCurrentIndex(0); }}
                            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition-all ${
                                activePriority === 'must-do'
                                    ? 'bg-rose-500/20 text-rose-300 font-bold border border-rose-500/30'
                                    : 'text-rose-400/60 hover:text-rose-300'
                            }`}
                            title="High Exam Frequency"
                        >
                            <Flame className="w-3 h-3" />
                            <span>Must-Do ({mustDoCount})</span>
                        </button>
                    </div>

                    {/* Bookmarked Only Toggle */}
                    <button
                        onClick={() => { setShowOnlyBookmarked(!showOnlyBookmarked); setCurrentIndex(0); }}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-medium transition-all ${
                            showOnlyBookmarked
                                ? 'bg-amber-500/15 border-amber-500/30 text-amber-300 font-semibold'
                                : 'bg-white/[0.02] border-white/[0.06] text-white/40 hover:text-white'
                        }`}
                    >
                        <Bookmark className={`w-3.5 h-3.5 ${showOnlyBookmarked ? 'fill-amber-400 text-amber-400' : ''}`} />
                        <span>Saved ({bookmarkedIds.length})</span>
                    </button>
                </div>

                {/* Right: Question Directory Button */}
                <button
                    onClick={() => setIsDrawerOpen(true)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.1] text-xs font-semibold text-white/90 transition-all hover:border-white/20 cursor-pointer shadow-sm"
                    title="Open Question Grid"
                >
                    <LayoutGrid className="w-3.5 h-3.5 text-indigo-400" />
                    <span>Question Directory</span>
                    <span className="px-1.5 py-0.5 rounded-md bg-white/[0.08] text-[10px] font-mono text-white/60">
                        {filteredCards.length}
                    </span>
                </button>
            </div>

            {/* ──────── DESKTOP & TABLET TOP NAVIGATOR BAR ──────── */}
            {filteredCards.length > 0 ? (
                <div className="w-full max-w-4xl mx-auto mb-4 sm:mb-6 px-1 flex items-center justify-between gap-2">
                    <button
                        onClick={handlePrev}
                        disabled={currentIndex === 0}
                        className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl border text-xs font-semibold transition-all ${
                            currentIndex === 0
                                ? 'bg-white/[0.01] border-white/[0.04] text-white/20 cursor-not-allowed'
                                : 'bg-white/[0.03] border-white/[0.08] text-white/70 hover:bg-white/[0.08] hover:text-white active:scale-95'
                        }`}
                    >
                        <ChevronLeft className="w-4 h-4" />
                        <span className="hidden xs:inline">Previous Question</span>
                        <span className="xs:hidden">Prev</span>
                    </button>

                    {/* Central Indicator & Quick Sheet Trigger */}
                    <button
                        onClick={() => setIsDrawerOpen(true)}
                        className="flex items-center gap-2 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.08] hover:border-white/20 text-xs font-mono transition-all text-white/70 hover:text-white cursor-pointer"
                        title="Click to jump to any question"
                    >
                        <LayoutGrid className="w-3.5 h-3.5 text-white/40" />
                        <span>
                            Question <span className="text-white font-bold">{currentIndex + 1}</span> of <span className="text-white font-bold">{filteredCards.length}</span>
                        </span>
                        <span className="text-[10px] text-white/40 border-l border-white/10 pl-1.5 hidden sm:inline">
                            Jump ▾
                        </span>
                    </button>

                    <button
                        onClick={handleNext}
                        disabled={currentIndex === filteredCards.length - 1}
                        className={`flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-xl border text-xs font-semibold transition-all ${
                            currentIndex === filteredCards.length - 1
                                ? 'bg-white/[0.01] border-white/[0.04] text-white/20 cursor-not-allowed'
                                : 'bg-white/[0.03] border-white/[0.08] text-white/70 hover:bg-white/[0.08] hover:text-white active:scale-95'
                        }`}
                    >
                        <span className="hidden xs:inline">Next Question</span>
                        <span className="xs:hidden">Next</span>
                        <ChevronRight className="w-4 h-4" />
                    </button>
                </div>
            ) : (
                <div className="w-full max-w-md mx-auto my-12 p-8 rounded-3xl bg-white/[0.02] border border-white/[0.06] text-center">
                    <Filter className="w-8 h-8 text-white/30 mx-auto mb-3" />
                    <h3 className="text-white font-bold text-base mb-1">No Questions Match Filter</h3>
                    <p className="text-white/40 text-xs mb-4">
                        Try resetting priority or bookmark filters to see more questions.
                    </p>
                    <button
                        onClick={() => {
                            setActiveSection('ALL');
                            setActivePriority('ALL');
                            setActiveFormat('ALL');
                            setShowOnlyBookmarked(false);
                        }}
                        className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors"
                    >
                        Reset All Filters
                    </button>
                </div>
            )}

            {/* ──────── CURRENT QUESTION CARD ──────── */}
            {currentCard && (
                <AnimatePresence mode="wait">
                    <motion.div
                        key={currentCard.card_id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        exit={{ opacity: 0, x: -20 }}
                        transition={{ duration: 0.2 }}
                        className="w-full"
                    >
                        <QuestionCard
                            card={currentCard}
                            isMastered={masteredIds.includes(currentCard.card_id)}
                            onToggleMastered={toggleMastered}
                            isBookmarked={bookmarkedIds.includes(currentCard.card_id)}
                            onToggleBookmarked={toggleBookmark}
                        />
                    </motion.div>
                </AnimatePresence>
            )}

            {/* ──────── MOBILE FIXED BOTTOM NAVIGATION BAR ──────── */}
            {filteredCards.length > 0 && (
                <div className="fixed bottom-0 left-0 right-0 z-40 md:hidden bg-[#070914]/95 backdrop-blur-2xl border-t border-white/10 px-3.5 pt-2 pb-[max(0.65rem,env(safe-area-inset-bottom))] shadow-[0_-8px_30px_rgba(0,0,0,0.7)]">
                    <div className="max-w-lg mx-auto flex items-center justify-between gap-2">
                        {/* Prev Question */}
                        <button
                            onClick={handlePrev}
                            disabled={currentIndex === 0}
                            className={`flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                                currentIndex === 0
                                    ? 'bg-white/[0.02] border-white/[0.04] text-white/20 cursor-not-allowed'
                                    : 'bg-white/[0.06] border-white/10 text-white/80 active:bg-white/[0.12] active:scale-95'
                            }`}
                            aria-label="Previous Question"
                        >
                            <ChevronLeft className="w-4 h-4" />
                            <span className="text-xs">Prev</span>
                        </button>

                        {/* Center Question Directory Trigger */}
                        <button
                            onClick={() => setIsDrawerOpen(true)}
                            className="flex-1 flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-white/[0.05] border border-white/10 text-xs font-mono text-white/90 active:bg-white/[0.1] active:scale-[0.98] transition-all"
                        >
                            <LayoutGrid className="w-3.5 h-3.5 text-indigo-400" />
                            <span>
                                Q <span className="font-bold text-white">{currentIndex + 1}</span> of <span className="text-white/60">{filteredCards.length}</span>
                            </span>
                        </button>

                        {/* Next Question */}
                        <button
                            onClick={handleNext}
                            disabled={currentIndex === filteredCards.length - 1}
                            className={`flex items-center justify-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold border transition-all ${
                                currentIndex === filteredCards.length - 1
                                    ? 'bg-white/[0.02] border-white/[0.04] text-white/20 cursor-not-allowed'
                                    : 'bg-gradient-to-r from-emerald-500/20 to-teal-500/20 border-emerald-500/40 text-emerald-300 active:scale-95 font-bold shadow-[0_0_12px_rgba(16,185,129,0.2)]'
                            }`}
                            aria-label="Next Question"
                        >
                            <span className="text-xs">Next</span>
                            <ChevronRight className="w-4 h-4" />
                        </button>

                        {/* Quick Bookmark Toggle */}
                        {currentCard && (
                            <button
                                onClick={() => toggleBookmark(currentCard.card_id)}
                                className={`p-2 rounded-xl border transition-all ${
                                    bookmarkedIds.includes(currentCard.card_id)
                                        ? 'bg-amber-500/20 border-amber-500/40 text-amber-300'
                                        : 'bg-white/[0.04] border-white/[0.08] text-white/40 active:bg-white/[0.1]'
                                }`}
                                title={bookmarkedIds.includes(currentCard.card_id) ? 'Remove Bookmark' : 'Bookmark'}
                                aria-label="Bookmark Question"
                            >
                                <Bookmark className={`w-4 h-4 ${bookmarkedIds.includes(currentCard.card_id) ? 'fill-amber-400 text-amber-400' : ''}`} />
                            </button>
                        )}
                    </div>
                </div>
            )}

            {/* ──────── QUESTION DIRECTORY MODAL / DRAWER ──────── */}
            <AnimatePresence>
                {isDrawerOpen && (
                    <div
                        className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end md:items-center justify-center p-0 md:p-4"
                        onClick={() => setIsDrawerOpen(false)}
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 40 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 40 }}
                            transition={{ duration: 0.25 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full md:max-w-2xl bg-[#090b18] border-t md:border border-white/15 rounded-t-3xl md:rounded-3xl p-4 sm:p-6 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden"
                        >
                            {/* Drag handle for mobile */}
                            <div className="w-12 h-1 rounded-full bg-white/20 mx-auto mb-3 md:hidden shrink-0" />

                            {/* Header */}
                            <div className="flex items-center justify-between pb-3 border-b border-white/10 shrink-0">
                                <div>
                                    <h3 className="text-white font-bold text-base sm:text-lg flex items-center gap-2">
                                        <LayoutGrid className="w-4 h-4 text-indigo-400" />
                                        <span>Question Directory</span>
                                    </h3>
                                    <p className="text-white/40 text-xs mt-0.5">
                                        Select any question to jump directly
                                    </p>
                                </div>
                                <button
                                    onClick={() => setIsDrawerOpen(false)}
                                    className="p-1.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] text-white/50 hover:text-white transition-colors"
                                    aria-label="Close Directory"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Quick Category filter inside Directory */}
                            <div className="flex items-center gap-1.5 overflow-x-auto py-3 scrollbar-none shrink-0">
                                <button
                                    onClick={() => { setActiveSection('ALL'); }}
                                    className={`px-3 py-1 rounded-lg text-xs font-semibold shrink-0 transition-all ${
                                        activeSection === 'ALL'
                                            ? 'bg-white text-stone-950 font-bold'
                                            : 'bg-white/[0.04] text-white/60 hover:text-white'
                                    }`}
                                >
                                    All ({totalCount})
                                </button>
                                <button
                                    onClick={() => { setActiveSection('A'); }}
                                    className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold shrink-0 transition-all ${
                                        activeSection === 'A'
                                            ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                                            : 'bg-white/[0.04] text-white/60 hover:text-emerald-300'
                                    }`}
                                >
                                    <BookOpen className="w-3 h-3 text-emerald-400" />
                                    <span>NCERT ({ncertCount})</span>
                                </button>
                                <button
                                    onClick={() => { setActiveSection('B'); }}
                                    className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold shrink-0 transition-all ${
                                        activeSection === 'B'
                                            ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40'
                                            : 'bg-white/[0.04] text-white/60 hover:text-cyan-300'
                                    }`}
                                >
                                    <Sparkles className="w-3 h-3 text-cyan-400" />
                                    <span>Exemplar ({exemplarCount})</span>
                                </button>
                                <button
                                    onClick={() => { setActiveSection('C'); }}
                                    className={`flex items-center gap-1 px-3 py-1 rounded-lg text-xs font-semibold shrink-0 transition-all ${
                                        activeSection === 'C'
                                            ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                                            : 'bg-white/[0.04] text-white/60 hover:text-amber-300'
                                    }`}
                                >
                                    <Award className="w-3 h-3 text-amber-400" />
                                    <span>PYQs ({pyqCount})</span>
                                </button>
                            </div>

                            {/* Questions Grid Matrix */}
                            <div className="grid grid-cols-3 xs:grid-cols-4 sm:grid-cols-5 md:grid-cols-6 gap-2 sm:gap-2.5 overflow-y-auto py-2 pr-1 max-h-[50vh] scrollbar-thin scrollbar-thumb-white/10">
                                {filteredCards.map((card, idx) => {
                                    const isCurrent = idx === currentIndex;
                                    const isMastered = masteredIds.includes(card.card_id);
                                    const isBookmarked = bookmarkedIds.includes(card.card_id);
                                    const isMustDo = card.priority?.toLowerCase() === 'must-do';

                                    let sectionColor = 'border-white/10 bg-white/[0.02] text-white/70 hover:bg-white/[0.06] hover:border-white/20';
                                    if (card.section === 'A') {
                                        sectionColor = 'border-emerald-500/20 bg-emerald-500/[0.04] text-emerald-200 hover:border-emerald-500/50 hover:bg-emerald-500/10';
                                    } else if (card.section === 'B') {
                                        sectionColor = 'border-cyan-500/20 bg-cyan-500/[0.04] text-cyan-200 hover:border-cyan-500/50 hover:bg-cyan-500/10';
                                    } else if (card.section === 'C') {
                                        sectionColor = 'border-amber-500/20 bg-amber-500/[0.04] text-amber-200 hover:border-amber-500/50 hover:bg-amber-500/10';
                                    }

                                    if (isCurrent) {
                                        sectionColor = 'ring-2 ring-white border-white bg-white/15 text-white font-bold shadow-[0_0_15px_rgba(255,255,255,0.25)]';
                                    }

                                    return (
                                        <button
                                            key={card.card_id}
                                            onClick={() => {
                                                goToQuestion(idx);
                                                setIsDrawerOpen(false);
                                            }}
                                            className={`relative p-2.5 rounded-xl border flex flex-col items-center justify-center text-center transition-all cursor-pointer ${sectionColor}`}
                                        >
                                            <div className="flex items-center gap-1 text-xs font-mono font-bold">
                                                <span>Q{idx + 1}</span>
                                                {isMustDo && <Flame className="w-3 h-3 text-rose-400 shrink-0" />}
                                            </div>

                                            <span className="text-[10px] text-white/40 font-mono mt-0.5 truncate max-w-[65px]">
                                                {card.card_id.replace('ITF-', '')}
                                            </span>

                                            {/* Status indicators */}
                                            <div className="flex items-center gap-1 mt-1">
                                                {isMastered && <Check className="w-3 h-3 text-emerald-400" />}
                                                {isBookmarked && <Bookmark className="w-2.5 h-2.5 fill-amber-400 text-amber-400" />}
                                            </div>
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Legend */}
                            <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] text-white/50 shrink-0">
                                <div className="flex items-center gap-3">
                                    <span className="flex items-center gap-1">
                                        <span className="w-2 h-2 rounded-full bg-emerald-400" /> NCERT
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <span className="w-2 h-2 rounded-full bg-cyan-400" /> Exemplar
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <span className="w-2 h-2 rounded-full bg-amber-400" /> PYQ
                                    </span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="flex items-center gap-1">
                                        <Flame className="w-3 h-3 text-rose-400" /> Must-Do
                                    </span>
                                    <span className="flex items-center gap-1">
                                        <Check className="w-3 h-3 text-emerald-400" /> Mastered
                                    </span>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default MathQuestionBank;
