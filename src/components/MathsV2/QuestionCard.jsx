import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    AlertTriangle,
    CheckCircle2,
    XCircle,
    ChevronDown,
    ChevronUp,
    Sparkles,
    ShieldAlert,
    HelpCircle,
    Target,
    BookOpen,
    Flame,
    Zap,
    Rocket,
    Bookmark,
    Check,
    Award,
    Eye,
    EyeOff,
    FileText,
    Compass
} from 'lucide-react';
import { SafeInlineMath, SafeBlockMath, renderFormattedMathText } from './MathRenderHelper';

const QuestionCard = ({
    card,
    isMastered = false,
    onToggleMastered,
    isBookmarked = false,
    onToggleBookmarked
}) => {
    const [activeSolutionTab, setActiveSolutionTab] = useState('steps'); // 'steps' | 'exam'
    const [revealedSteps, setRevealedSteps] = useState(1);
    const [selectedOption, setSelectedOption] = useState(null);
    const [showOptionsResult, setShowOptionsResult] = useState(false);
    const [isTrapsOpen, setIsTrapsOpen] = useState(true);

    if (!card) return null;

    const {
        card_id,
        section,
        citation,
        format_and_marks,
        priority,
        board_link,
        trap_from_source,
        trap_expanded,
        group_name,
        recognition_signal,
        seen_stats,
        question_text,
        plain_english,
        solution_steps = [],
        final_answer,
        sanity_check,
        tips_and_tricks = [],
        exam_answer_format
    } = card;

    const totalSteps = solution_steps.length;

    // Determine Section Branding
    const sectionConfig = useMemo(() => {
        switch (section) {
            case 'A':
                return {
                    label: 'NCERT Textbook',
                    code: 'Section A',
                    border: 'border-emerald-500/25 hover:border-emerald-500/40',
                    glow: 'rgba(16, 185, 129, 0.12)',
                    badgeBg: 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20',
                    pillBg: 'bg-emerald-500',
                    lightText: 'text-emerald-400',
                    ringColor: 'ring-emerald-500/30',
                    icon: BookOpen
                };
            case 'B':
                return {
                    label: 'NCERT Exemplar',
                    code: 'Section B',
                    border: 'border-cyan-500/25 hover:border-cyan-500/40',
                    glow: 'rgba(6, 182, 212, 0.12)',
                    badgeBg: 'bg-cyan-500/10 text-cyan-300 border-cyan-500/20',
                    pillBg: 'bg-cyan-500',
                    lightText: 'text-cyan-400',
                    ringColor: 'ring-cyan-500/30',
                    icon: Sparkles
                };
            case 'C':
            default:
                return {
                    label: 'CBSE Board PYQ',
                    code: 'Section C',
                    border: 'border-amber-500/25 hover:border-amber-500/40',
                    glow: 'rgba(245, 158, 11, 0.12)',
                    badgeBg: 'bg-amber-500/10 text-amber-300 border-amber-500/20',
                    pillBg: 'bg-amber-500',
                    lightText: 'text-amber-400',
                    ringColor: 'ring-amber-500/30',
                    icon: Award
                };
        }
    }, [section]);

    // Priority configuration
    const priorityConfig = useMemo(() => {
        switch (priority?.toLowerCase()) {
            case 'must-do':
                return {
                    label: 'Must-Do',
                    badge: 'bg-rose-500/10 text-rose-300 border-rose-500/25',
                    icon: Flame,
                    subtext: 'High Exam Probability'
                };
            case 'should-do':
                return {
                    label: 'Core Concept',
                    badge: 'bg-amber-500/10 text-amber-300 border-amber-500/25',
                    icon: Zap,
                    subtext: 'Essential Foundation'
                };
            case 'stretch':
                return {
                    label: 'Distinction Stretch',
                    badge: 'bg-purple-500/10 text-purple-300 border-purple-500/25',
                    icon: Rocket,
                    subtext: '95%+ Separator'
                };
            default:
                return {
                    label: priority || 'Practice',
                    badge: 'bg-white/10 text-white/80 border-white/15',
                    icon: Zap,
                    subtext: 'Standard'
                };
        }
    }, [priority]);

    // Parse MCQ options if present in question_text
    const { parsedStem, optionsList, correctOptionLetter } = useMemo(() => {
        if (!question_text) return { parsedStem: '', optionsList: [], correctOptionLetter: null };

        // Check if question has (A), (B), (C), (D) options
        const optionsRegex = /(?:^|\n)\s*(\([A-Da-d]\))\s*([\s\S]*?)(?=(?:\n\s*\([A-Da-d]\)|$))/g;
        const matches = [...question_text.matchAll(optionsRegex)];

        if (matches.length >= 2) {
            // Find where options start
            const firstOptionIndex = question_text.indexOf(matches[0][0]);
            const stem = question_text.substring(0, firstOptionIndex).trim();

            const options = matches.map(m => ({
                rawLetter: m[1].replace(/[()]/g, '').trim().toUpperCase(),
                label: m[1].trim(),
                text: m[2].trim()
            }));

            // Extract correct letter from final_answer if available
            let correctLetter = null;
            if (final_answer?.latex) {
                const match = final_answer.latex.match(/\b([A-Da-d])\b/);
                if (match) correctLetter = match[1].toUpperCase();
            }
            if (!correctLetter && final_answer?.in_words) {
                const match = final_answer.in_words.match(/Option\s*\(([A-Da-d])\)/i);
                if (match) correctLetter = match[1].toUpperCase();
            }

            return { parsedStem: stem, optionsList: options, correctOptionLetter: correctLetter };
        }

        return { parsedStem: question_text, optionsList: [], correctOptionLetter: null };
    }, [question_text, final_answer]);

    const isMCQ = optionsList.length > 0;

    const handleOptionClick = (letter) => {
        setSelectedOption(letter);
        setShowOptionsResult(true);
    };

    const revealNextStep = () => {
        if (revealedSteps < totalSteps) {
            setRevealedSteps(prev => prev + 1);
        }
    };

    const revealAllSteps = () => {
        setRevealedSteps(totalSteps);
    };

    return (
        <div className="w-full max-w-4xl mx-auto pb-16">
            {/* ═══════════ CARD CONTAINER ═══════════ */}
            <div
                className={`relative rounded-2xl sm:rounded-3xl bg-[#090a16]/90 border ${sectionConfig.border} backdrop-blur-xl p-4 sm:p-7 lg:p-9 shadow-2xl transition-all duration-300 overflow-hidden`}
                style={{
                    boxShadow: `0 20px 50px -15px ${sectionConfig.glow}, inset 0 1px 0 rgba(255, 255, 255, 0.08)`
                }}
            >
                {/* Ambient Top Glow Bar */}
                <div
                    className="absolute top-0 left-0 right-0 h-[3px] opacity-80"
                    style={{
                        background: `linear-gradient(90deg, transparent 0%, ${sectionConfig.glow.replace('0.12', '1')} 50%, transparent 100%)`
                    }}
                />

                {/* ──────── 1. TOP HEADER & METADATA BAR ──────── */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-6 pb-6 border-b border-white/[0.07]">
                    <div className="flex flex-wrap items-center gap-2">
                        {/* Section Tag */}
                        <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full border text-xs font-semibold uppercase tracking-wider ${sectionConfig.badgeBg}`}>
                            <sectionConfig.icon className="w-3.5 h-3.5" />
                            <span>{sectionConfig.code}: {sectionConfig.label}</span>
                        </div>

                        {/* Card ID */}
                        <span className="px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-white/60 font-mono text-xs font-medium">
                            {card_id}
                        </span>

                        {/* Priority Badge */}
                        <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${priorityConfig.badge}`}>
                            <priorityConfig.icon className="w-3 h-3" />
                            <span>{priorityConfig.label}</span>
                        </div>

                        {/* Format & Marks */}
                        <span className="px-2.5 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs font-medium">
                            {format_and_marks}
                        </span>
                    </div>

                    {/* Action Buttons: Mastered & Bookmarked */}
                    <div className="flex items-center gap-2">
                        <button
                            onClick={() => onToggleBookmarked && onToggleBookmarked(card_id)}
                            className={`p-2 rounded-xl border transition-all ${
                                isBookmarked
                                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.2)]'
                                    : 'bg-white/[0.03] border-white/[0.08] text-white/40 hover:text-white/80 hover:bg-white/[0.06]'
                            }`}
                            title={isBookmarked ? 'Remove Bookmark' : 'Bookmark Question'}
                        >
                            <Bookmark className={`w-4 h-4 ${isBookmarked ? 'fill-amber-400 text-amber-400' : ''}`} />
                        </button>

                        <button
                            onClick={() => onToggleMastered && onToggleMastered(card_id)}
                            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-semibold transition-all ${
                                isMastered
                                    ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.25)]'
                                    : 'bg-white/[0.03] border-white/[0.08] text-white/50 hover:text-white hover:bg-white/[0.06]'
                            }`}
                        >
                            <Check className={`w-3.5 h-3.5 ${isMastered ? 'text-emerald-400' : 'text-white/40'}`} />
                            <span>{isMastered ? 'Mastered' : 'Mark as Mastered'}</span>
                        </button>
                    </div>
                </div>

                {/* ──────── 2. CITATION & CONTEXT ──────── */}
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2 text-white/50 text-xs font-medium">
                    <div className="flex items-center gap-2">
                        <Compass className="w-3.5 h-3.5 text-white/40 shrink-0" />
                        <span className="text-white/80 font-medium">{citation}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        {recognition_signal && (
                            <span className="text-sky-300 bg-sky-500/10 px-2.5 py-0.5 rounded-lg border border-sky-500/20 text-[11px] font-medium flex items-center gap-1">
                                <Target className="w-3 h-3 text-sky-400" />
                                <span>Signal: {recognition_signal}</span>
                            </span>
                        )}
                        {seen_stats && (
                            <span className="text-amber-400/90 bg-amber-500/10 px-2.5 py-0.5 rounded-lg border border-amber-500/20 font-mono text-[11px]">
                                {seen_stats}
                            </span>
                        )}
                    </div>
                </div>

                {/* ──────── 4. QUESTION STEM ──────── */}
                <div className="mb-8 p-5 sm:p-6 rounded-2xl bg-white/[0.03] border border-white/[0.08] shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
                    <div className="text-xs text-white/40 uppercase tracking-widest font-bold mb-3 flex items-center gap-2">
                        <FileText className="w-3.5 h-3.5 text-white/50" />
                        <span>Question</span>
                    </div>

                    <div className="text-white text-base sm:text-lg font-medium leading-relaxed tracking-wide overflow-x-auto">
                        {renderFormattedMathText(parsedStem)}
                    </div>

                    {/* ──── INTERACTIVE MCQ OPTIONS (IF APPLICABLE) ──── */}
                    {isMCQ && (
                        <div className="mt-6 pt-5 border-t border-white/[0.06] space-y-2.5">
                            <div className="flex items-center justify-between text-xs text-white/40 mb-2">
                                <span>Select an option to test your understanding:</span>
                                {showOptionsResult && (
                                    <button
                                        onClick={() => {
                                            setSelectedOption(null);
                                            setShowOptionsResult(false);
                                        }}
                                        className="text-white/40 hover:text-white underline text-[11px]"
                                    >
                                        Reset Choice
                                    </button>
                                )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                {optionsList.map((opt) => {
                                    const isSelected = selectedOption === opt.rawLetter;
                                    const isCorrect = correctOptionLetter === opt.rawLetter;

                                    let optionStyle = 'bg-white/[0.02] border-white/[0.08] text-white/80 hover:bg-white/[0.06] hover:border-white/20';

                                    if (showOptionsResult) {
                                        if (isCorrect) {
                                            optionStyle = 'bg-emerald-500/15 border-emerald-500/50 text-emerald-200 shadow-[0_0_15px_rgba(16,185,129,0.2)] font-semibold';
                                        } else if (isSelected && !isCorrect) {
                                            optionStyle = 'bg-rose-500/15 border-rose-500/50 text-rose-200 shadow-[0_0_15px_rgba(244,63,94,0.2)]';
                                        } else {
                                            optionStyle = 'bg-white/[0.01] border-white/[0.04] text-white/30';
                                        }
                                    }

                                    return (
                                        <button
                                            key={opt.rawLetter}
                                            onClick={() => handleOptionClick(opt.rawLetter)}
                                            className={`flex items-start gap-3 p-3.5 rounded-xl border text-left text-sm transition-all duration-200 cursor-pointer ${optionStyle}`}
                                        >
                                            <span className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                                                showOptionsResult && isCorrect
                                                    ? 'bg-emerald-500 text-stone-950 font-black'
                                                    : showOptionsResult && isSelected && !isCorrect
                                                    ? 'bg-rose-500 text-white'
                                                    : 'bg-white/10 text-white/70'
                                            }`}>
                                                {opt.rawLetter}
                                            </span>
                                            <span className="leading-snug pt-0.5">
                                                {renderFormattedMathText(opt.text)}
                                            </span>
                                            {showOptionsResult && isCorrect && (
                                                <CheckCircle2 className="w-4 h-4 text-emerald-400 ml-auto shrink-0 mt-1" />
                                            )}
                                            {showOptionsResult && isSelected && !isCorrect && (
                                                <XCircle className="w-4 h-4 text-rose-400 ml-auto shrink-0 mt-1" />
                                            )}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                </div>

                {/* ──────── 5. PLAIN ENGLISH TRANSLATION (KEY DIFFERENTIATOR) ──────── */}
                {plain_english && (
                    <div className="mb-6 rounded-2xl bg-sky-950/20 border border-sky-500/20 p-4 sm:p-5 backdrop-blur-sm">
                        <div className="flex items-center gap-2 mb-2">
                            <div className="w-6 h-6 rounded-md bg-sky-500/15 flex items-center justify-center">
                                <Target className="w-3.5 h-3.5 text-sky-400" />
                            </div>
                            <h4 className="text-sky-300 text-xs font-bold uppercase tracking-wider">
                                Plain English Translation (What this actually means)
                            </h4>
                        </div>
                        <p className="text-white/85 text-sm sm:text-[15px] leading-relaxed pl-8">
                            {renderFormattedMathText(plain_english)}
                        </p>
                    </div>
                )}

                {/* ──────── 6. EXAMINER TRAP WARNING (HIGH VALUE) ──────── */}
                {(trap_from_source || trap_expanded) && (
                    <div className="mb-8 rounded-2xl bg-rose-950/20 border border-rose-500/30 p-4 sm:p-5 backdrop-blur-sm">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <div className="w-7 h-7 rounded-lg bg-rose-500/20 flex items-center justify-center">
                                    <ShieldAlert className="w-4 h-4 text-rose-400" />
                                </div>
                                <div>
                                    <h4 className="text-rose-300 text-xs font-bold uppercase tracking-wider">
                                        Deadly Examiner Trap (Where marks get deducted)
                                    </h4>
                                    <p className="text-rose-200/90 text-sm font-medium mt-0.5">
                                        {renderFormattedMathText(trap_from_source)}
                                    </p>
                                </div>
                            </div>
                            {trap_expanded && (
                                <button
                                    onClick={() => setIsTrapsOpen(!isTrapsOpen)}
                                    className="text-rose-300/60 hover:text-rose-200 p-1 rounded-lg"
                                >
                                    {isTrapsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                </button>
                            )}
                        </div>

                        {trap_expanded && isTrapsOpen && (
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                className="mt-3 pt-3 border-t border-rose-500/20 text-white/80 text-xs sm:text-sm leading-relaxed pl-9"
                            >
                                <span className="font-semibold text-rose-300 mr-1.5">How to avoid:</span>
                                {renderFormattedMathText(trap_expanded)}
                            </motion.div>
                        )}
                    </div>
                )}

                {/* ──────── 7. SOLUTION TABS (CONCEPTUAL DERIVATION vs CBSE ANSWER FORMAT) ──────── */}
                <div className="mt-8 pt-6 border-t border-white/[0.08]">
                    <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
                        <div className="flex gap-1.5 p-1 rounded-xl bg-white/[0.03] border border-white/[0.08]">
                            <button
                                onClick={() => setActiveSolutionTab('steps')}
                                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                                    activeSolutionTab === 'steps'
                                        ? 'bg-white text-stone-900 shadow-md font-bold'
                                        : 'text-white/50 hover:text-white'
                                }`}
                            >
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>Step-by-Step Derivation ({totalSteps} Steps)</span>
                            </button>

                            {exam_answer_format && (
                                <button
                                    onClick={() => setActiveSolutionTab('exam')}
                                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                                        activeSolutionTab === 'exam'
                                            ? 'bg-gradient-to-r from-amber-400 to-orange-400 text-stone-950 shadow-md font-bold'
                                            : 'text-white/50 hover:text-white'
                                    }`}
                                >
                                    <Award className="w-3.5 h-3.5" />
                                    <span>CBSE 100% Exam Script</span>
                                </button>
                            )}
                        </div>

                        {activeSolutionTab === 'steps' && totalSteps > 1 && (
                            <div className="flex items-center gap-2">
                                {revealedSteps < totalSteps && (
                                    <button
                                        onClick={revealNextStep}
                                        className="px-3.5 py-1.5 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.12] text-xs font-medium text-white transition-all flex items-center gap-1.5"
                                    >
                                        <Eye className="w-3.5 h-3.5 text-emerald-400" />
                                        <span>Next Step ({revealedSteps}/{totalSteps})</span>
                                    </button>
                                )}
                                <button
                                    onClick={revealedSteps === totalSteps ? () => setRevealedSteps(1) : revealAllSteps}
                                    className="px-3 py-1.5 rounded-lg bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.06] text-xs text-white/50 hover:text-white transition-all"
                                >
                                    {revealedSteps === totalSteps ? 'Hide Steps' : 'Reveal All'}
                                </button>
                            </div>
                        )}
                    </div>

                    {/* ──── TAB 1: STEP-BY-STEP DERIVATION ──── */}
                    {activeSolutionTab === 'steps' && (
                        <div className="space-y-4">
                            {solution_steps.slice(0, revealedSteps).map((step, idx) => (
                                <motion.div
                                    key={step.step_no || idx}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.25 }}
                                    className="p-4 sm:p-5 rounded-2xl bg-white/[0.02] border border-white/[0.06] relative overflow-hidden"
                                >
                                    <div className="flex items-start gap-3">
                                        <div className="w-6 h-6 rounded-lg bg-white/[0.08] border border-white/[0.1] flex items-center justify-center font-bold text-xs text-white/70 shrink-0 mt-0.5">
                                            {step.step_no || idx + 1}
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <div className="text-white/85 text-sm sm:text-[15px] font-medium leading-relaxed">
                                                {renderFormattedMathText(step.action)}
                                            </div>
                                            {step.math_latex && (
                                                <div className="mt-2.5">
                                                    <SafeBlockMath math={step.math_latex} />
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </motion.div>
                            ))}

                            {/* Final Answer Banner */}
                            {final_answer && (
                                <div className="mt-6 p-3.5 sm:p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 flex flex-wrap items-center justify-between gap-3 sm:gap-4">
                                    <div className="flex items-center gap-3 min-w-0">
                                        <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center shrink-0">
                                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                                        </div>
                                        <div className="min-w-0">
                                            <div className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                                                Final Evaluated Answer
                                            </div>
                                            <div className="text-white font-bold text-sm sm:text-base md:text-lg mt-0.5 overflow-x-auto">
                                                {final_answer.latex ? (
                                                    <SafeInlineMath math={final_answer.latex} />
                                                ) : (
                                                    <span>{renderFormattedMathText(final_answer.in_words || (typeof final_answer === 'string' ? final_answer : ''))}</span>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    )}

                    {/* ──── TAB 2: CBSE 100% EXAM ANSWER FORMAT ──── */}
                    {activeSolutionTab === 'exam' && exam_answer_format && (
                        <div className="rounded-2xl bg-stone-900/80 border border-amber-500/25 p-5 sm:p-6 backdrop-blur-md">
                            <div className="flex items-center gap-2 mb-4 pb-3 border-b border-white/[0.08]">
                                <Award className="w-4 h-4 text-amber-400" />
                                <h4 className="text-amber-300 text-xs font-bold uppercase tracking-widest">
                                    Official CBSE Board Evaluation Script
                                </h4>
                                <span className="ml-auto text-[11px] text-white/40">Write exactly this to prevent step deductions</span>
                            </div>

                            <div className="space-y-3 font-serif bg-stone-950/60 p-4 rounded-xl border border-white/[0.05]">
                                {exam_answer_format.lines?.map((lineObj, lIdx) => (
                                    <div key={lIdx} className="flex items-start gap-2.5 text-stone-200 text-sm sm:text-base leading-relaxed">
                                        <span className="text-amber-500/70 font-mono text-xs select-none mt-1">L{lIdx + 1}:</span>
                                        <div className="flex-1">
                                            {renderFormattedMathText(lineObj.line)}
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {exam_answer_format.presentation_tip && (
                                <div className="mt-4 p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200/90 flex items-start gap-2.5">
                                    <span className="font-bold text-amber-300 uppercase tracking-wider shrink-0 mt-0.5">Presentation Tip:</span>
                                    <span className="leading-relaxed">{renderFormattedMathText(exam_answer_format.presentation_tip)}</span>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* ──────── 8. SANITY CHECK & PRO TIPS ──────── */}
                <div className="mt-8 pt-6 border-t border-white/[0.08] grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* Sanity Check */}
                    {sanity_check && (
                        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="w-5 h-5 rounded-md bg-purple-500/20 flex items-center justify-center">
                                    <Check className="w-3 h-3 text-purple-300" />
                                </div>
                                <h5 className="text-purple-300 text-xs font-bold uppercase tracking-wider">
                                    10-Second Rough Work Sanity Check
                                </h5>
                            </div>
                            <p className="text-white/75 text-xs sm:text-[13px] leading-relaxed">
                                {renderFormattedMathText(sanity_check)}
                            </p>
                        </div>
                    )}

                    {/* Tips and Tricks */}
                    {tips_and_tricks.length > 0 && (
                        <div className="p-4 rounded-2xl bg-white/[0.02] border border-white/[0.06]">
                            <div className="flex items-center gap-2 mb-2">
                                <div className="w-5 h-5 rounded-md bg-emerald-500/20 flex items-center justify-center">
                                    <Zap className="w-3 h-3 text-emerald-300" />
                                </div>
                                <h5 className="text-emerald-300 text-xs font-bold uppercase tracking-wider">
                                    Pro Tips & Memory Hooks
                                </h5>
                            </div>
                            <ul className="space-y-1.5 text-white/75 text-xs sm:text-[13px] leading-relaxed">
                                {tips_and_tricks.map((tip, tIdx) => (
                                    <li key={tIdx} className="flex items-start gap-2">
                                        <span className="text-emerald-400 select-none">•</span>
                                        <span>{renderFormattedMathText(tip)}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default QuestionCard;
