import os

code = '''import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Search, Sparkles, Filter, ChevronLeft, ChevronRight, Eye, EyeOff, 
    AlertTriangle, CheckCircle2, BookOpen, Zap, Flame, Scale, Layers, 
    FlaskConical, Compass, Grid, Maximize2, Minimize2, Award, HelpCircle, 
    X, ArrowRight, Lightbulb, Bookmark, Check, ShieldAlert, Atom,
    Copy, CheckCheck, RotateCcw, FileText, Binary, SlidersHorizontal, 
    Clock, CheckSquare, ChevronDown, Menu, PanelLeftClose, PanelLeftOpen
} from 'lucide-react';
import { FormatText } from './FormatText';
import ChemistryBadge from './ChemistryBadge';
import OrganicDiagramEngine, { MolecularStructureSVG } from './OrganicDiagramEngine';

/* ─────────────────────────────────────────────────────────────
   PART METADATA CONFIGURATION (CBSE Class 12 Progression Tracks)
   ───────────────────────────────────────────────────────────── */
const PART_METADATA = {
    '1': {
        title: 'Foundations & Synthesis',
        fullName: 'Part 1: Foundations & Synthetic Methods',
        subtitle: 'Nomenclature, sp² Carbonyl Architecture, Oxidation, Dehydrogenation & Formylation',
        marks: '2–3 Marks',
        focus: 'IUPAC Priority, Electronic Geometry, Direct Carbonyl Synthesis & Physical Boiling Trends',
        accent: 'teal',
        icon: FlaskConical,
        border: 'border-teal-500/30',
        glow: 'rgba(20,184,166,0.15)',
        text: 'text-teal-400',
        bg: 'bg-teal-500/10'
    },
    '2A': {
        title: 'Nucleophilic Addition',
        fullName: 'Part 2A: Nucleophilic Addition Chemistry',
        subtitle: 'Reactivity Hierarchy, HCN, NaHSO₃, Grignard, Alcohols & Ammonia Derivatives',
        marks: '3–4 Marks',
        focus: 'Addition Mechanisms, Tetrahedral Intermediate, Steric/Electronic Reactivity, Carbonyl Adducts',
        accent: 'sky',
        icon: Zap,
        border: 'border-sky-500/30',
        glow: 'rgba(56,189,248,0.15)',
        text: 'text-sky-400',
        bg: 'bg-sky-500/10'
    },
    '2B': {
        title: 'Redox & Alpha-Hydrogen',
        fullName: 'Part 2B: Reductions, Oxidations & α-Hydrogen',
        subtitle: 'Clemmensen, Wolff-Kishner, Tollens/Fehling Tests, Aldol & Cannizzaro Disproportionation',
        marks: '4–5 Marks',
        focus: 'Distinguishing Tests, Deoxygenation to Hydrocarbons, α-Hydrogen Enolization, Carbon-Carbon Coupling',
        accent: 'amber',
        icon: Flame,
        border: 'border-amber-500/30',
        glow: 'rgba(251,191,36,0.15)',
        text: 'text-amber-400',
        bg: 'bg-amber-500/10'
    },
    '3A': {
        title: 'Carboxylic Acids & Acidity',
        fullName: 'Part 3A: Carboxylic Acids Structure & Acidity',
        subtitle: 'Resonance Equivalency, Inductive Ranking, Nitrile Hydrolysis & Grignard Carbonation',
        marks: '3–4 Marks',
        focus: 'Carboxylate Anion Resonance, pKa Hierarchy, Substituted Benzoic Acids, Synthetic Pathways',
        accent: 'emerald',
        icon: Scale,
        border: 'border-emerald-500/30',
        glow: 'rgba(52,211,153,0.15)',
        text: 'text-emerald-400',
        bg: 'bg-emerald-500/10'
    },
    '3B': {
        title: 'Derivatives & HVZ',
        fullName: 'Part 3B: Carboxylic Acid Reactions & Derivatives',
        subtitle: 'Acyl Substitution, Fischer Esterification, HVZ Reaction, Decarboxylation & Step-Down',
        marks: '3–4 Marks',
        focus: 'Acid Chlorides/Anhydrides, Amide Dehydration, HVZ α-Halogenation, Soda-Lime Decarboxylation',
        accent: 'purple',
        icon: Layers,
        border: 'border-purple-500/30',
        glow: 'rgba(192,132,252,0.15)',
        text: 'text-purple-400',
        bg: 'bg-purple-500/10'
    }
};

const BLOCK_TYPE_CONFIG = {
    reaction: { label: 'Transformation', variant: 'glow', icon: FlaskConical, color: 'teal' },
    concept: { label: 'Core Concept', variant: 'primary', icon: BookOpen, color: 'sky' },
    reagent_choice: { label: 'Reagent Logic', variant: 'warning', icon: Zap, color: 'amber' },
    structure_naming: { label: 'Nomenclature', variant: 'default', icon: Atom, color: 'emerald' },
    mechanism: { label: 'Mechanism', variant: 'primary', icon: Flame, color: 'purple' }
};

/* ─────────────────────────────────────────────────────────────
   ORGANIC CHAPTER EXPLORER — Modern Interactive Study Studio
   ───────────────────────────────────────────────────────────── */
const OrganicChapterExplorer = ({ content }) => {
    // 1. Normalize data from modular batches
    const { allBlocks, structureLibrary } = useMemo(() => {
        if (!content) return { allBlocks: [], structureLibrary: [] };

        let blocksList = [];
        let structs = [];

        if (Array.isArray(content)) {
            content.forEach(batch => {
                if (batch && Array.isArray(batch.blocks)) {
                    blocksList.push(...batch.blocks);
                } else if (batch && Array.isArray(batch.cards)) {
                    blocksList.push(...batch.cards);
                } else if (batch && (batch.block_number || batch.card_number)) {
                    blocksList.push(batch);
                }

                if (batch?.chapter_meta?.structure_library) {
                    structs.push(...batch.chapter_meta.structure_library);
                }
            });
        }

        const uniqueStructs = [];
        const seenStructIds = new Set();
        structs.forEach(s => {
            if (s && s.structure_id && !seenStructIds.has(s.structure_id)) {
                seenStructIds.add(s.structure_id);
                uniqueStructs.push(s);
            }
        });

        const normalized = blocksList.map((b, idx) => ({
            id: b.block_id || b.id || `AKCA-${String(b.block_number || b.card_number || idx + 1).padStart(3, '0')}`,
            block_number: b.block_number || b.card_number || idx + 1,
            source_part: b.source_part || '1',
            block_title: b.block_title || b.title || 'Organic Chemistry Block',
            block_type: b.block_type || b.card_type || 'concept',
            priority: b.priority || 'core',
            must_remember: b.must_remember || (b.explanation ? [b.explanation] : []),
            reaction_table: b.reaction_table || (b.reagents_conditions ? [{
                substrate_id_or_formula: b.title || 'Substrate',
                reagents_conditions: b.reagents_conditions,
                product_id_or_formula: 'Target Product',
                note: b.worked_example?.question || ''
            }] : []),
            mechanism_sketch: b.mechanism_sketch || null,
            trap: b.trap || b.trap_warning || '',
            exam_trigger: b.exam_trigger || (b.worked_example ? [{
                if_question_says: b.worked_example.question,
                think: 'Apply standard CBSE reaction strategy',
                answer_skeleton: [b.worked_example.model_answer || b.worked_example.marking_scheme || 'Provide balanced equation']
            }] : []),
            cross_ref: b.cross_ref || []
        }));

        normalized.sort((a, b) => a.block_number - b.block_number);
        return { allBlocks: normalized, structureLibrary: uniqueStructs };
    }, [content]);

    // 2. State & Navigation Controls
    const [viewMode, setViewMode] = useState('studio'); // 'studio' | 'flow' | 'matrix' | 'structures' | 'traps' | 'triggers'
    const [activeBlockIndex, setActiveBlockIndex] = useState(0);
    const [selectedPart, setSelectedPart] = useState('ALL'); // 'ALL' | '1' | '2A' | '2B' | '3A' | '3B'
    const [searchQuery, setSearchQuery] = useState('');
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [isMobileRoadmapOpen, setIsMobileRoadmapOpen] = useState(false);
    const [activeStructureId, setActiveStructureId] = useState(structureLibrary[0]?.structure_id || 'ethanal');
    const [filterOnlyBookmarked, setFilterOnlyBookmarked] = useState(false);

    // Bookmarking & Mastered state in localStorage
    const [bookmarkedIds, setBookmarkedIds] = useState(() => {
        try {
            const saved = localStorage.getItem('chem_bookmarks_akca');
            return saved ? new Set(JSON.parse(saved)) : new Set();
        } catch {
            return new Set();
        }
    });

    const [completedIds, setCompletedIds] = useState(() => {
        try {
            const saved = localStorage.getItem('chem_completed_akca');
            return saved ? new Set(JSON.parse(saved)) : new Set();
        } catch {
            return new Set();
        }
    });

    const toggleBookmark = useCallback((blockId) => {
        setBookmarkedIds(prev => {
            const next = new Set(prev);
            if (next.has(blockId)) next.delete(blockId);
            else next.add(blockId);
            try {
                localStorage.setItem('chem_bookmarks_akca', JSON.stringify([...next]));
            } catch (e) {
                console.error(e);
            }
            return next;
        });
    }, []);

    const toggleComplete = useCallback((blockId) => {
        setCompletedIds(prev => {
            const next = new Set(prev);
            if (next.has(blockId)) next.delete(blockId);
            else next.add(blockId);
            try {
                localStorage.setItem('chem_completed_akca', JSON.stringify([...next]));
            } catch (e) {
                console.error(e);
            }
            return next;
        });
    }, []);

    // Filtered blocks for navigation list
    const filteredBlocks = useMemo(() => {
        return allBlocks.filter(b => {
            if (filterOnlyBookmarked && !bookmarkedIds.has(b.id)) return false;
            if (selectedPart !== 'ALL' && b.source_part !== selectedPart) return false;
            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                const titleMatch = (b.block_title || '').toLowerCase().includes(q);
                const trapMatch = (b.trap || '').toLowerCase().includes(q);
                const mustMatch = b.must_remember.some(m => m.toLowerCase().includes(q));
                const rxnMatch = b.reaction_table.some(r => 
                    (r.substrate_id_or_formula || '').toLowerCase().includes(q) ||
                    (r.reagents_conditions || '').toLowerCase().includes(q) ||
                    (r.product_id_or_formula || '').toLowerCase().includes(q)
                );
                if (!titleMatch && !trapMatch && !mustMatch && !rxnMatch) return false;
            }
            return true;
        });
    }, [allBlocks, selectedPart, searchQuery, filterOnlyBookmarked, bookmarkedIds]);

    // Active block in focused studio mode
    const currentBlock = allBlocks[activeBlockIndex] || allBlocks[0];

    // Keyboard navigation (J / K or Arrow keys)
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
            if (e.key === 'ArrowRight' || e.key === 'j' || e.key === 'J') {
                setActiveBlockIndex(prev => (prev + 1) % allBlocks.length);
            } else if (e.key === 'ArrowLeft' || e.key === 'k' || e.key === 'K') {
                setActiveBlockIndex(prev => (prev === 0 ? allBlocks.length - 1 : prev - 1));
            } else if (e.key === 'm' || e.key === 'M') {
                if (currentBlock) toggleComplete(currentBlock.id);
            } else if (e.key === 'b' || e.key === 'B') {
                if (currentBlock) toggleBookmark(currentBlock.id);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [allBlocks, currentBlock, toggleComplete, toggleBookmark]);

    // Jump to block handler
    const handleSelectBlock = (blockId) => {
        const idx = allBlocks.findIndex(b => b.id === blockId);
        if (idx !== -1) {
            setActiveBlockIndex(idx);
            setIsMobileRoadmapOpen(false);
            if (viewMode !== 'studio') setViewMode('studio');
            window.scrollTo({ top: 180, behavior: 'smooth' });
        }
    };

    // Calculate overall stats
    const completionPercent = Math.round((completedIds.size / (allBlocks.length || 1)) * 100);

    if (!allBlocks || allBlocks.length === 0) {
        return (
            <div className="py-24 text-center text-stone-400">
                <FlaskConical className="w-12 h-12 mx-auto mb-4 text-teal-400 opacity-60 animate-pulse" />
                <p className="text-lg font-medium text-white">Loading Organic Chemistry Modules...</p>
            </div>
        );
    }

    return (
        <div className="w-full text-stone-200">
            {/* ── CHAPTER HERO & PROGRESS HEADER ── */}
            <header className="relative mb-6 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0c1017] via-[#090d14] to-[#06080d] p-5 sm:p-8 shadow-2xl backdrop-blur-xl">
                <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-teal-500/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-purple-500/10 blur-3xl" />

                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                    <div className="space-y-3 max-w-3xl">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-teal-500/10 text-teal-300 border border-teal-500/20">
                                CBSE Class 12 Chemistry
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/20">
                                ★ 8 Marks Board Weightage
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-purple-500/10 text-purple-300 border border-purple-500/20">
                                36 Concept Units
                            </span>
                        </div>

                        <h1 className="text-2xl sm:text-4xl font-black text-white tracking-tight">
                            Aldehydes, Ketones &amp; Carboxylic Acids
                        </h1>

                        <p className="text-xs sm:text-sm text-stone-300 leading-relaxed font-normal">
                            Systematic mastery studio structured into 5 cohesive CBSE progression tracks. Features publication-grade 
                            chemical vector diagrams, step-by-step reaction mechanisms, examiner hazard warnings, and official board answer skeletons.
                        </p>
                    </div>

                    {/* Quick Progress Indicator */}
                    <div className="flex items-center gap-4 p-4 rounded-2xl bg-white/[0.02] border border-white/[0.08] backdrop-blur-md shrink-0 lg:w-80">
                        <div className="w-12 h-12 rounded-xl bg-teal-500/10 border border-teal-500/30 flex items-center justify-center shrink-0">
                            <CheckCircle2 className="w-6 h-6 text-teal-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <div className="flex items-baseline justify-between mb-1">
                                <span className="text-xs font-bold text-white">Mastery Status</span>
                                <span className="text-sm font-black text-teal-400">{completionPercent}%</span>
                            </div>
                            <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden mb-1.5">
                                <div 
                                    className="h-full bg-gradient-to-r from-teal-500 via-emerald-400 to-teal-300 transition-all duration-300"
                                    style={{ width: `${completionPercent}%` }}
                                />
                            </div>
                            <span className="text-[10px] text-stone-400 font-medium">
                                {completedIds.size} of {allBlocks.length} Topics Mastered • {bookmarkedIds.size} Saved
                            </span>
                        </div>
                    </div>
                </div>
            </header>

            {/* ── MODE SWITCHER & COMMAND BAR ── */}
            <div className="sticky top-16 z-30 mb-6 rounded-2xl border border-white/10 bg-[#0a0d14]/95 p-2.5 sm:p-3 backdrop-blur-xl shadow-xl">
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                    {/* View Switcher Pills */}
                    <div className="flex items-center gap-1 p-1 bg-black/40 rounded-xl border border-white/5 overflow-x-auto no-scrollbar">
                        {[
                            { id: 'studio', label: 'Study Studio', icon: Compass },
                            { id: 'flow', label: 'Continuous Flow', icon: Grid },
                            { id: 'matrix', label: 'Reaction Matrix', icon: FlaskConical },
                            { id: 'structures', label: 'Molecular Lab', icon: Atom },
                            { id: 'traps', label: 'Traps Vault', icon: ShieldAlert },
                            { id: 'triggers', label: 'Exam Triggers', icon: Award }
                        ].map(mode => {
                            const Icon = mode.icon;
                            const isActive = viewMode === mode.id;
                            return (
                                <button
                                    key={mode.id}
                                    onClick={() => setViewMode(mode.id)}
                                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
                                        isActive
                                            ? 'bg-gradient-to-r from-teal-500 to-emerald-600 text-white shadow-lg shadow-teal-500/20'
                                            : 'text-stone-400 hover:text-white hover:bg-white/[0.04]'
                                    }`}
                                >
                                    <Icon className="w-3.5 h-3.5" />
                                    <span>{mode.label}</span>
                                </button>
                            );
                        })}
                    </div>

                    {/* Quick Navigation Controls in Studio Mode */}
                    {viewMode === 'studio' && (
                        <div className="flex items-center justify-between sm:justify-end gap-2">
                            {/* Mobile Roadmap Toggle */}
                            <button
                                onClick={() => setIsMobileRoadmapOpen(true)}
                                className="lg:hidden flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-bold text-teal-300"
                            >
                                <Menu className="w-3.5 h-3.5" />
                                <span>Roadmap</span>
                                <span className="text-[10px] bg-teal-500/20 px-1.5 py-0.2 rounded-full">
                                    {activeBlockIndex + 1}/{allBlocks.length}
                                </span>
                            </button>

                            {/* Prev / Next Steppers */}
                            <div className="flex items-center gap-1">
                                <button
                                    onClick={() => setActiveBlockIndex(prev => (prev === 0 ? allBlocks.length - 1 : prev - 1))}
                                    className="p-2 rounded-xl bg-white/[0.04] border border-white/10 hover:bg-white/[0.08] hover:border-teal-500/40 text-stone-300 hover:text-white text-xs transition-all active:scale-95"
                                    title="Previous topic (Key: Left Arrow or K)"
                                >
                                    <ChevronLeft className="w-4 h-4 text-teal-400" />
                                </button>

                                <span className="text-xs font-bold text-stone-400 px-2 font-mono">
                                    #{activeBlockIndex + 1} of {allBlocks.length}
                                </span>

                                <button
                                    onClick={() => setActiveBlockIndex(prev => (prev + 1) % allBlocks.length)}
                                    className="p-2 rounded-xl bg-white/[0.04] border border-white/10 hover:bg-white/[0.08] hover:border-teal-500/40 text-stone-300 hover:text-white text-xs transition-all active:scale-95"
                                    title="Next topic (Key: Right Arrow or J)"
                                >
                                    <ChevronRight className="w-4 h-4 text-teal-400" />
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ─────────────────────────────────────────────────────────────
                MODE 1: INTERACTIVE STUDY STUDIO (Split Command Center)
               ───────────────────────────────────────────────────────────── */}
            {viewMode === 'studio' && (
                <div className="flex flex-col lg:flex-row items-start gap-6 animate-fade-in">
                    {/* ── LEFT DESKTOP STUDY ROADMAP RAIL ── */}
                    <aside className="hidden lg:block w-80 shrink-0 sticky top-36 max-h-[calc(100vh-10rem)] overflow-y-auto no-scrollbar space-y-4 rounded-3xl border border-white/10 bg-[#0b0e14] p-4 shadow-xl">
                        {/* Search & Filter Header */}
                        <div className="space-y-3 pb-3 border-b border-white/[0.06]">
                            <div className="relative">
                                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-stone-400" />
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search topic or reaction..."
                                    className="w-full pl-8 pr-7 py-1.5 rounded-xl bg-white/[0.03] border border-white/10 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-teal-500/50"
                                />
                                {searchQuery && (
                                    <button onClick={() => setSearchQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 text-stone-400">
                                        <X className="w-3 h-3" />
                                    </button>
                                )}
                            </div>

                            {/* Part Filter Tabs */}
                            <div className="flex items-center gap-1 overflow-x-auto no-scrollbar pb-1">
                                {['ALL', '1', '2A', '2B', '3A', '3B'].map(part => (
                                    <button
                                        key={part}
                                        onClick={() => setSelectedPart(part)}
                                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold whitespace-nowrap transition-all ${
                                            selectedPart === part
                                                ? 'bg-teal-500 text-white shadow-sm'
                                                : 'bg-white/[0.03] text-stone-400 hover:text-white'
                                        }`}
                                    >
                                        {part === 'ALL' ? 'All' : `P${part}`}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* List of Topic Units */}
                        <div className="space-y-1.5">
                            {filteredBlocks.map((b) => {
                                const isCurrent = allBlocks[activeBlockIndex]?.id === b.id;
                                const isDone = completedIds.has(b.id);
                                const isSaved = bookmarkedIds.has(b.id);
                                const partMeta = PART_METADATA[b.source_part] || PART_METADATA['1'];

                                return (
                                    <button
                                        key={b.id}
                                        onClick={() => handleSelectBlock(b.id)}
                                        className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-start gap-2.5 group ${
                                            isCurrent
                                                ? 'bg-gradient-to-r from-teal-500/15 via-[#0d1724] to-transparent border-teal-500/50 shadow-md ring-1 ring-teal-500/20'
                                                : 'bg-white/[0.02] border-white/5 hover:bg-white/[0.05] hover:border-white/15'
                                        }`}
                                    >
                                        {/* Status Dot / Block Number */}
                                        <div className="flex flex-col items-center gap-1 shrink-0 mt-0.5">
                                            <span className={`w-5 h-5 rounded-lg flex items-center justify-center font-mono text-[10px] font-bold ${
                                                isCurrent 
                                                    ? 'bg-teal-500 text-white shadow-sm' 
                                                    : 'bg-white/5 text-stone-400 group-hover:text-white'
                                            }`}>
                                                {b.block_number}
                                            </span>
                                            {isDone && (
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_rgba(52,211,153,0.8)]" />
                                            )}
                                        </div>

                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center justify-between gap-1 mb-0.5">
                                                <span className={`text-[9px] font-bold ${partMeta.text}`}>
                                                    Part {b.source_part}
                                                </span>
                                                {isSaved && (
                                                    <Bookmark className="w-2.5 h-2.5 text-amber-400 fill-current" />
                                                )}
                                            </div>
                                            <div className={`text-xs font-bold truncate ${isCurrent ? 'text-white' : 'text-stone-300 group-hover:text-white'}`}>
                                                {b.block_title}
                                            </div>
                                        </div>
                                    </button>
                                );
                            })}
                        </div>
                    </aside>

                    {/* ── CENTER ACTIVE TOPIC WORKSPACE ── */}
                    <main className="flex-1 w-full min-w-0">
                        {currentBlock && (
                            <StudyStudioWorkspace
                                block={currentBlock}
                                isBookmarked={bookmarkedIds.has(currentBlock.id)}
                                isCompleted={completedIds.has(currentBlock.id)}
                                onToggleBookmark={() => toggleBookmark(currentBlock.id)}
                                onToggleComplete={() => toggleComplete(currentBlock.id)}
                                onNext={() => setActiveBlockIndex(prev => (prev + 1) % allBlocks.length)}
                                onPrev={() => setActiveBlockIndex(prev => (prev === 0 ? allBlocks.length - 1 : prev - 1))}
                                onJumpToBlock={handleSelectBlock}
                            />
                        )}
                    </main>
                </div>
            )}

            {/* ── MODE 2: CONTINUOUS STUDY FLOW ── */}
            {viewMode === 'flow' && (
                <div className="space-y-8 animate-fade-in max-w-5xl mx-auto">
                    {filteredBlocks.map((block) => (
                        <StudyStudioWorkspace
                            key={block.id}
                            block={block}
                            isBookmarked={bookmarkedIds.has(block.id)}
                            isCompleted={completedIds.has(block.id)}
                            onToggleBookmark={() => toggleBookmark(block.id)}
                            onToggleComplete={() => toggleComplete(block.id)}
                            onJumpToBlock={handleSelectBlock}
                            isContinuous={true}
                        />
                    ))}
                </div>
            )}

            {/* ── MODE 3: REACTION MASTER MATRIX ── */}
            {viewMode === 'matrix' && (
                <ReactionMatrixView blocks={allBlocks} onJumpToBlock={handleSelectBlock} />
            )}

            {/* ── MODE 4: MOLECULAR STRUCTURE LAB ── */}
            {viewMode === 'structures' && (
                <MolecularLabView 
                    structures={structureLibrary} 
                    activeId={activeStructureId} 
                    onSelectStructure={setActiveStructureId} 
                />
            )}

            {/* ── MODE 5: EXAMINER TRAPS VAULT ── */}
            {viewMode === 'traps' && (
                <TrapsVaultView blocks={allBlocks} onJumpToBlock={handleSelectBlock} />
            )}

            {/* ── MODE 6: CBSE EXAM STRATEGY & SKELETONS ── */}
            {viewMode === 'triggers' && (
                <TriggersBankView blocks={allBlocks} onJumpToBlock={handleSelectBlock} />
            )}

            {/* ── MOBILE SYLLABUS ROADMAP DRAWER ── */}
            <AnimatePresence>
                {isMobileRoadmapOpen && (
                    <div className="fixed inset-0 z-50 flex justify-end lg:hidden">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsMobileRoadmapOpen(false)}
                            className="absolute inset-0 bg-black/75 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 220 }}
                            className="relative z-10 w-full max-w-xs bg-[#0b0e14] border-l border-white/10 h-full flex flex-col p-4 shadow-2xl"
                        >
                            <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3">
                                <span className="font-bold text-white text-sm">Chapter Roadmap</span>
                                <button onClick={() => setIsMobileRoadmapOpen(false)} className="p-1 rounded-lg text-stone-400">
                                    <X className="w-4 h-4" />
                                </button>
                            </div>
                            <div className="overflow-y-auto space-y-1.5 flex-1 no-scrollbar">
                                {allBlocks.map(b => (
                                    <button
                                        key={b.id}
                                        onClick={() => handleSelectBlock(b.id)}
                                        className="w-full text-left p-2.5 rounded-xl border border-white/5 bg-white/[0.02] flex items-center justify-between text-xs"
                                    >
                                        <div className="flex items-center gap-2 truncate">
                                            <span className="font-mono text-teal-400 font-bold">#{b.block_number}</span>
                                            <span className="text-white truncate">{b.block_title}</span>
                                        </div>
                                        {completedIds.has(b.id) && (
                                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                                        )}
                                    </button>
                                ))}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

/* ─────────────────────────────────────────────────────────────
   StudyStudioWorkspace Component
   Modern Two-Column "Lab Notebook" Layout on Desktop:
   Column 1: Scientific Core & Sculpted Visual Diagrams
   Column 2: CBSE Board Exam Edge (Traps, Question Trigger, Key)
   ───────────────────────────────────────────────────────────── */
const StudyStudioWorkspace = ({
    block,
    isBookmarked,
    isCompleted,
    onToggleBookmark,
    onToggleComplete,
    onNext,
    onPrev,
    onJumpToBlock,
    isContinuous = false
}) => {
    const partMeta = PART_METADATA[block.source_part] || PART_METADATA['1'];
    const typeConfig = BLOCK_TYPE_CONFIG[block.block_type] || BLOCK_TYPE_CONFIG.concept;
    const [copiedIndex, setCopiedIndex] = useState(null);

    const handleCopyReaction = (rxn, idx) => {
        const text = `${rxn.substrate_id_or_formula} + [${rxn.reagents_conditions}] → ${rxn.product_id_or_formula}`;
        navigator.clipboard.writeText(text);
        setCopiedIndex(idx);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    return (
        <article className={`rounded-3xl border border-white/10 bg-[#0a0d14] p-5 sm:p-8 shadow-2xl backdrop-blur-xl ${
            isCompleted ? 'ring-1 ring-emerald-500/30' : ''
        }`}>
            {/* Top Workspace Bar */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-white/[0.06]">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="w-7 h-7 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-300 font-mono text-xs font-black flex items-center justify-center">
                        #{block.block_number}
                    </span>
                    <span className="font-mono text-xs font-bold text-stone-400 px-2 py-0.5 rounded-lg bg-white/5 border border-white/5">
                        {block.id}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-xl text-xs font-bold border ${partMeta.bg} ${partMeta.text} ${partMeta.border}`}>
                        {partMeta.title} ({partMeta.marks})
                    </span>
                    <ChemistryBadge variant={typeConfig.variant}>
                        {typeConfig.label}
                    </ChemistryBadge>
                    <span className="text-[10px] text-stone-500 flex items-center gap-1 font-medium">
                        <Clock className="w-3 h-3 text-stone-500" /> 2 min read
                    </span>
                </div>

                <div className="flex items-center gap-2">
                    {/* Mark as Mastered Button */}
                    <button
                        onClick={onToggleComplete}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                            isCompleted
                                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.3)]'
                                : 'bg-white/[0.02] border-white/10 text-stone-400 hover:text-white hover:border-white/20'
                        }`}
                        title={isCompleted ? 'Mastered!' : 'Mark as Mastered'}
                    >
                        <CheckCircle2 className={`w-3.5 h-3.5 ${isCompleted ? 'text-emerald-400' : 'text-stone-500'}`} />
                        <span>{isCompleted ? 'Mastered' : 'Mark Done'}</span>
                    </button>

                    {/* Bookmark Toggle */}
                    <button
                        onClick={onToggleBookmark}
                        className={`p-2 rounded-xl border transition-all ${
                            isBookmarked
                                ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.3)]'
                                : 'bg-white/[0.02] border-white/5 text-stone-500 hover:text-stone-300 hover:border-white/10'
                        }`}
                        title={isBookmarked ? 'Bookmarked' : 'Save bookmark'}
                    >
                        <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-current' : ''}`} />
                    </button>
                </div>
            </div>

            {/* Block Main Title */}
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mb-6">
                <FormatText text={block.block_title} />
            </h2>

            {/* ── TWO-COLUMN LAB NOTEBOOK GRID ── */}
            <div className="grid grid-cols-1 xl:grid-cols-[1.18fr_0.82fr] gap-6 items-start">
                {/* ── COLUMN 1: SCIENTIFIC THEORY & SCULPTED DIAGRAMS ── */}
                <div className="space-y-6">
                    {/* Sculpted Scientific Vector Diagram */}
                    <div>
                        <OrganicDiagramEngine block={block} />
                    </div>

                    {/* NCERT High-Yield Core Rules */}
                    {block.must_remember && block.must_remember.length > 0 && (
                        <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2.5">
                            <span className="text-[11px] font-black uppercase tracking-wider text-teal-400 flex items-center gap-1.5 mb-2">
                                <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                                <span>NCERT Golden Core Takeaways:</span>
                            </span>
                            <div className="space-y-2">
                                {block.must_remember.map((rule, idx) => (
                                    <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-stone-200 leading-relaxed">
                                        <span className="w-1.5 h-1.5 rounded-full bg-teal-400 shrink-0 mt-2 shadow-[0_0_6px_rgba(45,212,191,0.6)]" />
                                        <div className="flex-1 font-normal">
                                            <FormatText text={rule} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Reaction Master Table */}
                    {block.reaction_table && block.reaction_table.length > 0 && (
                        <div className="p-5 rounded-2xl bg-gradient-to-br from-[#0c1017] to-[#090c12] border border-teal-500/20 shadow-md space-y-3">
                            <div className="flex items-center justify-between pb-2 border-b border-white/[0.06]">
                                <span className="text-xs font-black uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
                                    <FlaskConical className="w-4 h-4 text-teal-400" />
                                    <span>Transformations ({block.reaction_table.length}):</span>
                                </span>
                            </div>

                            <div className="space-y-3">
                                {block.reaction_table.map((rxn, rIdx) => (
                                    <div key={rIdx} className="p-3.5 rounded-xl bg-white/[0.02] border border-white/10 space-y-2">
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                                <div className="px-2.5 py-1 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-200 font-mono font-bold">
                                                    <FormatText text={rxn.substrate_id_or_formula} />
                                                </div>

                                                <div className="flex items-center gap-1 text-teal-400 px-1">
                                                    <span className="text-[10px] font-bold text-amber-300">
                                                        <FormatText text={rxn.reagents_conditions} />
                                                    </span>
                                                    <ArrowRight className="w-3.5 h-3.5 text-teal-400" />
                                                </div>

                                                <div className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 font-mono font-bold">
                                                    <FormatText text={rxn.product_id_or_formula} />
                                                </div>
                                            </div>

                                            <button
                                                onClick={() => handleCopyReaction(rxn, rIdx)}
                                                className="self-end sm:self-center p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-stone-400 text-xs shrink-0"
                                                title="Copy equation"
                                            >
                                                {copiedIndex === rIdx ? (
                                                    <span className="text-emerald-400 text-[10px] font-bold flex items-center gap-1">
                                                        <CheckCheck className="w-3 h-3" /> Copied
                                                    </span>
                                                ) : (
                                                    <Copy className="w-3.5 h-3.5" />
                                                )}
                                            </button>
                                        </div>

                                        {rxn.note && (
                                            <div className="text-[11px] text-stone-400 pt-1.5 border-t border-white/[0.04]">
                                                <span className="text-teal-400 font-bold mr-1">Condition:</span>
                                                <FormatText text={rxn.note} />
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Step-by-Step Reaction Mechanism */}
                    {block.mechanism_sketch && block.mechanism_sketch.steps && (
                        <div className="p-5 rounded-2xl bg-[#080b11] border border-sky-500/20 space-y-2.5">
                            <span className="text-xs font-black uppercase tracking-wider text-sky-400 flex items-center gap-1.5">
                                <Zap className="w-4 h-4 text-sky-400" />
                                <span>Curved-Arrow Electron Flow &amp; Rearrangements:</span>
                            </span>

                            <div className="space-y-2">
                                {block.mechanism_sketch.steps.map((st, sIdx) => (
                                    <div key={sIdx} className="p-3 rounded-xl bg-white/[0.02] border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                                        <div className="flex items-center gap-2">
                                            <span className="w-5 h-5 rounded-md bg-sky-500/10 text-sky-300 font-mono text-[10px] font-bold flex items-center justify-center shrink-0">
                                                {st.step_index || sIdx + 1}
                                            </span>
                                            <span className="text-stone-300">
                                                <FormatText text={st.source_atom} /> <span className="text-sky-400 mx-1">↷ attacks</span> <FormatText text={st.target_atom} />
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2 text-[10px] shrink-0">
                                            {st.bond_formed && (
                                                <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 font-mono">
                                                    + <FormatText text={st.bond_formed} />
                                                </span>
                                            )}
                                            {st.bond_broken && (
                                                <span className="px-2 py-0.5 rounded bg-rose-500/10 text-rose-300 font-mono">
                                                    - <FormatText text={st.bond_broken} />
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* ── COLUMN 2: CBSE BOARD EXAM PLAYBOOK ── */}
                <div className="space-y-6 xl:sticky xl:top-36">
                    {/* Examiner Trap Box */}
                    {block.trap && (
                        <div className="p-5 rounded-2xl bg-gradient-to-br from-rose-950/25 via-[#140b0f] to-transparent border border-rose-500/30 shadow-lg space-y-2">
                            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-rose-400">
                                <ShieldAlert className="w-4 h-4 text-rose-400" />
                                <span>CBSE Examiner Trap (Zero Mark Pitfall):</span>
                            </div>
                            <div className="text-xs sm:text-sm text-stone-200 font-normal leading-relaxed">
                                <FormatText text={block.trap} />
                            </div>
                        </div>
                    )}

                    {/* CBSE Board Question Trigger & Topper Answer Skeleton */}
                    {block.exam_trigger && block.exam_trigger.length > 0 && (
                        <div className="p-5 rounded-2xl bg-[#090e17] border border-amber-500/20 space-y-3">
                            <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-400 pb-2 border-b border-white/[0.06]">
                                <Award className="w-4 h-4 text-amber-400" />
                                <span>Board Question Trigger &amp; Answer Skeleton:</span>
                            </div>

                            <div className="space-y-4">
                                {block.exam_trigger.map((et, eIdx) => (
                                    <div key={eIdx} className="space-y-2.5">
                                        <div>
                                            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                                                If Question Says:
                                            </span>
                                            <div className="text-xs text-amber-200 font-medium italic bg-amber-500/5 p-2.5 rounded-xl border border-amber-500/15">
                                                "<FormatText text={et.if_question_says} />"
                                            </div>
                                        </div>

                                        <div>
                                            <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block mb-1">
                                                Think Strategy:
                                            </span>
                                            <div className="text-xs text-stone-300">
                                                <FormatText text={et.think} />
                                            </div>
                                        </div>

                                        {et.answer_skeleton && et.answer_skeleton.length > 0 && (
                                            <div className="pt-2 border-t border-white/[0.04] space-y-1.5">
                                                <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
                                                    Topper Step-Marking Scheme:
                                                </span>
                                                {et.answer_skeleton.map((step, sIdx) => (
                                                    <div key={sIdx} className="flex items-start gap-2 text-xs text-stone-300">
                                                        <span className="w-4 h-4 rounded bg-emerald-500/20 text-emerald-400 font-mono text-[9px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                                            {sIdx + 1}
                                                        </span>
                                                        <div className="flex-1">
                                                            <FormatText text={step} />
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Mastered & Next Topic Advance Card */}
                    {!isContinuous && onNext && (
                        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] text-center space-y-2.5">
                            <span className="text-xs text-stone-400 block">Finished reviewing this unit?</span>
                            <button
                                onClick={() => {
                                    if (!isCompleted) onToggleComplete();
                                    onNext();
                                }}
                                className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-white font-bold text-xs shadow-lg shadow-teal-500/20 flex items-center justify-center gap-2 transition-all active:scale-98"
                            >
                                <span>Mark Mastered &amp; Next Topic</span>
                                <ArrowRight className="w-4 h-4" />
                            </button>
                        </div>
                    )}

                    {/* Cross References */}
                    {block.cross_ref && block.cross_ref.length > 0 && (
                        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/5 space-y-2">
                            <span className="text-[10px] uppercase font-bold tracking-wider text-stone-500 block">
                                Connected CBSE Blocks:
                            </span>
                            <div className="flex items-center gap-1.5 flex-wrap">
                                {block.cross_ref.map((crId, idx) => (
                                    <button
                                        key={idx}
                                        onClick={() => onJumpToBlock(crId)}
                                        className="px-2.5 py-1 rounded-lg bg-teal-500/10 hover:bg-teal-500/20 border border-teal-500/20 text-teal-300 font-mono text-xs font-bold transition-all hover:scale-105"
                                    >
                                        → {crId}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </article>
    );
};

/* ─────────────────────────────────────────────────────────────
   ReactionMatrixView Component (Mode 3: Searchable Reaction Grid)
   ───────────────────────────────────────────────────────────── */
const ReactionMatrixView = ({ blocks, onJumpToBlock }) => {
    const [searchTerm, setSearchTerm] = useState('');

    const allReactions = useMemo(() => {
        const list = [];
        blocks.forEach(b => {
            if (b.reaction_table && b.reaction_table.length > 0) {
                b.reaction_table.forEach((r, idx) => {
                    list.push({
                        ...r,
                        blockId: b.id,
                        blockNumber: b.block_number,
                        blockTitle: b.block_title,
                        part: b.source_part,
                        uniqueKey: `${b.id}-${idx}`
                    });
                });
            }
        });
        return list;
    }, [blocks]);

    const filteredReactions = useMemo(() => {
        if (!searchTerm.trim()) return allReactions;
        const q = searchTerm.toLowerCase();
        return allReactions.filter(r => 
            (r.substrate_id_or_formula || '').toLowerCase().includes(q) ||
            (r.reagents_conditions || '').toLowerCase().includes(q) ||
            (r.product_id_or_formula || '').toLowerCase().includes(q) ||
            (r.note || '').toLowerCase().includes(q) ||
            (r.blockTitle || '').toLowerCase().includes(q)
        );
    }, [allReactions, searchTerm]);

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="p-6 rounded-3xl border border-teal-500/20 bg-gradient-to-br from-[#0c1219] via-[#090d14] to-black/60 shadow-xl backdrop-blur-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-3">
                    <div>
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <FlaskConical className="w-5 h-5 text-teal-400" />
                            Reaction Master Matrix ({allReactions.length} Transformations)
                        </h2>
                        <p className="text-xs text-stone-300 mt-1">
                            High-density catalog of all named reactions, reagents, catalysts, and products with 1-click clipboard copy.
                        </p>
                    </div>

                    <div className="relative sm:w-72">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                        <input
                            type="text"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            placeholder="Filter by reagent, substrate..."
                            className="w-full pl-9 pr-4 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-teal-500/50"
                        />
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredReactions.map((rxn) => {
                    const meta = PART_METADATA[rxn.part] || PART_METADATA['1'];
                    return (
                        <div
                            key={rxn.uniqueKey}
                            className="p-5 rounded-2xl border border-white/10 bg-[#0d1017] hover:border-teal-500/40 transition-all flex flex-col justify-between group shadow-lg"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-3">
                                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${meta.bg} ${meta.text} ${meta.border}`}>
                                        Part {rxn.part} • #{rxn.blockNumber}
                                    </span>
                                    <button
                                        onClick={() => onJumpToBlock(rxn.blockId)}
                                        className="text-[10px] font-bold text-teal-400 hover:underline"
                                    >
                                        Jump to Unit →
                                    </button>
                                </div>

                                <h3 className="text-sm font-bold text-white mb-3 group-hover:text-teal-300 transition-colors">
                                    <FormatText text={rxn.blockTitle} />
                                </h3>

                                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 space-y-2 mb-3">
                                    <div className="text-xs">
                                        <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider block">Substrate:</span>
                                        <div className="font-mono text-white mt-0.5">
                                            <FormatText text={rxn.substrate_id_or_formula} />
                                        </div>
                                    </div>

                                    <div className="text-xs">
                                        <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">Reagents:</span>
                                        <div className="font-medium text-amber-200 mt-0.5">
                                            <FormatText text={rxn.reagents_conditions} />
                                        </div>
                                    </div>

                                    <div className="text-xs">
                                        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">Product:</span>
                                        <div className="font-mono text-emerald-200 font-bold mt-0.5">
                                            <FormatText text={rxn.product_id_or_formula} />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {rxn.note && (
                                <div className="text-[11px] text-stone-400 p-2.5 rounded-lg bg-black/30 border border-white/[0.03]">
                                    <span className="text-stone-500 font-bold mr-1">Condition:</span>
                                    <FormatText text={rxn.note} />
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

/* ─────────────────────────────────────────────────────────────
   MolecularLabView Component (Mode 4: 2D & Hybrid Structure Lab)
   ───────────────────────────────────────────────────────────── */
const MolecularLabView = ({ structures, activeId, onSelectStructure }) => {
    const activeCompound = structures.find(s => s.structure_id === activeId) || structures[0];

    if (!activeCompound) {
        return (
            <div className="p-12 text-center text-stone-400">
                <Atom className="w-12 h-12 mx-auto mb-3 text-teal-400 opacity-60" />
                <p>No molecular structures available.</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-fade-in">
            {/* Top Compound Selector Pills */}
            <div className="p-4 rounded-2xl border border-white/10 bg-[#0d1017] flex items-center gap-2 overflow-x-auto no-scrollbar shadow-lg">
                <span className="text-xs font-bold text-stone-400 uppercase tracking-wider shrink-0 mr-2 flex items-center gap-1.5">
                    <Atom className="w-4 h-4 text-teal-400" />
                    Select Compound:
                </span>
                {structures.map(s => {
                    const isSelected = s.structure_id === activeCompound.structure_id;
                    return (
                        <button
                            key={s.structure_id}
                            onClick={() => onSelectStructure(s.structure_id)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-2 ${
                                isSelected
                                    ? 'bg-gradient-to-r from-teal-500 to-emerald-600 text-white shadow-lg shadow-teal-500/30'
                                    : 'bg-white/[0.03] text-stone-400 hover:text-white hover:bg-white/[0.06] border border-white/5'
                            }`}
                        >
                            <span>{s.iupac_name}</span>
                            <span className="text-[10px] opacity-70">({s.common_name})</span>
                        </button>
                    );
                })}
            </div>

            {/* Active Compound Deep Dive Card */}
            <div className="p-6 sm:p-8 rounded-3xl border border-teal-500/20 bg-gradient-to-br from-[#0c1017] via-[#090d14] to-[#06080d] shadow-2xl backdrop-blur-xl">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-8 mb-8 pb-6 border-b border-white/[0.06]">
                    <div className="space-y-2">
                        <div className="flex items-center gap-2">
                            <span className="px-2.5 py-1 rounded-lg bg-teal-500/20 text-teal-300 font-mono text-xs font-bold border border-teal-500/30">
                                {activeCompound.structure_id.toUpperCase()}
                            </span>
                            <span className="text-xs text-stone-400">Class 12 Standard</span>
                        </div>
                        <h2 className="text-3xl font-black text-white">{activeCompound.iupac_name}</h2>
                        <p className="text-base text-teal-300 font-medium">Common Name: {activeCompound.common_name}</p>
                        <p className="text-xs sm:text-sm text-stone-300 max-w-2xl leading-relaxed pt-2">
                            {activeCompound.significance}
                        </p>
                    </div>

                    <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] text-right shrink-0">
                        <span className="text-[10px] uppercase font-bold text-stone-500 block mb-1">SMILES Notation</span>
                        <code className="text-sm font-mono text-sky-300 bg-sky-500/10 px-2.5 py-1 rounded-lg border border-sky-500/20 inline-block">
                            {activeCompound.smiles}
                        </code>
                    </div>
                </div>

                {/* 2D Vector Structure Canvas */}
                <div className="mb-8">
                    <span className="text-xs font-black uppercase tracking-wider text-teal-400 block mb-3">
                        2D Molecular Geometry &amp; Dipole Distribution:
                    </span>
                    <MolecularStructureSVG structure={activeCompound} />
                </div>
            </div>
        </div>
    );
};

/* ─────────────────────────────────────────────────────────────
   TrapsVaultView Component (Mode 5: Examiner Traps Vault)
   ───────────────────────────────────────────────────────────── */
const TrapsVaultView = ({ blocks, onJumpToBlock }) => {
    const [trapFilterPart, setTrapFilterPart] = useState('ALL');

    const trapBlocks = useMemo(() => {
        return blocks.filter(b => b.trap && b.trap.trim().length > 0);
    }, [blocks]);

    const filtered = useMemo(() => {
        if (trapFilterPart === 'ALL') return trapBlocks;
        return trapBlocks.filter(b => b.source_part === trapFilterPart);
    }, [trapBlocks, trapFilterPart]);

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="p-6 rounded-3xl border border-rose-500/30 bg-gradient-to-br from-rose-950/20 via-[#13090e] to-black/60 shadow-xl backdrop-blur-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-2">
                    <div>
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <ShieldAlert className="w-5 h-5 text-rose-400" />
                            CBSE Board Examiner Traps Vault ({trapBlocks.length} Critical Hazards)
                        </h2>
                        <p className="text-xs text-stone-300 mt-1">
                            High-frequency examination pitfalls where students routinely lose full marks due to subtle confusion.
                        </p>
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                        {['ALL', '1', '2A', '2B', '3A', '3B'].map(part => (
                            <button
                                key={part}
                                onClick={() => setTrapFilterPart(part)}
                                className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                                    trapFilterPart === part
                                        ? 'bg-rose-500 text-white shadow-lg shadow-rose-500/30'
                                        : 'bg-white/[0.04] text-stone-400 hover:text-white'
                                }`}
                            >
                                {part === 'ALL' ? 'All Traps' : `Part ${part}`}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filtered.map((b) => {
                    const meta = PART_METADATA[b.source_part] || PART_METADATA['1'];
                    return (
                        <div
                            key={b.id}
                            className="p-5 rounded-2xl border border-rose-500/20 bg-[#0d090c] hover:border-rose-500/40 transition-all flex flex-col justify-between shadow-lg"
                        >
                            <div>
                                <div className="flex items-center justify-between gap-2 mb-2">
                                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold border ${meta.bg} ${meta.text} ${meta.border}`}>
                                        Part {b.source_part} • #{b.block_number}
                                    </span>
                                    <button
                                        onClick={() => onJumpToBlock(b.id)}
                                        className="text-[10px] font-bold text-rose-400 hover:underline"
                                    >
                                        Jump to Unit →
                                    </button>
                                </div>

                                <h3 className="text-sm font-bold text-white mb-3">
                                    <FormatText text={b.block_title} />
                                </h3>

                                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs sm:text-sm text-stone-200 leading-relaxed font-normal">
                                    <FormatText text={b.trap} />
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

/* ─────────────────────────────────────────────────────────────
   TriggersBankView Component (Mode 6: Exam Trigger & Answering Skeletons)
   ───────────────────────────────────────────────────────────── */
const TriggersBankView = ({ blocks, onJumpToBlock }) => {
    const triggerBlocks = useMemo(() => {
        return blocks.filter(b => b.exam_trigger && b.exam_trigger.length > 0);
    }, [blocks]);

    return (
        <div className="space-y-6 animate-fade-in">
            <div className="p-6 rounded-3xl border border-amber-500/30 bg-gradient-to-br from-amber-950/20 via-[#130f09] to-black/60 shadow-xl backdrop-blur-xl">
                <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-1">
                    <Award className="w-5 h-5 text-amber-400" />
                    CBSE Board Question Triggers &amp; Topper Step Marking Guide
                </h2>
                <p className="text-xs text-stone-300">
                    Learn the exact phrase patterns that appear in board papers and the official scoring keywords required to achieve 100% marks.
                </p>
            </div>

            <div className="space-y-4">
                {triggerBlocks.map((b) => (
                    <div key={b.id} className="p-6 rounded-2xl border border-white/10 bg-[#0d1017] space-y-4 shadow-lg">
                        <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.06]">
                            <div className="flex items-center gap-2">
                                <span className="w-7 h-7 rounded-lg bg-amber-500/10 text-amber-300 font-mono text-xs font-black flex items-center justify-center">
                                    #{b.block_number}
                                </span>
                                <h3 className="text-base font-bold text-white">
                                    <FormatText text={b.block_title} />
                                </h3>
                            </div>
                            <button
                                onClick={() => onJumpToBlock(b.id)}
                                className="text-xs font-bold text-amber-400 hover:underline"
                            >
                                Jump to Unit →
                            </button>
                        </div>

                        {b.exam_trigger.map((et, idx) => (
                            <div key={idx} className="space-y-3">
                                <div>
                                    <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                                        Board Exam Question Trigger:
                                    </span>
                                    <div className="p-3 rounded-xl bg-amber-500/[0.08] border border-amber-500/20 text-xs sm:text-sm text-amber-200 font-medium italic">
                                        "<FormatText text={et.if_question_says} />"
                                    </div>
                                </div>

                                <div>
                                    <span className="text-[10px] font-bold text-stone-500 uppercase tracking-wider block mb-1">
                                        Strategic Approach:
                                    </span>
                                    <p className="text-xs text-stone-300">
                                        <FormatText text={et.think} />
                                    </p>
                                </div>

                                {et.answer_skeleton && et.answer_skeleton.length > 0 && (
                                    <div>
                                        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block mb-1">
                                            Full Mark Answer Requirements:
                                        </span>
                                        <div className="space-y-1.5">
                                            {et.answer_skeleton.map((step, sIdx) => (
                                                <div key={sIdx} className="flex items-start gap-2 text-xs text-stone-200">
                                                    <span className="w-4 h-4 rounded-md bg-emerald-500/20 text-emerald-300 font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                                        {sIdx + 1}
                                                    </span>
                                                    <span><FormatText text={step} /></span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
};

export default OrganicChapterExplorer;
'''

with open('src/components/Chemistry/OrganicChapterExplorer.jsx', 'w', encoding='utf-8') as f:
    f.write(code)

print("OrganicChapterExplorer.jsx written successfully!")
