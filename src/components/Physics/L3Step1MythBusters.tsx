import React, { useState } from 'react';
import { ChapterTopic } from '../../utils/normalizeChapterData';
import RichMathText from './RichMathText';
import {
  AlertOctagon,
  Sparkles,
  Zap,
  Eye,
  EyeOff,
  HelpCircle,
  ChevronLeft,
  ChevronRight,
  Ban
} from 'lucide-react';

interface L3Step1MythBustersProps {
  topic: ChapterTopic;
}

export const L3Step1MythBusters: React.FC<L3Step1MythBustersProps> = ({ topic }) => {
  const traps = topic.level_3_topper_zone.tricky_mcq_and_ar_traps || [];
  const [selectedIdx, setSelectedIdx] = useState(0);

  // Track revealed truths
  const [revealed, setRevealed] = useState<Record<number, boolean>>({});

  const toggleReveal = (idx: number) => {
    setRevealed((prev) => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  if (traps.length === 0) {
    return (
      <div className="rounded-2xl border border-white/[0.08] bg-[#11131A] p-8 text-center text-[#8E929F] max-w-5xl mx-auto">
        <HelpCircle className="h-8 w-8 mx-auto mb-2 text-amber-400/60" />
        <p className="font-sans text-sm">
          No edge-case assertion-reason traps for this topic. Proceed to the next step.
        </p>
      </div>
    );
  }

  const currentTrap = traps[selectedIdx] || traps[0];
  const isRevealed = !!revealed[selectedIdx];

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.06] pb-4">
        <div>
          <span className="font-mono text-xs font-bold text-amber-400 uppercase tracking-wider block mb-1">
            Step 3.1 · Myth vs. Physics Truth (A&amp;R Trap Buster)
          </span>
          <h2 className="font-serif text-3xl sm:text-4xl text-[#F4F4F6] font-normal tracking-tight">
            Single-Trap Deep Examination
          </h2>
        </div>

        {/* Trap Switcher */}
        <div className="flex items-center gap-1.5 bg-[#11131A] border border-white/[0.08] p-1.5 rounded-2xl self-start sm:self-auto">
          <button
            onClick={() => setSelectedIdx((p) => Math.max(0, p - 1))}
            disabled={selectedIdx === 0}
            className="px-2.5 py-1 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#D4D4D8] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>

          <span className="font-mono text-xs font-bold text-amber-400 px-2">
            Trap {selectedIdx + 1} of {traps.length}
          </span>

          <button
            onClick={() => setSelectedIdx((p) => Math.min(traps.length - 1, p + 1))}
            disabled={selectedIdx === traps.length - 1}
            className="px-2.5 py-1 rounded-xl border border-white/10 hover:border-white/20 text-xs font-mono text-[#D4D4D8] hover:text-white transition-all disabled:opacity-30 disabled:pointer-events-none"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* FULL-SPACE FOCUSED TRAP CARD */}
      <div className="w-full rounded-2xl border border-white/[0.08] bg-[#11131A] p-6 sm:p-8 shadow-[0_8px_30px_rgb(0,0,0,0.4)] space-y-6">
        {/* Header Tag */}
        <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] pb-4">
          <span className="inline-flex items-center gap-2 text-xs font-mono font-bold text-rose-400 uppercase tracking-wider">
            <AlertOctagon className="h-4 w-4" />
            <span>Trap #{currentTrap.trap_number || selectedIdx + 1}</span>
          </span>

          {currentTrap.source_reference && (
            <span className="font-mono text-xs text-[#A1A1AA] bg-white/5 border border-white/10 px-3 py-1 rounded-md">
              {currentTrap.source_reference}
            </span>
          )}
        </div>

        {/* Top Box: 🚨 The Common Wrong Belief / Trap */}
        <div className="rounded-2xl border border-rose-500/25 bg-rose-500/[0.05] p-5 sm:p-6 space-y-2">
          <span className="text-xs font-mono font-bold text-rose-400 uppercase tracking-wider block">
            🚨 The Common Wrong Belief (Board Trap)
          </span>
          <div className="text-[16px] sm:text-[17px] text-rose-100 font-medium leading-relaxed">
            <RichMathText text={currentTrap.wrong_belief_the_trap} asPoints={true} bulletColor="rose" />
          </div>
        </div>

        {/* Interactive Reveal: ⚡ What Is Actually True */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
              <Zap className="h-4 w-4" />
              <span>⚡ What Is Actually True (The Reality)</span>
            </span>

            <button
              onClick={() => toggleReveal(selectedIdx)}
              className="text-xs font-mono text-amber-400 hover:text-amber-300 flex items-center gap-1 transition-colors"
            >
              {isRevealed ? (
                <>
                  <EyeOff className="h-3.5 w-3.5" />
                  <span>Hide Reality</span>
                </>
              ) : (
                <>
                  <Eye className="h-3.5 w-3.5" />
                  <span>Tap to Test Yourself</span>
                </>
              )}
            </button>
          </div>

          {isRevealed ? (
            <div className="rounded-2xl border border-emerald-500/30 bg-[#0B0D13] p-5 sm:p-6 animate-fade-in">
              <div className="text-[15px] sm:text-[16px] text-emerald-100 leading-relaxed font-sans">
                <RichMathText
                  text={currentTrap.what_is_actually_true}
                  asPoints={true}
                  bulletColor="emerald"
                />
              </div>
            </div>
          ) : (
            <button
              onClick={() => toggleReveal(selectedIdx)}
              className="w-full py-8 rounded-2xl border border-dashed border-white/15 bg-white/[0.02] hover:bg-emerald-500/[0.05] hover:border-emerald-500/30 transition-all text-center group"
            >
              <Eye className="h-6 w-6 mx-auto mb-2 text-emerald-400/70 group-hover:scale-110 transition-transform" />
              <span className="text-xs sm:text-sm font-mono font-bold text-[#8E929F] group-hover:text-emerald-300">
                Tap to reveal the exact physical law &amp; examiner counter-proof
              </span>
            </button>
          )}
        </div>

        {/* Footer Pill: 🛑 Where This Law Stops Working */}
        {currentTrap.where_this_law_stops_working && (
          <div className="pt-4 border-t border-white/[0.06] flex items-start gap-3 text-xs sm:text-sm text-[#8E929F]">
            <Ban className="h-4 w-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="leading-relaxed">
              <span className="font-mono font-bold text-amber-300 uppercase text-[11px] mr-2">
                Boundary Condition / Law Limit:
              </span>
              <RichMathText text={currentTrap.where_this_law_stops_working} />
            </div>
          </div>
        )}

        {/* Bottom Helper Note */}
        <div className="pt-3 border-t border-white/[0.04] flex items-center justify-between text-xs font-mono text-[#8E929F]">
          <span>Assertion-Reason problems test boundary conditions rigorously</span>
          <span className="text-amber-400">
            {selectedIdx < traps.length - 1 ? 'Next Trap above →' : 'All Traps Mastered ✓'}
          </span>
        </div>
      </div>
    </div>
  );
};

export default L3Step1MythBusters;
