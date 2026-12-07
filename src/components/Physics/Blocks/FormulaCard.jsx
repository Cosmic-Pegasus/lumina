import React, { useState } from 'react';
import { BlockMath, InlineMath } from 'react-katex';
import 'katex/dist/katex.min.css';
import { renderTextWithLatex } from '../../../utils/latexRenderer';
import { BulletListText } from '../../Chemistry/FormatText';
import { Copy, Check, Info, Layers, AlertTriangle, Sparkles, Compass } from 'lucide-react';

function FormulaCard({ item, index = 0 }) {
    const [copied, setCopied] = useState(false);

    if (!item) return null;

    const handleCopy = () => {
        if (!item.latex) return;
        navigator.clipboard.writeText(item.latex);
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
    };

    return (
        <div className="group relative rounded-3xl overflow-hidden border border-cyan-500/20 bg-gradient-to-b from-[#11141c]/95 via-[#0e0e16]/95 to-[#09090f]/95 shadow-xl hover:border-cyan-500/40 hover:shadow-[0_0_30px_rgba(6,182,212,0.12)] transition-all duration-300">
            {/* Top Accent Gradient Line */}
            <div className="h-1 w-full bg-gradient-to-r from-cyan-500 via-teal-400 to-indigo-500" />

            <div className="p-6 sm:p-7 space-y-6">
                {/* ── Header: Tag, Label & Quick Copy ── */}
                <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-mono text-[10px] font-bold text-white/40 uppercase bg-white/5 px-2 py-0.5 rounded border border-white/5">
                                #{String(index + 1).padStart(2, '0')}
                            </span>
                            {item.label && (
                                <span className="px-2.5 py-0.5 bg-cyan-500/15 text-cyan-300 text-[10px] font-bold uppercase tracking-wider rounded-full border border-cyan-500/30">
                                    {item.label}
                                </span>
                            )}
                            {item.board_frequency && (
                                <span className="px-2 py-0.5 bg-rose-500/15 text-rose-300 text-[10px] font-bold uppercase tracking-wider rounded-full border border-rose-500/30">
                                    {item.board_frequency} FREQ
                                </span>
                            )}
                        </div>
                        {item.title && (
                            <h3 className="text-lg sm:text-xl font-bold text-white tracking-tight group-hover:text-cyan-200 transition-colors">
                                {item.title}
                            </h3>
                        )}
                    </div>

                    {/* Copy LaTeX button */}
                    {item.latex && (
                        <button
                            onClick={handleCopy}
                            className={`p-2 rounded-xl transition-all duration-200 border flex items-center gap-1.5 shrink-0 ${
                                copied
                                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
                                    : 'bg-black/40 text-stone-400 hover:text-white hover:bg-white/10 border-white/5'
                            }`}
                            title="Copy LaTeX Expression"
                        >
                            {copied ? (
                                <>
                                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                                    <span className="text-[10px] font-bold pr-0.5">Copied</span>
                                </>
                            ) : (
                                <>
                                    <Copy className="w-3.5 h-3.5" />
                                    <span className="text-[10px] font-medium hidden sm:inline">Copy LaTeX</span>
                                </>
                            )}
                        </button>
                    )}
                </div>

                {/* ── Mathematical Pedestal Stage ── */}
                {item.latex && (
                    <div className="relative rounded-2xl bg-black/60 border border-white/5 p-5 sm:p-6 shadow-inner text-center overflow-x-auto scrollbar-thin scrollbar-thumb-white/10">
                        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-500/5 to-transparent pointer-events-none" />

                        <div className="relative z-10 py-1 text-cyan-100 flex items-center justify-center min-h-[50px] text-lg sm:text-xl">
                            <BlockMath math={item.latex} />
                        </div>

                        {item.si_unit_of_result && (
                            <div className="relative z-10 mt-3 pt-3 border-t border-white/5 flex items-center justify-between text-xs text-stone-400">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                                    Resulting SI Metric:
                                </span>
                                <span className="font-mono text-cyan-300 bg-cyan-950/60 px-2.5 py-0.5 rounded-md border border-cyan-800/40 text-[11px] font-bold">
                                    {renderTextWithLatex(item.si_unit_of_result)}
                                </span>
                            </div>
                        )}
                    </div>
                )}

                {/* ── Physical Context / Meaning ── */}
                {item.physical_meaning && (
                    <div className="p-3.5 bg-cyan-500/[0.04] border border-cyan-500/15 rounded-xl space-y-1">
                        <span className="text-[10px] uppercase font-bold text-cyan-300 tracking-wider flex items-center gap-1.5">
                            <Compass className="w-3 h-3 text-cyan-400" />
                            Physical Meaning
                        </span>
                        <div className="text-xs sm:text-sm text-cyan-100/90 leading-relaxed font-light">
                            <BulletListText bulletColor="cyan">{item.physical_meaning}</BulletListText>
                        </div>
                    </div>
                )}

                {/* ── Conditions for Validity ── */}
                {item.conditions && item.conditions.length > 0 && (
                    <div className="p-3.5 bg-white/[0.02] border border-white/5 rounded-xl space-y-2">
                        <span className="text-[10px] uppercase font-bold text-teal-400 tracking-wider flex items-center gap-1.5">
                            <Info className="w-3 h-3 text-teal-400" />
                            Conditions & Constraints
                        </span>
                        <ul className="space-y-1.5 text-xs text-stone-300">
                            {item.conditions.map((cond, i) => (
                                <li key={i} className="flex items-start gap-2">
                                    <span className="w-1.5 h-1.5 rounded-full bg-teal-400 mt-1.5 shrink-0" />
                                    <span>{renderTextWithLatex(cond)}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                )}

                {/* ── Variables & Units Registry ── */}
                {item.variables && item.variables.length > 0 && (
                    <div className="space-y-2.5 pt-1">
                        <div className="flex items-center justify-between">
                            <span className="text-[10px] uppercase font-bold text-stone-400 tracking-wider flex items-center gap-1.5">
                                <Layers className="w-3 h-3 text-stone-400" />
                                Variable Registry
                            </span>
                            <span className="text-[10px] text-stone-500 font-mono">
                                {item.variables.length} parameters
                            </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                            {item.variables.map((v, i) => (
                                <div
                                    key={i}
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

                {/* ── Examiner Mistake / Common Error Radar ── */}
                {item.common_error && (
                    <div className="p-4 bg-amber-500/[0.03] border border-amber-500/20 rounded-2xl flex items-start gap-3 shadow-inner">
                        <div className="p-2 rounded-xl bg-amber-500/10 text-amber-400 shrink-0 mt-0.5">
                            <AlertTriangle className="w-4 h-4" />
                        </div>
                        <div className="space-y-1 flex-1">
                            <span className="block text-[10px] font-bold text-amber-400 uppercase tracking-wider">
                                Common Exam Mistake
                            </span>
                            <div className="text-xs text-amber-200/90 leading-relaxed font-medium">
                                <BulletListText bulletColor="amber">{item.common_error}</BulletListText>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}

export default FormulaCard;
