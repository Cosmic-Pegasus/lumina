import React, { useState } from 'react';
import { ChapterTopic } from '../../utils/normalizeChapterData';
import RichMathText from './RichMathText';
import {
  BookOpen,
  HelpCircle,
  CheckCircle2,
  Brain,
  ChevronLeft,
  ChevronRight,
  FileText
} from 'lucide-react';

interface L2Step3NCERTGiveReasonProps {
  topic: ChapterTopic;
}

export const L2Step3NCERTGiveReason: React.FC<L2Step3NCERTGiveReasonProps> = ({ topic }) => {
  const questions = topic.level_2_score_booster.ncert_give_reason_questions || [];
  const [selectedIdx, setSelectedIdx] = useState(0);

  // Active recall toggle
  const [activeRecall, setActiveRecall] = useState(false);

  // Clickable checkmarks per question point
  const [unlockedPoints, setUnlockedPoints] = useState<Record<string, boolean>>({});

  const togglePoint = (qIdx: number, pIdx: number) => {
    const key = `${qIdx}-${pIdx}`;
    setUnlockedPoints((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  if (questions.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-8 text-center text-[#8E929F] max-w-5xl mx-auto">
        <HelpCircle className="h-8 w-8 mx-auto mb-2 text-amber-400/60" />
        <p className="font-sans text-sm">
          No explicit NCERT "Give Reason" questions identified for this topic. Proceed to the next step.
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
            Step 2.3 · Direct NCERT "Give Reason" Explanations
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#F4F4F6] font-normal tracking-tight">
            Textbook Line → 2-Mark Board Question
          </h2>
        </div>

        {/* Controls: Active Recall & Card Switcher */}
        <div className="flex flex-wrap items-center gap-3 self-start sm:self-auto">
          <button
            onClick={() => setActiveRecall((prev) => !prev)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-mono font-medium transition-all ${
              activeRecall
                ? 'border-amber-500/50 bg-amber-500/15 text-amber-300'
                : 'border-white/10 bg-[#11131A] text-[#A1A1AA] hover:text-white'
            }`}
          >
            <Brain className="h-3.5 w-3.5 text-amber-400" />
            <span>Active Recall: {activeRecall ? 'ON' : 'OFF'}</span>
          </button>

          <div className="flex items-center gap-1.5 bg-[#11131A] border border-white/[0.08] p-1 rounded-2xl">
            <button
              onClick={() => setSelectedIdx((p) => Math.max(0, p - 1))}
              disabled={selectedIdx === 0}
              className="px-2.5 py-1 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#D4D4D8] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>

            <span className="font-mono text-xs font-bold text-amber-400 px-1.5">
              Question {selectedIdx + 1} of {questions.length}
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
      </div>

      {/* FULL-SPACE FOCUSED QUESTION CARD */}
      <div className="w-full rounded-2xl border border-white/[0.08] bg-[#11131A] p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.4)] space-y-6">
        {/* NCERT Trigger Line Card */}
        <div className="rounded-2xl border border-white/[0.06] bg-[#0B0D13] p-5 sm:p-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
              <BookOpen className="h-4 w-4 text-amber-400" />
              <span>Exact NCERT Textbook Sentence</span>
            </span>

            {currentQ.ncert_page && (
              <span className="font-mono text-xs text-[#A1A1AA] bg-white/5 border border-white/10 px-2.5 py-0.5 rounded-md">
                {currentQ.ncert_page}
              </span>
            )}
          </div>

          <blockquote className="font-serif italic text-lg sm:text-xl text-[#D4D4D8] leading-relaxed border-l-2 border-amber-500/50 pl-4 py-1">
            "<RichMathText text={currentQ.exact_ncert_line} />"
          </blockquote>
        </div>

        {/* How Boards Twist It */}
        <div className="space-y-2">
          <span className="text-xs font-mono font-bold text-sky-400 uppercase tracking-wider block">
            How CBSE Twists It into a Board Question:
          </span>
          <h3 className="font-sans text-base sm:text-lg font-semibold text-[#F4F4F6] leading-snug">
            <RichMathText text={currentQ.how_boards_ask_it} />
          </h3>
        </div>

        {/* Step-Marked Answer Points */}
        <div className="space-y-3.5 pt-2">
          <span className="text-xs font-mono font-bold text-[#8E929F] uppercase tracking-wider block">
            Ideal Answer to Write for Full Marks:
          </span>

          {currentQ.answer_to_write_in_exam.map((point, pIdx) => {
            const key = `${selectedIdx}-${pIdx}`;
            const isUnlocked = !!unlockedPoints[key];

            return (
              <div
                key={pIdx}
                onClick={() => togglePoint(selectedIdx, pIdx)}
                className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 group ${
                  isUnlocked
                    ? 'border-emerald-500/40 bg-emerald-500/[0.06]'
                    : 'border-white/[0.06] bg-[#0B0D13] hover:border-white/[0.12] hover:bg-[#131620]'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <span
                    className={`h-6 w-6 rounded-lg text-xs font-mono font-bold flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                      isUnlocked
                        ? 'bg-emerald-500 text-slate-950 font-extrabold'
                        : 'bg-white/5 border border-white/10 text-[#8E929F] group-hover:text-white'
                    }`}
                  >
                    {pIdx + 1}
                  </span>
                  <div className="text-[15px] sm:text-[16px] leading-relaxed text-[#D4D4D8]">
                    <RichMathText text={point.point_text} recallMode={activeRecall} />
                  </div>
                </div>

                <span
                  className={`font-mono text-xs px-2.5 py-1 rounded-xl border flex-shrink-0 transition-colors ${
                    isUnlocked
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40 font-bold'
                      : 'bg-white/5 text-[#A1A1AA] border-white/10'
                  }`}
                >
                  {point.marks_given || '+1.0 Mark'}
                </span>
              </div>
            );
          })}
        </div>

        {/* Bottom Helper Note */}
        <div className="pt-4 border-t border-white/[0.04] flex items-center justify-between text-xs font-mono text-[#8E929F]">
          <span>Point-wise step answers guarantee full marks on digital marking</span>
          <span className="text-amber-400">
            {selectedIdx < questions.length - 1 ? 'Use Next button above →' : 'All Give-Reasons Reviewed ✓'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default L2Step3NCERTGiveReason;
