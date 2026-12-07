import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import ArchetypeCard from './ArchetypeCard';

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

const ArchetypeViewer = ({ archetypes }) => {
    const [[page, direction], setPage] = useState([0, 0]);

    const handleNext = () => {
        if (page < archetypes.length - 1) setPage([page + 1, 1]);
    };

    const handlePrev = () => {
        if (page > 0) setPage([page - 1, -1]);
    };

    // Keyboard support
    useEffect(() => {
        const handleKeyDown = (e) => {
            if (e.key === 'ArrowRight') handleNext();
            if (e.key === 'ArrowLeft') handlePrev();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [page, archetypes.length]);

    if (!archetypes || archetypes.length === 0) return null;

    const progress = ((page + 1) / archetypes.length) * 100;

    return (
        <div className="w-full flex flex-col">
            {/* Progress bar */}
            <div className="w-full h-[3px] bg-white/[0.03] mb-6">
                <motion.div
                    className="h-full bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500 shadow-[0_0_20px_rgba(6,182,212,0.4)]"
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
                    <span>{archetypes.length}</span>
                    <span className="ml-3 text-white/30">Question Types</span>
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
                        disabled={page === archetypes.length - 1}
                        className={`w-9 h-9 rounded-lg flex items-center justify-center transition-all ${page === archetypes.length - 1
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
                        <ArchetypeCard archetype={archetypes[page]} />
                    </motion.div>
                </AnimatePresence>
            </div>
        </div>
    );
};

export default ArchetypeViewer;
