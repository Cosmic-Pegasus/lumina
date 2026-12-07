import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BlockMath, InlineMath } from 'react-katex';
import 'katex/dist/katex.min.css';
import { renderTextWithLatex } from '../utils/latexRenderer';
import { BulletListText } from './Chemistry/FormatText';
import { deduplicateFormulas } from '../utils/formulaUtils';
import {
    Search,
    X,
    Copy,
    Check,
    Star,
    Flame,
    Sparkles,
    AlertTriangle,
    Layers,
    BookOpen,
    Grid,
    List,
    ChevronDown,
    ChevronUp,
    Info,
    Compass,
    ChevronLeft,
    ChevronRight,
    SquareStack
} from 'lucide-react';

/**
 * Modern Award-Winning Formula Deck for Physics & STEM chapters
 * Features:
 * - 100% Deduplication guarantee
 * - Real-time smart search across labels, LaTeX, variables, and descriptions
 * - Board Exam Yield filters (High, Medium, Foundation, Traps, Starred)
 * - Grid & Compact Cheat Sheet view modes
 * - Interactive variable registry ledger
 * - One-click LaTeX clipboard copy with haptic feedback
 * - LocalStorage-persisted Starred/Bookmark revision deck
 * - Common Board Trap Radar
 */
function FormulaSheet({ formulas = [], chapterName = '' }) {
    // 1. Guaranteed Deduplication
    const cleanFormulas = useMemo(() => deduplicateFormulas(formulas), [formulas]);

    // UI & Filter States
    const [searchQuery, setSearchQuery] = useState('');
    const [activeFilter, setActiveFilter] = useState('ALL'); // 'ALL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'TRAPS' | 'STARRED'
    const [viewMode, setViewMode] = useState('deck'); // 'deck' | 'grid' | 'compact'
    const [copiedId, setCopiedId] = useState(null);
    const [expandedIds, setExpandedIds] = useState(new Set());
    
    // Deck State
    const [currentIndex, setCurrentIndex] = useState(0);

    // Starred/Bookmarks stored in localStorage
    const storageKey = `lumina_starred_formulas_${chapterName ? chapterName.toLowerCase().replace(/[^a-z0-9]/g, '') : 'global'}`;
    const [starredIds, setStarredIds] = useState(() => {
        try {
            const saved = localStorage.getItem(storageKey);
            return saved ? new Set(JSON.parse(saved)) : new Set();
        } catch {
            return new Set();
        }
    });

    const toggleStar = (id) => {
        setStarredIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            try {
                localStorage.setItem(storageKey, JSON.stringify([...next]));
            } catch (e) {
                console.error(e);
            }
            return next;
        });
    };

    const toggleExpand = (id) => {
        setExpandedIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    };

    const handleCopy = (latex, id) => {
        if (!latex) return;
        navigator.clipboard.writeText(latex);
        setCopiedId(id);
        setTimeout(() => setCopiedId(null), 1800);
    };

    // Calculate Counts for Filter Chips
    const counts = useMemo(() => {
        let high = 0;
        let medium = 0;
        let low = 0;
        let traps = 0;
        let starred = 0;

        cleanFormulas.forEach((f, idx) => {
            const id = f.label || `f_${idx}`;
            if (f.board_frequency === 'HIGH') high++;
            else if (f.board_frequency === 'MEDIUM') medium++;
            else low++;

            if (f.common_error) traps++;
            if (starredIds.has(id)) starred++;
        });

        return { total: cleanFormulas.length, high, medium, low, traps, starred };
    }, [cleanFormulas, starredIds]);

    // Filtered List
    const filteredFormulas = useMemo(() => {
        let list = cleanFormulas;

        // Apply Category/Frequency Filter
        if (activeFilter === 'HIGH') {
            list = list.filter((f) => f.board_frequency === 'HIGH');
        } else if (activeFilter === 'MEDIUM') {
            list = list.filter((f) => f.board_frequency === 'MEDIUM');
        } else if (activeFilter === 'LOW') {
            list = list.filter((f) => !f.board_frequency || f.board_frequency === 'LOW');
        } else if (activeFilter === 'TRAPS') {
            list = list.filter((f) => Boolean(f.common_error));
        } else if (activeFilter === 'STARRED') {
            list = list.filter((f, idx) => starredIds.has(f.label || `f_${idx}`));
        }

        // Apply Search Query
        if (searchQuery.trim()) {
            const q = searchQuery.toLowerCase().trim();
            list = list.filter((f) => {
                const inLabel = (f.label || '').toLowerCase().includes(q);
                const inLatex = (f.latex || '').toLowerCase().includes(q);
                const inDesc = (f.description || '').toLowerCase().includes(q);
                const inUnit = (f.si_unit_of_result || '').toLowerCase().includes(q);
                const inUseCase = (f.use_case || '').toLowerCase().includes(q);
                const inVariables = (f.variables || []).some(
                    (v) =>
                        (v.symbol || '').toLowerCase().includes(q) ||
                        (v.name || '').toLowerCase().includes(q) ||
                        (v.unit || '').toLowerCase().includes(q)
                );
                return inLabel || inLatex || inDesc || inUnit || inUseCase || inVariables;
            });
        }

        return list;
    }, [cleanFormulas, activeFilter, searchQuery, starredIds]);

    // Reset deck index when formulas change
    useEffect(() => {
        setCurrentIndex(0);
    }, [filteredFormulas]);

    if (!cleanFormulas || cleanFormulas.length === 0) {
        return (
            <div className="text-center py-20 bg-[#0f0f15]/80 border border-white/5 rounded-3xl backdrop-blur-xl">
                <Compass className="w-12 h-12 mx-auto text-cyan-400/40 mb-3 animate-pulse" />
                <h3 className="text-lg font-semibold text-white/80">No Formulas Configured</h3>
                <p className="text-sm text-stone-400 mt-1">Formula cards for this chapter are currently in synthesis.</p>
            </div>
        );
    }

    return (
        <div className="w-full space-y-8 animate-fade-in">
            {/* ── Top Dashboard Control Header ── */}
            <div className="bg-gradient-to-br from-[#12131c] via-[#0d0e15] to-[#0a0a0f] border border-white/10 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl relative overflow-hidden">
                {/* Ambient glow accent */}
                <div className="absolute top-0 right-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none -mr-32 -mt-32" />
                <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

                <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-widest bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                                NCERT Master Formula Deck
                            </span>
                            <span className="text-xs text-stone-400 font-medium">
                                • {cleanFormulas.length} Unique Equations
                            </span>
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                            {chapterName || 'Physics Formula Laboratory'}
                        </h2>
                        <p className="text-xs sm:text-sm text-stone-400 mt-1 max-w-2xl leading-relaxed">
                            Complete equation repository with variable constraints, SI units, direct execution use-cases, and fatal board exam pitfalls.
                        </p>
                    </div>

                    {/* Quick Stats Counter Chips */}
                    <div className="flex flex-wrap items-center gap-2.5">
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs">
                            <Flame className="w-3.5 h-3.5 text-rose-400" />
                            <span className="text-stone-400">High Yield:</span>
                            <span className="text-white font-bold">{counts.high}</span>
                        </div>
                        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs">
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                            <span className="text-stone-400">Traps:</span>
                            <span className="text-white font-bold">{counts.traps}</span>
                        </div>
                        {counts.starred > 0 && (
                            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 font-medium">
                                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                                <span>{counts.starred} Starred</span>
                            </div>
                        )}
                    </div>
                </div>

                {/* ── Search Bar & Filter Controls ── */}
                <div className="relative z-10 mt-6 pt-6 border-t border-white/5 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
                    {/* Search Field */}
                    <div className="relative flex-1 max-w-md">
                        <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
                        <input
                            type="text"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            placeholder="Search formulas by name, variable symbol, unit..."
                            className="w-full pl-10 pr-9 py-2.5 rounded-xl bg-black/40 border border-white/10 text-stone-100 text-xs sm:text-sm placeholder:text-stone-500 focus:outline-none focus:border-cyan-500/50 focus:ring-2 focus:ring-cyan-500/20 transition-all shadow-inner"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white transition-colors p-0.5"
                                title="Clear search"
                            >
                                <X className="w-3.5 h-3.5" />
                            </button>
                        )}
                    </div>

                    {/* Filter Pills */}
                    <div className="flex flex-wrap items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
                        {[
                            { id: 'ALL', label: `All (${counts.total})` },
                            { id: 'HIGH', label: `🔥 High Yield (${counts.high})` },
                            { id: 'MEDIUM', label: `⚡ Core Exam (${counts.medium})` },
                            { id: 'TRAPS', label: `⚠️ Traps (${counts.traps})` },
                            { id: 'STARRED', label: `⭐ Starred (${counts.starred})` },
                        ].map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveFilter(tab.id)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 border ${
                                    activeFilter === tab.id
                                        ? 'bg-cyan-500 text-stone-950 font-bold border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.35)]'
                                        : 'bg-white/5 text-stone-300 border-white/5 hover:bg-white/10 hover:text-white'
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* View Mode Switcher */}
                    <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-white/10 shrink-0 self-end lg:self-auto">
                        <button
                            onClick={() => setViewMode('deck')}
                            className={`p-2 rounded-lg text-xs flex items-center gap-1.5 transition-all ${
                                viewMode === 'deck'
                                    ? 'bg-white/10 text-cyan-300 shadow-sm font-semibold'
                                    : 'text-stone-400 hover:text-white'
                            }`}
                            title="Focus Deck View"
                        >
                            <SquareStack className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Deck</span>
                        </button>
                        <button
                            onClick={() => setViewMode('grid')}
                            className={`p-2 rounded-lg text-xs flex items-center gap-1.5 transition-all ${
                                viewMode === 'grid'
                                    ? 'bg-white/10 text-cyan-300 shadow-sm font-semibold'
                                    : 'text-stone-400 hover:text-white'
                            }`}
                            title="Grid Card View"
                        >
                            <Grid className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Grid</span>
                        </button>
                        <button
                            onClick={() => setViewMode('compact')}
                            className={`p-2 rounded-lg text-xs flex items-center gap-1.5 transition-all ${
                                viewMode === 'compact'
                                    ? 'bg-white/10 text-cyan-300 shadow-sm font-semibold'
                                    : 'text-stone-400 hover:text-white'
                            }`}
                            title="Compact Cheat Sheet View"
                        >
                            <List className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Cheat Sheet</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* ── Empty Filter State ── */}
            {filteredFormulas.length === 0 && (
                <div className="p-12 text-center bg-[#101017]/60 border border-dashed border-white/10 rounded-3xl animate-fade-in">
                    <Search className="w-10 h-10 mx-auto text-stone-500 mb-3 opacity-40" />
                    <h4 className="text-base font-medium text-white/80">No formulas match your criteria</h4>
                    <p className="text-xs text-stone-400 mt-1 max-w-sm mx-auto">
                        Try modifying your search term or clearing the active filter to view all equations.
                    </p>
                    <button
                        onClick={() => {
                            setSearchQuery('');
                            setActiveFilter('ALL');
                        }}
                        className="mt-4 px-4 py-2 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-xs font-semibold text-white transition-all"
                    >
                        Reset All Filters
                    </button>
                </div>
            )}

            {/* ── Form View 0: Deck Mode ── */}
            {viewMode === 'deck' && filteredFormulas.length > 0 && (
                <div className="relative w-full max-w-3xl mx-auto flex flex-col items-center justify-center">
                    <div className="relative w-full perspective-1000">
                        <AnimatePresence initial={false}>
                            {filteredFormulas.map((item, index) => {
                                const offset = index - currentIndex;
                                if (offset < 0 || offset > 2) return null;

                                const formulaId = item.label || `formula_${index}`;
                                const isStarred = starredIds.has(formulaId);
                                const isCopied = copiedId === formulaId;
                                const isHighYield = item.board_frequency === 'HIGH';
                                const isMediumYield = item.board_frequency === 'MEDIUM';

                                return (
                                    <motion.div
                                        key={formulaId}
                                        initial={{ opacity: 0, scale: 0.9, y: 40, rotateX: 10, position: 'absolute' }}
                                        animate={{ 
                                            opacity: 1 - offset * 0.35, 
                                            scale: 1 - offset * 0.05,
                                            y: offset * 35,
                                            rotateX: offset === 0 ? 0 : 5,
                                            zIndex: 10 - offset
                                        }}
                                        exit={{ opacity: 0, scale: 0.9, x: -300, rotateZ: -5, position: 'absolute' }}
                                        transition={{ duration: 0.5, type: "spring", stiffness: 260, damping: 25 }}
                                        className={`${offset === 0 ? 'relative h-auto' : 'absolute top-0 left-0 right-0 h-full overflow-hidden'} w-full rounded-[2rem] border shadow-2xl flex flex-col justify-between ${
                                            isHighYield
                                                ? 'bg-gradient-to-b from-[#15111a]/95 via-[#0e0e16]/95 to-[#09090f]/95 border-rose-500/30 shadow-[0_0_60px_rgba(244,63,94,0.15)]'
                                                : isMediumYield
                                                ? 'bg-gradient-to-b from-[#161311]/95 via-[#0e0e16]/95 to-[#09090f]/95 border-amber-500/30 shadow-[0_0_60px_rgba(245,158,11,0.15)]'
                                                : 'bg-gradient-to-b from-[#11141c]/95 via-[#0e0e16]/95 to-[#09090f]/95 border-cyan-500/30 shadow-[0_0_60px_rgba(6,182,212,0.15)]'
                                        }`}
                                        style={{
                                            transformOrigin: "top center",
                                            backdropFilter: "blur(20px)",
                                        }}
                                        drag={offset === 0 ? "x" : false}
                                        dragConstraints={{ left: 0, right: 0 }}
                                        dragElastic={0.7}
                                        onDragEnd={(e, { offset: dragOffset }) => {
                                            const swipe = dragOffset.x;
                                            if (swipe < -80 && currentIndex < filteredFormulas.length - 1) {
                                                setCurrentIndex(prev => prev + 1);
                                            } else if (swipe > 80 && currentIndex > 0) {
                                                setCurrentIndex(prev => prev - 1);
                                            }
                                        }}
                                    >
                                        <div className="absolute inset-0 bg-white/5 pointer-events-none" />
                                        
                                        {/* Top Ambient Aura Line */}
                                        <div
                                            className={`h-1.5 w-full shrink-0 ${
                                                isHighYield
                                                    ? 'bg-gradient-to-r from-rose-500 via-pink-500 to-transparent'
                                                    : isMediumYield
                                                    ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-transparent'
                                                    : 'bg-gradient-to-r from-cyan-500 via-blue-500 to-transparent'
                                            }`}
                                        />

                                        <div className="w-full">
                                            <div className="p-8 sm:p-10 space-y-8 flex-1 flex flex-col relative z-10">
                                                {/* Card Header */}
                                                <div className="flex items-start justify-between gap-4">
                                                    <div className="space-y-2 flex-1 min-w-0">
                                                        <div className="flex items-center gap-3 flex-wrap">
                                                            <span className="font-mono text-xs font-bold text-white/50 uppercase bg-white/5 px-2.5 py-1 rounded border border-white/5">
                                                                #{String(index + 1).padStart(2, '0')}
                                                            </span>
                                                            {item.board_frequency && (
                                                                <span
                                                                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                                                        isHighYield
                                                                            ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                                                                            : isMediumYield
                                                                            ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                                                            : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                                                                    }`}
                                                                >
                                                                    {isHighYield && <Flame className="w-3.5 h-3.5 text-rose-400" />}
                                                                    {isMediumYield && <Sparkles className="w-3.5 h-3.5 text-amber-400" />}
                                                                    {item.board_frequency} FREQUENCY
                                                                </span>
                                                            )}
                                                            {item.use_case && (
                                                                <span className="text-[10px] font-medium text-stone-300 bg-white/10 px-2.5 py-1 rounded border border-white/10">
                                                                    {item.use_case}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight drop-shadow-md pr-2">
                                                            {item.label || 'Equation Model'}
                                                        </h3>
                                                    </div>

                                                    {/* Actions */}
                                                    <div className="flex flex-col items-center gap-2 shrink-0 bg-black/40 p-1.5 rounded-2xl border border-white/5">
                                                        <button
                                                            onClick={() => toggleStar(formulaId)}
                                                            className={`p-3 rounded-xl transition-all duration-200 ${
                                                                isStarred
                                                                    ? 'bg-amber-500/20 text-amber-400'
                                                                    : 'text-stone-400 hover:text-white hover:bg-white/10'
                                                            }`}
                                                            title={isStarred ? 'Remove from Starred' : 'Add to Starred'}
                                                        >
                                                            <Star className={`w-5 h-5 ${isStarred ? 'fill-amber-400' : ''}`} />
                                                        </button>
                                                        <div className="w-full h-px bg-white/10" />
                                                        <button
                                                            onClick={() => handleCopy(item.latex, formulaId)}
                                                            className={`p-3 rounded-xl transition-all duration-200 ${
                                                                isCopied
                                                                    ? 'bg-emerald-500/20 text-emerald-400'
                                                                    : 'text-stone-400 hover:text-white hover:bg-white/10'
                                                            }`}
                                                            title="Copy LaTeX Formula"
                                                        >
                                                            {isCopied ? <Check className="w-5 h-5" /> : <Copy className="w-5 h-5" />}
                                                        </button>
                                                    </div>
                                                </div>

                                                {/* Mathematical Pedestal */}
                                                <div className="relative rounded-3xl bg-black/80 border border-white/10 p-8 sm:p-12 shadow-[inset_0_0_40px_rgba(0,0,0,0.8)] text-center overflow-x-auto custom-scrollbar group/pedestal">
                                                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-cyan-500/20 blur-[80px] pointer-events-none rounded-full transition-opacity group-hover/pedestal:opacity-70" />
                                                    
                                                    <div className="relative z-10 py-2 text-cyan-50 flex items-center justify-center min-h-[80px] text-2xl sm:text-3xl lg:text-4xl">
                                                        <BlockMath math={item.latex} />
                                                    </div>

                                                    {item.si_unit_of_result && (
                                                        <div className="relative z-10 mt-6 pt-4 border-t border-white/5 flex items-center justify-center gap-3 text-sm text-stone-400">
                                                            <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                                                                Resulting Unit:
                                                            </span>
                                                            <span className="font-mono text-cyan-300 bg-cyan-950/80 px-3 py-1 rounded-lg border border-cyan-800/50 text-xs font-bold shadow-[0_0_15px_rgba(6,182,212,0.2)]">
                                                                {renderTextWithLatex(item.si_unit_of_result)}
                                                            </span>
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Description */}
                                                {item.description && (
                                                    <div className="text-sm sm:text-base text-stone-300 leading-relaxed font-light px-2">
                                                        <BulletListText bulletColor="cyan">{item.description}</BulletListText>
                                                    </div>
                                                )}

                                                {/* Conditions */}
                                                {item.conditions && item.conditions.length > 0 && (
                                                    <div className="p-4 bg-white/[0.02] border border-white/5 rounded-2xl space-y-2">
                                                        <span className="text-[11px] uppercase font-bold text-cyan-400 tracking-wider flex items-center gap-2">
                                                            <Info className="w-4 h-4 text-cyan-400" />
                                                            Conditions for Validity
                                                        </span>
                                                        <ul className="space-y-1.5 text-sm text-stone-300 pl-1">
                                                            {item.conditions.map((cond, cIdx) => (
                                                                <li key={cIdx} className="flex items-start gap-2.5">
                                                                    <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-2 shrink-0 shadow-[0_0_8px_rgba(6,182,212,0.8)]" />
                                                                    <span>{renderTextWithLatex(cond)}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}

                                                {/* Variables */}
                                                {item.variables && item.variables.length > 0 && (
                                                    <div className="space-y-3 pt-2">
                                                        <div className="flex items-center justify-between px-1">
                                                            <span className="text-[11px] uppercase font-bold text-stone-400 tracking-wider flex items-center gap-2">
                                                                <Layers className="w-4 h-4 text-stone-400" />
                                                                Variable Registry
                                                            </span>
                                                            <span className="text-xs text-stone-500 font-mono">
                                                                {item.variables.length} parameters
                                                            </span>
                                                        </div>

                                                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                                                            {item.variables.map((v, vIdx) => (
                                                                <div
                                                                    key={vIdx}
                                                                    className="p-3.5 rounded-2xl bg-white/[0.02] hover:bg-white/[0.05] border border-white/5 transition-colors flex flex-col justify-between gap-1.5 group/var shadow-inner"
                                                                >
                                                                    <div className="flex items-center justify-between gap-2">
                                                                        <div className="flex items-center gap-2.5">
                                                                            <span className="font-mono text-cyan-300 font-bold bg-cyan-950/60 px-2.5 py-1 rounded-lg text-sm border border-cyan-800/40 group-hover/var:shadow-[0_0_10px_rgba(6,182,212,0.3)] transition-all">
                                                                                <InlineMath math={v.symbol} />
                                                                            </span>
                                                                            <span className="text-white/90 text-sm font-semibold leading-tight">
                                                                                {v.name}
                                                                            </span>
                                                                        </div>
                                                                        {v.unit && (
                                                                            <span className="text-[10px] font-mono text-stone-400 bg-black/60 px-2 py-1 rounded-md border border-white/10 shrink-0">
                                                                                {renderTextWithLatex(v.unit)}
                                                                            </span>
                                                                        )}
                                                                    </div>
                                                                    {v.note && (
                                                                        <p className="text-xs text-stone-400 pl-1 mt-1 italic leading-relaxed">
                                                                            {renderTextWithLatex(v.note)}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {/* Trap Radar */}
                                                {item.common_error && (
                                                    <div className="mt-4 pt-4 border-t border-white/5 pb-6">
                                                        <div className="p-5 bg-amber-500/[0.05] border border-amber-500/20 rounded-2xl flex items-start gap-4 shadow-[inset_0_0_20px_rgba(245,158,11,0.05)]">
                                                            <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 shrink-0 mt-0.5 shadow-[0_0_15px_rgba(245,158,11,0.2)]">
                                                                <AlertTriangle className="w-5 h-5" />
                                                            </div>
                                                            <div className="space-y-1.5 flex-1">
                                                                <span className="block text-xs font-bold text-amber-400 uppercase tracking-wider">
                                                                    Board Exam Trap Warning
                                                                </span>
                                                                <div className="text-sm text-amber-200/90 leading-relaxed font-medium">
                                                                    <BulletListText bulletColor="amber">{item.common_error}</BulletListText>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </AnimatePresence>
                    </div>

                    {/* Deck Controls */}
                    <div className="flex items-center justify-center gap-6 mt-8 sm:mt-10 relative z-20">
                        <button 
                            onClick={() => setCurrentIndex(prev => Math.max(0, prev - 1))}
                            disabled={currentIndex === 0}
                            className="p-4 sm:p-5 rounded-full bg-white/5 hover:bg-white/15 disabled:opacity-20 disabled:cursor-not-allowed transition-all shadow-lg backdrop-blur-md border border-white/10 hover:scale-105 active:scale-95"
                            title="Previous (or Swipe Right)"
                        >
                            <ChevronLeft className="w-6 h-6 text-stone-300" />
                        </button>
                        
                        <div className="flex flex-col items-center min-w-[80px]">
                            <span className="text-white font-black text-2xl drop-shadow-md">{currentIndex + 1}</span>
                            <span className="text-stone-500 font-mono text-[10px] uppercase tracking-widest font-bold">of {filteredFormulas.length}</span>
                        </div>

                        <button 
                            onClick={() => setCurrentIndex(prev => Math.min(filteredFormulas.length - 1, prev + 1))}
                            disabled={currentIndex === filteredFormulas.length - 1}
                            className="p-4 sm:p-5 rounded-full bg-cyan-500/20 text-cyan-400 hover:bg-cyan-500/30 disabled:opacity-20 disabled:cursor-not-allowed transition-all shadow-[0_0_20px_rgba(6,182,212,0.2)] hover:shadow-[0_0_30px_rgba(6,182,212,0.4)] backdrop-blur-md border border-cyan-500/40 hover:scale-105 active:scale-95"
                            title="Next (or Swipe Left)"
                        >
                            <ChevronRight className="w-6 h-6" />
                        </button>
                    </div>
                </div>
            )}

            {/* ── Form View 1: Card Grid Mode ── */}
            {viewMode === 'grid' && filteredFormulas.length > 0 && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {filteredFormulas.map((item, index) => {
                        const formulaId = item.label || `formula_${index}`;
                        const isStarred = starredIds.has(formulaId);
                        const isCopied = copiedId === formulaId;
                        const isHighYield = item.board_frequency === 'HIGH';
                        const isMediumYield = item.board_frequency === 'MEDIUM';

                        return (
                            <motion.div
                                key={formulaId}
                                initial={{ opacity: 0, y: 15 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.25, delay: Math.min(index * 0.03, 0.3) }}
                                className={`group relative rounded-3xl overflow-hidden border transition-all duration-300 shadow-xl flex flex-col justify-between ${
                                    isHighYield
                                        ? 'bg-gradient-to-b from-[#15111a]/95 via-[#0e0e16]/95 to-[#09090f]/95 border-rose-500/20 hover:border-rose-500/40 hover:shadow-[0_0_35px_rgba(244,63,94,0.12)]'
                                        : isMediumYield
                                        ? 'bg-gradient-to-b from-[#161311]/95 via-[#0e0e16]/95 to-[#09090f]/95 border-amber-500/20 hover:border-amber-500/40 hover:shadow-[0_0_35px_rgba(245,158,11,0.12)]'
                                        : 'bg-gradient-to-b from-[#11141c]/95 via-[#0e0e16]/95 to-[#09090f]/95 border-cyan-500/20 hover:border-cyan-500/40 hover:shadow-[0_0_35px_rgba(6,182,212,0.12)]'
                                }`}
                            >
                                {/* Top Ambient Aura Line */}
                                <div
                                    className={`h-1 w-full ${
                                        isHighYield
                                            ? 'bg-gradient-to-r from-rose-500 via-pink-500 to-transparent'
                                            : isMediumYield
                                            ? 'bg-gradient-to-r from-amber-500 via-orange-500 to-transparent'
                                            : 'bg-gradient-to-r from-cyan-500 via-blue-500 to-transparent'
                                    }`}
                                />

                                <div className="p-6 sm:p-7 space-y-6 flex-1 flex flex-col">
                                    {/* ── Card Header: Label, Badges & Actions ── */}
                                    <div className="flex items-start justify-between gap-3">
                                        <div className="space-y-1.5 flex-1 min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="font-mono text-[10px] font-bold text-white/40 uppercase bg-white/5 px-2 py-0.5 rounded border border-white/5">
                                                    #{String(index + 1).padStart(2, '0')}
                                                </span>
                                                {item.board_frequency && (
                                                    <span
                                                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${
                                                            isHighYield
                                                                ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
                                                                : isMediumYield
                                                                ? 'bg-amber-500/15 text-amber-300 border-amber-500/30'
                                                                : 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30'
                                                        }`}
                                                    >
                                                        {isHighYield && <Flame className="w-3 h-3 text-rose-400" />}
                                                        {isMediumYield && <Sparkles className="w-3 h-3 text-amber-400" />}
                                                        {item.board_frequency} FREQUENCY
                                                    </span>
                                                )}
                                                {item.use_case && (
                                                    <span className="text-[10px] font-medium text-stone-400 bg-white/5 px-2 py-0.5 rounded border border-white/5">
                                                        {item.use_case}
                                                    </span>
                                                )}
                                            </div>
                                            <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight group-hover:text-cyan-200 transition-colors">
                                                {item.label || 'Equation Model'}
                                            </h3>
                                        </div>

                                        {/* Action Buttons: Star & Copy */}
                                        <div className="flex items-center gap-1.5 shrink-0 bg-black/40 p-1 rounded-xl border border-white/5">
                                            <button
                                                onClick={() => toggleStar(formulaId)}
                                                className={`p-2 rounded-lg transition-all duration-200 ${
                                                    isStarred
                                                        ? 'bg-amber-500/20 text-amber-400'
                                                        : 'text-stone-400 hover:text-white hover:bg-white/10'
                                                }`}
                                                title={isStarred ? 'Remove from Starred' : 'Add to Starred'}
                                            >
                                                <Star className={`w-4 h-4 ${isStarred ? 'fill-amber-400' : ''}`} />
                                            </button>

                                            <button
                                                onClick={() => handleCopy(item.latex, formulaId)}
                                                className={`p-2 rounded-lg transition-all duration-200 flex items-center gap-1 ${
                                                    isCopied
                                                        ? 'bg-emerald-500/20 text-emerald-400'
                                                        : 'text-stone-400 hover:text-white hover:bg-white/10'
                                                }`}
                                                title="Copy LaTeX Formula"
                                            >
                                                {isCopied ? (
                                                    <>
                                                        <Check className="w-4 h-4 text-emerald-400" />
                                                        <span className="text-[10px] font-bold pr-1">Copied</span>
                                                    </>
                                                ) : (
                                                    <Copy className="w-4 h-4" />
                                                )}
                                            </button>
                                        </div>
                                    </div>

                                    {/* ── Mathematical Pedestal Stage ── */}
                                    <div className="relative rounded-2xl bg-black/60 border border-white/5 p-6 shadow-inner text-center overflow-x-auto scrollbar-thin scrollbar-thumb-white/10">
                                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-500/5 to-transparent pointer-events-none" />

                                        <div className="relative z-10 py-1 text-cyan-100 flex items-center justify-center min-h-[56px] text-lg sm:text-xl">
                                            <BlockMath math={item.latex} />
                                        </div>

                                        {/* Bottom Pedestal Meta Strip */}
                                        {item.si_unit_of_result && (
                                            <div className="relative z-10 mt-3 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-stone-400">
                                                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                                                    Resulting Metric Unit:
                                                </span>
                                                <span className="font-mono text-cyan-300 bg-cyan-950/60 px-2.5 py-0.5 rounded-md border border-cyan-800/40 text-[11px] font-bold">
                                                    {renderTextWithLatex(item.si_unit_of_result)}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* ── Description / Physical Context ── */}
                                    {item.description && (
                                        <div className="text-xs sm:text-sm text-stone-300 leading-relaxed font-light">
                                            <BulletListText bulletColor="cyan">{item.description}</BulletListText>
                                        </div>
                                    )}

                                    {/* ── Conditions for Validity ── */}
                                    {item.conditions && item.conditions.length > 0 && (
                                        <div className="p-3.5 bg-white/[0.02] border border-white/5 rounded-xl space-y-1.5">
                                            <span className="text-[10px] uppercase font-bold text-cyan-400 tracking-wider flex items-center gap-1.5">
                                                <Info className="w-3 h-3 text-cyan-400" />
                                                Conditions for Validity
                                            </span>
                                            <ul className="space-y-1 text-xs text-stone-300">
                                                {item.conditions.map((cond, cIdx) => (
                                                    <li key={cIdx} className="flex items-start gap-2">
                                                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 mt-1.5 shrink-0" />
                                                        <span>{renderTextWithLatex(cond)}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )}

                                    {/* ── Interactive Variables & Parameter Matrix ── */}
                                    {item.variables && item.variables.length > 0 && (
                                        <div className="space-y-2.5 pt-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider flex items-center gap-1.5">
                                                    <Layers className="w-3 h-3 text-stone-400" />
                                                    Variable Registry & SI Units
                                                </span>
                                                <span className="text-[10px] text-stone-500 font-mono">
                                                    {item.variables.length} parameters
                                                </span>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                {item.variables.map((v, vIdx) => (
                                                    <div
                                                        key={vIdx}
                                                        className="p-3 rounded-xl bg-white/[0.02] hover:bg-white/[0.04] border border-white/5 transition-colors flex flex-col justify-between gap-1 group/var"
                                                    >
                                                        <div className="flex items-center justify-between gap-2">
                                                            <div className="flex items-center gap-2">
                                                                <span className="font-mono text-cyan-300 font-bold bg-cyan-950/40 px-2 py-0.5 rounded text-xs border border-cyan-800/30">
                                                                    <InlineMath math={v.symbol} />
                                                                </span>
                                                                <span className="text-white/90 text-xs font-semibold leading-tight">
                                                                    {v.name}
                                                                </span>
                                                            </div>
                                                            {v.unit && (
                                                                <span className="text-[10px] font-mono text-stone-400 bg-black/40 px-1.5 py-0.5 rounded border border-white/5 shrink-0">
                                                                    {renderTextWithLatex(v.unit)}
                                                                </span>
                                                            )}
                                                        </div>
                                                        {v.note && (
                                                            <p className="text-[11px] text-stone-400 pl-1 italic leading-snug">
                                                                {renderTextWithLatex(v.note)}
                                                            </p>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}

                                    {/* ── Examiner Trap / Silly Mistake Radar ── */}
                                    {item.common_error && (
                                        <div className="mt-auto pt-4">
                                            <div className="p-4 bg-amber-500/[0.03] border border-amber-500/20 rounded-2xl flex items-start gap-3 shadow-inner">
                                                <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 shrink-0 mt-0.5">
                                                    <AlertTriangle className="w-4 h-4" />
                                                </div>
                                                <div className="space-y-1 flex-1">
                                                    <span className="block text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                                                        Board Exam Trap Warning
                                                    </span>
                                                    <div className="text-xs text-amber-200/90 leading-relaxed font-medium">
                                                        <BulletListText bulletColor="amber">{item.common_error}</BulletListText>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        );
                    })}
                </div>
            )}

            {/* ── Form View 2: Compact Cheat Sheet Mode ── */}
            {viewMode === 'compact' && filteredFormulas.length > 0 && (
                <div className="space-y-3">
                    {filteredFormulas.map((item, index) => {
                        const formulaId = item.label || `formula_${index}`;
                        const isStarred = starredIds.has(formulaId);
                        const isCopied = copiedId === formulaId;
                        const isExpanded = expandedIds.has(formulaId);
                        const isHighYield = item.board_frequency === 'HIGH';

                        return (
                            <div
                                key={formulaId}
                                className="bg-[#111219]/90 border border-white/10 rounded-2xl overflow-hidden hover:border-cyan-500/30 transition-all duration-200 shadow-md"
                            >
                                <div className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                    {/* Left: Index & Label */}
                                    <div className="space-y-1 min-w-[200px] sm:max-w-xs">
                                        <div className="flex items-center gap-2">
                                            <span className="font-mono text-[10px] text-stone-500 font-bold">
                                                #{String(index + 1).padStart(2, '0')}
                                            </span>
                                            {item.board_frequency && (
                                                <span
                                                    className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${
                                                        isHighYield
                                                            ? 'bg-rose-500/20 text-rose-300'
                                                            : 'bg-white/5 text-stone-400'
                                                    }`}
                                                >
                                                    {item.board_frequency}
                                                </span>
                                            )}
                                        </div>
                                        <h4 className="text-sm sm:text-base font-bold text-white tracking-tight">
                                            {item.label}
                                        </h4>
                                    </div>

                                    {/* Center: Formula Math Presentation */}
                                    <div className="flex-1 py-1 px-4 bg-black/40 rounded-xl border border-white/5 text-center overflow-x-auto text-cyan-200 flex items-center justify-center">
                                        <BlockMath math={item.latex} />
                                    </div>

                                    {/* Right: Actions */}
                                    <div className="flex items-center justify-end gap-2 shrink-0">
                                        {item.si_unit_of_result && (
                                            <span className="font-mono text-[11px] text-cyan-300 bg-cyan-950/60 px-2 py-1 rounded border border-cyan-800/40 hidden md:inline-block">
                                                {renderTextWithLatex(item.si_unit_of_result)}
                                            </span>
                                        )}

                                        <button
                                            onClick={() => toggleStar(formulaId)}
                                            className={`p-2 rounded-lg transition-all ${
                                                isStarred
                                                    ? 'bg-amber-500/20 text-amber-400'
                                                    : 'text-stone-400 hover:text-white hover:bg-white/5'
                                            }`}
                                            title="Bookmark formula"
                                        >
                                            <Star className={`w-4 h-4 ${isStarred ? 'fill-amber-400' : ''}`} />
                                        </button>

                                        <button
                                            onClick={() => handleCopy(item.latex, formulaId)}
                                            className={`p-2 rounded-lg transition-all ${
                                                isCopied
                                                    ? 'bg-emerald-500/20 text-emerald-400'
                                                    : 'text-stone-400 hover:text-white hover:bg-white/5'
                                            }`}
                                            title="Copy LaTeX"
                                        >
                                            {isCopied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                        </button>

                                        <button
                                            onClick={() => toggleExpand(formulaId)}
                                            className="p-2 rounded-lg text-stone-400 hover:text-white hover:bg-white/5 transition-all"
                                            title={isExpanded ? 'Hide details' : 'Show details'}
                                        >
                                            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                        </button>
                                    </div>
                                </div>

                                {/* Expanded Dropdown in Compact Mode */}
                                <AnimatePresence>
                                    {isExpanded && (
                                        <motion.div
                                            initial={{ height: 0, opacity: 0 }}
                                            animate={{ height: 'auto', opacity: 1 }}
                                            exit={{ height: 0, opacity: 0 }}
                                            transition={{ duration: 0.2 }}
                                            className="px-5 pb-5 pt-2 border-t border-white/5 space-y-4 text-xs"
                                        >
                                            {item.description && (
                                                <div className="text-stone-300">
                                                    <BulletListText bulletColor="cyan">{item.description}</BulletListText>
                                                </div>
                                            )}

                                            {item.variables && item.variables.length > 0 && (
                                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-2">
                                                    {item.variables.map((v, vIdx) => (
                                                        <div key={vIdx} className="p-2 rounded-lg bg-white/5 flex items-center justify-between gap-2">
                                                            <span className="font-mono text-cyan-300 text-xs font-bold">
                                                                <InlineMath math={v.symbol} />
                                                            </span>
                                                            <span className="text-stone-200 text-xs truncate">{v.name}</span>
                                                            {v.unit && (
                                                                <span className="text-[10px] text-stone-400 font-mono">
                                                                    {renderTextWithLatex(v.unit)}
                                                                </span>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            )}

                                            {item.common_error && (
                                                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-amber-200 flex items-start gap-2">
                                                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                                                    <div>
                                                        <span className="font-bold text-[10px] uppercase text-amber-400 block mb-0.5">
                                                            Exam Trap:
                                                        </span>
                                                        <BulletListText bulletColor="amber">{item.common_error}</BulletListText>
                                                    </div>
                                                </div>
                                            )}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

export default FormulaSheet;
