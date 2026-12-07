import React, { useState, useMemo } from 'react';
import { ArrowLeft, BookOpenCheck, Layers, Award } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import MathImmersiveViewer from './MathImmersiveViewer';
import ArchetypeViewer from './ArchetypeViewer';
import MathQuestionBank from './MathQuestionBank';

const MathChapterShell = ({ content }) => {
    const navigate = useNavigate();
    const { subjectId } = useParams();

    // Parse content structure: can be flat batches, 2-part array, or card batches
    const { formulaData, questionCards, archetypeData, chapterName, unitName } = useMemo(() => {
        if (!content) return { formulaData: [], questionCards: [], archetypeData: [], chapterName: 'Mathematics', unitName: '' };

        let formulas = [];
        let cards = [];
        let archetypes = [];
        let name = 'Mathematics';
        let unit = '';

        // Check if 2-part structure: [ [formulaBatches], [secondPart] ]
        if (Array.isArray(content) && content.length === 2 && Array.isArray(content[0]) && Array.isArray(content[1])) {
            formulas = content[0];
            const secondPart = content[1];
            if (secondPart[0]?.archetypeId) {
                archetypes = secondPart;
            } else if (secondPart[0]?.card_id) {
                cards = secondPart;
            } else if (secondPart[0]?.cards) {
                cards = secondPart.flatMap(b => b.cards || []);
            }
            name = formulas[0]?.chapter || 'Mathematics';
            unit = formulas[0]?.unit || '';
        } else if (Array.isArray(content)) {
            // Flat array: elements may have formulas, cards, or archetypes
            content.forEach(item => {
                if (item?.formulas) formulas.push(item);
                if (item?.cards) cards.push(...item.cards);
                if (item?.archetypeId) archetypes.push(item);
                if (Array.isArray(item)) {
                    item.forEach(sub => {
                        if (sub?.formulas) formulas.push(sub);
                        if (sub?.cards) cards.push(...sub.cards);
                        if (sub?.archetypeId) archetypes.push(sub);
                    });
                }
            });
            name = formulas[0]?.chapter || cards[0]?.chapter_meta?.chapter_name || 'Mathematics';
            unit = formulas[0]?.unit || '';
        } else if (typeof content === 'object') {
            if (content.formulas) formulas = [content];
            if (content.cards) cards = content.cards;
            name = content.chapter || 'Mathematics';
            unit = content.unit || '';
        }

        return { formulaData: formulas, questionCards: cards, archetypeData: archetypes, chapterName: name, unitName: unit };
    }, [content]);

    const hasCards = questionCards.length > 0;
    const hasArchetypes = archetypeData.length > 0;

    // Default to 'questions' if cards exist and formulas are empty, or 'formulas'
    const [activeTab, setActiveTab] = useState(hasCards && formulaData.length === 0 ? 'questions' : 'formulas');

    const tabs = [
        ...(formulaData.length > 0 ? [{ id: 'formulas', label: 'Formulas & Concepts', icon: Layers }] : []),
        ...(hasCards ? [{
            id: 'questions',
            label: 'Important Questions',
            icon: Award,
            badge: `${questionCards.length} Cards`
        }] : []),
        ...(hasArchetypes ? [{ id: 'archetypes', label: 'Question Types', icon: BookOpenCheck }] : [])
    ];

    return (
        <div className="w-full relative min-h-screen flex flex-col bg-[#050510] overflow-x-hidden dark-katex">
            {/* ── ANIMATED BACKGROUND ── */}
            <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
                <style>{`
                    @keyframes meshBgShift {
                        0%, 100% { background-position: 0% 0%; }
                        25% { background-position: 100% 0%; }
                        50% { background-position: 100% 100%; }
                        75% { background-position: 0% 100%; }
                    }
                    @keyframes orbFloat1 {
                        0%, 100% { transform: translate(0, 0) scale(1); }
                        33% { transform: translate(100px, -80px) scale(1.1); }
                        66% { transform: translate(-50px, 60px) scale(0.95); }
                    }
                    @keyframes orbFloat2 {
                        0%, 100% { transform: translate(0, 0) scale(1); }
                        50% { transform: translate(-80px, 100px) scale(1.15); }
                    }
                    @keyframes orbFloat3 {
                        0%, 100% { transform: translate(0, 0) scale(0.95); }
                        40% { transform: translate(120px, 40px) scale(1.1); }
                        80% { transform: translate(-40px, -60px) scale(1); }
                    }
                `}</style>
                <div className="absolute inset-0"
                    style={{
                        background: activeTab === 'formulas'
                            ? 'linear-gradient(135deg, #12062e 0%, #1a0a3e 20%, #0e0620 40%, #200e3d 60%, #150930 80%, #0e0620 100%)'
                            : activeTab === 'questions'
                            ? 'linear-gradient(135deg, #061426 0%, #091c33 20%, #050b17 40%, #141f38 60%, #081a2e 80%, #050b17 100%)'
                            : 'linear-gradient(135deg, #061e2e 0%, #0a2e3e 20%, #062020 40%, #0e2d3d 60%, #092e30 80%, #062020 100%)',
                        backgroundSize: '300% 300%',
                        animation: 'meshBgShift 20s ease-in-out infinite',
                        transition: 'background 1s ease-in-out'
                    }}></div>
                <div className="absolute top-[-15%] left-[-10%] w-[70vw] h-[70vw] max-w-[900px] max-h-[900px] rounded-full"
                    style={{
                        background: activeTab === 'formulas'
                            ? 'radial-gradient(circle at center, rgba(139,92,246,0.25) 0%, rgba(139,92,246,0) 65%)'
                            : activeTab === 'questions'
                            ? 'radial-gradient(circle at center, rgba(16,185,129,0.20) 0%, rgba(16,185,129,0) 65%)'
                            : 'radial-gradient(circle at center, rgba(6,182,212,0.20) 0%, rgba(6,182,212,0) 65%)',
                        animation: 'orbFloat1 22s ease-in-out infinite'
                    }}></div>
                <div className="absolute bottom-[-20%] right-[-15%] w-[65vw] h-[65vw] max-w-[850px] max-h-[850px] rounded-full"
                    style={{
                        background: activeTab === 'formulas'
                            ? 'radial-gradient(circle at center, rgba(217,70,239,0.20) 0%, rgba(217,70,239,0) 65%)'
                            : activeTab === 'questions'
                            ? 'radial-gradient(circle at center, rgba(245,158,11,0.20) 0%, rgba(245,158,11,0) 65%)'
                            : 'radial-gradient(circle at center, rgba(20,184,166,0.18) 0%, rgba(20,184,166,0) 65%)',
                        animation: 'orbFloat2 26s ease-in-out infinite'
                    }}></div>
                <div className="absolute top-[25%] left-[35%] w-[55vw] h-[55vw] max-w-[700px] max-h-[700px] rounded-full"
                    style={{
                        background: activeTab === 'formulas'
                            ? 'radial-gradient(circle at center, rgba(244,114,182,0.15) 0%, rgba(244,114,182,0) 65%)'
                            : activeTab === 'questions'
                            ? 'radial-gradient(circle at center, rgba(6,182,212,0.18) 0%, rgba(6,182,212,0) 65%)'
                            : 'radial-gradient(circle at center, rgba(56,189,248,0.12) 0%, rgba(56,189,248,0) 65%)',
                        animation: 'orbFloat3 18s ease-in-out infinite'
                    }}></div>
                <div className="absolute inset-0 opacity-[0.035]" style={{ backgroundImage: 'radial-gradient(circle, rgba(168,85,247,0.8) 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
            </div>

            {/* ── HEADER ── */}
            <div className="relative z-40 pt-12 sm:pt-16 pb-2 px-3 sm:px-8 lg:px-16">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 sm:gap-4 min-w-0">
                        <button
                            onClick={() => navigate(`/subjects/${subjectId}/chapters`)}
                            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center hover:bg-white/[0.08] transition-colors shrink-0"
                            title="Back to Chapters"
                        >
                            <ArrowLeft className="w-4 h-4 text-white/60" />
                        </button>
                        <div className="min-w-0">
                            <h1 className="text-white font-bold text-base sm:text-xl lg:text-2xl truncate tracking-tight">{chapterName}</h1>
                            <p className="text-white/30 text-[11px] sm:text-xs font-medium tracking-wide mt-0.5 uppercase">{unitName || 'Class 12 Mathematics'}</p>
                        </div>
                    </div>
                </div>

                {/* ── TAB BAR ── */}
                {tabs.length > 1 && (
                    <div className="mt-4 sm:mt-5 flex flex-wrap gap-1.5 sm:gap-2 bg-white/[0.03] backdrop-blur-sm p-1 sm:p-1.5 rounded-2xl border border-white/[0.06] max-w-xl">
                        {tabs.map(tab => {
                            const Icon = tab.icon;
                            const isActive = activeTab === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`flex-1 flex items-center justify-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 sm:py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-all duration-300 cursor-pointer ${isActive
                                        ? 'bg-white text-stone-900 shadow-lg font-bold'
                                        : 'text-white/50 hover:text-white hover:bg-white/[0.05]'
                                    }`}
                                >
                                    <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                                    <span>{tab.label}</span>
                                    {tab.badge && (
                                        <span className={`px-1.5 sm:px-2 py-0.5 rounded-full text-[10px] font-mono ${isActive ? 'bg-stone-900/15 text-stone-950 font-bold' : 'bg-white/10 text-white/60'}`}>
                                            {tab.badge}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* ── CONTENT ── */}
            <main className="flex-1 w-full relative z-10 px-3 sm:px-8 lg:px-16 pt-4 sm:pt-6 pb-28 md:pb-16">
                {activeTab === 'formulas' && formulaData.length > 0 && (
                    <MathImmersiveViewer content={formulaData} isEmbedded />
                )}
                {activeTab === 'questions' && hasCards && (
                    <MathQuestionBank cards={questionCards} />
                )}
                {activeTab === 'archetypes' && hasArchetypes && (
                    <ArchetypeViewer archetypes={archetypeData} />
                )}
            </main>
        </div>
    );
};

export default MathChapterShell;
