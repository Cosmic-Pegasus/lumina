import React, { useState } from 'react';
import { ChapterTopic } from '../../utils/normalizeChapterData';
import RichMathText from './RichMathText';
import MathDisplayBlock from './MathDisplayBlock';
import {
  Shuffle,
  Lock,
  Zap,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  HelpCircle
} from 'lucide-react';

interface L2Step1WhatIfSimulatorProps {
  topic: ChapterTopic;
}

export const L2Step1WhatIfSimulator: React.FC<L2Step1WhatIfSimulatorProps> = ({ topic }) => {
  const items = topic.level_2_score_booster.what_happens_if_table || [];
  const [selectedIdx, setSelectedIdx] = useState(0);

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-8 text-center text-[#8E929F] max-w-5xl mx-auto">
        <HelpCircle className="h-8 w-8 mx-auto mb-2 text-amber-400/60" />
        <p className="font-sans text-sm">
          No variable parameter scenarios for this topic. You can proceed to the next step.
        </p>
      </div>
    );
  }

  const activeItem = items[selectedIdx] || items[0];

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
        <div>
          <span className="font-mono text-xs font-bold text-amber-400 uppercase tracking-wider block mb-1">
            Step 2.1 · "What Happens If..." Scenario Simulator
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#F4F4F6] font-normal tracking-tight">
            Single-Scenario Focused Explorer
          </h2>
        </div>

        {/* Card Switcher Controls */}
        <div className="flex items-center gap-2 self-start sm:self-auto bg-[#11131A] border border-white/[0.08] p-1.5 rounded-2xl">
          <button
            onClick={() => setSelectedIdx((p) => Math.max(0, p - 1))}
            disabled={selectedIdx === 0}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#D4D4D8] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Prev Twist</span>
          </button>

          <span className="font-mono text-xs font-bold text-amber-400 px-2">
            Scenario {selectedIdx + 1} of {items.length}
          </span>

          <button
            onClick={() => setSelectedIdx((p) => Math.min(items.length - 1, p + 1))}
            disabled={selectedIdx === items.length - 1}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#D4D4D8] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
          >
            <span className="hidden sm:inline">Next Twist</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* FULL-SPACE FOCUSED SCENARIO CARD */}
      <div className="w-full rounded-2xl border border-white/[0.08] bg-[#11131A] p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.4)] space-y-6">
        {/* Scenario Header Question */}
        <div className="border-b border-white/[0.06] pb-5">
          <span className="text-[11px] font-mono font-bold text-amber-400 uppercase tracking-wider block mb-2">
            Board Question Variable Twist:
          </span>
          <h3 className="font-serif text-2xl sm:text-3xl text-[#F4F4F6] font-normal leading-snug">
            <RichMathText text={activeItem.what_is_changed} />
          </h3>
        </div>

        {/* 3 Outcome Blocks (Spacious, Point-Wise & Uncluttered) */}
        <div className="space-y-4">
          {/* Block 1: 🔒 What Stays Constant */}
          <div className="rounded-2xl border border-white/[0.06] bg-[#0B0D13] p-5">
            <div className="flex items-center gap-2 mb-3 text-xs font-mono font-bold text-sky-400 uppercase tracking-wider">
              <Lock className="h-4 w-4" />
              <span>What Stays Strictly Constant</span>
            </div>
            <div className="text-[15px] sm:text-[16px] text-[#D4D4D8] leading-relaxed">
              <RichMathText
                text={activeItem.what_stays_same}
                asPoints={true}
                bulletColor="sky"
              />
            </div>
          </div>

          {/* Block 2: ⚡ What Happens to the Answer */}
          <div className="rounded-2xl border border-amber-500/25 bg-amber-500/[0.06] p-5">
            <div className="flex items-center gap-2 mb-3 text-xs font-mono font-bold text-amber-300 uppercase tracking-wider">
              <Zap className="h-4 w-4 text-amber-400" />
              <span>The Exam Outcome (What Happens to the Result)</span>
            </div>
            <div className="text-[16px] sm:text-[18px] font-semibold text-amber-100 leading-snug">
              <RichMathText
                text={activeItem.what_happens_to_answer}
                asPoints={true}
                bulletColor="amber"
              />
            </div>
          </div>

          {/* Block 3: 📐 1-Line Mathematical Proof */}
          <div className="rounded-2xl border border-white/[0.06] bg-[#0B0D13] p-5">
            <div className="flex items-center gap-2 mb-3 text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider">
              <CheckCircle2 className="h-4 w-4" />
              <span>1-Line Mathematical Proof &amp; Justification</span>
            </div>
            <div className="overflow-x-auto text-center py-2">
              <MathDisplayBlock
                latex={activeItem.simple_math_reason_latex}
                caption="Rigorous Mathematical Justification"
                className="border-0 bg-transparent p-0"
              />
            </div>
          </div>
        </div>

        {/* Bottom Helper Note */}
        <div className="pt-4 border-t border-white/[0.04] flex items-center justify-between text-xs font-mono text-[#8E929F]">
          <span>Single-scenario view keeps cognitive load minimum</span>
          <span className="text-amber-400">
            {selectedIdx < items.length - 1 ? 'Use Next Twist button above →' : 'All Scenarios Mastered ✓'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default L2Step1WhatIfSimulator;
