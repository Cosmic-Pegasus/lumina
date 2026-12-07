import { useParams, Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
    ArrowLeft, BookOpen, Zap, Award, ChevronRight,
    Beaker, BarChart3, Sparkles
} from 'lucide-react';
import { subjects, chapters, chapterMarksData, defaultChapterData } from '../data/mockData';
import { hasNotesAvailable, hasGraphsAvailable } from '../utils/contentLoader';

/* ─────────────────────────────────────────────────────────────────────
   CHAPTER GATEWAY — Cinematic Dark, Award-Winning Minimalism
   
   Style: Modern Dark Cinema (glassmorphism + ambient light + fluid)
   Easing: cubic-bezier(0.16, 1, 0.3, 1) — Expo.out
   Surfaces: rgba borders, elevated glass cards, no solid blocks
   Typography: Inter (system), tight tracking, clear hierarchy
   ─────────────────────────────────────────────────────────────────── */

// Subject-aware accent system
const ACCENTS = {
    physics: {
        hue: 190,
        accent: '#06b6d4',
        accentSoft: 'rgba(6, 182, 212, 0.12)',
        accentGlow: 'rgba(6, 182, 212, 0.25)',
        accentText: '#22d3ee',
        gradient: 'linear-gradient(135deg, #0891b2, #2563eb)',
        label: 'Physics',
        orbColor: '#0891b2',
    },
    chemistry: {
        hue: 160,
        accent: '#34d399',
        accentSoft: 'rgba(52, 211, 153, 0.12)',
        accentGlow: 'rgba(52, 211, 153, 0.25)',
        accentText: '#6ee7b7',
        gradient: 'linear-gradient(135deg, #059669, #0d9488)',
        label: 'Chemistry',
        orbColor: '#059669',
    },
    mathematics: {
        hue: 330,
        accent: '#f472b6',
        accentSoft: 'rgba(244, 114, 182, 0.12)',
        accentGlow: 'rgba(244, 114, 182, 0.25)',
        accentText: '#f9a8d4',
        gradient: 'linear-gradient(135deg, #db2777, #e11d48)',
        label: 'Mathematics',
        orbColor: '#db2777',
    },
    biology: {
        hue: 140,
        accent: '#4ade80',
        accentSoft: 'rgba(74, 222, 128, 0.12)',
        accentGlow: 'rgba(74, 222, 128, 0.25)',
        accentText: '#86efac',
        gradient: 'linear-gradient(135deg, #16a34a, #65a30d)',
        label: 'Biology',
        orbColor: '#16a34a',
    },
    'physical-education': {
        hue: 40,
        accent: '#fbbf24',
        accentSoft: 'rgba(251, 191, 36, 0.12)',
        accentGlow: 'rgba(251, 191, 36, 0.25)',
        accentText: '#fcd34d',
        gradient: 'linear-gradient(135deg, #d97706, #ea580c)',
        label: 'Physical Education',
        orbColor: '#d97706',
    },
    english: {
        hue: 350,
        accent: '#fb7185',
        accentSoft: 'rgba(251, 113, 133, 0.12)',
        accentGlow: 'rgba(251, 113, 133, 0.25)',
        accentText: '#fda4af',
        gradient: 'linear-gradient(135deg, #e11d48, #7c3aed)',
        label: 'English',
        orbColor: '#e11d48',
    },
};

// Cinematic easing
const EXPO_OUT = [0.16, 1, 0.3, 1];

function ChapterMarksView() {
    const { subjectId, chapterId } = useParams();

    const subject = subjects.find(s => s.id === subjectId);
    const subjectChapters = chapters[subjectId] || [];
    const chapter = subjectChapters.find(c => c.id === chapterId);
    const notesAvailable = hasNotesAvailable(subjectId, chapterId);
    const chapterData = chapterMarksData[chapterId] || defaultChapterData;
    const a = ACCENTS[subjectId] || ACCENTS.physics;

    // Chemistry and English chapters route directly to their interactive notes & analysis
    if ((subjectId === 'chemistry' || subjectId === 'english') && notesAvailable) {
        return <Navigate to={`/subjects/${subjectId}/chapters/${chapterId}/notes`} replace />;
    }

    // 404 state
    if (!subject || !chapter) {
        return (
            <div className="min-h-screen bg-[#050506] flex items-center justify-center">
                <div className="text-center space-y-4">
                    <p className="text-white/25 text-sm tracking-wide">Chapter not found</p>
                    <Link
                        to={`/subjects/${subjectId}/chapters`}
                        className="text-white/40 hover:text-white text-xs underline underline-offset-4 transition-colors"
                    >
                        ← Back to chapters
                    </Link>
                </div>
            </div>
        );
    }

    // Difficulty badge data
    const diff = (() => {
        const d = (chapter.difficulty || '').toLowerCase();
        if (d === 'easy') return { label: 'Easy', color: '#34d399', bg: 'rgba(52,211,153,0.12)' };
        if (d === 'hard') return { label: 'Hard', color: '#f87171', bg: 'rgba(248,113,113,0.12)' };
        return { label: 'Medium', color: '#fbbf24', bg: 'rgba(251,191,36,0.12)' };
    })();

    // Weightage display — normalize string/number
    const weightageDisplay = typeof chapter.weightage === 'number'
        ? `${chapter.weightage}% weightage`
        : chapter.weightage || '';

    // Build action cards
    const actions = [];
    // Chapter 2 lives in the Lumina Chapter Studio; every entry point leads there.
    const studioBase = subjectId === 'physics' && chapterId === 'electrostatic-potential' ? '/physics/chapter-2' : null;

    if (notesAvailable) {
        const isLumina = subjectId === 'physics' && (chapterId === 'electric-charges' || chapterId === 'electrostatic-potential');
        const isCh2Adaptive = subjectId === 'physics' && chapterId === 'electrostatic-potential';
        actions.push({
            id: 'notes',
            href: studioBase || `/subjects/${subjectId}/chapters/${chapterId}/notes`,
            title: isCh2Adaptive
                ? 'Lumina Adaptive Progression System'
                : isLumina
                ? 'Lumina Revision Engine'
                : 'Study Notes',
            subtitle: isCh2Adaptive
                ? 'Connected 4-Stage Loop: Cheatbook, 16 Derivations, 12 Graphs & 75 Adaptive Questions'
                : isLumina 
                ? '72% Pareto Gameplan, CBSE Topper scripts, 3-level progressive focus & registries' 
                : 'Complete NCERT concepts, key formulas & exam strategies',
            icon: isLumina ? <Sparkles className="w-5 h-5 text-amber-300" /> : <BookOpen className="w-5 h-5" />,
            primary: true,
            tag: isCh2Adaptive ? '78% Pareto Adaptive Loop' : isLumina ? '72% Pareto Zone' : 'Recommended',
        });
    }

    // Physics-specific
    if (subjectId === 'physics') {
        actions.push({
            id: 'practice',
            href: studioBase ? `${studioBase}/practice` : `/subjects/${subjectId}/chapters/${chapterId}/practice`,
            title: 'Practice Questions',
            subtitle: 'Hand-picked problems exposing examiner traps & common errors',
            icon: <Zap className="w-5 h-5" />,
        });
        actions.push({
            id: 'derivations',
            href: studioBase ? `${studioBase}/derivations` : `/subjects/physics/chapters/${chapterId}/derivations`,
            title: 'Derivations & Proofs',
            subtitle: 'Step-by-step mathematical walkthroughs aligned to board marking',
            icon: <span className="font-mono font-bold text-sm leading-none">∫</span>,
        });
        if (hasGraphsAvailable(subjectId, chapterId)) {
            actions.push({
                id: 'graphs',
                href: studioBase ? `${studioBase}/graphs` : `/subjects/physics/chapters/${chapterId}/graphs`,
                title: 'Graph Analysis',
                subtitle: 'Graphical variations, transformations & visual traps',
                icon: <BarChart3 className="w-5 h-5" />,
            });
        }
    }

    // Mock test
    if (subjectId !== 'physical-education') {
        actions.push({
            id: 'mock',
            href: `/mocks?chapter=${chapterId}`,
            title: 'Chapter Mock Test',
            subtitle: 'Timed CBSE-format assessment to benchmark your score',
            icon: <Award className="w-5 h-5" />,
        });
    } else {
        actions.push({
            id: 'mock-pe',
            href: '/mocks',
            title: 'PE Mock Test',
            subtitle: 'Practice with CBSE Physical Education question papers',
            icon: <Award className="w-5 h-5" />,
        });
    }

    return (
        <div
            className="min-h-screen relative overflow-hidden"
            style={{
                background: 'linear-gradient(180deg, #050506 0%, #0a0a0e 40%, #050506 100%)',
                fontFamily: "'Inter', system-ui, -apple-system, sans-serif",
            }}
        >
            {/* ── AMBIENT LIGHT SYSTEM ────────────────────────── */}
            {/* Primary accent orb — slow drifting animation */}
            <motion.div
                className="absolute pointer-events-none"
                style={{
                    width: '55vw',
                    maxWidth: 600,
                    height: '55vw',
                    maxHeight: 600,
                    borderRadius: '50%',
                    background: `radial-gradient(circle, ${a.accentGlow} 0%, transparent 70%)`,
                    top: '-12%',
                    left: '-8%',
                    filter: 'blur(80px)',
                }}
                animate={{
                    x: [0, 30, 0],
                    y: [0, 20, 0],
                }}
                transition={{
                    duration: 20,
                    repeat: Infinity,
                    ease: 'linear',
                }}
            />

            {/* Secondary warm orb — bottom right for depth */}
            <motion.div
                className="absolute pointer-events-none"
                style={{
                    width: '40vw',
                    maxWidth: 450,
                    height: '40vw',
                    maxHeight: 450,
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(124,58,237,0.08) 0%, transparent 70%)',
                    bottom: '-15%',
                    right: '-10%',
                    filter: 'blur(100px)',
                }}
                animate={{
                    x: [0, -20, 0],
                    y: [0, -15, 0],
                }}
                transition={{
                    duration: 25,
                    repeat: Infinity,
                    ease: 'linear',
                }}
            />

            {/* ── NAVIGATION ─────────────────────────────────── */}
            <nav className="relative z-20 px-5 sm:px-8 py-4">
                <div className="max-w-2xl mx-auto flex items-center justify-between">
                    <Link
                        to={`/subjects/${subjectId}/chapters`}
                        className="group flex items-center gap-2.5 text-white/35 hover:text-white/80 transition-colors duration-300"
                    >
                        <div
                            className="w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-300 group-hover:scale-105"
                            style={{
                                background: 'rgba(255,255,255,0.04)',
                                border: '1px solid rgba(255,255,255,0.06)',
                                backdropFilter: 'blur(12px)',
                            }}
                        >
                            <ArrowLeft className="w-3.5 h-3.5" />
                        </div>
                        <span className="hidden sm:inline text-[13px] font-medium tracking-tight">
                            All Chapters
                        </span>
                    </Link>

                    {/* Subject pill */}
                    <div
                        className="flex items-center gap-2 px-3 py-1.5 rounded-full text-[11px] font-semibold tracking-wide uppercase"
                        style={{
                            background: a.accentSoft,
                            color: a.accentText,
                            border: `1px solid ${a.accentSoft}`,
                        }}
                    >
                        <span className="w-1.5 h-1.5 rounded-full" style={{ background: a.accent }} />
                        {a.label}
                    </div>
                </div>
            </nav>

            {/* ── HERO SECTION ────────────────────────────────── */}
            <header className="relative z-10 px-5 sm:px-8 pt-10 sm:pt-16 pb-12 sm:pb-16">
                <div className="max-w-2xl mx-auto">
                    {/* Metadata row — quiet, scannable */}
                    <motion.div
                        className="flex flex-wrap items-center gap-3 mb-6"
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, ease: EXPO_OUT }}
                    >
                        {/* Difficulty badge */}
                        <span
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold tracking-wide"
                            style={{ background: diff.bg, color: diff.color }}
                        >
                            <span
                                className="w-1.5 h-1.5 rounded-full"
                                style={{
                                    background: diff.color,
                                    boxShadow: `0 0 6px ${diff.color}`,
                                }}
                            />
                            {diff.label}
                        </span>

                        {weightageDisplay && (
                            <>
                                <span className="w-px h-3.5" style={{ background: 'rgba(255,255,255,0.08)' }} />
                                <span className="text-[11px] text-white/30 font-medium tracking-wide">
                                    {weightageDisplay}
                                </span>
                            </>
                        )}

                        {chapterData.examSnapshot?.expectedMarks && (
                            <>
                                <span className="w-px h-3.5" style={{ background: 'rgba(255,255,255,0.08)' }} />
                                <span className="text-[11px] text-white/30 font-medium tracking-wide">
                                    {chapterData.examSnapshot.expectedMarks}
                                </span>
                            </>
                        )}
                    </motion.div>

                    {/* Chapter title — cinematic scale */}
                    <motion.h1
                        className="text-[clamp(1.75rem,5vw,3.25rem)] font-extrabold text-white leading-[1.1] tracking-[-0.03em] mb-4"
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, ease: EXPO_OUT, delay: 0.05 }}
                    >
                        {chapter.name}
                    </motion.h1>

                    {/* Soft guiding subtitle */}
                    <motion.p
                        className="text-[15px] text-white/30 leading-relaxed max-w-md font-normal"
                        initial={{ opacity: 0, y: 12 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, ease: EXPO_OUT, delay: 0.1 }}
                    >
                        Choose your study path. We recommend starting with notes.
                    </motion.p>
                </div>
            </header>

            {/* ── ACTION CARDS ────────────────────────────────── */}
            <main className="relative z-10 px-5 sm:px-8 pb-24">
                <div className="max-w-2xl mx-auto space-y-3">
                    {actions.map((action, idx) => (
                        <motion.div
                            key={action.id}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{
                                delay: 0.15 + idx * 0.07,
                                duration: 0.55,
                                ease: EXPO_OUT,
                            }}
                        >
                            <Link
                                to={action.href}
                                className="group relative block rounded-2xl overflow-hidden transition-all duration-300 cursor-pointer"
                                style={{
                                    ...(action.primary ? {
                                        background: a.gradient,
                                        boxShadow: `0 8px 32px ${a.accentGlow}, 0 2px 8px rgba(0,0,0,0.3)`,
                                    } : {
                                        background: 'rgba(255,255,255,0.02)',
                                        border: '1px solid rgba(255,255,255,0.06)',
                                        backdropFilter: 'blur(12px)',
                                    }),
                                }}
                                onMouseEnter={(e) => {
                                    if (!action.primary) {
                                        e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                                        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)';
                                        e.currentTarget.style.transform = 'translateY(-1px)';
                                        e.currentTarget.style.boxShadow = `0 8px 24px rgba(0,0,0,0.2), 0 0 0 1px rgba(255,255,255,0.08)`;
                                    } else {
                                        e.currentTarget.style.transform = 'translateY(-2px)';
                                        e.currentTarget.style.boxShadow = `0 12px 40px ${a.accentGlow}, 0 4px 12px rgba(0,0,0,0.4)`;
                                    }
                                }}
                                onMouseLeave={(e) => {
                                    if (!action.primary) {
                                        e.currentTarget.style.background = 'rgba(255,255,255,0.02)';
                                        e.currentTarget.style.borderColor = 'rgba(255,255,255,0.06)';
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = 'none';
                                    } else {
                                        e.currentTarget.style.transform = 'translateY(0)';
                                        e.currentTarget.style.boxShadow = `0 8px 32px ${a.accentGlow}, 0 2px 8px rgba(0,0,0,0.3)`;
                                    }
                                }}
                            >
                                {/* Inner glass layer for primary card */}
                                {action.primary && (
                                    <div
                                        className="absolute inset-0 pointer-events-none"
                                        style={{
                                            background: 'linear-gradient(135deg, rgba(255,255,255,0.12) 0%, transparent 50%, rgba(255,255,255,0.04) 100%)',
                                        }}
                                    />
                                )}

                                <div className="relative z-10 flex items-center gap-4 sm:gap-5 p-5 sm:p-6">
                                    {/* Icon container */}
                                    <div
                                        className="w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110"
                                        style={{
                                            background: action.primary
                                                ? 'rgba(255,255,255,0.15)'
                                                : a.accentSoft,
                                            border: action.primary
                                                ? '1px solid rgba(255,255,255,0.2)'
                                                : `1px solid ${a.accentSoft}`,
                                            color: action.primary ? '#fff' : a.accentText,
                                            boxShadow: action.primary
                                                ? '0 4px 12px rgba(0,0,0,0.15)'
                                                : 'none',
                                        }}
                                    >
                                        {action.icon}
                                    </div>

                                    {/* Content */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2 mb-1">
                                            <h3
                                                className="text-[15px] sm:text-base font-bold tracking-tight"
                                                style={{
                                                    color: action.primary ? '#fff' : 'rgba(255,255,255,0.9)',
                                                }}
                                            >
                                                {action.title}
                                            </h3>
                                            {action.tag && (
                                                <span
                                                    className="px-2 py-0.5 rounded-md text-[9px] font-bold uppercase tracking-wider"
                                                    style={{
                                                        background: 'rgba(255,255,255,0.2)',
                                                        color: '#fff',
                                                    }}
                                                >
                                                    {action.tag}
                                                </span>
                                            )}
                                        </div>
                                        <p
                                            className="text-[12px] sm:text-[13px] leading-relaxed"
                                            style={{
                                                color: action.primary
                                                    ? 'rgba(255,255,255,0.7)'
                                                    : 'rgba(255,255,255,0.35)',
                                            }}
                                        >
                                            {action.subtitle}
                                        </p>
                                    </div>

                                    {/* Arrow indicator */}
                                    <div
                                        className="shrink-0 transition-all duration-300 group-hover:translate-x-1"
                                        style={{
                                            color: action.primary
                                                ? 'rgba(255,255,255,0.6)'
                                                : 'rgba(255,255,255,0.15)',
                                        }}
                                    >
                                        <ChevronRight className="w-5 h-5" />
                                    </div>
                                </div>
                            </Link>
                        </motion.div>
                    ))}
                </div>

                {/* ── KEYBOARD SHORTCUT HINT (desktop only) ──── */}
                <motion.div
                    className="max-w-2xl mx-auto mt-10 hidden sm:flex items-center justify-center gap-2"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8, duration: 0.6 }}
                >
                    <Sparkles className="w-3 h-3 text-white/15" />
                    <p className="text-[11px] text-white/15 font-medium tracking-wide">
                        Start with Study Notes for the best learning experience
                    </p>
                </motion.div>
            </main>
        </div>
    );
}

export default ChapterMarksView;
