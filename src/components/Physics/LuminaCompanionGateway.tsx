import React from 'react';
import {
  Flame,
  Zap,
  Sparkles,
  ArrowRight,
  Compass,
  BookOpen,
  LineChart,
  FileQuestion,
  ShieldCheck,
  Star
} from 'lucide-react';

export type CompanionGoal = 'pass' | 'boost' | 'topper';

interface LuminaCompanionGatewayProps {
  onSelectGoal: (goal: CompanionGoal) => void;
  onOpenVault: (tab: 'storyline' | 'derivations' | 'graphs' | 'archetypes' | 'osm') => void;
  completedCount?: number;
}

export const LuminaCompanionGateway: React.FC<LuminaCompanionGatewayProps> = ({
  onSelectGoal,
  onOpenVault,
  completedCount = 0
}) => {
  return (
    <div className="relative min-h-[90vh] flex flex-col justify-center items-center py-12 px-4 sm:px-6 animate-fade-in">
      {/* Non-intrusive radial ambient glow */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-[450px] opacity-100"
        style={{
          background:
            'radial-gradient(ellipse 80% 40% at 50% -10%, rgba(245, 158, 11, 0.08), transparent)'
        }}
      />

      <div className="relative z-10 w-full max-w-4xl mx-auto flex flex-col items-center text-center">
        {/* Lumina Companion Greeting Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/25 bg-amber-500/10 px-3.5 py-1 text-xs font-mono font-medium text-amber-300 shadow-xs shadow-amber-500/10 mb-6">
          <span className="flex h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
          <span>✦ LUMINA STUDY COMPANION · CHAPTER 01</span>
        </div>

        {/* Conversational Hero Title (Instrument Serif) */}
        <h1 className="font-serif text-3xl sm:text-5xl md:text-[54px] font-normal leading-[1.15] tracking-tight text-[#F4F4F6] max-w-3xl">
          Electric Charges &amp; Fields — Tell me where you stand right now, and I’ll guide you step by step.
        </h1>

        {/* Reassuring Subtitle */}
        <p className="mt-4 text-sm sm:text-base md:text-lg text-[#8E929F] font-sans max-w-2xl leading-relaxed">
          You don’t need to read everything at once. Pick your goal for this session and I’ll
          filter the chapter to match your exact pace.
        </p>

        {/* Progress reminder if any completed */}
        {completedCount > 0 && (
          <div className="mt-3 inline-flex items-center gap-2 rounded-lg bg-white/5 border border-white/10 px-3 py-1 text-xs font-mono text-emerald-400">
            <span>✓ {completedCount} of 8 topics completed in past sessions</span>
          </div>
        )}

        {/* 3 Interactive Goal Cards */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5 w-full text-left">
          {/* Card 1: Pass Guarantee (35+/70) */}
          <div
            onClick={() => onSelectGoal('pass')}
            className="group relative flex flex-col justify-between rounded-2xl border border-amber-500/30 bg-[#11131A] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.4)] transition-all duration-200 hover:border-amber-500/60 hover:bg-[#161923] hover:-translate-y-1 cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-mono font-bold text-amber-300">
                  <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                  <span>72.5% Marks in 3 Topics</span>
                </span>
                <span className="h-8 w-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
                  <Flame className="h-4 w-4" />
                </span>
              </div>

              <h3 className="text-lg font-bold text-[#F4F4F6] tracking-tight">
                Help Me Pass Safely
              </h3>
              <span className="font-mono text-xs font-bold text-amber-400 block mb-2">
                Target: 35+ / 70
              </span>

              <p className="text-xs sm:text-sm text-[#8E929F] group-hover:text-[#D4D4D8] leading-relaxed transition-colors">
                Feeling overwhelmed? Start here. We’ll skip the low-weightage theory and lock in
                Topics 8, 5, and 7 first—they appear in almost every board paper.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-xs font-bold font-mono text-amber-400">
              <span>Start Pareto Queue →</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Card 2: Push My Score (55+/70) */}
          <div
            onClick={() => onSelectGoal('boost')}
            className="group relative flex flex-col justify-between rounded-2xl border border-sky-500/30 bg-[#11131A] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.4)] transition-all duration-200 hover:border-sky-500/60 hover:bg-[#161923] hover:-translate-y-1 cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-500/15 border border-sky-500/30 px-2.5 py-0.5 text-[11px] font-mono font-bold text-sky-300">
                  <span>All 8 Topics · Numericals &amp; Clues</span>
                </span>
                <span className="h-8 w-8 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400 group-hover:scale-110 transition-transform">
                  <Zap className="h-4 w-4" />
                </span>
              </div>

              <h3 className="text-lg font-bold text-[#F4F4F6] tracking-tight">
                Push My Score to 55+
              </h3>
              <span className="font-mono text-xs font-bold text-sky-400 block mb-2">
                Target: 55+ / 70
              </span>

              <p className="text-xs sm:text-sm text-[#8E929F] group-hover:text-[#D4D4D8] leading-relaxed transition-colors">
                Know the basics but lose marks in numericals and "Give Reason" questions? We’ll train
                on variable twists and word-problem clues.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-xs font-bold font-mono text-sky-400">
              <span>Unlock Levels 1 &amp; 2 →</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>

          {/* Card 3: Lock In 70/70 (Topper Mode) */}
          <div
            onClick={() => onSelectGoal('topper')}
            className="group relative flex flex-col justify-between rounded-2xl border border-purple-500/30 bg-[#11131A] p-6 shadow-[0_8px_30px_rgb(0,0,0,0.4)] transition-all duration-200 hover:border-purple-500/60 hover:bg-[#161923] hover:-translate-y-1 cursor-pointer"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-purple-500/15 border border-purple-500/30 px-2.5 py-0.5 text-[11px] font-mono font-bold text-purple-300">
                  <span>Full Syllabus · Traps &amp; Edge Cases</span>
                </span>
                <span className="h-8 w-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 group-hover:scale-110 transition-transform">
                  <Sparkles className="h-4 w-4" />
                </span>
              </div>

              <h3 className="text-lg font-bold text-[#F4F4F6] tracking-tight">
                Lock In 70/70 Topper
              </h3>
              <span className="font-mono text-xs font-bold text-purple-400 block mb-2">
                Target: 70 / 70 Full Marks
              </span>

              <p className="text-xs sm:text-sm text-[#8E929F] group-hover:text-[#D4D4D8] leading-relaxed transition-colors">
                Aiming for full marks? We’ll hunt down tricky Assertion-Reason traps, NCERT Points to
                Ponder, and mixed-chapter mechanics questions.
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-white/5 flex items-center justify-between text-xs font-bold font-mono text-purple-400">
              <span>Unlock Complete Engine →</span>
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </div>
          </div>
        </div>

        {/* Bottom Companion Toolkit Bar (Subtle Glass Pills) */}
        <div className="mt-12 pt-8 border-t border-white/[0.06] w-full flex flex-col items-center">
          <span className="text-[11px] font-mono text-[#8E929F] uppercase tracking-wider mb-3">
            Quick-Access Chapter Vaults
          </span>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              onClick={() => onOpenVault('storyline')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-mono text-[#D4D4D8] hover:bg-white/[0.08] hover:border-white/20 hover:text-white transition-all cursor-pointer"
            >
              <span>🗺️ See How All Formulas Connect</span>
            </button>
            <button
              onClick={() => onOpenVault('derivations')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-mono text-[#D4D4D8] hover:bg-white/[0.08] hover:border-white/20 hover:text-white transition-all cursor-pointer"
            >
              <span>📐 7 Derivations</span>
            </button>
            <button
              onClick={() => onOpenVault('graphs')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-mono text-[#D4D4D8] hover:bg-white/[0.08] hover:border-white/20 hover:text-white transition-all cursor-pointer"
            >
              <span>📈 8 Board Graphs</span>
            </button>
            <button
              onClick={() => onOpenVault('archetypes')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-mono text-[#D4D4D8] hover:bg-white/[0.08] hover:border-white/20 hover:text-white transition-all cursor-pointer"
            >
              <span>🎯 10 Question Types</span>
            </button>
            <button
              onClick={() => onOpenVault('osm')}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 text-xs font-mono text-[#D4D4D8] hover:bg-white/[0.08] hover:border-white/20 hover:text-white transition-all cursor-pointer"
            >
              <span>🛡️ CBSE Step-Marking Rules</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LuminaCompanionGateway;
