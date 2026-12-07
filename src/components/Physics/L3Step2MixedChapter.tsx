import React, { useState } from 'react';
import { ChapterTopic } from '../../utils/normalizeChapterData';
import RichMathText from './RichMathText';
import MathDisplayBlock from './MathDisplayBlock';
import {
  Layers,
  Sparkles,
  Award,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Link2
} from 'lucide-react';

interface L3Step2MixedChapterProps {
  topic: ChapterTopic;
}

export const L3Step2MixedChapter: React.FC<L3Step2MixedChapterProps> = ({ topic }) => {
  const questions = topic.level_3_topper_zone.mixed_chapter_questions || [];
  const [selectedIdx, setSelectedIdx] = useState(0);

  if (questions.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-8 text-center text-[#8E929F] max-w-5xl mx-auto">
        <HelpCircle className="h-8 w-8 mx-auto mb-2 text-amber-400/60" />
        <p className="font-sans text-sm">
          No mixed-chapter or mechanics coupling questions for this topic. You have completed Level 3!
        </p>
      </div>
    );
  }

  const currentQ = questions[selectedIdx] || questions[0];

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
        <div>
          <span className="font-mono text-xs font-bold text-amber-400 uppercase tracking-wider block mb-1">
            Step 3.2 · Mixed-Chapter &amp; Mechanics Coupling
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#F4F4F6] font-normal tracking-tight">
            Inter-Chapter Hybrid Focus
          </h2>
        </div>

        {/* Card Switcher Controls */}
        <div className="flex items-center gap-1.5 bg-[#11131A] border border-white/[0.08] p-1.5 rounded-2xl self-start sm:self-auto">
          <button
            onClick={() => setSelectedIdx((p) => Math.max(0, p - 1))}
            disabled={selectedIdx === 0}
            className="px-2.5 py-1 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#D4D4D8] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <span className="font-mono text-xs font-bold text-amber-400 px-2">
            Hybrid {selectedIdx + 1} of {questions.length}
          </span>

          <button
            onClick={() => setSelectedIdx((p) => Math.min(questions.length - 1, p + 1))}
            disabled={selectedIdx === questions.length - 1}
            className="px-2.5 py-1 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#D4D4D8] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* FULL-SPACE FOCUSED HYBRID CARD */}
      <div className="w-full rounded-2xl border border-white/[0.08] bg-[#11131A] p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.4)] space-y-6">
        {/* Header with Topic Coupling and Years */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.06] pb-4">
          <div className="flex items-center gap-3">
            <span className="h-9 w-9 rounded-xl bg-purple-500/15 border border-purple-500/30 flex items-center justify-center text-purple-400 shrink-0">
              <Link2 className="h-5 w-5" />
            </span>
            <div>
              <span className="text-[10px] font-mono font-bold text-purple-400 uppercase tracking-wider block">
                Coupled Syllabus Area
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-normal text-[#F4F4F6]">
                {currentQ.mixed_with_chapter_or_topic}
              </h3>
            </div>
          </div>

          {/* Years Asked */}
          {currentQ.asked_in_board_exam && currentQ.asked_in_board_exam.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 self-start sm:self-auto">
              {currentQ.asked_in_board_exam.map((year, yIdx) => (
                <span
                  key={yIdx}
                  className="inline-flex items-center gap-1 font-mono text-xs text-[#A1A1AA] bg-white/5 border border-white/10 px-2.5 py-1 rounded-md"
                >
                  <Calendar className="h-3 w-3 text-amber-400/80" />
                  <span>{year}</span>
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Step-by-Step KaTeX Breakdown */}
        <div className="space-y-3">
          <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4" />
            <span>How to Solve Step-by-Step (Examiner Solution Path):</span>
          </span>

          <div className="rounded-2xl border border-white/[0.06] bg-[#0B0D13] p-5 sm:p-6 overflow-hidden">
            <MathDisplayBlock
              latex={currentQ.how_to_solve_step_by_step_latex}
              caption="Rigorous Mathematical & Physical Derivation"
              className="border-0 bg-transparent p-0"
            />
          </div>
        </div>

        {/* Bottom Helper Note */}
        <div className="pt-4 border-t border-white/[0.04] flex items-center justify-between text-xs font-mono text-[#8E929F]">
          <span>Hybrid mechanics problems usually appear in the 5-mark section</span>
          <span className="text-amber-400">
            {selectedIdx < questions.length - 1 ? 'Next Hybrid above →' : 'All Hybrids Mastered ✓'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default L3Step2MixedChapter;
