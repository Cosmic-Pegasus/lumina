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
import SubjectChapters from '../components/home/SubjectChapters';
import { subjects, chapters } from '../data/mockData';
import { chapterFileMap, loadChapterContent } from '../utils/contentLoader';

function ChapterSelectionPage() {
    const { subjectId } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();

    const subject = subjects.find(s => s.id === subjectId);
    const isEnglish = subjectId === 'english';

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
                                const known = chapters.mathematics.find((c) => c.id === id);
                                mathChapters.push({
                                    id,
                                    name: content.chapter_name || known?.name || id.replace(/-/g, ' ').replace(/^./, (l) => l.toUpperCase()),
                                    difficulty: content.difficulty || known?.difficulty || 'Medium',
                                    weightage: content.weightage || known?.weightage || '6-8 marks'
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
    }, [subjectChapters, bookFilter, typeFilter]);

    const isFiltered = bookFilter !== 'all' || typeFilter !== 'all';

    if (!subject) {
        return (
            <div className="min-h-screen bg-stone-950 flex items-center justify-center">
                <p className="text-white/60">Subject not found</p>
            </div>
        );
    }

    if (!isEnglish) {
        return <SubjectChapters subject={subject} chapters={subjectChapters} loading={loading} />;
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
        <div className="min-h-screen relative overflow-hidden font-sans bg-[#131210] text-[#ece7dd] pb-24 md:pb-16">
            <div className="fixed inset-0 pointer-events-none z-0 bg-[#131210]" aria-hidden="true">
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
            </div>

            {/* Navigation */}
            <nav className="relative z-10 container-app max-w-5xl mx-auto pt-6 pb-5 border-b border-[#24201b]">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Link 
                            to="/subjects/english/dashboard" 
                            className="flex items-center gap-2 text-[#a69e90] hover:text-[#ece7dd] transition-colors text-sm"
                        >
                            <ArrowLeft size={16} strokeWidth={1.6} />
                            <span>English Hub</span>
                        </Link>
                        <span className="text-[#4a4339]">/</span>
                        <span className="text-sm text-[#a69e90] hidden sm:inline">Literature</span>
                    </div>

                    <div className="flex items-center gap-4">
                        <span className="text-xs text-[#a69e90] hidden sm:inline">
                            {subjectChapters.length} texts, CBSE Class 12
                        </span>
                    </div>
                </div>
            </nav>

            {/* Header */}
            <header className="relative z-10 container-app max-w-5xl mx-auto pt-8 pb-6">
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
            </header>

            {/* English Filter Controls Section */}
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

            {/* Chapters List */}
            <main className="relative z-10 container-app max-w-5xl mx-auto pb-8">
                {loading ? (
                    <div className="flex justify-center items-center py-20">
                        <div className="w-7 h-7 border-2 border-[#2a2620] border-t-[#dfa44d] rounded-full animate-spin"></div>
                    </div>
                ) : (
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
                )}
            </main>
            {!loading && (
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
            <EnglishMobileNav />
        </div>
    );
}

export default ChapterSelectionPage;
