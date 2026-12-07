import React, { useState } from 'react';
import { ChapterTopic } from '../../utils/normalizeChapterData';
import RichMathText from './RichMathText';
import {
  Brain,
  CheckCircle2,
  Award,
  Calendar,
  Sparkles,
  HelpCircle,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

interface L1Step2BoardAnswersProps {
  topic: ChapterTopic;
}

export const L1Step2BoardAnswers: React.FC<L1Step2BoardAnswersProps> = ({ topic }) => {
  const answers = topic.level_1_pass_guarantee.ready_to_write_board_answers || [];
  const [activeRecall, setActiveRecall] = useState(false);
  const [currentIdx, setCurrentIdx] = useState(0);

  // Track unlocked marks per point: key = `${qIdx}-${pIdx}`
  const [unlockedMarks, setUnlockedMarks] = useState<Record<string, boolean>>({});

  const togglePoint = (qIdx: number, pIdx: number) => {
    const key = `${qIdx}-${pIdx}`;
    setUnlockedMarks((prev) => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  if (answers.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-8 text-center text-[#8E929F] max-w-5xl mx-auto">
        <HelpCircle className="h-8 w-8 mx-auto mb-2 text-amber-400/60" />
        <p className="font-sans text-sm">
          No ready-to-write board answers listed for this topic. Proceed to the next step.
        </p>
      </div>
    );
  }

  const currentAnswer = answers[currentIdx] || answers[0];

  // Calculate marks unlocked for the currently active question
  const currentTotalMarksNumber = parseFloat(currentAnswer.total_marks.replace(/[^0-9.]/g, '')) || 2.0;
  const currentPointsCount = currentAnswer.answer_points_to_write.length;
  const stepValue = currentPointsCount > 0 ? currentTotalMarksNumber / currentPointsCount : 0.5;

  let unlockedForCurrent = 0;
  currentAnswer.answer_points_to_write.forEach((_, pIdx) => {
    if (unlockedMarks[`${currentIdx}-${pIdx}`]) {
      unlockedForCurrent += stepValue;
    }
  });

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      {/* Step Header with Active Recall & Navigation Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
        <div>
          <span className="font-mono text-xs font-bold text-amber-400 uppercase tracking-wider block mb-1">
            Step 1.2 · Ready-to-Write Board Answer Scripts
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#F4F4F6] font-normal tracking-tight">
            Single-Card Examiner View
          </h2>
        </div>

        {/* Active Recall Toggle */}
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <button
            onClick={() => setActiveRecall((prev) => !prev)}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-xl border text-xs font-mono font-medium transition-all ${
              activeRecall
                ? 'border-amber-500/50 bg-amber-500/15 text-amber-300 shadow-sm shadow-amber-500/10'
                : 'border-white/10 bg-[#11131A] text-[#A1A1AA] hover:text-white'
            }`}
          >
            <Brain className="h-3.5 w-3.5 text-amber-400" />
            <span>Active Recall: {activeRecall ? 'ON (Keywords Blurred)' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* Card Switcher Controls */}
      <div className="flex items-center justify-between bg-[#11131A] border border-white/[0.08] px-4 py-3 rounded-2xl">
        <button
          onClick={() => setCurrentIdx((p) => Math.max(0, p - 1))}
          disabled={currentIdx === 0}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#D4D4D8] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
        >
          <ChevronLeft className="h-4 w-4" />
          <span>Previous Question</span>
        </button>

        <span className="font-mono text-xs font-bold text-amber-400">
          Question {currentIdx + 1} of {answers.length}
        </span>

        <button
          onClick={() => setCurrentIdx((p) => Math.min(answers.length - 1, p + 1))}
          disabled={currentIdx === answers.length - 1}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#D4D4D8] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
        >
          <span>Next Question</span>
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

      {/* Full-Row-Width Focused Question Card */}
      <div className="w-full rounded-2xl border border-white/[0.08] bg-[#11131A] p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.4)] space-y-6">
        {/* Card Header Info */}
        <div className="border-b border-white/[0.06] pb-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 font-mono text-xs text-amber-300 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md font-bold">
                <Calendar className="h-3 w-3 text-amber-400" />
                <span>{currentAnswer.board_paper_reference}</span>
              </span>

              <span className="font-mono text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md font-bold">
                Weight: {currentAnswer.total_marks}
              </span>
            </div>

            <h3 className="font-serif text-2xl sm:text-3xl text-[#F4F4F6] font-normal leading-snug">
              {currentAnswer.question_topic}
            </h3>
          </div>

          {/* Unlocked Marks Pill */}
          <div className="flex items-center gap-2 font-mono text-xs px-3.5 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 self-start md:self-auto flex-shrink-0">
            <Award className="h-4 w-4 text-emerald-400" />
            <span>
              Marks Unlocked: {unlockedForCurrent.toFixed(1)} / {currentAnswer.total_marks}
            </span>
          </div>
        </div>

        {/* Step-Marked Answer Points (Spacious & Clean) */}
        <div className="space-y-3.5">
          <span className="text-xs font-mono font-bold text-[#8E929F] uppercase tracking-wider block">
            Exact Examiner Marking Points to Write:
          </span>

          {currentAnswer.answer_points_to_write.map((point, pIdx) => {
            const isUnlocked = !!unlockedMarks[`${currentIdx}-${pIdx}`];

            return (
              <div
                key={pIdx}
                onClick={() => togglePoint(currentIdx, pIdx)}
                className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 group ${
                  isUnlocked
                    ? 'border-emerald-500/40 bg-emerald-500/[0.06] shadow-sm shadow-emerald-500/10'
                    : 'border-white/[0.06] bg-[#0B0D13] hover:border-white/[0.12] hover:bg-[#131620]'
                }`}
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <span
                    className={`h-6 w-6 rounded-lg text-xs font-mono font-bold flex items-center justify-center flex-shrink-0 mt-0.5 transition-colors ${
                      isUnlocked
                        ? 'bg-emerald-500 text-slate-950 font-extrabold shadow-sm'
                        : 'bg-white/5 border border-white/10 text-[#8E929F] group-hover:text-white'
                    }`}
                  >
                    {pIdx + 1}
                  </span>

                  <div className="text-[15px] sm:text-[16px] text-[#D4D4D8] leading-relaxed">
                    <RichMathText
                      text={point.point_text}
                      recallMode={activeRecall}
                      bulletColor="amber"
                    />
                  </div>
                </div>

                {/* Step-Mark Badge */}
                <button
                  type="button"
                  className={`px-3 py-1.5 rounded-xl border text-xs font-mono font-bold flex items-center gap-1.5 transition-all flex-shrink-0 ${
                    isUnlocked
                      ? 'border-emerald-500/40 bg-emerald-500/20 text-emerald-300'
                      : 'border-white/10 bg-white/5 text-[#8E929F] group-hover:text-white group-hover:border-white/20'
                  }`}
                >
                  <CheckCircle2
                    className={`h-3.5 w-3.5 ${
                      isUnlocked ? 'text-emerald-400' : 'text-white/20'
                    }`}
                  />
                  <span>{point.marks_given || `+${stepValue.toFixed(1)}M`}</span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Bottom Helper Note */}
        <div className="pt-4 border-t border-white/[0.04] flex items-center justify-between text-xs font-mono text-[#8E929F]">
          <span>Tap each step to confirm your memorization</span>
          <span className="text-amber-400">
            {currentIdx < answers.length - 1 ? 'Use Next Question button above →' : 'All Board Answers Reviewed ✓'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default L1Step2BoardAnswers;
