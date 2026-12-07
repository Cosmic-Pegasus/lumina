import React, { useState } from 'react';
import { ChapterTopic } from '../../utils/normalizeChapterData';
import RichMathText from './RichMathText';
import {
  ShieldAlert,
  XCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  ThumbsUp
} from 'lucide-react';

interface L2Step4SillyMistakesProps {
  topic: ChapterTopic;
}

export const L2Step4SillyMistakes: React.FC<L2Step4SillyMistakesProps> = ({ topic }) => {
  const mistakes = topic.level_2_score_booster.common_silly_mistakes || [];
  const [selectedIdx, setSelectedIdx] = useState(0);

  // Track student acknowledged shields
  const [shielded, setShielded] = useState<Record<number, boolean>>({});

  const toggleShield = (idx: number) => {
    setShielded((prev) => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  if (mistakes.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-8 text-center text-[#8E929F] max-w-5xl mx-auto">
        <HelpCircle className="h-8 w-8 mx-auto mb-2 text-amber-400/60" />
        <p className="font-sans text-sm">
          No common silly mistakes identified for this topic. Proceed to the next step.
        </p>
      </div>
    );
  }

  const currentMistake = mistakes[selectedIdx] || mistakes[0];
  const isShielded = !!shielded[selectedIdx];

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
        <div>
          <span className="font-mono text-xs font-bold text-amber-400 uppercase tracking-wider block mb-1">
            Step 2.4 · Silly Mistake Shield
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#F4F4F6] font-normal tracking-tight">
            Stop Bleeding Silly 0.5 &amp; 1.0 Marks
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
            Pitfall {selectedIdx + 1} of {mistakes.length}
          </span>

          <button
            onClick={() => setSelectedIdx((p) => Math.min(mistakes.length - 1, p + 1))}
            disabled={selectedIdx === mistakes.length - 1}
            className="px-2.5 py-1 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#D4D4D8] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* FULL-SPACE FOCUSED SILLY MISTAKE CARD */}
      <div className="w-full rounded-2xl border border-white/[0.08] bg-[#11131A] p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.4)] space-y-6">
        {/* Mistake Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
          <div className="flex items-center gap-3">
            <span className="h-8 w-8 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-400 text-sm font-mono font-bold flex items-center justify-center flex-shrink-0">
              !
            </span>
            <h3 className="font-serif text-2xl sm:text-3xl font-normal text-[#F4F4F6]">
              {currentMistake.mistake_name}
            </h3>
          </div>

          <button
            onClick={() => toggleShield(selectedIdx)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-mono transition-all self-start sm:self-auto ${
              isShielded
                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300 shadow-sm'
                : 'border-white/10 bg-white/5 text-[#8E929F] hover:text-white'
            }`}
          >
            <ThumbsUp className="h-3.5 w-3.5" />
            <span>{isShielded ? 'Shield Activated ✓' : 'Tap to Shield'}</span>
          </button>
        </div>

        {/* Side-by-Side Comparison with Point-Wise Sentences */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Left Card: ❌ What 90% of Students Do Wrong */}
          <div className="rounded-2xl border border-rose-500/25 bg-rose-500/[0.05] p-5 sm:p-6 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-3 text-xs font-mono font-bold text-rose-400 uppercase tracking-wider">
                <XCircle className="h-4 w-4" />
                <span>What 90% of Students Do Wrong</span>
              </div>
              <div className="text-[15px] sm:text-[16px] text-rose-100/90 leading-relaxed font-sans">
                <RichMathText
                  text={currentMistake.what_students_do_wrong}
                  asPoints={true}
                  bulletColor="rose"
                />
              </div>
            </div>
            <div className="pt-3 border-t border-rose-500/20 text-xs font-mono text-rose-300/80">
              ❌ Examiner loses patience and deducts -0.5 to -1.0 Mark
            </div>
          </div>

          {/* Right Card: ✅ The Exact Right Move */}
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.05] p-5 sm:p-6 flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center gap-2 mb-3 text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
                <CheckCircle2 className="h-4 w-4" />
                <span>The Exact Right Move</span>
              </div>
              <div className="text-[15px] sm:text-[16px] text-emerald-100 leading-relaxed font-sans">
                <RichMathText
                  text={currentMistake.what_to_do_instead}
                  asPoints={true}
                  bulletColor="emerald"
                />
              </div>
            </div>
            <div className="pt-3 border-t border-emerald-500/20 text-xs font-mono text-emerald-300/80">
              ✅ Guarantees Full Step Marks On Digital Marking
            </div>
          </div>
        </div>

        {/* Bottom Helper Note */}
        <div className="pt-4 border-t border-white/[0.04] flex items-center justify-between text-xs font-mono text-[#8E929F]">
          <span>Reviewing pitfalls prevents recurring calculation or notation errors</span>
          <span className="text-amber-400">
            {selectedIdx < mistakes.length - 1 ? 'Next Pitfall above →' : 'All Pitfalls Shielded ✓'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default L2Step4SillyMistakes;
