import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Sparkles, BookOpen, Fingerprint, ArrowRight, CheckCircle2 } from 'lucide-react';
import { BlockMath } from 'react-katex';
import VariantCard from './VariantCard';

const processLatex = (str) => {
    if (!str) return '';
    return str
        .replace(/^\\\[([\s\S]*?)\\\]$/, '$1')
        .replace(/^\\\(([\s\S]*?)\\\)$/, '$1')
        .replace(/^\$\$([\s\S]*?)\$\$$/, '$1')
        .replace(/^\$([\s\S]*?)\$$/, '$1')
        .trim();
};

const FormulaCard = ({ formula }) => {
    const [activeVariant, setActiveVariant] = useState(null);

    const handleFlipBack = () => {
        setActiveVariant(null);
    };

    if (!formula) return null;

    return (
        <div className="w-full max-w-4xl mx-auto min-h-[500px]">
            <AnimatePresence mode="wait">
                {activeVariant === null ? (
                    /* ── FRONT VIEW: MAIN FORMULA + VARIANTS SELECTION ── */
                    <motion.div
                        key="front"
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -15 }}
                        transition={{ duration: 0.35, ease: "easeOut" }}
                        className="w-full pb-20"
                    >
                        {/* Topic Header */}
                        <div className="mb-10 text-center">
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 mb-4 shadow-[0_0_20px_rgba(139,92,246,0.15)]">
                                <Sparkles className="w-4 h-4 text-violet-400" />
                                <span className="text-violet-300 text-xs font-semibold tracking-widest uppercase">
                                    {formula.formulaId ? `Formula ${formula.formulaId.replace(/^.*?-f?0*/i, '')}` : 'Core Formula'}
                                </span>
                            </div>
                            <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight mb-4 leading-tight">
                                {formula.topic}
                            </h2>
                            {(formula.description || formula.introduction) && (
                                <p className="text-white/70 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed font-normal">
                                    {formula.description || formula.introduction}
                                </p>
                            )}
                        </div>

                        {/* Canonical Form Hero Box */}
                        <div className="relative group mb-12">
                            <div className="absolute -inset-[1px] rounded-[2.5rem] bg-gradient-to-br from-violet-500/30 via-transparent to-fuchsia-500/30 opacity-60 group-hover:opacity-100 transition-opacity duration-700"></div>
                            <div className="relative bg-[#080512] border border-violet-500/15 rounded-[2.5rem] p-8 sm:p-14 overflow-hidden shadow-2xl">
                                <div className="absolute inset-0 pointer-events-none">
                                    <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[350px] h-[350px] bg-violet-600/[0.08] rounded-full blur-[120px] group-hover:bg-violet-600/[0.15] transition-all duration-1000"></div>
                                    <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[350px] h-[350px] bg-fuchsia-600/[0.06] rounded-full blur-[120px] group-hover:bg-fuchsia-600/[0.12] transition-all duration-1000"></div>
                                </div>
                                <div className="relative z-10 flex flex-col items-center justify-center text-center">
                                    <span className="text-violet-400/60 text-xs font-bold uppercase tracking-widest mb-4">
                                        Canonical Equation
                                    </span>
                                    <div className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl text-white [&_.katex]:!text-[1.25em] [&_.katex-display]:!my-2 overflow-x-auto max-w-full">
                                        <BlockMath math={processLatex(formula.canonicalForm)} />
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Variants List Section */}
                        {formula.variants && formula.variants.length > 0 && (
                            <div className="mt-8">
                                <div className="flex items-center justify-between mb-6 pl-1">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-lg bg-fuchsia-500/10 flex items-center justify-center">
                                            <Fingerprint className="w-4 h-4 text-fuchsia-400" />
                                        </div>
                                        <div>
                                            <h3 className="text-white font-bold text-lg">Variations & Specific Forms</h3>
                                            <p className="text-white/40 text-xs">Select a variation to view formula details and worked exam questions</p>
                                        </div>
                                    </div>
                                    <span className="text-xs px-2.5 py-1 rounded-full bg-white/[0.04] border border-white/[0.08] text-white/50 font-medium">
                                        {formula.variants.length} {formula.variants.length === 1 ? 'Variant' : 'Variants'}
                                    </span>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    {formula.variants.map((variant, idx) => (
                                        <div
                                            key={variant.variantId || idx}
                                            onClick={() => setActiveVariant(variant)}
                                            className="group relative flex flex-col justify-between p-6 rounded-2xl bg-white/[0.02] border border-white/[0.07] hover:bg-violet-500/[0.08] hover:border-violet-500/30 transition-all duration-300 cursor-pointer overflow-hidden shadow-lg hover:shadow-violet-500/10"
                                        >
                                            {/* Top row */}
                                            <div className="flex items-start justify-between gap-3 mb-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-xl bg-violet-500/10 group-hover:bg-violet-500/20 flex items-center justify-center transition-colors shrink-0">
                                                        <BookOpen className="w-5 h-5 text-violet-300" />
                                                    </div>
                                                    <div>
                                                        <h4 className="text-white font-bold text-base group-hover:text-violet-200 transition-colors">
                                                            {variant.label}
                                                        </h4>
                                                        {variant.sourceBasis && (
                                                            <span className="text-white/40 text-xs block mt-0.5">
                                                                {variant.sourceBasis}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Formula preview in variant card */}
                                            {variant.latex && (
                                                <div className="my-3 py-3 px-4 rounded-xl bg-black/40 border border-white/[0.04] group-hover:border-violet-500/20 text-center overflow-x-auto [&_.katex]:!text-[1.05em] transition-colors">
                                                    <BlockMath math={processLatex(variant.latex)} />
                                                </div>
                                            )}

                                            {/* Applies when preview */}
                                            {variant.appliesWhen && (
                                                <p className="text-white/60 text-xs line-clamp-2 leading-relaxed mb-4">
                                                    {variant.appliesWhen}
                                                </p>
                                            )}

                                            {/* Button footer */}
                                            <div className="flex items-center justify-between pt-3 border-t border-white/[0.04] mt-auto">
                                                <span className="text-xs text-violet-400 group-hover:text-violet-300 font-semibold flex items-center gap-1.5">
                                                    <span>View Solution & Exam Strategy</span>
                                                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                                                </span>
                                                {variant.workedExample && (
                                                    <span className="text-[11px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                                                        Worked Example
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </motion.div>
                ) : (
                    /* ── BACK / DETAIL VIEW: VARIANT CARD ── */
                    <motion.div
                        key="detail"
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -15 }}
                        transition={{ duration: 0.35, ease: "easeOut" }}
                        className="w-full pb-20"
                    >
                        {/* Sticky Header to return back */}
                        <div className="sticky top-0 z-40 flex items-center justify-between mb-8 pb-4 border-b border-white/10 bg-[#050510]/95 backdrop-blur-md pt-2">
                            <button
                                onClick={handleFlipBack}
                                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/5 border border-white/10 text-white/80 hover:bg-violet-500/20 hover:text-white hover:border-violet-500/30 transition-all group"
                            >
                                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform text-violet-400" />
                                <span className="text-sm font-semibold">Back to Formula</span>
                            </button>
                            <span className="text-violet-300/80 text-xs font-bold tracking-widest uppercase truncate max-w-[200px] sm:max-w-none">
                                {formula.topic}
                            </span>
                        </div>

                        {/* Variant Card Render */}
                        <VariantCard topic={formula.topic} variant={activeVariant} />
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default FormulaCard;
