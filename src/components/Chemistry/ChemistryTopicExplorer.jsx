import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BlockMath, InlineMath } from 'react-katex';
import 'katex/dist/katex.min.css';
import { FormatText, BulletListText } from './FormatText';
import ChemistryBadge from './ChemistryBadge';
import ChemistryCard from './ChemistryCard';
import { BookOpen, Key, Calculator, FileText, ArrowRight, ArrowLeft, Search, AlertTriangle, ShieldAlert, CheckCircle2, ChevronLeft, ChevronRight, ChevronDown, X } from 'lucide-react';

const ChemistryTopicExplorer = ({ content }) => {
    const topics = Array.isArray(content) ? content : [];
    
    const [activeTopicIndex, setActiveTopicIndex] = useState(0);
    const [activeStepIndex, setActiveStepIndex] = useState(0);
    const [keywordSearch, setKeywordSearch] = useState('');
    const [expandedBlueprint, setExpandedBlueprint] = useState(0);
    const [isIndexOpen, setIsIndexOpen] = useState(false);

    // Reset step when topic changes
    useEffect(() => {
        setActiveStepIndex(0);
        setKeywordSearch('');
        setExpandedBlueprint(0);
    }, [activeTopicIndex]);

    if (topics.length === 0) {
        return <div className="text-center py-20 text-stone-500">No topic data found.</div>;
    }

    const currentTopic = topics[activeTopicIndex];

    const getPriorityBadgeVariant = (tier) => {
        if (!tier) return 'default';
        const t = tier.toUpperCase();
        if (t.includes('HIGH')) return 'danger';
        if (t.includes('MEDIUM') || t.includes('MODERATE')) return 'warning';
        return 'primary';
    };

    const parsedKeywords = (currentTopic.examiner_keywords || []).map((keywordStr) => {
        const firstColon = keywordStr.indexOf(':');
        if (firstColon === -1) return { word: keywordStr, definition: '' };
        return {
            word: keywordStr.substring(0, firstColon).trim(),
            definition: keywordStr.substring(firstColon + 1).trim()
        };
    });

    const filteredKeywords = parsedKeywords.filter(k => 
        k.word.toLowerCase().includes(keywordSearch.toLowerCase()) || 
        k.definition.toLowerCase().includes(keywordSearch.toLowerCase())
    );

    const tacticalPack = currentTopic.numerical_tactical_pack || {};
    const stepMarkingLayout = tacticalPack.step_marking_layout || {};
    const sortedSteps = Object.entries(stepMarkingLayout)
        .sort(([keyA], [keyB]) => parseInt(keyA.replace('step_', ''), 10) - parseInt(keyB.replace('step_', ''), 10));

    // Dynamic steps for current topic
    const availableSteps = [
        { id: 'theory', label: 'Core Theory', icon: BookOpen }
    ];
    if (parsedKeywords.length > 0) availableSteps.push({ id: 'glossary', label: 'Glossary & Keywords', icon: Key });
    if (tacticalPack.main_formula || sortedSteps.length > 0) availableSteps.push({ id: 'math', label: 'Application & Math', icon: Calculator });
    if (currentTopic.question_blueprints && currentTopic.question_blueprints.length > 0) availableSteps.push({ id: 'blueprints', label: 'Exam Blueprints', icon: FileText });

    // Boundary check for steps
    const currentStepIndex = Math.min(activeStepIndex, availableSteps.length - 1);
    const activeStep = availableSteps[currentStepIndex];

    // Navigate steps
    const handleNextStep = () => {
        if (currentStepIndex < availableSteps.length - 1) setActiveStepIndex(currentStepIndex + 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    const handlePrevStep = () => {
        if (currentStepIndex > 0) setActiveStepIndex(currentStepIndex - 1);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className="w-full select-none flex flex-col items-center">
            
            {/* Top Navigation Island */}
            <div className="sticky top-20 z-40 w-full flex justify-center mb-6 md:mb-10 pointer-events-none px-2">
                <div className="pointer-events-auto flex items-center gap-1 p-1 md:p-1.5 bg-[#09090b]/90 backdrop-blur-2xl border border-white/10 rounded-full shadow-[0_10px_40px_rgba(0,0,0,0.5)] max-w-full">
                    <button 
                        onClick={() => setActiveTopicIndex(Math.max(0, activeTopicIndex - 1))}
                        disabled={activeTopicIndex === 0}
                        className="w-8 h-8 md:w-10 md:h-10 shrink-0 flex items-center justify-center rounded-full text-stone-400 hover:text-white hover:bg-white/10 transition-all disabled:opacity-30 disabled:hover:bg-transparent"
                    >
                        <ChevronLeft size={20} className="w-4 h-4 md:w-5 md:h-5" />
                    </button>
                    
                    <button 
                        onClick={() => setIsIndexOpen(true)}
                        className="flex items-center justify-center gap-2 sm:gap-4 px-3 sm:px-6 py-2 rounded-full hover:bg-white/5 transition-all group min-w-0"
                    >
                        <span className="hidden sm:inline text-[10px] font-mono text-teal-500 font-bold tracking-widest uppercase shrink-0">
                            {String(activeTopicIndex + 1).padStart(2, '0')} / {String(topics.length).padStart(2, '0')}
                        </span>
                        <span className="text-xs md:text-sm font-bold text-white group-hover:text-teal-300 transition-colors truncate max-w-[160px] sm:max-w-xs md:max-w-md text-center">
                            {currentTopic.topic_name}
                        </span>
                        <ChevronDown size={14} className="text-stone-500 group-hover:text-teal-400 transition-colors shrink-0" />
                    </button>
                    
                    <button 
                        onClick={() => setActiveTopicIndex(Math.min(topics.length - 1, activeTopicIndex + 1))}
                        disabled={activeTopicIndex === topics.length - 1}
                        className="w-8 h-8 md:w-10 md:h-10 shrink-0 flex items-center justify-center rounded-full text-stone-400 hover:text-white hover:bg-white/10 transition-all disabled:opacity-30 disabled:hover:bg-transparent"
                    >
                        <ChevronRight size={20} className="w-4 h-4 md:w-5 md:h-5" />
                    </button>
                </div>
            </div>

            {/* Master Index Overlay */}
            <AnimatePresence>
                {isIndexOpen && (
                    <motion.div 
                        initial={{ opacity: 0, backdropFilter: 'blur(0px)' }}
                        animate={{ opacity: 1, backdropFilter: 'blur(12px)' }}
                        exit={{ opacity: 0, backdropFilter: 'blur(0px)' }}
                        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60"
                        onClick={() => setIsIndexOpen(false)}
                    >
                        <motion.div 
                            initial={{ scale: 0.95, y: 20, opacity: 0 }}
                            animate={{ scale: 1, y: 0, opacity: 1 }}
                            exit={{ scale: 0.95, y: 20, opacity: 0 }}
                            transition={{ type: "spring", damping: 30, stiffness: 400 }}
                            className="w-full max-w-2xl max-h-[85vh] bg-[#09090b] border border-white/10 rounded-[2rem] shadow-2xl flex flex-col overflow-hidden"
                            onClick={e => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between p-6 sm:p-8 border-b border-white/5 bg-white/[0.02]">
                                <div>
                                    <h3 className="text-xl font-black text-white">Topic Master Index</h3>
                                    <p className="text-sm text-stone-400 mt-1">Jump to any concept instantly.</p>
                                </div>
                                <button onClick={() => setIsIndexOpen(false)} className="w-10 h-10 flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 text-stone-400 hover:text-white transition-all">
                                    <X size={20} />
                                </button>
                            </div>
                            
                            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-2 custom-scrollbar">
                                {topics.map((topic, idx) => {
                                    const tier = topic.metadata?.priority_tier || 'LOW';
                                    const isActive = idx === activeTopicIndex;
                                    return (
                                        <button
                                            key={idx}
                                            onClick={() => {
                                                setActiveTopicIndex(idx);
                                                setIsIndexOpen(false);
                                            }}
                                            className={`w-full flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 p-4 rounded-2xl border transition-all duration-300 text-left ${isActive ? 'bg-teal-500/10 border-teal-500/30' : 'bg-[#121214] border-white/5 hover:border-white/10 hover:bg-white/[0.04]'}`}
                                        >
                                            <div className="flex items-center gap-4">
                                                <span className={`text-xs font-mono font-bold ${isActive ? 'text-teal-400' : 'text-stone-600'}`}>
                                                    {String(idx + 1).padStart(2, '0')}
                                                </span>
                                                <span className={`text-sm sm:text-base font-medium ${isActive ? 'text-white' : 'text-stone-300'}`}>
                                                    {topic.topic_name}
                                                </span>
                                            </div>
                                            <ChemistryBadge variant={getPriorityBadgeVariant(tier)}>{tier}</ChemistryBadge>
                                        </button>
                                    );
                                })}
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Main Content Area */}
            <main className="w-full max-w-[1200px] flex flex-col bg-[#09090b] border border-white/5 rounded-[1.5rem] md:rounded-[2.5rem] p-4 sm:p-6 md:p-10 shadow-2xl relative">
                
                {/* Topic Header */}
                <div className="relative p-5 sm:p-8 bg-gradient-to-br from-[#121214] to-[#0a0a0c] border border-white/5 rounded-2xl md:rounded-[2rem] mb-6 overflow-hidden shadow-2xl">
                    <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${
                        currentTopic.metadata?.priority_tier?.toUpperCase() === 'HIGH' ? 'from-rose-500 to-red-500' : 
                        currentTopic.metadata?.priority_tier?.toUpperCase() === 'MEDIUM' ? 'from-amber-400 to-orange-500' : 'from-teal-400 to-cyan-500'
                    }`} />
                    
                    <div className="flex flex-col gap-4 relative z-10">
                        <div className="flex items-center gap-3">
                            <span className="text-[10px] font-black tracking-[0.2em] text-teal-400 uppercase bg-teal-500/10 px-3 py-1 rounded-full border border-teal-500/20">
                                Concept {activeTopicIndex + 1} of {topics.length}
                            </span>
                        </div>
                        <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight leading-tight">
                            {currentTopic.topic_name}
                        </h2>
                        
                        <div className="flex flex-wrap gap-2 mt-2">
                            <div className="px-4 py-2 rounded-xl bg-white/[0.03] border border-white/5 text-xs text-stone-300 flex items-center gap-2">
                                <span className="text-stone-500">PYQs:</span>
                                <span className="text-teal-400 font-bold">{currentTopic.metadata?.pyq_frequency}</span>
                            </div>
                            <div className="px-4 py-2 rounded-xl bg-white/[0.03] border border-white/5 text-xs text-stone-300 flex items-center gap-2">
                                <span className="text-stone-500">Weightage:</span>
                                <span className="text-teal-400 font-bold">{currentTopic.metadata?.weightage_pattern}</span>
                            </div>
                        </div>
                    </div>
                    {/* Background glow */}
                    <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-teal-500/10 rounded-full blur-[80px] pointer-events-none" />
                </div>

                {/* Step Navigation Pills */}
                <div className="mb-6 overflow-x-auto custom-scrollbar pb-2">
                    <div className="flex items-center gap-2 min-w-max p-1.5 bg-[#121214] border border-white/5 rounded-2xl">
                        {availableSteps.map((step, idx) => {
                            const isActive = idx === currentStepIndex;
                            const Icon = step.icon;
                            return (
                                <button
                                    key={step.id}
                                    onClick={() => setActiveStepIndex(idx)}
                                    className={`
                                        flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300
                                        ${isActive ? 'bg-teal-500/15 text-teal-300 border border-teal-500/30 shadow-sm' : 'text-stone-500 hover:text-stone-300 hover:bg-white/[0.03] border border-transparent'}
                                    `}
                                >
                                    <Icon size={16} className={isActive ? 'text-teal-400' : 'text-stone-500'} />
                                    {step.label}
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* Step Content Area */}
                <div className="relative min-h-[400px]">
                    <AnimatePresence mode="wait">
                        <motion.div
                            key={activeStep.id}
                            initial={{ opacity: 0, y: 15 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -15 }}
                            transition={{ duration: 0.3, ease: 'easeOut' }}
                            className="w-full"
                        >
                            {/* THEORY STEP */}
                            {activeStep.id === 'theory' && (
                                <div className="space-y-6">
                                    <div className="p-8 sm:p-10 bg-gradient-to-br from-[#121214] to-black border border-white/5 rounded-[2rem] shadow-2xl relative overflow-hidden group">
                                        <div className="absolute top-0 right-0 w-64 h-64 bg-teal-500/5 rounded-full blur-3xl group-hover:bg-teal-500/10 transition-colors duration-500" />
                                        <span className="inline-flex mb-6 bg-teal-500/10 text-teal-300 text-[10px] font-black tracking-[0.15em] uppercase px-3 py-1 rounded-md border border-teal-500/20">
                                            NCERT Verbatim Definition
                                        </span>
                                        <div className="text-lg sm:text-xl text-stone-200 leading-relaxed font-serif relative z-10 font-medium">
                                            <BulletListText text={currentTopic.core_concept?.ncert_definition} bulletColor="emerald" />
                                        </div>
                                    </div>
                                    <div className="p-8 sm:p-10 bg-[#121214] border border-white/5 rounded-[2rem] shadow-xl relative">
                                        <h4 className="text-sm font-bold uppercase tracking-widest text-teal-400 mb-6 flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center">
                                                <BookOpen size={16} className="text-teal-400" />
                                            </div>
                                            Core Mechanism & Principle
                                        </h4>
                                        <div className="text-[15px] sm:text-base text-stone-300">
                                            <BulletListText text={currentTopic.core_concept?.key_mechanism_or_principle} bulletColor="teal" />
                                        </div>
                                    </div>
                                </div>
                            )}

                            {/* GLOSSARY STEP */}
                            {activeStep.id === 'glossary' && (
                                <div className="p-6 sm:p-8 bg-[#121214] border border-white/5 rounded-[2rem] shadow-xl min-h-[500px]">
                                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6 mb-8">
                                        <div>
                                            <h4 className="text-sm font-bold uppercase tracking-widest text-teal-400 flex items-center gap-3">
                                                <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center">
                                                    <Key size={16} className="text-teal-400" />
                                                </div>
                                                Glossary & Examiner Keywords
                                            </h4>
                                            <p className="text-xs text-stone-500 mt-2">Standard criteria terms examiners specifically look for in your answers.</p>
                                        </div>
                                        <div className="relative w-full sm:w-64">
                                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" size={16} />
                                            <input
                                                type="text"
                                                placeholder="Search keywords..."
                                                value={keywordSearch}
                                                onChange={(e) => setKeywordSearch(e.target.value)}
                                                className="w-full bg-black/40 border border-white/10 hover:border-white/20 focus:border-teal-500/50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-stone-600 focus:outline-none transition-all duration-300"
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {filteredKeywords.length > 0 ? (
                                            filteredKeywords.map((k, idx) => (
                                                <div key={idx} className="p-5 bg-black/20 border border-white/5 rounded-2xl hover:border-teal-500/30 hover:bg-white/[0.02] transition-all duration-300 group">
                                                    <span className="font-bold text-base text-white/95 group-hover:text-teal-300 transition-colors block mb-2">{k.word}</span>
                                                    <div className="text-sm text-stone-400">
                                                        <BulletListText text={k.definition} bulletColor="teal" className="space-y-1.5" />
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="col-span-full text-center py-16 text-sm text-stone-500 italic bg-black/20 rounded-2xl border border-dashed border-white/5">
                                                No keywords match your search.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* MATH STEP */}
                            {activeStep.id === 'math' && (
                                <div className="space-y-6">
                                    {tacticalPack.main_formula && (
                                        <div className="relative overflow-hidden bg-gradient-to-br from-[#121216] to-black border border-teal-500/20 rounded-2xl md:rounded-[2rem] p-5 sm:p-8 md:p-12 text-center shadow-2xl">
                                            <span className="inline-block text-[10px] uppercase font-bold tracking-[0.2em] text-teal-400 mb-4 md:mb-6 bg-teal-500/10 px-4 py-1.5 rounded-full border border-teal-500/20">
                                                Governing Formula
                                            </span>
                                            <div className="text-2xl sm:text-4xl py-8 text-white overflow-x-auto custom-scrollbar max-w-full flex justify-center items-center font-mono bg-[#0a0a0c] rounded-2xl border border-white/5 shadow-inner px-4">
                                                <BlockMath math={tacticalPack.main_formula} />
                                            </div>
                                            {tacticalPack.variables_si_units && tacticalPack.variables_si_units.length > 0 && (
                                                <div className="mt-6 md:mt-8 pt-6 border-t border-white/5 text-left max-w-2xl mx-auto">
                                                    <span className="text-[10px] uppercase font-bold tracking-widest text-stone-500 block mb-4">Unit Traps & Variables</span>
                                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-4 text-sm">
                                                        {tacticalPack.variables_si_units.map((val, idx) => {
                                                            const parts = val.split(':');
                                                            const symbol = parts[0]?.trim();
                                                            const desc = parts.slice(1).join(':')?.trim();
                                                            return (
                                                                <div key={idx} className="flex items-center gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/[0.03]">
                                                                    <span className="font-mono text-teal-300 font-bold bg-teal-500/10 w-10 h-10 rounded-lg flex justify-center items-center shrink-0">
                                                                        <InlineMath math={symbol} />
                                                                    </span>
                                                                    <span className="text-stone-300 leading-snug text-xs"><FormatText>{desc}</FormatText></span>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                    
                                    {(tacticalPack.unit_traps || tacticalPack.red_flags) && (
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                            {tacticalPack.unit_traps && (
                                                <div className="p-6 sm:p-8 bg-amber-500/[0.03] border border-amber-500/20 rounded-[2rem] flex flex-col gap-4 relative overflow-hidden group">
                                                    <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                                                    <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center border border-amber-500/20">
                                                        <AlertTriangle className="text-amber-500" size={18} />
                                                    </div>
                                                    <div>
                                                        <span className="block text-xs uppercase font-bold tracking-widest text-amber-500 mb-2">Unit Traps</span>
                                                        <div className="text-sm text-amber-100/80">
                                                            <BulletListText text={tacticalPack.unit_traps} bulletColor="amber" />
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                            {tacticalPack.red_flags && (
                                                <div className="p-6 sm:p-8 bg-rose-500/[0.03] border border-rose-500/20 rounded-[2rem] flex flex-col gap-4 relative overflow-hidden">
                                                    <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
                                                    <div className="w-10 h-10 rounded-full bg-rose-500/10 flex items-center justify-center border border-rose-500/20">
                                                        <ShieldAlert className="text-rose-400" size={18} />
                                                    </div>
                                                    <div>
                                                        <span className="block text-xs uppercase font-bold tracking-widest text-rose-400 mb-2">Red Flags</span>
                                                        <div className="text-sm text-rose-100/80">
                                                            <BulletListText text={tacticalPack.red_flags} bulletColor="rose" />
                                                        </div>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}

                                    {sortedSteps.length > 0 && (
                                        <div className="bg-[#121214] border border-white/5 rounded-[2rem] overflow-hidden shadow-xl">
                                            <div className="bg-black/40 px-6 sm:px-8 py-5 border-b border-white/5">
                                                <h5 className="text-xs font-bold text-white/50 uppercase tracking-[0.15em] flex items-center gap-2">
                                                    <Calculator size={14} className="text-teal-500/50" /> Step-by-Step Scoring Guide
                                                </h5>
                                            </div>
                                            <div className="p-4 sm:p-6 md:p-8 space-y-4">
                                                {sortedSteps.map(([key, text], idx) => {
                                                    const stepNum = parseInt(key.replace('step_', ''), 10);
                                                    return (
                                                        <div key={idx} className="flex gap-4 items-start bg-white/[0.02] hover:bg-white/[0.04] transition-colors p-4 md:p-5 rounded-2xl border border-white/[0.03] group">
                                                            <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400 font-mono text-sm font-bold shrink-0 shadow-inner">
                                                                {stepNum}
                                                            </span>
                                                            <div className="text-[14px] sm:text-[15px] text-stone-300 flex-1 pt-0.5">
                                                                <BulletListText text={text} bulletColor="teal" className="space-y-1.5" />
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* BLUEPRINTS STEP */}
                            {activeStep.id === 'blueprints' && (
                                <div className="space-y-6">
                                    <div className="mb-4">
                                        <h4 className="text-sm font-bold uppercase tracking-widest text-teal-400 flex items-center gap-3">
                                            <div className="w-8 h-8 rounded-full bg-teal-500/10 flex items-center justify-center">
                                                <FileText size={16} className="text-teal-400" />
                                            </div>
                                            Question Blueprints & Perfect Responses
                                        </h4>
                                        <p className="text-xs text-stone-500 mt-2">Study these exact patterns and model answers to maximize your score.</p>
                                    </div>
                                    <div className="space-y-4">
                                        {(currentTopic.question_blueprints || []).map((qp, idx) => {
                                            const isExpanded = expandedBlueprint === idx;
                                            return (
                                                <div key={idx} className={`bg-[#121214] border ${isExpanded ? 'border-teal-500/30 shadow-[0_0_30px_rgba(20,184,166,0.1)]' : 'border-white/5'} rounded-2xl md:rounded-[2rem] overflow-hidden transition-all duration-300`}>
                                                    <div 
                                                        onClick={() => setExpandedBlueprint(isExpanded ? null : idx)}
                                                        className="p-5 sm:p-6 md:p-8 flex justify-between items-center gap-4 sm:gap-6 cursor-pointer hover:bg-white/[0.02] transition-colors"
                                                    >
                                                        <div className="space-y-3 flex-1 min-w-0">
                                                            <ChemistryBadge variant="primary">{qp.type}</ChemistryBadge>
                                                            <h5 className="text-[15px] sm:text-base md:text-lg font-bold text-white leading-snug">{qp.pattern}</h5>
                                                        </div>
                                                        <button className={`w-10 h-10 shrink-0 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-stone-400 transition-transform duration-500 ${isExpanded ? '-rotate-180 text-teal-400 bg-teal-500/10 border-teal-500/20' : ''}`}>
                                                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                                                        </button>
                                                    </div>
                                                    <AnimatePresence initial={false}>
                                                        {isExpanded && (
                                                            <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.3, ease: 'easeOut' }} className="overflow-hidden bg-black/20 border-t border-white/5">
                                                                <div className="p-5 sm:p-6 md:p-8 space-y-4">
                                                                    <span className="text-[10px] font-black uppercase tracking-[0.2em] text-teal-400 flex items-center gap-2">
                                                                        <CheckCircle2 size={14} /> Perfect Model Response (Full Credit)
                                                                    </span>
                                                                    <div className="text-[15px] text-stone-200 border-l-2 border-teal-500/50 pl-5 py-3 bg-teal-500/5 rounded-r-2xl">
                                                                        <BulletListText text={qp.perfect_response} bulletColor="teal" />
                                                                    </div>
                                                                </div>
                                                            </motion.div>
                                                        )}
                                                    </AnimatePresence>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            )}
                        </motion.div>
                    </AnimatePresence>
                </div>

                {/* Next/Prev Navigation */}
                <div className="mt-8 flex items-center justify-between border-t border-white/5 pt-6 pb-2">
                    <button
                        onClick={handlePrevStep}
                        disabled={currentStepIndex === 0}
                        className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold transition-all duration-300 ${currentStepIndex === 0 ? 'opacity-0 pointer-events-none' : 'bg-white/5 text-stone-300 hover:bg-white/10 hover:text-white'}`}
                    >
                        <ArrowLeft size={16} /> Previous Step
                    </button>
                    
                    <button
                        onClick={handleNextStep}
                        disabled={currentStepIndex === availableSteps.length - 1}
                        className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${currentStepIndex === availableSteps.length - 1 ? 'opacity-0 pointer-events-none' : 'bg-teal-500 text-teal-950 hover:bg-teal-400 shadow-[0_0_20px_rgba(20,184,166,0.3)] hover:shadow-[0_0_30px_rgba(20,184,166,0.5)] hover:-translate-y-0.5'}`}
                    >
                        Continue <ArrowRight size={16} />
                    </button>
                </div>

            </main>
        </div>
    );
};

export default ChemistryTopicExplorer;
