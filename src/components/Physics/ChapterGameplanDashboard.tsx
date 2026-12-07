import React, { useState } from 'react';
import {
  ChapterGameplan,
  BoardExamWritingTips,
  MustDoTopicToPass
} from '../../utils/normalizeChapterData';
import RichPhysicsText from './RichPhysicsText';
import MathDisplayBlock from './MathDisplayBlock';
import {
  Sparkles,
  Flame,
  ArrowRight,
  ChevronDown,
  ChevronUp,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Compass,
  Award,
  Zap,
  ShieldCheck,
  BookOpen
} from 'lucide-react';

interface ChapterGameplanDashboardProps {
  gameplan: ChapterGameplan;
  writingTips: BoardExamWritingTips;
  onSelectTopic: (topicId: string) => void;
}

export const ChapterGameplanDashboard: React.FC<ChapterGameplanDashboardProps> = ({
  gameplan,
  writingTips,
  onSelectTopic
}) => {
  const [expandedTopicRank, setExpandedTopicRank] = useState<number | null>(1);

  return (
    <div className="space-y-10 pb-16 animate-fade-in">
      {/* ─────────────────────────────────────────────────────────────
          1. 72% MARKS PARETO HERO BANNER
         ───────────────────────────────────────────────────────────── */}
      <section className="relative overflow-hidden rounded-3xl border border-emerald-500/30 bg-gradient-to-b from-emerald-950/20 via-[#0D1522] to-[#0A0E17] p-6 sm:p-8 shadow-2xl">
        {/* Glow ambient background */}
        <div className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

        <div className="relative z-10">
          {/* Badge */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-3 py-1 text-xs font-mono font-bold text-emerald-300 shadow-sm shadow-emerald-500/20">
              <Flame className="h-3.5 w-3.5 text-amber-400 animate-pulse" />
              <span>72.5% BOARD MARKS PARETO ZONE</span>
            </span>
            <span className="text-xs font-mono text-slate-400">CBSE Class 12 Physics Chapter 1</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Chapter Gameplan &amp; High-Yield Focus Map
          </h2>

          <p className="mt-3 text-sm sm:text-base leading-relaxed text-slate-300 max-w-3xl">
            <RichPhysicsText text={gameplan.why_these_topics_matter_most} />
          </p>

          {/* 3 Must-Do Pareto Topic Cards */}
          <div className="mt-8 grid grid-cols-1 gap-4">
            {gameplan.must_do_topics_to_pass.map((item: MustDoTopicToPass) => {
              const isExpanded = expandedTopicRank === item.rank;

              // Color accents based on rank
              const rankColor =
                item.rank === 1
                  ? 'from-emerald-500 to-teal-500 border-emerald-500/40'
                  : item.rank === 2
                  ? 'from-cyan-500 to-blue-500 border-cyan-500/40'
                  : 'from-amber-500 to-orange-500 border-amber-500/40';

              return (
                <div
                  key={item.topic_id}
                  className={`rounded-2xl border transition-all duration-300 bg-[#111827]/90 backdrop-blur-sm overflow-hidden ${
                    isExpanded
                      ? 'border-emerald-500/60 shadow-xl shadow-emerald-500/10'
                      : 'border-white/10 hover:border-white/20'
                  }`}
                >
                  {/* Card Header / Summary */}
                  <div className="p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-4 flex-1">
                      {/* Rank Badge */}
                      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 border border-white/15 text-lg font-black font-mono text-white shadow-inner">
                        #{item.rank}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                          <span className="font-mono text-xs font-bold text-emerald-400">
                            {item.topic_id}
                          </span>
                          <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 text-[11px] font-mono font-semibold text-emerald-300">
                            {item.marks_share_percent}% Board Marks
                          </span>
                        </div>
                        <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                          {item.topic_title}
                        </h3>

                        {/* Progress Bar for mark share */}
                        <div className="mt-2 flex items-center gap-3">
                          <div className="h-2 flex-1 rounded-full bg-slate-800 overflow-hidden">
                            <div
                              className={`h-full rounded-full bg-gradient-to-r ${rankColor}`}
                              style={{ width: `${Math.min(100, item.marks_share_percent * 3)}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-mono text-slate-400">
                            {item.marks_share_percent}% share
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
                      <button
                        onClick={() =>
                          setExpandedTopicRank(isExpanded ? null : item.rank)
                        }
                        className="flex items-center gap-1 rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs font-mono text-slate-300 hover:text-white hover:border-white/25 transition-all"
                      >
                        <span>{isExpanded ? 'Hide Details' : 'View PYQs'}</span>
                        {isExpanded ? (
                          <ChevronUp className="h-3.5 w-3.5" />
                        ) : (
                          <ChevronDown className="h-3.5 w-3.5" />
                        )}
                      </button>

                      <button
                        onClick={() => onSelectTopic(item.topic_id)}
                        className="flex items-center gap-1.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2 text-xs font-bold font-mono text-slate-950 shadow-md shadow-emerald-500/20 transition-all hover:translate-x-0.5"
                      >
                        <span>Jump to Topic</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Expandable Body */}
                  {isExpanded && (
                    <div className="border-t border-white/5 bg-slate-950/60 p-5 sm:p-6 space-y-4">
                      {/* How to study to pass */}
                      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs sm:text-sm text-amber-200">
                        <div className="flex items-center gap-2 font-bold uppercase tracking-wider text-amber-300 mb-1 text-[11px]">
                          <Zap className="h-3.5 w-3.5" />
                          <span>Exact Pass Strategy</span>
                        </div>
                        <p className="leading-relaxed">
                          <RichPhysicsText text={item.how_to_study_this_to_pass} />
                        </p>
                      </div>

                      {/* Past board questions */}
                      <div>
                        <span className="text-xs font-mono text-slate-400 block mb-2">
                          Recent Board Questions Asked (2023 - 2026):
                        </span>
                        <div className="space-y-1.5">
                          {item.past_board_questions.map((pyq, pIdx) => (
                            <div
                              key={pIdx}
                              className="flex items-start gap-2.5 rounded-lg border border-white/5 bg-slate-900/70 p-2.5 text-xs text-slate-300"
                            >
                              <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 mt-1.5 flex-shrink-0" />
                              <div className="flex-1">
                                <RichPhysicsText text={pyq} />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          2. INTERACTIVE FORMULA STORYLINE (HOW ALL FORMULAS CONNECT)
         ───────────────────────────────────────────────────────────── */}
      <section className="rounded-3xl border border-white/10 bg-[#0E1522] p-6 sm:p-8 shadow-xl">
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <Compass className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Formula Storyline: How Every Law &amp; Equation Connects
            </h3>
            <p className="text-xs sm:text-sm text-slate-400">
              Never memorize equations in isolation. Follow the 5-step progression from charges to Gauss's Law.
            </p>
          </div>
        </div>

        {/* Vertical Connected Timeline */}
        <div className="mt-8 relative pl-6 sm:pl-8 space-y-8 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-gradient-to-b before:from-emerald-500 before:via-cyan-500 before:to-purple-500">
          {gameplan.how_all_formulas_connect.map((step) => (
            <div key={step.step_number} className="relative group">
              {/* Timeline Node Dot */}
              <div className="absolute -left-6 sm:-left-8 top-1.5 flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full bg-slate-950 border-2 border-cyan-400 text-[11px] font-mono font-bold text-cyan-300 shadow-md shadow-cyan-500/20">
                {step.step_number}
              </div>

              {/* Node Card */}
              <div className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6 shadow-md transition-all group-hover:border-white/20">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                  <span className="font-mono text-xs font-bold text-cyan-400">
                    Step {step.step_number} of 5
                  </span>
                  <h4 className="text-base sm:text-lg font-bold text-white tracking-tight">
                    {step.step_title}
                  </h4>
                </div>

                {/* Formulas */}
                <div className="space-y-2 my-3">
                  {step.formulas_latex.map((formula, fIdx) => (
                    <MathDisplayBlock key={fIdx} latex={formula} />
                  ))}
                </div>

                {/* How it leads to next step */}
                <div className="mt-3.5 rounded-xl border border-white/5 bg-slate-950/70 p-3.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  <span className="font-semibold text-cyan-300 block mb-1">
                    How it connects to the next concept:
                  </span>
                  <RichPhysicsText text={step.how_it_leads_to_next_step} />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ─────────────────────────────────────────────────────────────
          3. CBSE OSM EXAMINER PLAYBOOK & WRITING TIPS
         ───────────────────────────────────────────────────────────── */}
      <section className="rounded-3xl border border-purple-500/30 bg-gradient-to-b from-purple-950/20 via-[#0D121F] to-[#0A0D16] p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center gap-3 mb-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              CBSE OSM Examiner Playbook &amp; Board Marking Secrets
            </h3>
            <p className="text-xs sm:text-sm text-slate-400">
              Crucial instructions from official CBSE On-Screen Marking (OSM) evaluation guidelines.
            </p>
          </div>
        </div>

        {/* 2 High-Visibility OSM Callout Cards */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
          {writingTips.cbse_marking_rules_that_save_marks.map((rule, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-purple-500/40 bg-purple-950/20 p-5 sm:p-6 shadow-lg flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-2 mb-3">
                  <span className="rounded-full bg-purple-500/20 border border-purple-500/40 px-2.5 py-0.5 text-xs font-mono font-bold text-purple-300">
                    Official CBSE Rule #{idx === 0 ? '10' : '17'}
                  </span>
                </div>
                <h4 className="text-base font-bold text-white mb-2 leading-snug">
                  {rule.rule_name}
                </h4>

                <div className="rounded-xl border border-white/10 bg-slate-950/70 p-3 text-xs text-slate-300 mb-3 italic">
                  "{rule.what_the_rule_says}"
                </div>

                <div className="text-xs sm:text-sm text-purple-200 leading-relaxed">
                  <span className="font-semibold text-white block mb-0.5">
                    How to exploit this in the exam:
                  </span>
                  <RichPhysicsText text={rule.how_to_use_this_in_exam} />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Full Marks Answer Writing Checklist */}
        <div className="mt-8 rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6">
          <h4 className="text-sm font-mono font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            <span>How to Write Board Answers for Full Marks</span>
          </h4>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {writingTips.how_to_write_answers_for_full_marks.map((tip, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 rounded-xl border border-white/5 bg-slate-900/60 p-3.5 text-xs sm:text-sm text-slate-300"
              >
                <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md bg-emerald-500/15 border border-emerald-500/30 text-[11px] font-mono font-bold text-emerald-400 mt-0.5">
                  {idx + 1}
                </span>
                <div className="leading-relaxed">
                  <RichPhysicsText text={tip} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default ChapterGameplanDashboard;
