import React, { useState } from 'react';
import { ChapterTopic } from '../../utils/normalizeChapterData';
import RichMathText from './RichMathText';
import MathDisplayBlock from './MathDisplayBlock';
import {
  Compass,
  ArrowRight,
  Eye,
  EyeOff,
  Sparkles,
  Calendar,
  Zap,
  ChevronLeft,
  ChevronRight,
  HelpCircle
} from 'lucide-react';

interface L2Step2NumericalCluesProps {
  topic: ChapterTopic;
}

export const L2Step2NumericalClues: React.FC<L2Step2NumericalCluesProps> = ({ topic }) => {
  const clues = topic.level_2_score_booster.numerical_clues || [];
  const [selectedIdx, setSelectedIdx] = useState(0);

  // Reveal state for testing mode
  const [revealedClues, setRevealedClues] = useState<Record<number, boolean>>({});
  const [practiceMode, setPracticeMode] = useState(false);

  const toggleReveal = (idx: number) => {
    setRevealedClues((prev) => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  if (clues.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-8 text-center text-[#8E929F] max-w-5xl mx-auto">
        <HelpCircle className="h-8 w-8 mx-auto mb-2 text-amber-400/60" />
        <p className="font-sans text-sm">
          No numerical word-problem clues listed for this topic. Proceed to the next step.
        </p>
      </div>
    );
  }

  const currentClue = clues[selectedIdx] || clues[0];
  const isRevealed = !practiceMode || !!revealedClues[selectedIdx];

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
        <div>
          <span className="font-mono text-xs font-bold text-amber-400 uppercase tracking-wider block mb-1">
            Step 2.2 · Numerical Clue Decoder
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#F4F4F6] font-normal tracking-tight">
            See This in Question → Do This First
          </h2>
        </div>

        {/* Practice Mode & Card Switcher Controls */}
        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          <button
            onClick={() => {
              setPracticeMode(!practiceMode);
            }}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-mono font-medium transition-all ${
              practiceMode
                ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                : 'border-white/10 bg-[#11131A] text-[#A1A1AA] hover:text-white'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span>Self-Test: {practiceMode ? 'ON' : 'OFF'}</span>
          </button>

          {/* Switcher */}
          <div className="flex items-center gap-1.5 bg-[#11131A] border border-white/[0.08] p-1 rounded-2xl">
            <button
              onClick={() => setSelectedIdx((p) => Math.max(0, p - 1))}
              disabled={selectedIdx === 0}
              className="px-2.5 py-1 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#D4D4D8] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>

            <span className="font-mono text-xs font-bold text-amber-400 px-1.5">
              Clue {selectedIdx + 1} of {clues.length}
            </span>

            <button
              onClick={() => setSelectedIdx((p) => Math.min(clues.length - 1, p + 1))}
              disabled={selectedIdx === clues.length - 1}
              className="px-2.5 py-1 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#D4D4D8] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* FULL-SPACE FOCUSED CLUE CARD */}
      <div className="w-full rounded-2xl border border-white/[0.08] bg-[#11131A] p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.4)] space-y-6">
        {/* Top Section: When Board Paper Says This */}
        <div className="border-b border-white/[0.06] pb-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <Compass className="h-4 w-4" />
              <span>When the Board Paper Says:</span>
            </span>

            {currentClue.asked_in_year && (
              <span className="inline-flex items-center gap-1 font-mono text-xs text-[#A1A1AA] bg-white/5 border border-white/10 px-2.5 py-1 rounded-md">
                <Calendar className="h-3 w-3 text-amber-400/80" />
                <span>{currentClue.asked_in_year}</span>
              </span>
            )}
          </div>

          <p className="font-serif italic text-2xl sm:text-3xl text-[#F4F4F6] leading-snug">
            "{currentClue.when_question_says_this}"
          </p>
        </div>

        {/* Bottom Section: Your Immediate First Move */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <Zap className="h-4 w-4" />
              <span>Your Immediate Mathematical Move:</span>
            </span>

            {practiceMode && (
              <button
                onClick={() => toggleReveal(selectedIdx)}
                className="text-xs font-mono text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
              >
                {isRevealed ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    <span>Hide Move</span>
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    <span>Reveal First Move</span>
                  </>
                )}
              </button>
            )}
          </div>

          {isRevealed ? (
            <div className="rounded-2xl border border-emerald-500/25 bg-[#0B0D13] p-5 sm:p-6 animate-fade-in overflow-hidden">
              <MathDisplayBlock
                latex={currentClue.what_it_means_and_formula_to_use_latex}
                caption="Immediate Equation Setup"
                className="border-0 bg-transparent p-0"
              />
            </div>
          ) : (
            <button
              onClick={() => toggleReveal(selectedIdx)}
              className="w-full py-10 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] hover:bg-amber-500/[0.05] hover:border-amber-500/30 transition-all text-center group"
            >
              <Eye className="h-6 w-6 mx-auto mb-2 text-amber-400/70 group-hover:scale-110 transition-transform" />
              <span className="text-sm font-mono font-bold text-[#8E929F] group-hover:text-amber-300">
                Tap to reveal immediate equation and formula substitution
              </span>
            </button>
          )}
        </div>

        {/* Bottom Helper Note */}
        <div className="pt-4 border-t border-white/[0.04] flex items-center justify-between text-xs font-mono text-[#8E929F]">
          <span>Single-card clue decoding eliminates visual clutter</span>
          <span className="text-amber-400">
            {selectedIdx < clues.length - 1 ? 'Use Next button above →' : 'All Clues Reviewed ✓'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default L2Step2NumericalClues;
