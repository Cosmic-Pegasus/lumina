import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Target, HelpCircle, Key, ChevronDown, CheckCircle2, AlertTriangle, ShieldCheck, Zap, BookOpen } from 'lucide-react';
import { BlockMath, InlineMath } from 'react-katex';

const processLatex = (str) => {
    if (!str) return '';
    return str
        .replace(/^\\\[([\s\S]*?)\\\]$/, '$1')
        .replace(/^\\\(([\s\S]*?)\\\)$/, '$1')
        .replace(/^\$\$([\s\S]*?)\$\$$/, '$1')
        .replace(/^\$([\s\S]*?)\$$/, '$1')
        .trim();
};

const renderTextWithLatex = (text) => {
    if (!text) return null;
    const parts = text.split(/(\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)|\$\$[\s\S]*?\$\$|\$[\s\S]*?\$)/g);
    return parts.map((part, i) => {
        if (!part) return null;
        if (part.startsWith('\\[') && part.endsWith('\\]')) {
            const math = part.slice(2, -2).trim();
            return <div key={i} className="my-3 py-2 px-4 rounded-xl bg-violet-500/[0.04] border border-violet-500/10 text-center overflow-x-auto [&_.katex]:!text-[1.05em]"><BlockMath math={math} /></div>;
        } else if (part.startsWith('$$') && part.endsWith('$$')) {
            const math = part.slice(2, -2).trim();
            return <div key={i} className="my-3 py-2 px-4 rounded-xl bg-violet-500/[0.04] border border-violet-500/10 text-center overflow-x-auto [&_.katex]:!text-[1.05em]"><BlockMath math={math} /></div>;
        } else if (part.startsWith('\\(') && part.endsWith('\\)')) {
            const math = part.slice(2, -2).trim();
            return <span key={i} className="inline-block align-middle mx-0.5"><InlineMath math={math} /></span>;
        } else if (part.startsWith('$') && part.endsWith('$')) {
            const math = part.slice(1, -1).trim();
            return <span key={i} className="inline-block align-middle mx-0.5"><InlineMath math={math} /></span>;
        }
        return <span key={i}>{part}</span>;
    });
};

const ArchetypeCard = ({ archetype }) => {
    const [revealedSteps, setRevealedSteps] = useState(1);

    if (!archetype) return null;

    const {
        name,
        whatYoureGiven,
        whatItAsks,
        primaryTrigger,
        secondaryTriggers,
        commonlyConfusedWith,
        steps,
        finalAnswer,
        maxMarksWriteUp,
        sourcedInstances
    } = archetype;

    const totalSteps = steps?.length || 0;

    const revealNext = () => {
        if (revealedSteps < totalSteps) setRevealedSteps(prev => prev + 1);
    };

    return (
        <div className="w-full max-w-4xl mx-auto pb-24 px-1">

            {/* ══════════ A. HEADER ZONE ══════════ */}
            <div className="mb-10 text-center">
                <h2 className="text-3xl md:text-5xl font-bold text-white tracking-tight mb-5 leading-tight">{name}</h2>
                {sourcedInstances?.length > 0 && (
                    <div className="flex flex-wrap items-center justify-center gap-2">
                        {sourcedInstances.map((src, i) => (
                            <span key={i} className="px-3 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-white/50 text-xs font-medium">
                                {src}
                            </span>
                        ))}
                    </div>
                )}
            </div>

            {/* ══════════ B. RECOGNITION ZONE ══════════ */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-10">
                {/* What You're Given */}
                <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 backdrop-blur-sm">
                    <div className="flex items-center gap-2.5 mb-4">
                        <div className="w-8 h-8 rounded-lg bg-sky-500/10 flex items-center justify-center">
                            <Target className="w-4 h-4 text-sky-400" />
                        </div>
                        <h3 className="text-sky-400 text-xs font-bold uppercase tracking-widest">What You're Given</h3>
                    </div>
                    <p className="text-white/80 text-[15px] leading-relaxed">{renderTextWithLatex(whatYoureGiven)}</p>
                </div>

                {/* What It Asks */}
                <div className="bg-white/[0.02] border border-white/[0.06] rounded-2xl p-6 backdrop-blur-sm">
                    <div className="flex items-center gap-2.5 mb-4">
                        <div className="w-8 h-8 rounded-lg bg-purple-500/10 flex items-center justify-center">
                            <HelpCircle className="w-4 h-4 text-purple-400" />
                        </div>
                        <h3 className="text-purple-400 text-xs font-bold uppercase tracking-widest">What It Asks</h3>
                    </div>
                    <p className="text-white/80 text-[15px] leading-relaxed">{renderTextWithLatex(whatItAsks)}</p>
                </div>

                {/* The Trigger */}
                <div className="bg-gradient-to-br from-amber-500/[0.06] to-orange-500/[0.03] border border-amber-500/20 rounded-2xl p-6 backdrop-blur-sm shadow-[0_0_20px_rgba(245,158,11,0.05)]">
                    <div className="flex items-center gap-2.5 mb-4">
                        <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                            <Key className="w-4 h-4 text-amber-400" />
                        </div>
                        <h3 className="text-amber-400 text-xs font-bold uppercase tracking-widest">The Trigger</h3>
                    </div>
                    <p className="text-white/90 text-[15px] leading-relaxed font-medium">{renderTextWithLatex(primaryTrigger)}</p>
                </div>
            </div>

            {/* Secondary Triggers */}
            {secondaryTriggers?.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-12 pl-1">
                    <span className="text-white/30 text-xs font-semibold uppercase tracking-wider mr-1 self-center">Also look for:</span>
                    {secondaryTriggers.map((trigger, i) => (
                        <span key={i} className="px-3 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.06] text-white/60 text-xs leading-relaxed">
                            {renderTextWithLatex(trigger)}
                        </span>
                    ))}
                </div>
            )}

            {/* ══════════ C. STEP-BY-STEP APPROACH ══════════ */}
            <div className="mb-12">
                <div className="flex items-center gap-3 mb-6">
                    <div className="w-9 h-9 rounded-xl bg-violet-500/10 flex items-center justify-center">
                        <BookOpen className="w-5 h-5 text-violet-400" />
                    </div>
                    <h3 className="text-white font-bold text-lg">Step-by-Step Approach</h3>
                </div>

                <div className="relative">
                    {/* Vertical connector line */}
                    {totalSteps > 1 && (
                        <div className="absolute left-[15px] top-4 bottom-8 w-[2px] bg-white/[0.06]" />
                    )}

                    <div className="space-y-5 relative z-10">
                        <AnimatePresence>
                            {steps?.slice(0, revealedSteps).map((stepObj, idx) => (
                                <motion.div
                                    key={idx}
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.4, ease: "easeOut" }}
                                    className="flex gap-4"
                                >
                                    {/* Step number indicator */}
                                    <div className="shrink-0 w-8 h-8 rounded-full bg-[#0a0818] border-2 border-violet-500/30 flex items-center justify-center relative mt-1">
                                        <span className="text-violet-400 text-xs font-bold">{stepObj.stepNumber || idx + 1}</span>
                                    </div>

                                    {/* Step content */}
                                    <div className="flex-1 bg-white/[0.02] border border-white/[0.05] rounded-2xl p-5 hover:bg-white/[0.04] transition-colors">
                                        <p className="text-white/80 text-sm leading-relaxed mb-2">
                                            {renderTextWithLatex(stepObj.instruction)}
                                        </p>
                                        {stepObj.latex && (
                                            <div className="text-center overflow-x-auto py-2 px-3 rounded-xl bg-violet-500/[0.03] border border-violet-500/[0.08] mt-3 [&_.katex]:!text-[1.1em]">
                                                <BlockMath math={processLatex(stepObj.latex)} />
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                    </div>
                </div>

                {/* Reveal next step button */}
                {revealedSteps < totalSteps && (
                    <div className="mt-6 flex justify-center">
                        <button
                            onClick={revealNext}
                            className="flex items-center gap-2 px-6 py-3 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 hover:bg-violet-500/20 transition-all hover:scale-105 active:scale-95"
                        >
                            <span className="text-sm font-semibold">Reveal Step {revealedSteps + 1}</span>
                            <ChevronDown className="w-4 h-4" />
                        </button>
                    </div>
                )}

                {/* Final Answer — shown after all steps revealed */}
                <AnimatePresence>
                    {revealedSteps >= totalSteps && finalAnswer && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5, delay: 0.2 }}
                            className="mt-8 bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-500/20 rounded-2xl p-6 text-center shadow-[0_0_30px_rgba(16,185,129,0.08)]"
                        >
                            <div className="flex items-center justify-center gap-2 mb-4">
                                <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                                <span className="text-emerald-400 font-bold uppercase tracking-widest text-xs">General Answer Form</span>
                            </div>
                            <div className="text-lg sm:text-xl [&_.katex]:!text-[1.15em] overflow-x-auto">
                                <BlockMath math={processLatex(finalAnswer)} />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>

            {/* ══════════ D. DANGER ZONE ══════════ */}
            {commonlyConfusedWith?.archetype && (
                <div className="mb-12 bg-gradient-to-br from-rose-500/[0.06] to-orange-500/[0.03] border border-rose-500/15 rounded-2xl p-6 sm:p-8">
                    <div className="flex items-center gap-3 mb-5">
                        <div className="w-9 h-9 rounded-xl bg-rose-500/10 flex items-center justify-center">
                            <AlertTriangle className="w-5 h-5 text-rose-400" />
                        </div>
                        <div>
                            <h3 className="text-rose-400 font-bold text-sm uppercase tracking-widest">Don't Confuse With</h3>
                            <p className="text-white/90 font-semibold mt-0.5">{commonlyConfusedWith.archetype}</p>
                        </div>
                    </div>
                    <div className="bg-black/20 rounded-xl p-5 border border-white/[0.04]">
                        <div className="flex items-start gap-3">
                            <Zap className="w-4 h-4 text-amber-400 mt-1 shrink-0" />
                            <p className="text-white/80 text-sm leading-relaxed">
                                {renderTextWithLatex(commonlyConfusedWith.howToTell)}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* ══════════ E. BOARD STRATEGY ══════════ */}
            {maxMarksWriteUp?.length > 0 && (
                <div className="bg-gradient-to-br from-cyan-500/[0.06] to-blue-500/[0.03] border border-cyan-500/15 rounded-2xl p-6 sm:p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-9 h-9 rounded-xl bg-cyan-500/10 flex items-center justify-center">
                            <ShieldCheck className="w-5 h-5 text-cyan-400" />
                        </div>
                        <h3 className="text-cyan-400 font-bold text-sm uppercase tracking-widest">Full Marks Strategy</h3>
                    </div>
                    <ol className="space-y-4">
                        {maxMarksWriteUp.map((rule, idx) => (
                            <li key={idx} className="flex gap-3.5 items-start">
                                <div className="shrink-0 w-6 h-6 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center mt-0.5">
                                    <span className="text-cyan-400 text-[10px] font-bold">{idx + 1}</span>
                                </div>
                                <p className="text-white/80 text-sm leading-relaxed flex-1">
                                    {renderTextWithLatex(rule)}
                                </p>
                            </li>
                        ))}
                    </ol>
                </div>
            )}
        </div>
    );
};

export default ArchetypeCard;
