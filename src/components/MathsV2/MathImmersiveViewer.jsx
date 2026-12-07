import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import FormulaCard from './FormulaCard';

const slideVariants = {
    enter: (direction) => ({
        x: direction > 0 ? '100%' : '-100%',
        opacity: 0,
        scale: 0.95
    }),
    center: {
        zIndex: 1,
        x: 0,
        opacity: 1,
        scale: 1
    },
    exit: (direction) => ({
        zIndex: 0,
        x: direction < 0 ? '100%' : '-100%',
        opacity: 0,
        scale: 0.95
    })
};

const quickTransition = {
    x: { type: "spring", stiffness: 300, damping: 30 },
    opacity: { duration: 0.2 },
    scale: { duration: 0.2 }
};

const swipeConfidenceThreshold = 10000;
const swipePower = (offset, velocity) => Math.abs(offset) * velocity;

const MathImmersiveViewer = ({ content, isEmbedded = false }) => {
    const [[page, direction], setPage] = useState([0, 0]);
    const navigate = useNavigate();
    const { subjectId } = useParams();

    // Map slides directly to formulas
    const slides = useMemo(() => {
        if (!content) return [];

        const contentArray = Array.isArray(content) ? content : [content];
        const allSlides = [];

        contentArray.forEach(batch => {
            const formulas = batch.formulas || [];
            formulas.forEach(formula => {
                allSlides.push(formula);
            });
        });

        return allSlides;
    }, [content]);

    // Keyboard support
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'ArrowRight') handleNext();
            if (e.key === 'ArrowLeft') handlePrev();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [page, slides.length]);

    if (!slides || slides.length === 0) return null;

    const handleNext = () => {
        if (page < slides.length - 1) setPage([page + 1, 1]);
    };

    const handlePrev = () => {
        if (page > 0) setPage([page - 1, -1]);
    };

    const progress = ((page + 1) / slides.length) * 100;

    const contentArray = Array.isArray(content) ? content : [content];
    const chapterName = contentArray[0]?.chapter || 'Mathematics';
    const unitName = contentArray[0]?.unit || 'Calculus';

    // ── EMBEDDED MODE (inside MathChapterShell) ──
    if (isEmbedded) {
        return (
            <div className="w-full flex flex-col">
                {/* Progress bar */}
                <div className="w-full h-[3px] bg-white/[0.03] mb-6">
                    <motion.div
                        className="h-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 shadow-[0_0_20px_rgba(139,92,246,0.4)]"
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
                    />
                </div>

                {/* Navigation header */}
                <div className="flex items-center justify-between mb-6 px-1">
                    <div className="text-white/40 text-sm font-medium">
                        <span className="text-white font-bold">{page + 1}</span>
                        <span className="mx-1.5 text-white/20">/</span>
                        <span>{slides.length}</span>
                        <span className="ml-3 text-white/30">Formulas</span>
                    </div>
                    <div className="flex items-center gap-1.5 bg-white/[0.02] border border-white/[0.05] p-1 rounded-xl">
                        <button
                            onClick={handlePrev}
                            disabled={page === 0}
                            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${page === 0
                                ? 'text-white/10 cursor-not-allowed'
                                : 'text-white/60 hover:bg-white/[0.08] hover:text-white'
                            }`}
                        >
                            <ChevronLeft className="w-4 h-4" />
                        </button>
                        <button
                            onClick={handleNext}
                            disabled={page === slides.length - 1}
                            className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${page === slides.length - 1
                                ? 'text-white/10 cursor-not-allowed'
                                : 'text-white/60 hover:bg-white/[0.08] hover:text-white'
                            }`}
                        >
                            <ChevronRight className="w-4 h-4" />
                        </button>
                    </div>
                </div>

                {/* Slides */}
                <div className="relative w-full">
                    <AnimatePresence initial={false} custom={direction} mode="wait">
                        <motion.div
                            key={page}
                            custom={direction}
                            variants={slideVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={quickTransition}
                            className="w-full origin-center"
                            drag="x"
                            dragConstraints={{ left: 0, right: 0 }}
                            dragElastic={1}
                            onDragEnd={(e, { offset, velocity }) => {
                                const swipe = swipePower(offset.x, velocity.x);
                                if (swipe < -swipeConfidenceThreshold) {
                                    handleNext();
                                } else if (swipe > swipeConfidenceThreshold) {
                                    handlePrev();
                                }
                            }}
                        >
                            <FormulaCard formula={slides[page]} />
                        </motion.div>
                    </AnimatePresence>
                </div>
            </div>
        );
    }

    // ── STANDALONE MODE (full page, with own background & header) ──
    return (
        <div className="w-full relative min-h-screen flex flex-col bg-[#050510] overflow-x-hidden dark-katex">
            {/* Animated Background */}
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
                        background: 'linear-gradient(135deg, #12062e 0%, #1a0a3e 20%, #0e0620 40%, #200e3d 60%, #150930 80%, #0e0620 100%)',
                        backgroundSize: '300% 300%',
                        animation: 'meshBgShift 20s ease-in-out infinite',
                    }}></div>
                <div className="absolute top-[-15%] left-[-10%] w-[70vw] h-[70vw] max-w-[900px] max-h-[900px] rounded-full"
                    style={{ background: 'radial-gradient(circle at center, rgba(139,92,246,0.25) 0%, rgba(139,92,246,0) 65%)', animation: 'orbFloat1 22s ease-in-out infinite' }}></div>
                <div className="absolute bottom-[-20%] right-[-15%] w-[65vw] h-[65vw] max-w-[850px] max-h-[850px] rounded-full"
                    style={{ background: 'radial-gradient(circle at center, rgba(217,70,239,0.20) 0%, rgba(217,70,239,0) 65%)', animation: 'orbFloat2 26s ease-in-out infinite' }}></div>
                <div className="absolute top-[25%] left-[35%] w-[55vw] h-[55vw] max-w-[700px] max-h-[700px] rounded-full"
                    style={{ background: 'radial-gradient(circle at center, rgba(244,114,182,0.15) 0%, rgba(244,114,182,0) 65%)', animation: 'orbFloat3 18s ease-in-out infinite' }}></div>
                <div className="absolute inset-0 opacity-[0.035]" style={{ backgroundImage: 'radial-gradient(circle, rgba(168,85,247,0.8) 1px, transparent 1px)', backgroundSize: '24px 24px' }}></div>
            </div>

            {/* Progress Bar */}
            <div className="fixed top-0 left-0 w-full h-[3px] bg-white/[0.03] z-50">
                <motion.div
                    className="h-full bg-gradient-to-r from-violet-500 via-purple-500 to-fuchsia-500 shadow-[0_0_20px_rgba(139,92,246,0.4)]"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.5, ease: [0.25, 0.46, 0.45, 0.94] }}
                />
            </div>

            {/* Header Navigation */}
            <div className="relative z-40 pt-16 sm:pt-20 pb-4 px-4 sm:px-10 lg:px-16 flex items-center justify-between">
                <div className="flex items-center gap-4 min-w-0">
                    <button
                        onClick={() => navigate(`/subjects/${subjectId}/chapters`)}
                        className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center hover:bg-white/[0.08] transition-colors shrink-0"
                    >
                        <ArrowLeft className="w-4 h-4 text-white/60" />
                    </button>
                    <div className="min-w-0">
                        <h1 className="text-white font-bold text-lg sm:text-xl lg:text-2xl truncate tracking-tight">{chapterName}</h1>
                        <p className="text-white/30 text-xs font-medium tracking-wide mt-0.5 uppercase">{unitName}</p>
                    </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 bg-white/[0.02] border border-white/[0.05] p-1.5 rounded-2xl">
                    <button
                        onClick={handlePrev}
                        disabled={page === 0}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 ${page === 0
                            ? 'text-white/10 cursor-not-allowed'
                            : 'text-white/60 hover:bg-white/[0.08] hover:text-white'
                        }`}
                    >
                        <ChevronLeft className="w-5 h-5" />
                    </button>
                    <div className="px-3 min-w-[70px] text-center">
                        <span className="text-white font-bold text-sm tabular-nums">{page + 1}</span>
                        <span className="text-white/20 text-xs mx-1">/</span>
                        <span className="text-white/40 text-sm tabular-nums">{slides.length}</span>
                    </div>
                    <button
                        onClick={handleNext}
                        disabled={page === slides.length - 1}
                        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-200 ${page === slides.length - 1
                            ? 'text-white/10 cursor-not-allowed'
                            : 'text-white/60 hover:bg-white/[0.08] hover:text-white'
                        }`}
                    >
                        <ChevronRight className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <main className="flex-1 w-full relative z-10 px-4 sm:px-10 lg:px-16 pt-8 pb-32">
                <div className="relative w-full h-full">
                    <AnimatePresence initial={false} custom={direction} mode="wait">
                        <motion.div
                            key={page}
                            custom={direction}
                            variants={slideVariants}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={quickTransition}
                            className="w-full origin-center"
                            drag="x"
                            dragConstraints={{ left: 0, right: 0 }}
                            dragElastic={1}
                            onDragEnd={(e, { offset, velocity }) => {
                                const swipe = swipePower(offset.x, velocity.x);
                                if (swipe < -swipeConfidenceThreshold) {
                                    handleNext();
                                } else if (swipe > swipeConfidenceThreshold) {
                                    handlePrev();
                                }
                            }}
                        >
                            <FormulaCard formula={slides[page]} />
                        </motion.div>
                    </AnimatePresence>
                </div>
            </main>
        </div>
    );
};

export default MathImmersiveViewer;
