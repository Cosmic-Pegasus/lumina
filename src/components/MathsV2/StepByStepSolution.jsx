import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronDown, CheckCircle2, AlertTriangle, Lightbulb } from 'lucide-react';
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
            return <div key={i} className="my-3 py-2 px-4 rounded-xl bg-violet-500/[0.04] border border-violet-500/10 text-center overflow-x-auto [&_.katex]:!text-[1.1em] shadow-[inset_0_0_15px_rgba(139,92,246,0.03)]"><BlockMath math={math} /></div>;
        } else if (part.startsWith('$$') && part.endsWith('$$')) {
            const math = part.slice(2, -2).trim();
            return <div key={i} className="my-3 py-2 px-4 rounded-xl bg-violet-500/[0.04] border border-violet-500/10 text-center overflow-x-auto [&_.katex]:!text-[1.1em] shadow-[inset_0_0_15px_rgba(139,92,246,0.03)]"><BlockMath math={math} /></div>;
        } else if (part.startsWith('\\(') && part.endsWith('\\)')) {
            const math = part.slice(2, -2).trim();
            return <span key={i} className="inline-block align-middle mx-1"><InlineMath math={math} /></span>;
        } else if (part.startsWith('$') && part.endsWith('$')) {
            const math = part.slice(1, -1).trim();
            return <span key={i} className="inline-block align-middle mx-1"><InlineMath math={math} /></span>;
        }
        return <span key={i}>{part}</span>;
    });
};

const StepByStepSolution = ({ workedExample }) => {
    const [revealedSteps, setRevealedSteps] = useState(1);
    
    if (!workedExample) return null;

    const { question, solutionSteps, finalAnswer, presentationNotes, source } = workedExample;
    const totalSteps = solutionSteps?.length || 0;

    const revealNext = () => {
        if (revealedSteps < totalSteps) setRevealedSteps(prev => prev + 1);
    };

    return (
        <div className="w-full mt-8">
            {/* Question Header */}
            <div className="mb-8">
                <div className="flex items-center gap-2 mb-3">
                    <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                        <Lightbulb className="w-4 h-4 text-emerald-400" />
                    </div>
                    <span className="text-emerald-400 text-xs uppercase tracking-widest font-semibold">Worked Example</span>
                    {source && (
                        <span className="ml-auto text-white/30 text-xs px-2 py-1 rounded-md bg-white/5 border border-white/10">
                            {source}
                        </span>
                    )}
                </div>
                <div className="text-white/90 text-lg leading-relaxed font-medium">
                    {renderTextWithLatex(question)}
                </div>
            </div>

            {/* Solution Steps */}
            <div className="relative">
                {/* Vertical line connecting steps */}
                {totalSteps > 1 && (
                    <div className="absolute left-[15px] top-4 bottom-8 w-[2px] bg-white/10" />
                )}
                
                <div className="space-y-6 relative z-10">
                    <AnimatePresence>
                        {solutionSteps?.slice(0, revealedSteps).map((stepObj, idx) => (
                            <motion.div
                                key={idx}
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.4, ease: "easeOut" }}
                                className="flex gap-4"
                            >
                                {/* Step Indicator */}
                                <div className="shrink-0 w-8 h-8 rounded-full bg-[#0a0818] border-2 border-violet-500/30 flex items-center justify-center relative mt-1">
                                    <span className="text-violet-400 text-xs font-bold">{idx + 1}</span>
                                </div>
                                
                                {/* Step Content */}
                                <div className="flex-1 bg-white/[0.03] border border-white/[0.06] rounded-2xl p-5 hover:bg-white/[0.05] transition-colors">
                                    <p className="text-white/70 text-sm mb-4 leading-relaxed">
                                        {renderTextWithLatex(stepObj.step)}
                                    </p>
                                    {stepObj.latex && (
                                        <div className="text-center overflow-x-auto [&_.katex]:!text-[1.1em] py-2">
                                            <BlockMath math={processLatex(stepObj.latex)} />
                                        </div>
                                    )}
                                </div>
                            </motion.div>
                        ))}
                    </AnimatePresence>
                </div>
            </div>

            {/* Next Step Button */}
            {revealedSteps < totalSteps && (
                <div className="mt-6 flex justify-center">
                    <button 
                        onClick={revealNext}
                        className="flex items-center gap-2 px-6 py-3 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 hover:bg-violet-500/20 transition-all hover:scale-105 active:scale-95"
                    >
                        <span>Reveal Next Step</span>
                        <ChevronDown className="w-4 h-4" />
                    </button>
                </div>
            )}

            {/* Final Answer & Presentation Notes */}
            <AnimatePresence>
                {revealedSteps === totalSteps && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.5, delay: 0.2 }}
                        className="mt-8 space-y-6"
                    >
                        {/* Final Answer */}
                        {finalAnswer && (
                            <div className="bg-gradient-to-br from-emerald-500/10 to-teal-500/5 border border-emerald-500/20 rounded-2xl p-6 text-center shadow-[0_0_30px_rgba(16,185,129,0.1)]">
                                <div className="flex items-center justify-center gap-2 mb-4">
                                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                                    <span className="text-emerald-400 font-bold uppercase tracking-widest text-sm">Final Answer</span>
                                </div>
                                <div className="text-xl sm:text-2xl [&_.katex]:!text-[1.2em]">
                                    <BlockMath math={processLatex(finalAnswer)} />
                                </div>
                            </div>
                        )}

                        {/* Presentation Notes (Board Traps / Exam Advice) */}
                        {presentationNotes?.length > 0 && (
                            <div className="bg-gradient-to-br from-orange-500/10 to-rose-500/5 border border-orange-500/20 rounded-2xl p-6">
                                <div className="flex items-center gap-2 mb-4">
                                    <AlertTriangle className="w-5 h-5 text-orange-400" />
                                    <span className="text-orange-400 font-bold uppercase tracking-widest text-sm">Board Presentation Rules</span>
                                </div>
                                <ul className="space-y-3">
                                    {presentationNotes.map((note, idx) => (
                                        <li key={idx} className="flex gap-3 text-white/70 text-sm leading-relaxed">
                                            <span className="text-orange-400/50 mt-1.5 shrink-0 w-1.5 h-1.5 rounded-full bg-orange-400/50"></span>
                                            <span>{renderTextWithLatex(note)}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default StepByStepSolution;
