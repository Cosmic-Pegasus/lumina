import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
    BookOpen, Users, Brain, GraduationCap, ChevronDown,
    AlertTriangle, Lightbulb, Quote, BookMarked,
    Zap, Eye, Target, ArrowRight, CheckCircle2,
    Sparkles, Clock, Search, Type, Check, HelpCircle,
    Maximize2, Minimize2, Bookmark, Layers, ArrowLeft,
    Compass, RotateCcw, X, Share2, ChevronUp, Menu
} from 'lucide-react';

// ==========================================
// SCENE MILESTONES (THE 7 DRAMATIC ACTS)
// ==========================================
const SCENE_MILESTONES = [
    {
        id: "act-1",
        actNumber: "01",
        title: "The Surf Trauma & The Yakima Warning",
        badge: "Age 3–4: Origin of Fear",
        accentHue: "amber",
        synopsis: "California beach waves bury Douglas; mother warns of treacherous Yakima drownings."
    },
    {
        id: "act-2",
        actNumber: "02",
        title: "The Big Bruiser & The 9-Foot Toss",
        badge: "Age 10–11: Misadventure",
        accentHue: "rose",
        synopsis: "An 18-year-old bully mocks 'Skinny' and hurls him into the YMCA deep end."
    },
    {
        id: "act-3",
        actNumber: "03",
        title: "First Descent: Presence of Mind & Strategy",
        badge: "The Cork Jump Plan",
        accentHue: "stone",
        synopsis: "Frightened but not out of his wits, Douglas plans to jump off the tiled bottom."
    },
    {
        id: "act-4",
        actNumber: "04",
        title: "Second Descent: Sheer Stark Terror",
        badge: "Somatic Paralysis",
        accentHue: "stone",
        synopsis: "Suffocating in dirty yellow water; legs hang as dead weights; frozen screams."
    },
    {
        id: "act-5",
        actNumber: "05",
        title: "Third Descent: Surrender to Oblivion",
        badge: "Peaceful Blackout",
        accentHue: "stone",
        synopsis: "Struggles cease; quiet drowsiness; crossing to oblivion as the curtain of life falls."
    },
    {
        id: "act-6",
        actNumber: "06",
        title: "Rebuilding Piece by Piece: The Instructor",
        badge: "October to April Scaffolding",
        accentHue: "emerald",
        synopsis: "Pulley-belt training, rhythmic breathing drills, leg kicks, integrated crawl stroke."
    },
    {
        id: "act-7",
        actNumber: "07",
        title: "Independent Conquest & Roosevelt's Maxim",
        badge: "Complete Liberation",
        accentHue: "amber",
        synopsis: "Solo lake swims at Wentworth & Warm Lake; laughing at terror; will to live intensifies."
    }
];

// ==========================================
// MAIN COMPONENT
// ==========================================
const EnglishProseRenderer = ({ content }) => {
    const [activeTab, setActiveTab] = useState('story');
    const [data, setData] = useState(null);
    const [fontSize, setFontSize] = useState('relaxed');
    const [fontFamily, setFontFamily] = useState('serif');
    const [focusMode, setFocusMode] = useState(false);
    const [scrollProgress, setScrollProgress] = useState(0);
    const [activeActIndex, setActiveActIndex] = useState(0);
    const [mobileNavOpen, setMobileNavOpen] = useState(false);
    const [showScrollTop, setShowScrollTop] = useState(false);

    // Track scroll progress
    useEffect(() => {
        const handleScroll = () => {
            const totalScroll = document.documentElement.scrollHeight - window.innerHeight;
            if (totalScroll > 0) {
                const progress = Math.min(100, Math.max(0, (window.scrollY / totalScroll) * 100));
                setScrollProgress(progress);
                setShowScrollTop(window.scrollY > 600);
            }
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Keyboard shortcut for focus mode
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'Escape' && focusMode) setFocusMode(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [focusMode]);

    // Merge array batches into unified study dataset
    useEffect(() => {
        if (Array.isArray(content)) {
            const merged = Object.assign({}, ...content);
            setData(merged);
        }
    }, [content]);

    if (!data) return null;

    // Extract nested data structures
    const foundation = data.foundation || {};
    const atAGlance = foundation.at_a_glance || {};
    const marksContext = foundation.marks_context || {};
    const syllabusCurrency = foundation.syllabus_currency || {};
    const characterPanel = data.character_sketches_panel || {};
    const deepDive = data.deep_dive || {};
    const examPrep = data.exam_prep || {};
    const quickRevision = data.quick_revision || {};

    const tabs = [
        { id: 'story', label: 'Story', fullLabel: 'Story & Reading', icon: BookOpen },
        { id: 'vocab', label: 'Vocabulary', fullLabel: 'Vocabulary', icon: Zap, count: foundation.vocabulary_list?.length },
        { id: 'characters', label: 'Characters', fullLabel: 'Characters', icon: Users, count: characterPanel.character_sketches?.length },
        { id: 'themes', label: 'Themes', fullLabel: 'Themes & Hotspots', icon: Brain },
        { id: 'exam', label: 'Exam', fullLabel: 'Exam Studio', icon: GraduationCap, highlight: true }
    ];

    const cycleFontSize = () => {
        if (fontSize === 'normal') setFontSize('relaxed');
        else if (fontSize === 'relaxed') setFontSize('large');
        else setFontSize('normal');
    };

    const toggleFontFamily = () => {
        setFontFamily(prev => prev === 'serif' ? 'sans' : 'serif');
    };

    const fontSizeClass = {
        normal: 'ep-size-normal',
        relaxed: 'ep-size-relaxed',
        large: 'ep-size-large'
    }[fontSize];

    const fontFamilyClass = fontFamily === 'serif' ? 'ep-font-serif' : 'ep-font-sans';

    const scrollToAct = (idx) => {
        setActiveActIndex(idx);
        const element = document.getElementById(`scene-act-${idx}`);
        if (element) {
            const offset = 80;
            const bodyRect = document.body.getBoundingClientRect().top;
            const elementRect = element.getBoundingClientRect().top;
            const elementPosition = elementRect - bodyRect;
            const offsetPosition = elementPosition - offset;
            window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
        }
    };

    const handleTabChange = (tabId) => {
        setActiveTab(tabId);
        setMobileNavOpen(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <div className={`ep-root ${focusMode ? 'ep-focus-mode' : ''}`}>

            {/* ─── Reading Progress Bar ─────────────────────────── */}
            <div className="ep-progress-track">
                <div
                    className="ep-progress-fill"
                    style={{ width: `${scrollProgress}%` }}
                />
            </div>

            {/* ─── Sticky Navigation Header ────────────────────── */}
            <header className="ep-header">
                <div className="ep-header-inner">

                    {/* Left: Back + Title */}
                    <div className="ep-header-left">
                        <Link to="/subjects/english/literature" className="ep-back-link">
                            <ArrowLeft size={16} />
                        </Link>
                        <div className="ep-header-divider" />
                        <span className="ep-header-title">
                            {atAGlance.chapter_title || 'Deep Water'}
                        </span>
                    </div>

                    {/* Center: Desktop Tab Navigation */}
                    {!focusMode && (
                        <nav className="ep-desktop-nav">
                            {tabs.map((tab) => {
                                const Icon = tab.icon;
                                const isActive = activeTab === tab.id;
                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => handleTabChange(tab.id)}
                                        className={`ep-nav-pill ${isActive ? 'ep-nav-pill--active' : ''}`}
                                    >
                                        <Icon size={15} />
                                        <span>{tab.label}</span>
                                        {tab.count !== undefined && (
                                            <span className="ep-nav-count">{tab.count}</span>
                                        )}
                                    </button>
                                );
                            })}
                        </nav>
                    )}

                    {/* Right: Utility Controls */}
                    <div className="ep-header-right">
                        <button onClick={toggleFontFamily} className="ep-util-btn" title="Toggle font">
                            <span className="ep-util-label">{fontFamily === 'serif' ? 'Aa' : 'Ag'}</span>
                        </button>
                        <button onClick={cycleFontSize} className="ep-util-btn" title="Font size">
                            <Type size={15} />
                            <span className="ep-util-size-label">{fontSize === 'normal' ? 'S' : fontSize === 'relaxed' ? 'M' : 'L'}</span>
                        </button>
                        <button
                            onClick={() => setFocusMode(!focusMode)}
                            className={`ep-focus-btn ${focusMode ? 'ep-focus-btn--active' : ''}`}
                            title={focusMode ? "Exit Focus" : "Focus Mode"}
                        >
                            {focusMode ? <Minimize2 size={15} /> : <Maximize2 size={15} />}
                        </button>
                    </div>
                </div>
            </header>

            {/* ─── Hero Section (Hidden in Focus Mode) ─────────── */}
            {!focusMode && (
                <section className="ep-hero">
                    <div className="ep-hero-inner">

                        {/* Badges */}
                        <div className="ep-badge-row">
                            <span className="ep-badge ep-badge--genre">
                                {atAGlance.genre || 'Prose'} • Chapter 3
                            </span>
                            {syllabusCurrency.status && (
                                <span className="ep-badge ep-badge--active">
                                    <span className="ep-pulse-dot" />
                                    NCERT 2026-27
                                </span>
                            )}
                        </div>

                        {/* Title */}
                        <h1 className="ep-hero-title">
                            {atAGlance.chapter_title || 'Deep Water'}
                        </h1>

                        {/* One-Line Hook */}
                        {atAGlance.one_line_hook && (
                            <blockquote className="ep-hero-hook">
                                "{atAGlance.one_line_hook}"
                            </blockquote>
                        )}

                        {/* Author & Marks Bar */}
                        <div className="ep-hero-meta">
                            {atAGlance.author && (
                                <AuthorBioSnippet author={atAGlance.author} authorContext={atAGlance.author_context} />
                            )}
                            {marksContext.extract_total_marks && (
                                <div className="ep-marks-row">
                                    <span className="ep-mark-chip">Extract <strong>{marksContext.extract_total_marks}M</strong></span>
                                    <span className="ep-mark-chip">Short <strong>{marksContext.short_answer_per_question_marks}M</strong></span>
                                    <span className="ep-mark-chip">Long <strong>{marksContext.long_answer_per_question_marks}M</strong></span>
                                </div>
                            )}
                        </div>
                    </div>
                </section>
            )}

            {/* ─── Focus Mode Indicator ────────────────────────── */}
            {focusMode && (
                <div className="ep-focus-bar">
                    <span className="ep-focus-bar-label">
                        <Sparkles size={13} />
                        Focus Mode
                    </span>
                    <button onClick={() => setFocusMode(false)} className="ep-focus-bar-exit">
                        Exit Focus
                    </button>
                </div>
            )}

            {/* ─── Main Content Canvas ─────────────────────────── */}
            <main className="ep-main">
                <AnimatePresence mode="wait">
                    {activeTab === 'story' && (
                        <StoryReadingView
                            key="story-view"
                            foundation={foundation}
                            fontSizeClass={fontSizeClass}
                            fontFamilyClass={fontFamilyClass}
                            activeActIndex={activeActIndex}
                            scrollToAct={scrollToAct}
                            focusMode={focusMode}
                        />
                    )}
                    {activeTab === 'vocab' && (
                        <VocabularyStudioView
                            key="vocab-view"
                            vocabularyList={foundation.vocabulary_list || []}
                        />
                    )}
                    {activeTab === 'characters' && (
                        <CharacterSketchesView
                            key="characters-view"
                            characterPanel={characterPanel}
                        />
                    )}
                    {activeTab === 'themes' && (
                        <ThemesAndHotspotsView
                            key="themes-view"
                            deepDive={deepDive}
                        />
                    )}
                    {activeTab === 'exam' && (
                        <ExamMasterclassView
                            key="exam-view"
                            examPrep={examPrep}
                            quickRevision={quickRevision}
                        />
                    )}
                </AnimatePresence>
            </main>

            {/* ─── Mobile Bottom Navigation ────────────────────── */}
            {!focusMode && (
                <nav className="ep-mobile-nav">
                    {tabs.map((tab) => {
                        const Icon = tab.icon;
                        const isActive = activeTab === tab.id;
                        return (
                            <button
                                key={tab.id}
                                onClick={() => handleTabChange(tab.id)}
                                className={`ep-mobile-nav-item ${isActive ? 'ep-mobile-nav-item--active' : ''}`}
                            >
                                <Icon size={18} />
                                <span>{tab.label}</span>
                            </button>
                        );
                    })}
                </nav>
            )}

            {/* ─── Scroll to Top ───────────────────────────────── */}
            <AnimatePresence>
                {showScrollTop && (
                    <motion.button
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 20 }}
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        className="ep-scroll-top"
                    >
                        <ChevronUp size={18} />
                    </motion.button>
                )}
            </AnimatePresence>
        </div>
    );
};


// ==========================================
// AUTHOR BIO SNIPPET (EXPANDABLE)
// ==========================================
const AuthorBioSnippet = ({ author, authorContext }) => {
    const [expanded, setExpanded] = useState(false);

    return (
        <div className="ep-author-wrap">
            <button onClick={() => setExpanded(!expanded)} className="ep-author-btn group">
                <div className="ep-author-avatar">
                    <span>{author.charAt(0)}</span>
                </div>
                <div className="ep-author-info">
                    <span className="ep-author-name">{author}</span>
                    <span className="ep-author-sub">
                        {expanded ? 'Close bio' : 'Supreme Court Justice & Author'}
                    </span>
                </div>
                <ChevronDown size={14} className={`ep-author-chevron ${expanded ? 'ep-rotated' : ''}`} />
            </button>

            <AnimatePresence>
                {expanded && authorContext && (
                    <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        className="ep-author-bio"
                    >
                        <p>{authorContext}</p>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};


// ==========================================
// 1. STORY & READING VIEW
// ==========================================
const StoryReadingView = ({ foundation, fontSizeClass, fontFamilyClass, activeActIndex, scrollToAct, focusMode }) => {
    const rawSummary = foundation.ultimate_summary || '';
    const paragraphs = useMemo(() => {
        return rawSummary.split(/\n\s*\n/).filter(p => p.trim().length > 0);
    }, [rawSummary]);

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="ep-story-view"
        >
            {/* ── Timeline Navigation ── */}
            {!focusMode && (
                <div className="ep-timeline-card">
                    <div className="ep-timeline-header">
                        <span className="ep-timeline-label">
                            <Compass size={14} />
                            Story Timeline
                        </span>
                        <span className="ep-timeline-hint">
                            {SCENE_MILESTONES.length} Acts • Click to navigate
                        </span>
                    </div>
                    <div className="ep-timeline-acts">
                        {SCENE_MILESTONES.map((milestone, idx) => {
                            const isCurrent = activeActIndex === idx;
                            return (
                                <button
                                    key={milestone.id}
                                    onClick={() => scrollToAct(idx)}
                                    className={`ep-timeline-act ${isCurrent ? 'ep-timeline-act--active' : ''}`}
                                >
                                    <span className="ep-timeline-act-num">{milestone.actNumber}</span>
                                    <span className="ep-timeline-act-title">{milestone.title.split(':')[0]}</span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* ── Story Acts (The Core Reading Experience) ── */}
            <article className={`ep-reading-column ${fontSizeClass} ${fontFamilyClass}`}>
                {paragraphs.map((para, idx) => {
                    const milestone = SCENE_MILESTONES[idx] || {
                        title: `Act ${idx + 1}`,
                        badge: `Part ${idx + 1}`,
                        actNumber: String(idx + 1).padStart(2, '0'),
                        synopsis: ""
                    };

                    return (
                        <section
                            key={idx}
                            id={`scene-act-${idx}`}
                            className="ep-act-section"
                        >
                            {/* Act Header */}
                            <div className="ep-act-header">
                                <div className="ep-act-meta">
                                    <span className="ep-act-number">Act {milestone.actNumber}</span>
                                    <span className="ep-act-divider">·</span>
                                    <span className="ep-act-badge">{milestone.badge}</span>
                                </div>
                                <h3 className="ep-act-title">{milestone.title}</h3>
                            </div>

                            {/* Paragraph Text */}
                            <div className={`ep-act-text ${idx === 0 ? 'ep-drop-cap' : ''}`}>
                                {para}
                            </div>
                        </section>
                    );
                })}
            </article>

            {/* ── Philosophical Climax ── */}
            <div className="ep-climax-card">
                <Quote size={40} className="ep-climax-watermark" />
                <span className="ep-climax-label">The Central Philosophical Revelation</span>
                <p className="ep-climax-quote">
                    "In death there is peace. There is terror only in the fear of death... All we have to fear is fear itself."
                </p>
                <p className="ep-climax-attr">
                    — Franklin D. Roosevelt, quoted by William O. Douglas upon conquering his hydrophobia.
                </p>
            </div>
        </motion.div>
    );
};


// ==========================================
// 2. VOCABULARY STUDIO VIEW
// ==========================================
const VocabularyStudioView = ({ vocabularyList }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [copiedIndex, setCopiedIndex] = useState(null);

    const filteredVocab = useMemo(() => {
        if (!searchTerm.trim()) return vocabularyList;
        const q = searchTerm.toLowerCase();
        return vocabularyList.filter(v =>
            v.word.toLowerCase().includes(q) ||
            v.meaning.toLowerCase().includes(q) ||
            (v.example_usage_from_text && v.example_usage_from_text.toLowerCase().includes(q))
        );
    }, [vocabularyList, searchTerm]);

    const handleCopy = (word, meaning, idx) => {
        navigator.clipboard.writeText(`${word}: ${meaning}`);
        setCopiedIndex(idx);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="ep-section-view"
        >
            {/* Header + Search */}
            <div className="ep-section-header">
                <div>
                    <h2 className="ep-section-title">
                        <Zap size={20} className="ep-icon-accent" />
                        Vocabulary Glossary
                        <span className="ep-section-count">{vocabularyList.length}</span>
                    </h2>
                    <p className="ep-section-subtitle">
                        High-yield vocabulary from the NCERT textbook
                    </p>
                </div>
                <div className="ep-search-wrap">
                    <Search size={15} className="ep-search-icon" />
                    <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        placeholder="Search word or meaning..."
                        className="ep-search-input"
                    />
                </div>
            </div>

            {/* Vocab Cards */}
            <div className="ep-vocab-grid">
                {filteredVocab.map((vocab, idx) => (
                    <div key={idx} className="ep-card ep-card--interactive">
                        <div className="ep-vocab-top">
                            <div className="ep-vocab-word-row">
                                <h3 className="ep-vocab-word">{vocab.word}</h3>
                                <div className="ep-vocab-actions">
                                    {vocab.source_tag && (
                                        <span className="ep-tag ep-tag--subtle">{vocab.source_tag}</span>
                                    )}
                                    <button onClick={() => handleCopy(vocab.word, vocab.meaning, idx)} className="ep-icon-btn" title="Copy">
                                        {copiedIndex === idx ? <Check size={13} className="ep-icon-success" /> : <Bookmark size={13} />}
                                    </button>
                                </div>
                            </div>
                            <p className="ep-vocab-meaning">{vocab.meaning}</p>
                        </div>

                        {vocab.example_usage_from_text && (
                            <div className="ep-vocab-quote">
                                <p>"{vocab.example_usage_from_text}"</p>
                            </div>
                        )}
                    </div>
                ))}
            </div>

            {filteredVocab.length === 0 && (
                <div className="ep-empty-inline">No words matched "{searchTerm}".</div>
            )}
        </motion.div>
    );
};


// ==========================================
// 3. CHARACTERS VIEW
// ==========================================
const CharacterSketchesView = ({ characterPanel }) => {
    const characters = characterPanel?.character_sketches || [];
    const [selectedCharIndex, setSelectedCharIndex] = useState(0);
    const [expandedTraits, setExpandedTraits] = useState({});

    if (characters.length === 0) return <EmptyState message="Character sketches not found." />;
    const activeChar = characters[selectedCharIndex];

    const toggleTrait = (idx) => {
        setExpandedTraits(prev => ({ ...prev, [idx]: !prev[idx] }));
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="ep-section-view"
        >
            {/* Header */}
            <div className="ep-section-header">
                <div>
                    <h2 className="ep-section-title">
                        <Users size={20} className="ep-icon-accent" />
                        Character Sketches
                    </h2>
                    <p className="ep-section-subtitle">
                        Traits mapped to quotes with CBSE evaluator marking notes
                    </p>
                </div>
            </div>

            {/* Character Selector */}
            <div className="ep-char-selector">
                {characters.map((char, idx) => (
                    <button
                        key={idx}
                        onClick={() => setSelectedCharIndex(idx)}
                        className={`ep-char-pill ${selectedCharIndex === idx ? 'ep-char-pill--active' : ''}`}
                    >
                        {char.character_name}
                    </button>
                ))}
            </div>

            {/* Active Character Profile */}
            <div className="ep-card ep-card--large">
                <div className="ep-char-profile">
                    <span className="ep-tag ep-tag--accent">Character Profile</span>
                    <h3 className="ep-char-name">{activeChar.character_name}</h3>
                    <p className="ep-char-sketch">{activeChar.full_sketch}</p>
                </div>

                {/* Trait & Quote Matrix */}
                {activeChar.trait_quote_matrix && activeChar.trait_quote_matrix.length > 0 && (
                    <div className="ep-traits-section">
                        <h4 className="ep-traits-label">
                            <Target size={14} className="ep-icon-warm" />
                            Trait Evidence ({activeChar.trait_quote_matrix.length})
                        </h4>

                        <div className="ep-traits-list">
                            {activeChar.trait_quote_matrix.map((item, i) => {
                                const isExpanded = !!expandedTraits[i];
                                return (
                                    <div key={i} className="ep-trait-item">
                                        <button onClick={() => toggleTrait(i)} className="ep-trait-toggle">
                                            <div className="ep-trait-content">
                                                <div className="ep-trait-meta">
                                                    <span className="ep-trait-name">{item.trait}</span>
                                                    {item.source_tag && (
                                                        <span className="ep-tag ep-tag--subtle">{item.source_tag}</span>
                                                    )}
                                                </div>
                                                <p className="ep-trait-quote">
                                                    <Quote size={11} className="ep-quote-icon" />
                                                    <span>"{item.supporting_quote}"</span>
                                                </p>
                                            </div>
                                            {item.evaluator_note && (
                                                <div className="ep-trait-expand-icon">
                                                    <Eye size={13} />
                                                    <ChevronDown size={14} className={isExpanded ? 'ep-rotated' : ''} />
                                                </div>
                                            )}
                                        </button>

                                        <AnimatePresence>
                                            {isExpanded && item.evaluator_note && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.2 }}
                                                    className="ep-trait-note"
                                                >
                                                    <span className="ep-trait-note-label">CBSE Marking Insight</span>
                                                    <p>{item.evaluator_note}</p>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                );
                            })}
                        </div>
                    </div>
                )}
            </div>
        </motion.div>
    );
};


// ==========================================
// 4. THEMES & HOTSPOTS VIEW
// ==========================================
const ThemesAndHotspotsView = ({ deepDive }) => {
    const themes = deepDive?.core_themes || [];
    const hotspots = deepDive?.question_hotspots || [];
    const priorities = deepDive?.high_yield_priority || [];
    const [checkedItems, setCheckedItems] = useState({});

    const toggleCheck = (idx) => {
        setCheckedItems(prev => ({ ...prev, [idx]: !prev[idx] }));
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="ep-section-view"
        >
            {/* Core Themes */}
            <section className="ep-subsection">
                <div className="ep-section-header">
                    <div>
                        <h2 className="ep-section-title">
                            <Brain size={20} className="ep-icon-accent" />
                            Core Thematic Pillars
                        </h2>
                        <p className="ep-section-subtitle">
                            Central themes tested in CBSE 5-mark long answer questions
                        </p>
                    </div>
                </div>

                <div className="ep-themes-grid">
                    {themes.map((theme, idx) => (
                        <div key={idx} className="ep-card">
                            <div className="ep-theme-header">
                                <div className="ep-theme-num">{idx + 1}</div>
                                <h3 className="ep-theme-name">{theme.theme_name}</h3>
                            </div>
                            <p className="ep-theme-desc">{theme.explanation}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Question Hotspots */}
            <section className="ep-subsection">
                <div className="ep-section-header">
                    <div>
                        <h2 className="ep-section-title">
                            <Target size={20} className="ep-icon-warm" />
                            Board Question Hotspots
                        </h2>
                        <p className="ep-section-subtitle">
                            Passages most frequently chosen by CBSE examiners
                        </p>
                    </div>
                </div>

                <div className="ep-hotspots-list">
                    {hotspots.map((spot, idx) => (
                        <div key={idx} className="ep-card">
                            <div className="ep-hotspot-header">
                                <h3 className="ep-hotspot-ref">{spot.chapter_section_reference}</h3>
                                <span className="ep-tag ep-tag--warm">{spot.frequency_note}</span>
                            </div>
                            <p className="ep-hotspot-reason">
                                <strong>Why tested: </strong>
                                {spot.why_this_is_tested}
                            </p>
                        </div>
                    ))}
                </div>
            </section>

            {/* High-Yield Checklist */}
            <section className="ep-subsection">
                <div className="ep-section-header">
                    <div>
                        <h2 className="ep-section-title">
                            <Sparkles size={20} className="ep-icon-success" />
                            High-Yield Priority Checklist
                        </h2>
                        <p className="ep-section-subtitle">
                            Track your mastery of key directives
                        </p>
                    </div>
                    <span className="ep-mastery-counter">
                        {Object.values(checkedItems).filter(Boolean).length}/{priorities.length}
                    </span>
                </div>

                <div className="ep-card">
                    <div className="ep-checklist">
                        {priorities.map((item, idx) => {
                            const isChecked = !!checkedItems[idx];
                            return (
                                <div
                                    key={idx}
                                    onClick={() => toggleCheck(idx)}
                                    className={`ep-check-item ${isChecked ? 'ep-check-item--done' : ''}`}
                                >
                                    <div className={`ep-checkbox ${isChecked ? 'ep-checkbox--checked' : ''}`}>
                                        {isChecked && <Check size={13} />}
                                    </div>
                                    <p className={isChecked ? 'ep-text-muted ep-line-through' : ''}>{item}</p>
                                </div>
                            );
                        })}
                    </div>
                </div>
            </section>
        </motion.div>
    );
};


// ==========================================
// 5. EXAM STUDIO VIEW
// ==========================================
const ExamMasterclassView = ({ examPrep, quickRevision }) => {
    const [subTab, setSubTab] = useState('templates');

    const pyq = examPrep?.pyq_typologies || {};
    const templates = examPrep?.answer_writing_templates || [];
    const pitfalls = examPrep?.common_student_pitfalls || [];
    const quiz = quickRevision?.self_test_quick_quiz || [];
    const flashcard = quickRevision?.quick_revision_flashcard || {};
    const strategy = quickRevision?.final_exam_strategy_summary || '';

    const [revealedQuestions, setRevealedQuestions] = useState({});

    const toggleReveal = (idx) => {
        setRevealedQuestions(prev => ({ ...prev, [idx]: !prev[idx] }));
    };

    const revealAll = () => {
        const all = {};
        quiz.forEach((_, idx) => { all[idx] = true; });
        setRevealedQuestions(all);
    };

    const hideAll = () => setRevealedQuestions({});

    return (
        <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.3 }}
            className="ep-section-view"
        >
            {/* Header */}
            <div className="ep-section-header">
                <div>
                    <h2 className="ep-section-title">
                        <GraduationCap size={20} className="ep-icon-accent" />
                        Exam Studio & Revision
                    </h2>
                    <p className="ep-section-subtitle">
                        Answer formulas, extract traps, and active-recall testing
                    </p>
                </div>
            </div>

            {/* Sub-Tabs */}
            <div className="ep-subtabs">
                {[
                    { id: 'templates', label: 'Answer Templates' },
                    { id: 'quiz', label: `Quiz (${quiz.length})`, icon: Sparkles },
                    { id: 'traps', label: 'Traps & Pitfalls' },
                    { id: 'cross', label: 'Cross-Chapter' }
                ].map(st => (
                    <button
                        key={st.id}
                        onClick={() => setSubTab(st.id)}
                        className={`ep-subtab ${subTab === st.id ? 'ep-subtab--active' : ''}`}
                    >
                        {st.icon && <st.icon size={13} />}
                        {st.label}
                    </button>
                ))}
            </div>

            {/* Templates */}
            {subTab === 'templates' && (
                <div className="ep-exam-content">
                    {templates.map((tpl, idx) => (
                        <div key={idx} className="ep-card ep-card--large">
                            <div className="ep-template-header">
                                <span className="ep-mark-badge">{tpl.mark_value}M</span>
                                <div>
                                    <h4 className="ep-template-title">{tpl.mark_value}-Mark Answer Formula</h4>
                                    <span className="ep-template-guidance">{tpl.word_count_guidance}</span>
                                </div>
                            </div>

                            <div className="ep-template-block">
                                <span className="ep-block-label">Structure Blueprint</span>
                                <div className="ep-code-block">{tpl.structure_formula}</div>
                            </div>

                            <div className="ep-template-block">
                                <span className="ep-block-label ep-label--warm">Worked Model Answer</span>
                                <div className="ep-model-answer">"{tpl.worked_example}"</div>
                            </div>

                            {tpl.suggested_scoring_vocabulary && (
                                <div className="ep-template-block">
                                    <span className="ep-block-label ep-label--success">Scoring Keywords</span>
                                    <div className="ep-keyword-wrap">
                                        {tpl.suggested_scoring_vocabulary.map((vocab, i) => (
                                            <span key={i} className="ep-keyword">{vocab}</span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {/* Quiz */}
            {subTab === 'quiz' && (
                <div className="ep-exam-content">
                    {/* Flashcard */}
                    {flashcard.one_liner_theme && (
                        <div className="ep-flashcard">
                            <span className="ep-tag ep-tag--warm">1-Minute Master Flashcard</span>
                            <h3 className="ep-flashcard-theme">"{flashcard.one_liner_theme}"</h3>
                            {flashcard.top_3_quotes && (
                                <div className="ep-flashcard-quotes">
                                    {flashcard.top_3_quotes.map((quote, i) => (
                                        <div key={i} className="ep-flashcard-quote-item">
                                            <Quote size={11} className="ep-quote-icon" />
                                            <span>"{quote}"</span>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Quiz Questions */}
                    <div className="ep-quiz-header">
                        <span className="ep-quiz-count">Active-Recall Questions ({quiz.length})</span>
                        <div className="ep-quiz-controls">
                            <button onClick={revealAll} className="ep-btn-ghost">Reveal All</button>
                            <button onClick={hideAll} className="ep-btn-ghost">Hide All</button>
                        </div>
                    </div>

                    {quiz.map((q, idx) => {
                        const isRevealed = !!revealedQuestions[idx];
                        return (
                            <div key={idx} className="ep-card">
                                <div className="ep-quiz-question">
                                    <span className="ep-quiz-num">Q{idx + 1}</span>
                                    <h4 className="ep-quiz-text">{q.question}</h4>
                                </div>

                                <button
                                    onClick={() => toggleReveal(idx)}
                                    className={`ep-reveal-btn ${isRevealed ? 'ep-reveal-btn--active' : ''}`}
                                >
                                    <Eye size={12} />
                                    {isRevealed ? 'Hide Answer' : 'Reveal Value Points'}
                                </button>

                                <AnimatePresence>
                                    {isRevealed && (
                                        <motion.div
                                            initial={{ opacity: 0, height: 0 }}
                                            animate={{ opacity: 1, height: 'auto' }}
                                            exit={{ opacity: 0, height: 0 }}
                                            className="ep-answer-reveal"
                                        >
                                            <span className="ep-answer-label">Model Answer & Value Points</span>
                                            {q.answer}
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                        );
                    })}

                    {/* Strategy */}
                    {strategy && (
                        <div className="ep-card ep-card--large">
                            <span className="ep-tag ep-tag--success">Master Strategy Blueprint</span>
                            <h3 className="ep-strategy-title">How to Maximize Marks on "Deep Water"</h3>
                            <p className="ep-strategy-text">{strategy}</p>
                        </div>
                    )}
                </div>
            )}

            {/* Traps */}
            {subTab === 'traps' && (
                <div className="ep-exam-content">
                    {pyq.extract_based_traps && pyq.extract_based_traps.length > 0 && (
                        <div className="ep-traps-grid">
                            {pyq.extract_based_traps.map((trap, idx) => (
                                <div key={idx} className="ep-card ep-card--danger">
                                    <h4 className="ep-trap-title">{trap.typology_name}</h4>
                                    <p className="ep-trap-example">"{trap.example_prompt}"</p>
                                    <div className="ep-trap-desc">
                                        <span className="ep-trap-label">The Trap</span>
                                        <p>{trap.trap_description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {pitfalls.length > 0 && (
                        <div className="ep-pitfalls-list">
                            {pitfalls.map((item, idx) => (
                                <div key={idx} className="ep-card">
                                    <h4 className="ep-pitfall-name">{item.pitfall}</h4>
                                    <div className="ep-pitfall-grid">
                                        <div>
                                            <span className="ep-pitfall-label ep-label--danger">Why It Costs Marks:</span>
                                            <p>{item.why_it_costs_marks}</p>
                                        </div>
                                        <div>
                                            <span className="ep-pitfall-label ep-label--success">How to Avoid:</span>
                                            <p>{item.how_to_avoid}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            )}

            {/* Cross-Chapter */}
            {subTab === 'cross' && pyq.cross_chapter_comparisons && (
                <div className="ep-exam-content">
                    {pyq.cross_chapter_comparisons.map((comp, idx) => (
                        <div key={idx} className="ep-card ep-card--large">
                            <span className="ep-tag ep-tag--accent">Paired with {comp.paired_chapter}</span>
                            <h4 className="ep-cross-title">{comp.example_prompt}</h4>

                            {comp.comparison_matrix && (
                                <div className="ep-comparison-matrix">
                                    {comp.comparison_matrix.map((row, i) => (
                                        <div key={i} className="ep-comparison-row">
                                            <div className="ep-comparison-dim">{row.dimension}</div>
                                            <div className="ep-comparison-cell">
                                                <span className="ep-comparison-cell-label">Deep Water:</span>
                                                {row.this_chapter}
                                            </div>
                                            <div className="ep-comparison-cell">
                                                <span className="ep-comparison-cell-label">{comp.paired_chapter}:</span>
                                                {row.paired_chapter_analysis}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {comp.synthesis_for_full_marks && (
                                <div className="ep-synthesis">
                                    <span className="ep-synthesis-label">Synthesis for Full Marks</span>
                                    <p>{comp.synthesis_for_full_marks}</p>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </motion.div>
    );
};


// ==========================================
// EMPTY STATE HELPER
// ==========================================
const EmptyState = ({ message }) => (
    <div className="ep-empty-state">
        <div className="ep-empty-icon">
            <Clock size={24} />
        </div>
        <h3 className="ep-empty-title">Content Updating</h3>
        <p className="ep-empty-text">{message}</p>
    </div>
);

export default EnglishProseRenderer;
