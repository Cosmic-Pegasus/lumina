import React, { useState, useMemo, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BookOpen, Sparkles, Brain, GraduationCap, AlertTriangle,
    Search, Copy, Check, ChevronLeft, ChevronRight,
    Eye, ShieldAlert, Award, Compass, Clock, Flame,
    ArrowRight, Maximize2, Minimize2, CheckCircle2,
    FileText, HelpCircle, Layers, Lightbulb
} from 'lucide-react';

// ==========================================
// ANIMATION VARIANTS (Calm & Motion-Reduced)
// ==========================================
const slideVariant = {
    initial: { opacity: 0, x: 14 },
    animate: { opacity: 1, x: 0, transition: { duration: 0.28, ease: [0.16, 1, 0.3, 1] } },
    exit: { opacity: 0, x: -14, transition: { duration: 0.18 } }
};

const EnglishPoemRenderer = ({ content }) => {
    // ------------------------------------------
    // 1. DATA MERGING & NORMALIZATION
    // ------------------------------------------
    const normalizedData = useMemo(() => {
        if (!content) return null;
        if (Array.isArray(content)) {
            return Object.assign({}, ...content);
        }
        return content;
    }, [content]);

    // Format detection
    const isLuminaFormat = Boolean(normalizedData?.poem || normalizedData?.thought_blocks);

    // Lumina Fields
    const poemMeta = normalizedData?.poem || {};
    const thoughtBlocks = normalizedData?.thought_blocks || [];
    const devicesList = normalizedData?.devices || [];
    const symbolsList = normalizedData?.symbols || [];
    const themeData = normalizedData?.theme || {};
    const trapsList = normalizedData?.traps || [];
    const answerGuide = normalizedData?.answer_guide || [];
    const scoringTerms = normalizedData?.scoring_terms || [];
    const vocabList = normalizedData?.vocabulary || [];
    const trickyLines = normalizedData?.tricky_lines || [];
    const examIntel = normalizedData?.exam_intelligence || {};
    const revisionSheet = normalizedData?.revision_sheet || {};
    const poemLines = poemMeta.lines || [];

    // Legacy Fallback Fields (e.g. keepingquiet.json)
    const legacyMeta = normalizedData?.chapter_meta || {};
    const legacyStanzas = normalizedData?.para_to_para_meaning_simple || [];
    const legacyTheme = normalizedData?.central_theme_explained || {};
    const legacyDevices = normalizedData?.poetic_devices_with_easy_explanation || [];
    const legacyQuestions = normalizedData?.most_probable_questions || [];

    // ------------------------------------------
    // 2. STATE MANAGEMENT (Anti-Scroll Stepper Focus)
    // ------------------------------------------
    const [activeTab, setActiveTab] = useState('study'); // study | devices | traps | exam | revision

    // Stanza / Thought Block Stepper
    const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
    const [showFullPoem, setShowFullPoem] = useState(false);

    // Devices & Symbols Stepper
    const [deviceViewMode, setDeviceViewMode] = useState('devices'); // devices | symbols
    const [currentDeviceIndex, setCurrentDeviceIndex] = useState(0);
    const [currentSymbolIndex, setCurrentSymbolIndex] = useState(0);

    // Traps & Vocab Stepper
    const [trapSubTab, setTrapSubTab] = useState('traps'); // traps | scoring | tricky | vocab
    const [currentTrapIndex, setCurrentTrapIndex] = useState(0);
    const [currentScoringIndex, setCurrentScoringIndex] = useState(0);
    const [currentTrickyIndex, setCurrentTrickyIndex] = useState(0);

    // Exam Questions Stepper
    const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);

    // General Study Controls
    const [zenMode, setZenMode] = useState(false);
    const [fontSizeMode, setFontSizeMode] = useState('normal'); // normal | relaxed | large
    const [searchQuery, setSearchQuery] = useState('');
    const [copiedSnippet, setCopiedSnippet] = useState(null);

    const handleCopy = (text, id) => {
        navigator.clipboard.writeText(text);
        setCopiedSnippet(id);
        setTimeout(() => setCopiedSnippet(null), 2200);
    };

    // Current active block in Lumina
    const currentBlock = thoughtBlocks[currentBlockIndex] || thoughtBlocks[0] || {};
    // Current active block's lines
    const currentBlockLines = useMemo(() => {
        if (!poemLines.length || !currentBlock.line_start) return poemLines;
        return poemLines.filter(
            l => l.line_number >= currentBlock.line_start && l.line_number <= currentBlock.line_end
        );
    }, [poemLines, currentBlock]);

    // Active block devices
    const currentBlockDevices = useMemo(() => {
        if (!currentBlock.device_ids) return [];
        return devicesList.filter(d => currentBlock.device_ids.includes(d.device_id));
    }, [currentBlock, devicesList]);

    // ------------------------------------------
    // 3. KEYBOARD SHORTCUTS (Arrow Left / Right)
    // ------------------------------------------
    useEffect(() => {
        const handleKeyDown = (e) => {
            // Avoid triggering when user is in input box
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;

            if (e.key === 'ArrowRight') {
                if (activeTab === 'study') {
                    setCurrentBlockIndex(prev => Math.min(prev + 1, thoughtBlocks.length - 1));
                } else if (activeTab === 'devices') {
                    if (deviceViewMode === 'devices') {
                        setCurrentDeviceIndex(prev => Math.min(prev + 1, devicesList.length - 1));
                    } else {
                        setCurrentSymbolIndex(prev => Math.min(prev + 1, symbolsList.length - 1));
                    }
                } else if (activeTab === 'traps') {
                    if (trapSubTab === 'traps') {
                        setCurrentTrapIndex(prev => Math.min(prev + 1, trapsList.length - 1));
                    } else if (trapSubTab === 'scoring') {
                        setCurrentScoringIndex(prev => Math.min(prev + 1, scoringTerms.length - 1));
                    }
                } else if (activeTab === 'exam') {
                    setCurrentQuestionIndex(prev => Math.min(prev + 1, answerGuide.length - 1));
                }
            } else if (e.key === 'ArrowLeft') {
                if (activeTab === 'study') {
                    setCurrentBlockIndex(prev => Math.max(prev - 1, 0));
                } else if (activeTab === 'devices') {
                    if (deviceViewMode === 'devices') {
                        setCurrentDeviceIndex(prev => Math.max(prev - 1, 0));
                    } else {
                        setCurrentSymbolIndex(prev => Math.max(prev - 1, 0));
                    }
                } else if (activeTab === 'traps') {
                    if (trapSubTab === 'traps') {
                        setCurrentTrapIndex(prev => Math.max(prev - 1, 0));
                    } else if (trapSubTab === 'scoring') {
                        setCurrentScoringIndex(prev => Math.max(prev - 1, 0));
                    }
                } else if (activeTab === 'exam') {
                    setCurrentQuestionIndex(prev => Math.max(prev - 1, 0));
                }
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [activeTab, deviceViewMode, trapSubTab, thoughtBlocks.length, devicesList.length, symbolsList.length, trapsList.length, scoringTerms.length, answerGuide.length]);

    // Typography styles
    const fontSizes = {
        normal: {
            poem: 'text-2xl sm:text-3xl leading-[2.6rem]',
            prose: 'text-sm sm:text-base leading-relaxed',
        },
        relaxed: {
            poem: 'text-3xl sm:text-4xl leading-[3rem]',
            prose: 'text-base sm:text-lg leading-loose',
        },
        large: {
            poem: 'text-3xl sm:text-4xl md:text-5xl leading-[3.4rem]',
            prose: 'text-lg sm:text-xl leading-loose',
        }
    };

    // Navigation Tabs List
    const navTabs = isLuminaFormat ? [
        { id: 'study', label: 'Poem & Thoughts', icon: BookOpen, count: `${thoughtBlocks.length} Parts` },
        { id: 'devices', label: 'Devices & Symbols', icon: Sparkles, count: `${devicesList.length + symbolsList.length}` },
        { id: 'traps', label: 'Board Traps & Vocab', icon: ShieldAlert, count: `${trapsList.length} Traps` },
        { id: 'exam', label: 'Exam Blueprint & Q&A', icon: GraduationCap, count: `${answerGuide.length} Qs` },
        { id: 'revision', label: '2-Min Revision', icon: Flame, count: 'Summary' },
    ] : [
        { id: 'study', label: 'Stanza Analysis', icon: BookOpen, count: `${legacyStanzas.length} Stanzas` },
        { id: 'devices', label: 'Poetic Devices', icon: Sparkles, count: `${legacyDevices.length} Devices` },
        { id: 'exam', label: 'Exam Questions', icon: GraduationCap, count: `${legacyQuestions.length} Qs` },
    ];

    const currentTabIndex = navTabs.findIndex(t => t.id === activeTab);

    // Search matches
    const searchMatches = useMemo(() => {
        if (!searchQuery.trim()) return null;
        const q = searchQuery.toLowerCase();
        return {
            blocks: thoughtBlocks.filter(b =>
                b.plain_english_meaning?.toLowerCase().includes(q) ||
                b.deeper_meaning?.toLowerCase().includes(q) ||
                b.anchor_quote?.toLowerCase().includes(q)
            ),
            devices: devicesList.filter(d =>
                d.device_type?.toLowerCase().includes(q) ||
                d.anchor_quote?.toLowerCase().includes(q) ||
                d.effect?.toLowerCase().includes(q)
            ),
            traps: trapsList.filter(t =>
                t.mistake?.toLowerCase().includes(q) ||
                t.fix?.toLowerCase().includes(q)
            ),
            scoringTerms: scoringTerms.filter(s =>
                s.term?.toLowerCase().includes(q) ||
                s.plain_meaning?.toLowerCase().includes(q)
            )
        };
    }, [searchQuery, thoughtBlocks, devicesList, trapsList, scoringTerms]);

    if (!normalizedData) {
        return (
            <div className="min-h-screen bg-[#0c0a09] flex items-center justify-center text-stone-400">
                <div className="flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full border-2 border-stone-600 border-t-rose-400 animate-spin" />
                    <span className="font-serif italic">Loading poem intelligence...</span>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0c0a09] text-stone-200 font-sans selection:bg-rose-900/40 selection:text-rose-100 relative overflow-x-hidden w-full max-w-full">

            {/* ── AMBIENT ARTISTIC GLOW (Zero distractions, serene gallery background) ── */}
            <div className="fixed inset-0 pointer-events-none z-0">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[450px] bg-gradient-to-b from-rose-950/15 via-stone-900/10 to-transparent blur-[140px] opacity-60" />
                <div className="absolute bottom-10 right-10 w-[400px] h-[400px] bg-amber-950/10 rounded-full blur-[140px] opacity-40" />
            </div>

            {/* ── ARTISTIC EDITORIAL BANNER ── */}
            <header className="relative z-10 border-b border-stone-800/60 bg-[#0c0a09]/80 backdrop-blur-xl">
                <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 md:py-12">
                    <div className="flex flex-col items-center text-center space-y-4">

                        {/* Top literary badge */}
                        <div className="inline-flex items-center gap-2.5 px-3.5 py-1 rounded-full border border-stone-800 bg-stone-900/70 text-xs font-mono uppercase tracking-widest text-stone-400">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
                            <span>FLAMINGO POETRY · CLASS 12</span>
                            <span className="text-stone-700">|</span>
                            <span className="text-rose-300 font-serif italic">{poemMeta.form?.structure ? 'Free Verse' : (legacyMeta.genre || 'Poetry')}</span>
                        </div>

                        {/* Poem Title */}
                        <h1 className="text-3xl sm:text-5xl md:text-6xl font-serif font-bold text-stone-100 tracking-tight leading-tight">
                            {poemMeta.title || legacyMeta.chapter_name || 'My Mother at Sixty-six'}
                        </h1>

                        {/* Poet & Mood attribution */}
                        <div className="flex flex-wrap items-center justify-center gap-3 text-stone-400 text-sm font-serif italic">
                            <span className="text-stone-300 not-italic font-sans text-xs">Poet:</span>
                            <span className="text-rose-200 text-base not-italic font-serif">{poemMeta.poet || legacyMeta.poet}</span>
                            <span className="text-stone-700">•</span>
                            <span className="text-stone-400 not-italic font-sans text-xs bg-stone-900/90 px-2.5 py-0.5 rounded border border-stone-800">
                                Mood: {poemMeta.mood || legacyMeta.tone || 'Melancholic'}
                            </span>
                            {poemMeta.total_lines && (
                                <span className="text-stone-400 not-italic font-sans text-xs bg-stone-900/90 px-2.5 py-0.5 rounded border border-stone-800">
                                    {poemMeta.total_lines} Lines · Single Sentence
                                </span>
                            )}
                        </div>

                        {/* Central theme banner */}
                        {(poemMeta.central_idea || legacyTheme.board_ready_theme_line) && (
                            <p className="max-w-2xl text-stone-300 font-serif italic text-sm sm:text-base leading-relaxed text-balance pt-1 text-stone-400">
                                "{poemMeta.central_idea || legacyTheme.board_ready_theme_line}"
                            </p>
                        )}
                    </div>
                </div>

                {/* ── ANTI-SCROLL PRIMARY SECTION PILLS & CONTROLS ── */}
                <div className="sticky top-0 z-30 bg-[#0c0a09]/95 border-y border-stone-800/80 backdrop-blur-xl">
                    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-2.5 flex flex-wrap items-center justify-between gap-3">

                        {/* Primary Section Pills (Never scrolls horizontally; wraps cleanly) */}
                        <div className="flex flex-wrap items-center gap-1.5">
                            {navTabs.map((tab) => {
                                const Icon = tab.icon;
                                const isActive = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => {
                                            setActiveTab(tab.id);
                                            window.scrollTo({ top: 120, behavior: 'smooth' });
                                        }}
                                        className={`flex items-center gap-2 px-3 sm:px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium transition-all duration-200 cursor-pointer ${
                                            isActive
                                                ? 'bg-rose-950/70 border border-rose-500/50 text-rose-100 shadow-sm'
                                                : 'text-stone-400 hover:text-stone-200 hover:bg-stone-900/70 border border-transparent'
                                        }`}
                                    >
                                        <Icon size={15} className={isActive ? 'text-rose-400' : 'text-stone-500'} />
                                        <span>{tab.label}</span>
                                        <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono hidden sm:inline ${
                                            isActive ? 'bg-rose-900/60 text-rose-200' : 'bg-stone-800 text-stone-500'
                                        }`}>
                                            {tab.count}
                                        </span>
                                    </button>
                                );
                            })}
                        </div>

                        {/* Right Quick Controls (Prev/Next Section + Search + Zen) */}
                        <div className="flex items-center gap-2 ml-auto">
                            {/* Prev / Next Section Buttons */}
                            <div className="hidden sm:flex items-center bg-stone-900 border border-stone-800 rounded-lg p-0.5 text-xs text-stone-400">
                                <button
                                    disabled={currentTabIndex === 0}
                                    onClick={() => setActiveTab(navTabs[Math.max(0, currentTabIndex - 1)].id)}
                                    className="p-1 rounded hover:text-stone-200 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                    title="Previous Study Section"
                                >
                                    <ChevronLeft size={16} />
                                </button>
                                <span className="px-1 text-[11px] font-mono text-stone-500">{currentTabIndex + 1}/{navTabs.length}</span>
                                <button
                                    disabled={currentTabIndex === navTabs.length - 1}
                                    onClick={() => setActiveTab(navTabs[Math.min(navTabs.length - 1, currentTabIndex + 1)].id)}
                                    className="p-1 rounded hover:text-stone-200 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                    title="Next Study Section"
                                >
                                    <ChevronRight size={16} />
                                </button>
                            </div>

                            {/* Search */}
                            <div className="relative">
                                <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2 text-stone-500" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search topic/word..."
                                    className="bg-stone-900/90 border border-stone-800 rounded-lg pl-8 pr-3 py-1.5 text-xs text-stone-200 placeholder:text-stone-500 focus:outline-none focus:border-rose-500/50 w-32 sm:w-44 transition-all"
                                />
                                {searchQuery && (
                                    <button
                                        onClick={() => setSearchQuery('')}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-500 hover:text-stone-300 text-xs cursor-pointer"
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>

                            {/* Text Size (Only in Study mode) */}
                            {activeTab === 'study' && (
                                <div className="hidden md:flex items-center bg-stone-900 border border-stone-800 rounded-lg p-0.5 text-xs text-stone-400">
                                    <button
                                        onClick={() => setFontSizeMode('normal')}
                                        className={`px-2 py-0.5 rounded cursor-pointer ${fontSizeMode === 'normal' ? 'bg-stone-800 text-stone-100 font-bold' : 'hover:text-stone-200'}`}
                                        title="Standard Font Size"
                                    >
                                        A
                                    </button>
                                    <button
                                        onClick={() => setFontSizeMode('relaxed')}
                                        className={`px-2 py-0.5 rounded cursor-pointer ${fontSizeMode === 'relaxed' ? 'bg-stone-800 text-stone-100 font-bold' : 'hover:text-stone-200'}`}
                                        title="Relaxed Reading"
                                    >
                                        A+
                                    </button>
                                    <button
                                        onClick={() => setFontSizeMode('large')}
                                        className={`px-2 py-0.5 rounded cursor-pointer ${fontSizeMode === 'large' ? 'bg-stone-800 text-stone-100 font-bold' : 'hover:text-stone-200'}`}
                                        title="Spacious Study Mode"
                                    >
                                        A++
                                    </button>
                                </div>
                            )}

                            {/* Zen Focus Mode */}
                            {activeTab === 'study' && isLuminaFormat && (
                                <button
                                    onClick={() => setZenMode(!zenMode)}
                                    className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                                        zenMode
                                            ? 'bg-amber-950/40 border-amber-500/50 text-amber-300'
                                            : 'bg-stone-900 border-stone-800 text-stone-400 hover:text-stone-200'
                                    }`}
                                    title="Toggle Single-Stanza Zen Mode"
                                >
                                    {zenMode ? <Minimize2 size={13} /> : <Maximize2 size={13} />}
                                    <span className="hidden lg:inline">{zenMode ? 'Zen Active' : 'Zen Focus'}</span>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </header>

            {/* ── SEARCH RESULTS MODAL OVERLAY ── */}
            {searchQuery.trim() && searchMatches && (
                <div className="relative z-20 max-w-6xl mx-auto px-4 sm:px-6 py-6">
                    <div className="bg-stone-900/95 border border-stone-700 rounded-2xl p-6 backdrop-blur-xl shadow-2xl space-y-4">
                        <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                            <h3 className="text-sm font-semibold text-rose-300 uppercase tracking-wider flex items-center gap-2">
                                <Search size={15} /> Search Results for "{searchQuery}"
                            </h3>
                            <button
                                onClick={() => setSearchQuery('')}
                                className="text-xs text-stone-400 hover:text-stone-200 underline cursor-pointer"
                            >
                                Clear search
                            </button>
                        </div>

                        <div className="grid md:grid-cols-2 gap-3 max-h-[60vh] overflow-y-auto pr-2">
                            {searchMatches.blocks.map(b => (
                                <div
                                    key={b.block_id}
                                    onClick={() => {
                                        setActiveTab('study');
                                        const idx = thoughtBlocks.findIndex(x => x.block_id === b.block_id);
                                        if (idx !== -1) setCurrentBlockIndex(idx);
                                        setSearchQuery('');
                                    }}
                                    className="p-3.5 rounded-xl bg-stone-950/60 border border-stone-800 hover:border-rose-500/50 cursor-pointer transition-all space-y-1"
                                >
                                    <span className="text-[10px] font-mono text-rose-400 uppercase tracking-widest">{b.block_id} · Lines {b.line_start}-{b.line_end}</span>
                                    <h4 className="font-serif italic text-stone-200 text-sm">"{b.anchor_quote}"</h4>
                                    <p className="text-xs text-stone-400 line-clamp-2">{b.plain_english_meaning}</p>
                                </div>
                            ))}

                            {searchMatches.devices.map(d => (
                                <div
                                    key={d.device_id}
                                    onClick={() => {
                                        setActiveTab('devices');
                                        setDeviceViewMode('devices');
                                        const idx = devicesList.findIndex(x => x.device_id === d.device_id);
                                        if (idx !== -1) setCurrentDeviceIndex(idx);
                                        setSearchQuery('');
                                    }}
                                    className="p-3.5 rounded-xl bg-stone-950/60 border border-stone-800 hover:border-indigo-500/50 cursor-pointer transition-all space-y-1"
                                >
                                    <span className="text-[10px] font-mono text-indigo-400 uppercase tracking-widest">{d.device_type} · {d.device_id}</span>
                                    <h4 className="font-serif italic text-stone-200 text-sm">"{d.anchor_quote}"</h4>
                                    <p className="text-xs text-stone-400 line-clamp-2">{d.effect}</p>
                                </div>
                            ))}

                            {searchMatches.traps.map(t => (
                                <div
                                    key={t.trap_id}
                                    onClick={() => {
                                        setActiveTab('traps');
                                        setTrapSubTab('traps');
                                        const idx = trapsList.findIndex(x => x.trap_id === t.trap_id);
                                        if (idx !== -1) setCurrentTrapIndex(idx);
                                        setSearchQuery('');
                                    }}
                                    className="p-3.5 rounded-xl bg-stone-950/60 border border-stone-800 hover:border-amber-500/50 cursor-pointer transition-all space-y-1"
                                >
                                    <span className="text-[10px] font-mono text-amber-400 uppercase tracking-widest">Examiner Trap · {t.category}</span>
                                    <p className="text-xs text-rose-300">Mistake: {t.mistake}</p>
                                    <p className="text-xs text-emerald-400">Fix: {t.fix}</p>
                                </div>
                            ))}
                        </div>

                        {searchMatches.blocks.length === 0 && searchMatches.devices.length === 0 && searchMatches.traps.length === 0 && (
                            <p className="text-stone-500 text-xs italic text-center py-4">No matching terms found. Try searching for "corpse", "simile", "trees", or "smile".</p>
                        )}
                    </div>
                </div>
            )}

            {/* ── MAIN CONTENT (Zero-Scroll Stepper Experience) ── */}
            <main className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 py-6 pb-28">
                <AnimatePresence mode="wait">

                    {/* ======================================================== */}
                    {/* SECTION 1: POEM & THOUGHT STREAM (STEPPER - NO SCROLL)   */}
                    {/* ======================================================== */}
                    {activeTab === 'study' && (
                        <motion.div
                            key="study-section"
                            variants={slideVariant}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            className="space-y-6"
                        >
                            {isLuminaFormat ? (
                                <>
                                    {/* Top Stanza Selector Pills & Progress */}
                                    <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-stone-900/40 border border-stone-800/80">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-mono uppercase tracking-widest text-stone-500">STANZA DIVISIONS:</span>
                                            {/* Stanza Jump Pills */}
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                {thoughtBlocks.map((block, idx) => (
                                                    <button
                                                        key={block.block_id}
                                                        onClick={() => setCurrentBlockIndex(idx)}
                                                        className={`px-3 py-1 rounded-xl text-xs font-mono font-medium transition-all cursor-pointer ${
                                                            currentBlockIndex === idx
                                                                ? 'bg-rose-950/80 border border-rose-500/60 text-rose-200 ring-1 ring-rose-500/30'
                                                                : 'bg-stone-900 text-stone-400 hover:text-stone-200 hover:bg-stone-800/60 border border-stone-800'
                                                        }`}
                                                    >
                                                        {block.block_id} (Lines {block.line_start}–{block.line_end})
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Toggle: Active Stanza Only vs Full 20 Lines */}
                                        <div className="flex items-center gap-2 text-xs">
                                            <span className="text-stone-500 text-[11px] font-sans">Poem Display:</span>
                                            <button
                                                onClick={() => setShowFullPoem(!showFullPoem)}
                                                className={`px-2.5 py-1 rounded-lg font-medium border transition-colors cursor-pointer text-xs ${
                                                    showFullPoem
                                                        ? 'bg-stone-800 border-stone-700 text-stone-200'
                                                        : 'bg-rose-950/40 border-rose-800/40 text-rose-300'
                                                }`}
                                            >
                                                {showFullPoem ? 'All 20 Lines' : 'This Stanza Only'}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Main Focus Deck: Left Stanza Text + Right Lumina Analysis */}
                                    <div className="grid lg:grid-cols-12 gap-6 items-stretch">

                                        {/* LEFT CARD: Poem Text (Active Stanza or Full with Spotlight) */}
                                        <div className="lg:col-span-5 flex flex-col justify-between p-6 sm:p-7 rounded-3xl bg-stone-900/60 border border-stone-800/90 shadow-2xl relative overflow-hidden">
                                            <div className="space-y-4">
                                                {/* Header */}
                                                <div className="flex items-center justify-between pb-3 border-b border-stone-800/80">
                                                    <span className="text-[11px] font-mono uppercase tracking-widest text-rose-300/80">
                                                        LINES {currentBlock.line_start}–{currentBlock.line_end}
                                                    </span>
                                                    <span className="text-xs font-mono text-stone-500">
                                                        Stanza {currentBlockIndex + 1} of {thoughtBlocks.length}
                                                    </span>
                                                </div>

                                                {/* Lines Content */}
                                                <div className={`font-serif space-y-2.5 ${fontSizes[fontSizeMode].poem}`}>
                                                    {showFullPoem ? (
                                                        poemLines.map((lineObj) => {
                                                            const num = lineObj.line_number;
                                                            const isInCurrentBlock = num >= currentBlock.line_start && num <= currentBlock.line_end;
                                                            return (
                                                                <div
                                                                    key={num}
                                                                    className={`flex items-baseline gap-3 transition-opacity duration-200 ${
                                                                        isInCurrentBlock
                                                                            ? 'text-stone-100 font-medium'
                                                                            : 'opacity-25 text-stone-500'
                                                                    }`}
                                                                >
                                                                    <span className="text-[11px] font-mono text-stone-600 select-none w-5 text-right font-sans">
                                                                        {num < 10 ? `0${num}` : num}
                                                                    </span>
                                                                    <span className="text-lg sm:text-xl leading-relaxed">{lineObj.text}</span>
                                                                </div>
                                                            );
                                                        })
                                                    ) : (
                                                        currentBlockLines.map((lineObj) => (
                                                            <div key={lineObj.line_number} className="flex items-baseline gap-3 text-stone-100">
                                                                <span className="text-[11px] font-mono text-rose-400/80 select-none w-5 text-right font-sans">
                                                                    {lineObj.line_number < 10 ? `0${lineObj.line_number}` : lineObj.line_number}
                                                                </span>
                                                                <span className="tracking-wide">{lineObj.text}</span>
                                                            </div>
                                                        ))
                                                    )}
                                                </div>
                                            </div>

                                            {/* Left Card Bottom Insight */}
                                            <div className="pt-6 mt-6 border-t border-stone-800/70 flex items-center justify-between text-xs text-stone-500">
                                                <span className="font-serif italic text-stone-400">Kamala Das, 1999</span>
                                                <span className="font-mono text-rose-400/80">{currentBlock.device_ids?.length || 0} Devices Active</span>
                                            </div>
                                        </div>

                                        {/* RIGHT CARD: Lumina Analysis with Meaning, Traps & Devices */}
                                        <div className="lg:col-span-7 p-6 sm:p-7 rounded-3xl bg-stone-900/40 border border-stone-800/90 shadow-2xl space-y-5 flex flex-col justify-between">
                                            <div className="space-y-5">
                                                {/* Header */}
                                                <div className="flex items-center justify-between pb-3 border-b border-stone-800/80">
                                                    <div className="flex items-center gap-2.5">
                                                        <span className="px-2.5 py-0.5 rounded-md text-xs font-mono font-bold bg-rose-900/60 text-rose-200 border border-rose-700/50">
                                                            {currentBlock.block_id}
                                                        </span>
                                                        <h3 className="text-xs sm:text-sm font-semibold tracking-wide uppercase text-stone-300 font-sans">
                                                            Lumina Thought Division
                                                        </h3>
                                                    </div>
                                                    {currentBlock.exam_hotspot?.level === 'HIGH' && (
                                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-950/60 border border-amber-800/50 text-amber-300">
                                                            <Flame size={12} /> High-Yield Hotspot
                                                        </span>
                                                    )}
                                                </div>

                                                {/* Anchor Quote */}
                                                <div className="pl-3.5 border-l-2 border-rose-500/70 py-0.5">
                                                    <p className="font-serif italic text-lg sm:text-xl text-stone-200">
                                                        "{currentBlock.anchor_quote}"
                                                    </p>
                                                </div>

                                                {/* Plain English Meaning */}
                                                <div className="space-y-1">
                                                    <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400 flex items-center gap-1.5">
                                                        <Eye size={13} className="text-stone-500" />
                                                        Literal Meaning (Plain English)
                                                    </h4>
                                                    <p className={`text-stone-300 font-light ${fontSizes[fontSizeMode].prose}`}>
                                                        {currentBlock.plain_english_meaning}
                                                    </p>
                                                </div>

                                                {/* Deeper Psychological Meaning */}
                                                <div className="p-4 rounded-2xl bg-stone-950/60 border border-stone-800/80 space-y-1">
                                                    <h4 className="text-xs font-bold uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
                                                        <Brain size={13} className="text-rose-400" />
                                                        Psychological Nuance & Symbolism
                                                    </h4>
                                                    <p className={`text-stone-300 ${fontSizes[fontSizeMode].prose}`}>
                                                        {currentBlock.deeper_meaning}
                                                    </p>
                                                </div>

                                                {/* Common Misreading Trap */}
                                                {currentBlock.common_misreading && (
                                                    <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-800/30 text-xs space-y-2">
                                                        <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-amber-400 text-[11px]">
                                                            <AlertTriangle size={12} />
                                                            CBSE Trap Alert for These Lines
                                                        </div>
                                                        <div className="grid sm:grid-cols-2 gap-2 text-stone-300">
                                                            <div className="p-2 rounded bg-red-950/20 border border-red-900/30">
                                                                <span className="text-red-400 font-bold block mb-0.5">✕ Avoid Writing:</span>
                                                                <span className="text-stone-400 text-[11px]">{currentBlock.common_misreading.wrong}</span>
                                                            </div>
                                                            <div className="p-2 rounded bg-emerald-950/20 border border-emerald-900/30">
                                                                <span className="text-emerald-400 font-bold block mb-0.5">✓ Write Instead:</span>
                                                                <span className="text-stone-300 text-[11px]">{currentBlock.common_misreading.correct}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Active Devices in this block */}
                                                {currentBlockDevices.length > 0 && (
                                                    <div className="flex flex-wrap items-center gap-2 pt-1">
                                                        <span className="text-[11px] font-mono uppercase text-stone-500">Poetic Devices in this stanza:</span>
                                                        {currentBlockDevices.map(d => (
                                                            <button
                                                                key={d.device_id}
                                                                onClick={() => {
                                                                    setActiveTab('devices');
                                                                    setDeviceViewMode('devices');
                                                                    const idx = devicesList.findIndex(x => x.device_id === d.device_id);
                                                                    if (idx !== -1) setCurrentDeviceIndex(idx);
                                                                }}
                                                                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-rose-950/40 border border-rose-800/40 text-rose-200 hover:bg-rose-900/50 transition-colors flex items-center gap-1.5 cursor-pointer"
                                                            >
                                                                <Sparkles size={11} className="text-rose-400" />
                                                                <span>{d.device_type}</span>
                                                                <span className="text-[10px] text-rose-400 font-mono">({d.device_id})</span>
                                                            </button>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>

                                            {/* Recall Anchor */}
                                            {currentBlock.one_line_recall && (
                                                <div className="pt-3 mt-4 border-t border-stone-800/70 flex items-center justify-between text-xs text-stone-400 font-serif italic">
                                                    <span>One-Line Memory Recall:</span>
                                                    <span className="text-rose-200 font-sans font-medium text-xs not-italic">
                                                        "{currentBlock.one_line_recall}"
                                                    </span>
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* ── PROMINENT PREV & NEXT STANZA BUTTONS (Zero Scrolling!) ── */}
                                    <div className="flex items-center justify-between p-4 rounded-2xl bg-stone-900/70 border border-stone-800 shadow-xl">
                                        <button
                                            disabled={currentBlockIndex === 0}
                                            onClick={() => setCurrentBlockIndex(prev => Math.max(0, prev - 1))}
                                            className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-stone-800 hover:bg-stone-700 text-stone-200 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all active:scale-95 border border-stone-700"
                                        >
                                            <ChevronLeft size={16} />
                                            <span>Previous Stanza</span>
                                        </button>

                                        <div className="text-center font-mono text-xs text-stone-400">
                                            <span className="text-stone-200 font-bold">{currentBlock.block_id}</span>
                                            <span className="mx-2">•</span>
                                            <span>Lines {currentBlock.line_start}–{currentBlock.line_end}</span>
                                            <span className="mx-2">•</span>
                                            <span className="text-stone-500">Part {currentBlockIndex + 1} of {thoughtBlocks.length}</span>
                                        </div>

                                        <button
                                            disabled={currentBlockIndex === thoughtBlocks.length - 1}
                                            onClick={() => setCurrentBlockIndex(prev => Math.min(thoughtBlocks.length - 1, prev + 1))}
                                            className="flex items-center gap-2 px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-rose-900 hover:bg-rose-800 text-rose-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all active:scale-95 shadow-md shadow-rose-950/50"
                                        >
                                            <span>Next Stanza</span>
                                            <ChevronRight size={16} />
                                        </button>
                                    </div>
                                </>
                            ) : (
                                /* Legacy Stanza Fallback (keepingquiet.json) */
                                <div className="space-y-6">
                                    <div className="p-6 rounded-3xl bg-stone-900/40 border border-stone-800 space-y-4">
                                        <h3 className="text-xl font-serif font-bold text-stone-100">
                                            Stanza {currentBlockIndex + 1} of {legacyStanzas.length}
                                        </h3>
                                        <p className="text-lg text-stone-300 leading-relaxed font-light">
                                            {legacyStanzas[currentBlockIndex]}
                                        </p>
                                    </div>
                                    <div className="flex items-center justify-between p-4 rounded-xl bg-stone-900/50 border border-stone-800">
                                        <button
                                            disabled={currentBlockIndex === 0}
                                            onClick={() => setCurrentBlockIndex(prev => Math.max(0, prev - 1))}
                                            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-stone-800 text-xs font-semibold disabled:opacity-30 cursor-pointer"
                                        >
                                            <ChevronLeft size={14} /> Previous
                                        </button>
                                        <span className="text-xs font-mono text-stone-500">{currentBlockIndex + 1} / {legacyStanzas.length}</span>
                                        <button
                                            disabled={currentBlockIndex === legacyStanzas.length - 1}
                                            onClick={() => setCurrentBlockIndex(prev => Math.min(legacyStanzas.length - 1, prev + 1))}
                                            className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-rose-900 text-xs font-semibold disabled:opacity-30 cursor-pointer"
                                        >
                                            Next <ChevronRight size={14} />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    )}

                    {/* ======================================================== */}
                    {/* SECTION 2: DEVICES & SYMBOLS (STEPPED CARD FOCUS)        */}
                    {/* ======================================================== */}
                    {activeTab === 'devices' && (
                        <motion.div
                            key="devices-section"
                            variants={slideVariant}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            className="space-y-6"
                        >
                            {/* Sub-view toggle: Poetic Devices vs Literary Symbols */}
                            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-stone-900/40 border border-stone-800/80">
                                <div className="flex items-center gap-2">
                                    <span className="text-xs font-mono uppercase tracking-widest text-stone-500">CATEGORY:</span>
                                    <button
                                        onClick={() => setDeviceViewMode('devices')}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                                            deviceViewMode === 'devices'
                                                ? 'bg-rose-950/80 border border-rose-500/60 text-rose-200'
                                                : 'bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800'
                                        }`}
                                    >
                                        Poetic Devices ({isLuminaFormat ? devicesList.length : legacyDevices.length})
                                    </button>
                                    {symbolsList.length > 0 && (
                                        <button
                                            onClick={() => setDeviceViewMode('symbols')}
                                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                                                deviceViewMode === 'symbols'
                                                    ? 'bg-amber-950/80 border border-amber-500/60 text-amber-200'
                                                    : 'bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800'
                                            }`}
                                        >
                                            Literary Symbols ({symbolsList.length})
                                        </button>
                                    )}
                                </div>

                                <div className="text-xs font-mono text-stone-500">
                                    Use ← / → keys or buttons to navigate
                                </div>
                            </div>

                            {/* View 2A: Poetic Devices Stepper Card */}
                            {deviceViewMode === 'devices' && (
                                <div className="space-y-4">
                                    {/* Direct Jump Pills */}
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        {(isLuminaFormat ? devicesList : legacyDevices).map((dev, idx) => (
                                            <button
                                                key={idx}
                                                onClick={() => setCurrentDeviceIndex(idx)}
                                                className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                                                    currentDeviceIndex === idx
                                                        ? 'bg-rose-900 text-rose-100 font-bold shadow-sm'
                                                        : 'bg-stone-900/80 text-stone-400 hover:text-stone-200 border border-stone-800'
                                                }`}
                                            >
                                                {isLuminaFormat ? `${dev.device_id}: ${dev.device_type}` : dev.device}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Active Device Card */}
                                    {isLuminaFormat ? (
                                        (() => {
                                            const dev = devicesList[currentDeviceIndex] || devicesList[0];
                                            return (
                                                <div className="p-6 sm:p-8 rounded-3xl bg-stone-900/60 border border-stone-800/90 shadow-2xl space-y-6">
                                                    <div className="flex items-center justify-between pb-4 border-b border-stone-800">
                                                        <div className="flex items-center gap-3">
                                                            <span className="px-3 py-1 rounded-lg text-xs font-bold font-mono bg-rose-950/70 text-rose-300 border border-rose-800/50 uppercase">
                                                                {dev.device_type}
                                                            </span>
                                                            <span className="text-xs font-mono text-stone-500">{dev.device_id}</span>
                                                        </div>
                                                        {dev.board_tested && (
                                                            <span className="text-xs font-medium text-emerald-400 bg-emerald-950/40 border border-emerald-900/40 px-3 py-0.5 rounded-full flex items-center gap-1">
                                                                <CheckCircle2 size={13} /> CBSE Tested Priority
                                                            </span>
                                                        )}
                                                    </div>

                                                    {/* Anchor Quote */}
                                                    <div className="pl-4 border-l-2 border-rose-500 py-1 space-y-1">
                                                        <p className="font-serif italic text-2xl sm:text-3xl text-stone-100">
                                                            "{dev.anchor_quote}"
                                                        </p>
                                                        <span className="text-xs text-stone-500 font-mono block">
                                                            Lines {dev.line_start}–{dev.line_end}
                                                        </span>
                                                    </div>

                                                    <div className="grid md:grid-cols-2 gap-6 pt-2">
                                                        <div className="p-4 rounded-2xl bg-stone-950/60 border border-stone-800/80 space-y-1.5">
                                                            <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">Poetic Mechanism</h4>
                                                            <p className="text-sm text-stone-300 leading-relaxed">{dev.what_it_is}</p>
                                                        </div>
                                                        <div className="p-4 rounded-2xl bg-stone-950/60 border border-stone-800/80 space-y-1.5">
                                                            <h4 className="text-xs font-bold uppercase tracking-wider text-rose-300">Poetic Effect & Contrast</h4>
                                                            <p className="text-sm text-stone-300 leading-relaxed">{dev.effect}</p>
                                                        </div>
                                                    </div>

                                                    {/* Ready-to-write CBSE Sentence with 1-click Copy */}
                                                    {dev.answer_sentence && (
                                                        <div className="p-4 rounded-2xl bg-stone-950/80 border border-stone-800 space-y-2">
                                                            <div className="flex items-center justify-between text-xs">
                                                                <span className="font-bold text-stone-400 uppercase tracking-wider">Ready-Made CBSE Answer Sentence:</span>
                                                                <button
                                                                    onClick={() => handleCopy(dev.answer_sentence, dev.device_id)}
                                                                    className="flex items-center gap-1 text-rose-400 hover:text-rose-300 font-mono text-xs cursor-pointer"
                                                                >
                                                                    {copiedSnippet === dev.device_id ? <Check size={13} /> : <Copy size={13} />}
                                                                    <span>{copiedSnippet === dev.device_id ? 'Copied to Clipboard!' : 'Copy for Exam'}</span>
                                                                </button>
                                                            </div>
                                                            <p className="text-sm sm:text-base text-stone-200 font-serif italic leading-relaxed">
                                                                "{dev.answer_sentence}"
                                                            </p>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })()
                                    ) : (
                                        /* Legacy Device Card */
                                        (() => {
                                            const dev = legacyDevices[currentDeviceIndex] || legacyDevices[0];
                                            return (
                                                <div className="p-6 rounded-3xl bg-stone-900/60 border border-stone-800 space-y-4">
                                                    <h3 className="text-2xl font-serif font-bold text-rose-200">{dev.device}</h3>
                                                    <p className="text-sm text-stone-400">{dev.definition_in_simple_words}</p>
                                                    <p className="text-xl text-stone-200 italic font-serif border-l-2 border-stone-700 pl-3">"{dev.example_from_poem}"</p>
                                                    <p className="text-xs text-stone-500">{dev.why_it_is_used_here}</p>
                                                </div>
                                            );
                                        })()
                                    )}

                                    {/* Prev & Next Device Stepper */}
                                    <div className="flex items-center justify-between p-4 rounded-2xl bg-stone-900/70 border border-stone-800 shadow-xl">
                                        <button
                                            disabled={currentDeviceIndex === 0}
                                            onClick={() => setCurrentDeviceIndex(prev => Math.max(0, prev - 1))}
                                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-stone-800 hover:bg-stone-700 text-stone-200 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all active:scale-95 border border-stone-700"
                                        >
                                            <ChevronLeft size={16} />
                                            <span>Previous Device</span>
                                        </button>

                                        <span className="text-xs font-mono text-stone-400">
                                            Device {currentDeviceIndex + 1} of {(isLuminaFormat ? devicesList : legacyDevices).length}
                                        </span>

                                        <button
                                            disabled={currentDeviceIndex === (isLuminaFormat ? devicesList.length : legacyDevices.length) - 1}
                                            onClick={() => setCurrentDeviceIndex(prev => Math.min((isLuminaFormat ? devicesList.length : legacyDevices.length) - 1, prev + 1))}
                                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-rose-900 hover:bg-rose-800 text-rose-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all active:scale-95 shadow-md shadow-rose-950/50"
                                        >
                                            <span>Next Device</span>
                                            <ChevronRight size={16} />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* View 2B: Literary Symbols Stepper Card */}
                            {deviceViewMode === 'symbols' && symbolsList.length > 0 && (
                                <div className="space-y-4">
                                    {/* Direct Jump Pills for Symbols */}
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        {symbolsList.map((sym, idx) => (
                                            <button
                                                key={sym.symbol_id}
                                                onClick={() => setCurrentSymbolIndex(idx)}
                                                className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                                                    currentSymbolIndex === idx
                                                        ? 'bg-amber-900 text-amber-100 font-bold shadow-sm'
                                                        : 'bg-stone-900/80 text-stone-400 hover:text-stone-200 border border-stone-800'
                                                }`}
                                            >
                                                {sym.symbol_id}: {sym.name}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Active Symbol Card */}
                                    {(() => {
                                        const sym = symbolsList[currentSymbolIndex] || symbolsList[0];
                                        return (
                                            <div className="p-6 sm:p-8 rounded-3xl bg-stone-900/60 border border-stone-800/90 shadow-2xl space-y-6">
                                                <div className="flex items-center justify-between pb-4 border-b border-stone-800">
                                                    <span className="font-mono text-xs text-amber-400 font-bold">{sym.symbol_id} · Lines {sym.line_start}–{sym.line_end}</span>
                                                    {sym.board_tested && (
                                                        <span className="text-xs text-stone-400 font-mono bg-stone-800 px-2.5 py-0.5 rounded">High Probability Symbol</span>
                                                    )}
                                                </div>

                                                <h3 className="text-2xl sm:text-3xl font-serif font-bold text-stone-100">
                                                    {sym.name}
                                                </h3>

                                                <div className="grid md:grid-cols-2 gap-6">
                                                    <div className="p-5 rounded-2xl bg-stone-950/60 border border-stone-800 space-y-2">
                                                        <span className="text-xs text-stone-500 font-bold uppercase tracking-wider block">Literal In-Scene Object:</span>
                                                        <p className="text-sm text-stone-300 leading-relaxed">{sym.literal}</p>
                                                    </div>
                                                    <div className="p-5 rounded-2xl bg-amber-950/20 border border-amber-900/30 space-y-2">
                                                        <span className="text-xs text-amber-400 font-bold uppercase tracking-wider block">Deep Symbolic Resonance (CBSE):</span>
                                                        <p className="text-sm text-stone-200 leading-relaxed font-serif">{sym.represents}</p>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })()}

                                    {/* Prev & Next Symbol Stepper */}
                                    <div className="flex items-center justify-between p-4 rounded-2xl bg-stone-900/70 border border-stone-800 shadow-xl">
                                        <button
                                            disabled={currentSymbolIndex === 0}
                                            onClick={() => setCurrentSymbolIndex(prev => Math.max(0, prev - 1))}
                                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-stone-800 hover:bg-stone-700 text-stone-200 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all active:scale-95 border border-stone-700"
                                        >
                                            <ChevronLeft size={16} />
                                            <span>Previous Symbol</span>
                                        </button>

                                        <span className="text-xs font-mono text-stone-400">
                                            Symbol {currentSymbolIndex + 1} of {symbolsList.length}
                                        </span>

                                        <button
                                            disabled={currentSymbolIndex === symbolsList.length - 1}
                                            onClick={() => setCurrentSymbolIndex(prev => Math.min(symbolsList.length - 1, prev + 1))}
                                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-amber-900 hover:bg-amber-800 text-amber-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all active:scale-95 shadow-md shadow-amber-950/50"
                                        >
                                            <span>Next Symbol</span>
                                            <ChevronRight size={16} />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    )}

                    {/* ======================================================== */}
                    {/* SECTION 3: BOARD TRAPS & SCORING VOCAB (STEPPED FOCUS)   */}
                    {/* ======================================================== */}
                    {activeTab === 'traps' && (
                        <motion.div
                            key="traps-section"
                            variants={slideVariant}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            className="space-y-6"
                        >
                            {/* Sub-Category Pills (Zero Horizontal Scroll) */}
                            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-stone-900/40 border border-stone-800/80">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <button
                                        onClick={() => setTrapSubTab('traps')}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                                            trapSubTab === 'traps'
                                                ? 'bg-amber-950/80 border border-amber-500/60 text-amber-200'
                                                : 'bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800'
                                        }`}
                                    >
                                        Examiner Traps ({trapsList.length})
                                    </button>
                                    <button
                                        onClick={() => setTrapSubTab('scoring')}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                                            trapSubTab === 'scoring'
                                                ? 'bg-rose-950/80 border border-rose-500/60 text-rose-200'
                                                : 'bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800'
                                        }`}
                                    >
                                        Scoring Power Words ({scoringTerms.length})
                                    </button>
                                    <button
                                        onClick={() => setTrapSubTab('tricky')}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                                            trapSubTab === 'tricky'
                                                ? 'bg-emerald-950/80 border border-emerald-500/60 text-emerald-200'
                                                : 'bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800'
                                        }`}
                                    >
                                        Tricky Lines ({trickyLines.length})
                                    </button>
                                    <button
                                        onClick={() => setTrapSubTab('vocab')}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                                            trapSubTab === 'vocab'
                                                ? 'bg-indigo-950/80 border border-indigo-500/60 text-indigo-200'
                                                : 'bg-stone-900 text-stone-400 hover:text-stone-200 border border-stone-800'
                                        }`}
                                    >
                                        Poem Vocab ({vocabList.length})
                                    </button>
                                </div>

                                <div className="text-xs font-mono text-stone-500">
                                    Step-by-step guidance
                                </div>
                            </div>

                            {/* Sub-view: Examiner Traps Stepper */}
                            {trapSubTab === 'traps' && trapsList.length > 0 && (
                                <div className="space-y-4">
                                    {/* Jump pills */}
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        {trapsList.map((trap, idx) => (
                                            <button
                                                key={trap.trap_id}
                                                onClick={() => setCurrentTrapIndex(idx)}
                                                className={`px-2.5 py-1 rounded-lg text-xs font-mono transition-all cursor-pointer ${
                                                    currentTrapIndex === idx
                                                        ? 'bg-amber-900 text-amber-100 font-bold shadow-sm'
                                                        : 'bg-stone-900/80 text-stone-400 hover:text-stone-200 border border-stone-800'
                                                }`}
                                            >
                                                {trap.trap_id}: {trap.category}
                                            </button>
                                        ))}
                                    </div>

                                    {/* Active Trap Card */}
                                    {(() => {
                                        const trap = trapsList[currentTrapIndex] || trapsList[0];
                                        return (
                                            <div className="p-6 sm:p-8 rounded-3xl bg-stone-900/60 border border-stone-800/90 shadow-2xl space-y-6">
                                                <div className="flex items-center justify-between pb-3 border-b border-stone-800">
                                                    <div className="flex items-center gap-2.5">
                                                        <span className="px-2.5 py-0.5 rounded text-xs font-mono font-bold bg-amber-950/60 text-amber-300 border border-amber-800/40">
                                                            {trap.trap_id}
                                                        </span>
                                                        <span className="text-xs uppercase tracking-wider font-mono text-stone-400">
                                                            Category: {trap.category}
                                                        </span>
                                                    </div>
                                                    <span className="text-xs font-mono text-stone-500">
                                                        Applies to {trap.block_ids?.join(', ')}
                                                    </span>
                                                </div>

                                                <div className="grid md:grid-cols-2 gap-6">
                                                    {/* What Students Wrongly Write */}
                                                    <div className="p-5 rounded-2xl bg-red-950/20 border border-red-900/30 space-y-2.5">
                                                        <h4 className="text-xs font-bold uppercase tracking-wider text-red-400 flex items-center gap-1.5">
                                                            <span>✕ Common Mistake That Costs Marks:</span>
                                                        </h4>
                                                        <p className="text-base text-stone-200 font-serif leading-relaxed">
                                                            "{trap.mistake}"
                                                        </p>
                                                        <p className="text-xs text-red-300/80 pt-2 border-t border-red-900/20">
                                                            Why: {trap.why_it_costs_marks}
                                                        </p>
                                                    </div>

                                                    {/* What CBSE Marking Demands */}
                                                    <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-900/30 space-y-2.5">
                                                        <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                                                            <span>✓ The Exact High-Scoring Fix:</span>
                                                        </h4>
                                                        <p className="text-base text-stone-100 font-serif leading-relaxed">
                                                            {trap.fix}
                                                        </p>
                                                        <span className="text-xs text-emerald-400/80 font-mono block pt-2 border-t border-emerald-900/20">
                                                            Guarantees Full Marks on CBSE Rubric
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })()}

                                    {/* Prev & Next Trap Stepper */}
                                    <div className="flex items-center justify-between p-4 rounded-2xl bg-stone-900/70 border border-stone-800 shadow-xl">
                                        <button
                                            disabled={currentTrapIndex === 0}
                                            onClick={() => setCurrentTrapIndex(prev => Math.max(0, prev - 1))}
                                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-stone-800 hover:bg-stone-700 text-stone-200 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all active:scale-95 border border-stone-700"
                                        >
                                            <ChevronLeft size={16} />
                                            <span>Previous Trap</span>
                                        </button>

                                        <span className="text-xs font-mono text-stone-400">
                                            Trap {currentTrapIndex + 1} of {trapsList.length}
                                        </span>

                                        <button
                                            disabled={currentTrapIndex === trapsList.length - 1}
                                            onClick={() => setCurrentTrapIndex(prev => Math.min(trapsList.length - 1, prev + 1))}
                                            className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-amber-900 hover:bg-amber-800 text-amber-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all active:scale-95 shadow-md shadow-amber-950/50"
                                        >
                                            <span>Next Trap</span>
                                            <ChevronRight size={16} />
                                        </button>
                                    </div>
                                </div>
                            )}

                            {/* Sub-view: Scoring Power Words */}
                            {trapSubTab === 'scoring' && scoringTerms.length > 0 && (
                                <div className="space-y-4">
                                    <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                                        {scoringTerms.map((st, i) => (
                                            <div
                                                key={i}
                                                className="p-5 rounded-2xl bg-stone-900/40 border border-stone-800/80 hover:border-rose-500/40 transition-colors space-y-2.5"
                                            >
                                                <div className="flex items-center justify-between">
                                                    <span className="text-lg font-serif font-bold text-rose-200">{st.term}</span>
                                                    <span className="text-[10px] font-mono text-stone-600">#{i + 1}</span>
                                                </div>
                                                <p className="text-xs text-stone-400 leading-relaxed">{st.plain_meaning}</p>
                                                <div className="pt-2 border-t border-stone-800/60 text-xs text-stone-500">
                                                    <span className="text-stone-400 font-bold block mb-0.5">Use it for:</span>
                                                    <span>{st.use_it_for}</span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Sub-view: Tricky Lines */}
                            {trapSubTab === 'tricky' && trickyLines.length > 0 && (
                                <div className="space-y-4">
                                    {trickyLines.map((tl, i) => (
                                        <div key={i} className="p-6 rounded-3xl bg-stone-900/40 border border-stone-800/80 space-y-4">
                                            <span className="text-xs font-mono text-stone-500 uppercase">Lines {tl.line_start}–{tl.line_end}</span>
                                            <div className="p-4 rounded-xl bg-stone-950/60 border border-stone-800">
                                                <span className="text-[10px] font-mono text-rose-400 uppercase tracking-widest block mb-1">Original Poetic Phrasing</span>
                                                <p className="text-stone-200 font-serif italic text-lg">"{tl.original_quote}"</p>
                                            </div>
                                            <div className="p-4 rounded-xl bg-stone-900/80 border border-stone-800/90">
                                                <span className="text-[10px] font-mono text-emerald-400 uppercase tracking-widest block mb-1">Clear Plain English Meaning</span>
                                                <p className="text-stone-300 text-sm leading-relaxed">{tl.normal_english}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Sub-view: Poem Vocabulary */}
                            {trapSubTab === 'vocab' && vocabList.length > 0 && (
                                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-3.5">
                                    {vocabList.map((v, i) => (
                                        <div key={i} className="p-4 rounded-xl bg-stone-900/30 border border-stone-800/80 space-y-1">
                                            <div className="flex items-center justify-between">
                                                <span className="text-base font-serif font-bold text-stone-200">{v.word}</span>
                                                <span className="text-[11px] font-mono text-stone-500">Line {v.line_start}</span>
                                            </div>
                                            <p className="text-xs text-stone-400 leading-relaxed">{v.meaning}</p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </motion.div>
                    )}

                    {/* ======================================================== */}
                    {/* SECTION 4: EXAM BLUEPRINT & Q&A GUIDE (STEPPED QUESTIONS)*/}
                    {/* ======================================================== */}
                    {activeTab === 'exam' && (
                        <motion.div
                            key="exam-section"
                            variants={slideVariant}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            className="space-y-6"
                        >
                            {/* Paper Pattern & Marks Overview Banner */}
                            {examIntel.paper_pattern && (
                                <div className="grid md:grid-cols-3 gap-3">
                                    {examIntel.paper_pattern.map((pp, i) => (
                                        <div key={i} className="p-4 rounded-2xl bg-stone-900/40 border border-stone-800/80 flex items-center justify-between gap-3">
                                            <p className="text-xs text-stone-300">{pp.item}</p>
                                            <span className="text-xs font-bold font-mono text-emerald-400 bg-emerald-950/40 px-2 py-1 rounded border border-emerald-900/30 whitespace-nowrap">
                                                {pp.marks_stated}M
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Question Selector Pills */}
                            <div className="flex flex-wrap items-center justify-between gap-3 p-4 rounded-2xl bg-stone-900/40 border border-stone-800/80">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="text-xs font-mono uppercase tracking-widest text-stone-500">SELECT QUESTION:</span>
                                    {(isLuminaFormat ? answerGuide : legacyQuestions).map((q, idx) => (
                                        <button
                                            key={idx}
                                            onClick={() => setCurrentQuestionIndex(idx)}
                                            className={`px-3 py-1 rounded-xl text-xs font-mono transition-all cursor-pointer ${
                                                currentQuestionIndex === idx
                                                    ? 'bg-rose-900 text-rose-100 font-bold shadow-sm'
                                                    : 'bg-stone-900/80 text-stone-400 hover:text-stone-200 border border-stone-800'
                                            }`}
                                        >
                                            Q{idx + 1}: {isLuminaFormat ? q.question_type.replace(/_/g, ' ') : `Question ${idx + 1}`}
                                        </button>
                                    ))}
                                </div>
                                <span className="text-xs font-mono text-stone-500">
                                    Step-by-step model skeletons
                                </span>
                            </div>

                            {/* Active Question Card */}
                            {isLuminaFormat ? (
                                (() => {
                                    const ag = answerGuide[currentQuestionIndex] || answerGuide[0];
                                    return (
                                        <div className="p-6 sm:p-8 rounded-3xl bg-stone-900/60 border border-stone-800/90 shadow-2xl space-y-6">
                                            <div className="flex items-center justify-between pb-3 border-b border-stone-800">
                                                <span className="px-3 py-1 rounded-lg text-xs font-mono font-bold bg-rose-950/60 text-rose-300 border border-rose-800/40 uppercase">
                                                    {ag.question_type.replace(/_/g, ' ')}
                                                </span>
                                                <span className="text-xs text-stone-500 font-mono">
                                                    Question {currentQuestionIndex + 1} of {answerGuide.length}
                                                </span>
                                            </div>

                                            {/* What Examiner Demands */}
                                            <div className="space-y-1.5">
                                                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-400">What the Examiner Demands:</h4>
                                                <p className="text-base text-stone-200 leading-relaxed font-serif">{ag.examiner_wants}</p>
                                            </div>

                                            {/* Essential Marking Checklist */}
                                            {ag.marking_points && (
                                                <div className="p-4 rounded-2xl bg-stone-950/60 border border-stone-800 space-y-2">
                                                    <h5 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                                                        <Check size={14} /> Essential Marking Criteria Checklist:
                                                    </h5>
                                                    <div className="grid sm:grid-cols-2 gap-2 text-xs text-stone-300 pt-1">
                                                        {ag.marking_points.map((pt, pIdx) => (
                                                            <div key={pIdx} className="flex items-center gap-2">
                                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                                                                <span>{pt}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Model Answer Skeleton with Copy Button */}
                                            <div className="space-y-2 pt-2 border-t border-stone-800">
                                                <div className="flex items-center justify-between text-xs">
                                                    <span className="font-bold text-stone-400 uppercase tracking-wider">Model Board Answer Skeleton:</span>
                                                    <button
                                                        onClick={() => handleCopy(ag.answer_skeleton, `q-${currentQuestionIndex}`)}
                                                        className="flex items-center gap-1 text-rose-400 hover:text-rose-300 cursor-pointer font-mono text-xs"
                                                    >
                                                        {copiedSnippet === `q-${currentQuestionIndex}` ? <Check size={12} /> : <Copy size={12} />}
                                                        <span>{copiedSnippet === `q-${currentQuestionIndex}` ? 'Copied!' : 'Copy Model Answer'}</span>
                                                    </button>
                                                </div>
                                                <p className="text-base text-stone-200 font-serif leading-relaxed bg-stone-950/70 p-5 rounded-2xl border border-stone-800/90 italic">
                                                    "{ag.answer_skeleton}"
                                                </p>
                                            </div>
                                        </div>
                                    );
                                })()
                            ) : (
                                /* Legacy Question Display */
                                (() => {
                                    const q = legacyQuestions[currentQuestionIndex] || legacyQuestions[0];
                                    return (
                                        <div className="p-6 rounded-3xl bg-stone-900/60 border border-stone-800 space-y-4">
                                            <h4 className="text-lg font-serif font-bold text-stone-200">{q.question}</h4>
                                            {q.full_model_answer_120_to_150_words && (
                                                <p className="text-sm text-stone-300 font-serif leading-relaxed italic bg-stone-950/60 p-4 rounded-xl border border-stone-800">
                                                    "{q.full_model_answer_120_to_150_words}"
                                                </p>
                                            )}
                                        </div>
                                    );
                                })()
                            )}

                            {/* Prev & Next Question Stepper */}
                            <div className="flex items-center justify-between p-4 rounded-2xl bg-stone-900/70 border border-stone-800 shadow-xl">
                                <button
                                    disabled={currentQuestionIndex === 0}
                                    onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
                                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-stone-800 hover:bg-stone-700 text-stone-200 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all active:scale-95 border border-stone-700"
                                >
                                    <ChevronLeft size={16} />
                                    <span>Previous Question</span>
                                </button>

                                <span className="text-xs font-mono text-stone-400">
                                    Question {currentQuestionIndex + 1} of {(isLuminaFormat ? answerGuide : legacyQuestions).length}
                                </span>

                                <button
                                    disabled={currentQuestionIndex === (isLuminaFormat ? answerGuide.length : legacyQuestions.length) - 1}
                                    onClick={() => setCurrentQuestionIndex(prev => Math.min((isLuminaFormat ? answerGuide.length : legacyQuestions.length) - 1, prev + 1))}
                                    className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-rose-900 hover:bg-rose-800 text-rose-100 disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer transition-all active:scale-95 shadow-md shadow-rose-950/50"
                                >
                                    <span>Next Question</span>
                                    <ChevronRight size={16} />
                                </button>
                            </div>
                        </motion.div>
                    )}

                    {/* ======================================================== */}
                    {/* SECTION 5: 2-MINUTE EXPRESS REVISION SHEET               */}
                    {/* ======================================================== */}
                    {activeTab === 'revision' && (
                        <motion.div
                            key="revision-section"
                            variants={slideVariant}
                            initial="initial"
                            animate="animate"
                            exit="exit"
                            className="space-y-8"
                        >
                            {/* Banner */}
                            <div className="p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-rose-950/40 via-stone-900/60 to-stone-900/30 border border-rose-800/40 shadow-2xl space-y-3">
                                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold bg-rose-900/60 text-rose-200 border border-rose-700/50">
                                    <Clock size={12} /> 2-MINUTE PRE-EXAM MEMORY ANCHOR
                                </div>
                                <h2 className="text-2xl sm:text-3xl font-serif font-bold text-stone-100">
                                    Essential Review Before Entering The Exam Hall
                                </h2>
                                <p className="text-sm text-stone-300 leading-relaxed max-w-3xl">
                                    "{revisionSheet.theme_one_line || themeData.central_theme || legacyTheme.board_ready_theme_line}"
                                </p>
                            </div>

                            {/* 4 Block Bullet Points */}
                            {revisionSheet.block_one_liners && (
                                <div className="space-y-3">
                                    <h3 className="text-xs font-mono uppercase tracking-widest text-stone-400">
                                        4 THOUGHT BLOCKS AT A GLANCE
                                    </h3>
                                    <div className="grid sm:grid-cols-2 gap-3">
                                        {revisionSheet.block_one_liners.map((item) => (
                                            <div key={item.block_id} className="p-4 rounded-2xl bg-stone-900/50 border border-stone-800 flex items-start gap-3">
                                                <span className="font-mono text-xs font-bold text-rose-300 bg-rose-950/60 px-2 py-0.5 rounded border border-rose-900/40">
                                                    {item.block_id}
                                                </span>
                                                <p className="text-sm text-stone-200 font-serif leading-relaxed">
                                                    {item.line}
                                                </p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Must Not Forget List */}
                            {revisionSheet.must_not_forget && (
                                <div className="p-6 rounded-3xl bg-amber-950/15 border border-amber-900/30 space-y-3">
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                                        <AlertTriangle size={14} />
                                        5 Fatal Points You Must NOT Forget in the Exam
                                    </h3>
                                    <ul className="space-y-2 text-sm text-stone-300">
                                        {revisionSheet.must_not_forget.map((item, idx) => (
                                            <li key={idx} className="flex items-start gap-2.5">
                                                <span className="text-amber-400 font-bold">•</span>
                                                <span className="leading-relaxed">{item}</span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}

                            {/* Devices Cheat Sheet */}
                            {revisionSheet.devices_to_remember && (
                                <div className="space-y-3">
                                    <h3 className="text-xs font-mono uppercase tracking-widest text-stone-400">
                                        POETIC DEVICES QUICK REFERENCE
                                    </h3>
                                    <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
                                        {revisionSheet.devices_to_remember.map((d, idx) => (
                                            <div key={idx} className="p-3.5 rounded-xl bg-stone-900/40 border border-stone-800 space-y-1">
                                                <span className="text-xs font-mono font-bold text-indigo-300 uppercase">{d.device_type}</span>
                                                <p className="text-sm font-serif italic text-stone-200">"{d.anchor_quote}"</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    )}

                </AnimatePresence>
            </main>

            {/* ── MOBILE TOUCH-FRIENDLY BOTTOM DOCK (Zero Horizontal Scroll) ── */}
            <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0c0a09]/95 border-t border-stone-800/80 backdrop-blur-2xl">
                <div className="flex items-center justify-around px-2 py-2 max-w-md mx-auto">
                    {navTabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => {
                                    setActiveTab(tab.id);
                                    window.scrollTo({ top: 100, behavior: 'smooth' });
                                }}
                                className={`flex flex-col items-center gap-1 py-1 px-2 rounded-xl transition-all min-w-[50px] cursor-pointer active:scale-95 ${
                                    isActive ? 'text-rose-400' : 'text-stone-500 hover:text-stone-300'
                                }`}
                            >
                                <div className={`p-1.5 rounded-lg transition-colors ${
                                    isActive ? 'bg-rose-950/60 border border-rose-500/30' : ''
                                }`}>
                                    <Icon size={17} strokeWidth={isActive ? 2.2 : 1.6} />
                                </div>
                                <span className="text-[10px] font-medium tracking-tight">
                                    {tab.id === 'study' ? 'Poem' : tab.id === 'devices' ? 'Devices' : tab.id === 'traps' ? 'Traps' : tab.id === 'exam' ? 'Q&A' : 'Revision'}
                                </span>
                            </button>
                        );
                    })}
                </div>
            </nav>

        </div>
    );
};

export default EnglishPoemRenderer;
