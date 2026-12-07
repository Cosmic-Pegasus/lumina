import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BlockMath, InlineMath } from 'react-katex';
import 'katex/dist/katex.min.css';

/**
 * PEStudyCardRenderer — Dark Mode Pill Navigation
 * 
 * V5: Ultra-premium dark mode aesthetic, but organized into a clean, 
 * professional tabbed interface using a sticky pill navigation bar.
 */

const NAV_TABS = [
    { id: 'foundation', label: 'Foundation', icon: '🚀' },
    { id: 'formulas', label: 'Formulas', icon: '📐' },
    { id: 'patterns', label: 'Exam Patterns', icon: '🎯' },
    { id: 'lists', label: 'Classifications', icon: '📋' },
    { id: 'writing', label: 'Answer Guide', icon: '✍️' },
    { id: 'traps', label: 'Priority & Traps', icon: '🏆' },
];

// ─── SOURCE TAG BADGES ───────────────────────────────────────
const SOURCE_COLORS = {
    SOURCED: { bg: 'bg-emerald-500/10', text: 'text-emerald-400', border: 'border-emerald-500/20', label: 'NCERT' },
    CONSTRUCTED: { bg: 'bg-violet-500/10', text: 'text-violet-400', border: 'border-violet-500/20', label: 'Constructed' },
    SUPPLEMENTARY_INTERNET: { bg: 'bg-blue-500/10', text: 'text-blue-400', border: 'border-blue-500/20', label: 'Supplementary' },
};

function SourceBadge({ tag }) {
    const style = SOURCE_COLORS[tag] || SOURCE_COLORS.SOURCED;
    return (
        <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest border ${style.border} ${style.text} ${style.bg}`}>
            {style.label}
        </span>
    );
}

// ─── TEXT PARSER (Adapted for dark mode) ───────────────────────
function parseContent(text) {
    if (!text) return null;
    let cleaned = text.replace(/\[cite:.*?\]/g, '');
    const parts = [];
    const regex = /(\$\$[\s\S]+?\$\$)|(\$[^$]+\$)|(\*\*[^*]+\*\*)/g;
    let lastIndex = 0;
    let match;
    let key = 0;

    while ((match = regex.exec(cleaned)) !== null) {
        if (match.index > lastIndex) {
            parts.push(<span key={key++}>{cleaned.slice(lastIndex, match.index)}</span>);
        }
        if (match[1]) {
            const latex = match[1].slice(2, -2);
            try {
                parts.push(<div key={key++} className="my-6 overflow-x-auto bg-black/40 p-6 rounded-xl border border-white/5 shadow-inner flex justify-center"><BlockMath math={latex} /></div>);
            } catch {
                parts.push(<code key={key++} className="block font-mono text-slate-400 bg-black/40 p-4 rounded-lg">{latex}</code>);
            }
        } else if (match[2]) {
            const latex = match[2].slice(1, -1);
            try {
                parts.push(<InlineMath key={key++} math={latex} />);
            } catch {
                parts.push(<code key={key++} className="font-mono text-slate-400">{latex}</code>);
            }
        } else if (match[3]) {
            parts.push(<strong key={key++} className="font-semibold text-white bg-white/10 px-1.5 rounded">{match[3].slice(2, -2)}</strong>);
        }
        lastIndex = match.index + match[0].length;
    }

    if (lastIndex < cleaned.length) {
        parts.push(<span key={key++}>{cleaned.slice(lastIndex)}</span>);
    }
    return parts.length > 0 ? parts : cleaned;
}

// ═══════════════════════════════════════════════════════════════
//  PREMIUM DARK COMPONENTS
// ═══════════════════════════════════════════════════════════════

function SectionFoundation({ data }) {
    if (!data) return null;
    return (
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-12">
            {/* Hero Header */}
            <div className="mb-16">
                <div className="flex items-center gap-4 mb-6">
                    <span className="inline-block px-3 py-1 bg-white/10 text-white rounded-md font-mono text-xs uppercase tracking-widest border border-white/10 backdrop-blur-md">
                        Unit {data.unit_number}
                    </span>
                    <div className="h-px flex-1 bg-gradient-to-r from-white/20 to-transparent"></div>
                    <span className="text-slate-400 font-mono text-xs uppercase tracking-widest">{data.marks_weightage_total} Marks Total</span>
                </div>
                <h1 className="text-5xl md:text-7xl font-bold text-white tracking-tight leading-tight">
                    {data.unit_title}
                </h1>
            </div>

            {/* Definitions Grid */}
            {data.key_definitions?.length > 0 && (
                <div className="space-y-8">
                    <h3 className="text-sm font-mono text-slate-400 uppercase tracking-widest flex items-center gap-3">
                        <span className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.8)]"></span> Core Definitions
                    </h3>
                    <div className="grid md:grid-cols-2 gap-6">
                        {data.key_definitions.map((def, idx) => (
                            <div key={idx} className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 backdrop-blur-xl hover:bg-white/[0.04] transition-colors group">
                                <div className="flex justify-between items-start mb-6">
                                    <h4 className="text-xl font-semibold text-white group-hover:text-indigo-400 transition-colors">{def.term}</h4>
                                    <SourceBadge tag={def.source_tag} />
                                </div>
                                <p className="text-slate-300 text-base leading-relaxed mb-6 font-light">
                                    {def.precise_board_definition}
                                </p>
                                <div className="bg-indigo-500/10 rounded-xl p-5 border border-indigo-500/20 relative">
                                    <span className="absolute -top-3 -left-2 text-4xl text-indigo-500/30 font-serif">"</span>
                                    <p className="text-indigo-200 text-sm leading-relaxed relative z-10 italic">
                                        {def.plain_english_translation}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

function SectionFormulas({ data }) {
    if (!data?.length) return null;
    return (
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-12">
            <h3 className="text-sm font-mono text-slate-400 uppercase tracking-widest flex items-center gap-3 mb-10">
                <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]"></span> Applied Concepts
            </h3>
            <div className="grid md:grid-cols-2 gap-8">
                {data.map((formula, idx) => (
                    <div key={idx} className="bg-gradient-to-br from-white/[0.05] to-transparent border border-white/10 rounded-3xl p-1 shadow-lg">
                        <div className="bg-slate-950 rounded-[1.4rem] p-8 h-full flex flex-col">
                            <div className="flex justify-between items-start mb-8">
                                <h4 className="text-lg font-semibold text-white">{formula.concept_name}</h4>
                                <div className="flex gap-2">
                                    {formula.appeared_in_pyq && <span className="bg-rose-500/20 text-rose-400 border border-rose-500/20 px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-widest">PYQ</span>}
                                    <SourceBadge tag={formula.source_tag} />
                                </div>
                            </div>
                            
                            <div className="text-cyan-400 text-lg md:text-xl font-serif mb-8 flex-1 text-center">
                                {parseContent(formula.formula_plain_text)}
                            </div>
                            
                            {formula.worked_example_plain_text && (
                                <div className="border-t border-white/5 pt-6 mt-auto">
                                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-3 block">Worked Example</span>
                                    <div className="text-slate-300 text-sm leading-relaxed font-light">
                                        {parseContent(formula.worked_example_plain_text)}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function SectionPatterns({ data }) {
    if (!data?.length) return null;
    return (
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-12">
            <h3 className="text-sm font-mono text-slate-400 uppercase tracking-widest flex items-center gap-3 mb-10">
                <span className="w-2 h-2 rounded-full bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.8)]"></span> Exam Patterns
            </h3>
            <div className="grid md:grid-cols-2 gap-6">
                {data.map((typology, idx) => (
                    <div key={idx} className="bg-white/[0.02] border border-white/10 rounded-2xl p-8 hover:bg-white/[0.04] transition-colors relative overflow-hidden group">
                        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-3xl group-hover:bg-amber-500/10 transition-colors"></div>
                        
                        <div className="flex justify-between items-start mb-6 relative z-10">
                            <div>
                                <span className="text-amber-400/80 font-mono text-[10px] uppercase tracking-widest mb-2 block">{typology.section}</span>
                                <h4 className="text-xl font-semibold text-white">{typology.typology_name}</h4>
                            </div>
                            <span className="bg-white/10 text-white font-mono text-[10px] px-3 py-1.5 rounded-md border border-white/10">
                                {typology.mark_value} MK
                            </span>
                        </div>

                        <div className="bg-black/40 rounded-xl p-6 border border-white/5 mb-6 relative z-10">
                            <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-3 block">Prompt Pattern</span>
                            <p className="text-slate-300 text-sm leading-relaxed font-serif italic">"{typology.example_prompt}"</p>
                        </div>

                        {typology.trap_or_note && (
                            <div className="bg-rose-500/10 rounded-xl p-5 border border-rose-500/20 relative z-10">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-rose-400 mb-2 block flex items-center gap-2">
                                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" /></svg>
                                    Trap Warning
                                </span>
                                <p className="text-rose-200/90 text-sm leading-relaxed font-light">{typology.trap_or_note}</p>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}

function SectionLists({ data }) {
    if (!data?.length) return null;
    return (
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-12">
            <h3 className="text-sm font-mono text-slate-400 uppercase tracking-widest flex items-center gap-3 mb-10">
                <span className="w-2 h-2 rounded-full bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.8)]"></span> Classifications
            </h3>
            <div className="space-y-8">
                {data.map((list, idx) => (
                    <div key={idx} className="bg-white/[0.02] border border-emerald-500/20 rounded-3xl overflow-hidden backdrop-blur-sm">
                        <div className="bg-emerald-500/10 border-b border-emerald-500/20 p-6 md:px-8 flex items-center justify-between">
                            <h4 className="text-xl font-semibold text-emerald-50">{list.list_name}</h4>
                            <SourceBadge tag={list.source_tag} />
                        </div>
                        <div className="p-6 md:p-8">
                            <ul className="grid md:grid-cols-2 gap-4">
                                {list.items.map((item, iIdx) => (
                                    <li key={iIdx} className="flex gap-4 p-4 rounded-xl bg-white/[0.02] border border-white/5 hover:bg-white/[0.05] transition-colors">
                                        <div className="text-emerald-400 font-mono text-sm mt-0.5 opacity-70">
                                            {(iIdx + 1).toString().padStart(2, '0')}
                                        </div>
                                        <div className="text-slate-300 text-sm leading-relaxed font-light">{parseContent(item)}</div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function SectionWriting({ data }) {
    if (!data?.length) return null;
    return (
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-12">
            <h3 className="text-sm font-mono text-slate-400 uppercase tracking-widest flex items-center gap-3 mb-10">
                <span className="w-2 h-2 rounded-full bg-violet-400 shadow-[0_0_10px_rgba(167,139,250,0.8)]"></span> Answer Writing Guide
            </h3>
            <div className="space-y-10">
                {data.map((guide, idx) => (
                    <div key={idx} className="bg-white/[0.02] border border-white/10 rounded-3xl p-1 shadow-2xl">
                        <div className="bg-slate-900 rounded-[1.4rem] overflow-hidden">
                            <div className="p-8 border-b border-white/5 flex flex-wrap items-center justify-between gap-6">
                                <div className="flex items-center gap-5">
                                    <div className="w-16 h-16 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-3xl font-light text-white shadow-inner">
                                        {guide.mark_value}
                                    </div>
                                    <div>
                                        <h4 className="text-2xl font-semibold text-white mb-1">Mark Question</h4>
                                        <span className="text-violet-400 font-mono text-xs uppercase tracking-widest">{guide.target_word_count}</span>
                                    </div>
                                </div>
                            </div>

                            <div className="p-8 grid lg:grid-cols-3 gap-8 bg-black/20">
                                <div className="lg:col-span-1 space-y-6">
                                    <div>
                                        <h5 className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-3 block">Structure</h5>
                                        <p className="text-slate-300 text-sm leading-relaxed font-light">
                                            {guide.structural_requirement}
                                        </p>
                                    </div>
                                </div>

                                {(guide.example_prompt || guide.model_answer) && (
                                    <div className="lg:col-span-2 flex flex-col gap-4">
                                        {guide.example_prompt && (
                                            <div className="bg-white/[0.02] rounded-xl border border-white/5 p-6 shadow-inner">
                                                <h5 className="text-[10px] font-bold uppercase tracking-widest text-amber-500 mb-3 flex items-center gap-2">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.8)]"></span> Example Prompt
                                                </h5>
                                                <div className="text-slate-300 text-sm leading-relaxed font-serif whitespace-pre-wrap">
                                                    {parseContent(guide.example_prompt)}
                                                </div>
                                            </div>
                                        )}
                                        {guide.model_answer && (
                                            <div className="bg-emerald-500/5 rounded-xl border border-emerald-500/20 p-6 shadow-inner relative">
                                                <h5 className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 mb-3 flex items-center gap-2">
                                                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_rgba(52,211,153,0.8)]"></span> Model Answer
                                                </h5>
                                                <div className="text-emerald-50/90 text-sm leading-relaxed whitespace-pre-wrap">
                                                    {parseContent(guide.model_answer)}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
}

function SectionTraps({ lossPoints, highYield, revisionNotes, memoryAids }) {
    if (!lossPoints?.length && !highYield?.length && !revisionNotes?.length && !memoryAids?.length) return null;
    return (
        <div className="max-w-5xl mx-auto px-4 md:px-6 py-8 md:py-12">
            <h3 className="text-sm font-mono text-slate-400 uppercase tracking-widest flex items-center gap-3 mb-10">
                <span className="w-2 h-2 rounded-full bg-rose-500 shadow-[0_0_10px_rgba(244,63,94,0.8)]"></span> Priority & Traps
            </h3>
            
            {lossPoints?.length > 0 && (
                <div className="space-y-6 mb-12">
                    {lossPoints.map((point, idx) => (
                        <div key={idx} className="bg-black/40 border border-white/5 rounded-2xl overflow-hidden flex flex-col md:flex-row shadow-xl">
                            <div className="p-8 md:w-1/2 relative overflow-hidden group">
                                <div className="absolute top-0 left-0 w-1 h-full bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,1)]"></div>
                                <span className="text-[10px] font-bold uppercase tracking-widest text-rose-500 mb-4 block">Student Trap</span>
                                <p className="text-rose-100 text-base leading-relaxed font-light">{parseContent(point.mistake)}</p>
                            </div>
                            <div className="bg-white/[0.02] p-8 md:w-1/2 md:border-l border-white/5 relative">
                                <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-400 mb-4 block">Examiner Correction</span>
                                <div className="text-emerald-50 text-base leading-relaxed font-light">{parseContent(point.examiner_correction)}</div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
            
            {highYield?.length > 0 && (
                <div className="bg-white/[0.02] border border-white/10 rounded-3xl p-10 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-orange-500/10 rounded-full blur-[100px] pointer-events-none"></div>
                    <div className="relative z-10">
                        <h4 className="text-2xl font-semibold text-white mb-8">High Yield Priorities</h4>
                        <ul className="grid sm:grid-cols-2 gap-6">
                            {highYield.map((item, idx) => (
                                <li key={idx} className="flex gap-4 p-5 rounded-xl bg-black/40 border border-white/5">
                                    <span className="text-orange-500/50 font-mono text-sm mt-0.5">{(idx + 1).toString().padStart(2, '0')}</span>
                                    <div className="text-slate-300 text-sm leading-relaxed font-light">{parseContent(item)}</div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}

            {/* Merge Memory Aids into Traps tab for better organization */}
            {memoryAids?.length > 0 && (
                <div className="mt-12 bg-white/[0.02] border border-white/10 rounded-3xl p-10 relative overflow-hidden">
                    <h4 className="text-2xl font-semibold text-white mb-8">Memory Aids</h4>
                    <div className="grid sm:grid-cols-2 gap-6">
                        {memoryAids.map((aid, idx) => (
                            <div key={idx} className="bg-black/40 rounded-xl p-6 border border-white/5 text-center">
                                <span className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mb-2 block">{aid.target_list_or_formula}</span>
                                <p className="text-2xl font-serif text-white mb-4 italic">"{aid.mnemonic_or_rule}"</p>
                                <p className="text-slate-400 text-xs font-light">{aid.recall_mechanism}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════
//  BOTTOM NAVIGATION
// ═══════════════════════════════════════════════════════════════

function BottomNavigation({ currentTabId, availableTabs, onNavigate }) {
    const currentIndex = availableTabs.findIndex(t => t.id === currentTabId);
    const prevTab = currentIndex > 0 ? availableTabs[currentIndex - 1] : null;
    const nextTab = currentIndex < availableTabs.length - 1 ? availableTabs[currentIndex + 1] : null;

    if (!prevTab && !nextTab) return null;

    return (
        <div className="max-w-5xl mx-auto px-4 md:px-6 pt-12 mt-12 border-t border-white/5 flex justify-between items-center gap-4">
            {prevTab ? (
                <button onClick={() => onNavigate(prevTab.id)} className="flex items-center gap-3 group text-left max-w-[50%]">
                    <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 group-hover:bg-white/10 group-hover:text-white transition-colors shrink-0">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                    </div>
                    <div className="hidden sm:block">
                        <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 block mb-1">Previous</span>
                        <span className="text-sm font-semibold text-slate-300 group-hover:text-white transition-colors truncate">{prevTab.label}</span>
                    </div>
                </button>
            ) : <div />}

            {nextTab ? (
                <button onClick={() => onNavigate(nextTab.id)} className="flex items-center justify-end gap-3 group text-right max-w-[50%] ml-auto">
                    <div className="hidden sm:block">
                        <span className="text-[10px] font-mono uppercase tracking-widest text-slate-500 block mb-1">Next</span>
                        <span className="text-sm font-semibold text-slate-300 group-hover:text-white transition-colors truncate">{nextTab.label}</span>
                    </div>
                    <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-slate-400 group-hover:bg-white/10 group-hover:text-white transition-colors shrink-0">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                    </div>
                </button>
            ) : <div />}
        </div>
    );
}

// ═══════════════════════════════════════════════════════════════
//  MAIN COMPONENT (Pill Navigation)
// ═══════════════════════════════════════════════════════════════

export default function PEStudyCardRenderer({ content }) {
    // Merge batch objects
    const merged = useMemo(() => {
        if (!content || !Array.isArray(content)) return null;
        const result = {
            unit_foundation: null,
            classification_and_lists: [],
            applied_concepts_and_formulas: [],
            pyq_typologies: [],
            answer_writing_guidance: [],
            revision_notes: [],
            memory_aids: [],
            common_loss_points: [],
            high_yield_priority_weak_students: [],
        };
        content.forEach(batch => {
            if (batch.unit_foundation) result.unit_foundation = batch.unit_foundation;
            if (batch.classification_and_lists) result.classification_and_lists = batch.classification_and_lists;
            if (batch.applied_concepts_and_formulas) result.applied_concepts_and_formulas = batch.applied_concepts_and_formulas;
            if (batch.pyq_typologies) result.pyq_typologies = batch.pyq_typologies;
            if (batch.answer_writing_guidance) result.answer_writing_guidance = batch.answer_writing_guidance;
            if (batch.revision_notes) result.revision_notes = batch.revision_notes;
            if (batch.memory_aids) result.memory_aids = batch.memory_aids;
            if (batch.common_loss_points) result.common_loss_points = batch.common_loss_points;
            if (batch.high_yield_priority_weak_students) result.high_yield_priority_weak_students = batch.high_yield_priority_weak_students;
        });
        return result;
    }, [content]);

    // Determine which tabs have content
    const availableTabs = useMemo(() => {
        if (!merged) return [];
        return NAV_TABS.filter(tab => {
            switch (tab.id) {
                case 'foundation': return !!merged.unit_foundation;
                case 'formulas': return merged.applied_concepts_and_formulas.length > 0;
                case 'patterns': return merged.pyq_typologies.length > 0;
                case 'lists': return merged.classification_and_lists.length > 0;
                case 'writing': return merged.answer_writing_guidance.length > 0;
                case 'traps': return merged.common_loss_points.length > 0 || merged.high_yield_priority_weak_students.length > 0 || merged.memory_aids.length > 0;
                default: return false;
            }
        });
    }, [merged]);

    const [activeTab, setActiveTab] = useState(availableTabs[0]?.id || null);

    const handleNavigate = (tabId) => {
        setActiveTab(tabId);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    if (!merged) {
        return (
            <div className="flex h-64 items-center justify-center text-slate-500 font-mono text-sm">
                [Data format unrecognized]
            </div>
        );
    }

    return (
        <div className="w-full min-h-screen bg-[#09090b] font-sans text-slate-300 selection:bg-indigo-500/30 flex flex-col">
            {/* Background Texture / Grain */}
            <div className="fixed inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")` }}></div>
            
            {/* Desktop Sticky Pill Navigation */}
            <div className="hidden md:block sticky top-0 z-50 bg-[#09090b]/80 backdrop-blur-xl border-b border-white/5 py-4">
                <div className="max-w-5xl mx-auto px-6 overflow-x-auto custom-scrollbar">
                    <div className="flex items-center gap-2 min-w-max">
                        {availableTabs.map((tab) => {
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => handleNavigate(tab.id)}
                                    className={`relative px-5 py-2.5 rounded-full text-sm font-medium transition-colors ${
                                        isActive ? 'text-white' : 'text-slate-400 hover:text-slate-200'
                                    }`}
                                >
                                    {isActive && (
                                        <motion.div
                                            layoutId="activePill"
                                            className="absolute inset-0 bg-white/10 rounded-full border border-white/20 shadow-[0_0_15px_rgba(255,255,255,0.05)]"
                                            transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                        />
                                    )}
                                    <span className="relative z-10 flex items-center gap-2">
                                        <span>{tab.icon}</span>
                                        {tab.label}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>

            {/* Mobile Bottom Navigation (App-like tab bar) */}
            <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#09090b]/90 backdrop-blur-xl border-t border-white/10 pb-safe">
                <div className="flex items-center justify-around px-2 py-2">
                    {availableTabs.map((tab) => {
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => handleNavigate(tab.id)}
                                className={`relative flex flex-col items-center justify-center w-full py-1.5 transition-colors ${
                                    isActive ? 'text-white' : 'text-slate-500 hover:text-slate-300'
                                }`}
                            >
                                <span className="text-xl mb-1 z-10">{tab.icon}</span>
                                <span className="text-[9px] font-medium tracking-wide z-10 truncate max-w-[90%]">
                                    {tab.label.split(' ')[0]} {/* Keep mobile text short */}
                                </span>
                                {isActive && (
                                    <motion.div
                                        layoutId="activeMobileTab"
                                        className="absolute inset-0 bg-white/5 rounded-lg border border-white/10"
                                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                                    />
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Content Area with Fade Transitions */}
            <div className="relative z-10 flex-1">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ duration: 0.3 }}
                        className="pb-32"
                    >
                        {activeTab === 'foundation' && <SectionFoundation data={merged.unit_foundation} />}
                        {activeTab === 'formulas' && <SectionFormulas data={merged.applied_concepts_and_formulas} />}
                        {activeTab === 'patterns' && <SectionPatterns data={merged.pyq_typologies} />}
                        {activeTab === 'lists' && <SectionLists data={merged.classification_and_lists} />}
                        {activeTab === 'writing' && <SectionWriting data={merged.answer_writing_guidance} />}
                        {activeTab === 'traps' && (
                            <SectionTraps 
                                lossPoints={merged.common_loss_points} 
                                highYield={merged.high_yield_priority_weak_students}
                                revisionNotes={merged.revision_notes}
                                memoryAids={merged.memory_aids} 
                            />
                        )}

                        <BottomNavigation 
                            currentTabId={activeTab} 
                            availableTabs={availableTabs} 
                            onNavigate={handleNavigate} 
                        />
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
}
