import React from 'react';
import { Sparkles, Target, Settings2, Info } from 'lucide-react';
import { BlockMath, InlineMath } from 'react-katex';
import StepByStepSolution from './StepByStepSolution';
import MathGraphMaker from './MathGraphMaker';

const processLatex = (str) => {
    if (!str) return '';
    return str
        .replace(/^\\\[([\s\S]*?)\\\]$/, '$1')
        .replace(/^\\\(([\s\S]*?)\\\)$/, '$1')
        .replace(/^\$\$([\s\S]*?)\$\$$/, '$1')
        .replace(/^\$([\s\S]*?)\$$/, '$1')
        .trim();
};

const VariantCard = ({ topic, variant }) => {
    if (!variant) return null;

    const { label, latex, appliesWhen, sourceBasis, diagramSpec, workedExample } = variant;

    return (
        <div className="w-full max-w-4xl mx-auto pb-24">
            {/* Header */}
            <div className="mb-10 text-center">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 mb-4">
                    <Sparkles className="w-4 h-4 text-violet-400" />
                    <span className="text-violet-300 text-xs font-semibold tracking-widest uppercase">{topic}</span>
                </div>
                <h2 className="text-3xl md:text-4xl font-bold text-white tracking-tight">{label}</h2>
                {sourceBasis && (
                    <p className="text-white/40 text-sm mt-3 font-medium">Source: {sourceBasis}</p>
                )}
            </div>

            {/* Hero Formula */}
            <div className="relative group mb-12">
                <div className="absolute -inset-[1px] rounded-[2rem] bg-gradient-to-br from-violet-500/30 via-transparent to-fuchsia-500/30 opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
                <div className="relative bg-gradient-to-br from-[#110a24] to-[#0a0818] border border-violet-500/[0.08] rounded-[2rem] p-10 sm:p-14 overflow-hidden shadow-2xl">
                    <div className="absolute inset-0 pointer-events-none">
                        <div className="absolute top-1/2 left-1/4 -translate-y-1/2 w-[350px] h-[200px] bg-violet-600/[0.08] rounded-full blur-[120px] group-hover:bg-violet-500/[0.15] transition-all duration-1000"></div>
                        <div className="absolute top-1/2 right-1/4 -translate-y-1/2 w-[350px] h-[200px] bg-fuchsia-600/[0.06] rounded-full blur-[120px] group-hover:bg-fuchsia-500/[0.12] transition-all duration-1000"></div>
                    </div>
                    <div className="absolute inset-0 opacity-[0.015]" style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.8) 1px, transparent 1px)', backgroundSize: '40px 40px' }}></div>
                    <div className="relative z-10 flex justify-center">
                        <div className="text-2xl sm:text-3xl lg:text-4xl text-white [&_.katex]:!text-[1.2em] [&_.katex-display]:!my-2">
                            <BlockMath math={processLatex(latex)} />
                        </div>
                    </div>
                </div>
            </div>

            {/* Applies When Context */}
            {appliesWhen && (
                <div className="mb-12 bg-gradient-to-br from-sky-950/30 to-sky-950/10 border border-sky-500/[0.08] rounded-2xl p-6 sm:p-8">
                    <div className="flex items-center gap-3 mb-4">
                        <div className="w-8 h-8 rounded-lg bg-sky-500/10 flex items-center justify-center">
                            <Target className="w-4 h-4 text-sky-400" />
                        </div>
                        <h3 className="text-white font-semibold">Applies When</h3>
                    </div>
                    <p className="text-white/80 leading-relaxed text-[15px] sm:text-base">
                        {appliesWhen}
                    </p>
                </div>
            )}

            {/* Diagram Spec (If any) */}
            {diagramSpec && diagramSpec.type && (
                <div className="mb-12 bg-gradient-to-br from-amber-950/30 to-amber-950/10 border border-amber-500/[0.08] rounded-2xl p-6 sm:p-8">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center">
                            <Settings2 className="w-4 h-4 text-amber-400" />
                        </div>
                        <h3 className="text-white font-semibold">Diagram Mental Model: {diagramSpec.type}</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {diagramSpec.elements?.length > 0 && diagramSpec.type !== 'Cartesian Graph' && (
                            <div>
                                <h4 className="text-amber-400/60 text-xs uppercase tracking-widest font-semibold mb-3">Elements</h4>
                                <ul className="space-y-2">
                                    {diagramSpec.elements.map((el, i) => (
                                        <li key={i} className="flex gap-2 text-white/70 text-sm">
                                            <span className="text-amber-500/50 mt-1">•</span>
                                            <span>{el}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {(diagramSpec.keyRelationships?.length > 0 || diagramSpec.annotations?.length > 0) && (
                            <div className="space-y-6">
                                {diagramSpec.keyRelationships?.length > 0 && (
                                    <div>
                                        <h4 className="text-amber-400/60 text-xs uppercase tracking-widest font-semibold mb-3">Key Relationships</h4>
                                        <div className="flex flex-wrap gap-2">
                                            {diagramSpec.keyRelationships.map((rel, i) => (
                                                <div key={i} className="px-3 py-1.5 bg-amber-500/10 border border-amber-500/20 rounded-lg text-amber-200/90 text-sm [&_.katex]:!text-[1em]">
                                                    <InlineMath math={processLatex(rel)} />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                                {diagramSpec.annotations?.length > 0 && (
                                    <div>
                                        <h4 className="text-amber-400/60 text-xs uppercase tracking-widest font-semibold mb-3">Annotations</h4>
                                        <ul className="space-y-2">
                                            {diagramSpec.annotations.map((ann, i) => (
                                                <li key={i} className="flex gap-2 text-white/70 text-sm">
                                                    <span className="text-amber-500/50 mt-1">•</span>
                                                    <span>{ann}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                )}
                            </div>
                        )}
                        
                    </div>
                    {/* Render the actual visual SVG graph if applicable */}
                    <MathGraphMaker diagramSpec={diagramSpec} />
                </div>
            )}

            {/* Worked Example */}
            {workedExample && (
                <StepByStepSolution workedExample={workedExample} />
            )}
        </div>
    );
};

export default VariantCard;
