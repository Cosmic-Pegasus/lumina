import React, { useState, useEffect, useMemo } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { 
    BookOpen, 
    Feather, 
    ArrowRight, 
    ArrowLeft, 
    RotateCcw, 
    Info 
} from 'lucide-react';
import EnglishMobileNav from '../components/EnglishV2/components/EnglishMobileNav';
import GradualBlur from '../components/GradualBlur';
import Prism from '../components/Prism';
import Silk from '../components/Silk';
import { subjects, chapters } from '../data/mockData';
import { chapterFileMap, loadChapterContent } from '../utils/contentLoader';

function ChapterSelectionPage() {
    const { subjectId } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();

    const subject = subjects.find(s => s.id === subjectId);
    const isEnglish = subjectId === 'english';
    const isPhysics = subjectId === 'physics';
    const isDarkThemed = isEnglish || isPhysics;

    const [subjectChapters, setSubjectChapters] = useState([]);
    const [loading, setLoading] = useState(true);

    // Filter states for English
    const bookFilter = searchParams.get('book') || 'all'; // 'all' | 'Flamingo' | 'Vistas'
    const typeFilter = searchParams.get('type') || 'all'; // 'all' | 'Prose' | 'Poem'

    useEffect(() => {
        async function fetchChapters() {
            setLoading(true);
            if (subjectId === 'mathematics') {
                const mathChapters = [];
                const mathMap = chapterFileMap['mathematics'];
                if (mathMap) {
                    for (const [id, path] of Object.entries(mathMap)) {
                        try {
                            const content = await loadChapterContent('mathematics', path);
                            if (content) {
                                mathChapters.push({
                                    id,
                                    name: content.chapter_name || id.replace(/-/g, ' '),
                                    difficulty: content.difficulty || 'Medium',
                                    weightage: content.weightage || '6-8 marks'
                                });
                            }
                        } catch (err) {
                            console.error(`Failed to load ${id}`, err);
                        }
                    }
                }
                setSubjectChapters(mathChapters);
            } else {
                setSubjectChapters(chapters[subjectId] || []);
            }
            setLoading(false);
        }

        if (subjectId) {
            fetchChapters();
        }
    }, [subjectId]);

    // Update filter in URL search params
    const updateFilters = (newParams) => {
        const next = new URLSearchParams(searchParams);
        Object.entries(newParams).forEach(([k, v]) => {
            if (!v || v === 'all') {
                next.delete(k);
            } else {
                next.set(k, v);
            }
        });
        setSearchParams(next, { replace: true });
    };

    const resetFilters = () => {
        const next = new URLSearchParams(searchParams);
        next.delete('book');
        next.delete('type');
        setSearchParams(next, { replace: true });
    };

    // Filter calculations for English
    const flamingoCount = useMemo(() => 
        subjectChapters.filter(c => c.book?.toLowerCase() === 'flamingo').length,
        [subjectChapters]
    );
    const vistasCount = useMemo(() => 
        subjectChapters.filter(c => c.book?.toLowerCase() === 'vistas').length,
        [subjectChapters]
    );
    const proseCount = useMemo(() => 
        subjectChapters.filter(c => c.type?.toLowerCase() === 'prose').length,
        [subjectChapters]
    );
    const poemCount = useMemo(() => 
        subjectChapters.filter(c => c.type?.toLowerCase() === 'poem').length,
        [subjectChapters]
    );

    // Filtered chapters
    const filteredChapters = useMemo(() => {
        if (!isEnglish) return subjectChapters;

        return subjectChapters.filter(ch => {
            // Book filter
            if (bookFilter !== 'all' && ch.book?.toLowerCase() !== bookFilter.toLowerCase()) {
                return false;
            }
            // Type filter
            if (typeFilter !== 'all' && ch.type?.toLowerCase() !== typeFilter.toLowerCase()) {
                return false;
            }
            return true;
        });
    }, [subjectChapters, isEnglish, bookFilter, typeFilter]);

    const isFiltered = bookFilter !== 'all' || typeFilter !== 'all';

    // Subject-specific gradients
    const subjectGradients = {
        physics: {
            primary: 'from-blue-500 to-indigo-600',
            light: 'from-blue-500/20 to-indigo-600/20',
            accent: 'text-indigo-400'
        },
        chemistry: {
            primary: 'from-emerald-500 to-teal-600',
            light: 'from-emerald-500/20 to-teal-600/20',
            accent: 'text-emerald-400'
        },
        mathematics: {
            primary: 'from-orange-500 to-red-600',
            light: 'from-orange-500/20 to-red-600/20',
            accent: 'text-orange-400'
        },
        biology: {
            primary: 'from-green-500 to-lime-600',
            light: 'from-green-500/20 to-lime-600/20',
            accent: 'text-green-400'
        },
        english: {
            primary: 'from-stone-800 to-rose-900',
            light: 'from-stone-500/10 to-rose-900/20',
            accent: 'text-rose-300'
        }
    };

    const gradient = subjectGradients[subjectId] || subjectGradients.physics;

    // Difficulty colors
    const difficultyConfig = {
        easy: { color: 'text-emerald-400', bg: 'bg-emerald-400/10', border: 'border-emerald-400/20' },
        medium: { color: 'text-amber-400', bg: 'bg-amber-400/10', border: 'border-amber-400/20' },
        hard: { color: 'text-red-400', bg: 'bg-red-400/10', border: 'border-red-400/20' }
    };

    if (!subject) {
        return (
            <div className="min-h-screen bg-stone-950 flex items-center justify-center">
                <p className="text-white/60">Subject not found</p>
            </div>
        );
    }

    // Dynamic label for current filter state
    const getFilterSummaryText = () => {
        const parts = [];
        if (bookFilter !== 'all') parts.push(bookFilter);
        if (typeFilter !== 'all') {
            parts.push(typeFilter === 'Poem' ? 'Poetry' : typeFilter);
        }
        return parts.length > 0 ? parts.join(' • ') : 'All Literature';
    };

    return (
        <div className={`min-h-screen relative overflow-hidden font-sans ${isDarkThemed ? 'bg-[#131210] text-[#ece7dd] pb-24 md:pb-16' : 'bg-[#090807] text-stone-200 selection:bg-rose-500/30'}`}>
            {/* Subtle Backdrop (Prism for English, Silk for Physics) */}
            {isDarkThemed && (
                <div className="fixed inset-0 pointer-events-none z-0 bg-[#131210]" aria-hidden="true">
                    {isPhysics ? (
                        <>
                            <Silk
                                color="#78511e"
                                sheenColor="#dfa44d"
                                speed={3.2}
                                scale={1.15}
                                rotation={0.18}
                                sheen={0.38}
                                depth={0.6}
                                glow={0.22}
                                noiseIntensity={1.1}
                                wave={0.9}
                                ripple={0.85}
                                mouseInteraction
                                clickRipple
                                intro={false}
                                fade={0.3}
                            />
                            <div className="absolute inset-0 bg-[#131210]/35" />
                        </>
                    ) : (
                        <Prism
                            animationType="rotate"
                            colors={['#dfa44d', '#b87d32', '#6b4f26', '#ece7dd']}
                            timeScale={0.28}
                            height={3.6}
                            baseWidth={5.2}
                            scale={3.4}
                            colorFrequency={1}
                            glow={0.42}
                            saturation={1.15}
                            noise={0.04}
                            hoverStrength={1.5}
                            resolution={0.5}
                            intro={false}
                        />
                    )}
                </div>
            )}

            {/* Ambient Background Glows (legacy subjects only) */}
            {!isDarkThemed && (
                <div className="absolute inset-0 pointer-events-none">
                    <div className={`absolute top-0 left-1/4 w-[600px] h-[600px] bg-gradient-to-br ${gradient.light} rounded-full blur-3xl opacity-30`}></div>
                    <div className="absolute top-1/3 right-1/4 w-[450px] h-[450px] bg-amber-500/5 rounded-full blur-3xl"></div>
                    <div className="absolute bottom-10 left-1/3 w-[500px] h-[500px] bg-purple-500/5 rounded-full blur-3xl"></div>
                </div>
            )}

            {/* Navigation */}
            <nav className={`relative z-10 container-app pt-6 ${isDarkThemed ? 'max-w-5xl mx-auto pr-14 md:pr-16 border-b border-[#24201b] pb-5' : ''}`}>
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        {isEnglish ? (
                            <>
                                <Link 
                                    to="/subjects/english/dashboard" 
                                    className="flex items-center gap-2 text-[#a69e90] hover:text-[#ece7dd] transition-colors text-sm"
                                >
                                    <ArrowLeft size={16} strokeWidth={1.6} />
                                    <span>English Hub</span>
                                </Link>
                                <span className="text-[#4a4339]">/</span>
                                <span className="text-sm text-[#a69e90] hidden sm:inline">Literature</span>
                            </>
                        ) : isPhysics ? (
                            <>
                                <Link
                                    to="/subjects"
                                    className="flex items-center gap-2 text-[#a69e90] hover:text-[#ece7dd] transition-colors text-sm"
                                >
                                    <ArrowLeft size={16} strokeWidth={1.6} />
                                    <span>All Subjects</span>
                                </Link>
                                <span className="text-[#4a4339]">/</span>
                                <span className="text-sm text-[#a69e90] hidden sm:inline">Class 12 Physics</span>
                            </>
                        ) : (
                            <Link to="/subjects" className="flex items-center gap-2 text-white/50 hover:text-white transition-colors">
                                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 19l-7-7 7-7" />
                                </svg>
                                <span className="text-sm">Back to Subjects</span>
                            </Link>
                        )}
                    </div>

                    <div className="flex items-center gap-4">
                        {isDarkThemed ? (
                            <span className="text-xs font-mono tabular-nums text-[#a69e90] hidden sm:inline">
                                {subjectChapters.length} {isEnglish ? 'texts' : 'chapters'} · CBSE Class 12
                            </span>
                        ) : (
                            <Link to="/" className="flex items-center gap-2">
                                <img src="/logo.png" alt="Lumina Logo" className="w-8 h-8 object-contain" />
                            </Link>
                        )}
                    </div>
                </div>
            </nav>

            {/* Header */}
            <header className={`relative z-10 container-app ${isDarkThemed ? 'max-w-5xl mx-auto pt-8 pb-6' : 'pt-10 pb-6'}`}>
                {isEnglish ? (
                    <div className="max-w-3xl">
                        <p className="text-xs font-medium text-[#dfa44d] mb-2">
                            Section C · Flamingo & Vistas
                        </p>

                        <h1
                            className="text-3xl sm:text-4xl font-normal text-[#ece7dd] tracking-tight mb-2.5"
                            style={{ fontFamily: "'Lora', Georgia, serif" }}
                        >
                            Literature Chapters & Poems
                        </h1>
                        <p className="text-[#a69e90] text-sm sm:text-base leading-relaxed">
                            Select a text to open step-by-step guided study notes and practice questions
                        </p>
                    </div>
                ) : isPhysics ? (
                    <div className="max-w-3xl">
                        <p className="text-xs font-medium text-[#dfa44d] mb-2">
                            CBSE Class 12 · Code 042
                        </p>

                        <h1
                            className="text-3xl sm:text-4xl font-normal text-[#ece7dd] tracking-tight mb-2.5"
                            style={{ fontFamily: "'Lora', Georgia, serif" }}
                        >
                            Physics Chapters
                        </h1>
                        <p className="text-[#a69e90] text-sm sm:text-base leading-relaxed">
                            Chapter 1 launches our calm 3-Level Guided Studio (Foundation → Board-Ready → Topper). Pick a chapter to study or jump straight to practice.
                        </p>
                    </div>
                ) : (
                    <div className="max-w-2xl">
                        <div className={`
                            w-16 h-16 rounded-2xl bg-gradient-to-br ${gradient.primary}
                            flex items-center justify-center text-3xl mb-6 shadow-lg
                            animate-fade-in
                        `}>
                            {subject.icon}
                        </div>

                        <h1 className="text-3xl sm:text-4xl font-bold text-white tracking-tight mb-3 animate-fade-in-up">
                            {subject.name}
                        </h1>
                        <p className="text-white/50 text-lg animate-fade-in-up-delay-1">
                            {subjectChapters.length} chapters • Select a chapter to begin studying
                        </p>
                    </div>
                )}
            </header>

            {/* English Filter Controls Section */}
            {isEnglish && (
                <section className="relative z-10 container-app max-w-5xl mx-auto mb-6">
                    <div className="bg-[#1a1815]/90 border border-[#2a2620] rounded-xl p-4 sm:p-5 space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                            {/* Filter Group 1: Book Selection */}
                            <div className="space-y-2">
                                <div className="text-xs font-medium text-[#a69e90]">Book</div>
                                <div className="flex flex-wrap gap-2">
                                    {[
                                      { id: 'all', label: 'All Books', count: subjectChapters.length },
                                      { id: 'Flamingo', label: 'Flamingo', count: flamingoCount },
                                      { id: 'Vistas', label: 'Vistas', count: vistasCount },
                                    ].map((opt) => {
                                      const active = (bookFilter || 'all').toLowerCase() === opt.id.toLowerCase();
                                      return (
                                        <button
                                          key={opt.id}
                                          id={`filter-book-${opt.id.toLowerCase()}`}
                                          type="button"
                                          onClick={() => updateFilters({ book: opt.id })}
                                          className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors inline-flex items-center gap-2 ${
                                            active
                                              ? 'bg-[#2a2620] text-[#ece7dd] border border-[#dfa44d]/40'
                                              : 'bg-[#131210] hover:bg-[#221f1b] text-[#a69e90] border border-[#2a2620]'
                                          }`}
                                        >
                                          <span>{opt.label}</span>
                                          <span className="text-xs font-mono tabular-nums text-[#a69e90]">{opt.count}</span>
                                        </button>
                                      );
                                    })}
                                </div>
                            </div>

                            {/* Filter Group 2: Category */}
                            <div className="space-y-2">
                                <div className="text-xs font-medium text-[#a69e90]">Format</div>
                                <div className="flex flex-wrap gap-2">
                                    {[
                                      { id: 'all', label: 'All', count: subjectChapters.length },
                                      { id: 'Prose', label: 'Prose', count: proseCount },
                                      { id: 'Poem', label: 'Poems', count: poemCount },
                                    ].map((opt) => {
                                      const active = (typeFilter || 'all').toLowerCase() === opt.id.toLowerCase();
                                      return (
                                        <button
                                          key={opt.id}
                                          id={`filter-type-${opt.id.toLowerCase()}`}
                                          type="button"
                                          onClick={() => updateFilters({ type: opt.id })}
                                          className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors inline-flex items-center gap-2 ${
                                            active
                                              ? 'bg-[#2a2620] text-[#ece7dd] border border-[#dfa44d]/40'
                                              : 'bg-[#131210] hover:bg-[#221f1b] text-[#a69e90] border border-[#2a2620]'
                                          }`}
                                        >
                                          <span>{opt.label}</span>
                                          <span className="text-xs font-mono tabular-nums text-[#a69e90]">{opt.count}</span>
                                        </button>
                                      );
                                    })}
                                </div>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#24201b] text-xs">
                            <div className="flex items-center gap-2 text-[#a69e90]">
                                <span className="font-mono tabular-nums text-[#ece7dd]">{filteredChapters.length}</span>
                                <span>of {subjectChapters.length} shown</span>
                                {isFiltered && (
                                    <span className="text-[#dfa44d] hidden sm:inline">
                                        · {getFilterSummaryText()}
                                    </span>
                                )}
                            </div>

                            {isFiltered && (
                                <button
                                    id="reset-english-filters"
                                    type="button"
                                    onClick={resetFilters}
                                    className="inline-flex items-center gap-1.5 text-xs text-[#dfa44d] hover:underline"
                                >
                                    <RotateCcw size={13} strokeWidth={1.6} />
                                    <span>Reset filters</span>
                                </button>
                            )}
                        </div>
                    </div>
                </section>
            )}

            {/* Chapters List */}
            <main className={`relative z-10 container-app ${isDarkThemed ? 'max-w-5xl mx-auto pb-8' : 'pb-16'}`}>
                {loading ? (
                    <div className="flex justify-center items-center py-20">
                        <div className="w-7 h-7 border-2 border-[#2a2620] border-t-[#dfa44d] rounded-full animate-spin"></div>
                    </div>
                ) : isEnglish ? (
                    <div className="space-y-2.5">
                        {bookFilter?.toLowerCase() === 'vistas' && typeFilter?.toLowerCase() === 'poem' ? (
                            <div className="bg-[#1a1815] border border-[#2a2620] rounded-xl p-6 sm:p-8 text-center max-w-lg mx-auto my-6">
                                <div className="w-10 h-10 rounded-lg bg-[#221f1b] border border-[#2e2922] flex items-center justify-center text-[#dfa44d] mx-auto mb-3">
                                    <Info size={18} strokeWidth={1.6} />
                                </div>
                                <h3 className="text-lg font-medium text-[#ece7dd] mb-2" style={{ fontFamily: "'Lora', Georgia, serif" }}>
                                    No Poetry in Vistas
                                </h3>
                                <p className="text-[#a69e90] text-sm leading-relaxed mb-5">
                                    Vistas contains 6 prose stories. All 5 prescribed poems live in Flamingo.
                                </p>
                                <div className="flex flex-wrap items-center justify-center gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() => updateFilters({ book: 'Flamingo', type: 'Poem' })}
                                        className="px-3.5 py-2 rounded-lg bg-[#2a2620] border border-[#dfa44d]/40 text-[#ece7dd] text-xs font-medium inline-flex items-center gap-2"
                                    >
                                        <Feather size={14} strokeWidth={1.6} />
                                        <span>Flamingo Poems ({poemCount})</span>
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => updateFilters({ book: 'Vistas', type: 'Prose' })}
                                        className="px-3.5 py-2 rounded-lg bg-[#131210] border border-[#2a2620] text-[#a69e90] text-xs font-medium inline-flex items-center gap-2"
                                    >
                                        <BookOpen size={14} strokeWidth={1.6} />
                                        <span>Vistas Stories ({vistasCount})</span>
                                    </button>
                                </div>
                            </div>
                        ) : filteredChapters.length === 0 ? (
                            <div className="bg-[#1a1815] border border-[#2a2620] rounded-xl p-8 text-center max-w-md mx-auto my-6">
                                <h3 className="text-base font-medium text-[#ece7dd] mb-1">No matching chapters</h3>
                                <p className="text-[#a69e90] text-sm mb-4">Adjust your book or format filter to see texts</p>
                                <button
                                    type="button"
                                    onClick={resetFilters}
                                    className="px-3.5 py-2 rounded-lg bg-[#221f1b] border border-[#2e2922] text-[#ece7dd] text-xs font-medium inline-flex items-center gap-1.5"
                                >
                                    <RotateCcw size={13} strokeWidth={1.6} />
                                    <span>Reset filters</span>
                                </button>
                            </div>
                        ) : (
                            filteredChapters.map((chapter) => {
                                const isPoem = chapter.type?.toLowerCase() === 'poem';

                                return (
                                    <Link
                                        key={chapter.id}
                                        to={`/subjects/english/chapters/${chapter.id}/notes`}
                                        className="group block bg-[#1a1815]/90 hover:bg-[#1f1c18]/95 border border-[#2a2620] hover:border-[#dfa44d]/40 rounded-xl px-4 py-4 sm:px-5 sm:py-4 transition-colors"
                                    >
                                        <div className="flex items-center justify-between gap-4">
                                            <div className="flex items-center gap-3.5 flex-1 min-w-0">
                                                <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-[#221f1b] border border-[#2e2922] flex items-center justify-center text-[#dfa44d]">
                                                    {isPoem ? (
                                                        <Feather size={18} strokeWidth={1.6} />
                                                    ) : (
                                                        <BookOpen size={18} strokeWidth={1.6} />
                                                    )}
                                                </div>

                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 text-xs text-[#a69e90] mb-0.5">
                                                        <span>{chapter.book}</span>
                                                        <span>·</span>
                                                        <span>{chapter.type}</span>
                                                        {chapter.author && (
                                                            <>
                                                                <span className="hidden sm:inline">·</span>
                                                                <span className="hidden sm:inline text-[#a69e90] truncate">{chapter.author}</span>
                                                            </>
                                                        )}
                                                    </div>

                                                    <h3
                                                        className="text-base sm:text-lg font-medium text-[#ece7dd] group-hover:text-[#dfa44d] transition-colors truncate"
                                                        style={{ fontFamily: "'Lora', Georgia, serif" }}
                                                    >
                                                        {chapter.name}
                                                    </h3>
                                                    {chapter.author && (
                                                        <p className="text-xs text-[#a69e90] sm:hidden truncate mt-0.5">{chapter.author}</p>
                                                    )}
                                                </div>
                                            </div>

                                            <div className="flex items-center gap-3 flex-shrink-0">
                                                {chapter.weightage && (
                                                    <span className="text-xs font-mono tabular-nums text-[#a69e90] hidden sm:inline">
                                                        {chapter.weightage}
                                                    </span>
                                                )}
                                                <ArrowRight size={16} strokeWidth={1.6} className="text-[#a69e90] group-hover:text-[#dfa44d] transition-colors" />
                                            </div>
                                        </div>
                                    </Link>
                                );
                            })
                        )}
                    </div>
                ) : isPhysics ? (
                    <div className="space-y-3">
                        {subjectChapters.map((chapter, index) => {
                            const isGuidedLive = chapter.id === 'electric-charges';
                            const notesTo = isGuidedLive
                                ? `/subjects/physics/chapters/${chapter.id}/notes`
                                : `/subjects/physics/chapters/${chapter.id}`;

                            return (
                                <div
                                    key={chapter.id}
                                    className={`group rounded-2xl border p-5 sm:p-6 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                                        isGuidedLive
                                            ? 'bg-[#1b1814]/95 border-[#dfa44d]/45 hover:border-[#dfa44d]'
                                            : 'bg-[#1a1815]/85 border-[#2a2620] hover:border-[#3c362e]'
                                    }`}
                                >
                                    <Link to={notesTo} className="flex items-start sm:items-center gap-4 flex-1 min-w-0">
                                        <div
                                            className={`w-11 h-11 rounded-xl border flex items-center justify-center font-mono text-sm font-semibold shrink-0 ${
                                                isGuidedLive
                                                    ? 'bg-[#dfa44d]/15 border-[#dfa44d]/40 text-[#dfa44d]'
                                                    : 'bg-[#221f1b] border-[#2e2922] text-[#a69e90]'
                                            }`}
                                        >
                                            {index + 1}
                                        </div>

                                        <div className="min-w-0">
                                            <div className="flex items-center gap-2 flex-wrap mb-1">
                                                {isGuidedLive ? (
                                                    <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-[#dfa44d]/15 border border-[#dfa44d]/35 text-[#dfa44d]">
                                                        3-Level Guided Studio · Live
                                                    </span>
                                                ) : (
                                                    <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#221f1b] text-[#a69e90]">
                                                        Chapter Notes
                                                    </span>
                                                )}
                                                <span className="text-[11px] font-mono text-[#a69e90]">
                                                    {chapter.weightage}% weightage · {chapter.difficulty}
                                                </span>
                                            </div>
                                            <h3
                                                className="text-base sm:text-lg font-medium text-[#ece7dd] group-hover:text-[#dfa44d] transition-colors truncate"
                                                style={{ fontFamily: "'Lora', Georgia, serif" }}
                                            >
                                                {chapter.name}
                                            </h3>
                                        </div>
                                    </Link>

                                    <div className="flex items-center gap-2.5 shrink-0 self-end sm:self-center">
                                        {isGuidedLive && (
                                            <Link
                                                to={`/subjects/physics/chapters/${chapter.id}/practice`}
                                                className="px-3.5 py-2 rounded-xl bg-[#221f1b] hover:bg-[#2a2620] border border-[#2e2922] text-xs font-semibold text-[#ece7dd] transition-colors"
                                            >
                                                Practice Drills
                                            </Link>
                                        )}
                                        <Link
                                            to={notesTo}
                                            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold transition-colors ${
                                                isGuidedLive
                                                    ? 'bg-[#dfa44d] text-[#17120b] hover:bg-[#e7b261]'
                                                    : 'bg-[#221f1b] text-[#ece7dd] border border-[#2e2922] hover:border-[#dfa44d]/40'
                                            }`}
                                        >
                                            <span>{isGuidedLive ? 'Open Guided Studio' : 'Open Chapter'}</span>
                                            <ArrowRight size={14} />
                                        </Link>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    // Default layout for other subjects (Physics, Chemistry, Maths, PE, Biology)
                    <div className="space-y-3">
                        {subjectChapters.map((chapter, index) => {
                            const difficulty = difficultyConfig[chapter.difficulty?.toLowerCase()] || difficultyConfig.medium;

                            return (
                                <Link
                                    key={chapter.id}
                                    to={['mathematics', 'chemistry'].includes(subjectId)
                                        ? `/subjects/${subjectId}/chapters/${chapter.id}/notes`
                                        : `/subjects/${subjectId}/chapters/${chapter.id}`
                                    }
                                    className="group block bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl p-5 
                         hover:bg-white/10 hover:border-white/20 transition-all duration-300
                         animate-fade-in-up"
                                    style={{
                                        animationDelay: `${index * 0.05}s`,
                                        opacity: 0
                                    }}
                                >
                                    <div className="flex items-center gap-5">
                                        {/* Chapter Number */}
                                        <div className={`
                    flex-shrink-0 w-12 h-12 rounded-xl bg-gradient-to-br ${gradient.primary}
                    flex items-center justify-center text-white font-bold opacity-80
                    group-hover:opacity-100 group-hover:scale-105 transition-all duration-300
                  `}>
                                            {index + 1}
                                        </div>

                                        {/* Chapter Info */}
                                        <div className="flex-1 min-w-0">
                                            <h3 className="text-white font-medium text-lg truncate group-hover:text-white/90 transition-colors">
                                                {chapter.name}
                                            </h3>
                                            <div className="flex items-center gap-3 mt-1">
                                                {/* Weightage */}
                                                <span className={`text-sm ${gradient.accent}`}>
                                                    {chapter.weightage}% weightage
                                                </span>

                                                {/* Difficulty */}
                                                <span className={`text-xs px-2 py-0.5 rounded ${difficulty.bg} ${difficulty.color} ${difficulty.border} border`}>
                                                    {chapter.difficulty}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Arrow */}
                                        <svg
                                            className="w-5 h-5 text-white/30 group-hover:text-white/70 group-hover:translate-x-1 transition-all duration-300"
                                            fill="none"
                                            viewBox="0 0 24 24"
                                            stroke="currentColor"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                                        </svg>
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                )}

                {/* Legend (For non-themed subjects) */}
                {!isDarkThemed && (
                    <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-sm text-white/40">
                        <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${difficultyConfig.easy.bg}`}></span>
                            <span>Easy</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${difficultyConfig.medium.bg}`}></span>
                            <span>Medium</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <span className={`w-2.5 h-2.5 rounded-full ${difficultyConfig.hard.bg}`}></span>
                            <span>Hard</span>
                        </div>
                    </div>
                )}
            </main>
            {isDarkThemed && !loading && (
                <GradualBlur
                    target="page"
                    position="bottom"
                    height="6.5rem"
                    strength={1.75}
                    layers={6}
                    curve="bezier"
                    exponential
                    tint="rgba(19, 18, 16, 0.85)"
                    autoHide
                    zIndex={30}
                />
            )}
            {isEnglish && <EnglishMobileNav />}
        </div>
    );
}

export default ChapterSelectionPage;
