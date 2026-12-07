import React from 'react';
import { BoardExamWritingTips } from '../../utils/normalizeChapterData';
import RichPhysicsText from './RichPhysicsText';
import {
  ShieldCheck,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  Award,
  HelpCircle,
  Lightbulb,
  Zap,
  ArrowRight
} from 'lucide-react';

interface OSMRulesViewProps {
  tips: BoardExamWritingTips;
  onJumpToGameplan: () => void;
}

export const OSMRulesView: React.FC<OSMRulesViewProps> = ({ tips, onJumpToGameplan }) => {
  return (
    <div className="space-y-8 pb-16 animate-fade-in">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl border border-purple-500/30 bg-gradient-to-br from-purple-950/30 via-[#0E121E] to-[#0A0D16] p-6 sm:p-8 shadow-2xl">
        <div className="flex flex-wrap items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/40 bg-purple-500/15 px-3 py-1 text-xs font-mono font-bold text-purple-300">
            <ShieldCheck className="h-3.5 w-3.5 text-purple-400" />
            <span>OFFICIAL CBSE SPOT EVALUATION GUIDELINES</span>
          </span>
          <span className="text-xs font-mono text-slate-400">Digital On-Screen Marking (OSM)</span>
        </div>

        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
          CBSE Board Exam Writing Secrets &amp; OSM Scoring Rules
        </h2>
        <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-300 max-w-3xl">
          CBSE evaluates Class 12 Physics answer scripts digitally through On-Screen Marking (OSM).
          Understanding how examiners award fractional marks and what rules protect your score can
          prevent you from losing 5–10 vital marks.
        </p>

        <button
          onClick={onJumpToGameplan}
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-purple-500 hover:bg-purple-400 px-4 py-2.5 text-xs font-bold font-mono text-slate-950 shadow-md shadow-purple-500/20 transition-all cursor-pointer"
        >
          <span>View Chapter 1 Gameplan</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </section>

      {/* The 2 Major OSM Golden Rules */}
      <section className="space-y-4">
        <h3 className="text-lg font-bold text-white flex items-center gap-2">
          <Zap className="h-4 w-4 text-amber-400" />
          <span>The Two Most Powerful Rules Every Physics Student Must Know</span>
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tips.cbse_marking_rules_that_save_marks.map((rule, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-purple-500/30 bg-[#111827] p-6 shadow-xl flex flex-col justify-between"
            >
              <div>
                <span className="rounded-md bg-purple-500/15 border border-purple-500/30 px-2 py-0.5 font-mono text-xs font-bold text-purple-300">
                  Instruction #{idx === 0 ? '10' : '17'}
                </span>
                <h4 className="text-base font-bold text-white mt-2 mb-3 leading-snug">
                  {rule.rule_name}
                </h4>

                <div className="rounded-xl border border-white/10 bg-slate-950/80 p-3.5 text-xs text-slate-300 mb-4 italic leading-relaxed">
                  "{rule.what_the_rule_says}"
                </div>

                <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs sm:text-sm text-emerald-200 leading-relaxed">
                  <span className="font-bold text-emerald-300 block mb-1 uppercase font-mono text-[11px]">
                    How To Use In Board Exam:
                  </span>
                  <RichPhysicsText text={rule.how_to_use_this_in_exam} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Master Checklist for Full Marks */}
      <section className="rounded-3xl border border-white/10 bg-[#0E1522] p-6 sm:p-8 shadow-xl">
        <h3 className="text-xl font-bold text-white tracking-tight mb-2 flex items-center gap-2.5">
          <CheckCircle2 className="h-5 w-5 text-emerald-400" />
          <span>How to Format Physics Answers for Full Marks</span>
        </h3>
        <p className="text-xs sm:text-sm text-slate-400 mb-6">
          These presentation techniques ensure evaluators scrolling through your PDF script never
          miss a single fractional mark.
        </p>

        <div className="space-y-3">
          {tips.how_to_write_answers_for_full_marks.map((tip, idx) => (
            <div
              key={idx}
              className="flex items-start gap-3.5 rounded-2xl border border-white/5 bg-[#111827] p-4 text-xs sm:text-sm text-slate-200"
            >
              <div className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-xs font-mono font-bold text-emerald-400 mt-0.5">
                {idx + 1}
              </div>
              <div className="leading-relaxed flex-1">
                <RichPhysicsText text={tip} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default OSMRulesView;
