import os

output_path = 'src/components/Chemistry/OrganicChapterExplorer.jsx'

code = '''import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
    Search, Sparkles, Filter, ChevronLeft, ChevronRight, Eye, EyeOff, 
    AlertTriangle, CheckCircle2, BookOpen, Zap, Flame, Scale, Layers, 
    FlaskConical, Compass, Grid, Maximize2, Minimize2, Award, HelpCircle, 
    X, ArrowRight, Lightbulb, Bookmark, Check, ShieldAlert, Atom,
    Copy, CheckCheck, RotateCcw, FileText, Binary, SlidersHorizontal, Share2
} from 'lucide-react';
import { InlineMath, BlockMath } from 'react-katex';
import 'katex/dist/katex.min.css';
import { FormatText, BulletListText, normalizeLatex } from './FormatText';
import ChemistryBadge from './ChemistryBadge';
import OrganicDiagramEngine, { MolecularStructureSVG } from './OrganicDiagramEngine';

/* ─────────────────────────────────────────────────────────────
   PART METADATA CONFIGURATION (CBSE Class 12 Weightage & Focus)
   ───────────────────────────────────────────────────────────── */
const PART_METADATA = {
    '1': {
        title: 'Part 1: Foundations & Synthetic Methods',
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
        title: 'Part 2A: Nucleophilic Addition Chemistry',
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
        title: 'Part 2B: Reductions, Oxidations & α-Hydrogen',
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
        title: 'Part 3A: Carboxylic Acids Structure & Acidity',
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
        title: 'Part 3B: Carboxylic Acid Reactions & Derivatives',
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
    mechanism: { label: 'Reaction Mechanism', variant: 'primary', icon: Flame, color: 'purple' }
};

/* ─────────────────────────────────────────────────────────────
   OrganicChapterExplorer Main Component
   ───────────────────────────────────────────────────────────── */
const OrganicChapterExplorer = ({ content }) => {
    // 1. Extract and normalize blocks from batches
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

        // Deduplicate structure library by structure_id
        const uniqueStructs = [];
        const seenStructIds = new Set();
        structs.forEach(s => {
            if (s && s.structure_id && !seenStructIds.has(s.structure_id)) {
                seenStructIds.add(s.structure_id);
                uniqueStructs.push(s);
            }
        });

        // Normalize blocks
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

        // Sort sequentially by block number
        normalized.sort((a, b) => a.block_number - b.block_number);

        return { allBlocks: normalized, structureLibrary: uniqueStructs };
    }, [content]);

    // 2. Navigation & UI state
    const [viewMode, setViewMode] = useState('flow'); // 'flow' | 'focus' | 'matrix' | 'structures' | 'traps' | 'triggers'
    const [selectedPart, setSelectedPart] = useState('ALL'); // 'ALL' | '1' | '2A' | '2B' | '3A' | '3B'
    const [selectedType, setSelectedType] = useState('ALL');
    const [searchQuery, setSearchQuery] = useState('');
    const [currentFocusIndex, setCurrentFocusIndex] = useState(0);
    const [showDrawer, setShowDrawer] = useState(false);
    const [activeStructureId, setActiveStructureId] = useState(structureLibrary[0]?.structure_id || 'ethanal');
    const [filterOnlyBookmarked, setFilterOnlyBookmarked] = useState(false);

    // Bookmarks and Completion state stored in localStorage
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

    // Filtered blocks according to active controls
    const filteredBlocks = useMemo(() => {
        return allBlocks.filter(b => {
            if (filterOnlyBookmarked && !bookmarkedIds.has(b.id)) return false;
            if (selectedPart !== 'ALL' && b.source_part !== selectedPart) return false;
            if (selectedType !== 'ALL' && b.block_type !== selectedType) return false;
            if (searchQuery.trim()) {
                const q = searchQuery.toLowerCase();
                const titleMatch = (b.block_title || '').toLowerCase().includes(q);
                const trapMatch = (b.trap || '').toLowerCase().includes(q);
                const mustMatch = b.must_remember.some(m => m.toLowerCase().includes(q));
                const rxnMatch = b.reaction_table.some(r => 
                    (r.substrate_id_or_formula || '').toLowerCase().includes(q) ||
                    (r.reagents_conditions || '').toLowerCase().includes(q) ||
                    (r.product_id_or_formula || '').toLowerCase().includes(q) ||
                    (r.note || '').toLowerCase().includes(q)
                );
                const triggerMatch = b.exam_trigger.some(et => 
                    (et.if_question_says || '').toLowerCase().includes(q) ||
                    (et.think || '').toLowerCase().includes(q)
                );
                if (!titleMatch && !trapMatch && !mustMatch && !rxnMatch && !triggerMatch) {
                    return false;
                }
            }
            return true;
        });
    }, [allBlocks, selectedPart, selectedType, searchQuery, filterOnlyBookmarked, bookmarkedIds]);

    // Keep focus index within bounds
    useEffect(() => {
        if (currentFocusIndex >= filteredBlocks.length) {
            setCurrentFocusIndex(0);
        }
    }, [filteredBlocks, currentFocusIndex]);

    // Keyboard navigation in focus mode
    useEffect(() => {
        if (viewMode !== 'focus') return;
        const handleKeyDown = (e) => {
            if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
            if (e.key === 'ArrowRight') {
                setCurrentFocusIndex(prev => (prev + 1) % filteredBlocks.length);
            } else if (e.key === 'ArrowLeft') {
                setCurrentFocusIndex(prev => (prev === 0 ? filteredBlocks.length - 1 : prev - 1));
            } else if (e.key === 'Escape') {
                setShowDrawer(false);
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [viewMode, filteredBlocks]);

    // Progress metrics
    const completionPercent = Math.round((completedIds.size / (allBlocks.length || 1)) * 100);

    // Jump to specific block
    const handleJumpToBlock = (blockId) => {
        setShowDrawer(false);
        const idx = filteredBlocks.findIndex(b => b.id === blockId);
        if (idx !== -1) {
            setCurrentFocusIndex(idx);
        } else {
            // Reset filters to show target block
            setSelectedPart('ALL');
            setSelectedType('ALL');
            setFilterOnlyBookmarked(false);
            setSearchQuery('');
            const fullIdx = allBlocks.findIndex(b => b.id === blockId);
            if (fullIdx !== -1) setCurrentFocusIndex(fullIdx);
        }
        if (viewMode !== 'focus') {
            setTimeout(() => {
                const el = document.getElementById(`block-${blockId}`);
                if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }, 100);
        }
    };

    if (!allBlocks || allBlocks.length === 0) {
        return (
            <div className="py-24 text-center text-stone-400">
                <FlaskConical className="w-12 h-12 mx-auto mb-4 text-teal-400 opacity-60 animate-pulse" />
                <p className="text-lg font-medium text-white">Loading Organic Chemistry Modules...</p>
            </div>
        );
    }

    const currentFocusBlock = filteredBlocks[currentFocusIndex] || filteredBlocks[0];

    return (
        <div className="w-full text-stone-200">
            {/* ── CHAPTER HERO BANNER ── */}
            <header className="relative mb-8 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-[#0c1017] via-[#090d14] to-[#06080d] p-6 sm:p-10 shadow-2xl backdrop-blur-xl">
                {/* Ambient Glows */}
                <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-teal-500/10 blur-3xl" />
                <div className="pointer-events-none absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-purple-500/10 blur-3xl" />

                <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
                    <div className="space-y-4 max-w-3xl">
                        <div className="flex flex-wrap items-center gap-2">
                            <ChemistryBadge variant="primary">Class 12 CBSE</ChemistryBadge>
                            <ChemistryBadge variant="glow">8 Marks Weightage</ChemistryBadge>
                            <ChemistryBadge variant="danger">High Yield Board Focus</ChemistryBadge>
                            <ChemistryBadge variant="default">{allBlocks.length} Modular Blocks</ChemistryBadge>
                        </div>

                        <h1 className="text-3xl sm:text-5xl font-black text-white tracking-tight">
                            Aldehydes, Ketones &amp; Carboxylic Acids
                        </h1>

                        <p className="text-sm sm:text-base text-stone-300 leading-relaxed max-w-2xl font-normal">
                            Systematic mastery system structured across 5 rigorous progression tracks with publication-grade 
                            chemical equations, step-by-step reaction mechanisms, examiner trap alerts, and CBSE board answer skeletons.
                        </p>

                        {/* Part Weightage Pills */}
                        <div className="pt-2 flex flex-wrap gap-2.5">
                            {['1', '2A', '2B', '3A', '3B'].map(part => {
                                const meta = PART_METADATA[part];
                                const isActive = selectedPart === part;
                                return (
                                    <button
                                        key={part}
                                        onClick={() => {
                                            setSelectedPart(isActive ? 'ALL' : part);
                                            window.scrollTo({ top: 280, behavior: 'smooth' });
                                        }}
                                        className={`px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all flex items-center gap-2 ${
                                            isActive
                                                ? `${meta.bg} ${meta.border} ${meta.text} shadow-[0_0_15px_rgba(20,184,166,0.3)]`
                                                : 'bg-white/[0.03] border-white/10 text-stone-400 hover:border-white/20 hover:text-white'
                                        }`}
                                    >
                                        <span className={`w-2 h-2 rounded-full ${meta.bg}`} />
                                        <span>Part {part} ({meta.marks})</span>
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Quick Stats & Progress Block */}
                    <div className="grid grid-cols-2 sm:grid-cols-2 gap-3 shrink-0 lg:w-72">
                        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] backdrop-blur-md">
                            <span className="text-[11px] uppercase tracking-wider text-stone-400 font-bold block mb-1">Study Progress</span>
                            <div className="flex items-baseline gap-2">
                                <span className="text-2xl font-black text-teal-400">{completionPercent}%</span>
                                <span className="text-xs text-stone-500 font-bold">({completedIds.size}/{allBlocks.length})</span>
                            </div>
                            <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden mt-2">
                                <div className="h-full bg-gradient-to-r from-teal-500 to-emerald-400 transition-all duration-300" style={{ width: `${completionPercent}%` }} />
                            </div>
                        </div>

                        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] backdrop-blur-md">
                            <span className="text-[11px] uppercase tracking-wider text-stone-400 font-bold block mb-1">Transformations</span>
                            <span className="text-2xl font-black text-sky-400">27 Reactions</span>
                            <span className="text-[10px] text-stone-500 block mt-1">Multi-step pathways</span>
                        </div>

                        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] backdrop-blur-md">
                            <span className="text-[11px] uppercase tracking-wider text-stone-400 font-bold block mb-1">CBSE Traps</span>
                            <span className="text-2xl font-black text-rose-400">30 Traps</span>
                            <span className="text-[10px] text-stone-500 block mt-1">Error prevention vault</span>
                        </div>

                        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06] backdrop-blur-md">
                            <span className="text-[11px] uppercase tracking-wider text-stone-400 font-bold block mb-1">Structure Lab</span>
                            <span className="text-2xl font-black text-amber-400">{structureLibrary.length || 7} Models</span>
                            <span className="text-[10px] text-stone-500 block mt-1">Orbital hybridization</span>
                        </div>
                    </div>
                </div>
            </header>

            {/* ── STICKY CONTROL & MODE SWITCHER BAR ── */}
            <div className="sticky top-16 z-30 mb-8 rounded-2xl border border-white/10 bg-[#0a0d14]/95 p-3 sm:p-4 backdrop-blur-xl shadow-xl">
                <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
                    {/* View Mode Switcher (6 Dedicated Views) */}
                    <div className="flex items-center gap-1 p-1 bg-black/40 rounded-xl border border-white/5 overflow-x-auto no-scrollbar">
                        {[
                            { id: 'flow', label: 'Study Stream', icon: Grid },
                            { id: 'focus', label: 'Zen Focus (1x1)', icon: Maximize2 },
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
                                    className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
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

                    {/* Search and Jump Drawer Button */}
                    <div className="flex items-center gap-2">
                        <div className="relative flex-1 sm:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-stone-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search Aldol, PCC, HVZ, Acidity..."
                                className="w-full pl-9 pr-8 py-2 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-white placeholder-stone-500 focus:outline-none focus:border-teal-500/50 transition-colors"
                            />
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-stone-400 hover:text-white"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            )}
                        </div>

                        {/* Quick Jump Drawer */}
                        <button
                            onClick={() => setShowDrawer(true)}
                            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/[0.04] border border-white/10 hover:border-white/20 text-xs text-stone-300 hover:text-white transition-all shrink-0"
                            title="Jump to any block"
                        >
                            <Compass className="w-4 h-4 text-teal-400" />
                            <span className="hidden sm:inline">Jump</span>
                            <span className="text-[10px] bg-teal-500/20 text-teal-300 px-1.5 py-0.5 rounded-full font-bold">
                                {allBlocks.length}
                            </span>
                        </button>

                        {/* Bookmarks Filter Toggle */}
                        <button
                            onClick={() => setFilterOnlyBookmarked(prev => !prev)}
                            className={`p-2 rounded-xl border text-xs transition-all ${
                                filterOnlyBookmarked
                                    ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.3)]'
                                    : 'bg-white/[0.04] border-white/10 text-stone-400 hover:text-white'
                            }`}
                            title="Filter saved bookmarks"
                        >
                            <Bookmark className={`w-4 h-4 ${filterOnlyBookmarked ? 'fill-current' : ''}`} />
                        </button>
                    </div>
                </div>

                {/* Sub-Filters: Part & Type Selector (Visible in flow and focus modes) */}
                {['flow', 'focus', 'matrix'].includes(viewMode) && (
                    <div className="mt-3 pt-3 border-t border-white/[0.06] flex items-center justify-between gap-3 overflow-x-auto no-scrollbar">
                        <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[10px] font-extrabold text-stone-500 uppercase tracking-wider mr-1">Part:</span>
                            {['ALL', '1', '2A', '2B', '3A', '3B'].map(part => {
                                const isActive = selectedPart === part;
                                return (
                                    <button
                                        key={part}
                                        onClick={() => setSelectedPart(part)}
                                        className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                                            isActive
                                                ? 'bg-teal-500 text-white shadow-[0_0_12px_rgba(20,184,166,0.4)]'
                                                : 'bg-white/[0.03] text-stone-400 hover:text-white hover:bg-white/[0.06]'
                                        }`}
                                    >
                                        {part === 'ALL' ? 'All Parts' : `Part ${part}`}
                                    </button>
                                );
                            })}
                        </div>

                        {/* Type Pills */}
                        <div className="flex items-center gap-1.5 shrink-0">
                            <span className="text-[10px] font-extrabold text-stone-500 uppercase tracking-wider mr-1">Type:</span>
                            {[
                                { id: 'ALL', label: 'All Types' },
                                { id: 'reaction', label: 'Reactions' },
                                { id: 'concept', label: 'Concepts' },
                                { id: 'reagent_choice', label: 'Reagents' },
                                { id: 'structure_naming', label: 'Nomenclature' }
                            ].map(t => (
                                <button
                                    key={t.id}
                                    onClick={() => setSelectedType(t.id)}
                                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                                        selectedType === t.id
                                            ? 'bg-sky-500/20 border border-sky-400/50 text-sky-300'
                                            : 'text-stone-400 hover:text-stone-200'
                                    }`}
                                >
                                    {t.label}
                                </button>
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* ── ACTIVE FILTER STATUS BAR ── */}
            <div className="mb-6 flex items-center justify-between text-xs text-stone-400">
                <div className="flex items-center gap-2">
                    <span className="text-white font-bold">{filteredBlocks.length}</span>
                    <span>study block{filteredBlocks.length !== 1 ? 's' : ''} matched</span>
                    {selectedPart !== 'ALL' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-teal-500/10 text-teal-300 border border-teal-500/20">
                            Part {selectedPart}
                            <X className="w-3 h-3 cursor-pointer" onClick={() => setSelectedPart('ALL')} />
                        </span>
                    )}
                    {selectedType !== 'ALL' && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-500/10 text-sky-300 border border-sky-500/20">
                            {BLOCK_TYPE_CONFIG[selectedType]?.label || selectedType}
                            <X className="w-3 h-3 cursor-pointer" onClick={() => setSelectedType('ALL')} />
                        </span>
                    )}
                    {filterOnlyBookmarked && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/20">
                            Bookmarked Only
                            <X className="w-3 h-3 cursor-pointer" onClick={() => setFilterOnlyBookmarked(false)} />
                        </span>
                    )}
                    {searchQuery && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 text-amber-300 border border-amber-500/20">
                            "{searchQuery}"
                            <X className="w-3 h-3 cursor-pointer" onClick={() => setSearchQuery('')} />
                        </span>
                    )}
                </div>

                <div className="hidden sm:flex items-center gap-3">
                    <span className="flex items-center gap-1.5 text-stone-500">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.5)]" />
                        CBSE Mark Allocation Engine Active
                    </span>
                </div>
            </div>

            {/* ─────────────────────────────────────────────────────────────
                MODE 1: SYSTEMATIC STUDY STREAM (All matched blocks in flow)
               ───────────────────────────────────────────────────────────── */}
            {viewMode === 'flow' && (
                <div className="space-y-8 animate-fade-in">
                    {filteredBlocks.map((block) => (
                        <StudyBlockCard
                            key={block.id}
                            block={block}
                            isBookmarked={bookmarkedIds.has(block.id)}
                            isCompleted={completedIds.has(block.id)}
                            onToggleBookmark={() => toggleBookmark(block.id)}
                            onToggleComplete={() => toggleComplete(block.id)}
                            onJumpToBlock={handleJumpToBlock}
                        />
                    ))}

                    {filteredBlocks.length === 0 && (
                        <div className="py-20 text-center rounded-3xl border border-white/5 bg-[#0e1118] p-8">
                            <Compass className="w-12 h-12 mx-auto mb-3 text-stone-500" />
                            <h3 className="text-lg font-bold text-white mb-1">No Study Blocks Found</h3>
                            <p className="text-sm text-stone-400 mb-4">No content matched your current filters.</p>
                            <button
                                onClick={() => {
                                    setSelectedPart('ALL');
                                    setSelectedType('ALL');
                                    setFilterOnlyBookmarked(false);
                                    setSearchQuery('');
                                }}
                                className="px-4 py-2 rounded-xl bg-teal-500 text-white font-bold text-xs shadow-lg hover:bg-teal-400 transition-colors"
                            >
                                Reset All Filters
                            </button>
                        </div>
                    )}
                </div>
            )}

            {/* ─────────────────────────────────────────────────────────────
                MODE 2: ZEN FOCUS DECK (1 Block at a Time with Smooth Keyboard Nav)
               ───────────────────────────────────────────────────────────── */}
            {viewMode === 'focus' && currentFocusBlock && (
                <div className="max-w-4xl mx-auto animate-fade-in">
                    {/* Focus Counter & Progress */}
                    <div className="mb-4 flex items-center justify-between text-xs text-stone-400">
                        <div className="flex items-center gap-2">
                            <span className="font-bold text-teal-400">Block {currentFocusIndex + 1}</span>
                            <span>of {filteredBlocks.length}</span>
                        </div>
                        <div className="flex items-center gap-3">
                            <span className="text-[11px] text-stone-500">Use ← → arrow keys to navigate</span>
                            <button
                                onClick={() => setShowDrawer(true)}
                                className="text-teal-400 font-bold hover:underline"
                            >
                                Jump to Block
                            </button>
                        </div>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden mb-6">
                        <div
                            className="h-full bg-gradient-to-r from-teal-500 to-emerald-400 transition-all duration-300"
                            style={{ width: `${((currentFocusIndex + 1) / filteredBlocks.length) * 100}%` }}
                        />
                    </div>

                    {/* Single Focused Card */}
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={currentFocusBlock.id}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -15 }}
                            transition={{ duration: 0.2 }}
                        >
                            <StudyBlockCard
                                block={currentFocusBlock}
                                isBookmarked={bookmarkedIds.has(currentFocusBlock.id)}
                                isCompleted={completedIds.has(currentFocusBlock.id)}
                                onToggleBookmark={() => toggleBookmark(currentFocusBlock.id)}
                                onToggleComplete={() => toggleComplete(currentFocusBlock.id)}
                                onJumpToBlock={handleJumpToBlock}
                                isFocusMode={true}
                            />
                        </motion.div>
                    </AnimatePresence>

                    {/* Bottom Deck Navigation Buttons */}
                    <div className="mt-8 flex items-center justify-between gap-4">
                        <button
                            onClick={() => setCurrentFocusIndex(prev => (prev === 0 ? filteredBlocks.length - 1 : prev - 1))}
                            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-white/[0.04] border border-white/10 hover:border-teal-500/40 hover:bg-white/[0.08] text-sm font-bold text-stone-200 transition-all active:scale-95"
                        >
                            <ChevronLeft className="w-4 h-4 text-teal-400" />
                            <span>Previous Block</span>
                        </button>

                        <span className="text-xs font-bold text-stone-500">
                            {currentFocusBlock.id} • Part {currentFocusBlock.source_part}
                        </span>

                        <button
                            onClick={() => setCurrentFocusIndex(prev => (prev + 1) % filteredBlocks.length)}
                            className="flex items-center gap-2 px-6 py-3 rounded-2xl bg-gradient-to-r from-teal-500 to-emerald-600 hover:from-teal-400 hover:to-emerald-500 text-sm font-bold text-white shadow-[0_0_25px_rgba(20,184,166,0.3)] transition-all active:scale-95"
                        >
                            <span>Next Block</span>
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>
            )}

            {/* ─────────────────────────────────────────────────────────────
                MODE 3: REACTION MASTER MATRIX (Searchable Chemical Transformations)
               ───────────────────────────────────────────────────────────── */}
            {viewMode === 'matrix' && (
                <ReactionMatrixView blocks={allBlocks} onJumpToBlock={handleJumpToBlock} />
            )}

            {/* ─────────────────────────────────────────────────────────────
                MODE 4: MOLECULAR STRUCTURE LAB (2D / Hybrid Visualizer)
               ───────────────────────────────────────────────────────────── */}
            {viewMode === 'structures' && (
                <MolecularLabView 
                    structures={structureLibrary} 
                    activeId={activeStructureId} 
                    onSelectStructure={setActiveStructureId} 
                />
            )}

            {/* ─────────────────────────────────────────────────────────────
                MODE 5: EXAMINER TRAPS VAULT (30 High-Yield CBSE Pitfalls)
               ───────────────────────────────────────────────────────────── */}
            {viewMode === 'traps' && (
                <TrapsVaultView blocks={allBlocks} onJumpToBlock={handleJumpToBlock} />
            )}

            {/* ─────────────────────────────────────────────────────────────
                MODE 6: CBSE EXAM STRATEGY & ANSWER SKELETONS BANK
               ───────────────────────────────────────────────────────────── */}
            {viewMode === 'triggers' && (
                <TriggersBankView blocks={allBlocks} onJumpToBlock={handleJumpToBlock} />
            )}

            {/* ── JUMP-TO-BLOCK SLIDE-OVER DRAWER ── */}
            <AnimatePresence>
                {showDrawer && (
                    <div className="fixed inset-0 z-50 flex justify-end">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setShowDrawer(false)}
                            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                        />

                        <motion.div
                            initial={{ x: '100%' }}
                            animate={{ x: 0 }}
                            exit={{ x: '100%' }}
                            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                            className="relative z-10 w-full max-w-md bg-[#0d1017] border-l border-white/10 h-full flex flex-col shadow-2xl"
                        >
                            {/* Drawer Header */}
                            <div className="p-5 border-b border-white/10 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <Compass className="w-5 h-5 text-teal-400" />
                                    <h3 className="font-extrabold text-white text-base">Module Navigator</h3>
                                    <span className="text-xs bg-teal-500/20 text-teal-300 px-2 py-0.5 rounded-full font-bold">
                                        {allBlocks.length} Blocks
                                    </span>
                                </div>
                                <button
                                    onClick={() => setShowDrawer(false)}
                                    className="p-1.5 rounded-lg bg-white/5 text-stone-400 hover:text-white"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Drawer Block Grid by Part */}
                            <div className="p-5 overflow-y-auto space-y-6 flex-1">
                                {['1', '2A', '2B', '3A', '3B'].map(part => {
                                    const meta = PART_METADATA[part];
                                    const partBlocks = allBlocks.filter(b => b.source_part === part);
                                    return (
                                        <div key={part}>
                                            <div className="flex items-center gap-2 mb-3">
                                                <span className={`px-2.5 py-0.5 rounded-full text-xs font-black ${meta.bg} ${meta.text} border ${meta.border}`}>
                                                    Part {part}
                                                </span>
                                                <h4 className="text-xs font-bold text-white">{meta.title}</h4>
                                                <span className="text-[10px] text-stone-500">({partBlocks.length})</span>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                                {partBlocks.map(b => (
                                                    <button
                                                        key={b.id}
                                                        onClick={() => handleJumpToBlock(b.id)}
                                                        className="p-2.5 rounded-xl border border-white/5 bg-white/[0.02] hover:bg-white/[0.06] hover:border-teal-500/30 text-left transition-all flex items-start gap-2.5 group"
                                                    >
                                                        <span className="w-6 h-6 rounded-lg bg-white/5 border border-white/10 text-teal-400 font-mono text-[10px] font-black flex items-center justify-center shrink-0 group-hover:bg-teal-500/20 group-hover:border-teal-500/40">
                                                            {b.block_number}
                                                        </span>
                                                        <div className="flex-1 min-w-0">
                                                            <div className="text-xs font-bold text-white group-hover:text-teal-300 transition-colors truncate">
                                                                {b.block_title}
                                                            </div>
                                                            <div className="text-[10px] text-stone-500 capitalize">
                                                                {b.block_type.replace(/_/g, ' ')}
                                                            </div>
                                                        </div>
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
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

/* ─────────────────────────────────────────────────────────────
   StudyBlockCard Component
   Renders a publication-grade organic study block card
   ───────────────────────────────────────────────────────────── */
const StudyBlockCard = ({
    block,
    isBookmarked,
    isCompleted,
    onToggleBookmark,
    onToggleComplete,
    onJumpToBlock,
    isFocusMode = false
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
        <article
            id={`block-${block.id}`}
            className={`relative rounded-3xl border transition-all duration-300 ${
                isFocusMode
                    ? 'border-white/15 bg-[#0d1017] shadow-2xl p-6 sm:p-10'
                    : 'border-white/10 bg-[#0b0e14] hover:border-white/20 p-6 sm:p-8 shadow-xl'
            } ${isCompleted ? 'ring-1 ring-emerald-500/30' : ''}`}
        >
            {/* Top Bar: Badges, Controls, Bookmark & Complete */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-4 border-b border-white/[0.06]">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="w-8 h-8 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-300 font-mono text-xs font-black flex items-center justify-center">
                        #{block.block_number}
                    </span>
                    <span className="font-mono text-xs font-bold text-stone-400 px-2 py-0.5 rounded-lg bg-white/5 border border-white/5">
                        {block.id}
                    </span>
                    <span className={`px-2.5 py-1 rounded-xl text-xs font-bold border ${partMeta.bg} ${partMeta.text} ${partMeta.border}`}>
                        Part {block.source_part}
                    </span>
                    <ChemistryBadge variant={typeConfig.variant}>
                        {typeConfig.label}
                    </ChemistryBadge>
                    {block.priority && (
                        <span className="text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-md bg-white/5 text-stone-400 border border-white/5">
                            {block.priority}
                        </span>
                    )}
                </div>

                <div className="flex items-center gap-2">
                    {/* Mark as Mastered / Completed */}
                    <button
                        onClick={onToggleComplete}
                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                            isCompleted
                                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.3)]'
                                : 'bg-white/[0.02] border-white/10 text-stone-400 hover:text-white hover:border-white/20'
                        }`}
                        title={isCompleted ? 'Marked as Mastered' : 'Mark block as complete'}
                    >
                        <CheckCircle2 className={`w-3.5 h-3.5 ${isCompleted ? 'text-emerald-400' : 'text-stone-500'}`} />
                        <span className="hidden sm:inline">{isCompleted ? 'Mastered' : 'Mark Done'}</span>
                    </button>

                    {/* Bookmark Toggle */}
                    <button
                        onClick={onToggleBookmark}
                        className={`p-2 rounded-xl border transition-all ${
                            isBookmarked
                                ? 'bg-amber-500/20 border-amber-400 text-amber-300 shadow-[0_0_12px_rgba(251,191,36,0.3)]'
                                : 'bg-white/[0.02] border-white/5 text-stone-500 hover:text-stone-300 hover:border-white/10'
                        }`}
                        title={isBookmarked ? 'Remove Bookmark' : 'Bookmark for revision'}
                    >
                        <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-current' : ''}`} />
                    </button>
                </div>
            </div>

            {/* Block Main Title with KaTeX */}
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight mb-4">
                <FormatText text={block.block_title} />
            </h2>

            {/* ── VECTOR CHEMICAL DIAGRAM ENGINE ── */}
            <div className="mb-6">
                <OrganicDiagramEngine block={block} />
            </div>

            {/* ── MUST REMEMBER (NCERT Golden Core Rules) ── */}
            {block.must_remember && block.must_remember.length > 0 && (
                <div className="mb-6 space-y-2.5">
                    <span className="text-[11px] font-black uppercase tracking-wider text-teal-400 flex items-center gap-1.5 mb-2">
                        <Sparkles className="w-3.5 h-3.5 text-teal-400" />
                        <span>High-Yield Core Rules (NCERT Golden Foundation):</span>
                    </span>
                    <div className="grid grid-cols-1 gap-2">
                        {block.must_remember.map((rule, idx) => (
                            <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5">
                                <span className="w-1.5 h-1.5 rounded-full bg-teal-400 shrink-0 mt-2 shadow-[0_0_8px_rgba(45,212,191,0.6)]" />
                                <div className="text-xs sm:text-sm text-stone-200 leading-relaxed font-normal">
                                    <FormatText text={rule} />
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ── REACTION MASTER TABLE (Detailed Chemical Equations) ── */}
            {block.reaction_table && block.reaction_table.length > 0 && (
                <div className="mb-6 p-5 rounded-2xl bg-gradient-to-br from-[#0c1017] to-[#090c12] border border-teal-500/20 shadow-md">
                    <div className="flex items-center justify-between mb-3 pb-2 border-b border-white/[0.06]">
                        <span className="text-xs font-black uppercase tracking-wider text-teal-400 flex items-center gap-1.5">
                            <FlaskConical className="w-4 h-4 text-teal-400" />
                            <span>Chemical Transformations ({block.reaction_table.length} Pathway{block.reaction_table.length > 1 ? 's' : ''}):</span>
                        </span>
                    </div>

                    <div className="space-y-3">
                        {block.reaction_table.map((rxn, rIdx) => (
                            <div key={rIdx} className="p-4 rounded-xl bg-white/[0.02] border border-white/10 hover:border-teal-500/30 transition-all">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-2">
                                    {/* Equation Row */}
                                    <div className="flex flex-wrap items-center gap-2 text-xs sm:text-sm">
                                        <div className="px-3 py-1.5 rounded-lg bg-sky-500/10 border border-sky-500/20 text-sky-200 font-mono font-bold">
                                            <FormatText text={rxn.substrate_id_or_formula} />
                                        </div>

                                        <div className="flex flex-col items-center px-2 text-teal-400">
                                            <span className="text-[10px] font-bold text-amber-300">
                                                <FormatText text={rxn.reagents_conditions} />
                                            </span>
                                            <div className="flex items-center gap-1">
                                                <div className="h-0.5 w-8 bg-teal-400/80" />
                                                <ArrowRight className="w-3.5 h-3.5 text-teal-400 -ml-1" />
                                            </div>
                                        </div>

                                        <div className="px-3 py-1.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-200 font-mono font-bold">
                                            <FormatText text={rxn.product_id_or_formula} />
                                        </div>
                                    </div>

                                    {/* Copy Equation Button */}
                                    <button
                                        onClick={() => handleCopyReaction(rxn, rIdx)}
                                        className="self-end md:self-center p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white text-xs transition-colors shrink-0"
                                        title="Copy reaction text"
                                    >
                                        {copiedIndex === rIdx ? (
                                            <span className="flex items-center gap-1 text-emerald-400 text-[10px] font-bold">
                                                <CheckCheck className="w-3 h-3" /> Copied
                                            </span>
                                        ) : (
                                            <Copy className="w-3.5 h-3.5" />
                                        )}
                                    </button>
                                </div>

                                {rxn.note && (
                                    <div className="text-[11px] text-stone-400 mt-2 pt-2 border-t border-white/[0.04] flex items-start gap-1.5">
                                        <span className="text-teal-400 font-bold uppercase tracking-wider text-[9px] shrink-0 mt-0.5">Note:</span>
                                        <FormatText text={rxn.note} />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ── STEP-BY-STEP MECHANISM STEPS ── */}
            {block.mechanism_sketch && block.mechanism_sketch.steps && (
                <div className="mb-6 p-5 rounded-2xl bg-[#080b11] border border-sky-500/20">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-sky-400 mb-3">
                        <Zap className="w-4 h-4 text-sky-400" />
                        <span>Curved-Arrow Electron Flow &amp; Bond Rearrangements:</span>
                    </div>

                    <div className="space-y-2.5">
                        {block.mechanism_sketch.steps.map((st, sIdx) => (
                            <div key={sIdx} className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5">
                                    <span className="w-6 h-6 rounded-lg bg-sky-500/10 text-sky-300 font-mono text-xs font-black flex items-center justify-center shrink-0">
                                        {st.step_index || sIdx + 1}
                                    </span>
                                    <div className="text-xs text-stone-300">
                                        <span className="font-bold text-white">
                                            <FormatText text={st.source_atom} />
                                        </span>
                                        <span className="mx-2 text-sky-400">↷ attacks</span>
                                        <span className="font-bold text-white">
                                            <FormatText text={st.target_atom} />
                                        </span>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2 shrink-0 text-[11px]">
                                    {st.bond_formed && (
                                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-mono">
                                            + <FormatText text={st.bond_formed} />
                                        </span>
                                    )}
                                    {st.bond_broken && (
                                        <span className="px-2 py-0.5 rounded-md bg-rose-500/10 border border-rose-500/20 text-rose-300 font-mono">
                                            - <FormatText text={st.bond_broken} />
                                        </span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ── EXAMINER TRAP ALERT ── */}
            {block.trap && (
                <div className="mb-6 p-4 rounded-2xl bg-gradient-to-br from-rose-950/30 via-[#140b0f] to-transparent border border-rose-500/30 shadow-lg">
                    <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-400 flex items-center justify-center shrink-0 mt-0.5 shadow-[0_0_12px_rgba(244,63,94,0.3)]">
                            <ShieldAlert className="w-4 h-4" />
                        </div>
                        <div className="space-y-1">
                            <span className="text-[11px] font-black uppercase tracking-wider text-rose-400 block">
                                CBSE Examiner Trap (Zero Mark Hazard):
                            </span>
                            <div className="text-xs sm:text-sm text-stone-200 font-normal leading-relaxed">
                                <FormatText text={block.trap} />
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* ── CBSE EXAM STRATEGY & TRIGGER ── */}
            {block.exam_trigger && block.exam_trigger.length > 0 && (
                <div className="mb-6 p-5 rounded-2xl bg-[#090e17] border border-amber-500/20">
                    <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-amber-400 mb-3">
                        <Award className="w-4 h-4 text-amber-400" />
                        <span>CBSE Board Question Trigger &amp; Topper Answer Skeleton:</span>
                    </div>

                    <div className="space-y-4">
                        {block.exam_trigger.map((et, eIdx) => (
                            <div key={eIdx} className="space-y-3 p-4 rounded-xl bg-white/[0.02] border border-white/5">
                                <div className="space-y-1">
                                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                                        If Question Says:
                                    </span>
                                    <div className="text-xs sm:text-sm text-amber-200 font-semibold italic bg-amber-500/5 p-2.5 rounded-lg border border-amber-500/10">
                                        "<FormatText text={et.if_question_says} />"
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider block">
                                        Strategic Concept:
                                    </span>
                                    <div className="text-xs text-stone-200">
                                        <FormatText text={et.think} />
                                    </div>
                                </div>

                                {et.answer_skeleton && et.answer_skeleton.length > 0 && (
                                    <div className="space-y-1.5 pt-2 border-t border-white/[0.04]">
                                        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">
                                            Topper Answer Skeleton (CBSE Step Marking Scheme):
                                        </span>
                                        <div className="space-y-1.5">
                                            {et.answer_skeleton.map((step, sIdx) => (
                                                <div key={sIdx} className="flex items-start gap-2 text-xs text-stone-300">
                                                    <span className="w-4 h-4 rounded-md bg-emerald-500/20 text-emerald-400 font-mono text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">
                                                        {sIdx + 1}
                                                    </span>
                                                    <div className="flex-1">
                                                        <FormatText text={step} />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* ── CROSS REFERENCES ── */}
            {block.cross_ref && block.cross_ref.length > 0 && (
                <div className="pt-4 border-t border-white/[0.06] flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] uppercase font-bold tracking-wider text-stone-500">Connected Blocks:</span>
                    {block.cross_ref.map((crId, idx) => (
                        <button
                            key={idx}
                            onClick={() => onJumpToBlock(crId)}
                            className="px-2.5 py-1 rounded-lg bg-teal-500/10 hover:bg-teal-500/20 border border-teal-500/30 text-teal-300 font-mono text-xs font-bold transition-all hover:scale-105"
                        >
                            → {crId}
                        </button>
                    ))}
                </div>
            )}
        </article>
    );
};

/* ─────────────────────────────────────────────────────────────
   ReactionMatrixView Component (Mode 3: Searchable Reaction Grid)
   ───────────────────────────────────────────────────────────── */
const ReactionMatrixView = ({ blocks, onJumpToBlock }) => {
    const [searchTerm, setSearchTerm] = useState('');

    // Extract all individual reactions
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
            {/* Header info */}
            <div className="p-6 rounded-3xl border border-teal-500/20 bg-gradient-to-br from-[#0c1219] via-[#090d14] to-black/60 shadow-xl backdrop-blur-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                    <div>
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <FlaskConical className="w-5 h-5 text-teal-400" />
                            Aldehydes, Ketones &amp; Carboxylic Acids — Reaction Master Matrix
                        </h2>
                        <p className="text-xs text-stone-300 mt-1">
                            High-density catalog of all {allReactions.length} named transformations, reagents, catalysts, temperatures, and products.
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

                <div className="flex items-center gap-2 text-xs text-stone-400">
                    <span className="font-bold text-teal-400">{filteredReactions.length}</span>
                    <span>reactions match search</span>
                </div>
            </div>

            {/* Reaction Grid */}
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
                                        Jump to {rxn.blockId} →
                                    </button>
                                </div>

                                <h3 className="text-sm font-bold text-white mb-3 group-hover:text-teal-300 transition-colors">
                                    <FormatText text={rxn.blockTitle} />
                                </h3>

                                {/* Substrate -> Reagents -> Product Card */}
                                <div className="p-3.5 rounded-xl bg-white/[0.02] border border-white/5 space-y-2 mb-3">
                                    <div className="text-xs">
                                        <span className="text-[10px] font-bold text-sky-400 uppercase tracking-wider block">Substrate:</span>
                                        <div className="font-mono text-white mt-0.5">
                                            <FormatText text={rxn.substrate_id_or_formula} />
                                        </div>
                                    </div>

                                    <div className="text-xs">
                                        <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">Reagents &amp; Conditions:</span>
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
                                    <span className="text-stone-500 font-bold mr-1">KEY:</span>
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
                            <span className="text-xs text-stone-400">Class 12 Carbonyl Standard</span>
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

                {/* Atom Hybridization and Connectivity Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Atom Hybridizations */}
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-3">
                        <span className="text-xs font-black uppercase tracking-wider text-sky-400 block">
                            Atom Hybridization &amp; Formal Charges:
                        </span>
                        {activeCompound.atoms && activeCompound.atoms.length > 0 ? (
                            <div className="space-y-2">
                                {activeCompound.atoms.map((a, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-black/40 border border-white/5 text-xs">
                                        <div className="flex items-center gap-2">
                                            <span className="w-7 h-7 rounded-lg bg-sky-500/10 text-sky-400 font-mono font-bold flex items-center justify-center">
                                                {a.atom_id}
                                            </span>
                                            <span className="text-stone-300 font-bold">{a.element} Atom</span>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <span className="px-2 py-0.5 rounded-md bg-white/5 text-stone-300 font-mono">
                                                {a.hybridization}
                                            </span>
                                            <span className="font-mono text-teal-400 font-bold">
                                                <FormatText text={a.formal_charge} />
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-xs text-stone-500 italic">Planar trigonal geometry with polarized carbonyl pi-cloud.</p>
                        )}
                    </div>

                    {/* Connectivity & Bond Orders */}
                    <div className="p-5 rounded-2xl bg-white/[0.02] border border-white/5 space-y-3">
                        <span className="text-xs font-black uppercase tracking-wider text-emerald-400 block">
                            Bond Architecture &amp; Overlap Types:
                        </span>
                        {activeCompound.connectivity && activeCompound.connectivity.length > 0 ? (
                            <div className="space-y-2">
                                {activeCompound.connectivity.map((b, idx) => (
                                    <div key={idx} className="flex items-center justify-between p-2.5 rounded-xl bg-black/40 border border-white/5 text-xs">
                                        <div className="flex items-center gap-2 font-mono text-stone-300">
                                            <span className="font-bold text-white">{b.source}</span>
                                            <span className="text-stone-500">─</span>
                                            <span className="font-bold text-white">{b.target}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-mono text-[10px]">
                                                {b.bond_type}
                                            </span>
                                            <span className="text-[10px] text-stone-400 font-mono">
                                                {b.bond_order?.replace(/_/g, ' ')}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-xs text-stone-500 italic">Standard sp2 hybridized carbonyl connectivity with high dipole moment.</p>
                        )}
                    </div>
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
            {/* Header Banner */}
            <div className="p-6 rounded-3xl border border-rose-500/30 bg-gradient-to-br from-rose-950/20 via-[#13090e] to-black/60 shadow-xl backdrop-blur-xl">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                    <div>
                        <h2 className="text-xl font-bold text-white flex items-center gap-2">
                            <ShieldAlert className="w-5 h-5 text-rose-400" />
                            CBSE Board Examiner Traps Vault ({trapBlocks.length} Critical Hazards)
                        </h2>
                        <p className="text-xs text-stone-300 mt-1">
                            High-frequency examination pitfalls where students routinely lose full marks.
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

            {/* Traps Grid */}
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
                                        Jump to {b.id} →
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
            {/* Header Banner */}
            <div className="p-6 rounded-3xl border border-amber-500/30 bg-gradient-to-br from-amber-950/20 via-[#130f09] to-black/60 shadow-xl backdrop-blur-xl">
                <h2 className="text-xl font-bold text-white flex items-center gap-2 mb-1">
                    <Award className="w-5 h-5 text-amber-400" />
                    CBSE Board Question Triggers &amp; Topper Step Marking Guide
                </h2>
                <p className="text-xs text-stone-300">
                    Learn the exact phrase patterns that appear in board papers and the official scoring keywords required to achieve 100% marks.
                </p>
            </div>

            {/* Triggers List */}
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
                                View Full Module →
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

with open(output_path, 'w', encoding='utf-8') as f:
    f.write(code)

print("OrganicChapterExplorer.jsx written successfully!")
