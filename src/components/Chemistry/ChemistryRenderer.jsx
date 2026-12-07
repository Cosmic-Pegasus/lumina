import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { BookOpen, Zap, Layers, BarChart, FlaskConical, Target, Brain, ArrowRight } from 'lucide-react';
import { chapters } from '../../data/mockData';
import ChemistryTabSystem from './ChemistryTabSystem';
import ChemistryBadge from './ChemistryBadge';
import LearnMode from './LearnMode';
import RapidMode from './RapidMode';
import VisualsMode from './VisualsMode';
import ActivateMode from './ActivateMode';
import ChemistryTopicExplorer from './ChemistryTopicExplorer';
import InorganicTopicExplorer from './InorganicTopicExplorer';
import PeriodicTableExplorer from './PeriodicTableExplorer';
import OrganicBridgeExplorer from './OrganicBridgeExplorer';
import OrganicChapterExplorer from './OrganicChapterExplorer';
import ChemistryFormulaDeck from './ChemistryFormulaDeck';
import ChemistryGraphDeck from './ChemistryGraphDeck';
import PYQQuizMode from './PYQQuizMode';
import { BulletListText } from './FormatText';

const ChemistryRenderer = ({ content, hasPyqs, pyqLoading, pyqContent }) => {
    const { chapterId } = useParams();
    const isNewStructure = Array.isArray(content);

    // Detect new organic blueprint schema (e.g. Aldehydes, Ketones, Carboxylic Acids)
    const isOrganicBlueprint = Boolean(
        content && typeof content === 'object' && !Array.isArray(content) &&
        (content.namedReactions || content.reagentMatrix || content.boardMechanisms || content.giveReasonBank || content.decoderRingClues || content.conversionCheatCodes)
    );

    // Detect modern organic card deck / block schema structure
    const isOrganicCardDeck = isOrganicBlueprint || (isNewStructure && (
        content.some(batch => batch && batch.cards && Array.isArray(batch.cards) && batch.cards.some(c => c.card_type && c.source_part)) ||
        content.some(batch => batch && batch.blocks && Array.isArray(batch.blocks)) ||
        content.some(item => item && (item.card_number || item.block_number) && item.source_part)
    ));

    // Detect inorganic chapter structure (topics with simplified_core, exceptions with exception_id, INORG_ graphs)
    const isInorganicStructure = isNewStructure && !isOrganicCardDeck && content.some(
        item => item.simplified_core || item.exception_id || (item.graph_id && item.graph_id.startsWith('INORG_'))
    );

    // Detect periodic table data (elements with atomic_number, symbol, period, group)
    const isPeriodicTable = isNewStructure && content.length > 50 && content.every(
        item => item.atomic_number && item.symbol && item.period && item.group
    );

    // Detect organic bridge chapter structure (prerequisites with prerequisite_name)
    const isOrganicBridge = isNewStructure && content.some(
        item => item.prerequisite_name && item.plain_terms_decode
    );

    // Filter mixed contents into distinct collections for new structures
    const topics = isNewStructure ? content.filter(item => item.topic_name) : content;
    const formulas = isNewStructure ? content.filter(item => item.formula_id) : [];
    const graphs = isNewStructure && !isInorganicStructure ? content.filter(item => item.graph_id) : [];
    const hasFormulas = formulas.length > 0;
    const hasGraphs = graphs.length > 0;

    // Get chapter meta info from mockData if new structure, or from content.meta if old structure
    let chapterName = 'Chapter';
    let chapterClass = '12';
    let weightage = '';
    let difficulty = '';
    let nature = 'Physical';
    let strategy = '';

    if (isNewStructure) {
        // Find matching chapter in mockData
        const chemistryChapters = chapters.chemistry || [];
        const found = chemistryChapters.find(c => c.id === chapterId);
        if (found) {
            chapterName = found.name;
            difficulty = found.difficulty;
            weightage = found.weightage;
        }
    } else if (content && content.meta) {
        const { meta } = content;
        chapterName = meta.chapter_name || content.chapter_name || 'Chapter';
        chapterClass = meta.class || '12';
        weightage = meta.chapter_weightage_estimate || '';
        difficulty = meta.difficulty_rating || '';
        nature = meta.nature_of_chapter || 'Physical';
        strategy = meta.scoring_potential_analysis || '';
    }

    const tabs = isInorganicStructure
        ? [
            { id: 'inorganic-explorer', label: 'Inorganic Explorer' }
          ]
        : isNewStructure 
        ? [
            { id: 'explorer', label: 'Topic Explorer' },
            ...(hasFormulas ? [{ id: 'formula-deck', label: 'Formula Dashboard' }] : []),
            ...(hasGraphs ? [{ id: 'graph-deck', label: 'Graph Lab' }] : [])
          ]
        : [
            { id: 'learn', label: 'Learn' },
            { id: 'activate', label: 'Activate' },
            { id: 'rapid', label: 'Rapid' }
          ];

    if (!isNewStructure && content?.visual_elements && content.visual_elements.length > 0) {
        tabs.push({ id: 'visuals', label: 'Visuals' });
    }

    if (hasPyqs) {
        tabs.push({ id: 'pyq-quiz', label: 'PYQ Quiz Challenge' });
    }

    const defaultTab = isInorganicStructure ? 'inorganic-explorer' : isNewStructure ? 'explorer' : tabs[0].id;
    const [activeMode, setActiveMode] = useState(defaultTab);

    // Sync active tab when content changes (e.g. user navigates between chapters)
    useEffect(() => {
        setActiveMode(isInorganicStructure ? 'inorganic-explorer' : isNewStructure ? 'explorer' : (tabs[0]?.id || 'learn'));
    }, [content, isNewStructure, isInorganicStructure]);

    if (!content) return null;

    // Periodic Table gets its own full-width renderer — skip the standard header/tabs
    if (isPeriodicTable) {
        return (
            <div className="w-full text-stone-200">
                <PeriodicTableExplorer content={content} />
            </div>
        );
    }

    // Organic Chemistry Prerequisite Bridge gets its own layout
    if (isOrganicBridge) {
        return (
            <div className="w-full text-stone-200 animate-fade-in">
                <OrganicBridgeExplorer content={content} />
            </div>
        );
    }

    // Modern Organic Card Deck (Aldehydes, Ketones, Carboxylic Acids) gets its own dedicated award-winning explorer
    if (isOrganicCardDeck) {
        return (
            <div className="w-full text-stone-200 animate-fade-in">
                <OrganicChapterExplorer content={content} />
            </div>
        );
    }

    const getDifficultyColor = (rating) => {
        if (!rating) return 'default';
        const r = rating.toLowerCase();
        if (r.includes('hard') || r.includes('high')) return 'danger';
        if (r.includes('moderate') || r.includes('medium')) return 'warning';
        return 'primary';
    };

    return (
        <div className="w-full text-stone-200">
            {/* Header Section */}
            <header className="mb-10 animate-fade-in relative z-10">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                    <div>
                        <div className="flex flex-wrap items-center gap-2 mb-3">
                            <ChemistryBadge variant="primary">Class {chapterClass}</ChemistryBadge>
                            {weightage && (
                                <ChemistryBadge variant="glow">{weightage}</ChemistryBadge>
                            )}
                            {difficulty && (
                                <ChemistryBadge variant={getDifficultyColor(difficulty)}>{difficulty}</ChemistryBadge>
                            )}
                            {nature && (
                                <ChemistryBadge variant="default">{nature} Chemistry</ChemistryBadge>
                            )}
                        </div>
                        <h1 className="text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-4">
                            {chapterName}
                        </h1>
                        {strategy && (
                            <div className="max-w-2xl text-stone-400 text-sm leading-relaxed mt-2">
                                <span className="text-teal-400 font-medium block mb-1">Strategy: </span>
                                <BulletListText bulletColor="teal">{strategy}</BulletListText>
                            </div>
                        )}
                    </div>

                    {!isNewStructure && (
                        <button
                            onClick={() => setActiveMode('rapid')}
                            className="group relative inline-flex items-center justify-center shrink-0 px-6 py-3 font-bold text-white bg-teal-500 rounded-full overflow-hidden shadow-[0_0_20px_rgba(20,184,166,0.3)] transition-all hover:scale-105 hover:shadow-[0_0_30px_rgba(20,184,166,0.5)] focus:outline-none"
                        >
                            <span className="absolute inset-0 w-full h-full -mt-1 rounded-lg opacity-30 bg-gradient-to-b from-transparent via-transparent to-black"></span>
                            <span className="relative flex items-center gap-2">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                </svg>
                                Rapid Mode
                            </span>
                        </button>
                    )}
                </div>
            </header>

            {/* Main Navigation */}
            {tabs.length > 1 && (
                <div className="mb-8 relative z-10 hidden md:block">
                    <ChemistryTabSystem
                        tabs={tabs}
                        activeTab={activeMode}
                        onChange={setActiveMode}
                    />
                </div>
            )}

            {/* Content Display */}
            <div className="relative z-10 min-h-[50vh]">
                {activeMode === 'inorganic-explorer' && <InorganicTopicExplorer content={content} />}
                {activeMode === 'explorer' && <ChemistryTopicExplorer content={topics} />}
                {activeMode === 'formula-deck' && <ChemistryFormulaDeck formulas={formulas} />}
                {activeMode === 'graph-deck' && <ChemistryGraphDeck graphs={graphs} />}
                {activeMode === 'learn' && <LearnMode chapterFlow={content.chapter_flow} />}
                {activeMode === 'activate' && <ActivateMode chapterData={content} />}
                {activeMode === 'rapid' && <RapidMode chapterData={content} />}
                {activeMode === 'visuals' && <VisualsMode visualElements={content.visual_elements} />}
                {activeMode === 'pyq-quiz' && (
                    <div className="animate-fade-in py-6">
                        {pyqLoading ? (
                            <div className="flex flex-col items-center justify-center py-16">
                                <div className="w-8 h-8 border-2 border-teal-500/20 border-t-teal-500 rounded-full animate-spin mb-4"></div>
                                <p className="text-stone-400 text-sm">Loading quiz...</p>
                            </div>
                        ) : pyqContent?.questions ? (
                            <PYQQuizMode pyqContent={pyqContent} />
                        ) : (
                            <div className="text-center py-16 bg-[#141414] border border-white/5 rounded-2xl max-w-4xl mx-auto">
                                <p className="text-stone-400">Quiz questions are coming soon.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* ── MOBILE BOTTOM NAV ── */}
            {tabs.length > 1 && (
                <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 study-mobile-nav">
                    <div className="flex items-center justify-around px-2 py-1.5 max-w-md mx-auto">
                        {tabs.map((tab) => {
                            let Icon = FlaskConical;
                            if (tab.id.includes('learn') || tab.id.includes('explorer')) Icon = BookOpen;
                            if (tab.id.includes('activate') || tab.id.includes('formula')) Icon = Zap;
                            if (tab.id.includes('rapid')) Icon = ArrowRight;
                            if (tab.id.includes('visuals') || tab.id.includes('graph')) Icon = BarChart;
                            if (tab.id.includes('pyq')) Icon = Layers;

                            const isActive = activeMode === tab.id;
                            return (
                                <button
                                    key={tab.id}
                                    onClick={() => {
                                        setActiveMode(tab.id);
                                        window.scrollTo({ top: 0, behavior: 'smooth' });
                                    }}
                                    className={`flex flex-col items-center gap-0.5 py-2 px-3 rounded-xl transition-all min-w-[50px] ${isActive ? 'text-teal-400' : 'text-stone-500 active:scale-95'
                                        }`}
                                >
                                    <div className={`p-1.5 rounded-lg transition-all duration-200 ${isActive ? 'bg-teal-400/15 scale-110' : ''
                                        }`}>
                                        <Icon size={18} strokeWidth={isActive ? 2.2 : 1.6} />
                                    </div>
                                    <span className={`text-[10px] font-semibold tracking-wide transition-colors ${isActive ? 'text-teal-400' : 'text-stone-600'
                                        }`}>{tab.label.split(' ')[0]}</span>
                                </button>
                            );
                        })}
                    </div>
                </nav>
            )}
        </div>
    );
};

export default ChemistryRenderer;
