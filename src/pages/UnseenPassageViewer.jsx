import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { recordLastActivity } from '../utils/resumeActivity';
import {
    ChevronLeft, ChevronRight, Clock, BookOpen,
    Lightbulb, Eye, EyeOff, Brain, Check, X,
    AlertTriangle, Target, Layers, ListChecks,
    Info, Send, Sparkles, CheckCircle2
} from 'lucide-react';

/* ═══════════════════════════════════════════════════════════════
   CONSTANTS
   ═══════════════════════════════════════════════════════════════ */

const TYPOLOGY_LABELS = {
    direct_fact: 'Factual',
    inference: 'Inference',
    vocabulary_analogy: 'Vocabulary',
    tone_purpose_functional: 'Tone & Purpose',
};

const TYPOLOGY_STYLES = {
    direct_fact: 'text-sky-400 bg-sky-500/10 border-sky-500/20',
    inference: 'text-violet-400 bg-violet-500/10 border-violet-500/20',
    vocabulary_analogy: 'text-amber-400 bg-amber-500/10 border-amber-500/20',
    tone_purpose_functional: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20',
};

/* ═══════════════════════════════════════════════════════════════
   HELPERS
   ═══════════════════════════════════════════════════════════════ */

const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

/** Wraps vocabulary words within paragraph text with styled, hoverable spans */
const renderTextWithVocab = (text, vocabWords = []) => {
    if (!vocabWords.length) return text;

    const escaped = vocabWords.map(v => v.word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`(${escaped.join('|')})`, 'gi');
    const parts = text.split(regex);

    return parts.map((part, i) => {
        const match = vocabWords.find(v => v.word.toLowerCase() === part.toLowerCase());
        if (match) {
            return (
                <span
                    key={i}
                    className="border-b border-dotted border-amber-500/40 text-amber-200/80 cursor-help hover:text-amber-200 hover:border-amber-400/60 transition-colors"
                    title={`${match.contextual_meaning}\nSynonym: ${match.synonym}\nAntonym: ${match.antonym}`}
                >
                    {part}
                </span>
            );
        }
        return <React.Fragment key={i}>{part}</React.Fragment>;
    });
};

/* ═══════════════════════════════════════════════════════════════
   MODE TOGGLE — Animated pill toggle (Practice ↔ Breakdown)
   ═══════════════════════════════════════════════════════════════ */

const ModeToggle = ({ mode, onChange }) => {
    const options = [
        { id: 'generation', label: 'Practice', Icon: Target },
        { id: 'breakdown', label: 'Breakdown', Icon: Brain },
    ];

    return (
        <div className="flex bg-stone-800/60 rounded-full p-1 border border-white/5 backdrop-blur-sm">
            {options.map(opt => (
                <button
                    key={opt.id}
                    onClick={() => onChange(opt.id)}
                    className={`relative px-3 md:px-4 py-1.5 rounded-full text-[10px] md:text-xs font-bold tracking-wider transition-colors duration-200 ${mode === opt.id
                        ? (opt.id === 'generation' ? 'text-cyan-400' : 'text-amber-400')
                        : 'text-stone-500 hover:text-stone-300'
                        }`}
                >
                    {mode === opt.id && (
                        <motion.div
                            layoutId="mode-pill"
                            className={`absolute inset-0 rounded-full ${opt.id === 'generation'
                                ? 'bg-cyan-500/15 border border-cyan-500/25'
                                : 'bg-amber-500/15 border border-amber-500/25'
                                }`}
                            transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                        />
                    )}
                    <span className="relative z-10 flex items-center gap-1.5">
                        <opt.Icon size={11} />
                        {opt.label}
                    </span>
                </button>
            ))}
        </div>
    );
};

/* ═══════════════════════════════════════════════════════════════
   PARAGRAPH BLOCK — Individual passage paragraph with metadata
   ═══════════════════════════════════════════════════════════════ */

const ParagraphBlock = ({ paragraph, isHighlighted, vocabWords, annotation, questionRefs }) => (
    <div
        data-paragraph={paragraph.p_num}
        className={`relative transition-all duration-500 ${isHighlighted
            ? 'bg-cyan-500/[0.04] border-l-2 border-l-cyan-500/40 pl-5 -ml-[2px]'
            : 'border-l-2 border-l-transparent pl-5'
            }`}
    >
        {/* Paragraph number + margin map */}
        <div className="flex items-center gap-3 mb-3">
            <span className={`text-[10px] font-mono font-bold transition-colors ${isHighlighted ? 'text-cyan-500' : 'text-stone-600'}`}>
                ¶{paragraph.p_num}
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 bg-stone-800/60 px-2 py-0.5 rounded">
                {paragraph.margin_map_2_word}
            </span>
            {/* Question reference badges (breakdown mode) */}
            {questionRefs && questionRefs.length > 0 && (
                <div className="flex gap-1 ml-auto">
                    {questionRefs.map(qId => (
                        <span key={qId} className="text-[9px] font-mono text-amber-500/50 bg-amber-500/[0.06] px-1.5 py-0.5 rounded border border-amber-500/10">
                            {qId}
                        </span>
                    ))}
                </div>
            )}
        </div>

        {/* Paragraph text with vocabulary highlighting */}
        <p className="font-serif text-[15px] md:text-base leading-[1.85] text-stone-300/90 text-justify selection:bg-cyan-500/20">
            {renderTextWithVocab(paragraph.text, vocabWords)}
        </p>

        {/* Breakdown "Why It Matters" annotation */}
        {annotation && (
            <motion.div
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-3 flex gap-2 items-start"
            >
                <Lightbulb size={12} className="text-amber-500/70 shrink-0 mt-0.5" />
                <p className="text-[11px] leading-relaxed text-amber-200/50 italic">
                    {annotation.why_it_matters}
                </p>
            </motion.div>
        )}
    </div>
);

/* ═══════════════════════════════════════════════════════════════
   GENERATION QUESTION CARD — Interactive practice question
   ═══════════════════════════════════════════════════════════════ */

const GenerationQuestionCard = ({
    question, index, isRevealed, selectedOption, onToggleReveal,
    onSelectOption, onHighlightParagraph, onScrollToParagraph
}) => {
    const typologyStyle = TYPOLOGY_STYLES[question.typology] || 'text-stone-400 bg-stone-500/10 border-stone-500/20';
    const typologyLabel = TYPOLOGY_LABELS[question.typology] || question.typology;
    const isMCQ = question.format === 'mcq';

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04 }}
            className="bg-stone-900/40 border border-white/[0.04] rounded-xl overflow-hidden hover:border-white/[0.08] transition-colors"
            onMouseEnter={() => onHighlightParagraph(question.paragraph_reference)}
            onMouseLeave={() => onHighlightParagraph(null)}
        >
            {/* Question Header: ID, typology badge, marks, paragraph ref */}
            <div className="px-4 md:px-5 pt-4 md:pt-5 pb-3 flex items-center justify-between gap-2 flex-wrap">
                <span className="text-cyan-400 font-bold text-sm md:text-base font-mono">{question.q_id}</span>
                <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${typologyStyle}`}>
                        {typologyLabel}
                    </span>
                    <span className="text-[10px] font-bold text-stone-500 bg-stone-800/60 px-2 py-0.5 rounded-full">
                        {question.marks}M
                    </span>
                    <button
                        onClick={() => onScrollToParagraph(question.paragraph_reference)}
                        className="text-[10px] font-mono text-stone-500 bg-stone-800/40 px-2 py-0.5 rounded-full hover:text-cyan-400 hover:bg-cyan-500/10 transition-colors cursor-pointer"
                        title={`Jump to paragraph ${question.paragraph_reference}`}
                    >
                        ¶{question.paragraph_reference}
                    </button>
                </div>
            </div>

            {/* Question Text */}
            <div className="px-4 md:px-5 pb-4">
                <p className="text-stone-200 text-sm md:text-[15px] leading-relaxed font-medium whitespace-pre-line">
                    {question.question_text}
                </p>
            </div>

            {/* MCQ Options or Short Answer Textarea */}
            <div className="px-4 md:px-5 pb-4">
                {isMCQ && question.options ? (
                    <div className="space-y-2">
                        {question.options.map((opt) => {
                            const isSelected = selectedOption === opt.label;
                            const isCorrect = opt.label === question.correct_option_label;

                            let optionStyle = 'border-white/[0.06] hover:border-white/10 hover:bg-white/[0.02]';
                            if (isRevealed) {
                                if (isCorrect) optionStyle = 'border-emerald-500/30 bg-emerald-500/[0.07]';
                                else if (isSelected && !isCorrect) optionStyle = 'border-rose-500/30 bg-rose-500/[0.07]';
                                else optionStyle = 'border-white/[0.03] opacity-50';
                            } else if (isSelected) {
                                optionStyle = 'border-cyan-500/30 bg-cyan-500/[0.06]';
                            }

                            return (
                                <button
                                    key={opt.label}
                                    onClick={() => !isRevealed && onSelectOption(question.q_id, opt.label)}
                                    disabled={isRevealed}
                                    className={`w-full flex items-start gap-3 p-3 rounded-lg border transition-all duration-200 text-left ${optionStyle} ${isRevealed ? 'cursor-default' : 'cursor-pointer'}`}
                                >
                                    {/* Option letter badge */}
                                    <span className={`shrink-0 w-6 h-6 rounded-full border flex items-center justify-center text-xs font-bold transition-colors ${isRevealed && isCorrect ? 'border-emerald-500 text-emerald-400 bg-emerald-500/20'
                                        : isRevealed && isSelected && !isCorrect ? 'border-rose-500 text-rose-400 bg-rose-500/20'
                                            : isSelected ? 'border-cyan-500 text-cyan-400 bg-cyan-500/20'
                                                : 'border-stone-700 text-stone-500'
                                        }`}>
                                        {isRevealed && isCorrect ? <Check size={12} /> :
                                            isRevealed && isSelected && !isCorrect ? <X size={12} /> :
                                                opt.label}
                                    </span>
                                    {/* Option text */}
                                    <span className={`text-sm leading-relaxed ${isRevealed && isCorrect ? 'text-emerald-300'
                                        : isRevealed && isSelected && !isCorrect ? 'text-rose-300 line-through'
                                            : isRevealed ? 'text-stone-500'
                                                : isSelected ? 'text-stone-200' : 'text-stone-400'
                                        }`}>
                                        {opt.text}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                ) : (
                    <textarea
                        className="w-full bg-black/30 border border-white/[0.06] rounded-lg p-3.5 text-stone-300 text-sm leading-relaxed focus:outline-none focus:border-cyan-500/30 transition-colors h-28 resize-none placeholder:text-stone-600"
                        placeholder={`Write your answer here... (${question.marks === 1 ? '~10-15 words' : '~30-40 words'})`}
                        disabled={isRevealed}
                    />
                )}
            </div>

            {/* Reveal / Hide Answer Toggle */}
            <div className="border-t border-white/[0.04]">
                <button
                    onClick={() => onToggleReveal(question.q_id)}
                    className="w-full px-4 md:px-5 py-3 flex items-center gap-2 text-xs text-stone-500 hover:text-cyan-400 transition-colors"
                >
                    {isRevealed ? <EyeOff size={13} /> : <Eye size={13} />}
                    <span className="font-medium">{isRevealed ? 'Hide Answer' : 'Reveal Answer'}</span>
                </button>

                {/* Answer Reveal Section */}
                <AnimatePresence>
                    {isRevealed && (
                        <motion.div
                            initial={{ height: 0, opacity: 0 }}
                            animate={{ height: 'auto', opacity: 1 }}
                            exit={{ height: 0, opacity: 0 }}
                            transition={{ duration: 0.3 }}
                            className="overflow-hidden"
                        >
                            <div className="px-4 md:px-5 pb-5 space-y-4">
                                {/* Correct Answer */}
                                <div className="bg-emerald-500/[0.06] border border-emerald-500/15 rounded-lg p-3.5">
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-500 flex items-center gap-1.5 mb-2">
                                        <CheckCircle2 size={11} /> Correct Answer
                                    </span>
                                    <p className="text-emerald-200/80 text-sm leading-relaxed">{question.correct_answer}</p>
                                </div>

                                {/* Explanation */}
                                {question.explanation && (
                                    <div className="flex gap-2.5 items-start">
                                        <Lightbulb size={13} className="text-stone-500 shrink-0 mt-0.5" />
                                        <p className="text-stone-400 text-xs leading-relaxed italic">{question.explanation}</p>
                                    </div>
                                )}

                                {/* Marking Steps */}
                                {question.marking_steps?.length > 0 && (
                                    <div className="bg-stone-800/30 rounded-lg p-3.5">
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 mb-2 block">Marking Steps</span>
                                        <div className="space-y-1.5">
                                            {question.marking_steps.map((step, i) => (
                                                <div key={i} className="flex items-start gap-2 text-xs">
                                                    <Check size={11} className="text-cyan-500 shrink-0 mt-0.5" />
                                                    <span className="text-stone-400 flex-1">{step.criterion}</span>
                                                    <span className="text-cyan-400 font-mono font-bold shrink-0">{step.marks}M</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </motion.div>
    );
};

/* ═══════════════════════════════════════════════════════════════
   BREAKDOWN QUESTION CARD — Solution analysis with teaching notes
   ═══════════════════════════════════════════════════════════════ */

const BreakdownQuestionCard = ({ breakdown, genQuestion, index }) => {
    if (!breakdown || !genQuestion) return null;

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.04 }}
            className="bg-stone-900/40 border border-white/[0.04] rounded-xl overflow-hidden"
        >
            {/* Header */}
            <div className="px-4 md:px-5 pt-4 md:pt-5 pb-3 flex items-center gap-3">
                <span className="text-amber-400 font-bold text-sm md:text-base font-mono">{breakdown.q_id}</span>
                <span className="text-[10px] font-bold text-stone-500 bg-stone-800/60 px-2 py-0.5 rounded-full">
                    {genQuestion.marks}M · {genQuestion.format === 'mcq' ? 'MCQ' : 'Written'}
                </span>
            </div>

            {/* Question text (compact reference) */}
            <div className="px-4 md:px-5 pb-3">
                <p className="text-stone-400 text-xs leading-relaxed">{genQuestion.question_text}</p>
            </div>

            {/* Strategy Recap */}
            <div className="mx-4 md:mx-5 mb-4 bg-amber-500/[0.05] border border-amber-500/10 rounded-lg p-3.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-amber-500 flex items-center gap-1.5 mb-2">
                    <Target size={11} /> Strategy
                </span>
                <p className="text-amber-200/60 text-xs leading-relaxed">{breakdown.strategy_recap}</p>
            </div>

            {/* Option-by-Option Analysis (MCQ only) */}
            {breakdown.option_breakdowns && (
                <div className="px-4 md:px-5 pb-4 space-y-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block mb-2">Option Analysis</span>
                    {breakdown.option_breakdowns.map((opt) => (
                        <div
                            key={opt.label}
                            className={`flex items-start gap-2.5 p-2.5 rounded-lg border ${opt.verdict === 'correct'
                                ? 'bg-emerald-500/[0.05] border-emerald-500/15'
                                : 'bg-stone-800/20 border-white/[0.03]'
                                }`}
                        >
                            <span className={`shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${opt.verdict === 'correct'
                                ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                                : 'bg-stone-800 text-stone-500 border border-stone-700'
                                }`}>
                                {opt.verdict === 'correct' ? <Check size={10} /> : opt.label}
                            </span>
                            <div className="flex-1 min-w-0">
                                <span className={`text-[10px] font-bold uppercase block mb-0.5 ${opt.verdict === 'correct' ? 'text-emerald-400' : 'text-rose-400/60'
                                    }`}>
                                    {opt.verdict === 'correct' ? '✓ Correct' : '✕ Incorrect'}
                                </span>
                                <p className="text-stone-400 text-xs leading-relaxed">{opt.teaching_note}</p>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Answer Construction Template (Short Answer) */}
            {breakdown.answer_construction_template && (
                <div className="mx-4 md:mx-5 mb-4 bg-stone-800/30 border border-white/[0.04] rounded-lg p-3.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5 mb-2">
                        <Layers size={11} /> Answer Template
                    </span>
                    <p className="text-stone-300 text-xs leading-relaxed font-mono">{breakdown.answer_construction_template}</p>
                </div>
            )}

            {/* Common Mistake Warning */}
            {breakdown.common_mistake_pattern && (
                <div className="mx-4 md:mx-5 mb-4 bg-rose-500/[0.04] border border-rose-500/10 rounded-lg p-3.5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400/60 flex items-center gap-1.5 mb-2">
                        <AlertTriangle size={11} /> Common Mistake
                    </span>
                    <p className="text-rose-200/50 text-xs leading-relaxed">{breakdown.common_mistake_pattern}</p>
                </div>
            )}

            {/* Max Marks Checklist */}
            {breakdown.max_marks_checklist?.length > 0 && (
                <div className="px-4 md:px-5 pb-5">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 flex items-center gap-1.5 mb-2">
                        <ListChecks size={11} /> Max Marks Checklist
                    </span>
                    <div className="space-y-1.5">
                        {breakdown.max_marks_checklist.map((item, i) => (
                            <label key={i} className="flex items-start gap-2 cursor-pointer group">
                                <input type="checkbox" className="mt-1 accent-amber-500 rounded" />
                                <span className="text-stone-400 text-xs leading-relaxed group-hover:text-stone-300 transition-colors">
                                    {item}
                                </span>
                            </label>
                        ))}
                    </div>
                </div>
            )}
        </motion.div>
    );
};

/* ═══════════════════════════════════════════════════════════════
   VOCABULARY PANEL — Words, meanings, synonyms/antonyms
   ═══════════════════════════════════════════════════════════════ */

const VocabularyPanel = ({ vocabulary, vocabRecap, mode }) => {
    const isBreakdown = mode === 'breakdown';
    const items = isBreakdown ? vocabRecap : vocabulary;

    if (!items || items.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-16 text-center">
                <BookOpen className="text-stone-700 mb-4" size={32} />
                <p className="text-stone-600 text-sm">No vocabulary items for this passage.</p>
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2 mb-6">
                <BookOpen size={16} className={isBreakdown ? 'text-amber-400' : 'text-purple-400'} />
                <h3 className="text-white font-bold text-sm">
                    {isBreakdown ? 'Vocabulary Recap' : 'Extracted Vocabulary'}
                </h3>
            </div>

            {items.map((item, i) => (
                <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className={`bg-stone-900/40 border border-white/[0.04] rounded-xl p-4 ${isBreakdown ? 'hover:border-amber-500/15' : 'hover:border-purple-500/15'
                        } transition-colors`}
                >
                    <div className="flex items-center gap-2 mb-2">
                        <span className={`font-bold text-sm ${isBreakdown ? 'text-amber-300' : 'text-purple-300'}`}>
                            {item.word}
                        </span>
                        {!isBreakdown && item.paragraph_ref && (
                            <span className="text-[9px] font-mono text-stone-600 bg-stone-800/40 px-1.5 py-0.5 rounded">
                                ¶{item.paragraph_ref}
                            </span>
                        )}
                    </div>
                    <p className="text-stone-400 text-xs leading-relaxed mb-2">
                        {item.contextual_meaning}
                    </p>
                    {isBreakdown ? (
                        <p className="text-amber-200/40 text-[11px] italic">{item.how_it_was_tested}</p>
                    ) : (
                        <div className="flex gap-4 mt-2">
                            {item.synonym && (
                                <span className="text-[10px] text-stone-500">
                                    <span className="text-emerald-500/60 font-bold">SYN</span> {item.synonym}
                                </span>
                            )}
                            {item.antonym && (
                                <span className="text-[10px] text-stone-500">
                                    <span className="text-rose-500/60 font-bold">ANT</span> {item.antonym}
                                </span>
                            )}
                        </div>
                    )}
                </motion.div>
            ))}
        </div>
    );
};

/* ═══════════════════════════════════════════════════════════════
   BREAKDOWN OVERVIEW — Thematic summary + structural recap
   ═══════════════════════════════════════════════════════════════ */

const BreakdownOverview = ({ breakdownData }) => {
    const plb = breakdownData?.passage_level_breakdown;
    if (!plb) return null;

    return (
        <div className="space-y-8">
            {/* Thematic Summary */}
            <div className="bg-gradient-to-br from-amber-500/[0.06] to-transparent border border-amber-500/10 rounded-xl p-5">
                <div className="flex items-center gap-2 mb-3">
                    <Sparkles size={14} className="text-amber-400" />
                    <h3 className="text-amber-300 font-bold text-sm uppercase tracking-wider">Thematic Summary</h3>
                </div>
                <p className="text-stone-300 text-sm leading-relaxed font-serif">
                    {plb.thematic_summary}
                </p>
            </div>

            {/* Structural Recap */}
            <div>
                <div className="flex items-center gap-2 mb-4">
                    <Layers size={14} className="text-amber-400" />
                    <h3 className="text-amber-300 font-bold text-sm uppercase tracking-wider">Structural Recap</h3>
                </div>
                <div className="space-y-3">
                    {plb.structural_recap?.map((item, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, x: -8 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.05 }}
                            className="flex gap-3 items-start bg-stone-900/30 border border-white/[0.03] rounded-lg p-3.5"
                        >
                            <div className="shrink-0 w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/15 flex items-center justify-center text-amber-400 text-xs font-bold font-mono">
                                {item.p_num}
                            </div>
                            <div className="flex-1 min-w-0">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500 block mb-1">
                                    {item.margin_map_2_word}
                                </span>
                                <p className="text-stone-400 text-xs leading-relaxed">{item.why_it_matters}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>

            {/* Vocabulary Recap */}
            <VocabularyPanel vocabRecap={plb.key_vocabulary_recap} mode="breakdown" />
        </div>
    );
};

/* ═══════════════════════════════════════════════════════════════
   MAIN COMPONENT — UnseenPassageViewer
   ═══════════════════════════════════════════════════════════════ */

const UnseenPassageViewer = () => {
    const { passageId } = useParams();
    const navigate = useNavigate();

    // ── Data state ──
    const [rawData, setRawData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [isNewFormat, setIsNewFormat] = useState(false);

    // ── UI state ──
    const [mode, setMode] = useState('generation');
    const [mobileView, setMobileView] = useState('passage');
    const [activeTab, setActiveTab] = useState('questions');
    const [showAnswers, setShowAnswers] = useState({});
    const [selectedOptions, setSelectedOptions] = useState({});
    const [highlightedParagraph, setHighlightedParagraph] = useState(null);
    const [timeLeft, setTimeLeft] = useState(null);

    // ── Parsed data ──
    const generationData = useMemo(() => {
        if (!rawData || !isNewFormat) return null;
        return Array.isArray(rawData) ? rawData.find(d => d.mode === 'generation') : null;
    }, [rawData, isNewFormat]);

    const breakdownData = useMemo(() => {
        if (!rawData || !isNewFormat) return null;
        return Array.isArray(rawData) ? rawData.find(d => d.mode === 'breakdown') : null;
    }, [rawData, isNewFormat]);

    const hasBreakdown = !!breakdownData;

    // ── Derived data ──
    const paragraphs = generationData?.paragraphs || [];
    const questions = generationData?.questions || [];
    const vocabulary = generationData?.extracted_vocabulary || [];
    const passageMeta = generationData?.passage_meta || {};

    /** Maps each paragraph number to the list of question IDs that reference it */
    const paragraphQuestionMap = useMemo(() => {
        const map = {};
        questions.forEach(q => {
            const ref = q.paragraph_reference;
            if (ref) {
                if (!map[ref]) map[ref] = [];
                map[ref].push(q.q_id);
            }
        });
        return map;
    }, [questions]);

    /** Maps each paragraph number to the vocabulary words within it */
    const paragraphVocabMap = useMemo(() => {
        const map = {};
        vocabulary.forEach(v => {
            const ref = v.paragraph_ref;
            if (!map[ref]) map[ref] = [];
            map[ref].push(v);
        });
        return map;
    }, [vocabulary]);

    /** Maps question IDs to their breakdown analysis data */
    const breakdownQuestionMap = useMemo(() => {
        if (!breakdownData?.question_breakdowns) return {};
        const map = {};
        breakdownData.question_breakdowns.forEach(b => { map[b.q_id] = b; });
        return map;
    }, [breakdownData]);

    /** Maps paragraph numbers to their structural recap annotations */
    const structuralRecapMap = useMemo(() => {
        if (!breakdownData?.passage_level_breakdown?.structural_recap) return {};
        const map = {};
        breakdownData.passage_level_breakdown.structural_recap.forEach(s => { map[s.p_num] = s; });
        return map;
    }, [breakdownData]);

    // ── Load passage data ──
    useEffect(() => {
        setLoading(true);
        setShowAnswers({});
        setSelectedOptions({});
        setHighlightedParagraph(null);
        setMode('generation');
        setMobileView('passage');
        setActiveTab('questions');

        const loadPassage = async () => {
            try {
                const module = await import(`../data/Boards/English/UnseenPassages/passage${passageId}.json`);
                const data = module.default || module;
                setRawData(data);

                const newFmt = Array.isArray(data) && data.some(d => d.mode === 'generation');
                setIsNewFormat(newFmt);

                if (newFmt) {
                    const gen = data.find(d => d.mode === 'generation');
                    const mins = gen?.passage_meta?.recommended_time_mins || 25;
                    setTimeLeft(mins * 60);
                    recordLastActivity({
                        path: `/subjects/english/unseen/passage/${passageId}`,
                        title: gen?.title || `Passage ${passageId}`,
                        section: 'Unseen Reading',
                        detail: `Passage ${passageId} of 5`,
                    });
                }
            } catch (err) {
                console.error('Failed to load passage', err);
                setRawData(null);
            } finally {
                setLoading(false);
            }
        };
        loadPassage();
    }, [passageId]);

    // ── Timer countdown (generation mode only) ──
    useEffect(() => {
        if (mode !== 'generation' || timeLeft === null || timeLeft <= 0) return;
        const timer = setInterval(() => setTimeLeft(prev => (prev > 0 ? prev - 1 : 0)), 1000);
        return () => clearInterval(timer);
    }, [mode, timeLeft]);

    // ── Reset active tab when mode switches ──
    useEffect(() => {
        setActiveTab(mode === 'generation' ? 'questions' : 'analysis');
    }, [mode]);

    // ── Handlers ──
    const handleNext = () => {
        const next = parseInt(passageId) + 1;
        if (next <= 5) navigate(`/subjects/english/unseen/passage/${next}`);
    };

    const handlePrev = () => {
        const prev = parseInt(passageId) - 1;
        if (prev >= 1) navigate(`/subjects/english/unseen/passage/${prev}`);
    };

    const handleToggleReveal = (qId) => setShowAnswers(prev => ({ ...prev, [qId]: !prev[qId] }));
    const handleSelectOption = (qId, label) => setSelectedOptions(prev => ({ ...prev, [qId]: label }));

    const handleSubmitAll = () => {
        const revealed = {};
        questions.forEach(q => { revealed[q.q_id] = true; });
        setShowAnswers(revealed);
        setMobileView('questions');
    };

    const scrollToParagraph = (pNum) => {
        const el = document.querySelector(`[data-paragraph="${pNum}"]`);
        if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
            setHighlightedParagraph(pNum);
            // On mobile, switch to passage view to show the highlight
            if (window.innerWidth < 768) setMobileView('passage');
            setTimeout(() => setHighlightedParagraph(null), 3000);
        }
    };

    // ═══════════════════════════════════════════════
    //  LOADING / ERROR / OLD-FORMAT STATES
    // ═══════════════════════════════════════════════

    if (loading) {
        return (
            <div className="h-screen bg-[#0c0a09] flex items-center justify-center">
                <motion.div animate={{ opacity: [0.3, 1, 0.3] }} transition={{ repeat: Infinity, duration: 1.5 }}>
                    <BookOpen className="text-stone-600" size={32} />
                </motion.div>
            </div>
        );
    }

    if (!rawData) {
        return (
            <div className="h-screen bg-[#0c0a09] flex items-center justify-center">
                <div className="text-center max-w-md px-6">
                    <AlertTriangle className="text-stone-600 mx-auto mb-4" size={32} />
                    <h2 className="text-white font-bold text-xl mb-2 font-heading">Passage Not Found</h2>
                    <p className="text-stone-500 text-sm mb-6">This passage could not be loaded. Please try again.</p>
                    <button onClick={() => navigate('/subjects/english/unseen')} className="text-cyan-400 text-sm hover:underline">
                        ← Back to Instructions
                    </button>
                </div>
            </div>
        );
    }

    if (!isNewFormat) {
        return (
            <div className="h-screen bg-[#0c0a09] flex items-center justify-center">
                <div className="text-center max-w-md px-6">
                    <Info className="text-amber-500 mx-auto mb-4" size={32} />
                    <h2 className="text-white font-bold text-xl mb-2 font-heading">Format Update Needed</h2>
                    <p className="text-stone-500 text-sm mb-6">
                        This passage uses an older format and will be updated soon with the new dual-mode experience
                        featuring Practice and Breakdown views.
                    </p>
                    <button onClick={() => navigate('/subjects/english/unseen')} className="text-cyan-400 text-sm hover:underline">
                        ← Back to Instructions
                    </button>
                </div>
            </div>
        );
    }

    // ═══════════════════════════════════════════════
    //  TAB CONFIGURATION
    // ═══════════════════════════════════════════════

    const genTabs = [
        { id: 'questions', label: 'Questions' },
        { id: 'vocab', label: 'Vocabulary' },
    ];
    const brkTabs = [
        { id: 'analysis', label: 'Analysis' },
        { id: 'overview', label: 'Overview' },
    ];
    const currentTabs = mode === 'generation' ? genTabs : brkTabs;

    // ═══════════════════════════════════════════════
    //  RENDER
    // ═══════════════════════════════════════════════

    return (
        <div className="h-screen bg-[#0c0a09] text-stone-200 font-sans flex flex-col overflow-hidden">

            {/* ═══ HEADER ═══ */}
            <header className="h-14 md:h-16 border-b border-white/[0.04] bg-stone-900/40 backdrop-blur-xl flex items-center justify-between px-3 md:px-6 shrink-0 z-20">
                {/* Left: Back + Title */}
                <div className="flex items-center gap-2 md:gap-3 min-w-0 flex-1">
                    <button
                        onClick={() => navigate('/subjects/english/unseen')}
                        className="p-1.5 hover:bg-white/5 rounded-full text-stone-500 hover:text-white transition-colors shrink-0"
                        title="Back to Instructions"
                    >
                        <ChevronLeft size={18} />
                    </button>
                    <div className="min-w-0 hidden md:block">
                        <h1 className="text-white font-bold text-xs uppercase tracking-widest truncate font-heading">
                            {generationData?.title || `Passage ${passageId}`}
                        </h1>
                        <span className="text-stone-600 text-[10px] block truncate">
                            {generationData?.passage_type?.replace(/_/g, ' ')} · {generationData?.total_word_count} words · {passageMeta.reading_strategy}
                        </span>
                    </div>
                </div>

                {/* Center: Mode Toggle (desktop only) */}
                {hasBreakdown && (
                    <div className="hidden md:flex justify-center">
                        <ModeToggle mode={mode} onChange={setMode} />
                    </div>
                )}

                {/* Right: Timer + Nav + Submit */}
                <div className="flex items-center gap-2 md:gap-4 flex-1 justify-end">
                    {/* Timer (generation mode only) */}
                    {mode === 'generation' && timeLeft !== null && (
                        <div className={`flex items-center gap-1.5 font-mono font-bold text-xs md:text-sm ${timeLeft < 300 ? 'text-rose-500' : timeLeft < 600 ? 'text-amber-400' : 'text-cyan-400'
                            }`}>
                            <Clock size={14} className="hidden md:block" />
                            {formatTime(timeLeft)}
                        </div>
                    )}

                    {/* Passage Navigation */}
                    <div className="flex items-center gap-1">
                        <button onClick={handlePrev} disabled={parseInt(passageId) <= 1}
                            className="p-1.5 rounded-full hover:bg-white/5 disabled:opacity-20 transition-colors">
                            <ChevronLeft size={16} />
                        </button>
                        <span className="text-stone-500 text-xs font-mono w-6 text-center">{passageId}/5</span>
                        <button onClick={handleNext} disabled={parseInt(passageId) >= 5}
                            className="p-1.5 rounded-full hover:bg-white/5 disabled:opacity-20 transition-colors">
                            <ChevronRight size={16} />
                        </button>
                    </div>

                    {/* Submit All (generation mode only) */}
                    {mode === 'generation' && (
                        <button onClick={handleSubmitAll}
                            className="bg-white text-black px-2.5 py-1.5 rounded-full text-[11px] md:text-xs font-bold hover:bg-stone-200 transition-colors flex items-center gap-1">
                            <Send size={11} className="md:hidden" />
                            <span className="hidden md:inline">Submit All</span>
                            <span className="md:hidden">Submit</span>
                        </button>
                    )}
                </div>
            </header>

            {/* ═══ MOBILE: Mode Toggle Bar ═══ */}
            {hasBreakdown && (
                <div className="md:hidden flex justify-center py-2 border-b border-white/[0.03] bg-stone-900/20 shrink-0">
                    <ModeToggle mode={mode} onChange={setMode} />
                </div>
            )}

            {/* ═══ MOBILE: Panel Toggle Bar ═══ */}
            <div className="md:hidden flex border-b border-white/[0.04] bg-stone-900/20 shrink-0">
                <button
                    onClick={() => setMobileView('passage')}
                    className={`flex-1 py-2.5 text-[10px] font-bold uppercase tracking-widest transition-colors ${mobileView === 'passage'
                        ? (mode === 'generation'
                            ? 'text-cyan-400 border-b-2 border-cyan-500 bg-white/[0.02]'
                            : 'text-amber-400 border-b-2 border-amber-500 bg-white/[0.02]')
                        : 'text-stone-600'
                        }`}
                >
                    Passage
                </button>
                <button
                    onClick={() => setMobileView('questions')}
                    className={`flex-1 py-2.5 text-[10px] font-bold uppercase tracking-widest transition-colors ${mobileView === 'questions'
                        ? (mode === 'generation'
                            ? 'text-cyan-400 border-b-2 border-cyan-500 bg-white/[0.02]'
                            : 'text-amber-400 border-b-2 border-amber-500 bg-white/[0.02]')
                        : 'text-stone-600'
                        }`}
                >
                    {mode === 'generation' ? 'Questions' : 'Study Guide'}
                </button>
            </div>

            {/* ═══ MAIN CONTENT AREA ═══ */}
            <div className="flex-1 flex overflow-hidden">

                {/* ── LEFT PANEL: Passage ── */}
                <div data-lenis-prevent className={`w-full md:w-1/2 overflow-y-auto scrollbar-hide bg-[#0c0a09] ${mobileView === 'passage' ? 'block' : 'hidden md:block'
                    }`}>
                    {/* Passage info strip */}
                    <div className="px-5 md:px-8 pt-6 pb-2">
                        <div className="flex items-center gap-3 text-[10px] text-stone-600 flex-wrap">
                            <span className="uppercase tracking-wider font-bold">
                                {generationData?.passage_type?.replace(/_/g, ' ')}
                            </span>
                            <span className="hidden sm:inline">·</span>
                            <span className="hidden sm:inline">{generationData?.total_word_count} words</span>
                            <span className="hidden sm:inline">·</span>
                            <span className="hidden sm:inline">{passageMeta.recommended_time_mins} min read</span>
                        </div>
                        {/* Mobile title (hidden on desktop where header shows it) */}
                        <h2 className="md:hidden text-white font-bold text-sm mt-2 mb-1 font-heading">
                            {generationData?.title}
                        </h2>
                    </div>

                    {/* Paragraphs */}
                    <div className="px-5 md:px-8 pb-24 md:pb-12 space-y-6 md:space-y-8 max-w-2xl mx-auto">
                        {paragraphs.map(p => (
                            <ParagraphBlock
                                key={p.p_num}
                                paragraph={p}
                                isHighlighted={highlightedParagraph === p.p_num}
                                vocabWords={paragraphVocabMap[p.p_num] || []}
                                annotation={mode === 'breakdown' ? structuralRecapMap[p.p_num] : null}
                                questionRefs={mode === 'breakdown' ? paragraphQuestionMap[p.p_num] : null}
                            />
                        ))}

                        {/* Core Theme (foot of passage) */}
                        {passageMeta.core_theme && (
                            <div className="mt-8 pt-6 border-t border-white/[0.04]">
                                <div className="flex gap-2 items-start">
                                    <Info size={12} className="text-stone-600 shrink-0 mt-0.5" />
                                    <div>
                                        <span className="text-[10px] font-bold uppercase tracking-wider text-stone-600 block mb-1">Core Theme</span>
                                        <p className="text-stone-500 text-xs leading-relaxed">{passageMeta.core_theme}</p>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>

                {/* ── DIVIDER ── */}
                <div className="hidden md:block w-px bg-white/[0.04]" />

                {/* ── RIGHT PANEL: Interaction ── */}
                <div className={`w-full md:w-1/2 bg-stone-950/40 flex flex-col ${mobileView === 'questions' ? 'flex' : 'hidden md:flex'
                    }`}>

                    {/* Sub-tabs */}
                    <div className="flex border-b border-white/[0.04] shrink-0">
                        {currentTabs.map(tab => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex-1 py-3 text-[10px] md:text-xs font-bold uppercase tracking-widest transition-colors ${activeTab === tab.id
                                    ? (mode === 'generation'
                                        ? 'text-cyan-400 border-b-2 border-cyan-500 bg-cyan-500/[0.03]'
                                        : 'text-amber-400 border-b-2 border-amber-500 bg-amber-500/[0.03]')
                                    : 'text-stone-600 hover:text-stone-400'
                                    }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>

                    {/* Scrollable content area */}
                    <div data-lenis-prevent className="flex-1 overflow-y-auto scrollbar-hide p-4 md:p-6 pb-24 md:pb-8">
                        <AnimatePresence mode="wait">

                            {/* GENERATION → Questions Tab */}
                            {mode === 'generation' && activeTab === 'questions' && (
                                <motion.div key="gen-q" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    className="space-y-4 md:space-y-5">
                                    {questions.map((q, i) => (
                                        <GenerationQuestionCard
                                            key={q.q_id}
                                            question={q}
                                            index={i}
                                            isRevealed={!!showAnswers[q.q_id]}
                                            selectedOption={selectedOptions[q.q_id]}
                                            onToggleReveal={handleToggleReveal}
                                            onSelectOption={handleSelectOption}
                                            onHighlightParagraph={setHighlightedParagraph}
                                            onScrollToParagraph={scrollToParagraph}
                                        />
                                    ))}
                                </motion.div>
                            )}

                            {/* GENERATION → Vocabulary Tab */}
                            {mode === 'generation' && activeTab === 'vocab' && (
                                <motion.div key="gen-v" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                    <VocabularyPanel vocabulary={vocabulary} mode="generation" />
                                </motion.div>
                            )}

                            {/* BREAKDOWN → Analysis Tab */}
                            {mode === 'breakdown' && activeTab === 'analysis' && (
                                <motion.div key="brk-a" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                    className="space-y-4 md:space-y-5">
                                    {questions.map((q, i) => (
                                        <BreakdownQuestionCard
                                            key={q.q_id}
                                            breakdown={breakdownQuestionMap[q.q_id]}
                                            genQuestion={q}
                                            index={i}
                                        />
                                    ))}
                                </motion.div>
                            )}

                            {/* BREAKDOWN → Overview Tab */}
                            {mode === 'breakdown' && activeTab === 'overview' && (
                                <motion.div key="brk-o" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                                    <BreakdownOverview breakdownData={breakdownData} />
                                </motion.div>
                            )}

                        </AnimatePresence>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default UnseenPassageViewer;
