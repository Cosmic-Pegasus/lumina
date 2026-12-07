import React, { useState, useEffect } from 'react';
import {
  ChapterTopic,
  FormulaAndExample,
  WhatHappensIfItem,
  NumericalClue,
  NCERTGiveReasonQuestion,
  CommonSillyMistake,
  TrickyTrap,
  MixedChapterQuestion
} from '../../utils/normalizeChapterData';
import RichPhysicsText from './RichPhysicsText';
import MathDisplayBlock from './MathDisplayBlock';
import TopicDiagramViewer from './TopicDiagramViewer';
import {
  Lightbulb,
  CheckCircle2,
  AlertTriangle,
  Flame,
  ArrowRight,
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Award,
  Layers,
  HelpCircle,
  ExternalLink,
  BookOpen,
  Hash,
  Star,
  CheckSquare,
  Square,
  XCircle,
  Zap,
  Tag,
  FileText,
  AlertCircle
} from 'lucide-react';

export type StudentTargetMode = 'pass' | 'booster' | 'topper';

interface ActiveTopicCanvasProps {
  topic: ChapterTopic;
  mode: StudentTargetMode;
  isCompleted: boolean;
  onToggleComplete: (topicId: string) => void;
  onPrevTopic?: () => void;
  onNextTopic?: () => void;
  prevTopicTitle?: string | null;
  nextTopicTitle?: string | null;
  onOpenRegistry: (targetId: string) => void;
  mobileActiveLevelTab?: 'l1' | 'l2' | 'l3';
}

export const ActiveTopicCanvas: React.FC<ActiveTopicCanvasProps> = ({
  topic,
  mode,
  isCompleted,
  onToggleComplete,
  onPrevTopic,
  onNextTopic,
  prevTopicTitle,
  nextTopicTitle,
  onOpenRegistry,
  mobileActiveLevelTab = 'l1'
}) => {
  // Accordion state controlled by student target mode, but user can still expand/collapse
  const [l1Open, setL1Open] = useState(true);
  const [l2Open, setL2Open] = useState(mode === 'booster' || mode === 'topper');
  const [l3Open, setL3Open] = useState(mode === 'topper');

  // Topper filters
  const [topperFilter, setTopperFilter] = useState<'all' | 'traps' | 'mixed'>('all');

  // Sync mode changes to accordions
  useEffect(() => {
    if (mode === 'pass') {
      setL1Open(true);
      setL2Open(false);
      setL3Open(false);
    } else if (mode === 'booster') {
      setL1Open(true);
      setL2Open(true);
      setL3Open(false);
    } else if (mode === 'topper') {
      setL1Open(true);
      setL2Open(true);
      setL3Open(true);
    }
  }, [mode]);

  const l1 = topic.level_1_pass_guarantee;
  const l2 = topic.level_2_score_booster;
  const l3 = topic.level_3_topper_zone;

  const importanceBadgeColor =
    topic.board_exam_importance === 'Very High'
      ? 'bg-rose-500/15 text-rose-300 border-rose-500/30'
      : topic.board_exam_importance === 'High'
      ? 'bg-sky-500/15 text-sky-300 border-sky-500/30'
      : 'bg-slate-700/30 text-slate-300 border-slate-600/30';

  return (
    <article className="space-y-8 pb-16 animate-fade-in">
      {/* ─────────────────────────────────────────────────────────────
          TOPIC HEADER BAR
         ───────────────────────────────────────────────────────────── */}
      <header className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-7 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-xs font-bold text-slate-400">
              {topic.topic_id}
            </span>
            <span className="text-slate-600">•</span>
            <span className="font-mono text-xs text-slate-400">
              {topic.ncert_section}
            </span>
            <span className={`rounded-md border px-2 py-0.5 text-[11px] font-mono font-bold ${importanceBadgeColor}`}>
              {topic.board_exam_importance} Weightage
            </span>

            {topic.is_must_do_to_pass && (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-mono font-bold text-emerald-300 shadow-xs shadow-emerald-500/20">
                <Star className="h-3 w-3 fill-amber-400 text-amber-400" />
                <span>Must-Do to Pass</span>
              </span>
            )}
          </div>

          {/* Mark Complete Button */}
          <button
            onClick={() => onToggleComplete(topic.topic_id)}
            className={`flex items-center gap-2 rounded-xl px-3 py-1.5 text-xs font-mono font-medium transition-all ${
              isCompleted
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                : 'bg-white/5 text-slate-400 hover:text-white border border-white/10 hover:border-white/20'
            }`}
          >
            {isCompleted ? (
              <>
                <CheckSquare className="h-4 w-4 text-emerald-400" />
                <span>Mastered (Done)</span>
              </>
            ) : (
              <>
                <Square className="h-4 w-4 text-slate-500" />
                <span>Mark Completed</span>
              </>
            )}
          </button>
        </div>

        <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white tracking-tight leading-snug">
          {topic.topic_title}
        </h1>

        {/* Question Types Asked Pills */}
        {topic.question_types_asked && topic.question_types_asked.length > 0 && (
          <div className="mt-4 flex flex-wrap items-center gap-1.5 pt-3 border-t border-white/5 text-xs">
            <span className="text-slate-500 font-mono text-[11px] mr-1">CBSE Question Formats:</span>
            {topic.question_types_asked.map((qType, idx) => (
              <span
                key={idx}
                className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-[11px] text-slate-300 border border-white/5"
              >
                {qType}
              </span>
            ))}
          </div>
        )}
      </header>

      {/* ─────────────────────────────────────────────────────────────
          LEVEL 1: MUST-KNOW BASICS & BOARD ANSWERS (EMERALD)
         ───────────────────────────────────────────────────────────── */}
      <section
        id="level-1"
        className={`rounded-3xl border transition-all duration-300 ${
          l1Open
            ? 'border-emerald-500/30 bg-[#0B121C]/80 shadow-2xl'
            : 'border-white/10 bg-[#0E1522]/50'
        }`}
      >
        {/* Level 1 Accordion Header */}
        <button
          onClick={() => setL1Open(!l1Open)}
          className="w-full flex items-center justify-between p-5 sm:p-6 text-left border-b border-white/5 hover:bg-white/5 transition-colors rounded-t-3xl"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-mono font-bold text-xs">
              L1
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Level 1: Must-Know Basics &amp; Board Answers
                </h3>
                <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-mono font-bold text-emerald-400 border border-emerald-500/30">
                  Pass Guarantee (35+)
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Core definitions, CBSE diagrams, ready-to-write answers, and essential formulas
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-slate-400">
            <span className="text-xs font-mono hidden sm:inline-block">
              {l1Open ? 'Collapse' : 'Expand'}
            </span>
            {l1Open ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </div>
        </button>

        {/* Level 1 Content */}
        {l1Open && (
          <div className="p-5 sm:p-7 space-y-8">
            {/* 1. "What It Actually Means" Hero Box */}
            <div
              id="meaning-and-diagram"
              className="relative overflow-hidden rounded-2xl border border-emerald-500/30 bg-gradient-to-br from-emerald-950/30 via-[#101A28] to-[#0D1520] p-5 sm:p-6 shadow-md"
            >
              <div className="flex items-center gap-2.5 mb-2.5 font-mono text-xs font-bold text-emerald-400 uppercase tracking-wider">
                <Lightbulb className="h-4 w-4 text-amber-400" />
                <span>What It Actually Means (Zero Jargon)</span>
              </div>
              <p className="text-[17px] leading-relaxed text-slate-100 font-normal">
                <RichPhysicsText text={l1.what_it_actually_means} />
              </p>
            </div>

            {/* 2. Diagram Guide & Examiner Check Card */}
            {l1.diagram_guide && (
              <TopicDiagramViewer
                diagramGuide={l1.diagram_guide}
                topicTitle={topic.topic_title}
              />
            )}

            {/* 3. Ready-to-Write Board Answers */}
            {l1.ready_to_write_board_answers && l1.ready_to_write_board_answers.length > 0 && (
              <div id="board-answers" className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Award className="h-4 w-4 text-emerald-400" />
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400">
                      Ready-to-Write Board Answers (CBSE Topper Scripts)
                    </h4>
                  </div>
                  <span className="text-[11px] text-slate-500 font-mono">
                    Keywords in Gold Earn Marks
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {l1.ready_to_write_board_answers.map((answer, aIdx) => (
                    <div
                      key={aIdx}
                      className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6 shadow-md transition-all hover:border-white/20"
                    >
                      {/* Answer Sheet Card Header */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 mb-3 border-b border-white/5">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-white text-sm sm:text-base">
                            {answer.question_topic}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          {answer.board_paper_reference && (
                            <span className="rounded-md bg-white/5 px-2 py-0.5 text-[11px] font-mono text-slate-400 border border-white/10">
                              {answer.board_paper_reference}
                            </span>
                          )}
                          <span className="rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-xs font-mono font-bold text-emerald-300">
                            {answer.total_marks}
                          </span>
                        </div>
                      </div>

                      {/* Answer Bullet Points */}
                      <div className="space-y-2.5">
                        {answer.answer_points_to_write.map((point, pIdx) => (
                          <div
                            key={pIdx}
                            className="flex items-start justify-between gap-3 rounded-xl bg-slate-900/60 p-3 border border-white/5 text-xs sm:text-sm text-slate-200"
                          >
                            <div className="flex items-start gap-2.5 flex-1 leading-relaxed">
                              <span className="font-mono text-emerald-400 font-bold text-xs mt-0.5">
                                •
                              </span>
                              <div className="flex-1">
                                <RichPhysicsText text={point.point_text} />
                              </div>
                            </div>
                            <span className="flex-shrink-0 rounded-md bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                              {point.marks_given}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. Formulas & Quick Board Examples */}
            {l1.formulas_and_examples && l1.formulas_and_examples.length > 0 && (
              <div id="formulas-and-drills" className="space-y-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Flame className="h-4 w-4 text-cyan-400" />
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-cyan-400">
                      Formulas &amp; 3-Line Quick Board Drills
                    </h4>
                  </div>
                  <span className="text-[11px] text-slate-500 font-mono">
                    Includes Units, Dimensions &amp; Trap
                  </span>
                </div>

                <div className="space-y-6">
                  {l1.formulas_and_examples.map((item: FormulaAndExample) => (
                    <div
                      key={item.formula_id}
                      className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6 shadow-md transition-all hover:border-white/20"
                    >
                      {/* Formula Header & Cross-links */}
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                        <div className="flex items-center gap-2">
                          <span className="rounded-md bg-cyan-500/15 border border-cyan-500/30 px-2 py-0.5 text-xs font-mono font-bold text-cyan-300">
                            {item.formula_id}
                          </span>
                          <h5 className="text-base font-bold text-white tracking-tight">
                            {item.formula_name}
                          </h5>
                        </div>

                        {/* Interactive Clickable Related Links Pills */}
                        {item.related_links && item.related_links.length > 0 && (
                          <div className="flex items-center gap-1.5">
                            <span className="text-[10px] font-mono text-slate-500">Links:</span>
                            {item.related_links.map((link) => (
                              <button
                                key={link}
                                onClick={() => onOpenRegistry(link)}
                                className="inline-flex items-center gap-1 rounded-md bg-purple-500/15 border border-purple-500/30 px-2 py-0.5 font-mono text-xs font-bold text-purple-300 hover:bg-purple-500/25 hover:border-purple-500/50 transition-all cursor-pointer"
                                title={`Open ${link} Quick-Reference Drawer`}
                              >
                                <span>{link}</span>
                                <ExternalLink className="h-2.5 w-2.5" />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Display KaTeX Formula */}
                      <MathDisplayBlock latex={item.formula_latex} />

                      {/* 3-Chip Metadata Grid */}
                      <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div className="rounded-xl border border-white/5 bg-slate-900/70 p-3 text-xs">
                          <span className="font-mono text-[10px] font-bold text-slate-400 block mb-1 uppercase tracking-wider">
                            SI Unit &amp; Symbols
                          </span>
                          <div className="text-slate-200 text-xs">
                            <RichPhysicsText text={item.symbol_meanings_and_si_unit} />
                          </div>
                        </div>

                        <div className="rounded-xl border border-white/5 bg-slate-900/70 p-3 text-xs">
                          <span className="font-mono text-[10px] font-bold text-slate-400 block mb-1 uppercase tracking-wider">
                            Dimensional Formula
                          </span>
                          <div className="text-slate-200 font-mono text-xs">
                            <RichPhysicsText text={item.dimensional_formula} />
                          </div>
                        </div>

                        <div className="rounded-xl border border-white/5 bg-slate-900/70 p-3 text-xs">
                          <span className="font-mono text-[10px] font-bold text-slate-400 block mb-1 uppercase tracking-wider">
                            Scalar/Vector &amp; Direction
                          </span>
                          <div className="text-slate-200 text-xs">
                            <RichPhysicsText text={item.scalar_or_vector_and_direction} />
                          </div>
                        </div>
                      </div>

                      {/* Bottom Half: The 3-Line Quick Board Example */}
                      {item.quick_board_example && (
                        <div className="mt-4 rounded-xl border border-white/10 bg-slate-950/80 p-4 space-y-2.5 text-xs sm:text-sm">
                          {/* Line 1 (Sky Blue): Real Board Question */}
                          <div className="flex items-start gap-2 text-sky-200">
                            <span className="font-mono text-[11px] font-bold text-sky-400 flex-shrink-0 mt-0.5">
                              [PYQ]:
                            </span>
                            <div className="flex-1">
                              <RichPhysicsText text={item.quick_board_example.real_board_question} />
                              <span className="ml-2 font-mono text-[11px] text-sky-400/80">
                                ({item.quick_board_example.asked_in_year})
                              </span>
                            </div>
                          </div>

                          {/* Line 2 (Rose Red Warning): Watch Out For This Trap */}
                          <div className="flex items-start gap-2 rounded-lg bg-rose-500/10 border border-rose-500/25 p-2.5 text-rose-200">
                            <AlertCircle className="h-4 w-4 text-rose-400 flex-shrink-0 mt-0.5" />
                            <div>
                              <span className="font-bold text-rose-300 mr-1 text-xs">
                                Watch Out For This Trap:
                              </span>
                              <RichPhysicsText text={item.quick_board_example.watch_out_for_this_trap} />
                            </div>
                          </div>

                          {/* Line 3 (Emerald Solution): 1-Line Solution */}
                          <div className="flex items-start gap-2 rounded-lg bg-emerald-500/10 border border-emerald-500/25 p-2.5 text-emerald-200">
                            <CheckCircle2 className="h-4 w-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                            <div className="flex-1 overflow-x-auto">
                              <span className="font-bold text-emerald-300 mr-1 text-xs block mb-1">
                                1-Line Board Solution:
                              </span>
                              <MathDisplayBlock
                                latex={item.quick_board_example.one_line_solution_latex}
                                copyable={false}
                                className="my-1 p-2 bg-transparent border-0"
                              />
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* ─────────────────────────────────────────────────────────────
          LEVEL 2: NUMERICALS & "GIVE REASON" QUESTIONS (SKY BLUE)
         ───────────────────────────────────────────────────────────── */}
      <section
        id="level-2"
        className={`rounded-3xl border transition-all duration-300 ${
          l2Open
            ? 'border-sky-500/30 bg-[#0A1220]/80 shadow-2xl'
            : 'border-white/10 bg-[#0E1522]/50'
        }`}
      >
        {/* Level 2 Accordion Header */}
        <button
          onClick={() => setL2Open(!l2Open)}
          className="w-full flex items-center justify-between p-5 sm:p-6 text-left border-b border-white/5 hover:bg-white/5 transition-colors rounded-t-3xl"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-sky-500/15 text-sky-400 border border-sky-500/30 font-mono font-bold text-xs">
              L2
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Level 2: Numericals &amp; "Give Reason" Questions
                </h3>
                <span className="rounded-full bg-sky-500/15 px-2 py-0.5 text-[10px] font-mono font-bold text-sky-400 border border-sky-500/30">
                  Score Booster (55+)
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                "What Happens If" variation table, numerical clues, NCERT lines &amp; silly mistake audits
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-slate-400">
            <span className="text-xs font-mono hidden sm:inline-block">
              {l2Open ? 'Collapse' : 'Expand'}
            </span>
            {l2Open ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </div>
        </button>

        {/* Level 2 Content */}
        {l2Open && (
          <div className="p-5 sm:p-7 space-y-8">
            {/* 1. "What Happens If..." Changes Table */}
            {l2.what_happens_if_table && l2.what_happens_if_table.length > 0 && (
              <div id="what-if-table" className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Layers className="h-4 w-4 text-sky-400" />
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-sky-400">
                      "What Happens If..." Variable Variation Analysis
                    </h4>
                  </div>
                  <span className="text-[11px] text-slate-500 font-mono">
                    Frequently Tested in CBSE 1M &amp; 2M
                  </span>
                </div>

                {/* Desktop 4-Column Table (Hidden on small mobile) */}
                <div className="hidden sm:block overflow-x-auto rounded-2xl border border-white/10 bg-[#111827]">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="border-b border-white/10 bg-slate-900/80 font-mono text-[11px] uppercase tracking-wider text-slate-400">
                      <tr>
                        <th className="p-4 font-semibold">What is Changed</th>
                        <th className="p-4 font-semibold">What Stays Same</th>
                        <th className="p-4 font-semibold">What Happens to Answer</th>
                        <th className="p-4 font-semibold">1-Line Math Reason</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {l2.what_happens_if_table.map((row: WhatHappensIfItem, rIdx: number) => (
                        <tr key={rIdx} className="hover:bg-white/5 transition-colors">
                          <td className="p-4 font-medium text-white max-w-xs leading-relaxed">
                            <RichPhysicsText text={row.what_is_changed} />
                          </td>
                          <td className="p-4 text-slate-300 max-w-xs leading-relaxed">
                            <RichPhysicsText text={row.what_stays_same} />
                          </td>
                          <td className="p-4 text-emerald-300 font-medium max-w-xs leading-relaxed">
                            <RichPhysicsText text={row.what_happens_to_answer} />
                          </td>
                          <td className="p-4 text-cyan-300 font-mono overflow-x-auto max-w-sm">
                            <MathDisplayBlock
                              latex={row.simple_math_reason_latex}
                              copyable={false}
                              className="my-0 p-2 bg-transparent border-0"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Mobile Stacked Cards (<640px) */}
                <div className="block sm:hidden space-y-3">
                  {l2.what_happens_if_table.map((row: WhatHappensIfItem, rIdx: number) => (
                    <div
                      key={rIdx}
                      className="rounded-2xl border border-white/10 bg-[#111827] p-4 space-y-2.5 text-xs shadow-md"
                    >
                      <div>
                        <span className="font-mono text-[10px] uppercase font-bold text-slate-400 block">
                          What is Changed:
                        </span>
                        <div className="text-white font-semibold mt-0.5">
                          <RichPhysicsText text={row.what_is_changed} />
                        </div>
                      </div>

                      <div>
                        <span className="font-mono text-[10px] uppercase font-bold text-slate-400 block">
                          What Stays Same:
                        </span>
                        <div className="text-slate-300 mt-0.5">
                          <RichPhysicsText text={row.what_stays_same} />
                        </div>
                      </div>

                      <div className="rounded-lg bg-emerald-500/10 border border-emerald-500/20 p-2.5">
                        <span className="font-mono text-[10px] uppercase font-bold text-emerald-400 block">
                          What Happens to Answer:
                        </span>
                        <div className="text-emerald-200 font-semibold mt-0.5">
                          <RichPhysicsText text={row.what_happens_to_answer} />
                        </div>
                      </div>

                      <div>
                        <span className="font-mono text-[10px] uppercase font-bold text-cyan-400 block mb-1">
                          1-Line Math Reason:
                        </span>
                        <MathDisplayBlock
                          latex={row.simple_math_reason_latex}
                          copyable={false}
                          className="my-0 p-2"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 2. Numerical Clues Decoder */}
            {l2.numerical_clues && l2.numerical_clues.length > 0 && (
              <div id="numerical-clues" className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <HelpCircle className="h-4 w-4 text-sky-400" />
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-sky-400">
                      Numerical Clues Decoder (Exam Language $\rightarrow$ Formula Setup)
                    </h4>
                  </div>
                  <span className="text-[11px] text-slate-500 font-mono">
                    Instant Formula Triggers
                  </span>
                </div>

                <div className="space-y-3">
                  {l2.numerical_clues.map((clue: NumericalClue, cIdx: number) => (
                    <div
                      key={cIdx}
                      className="rounded-2xl border border-white/10 bg-[#111827] p-4 sm:p-5 shadow-md flex flex-col md:flex-row items-stretch gap-4"
                    >
                      {/* Left: When the Question Says This */}
                      <div className="flex-1 rounded-xl bg-slate-900/80 border border-white/5 p-4 flex flex-col justify-between">
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="font-mono text-[11px] font-bold text-sky-400 uppercase">
                              When Question Says:
                            </span>
                            {clue.asked_in_year && (
                              <span className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-400 border border-white/10">
                                {clue.asked_in_year}
                              </span>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm font-medium text-white italic leading-relaxed">
                            <RichPhysicsText text={clue.when_question_says_this} />
                          </p>
                        </div>
                      </div>

                      {/* Right: Do This Immediately */}
                      <div className="flex-1 rounded-xl bg-sky-950/20 border border-sky-500/20 p-4">
                        <span className="font-mono text-[11px] font-bold text-emerald-400 uppercase block mb-1.5">
                          Do This Immediately:
                        </span>
                        <div className="text-xs sm:text-sm text-slate-200">
                          <MathDisplayBlock
                            latex={clue.what_it_means_and_formula_to_use_latex}
                            className="my-1 p-2 bg-transparent border-0"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 3. Direct NCERT Lines Asked as "Give Reason" */}
            {l2.ncert_give_reason_questions && l2.ncert_give_reason_questions.length > 0 && (
              <div id="ncert-give-reason" className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BookOpen className="h-4 w-4 text-amber-400" />
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-amber-400">
                      Direct NCERT Lines Asked as "Give Reason" (2M &amp; 3M)
                    </h4>
                  </div>
                  <span className="text-[11px] text-slate-500 font-mono">
                    Official NCERT Textbook Source
                  </span>
                </div>

                <div className="space-y-4">
                  {l2.ncert_give_reason_questions.map((item: NCERTGiveReasonQuestion, qIdx: number) => (
                    <div
                      key={qIdx}
                      className="rounded-2xl border border-white/10 bg-[#111827] p-5 sm:p-6 shadow-md space-y-4"
                    >
                      {/* Top Quote Ribbon */}
                      <div className="rounded-xl border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs text-amber-200">
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <span className="font-mono text-[10px] font-bold uppercase text-amber-300">
                            Exact NCERT Textbook Line:
                          </span>
                          <span className="rounded-md bg-amber-500/20 px-2 py-0.5 font-mono text-[10px] font-bold text-amber-300 border border-amber-500/40">
                            {item.ncert_page}
                          </span>
                        </div>
                        <p className="italic leading-relaxed">
                          "{item.exact_ncert_line}"
                        </p>
                      </div>

                      {/* Middle Question Prompt */}
                      <div>
                        <span className="font-mono text-[11px] font-bold text-slate-400 uppercase block mb-1">
                          How Boards Ask It:
                        </span>
                        <h5 className="text-sm sm:text-base font-bold text-white leading-snug">
                          <RichPhysicsText text={item.how_boards_ask_it} />
                        </h5>
                      </div>

                      {/* Bottom Answer Script */}
                      <div className="space-y-2 pt-2 border-t border-white/5">
                        <span className="font-mono text-[11px] font-bold text-emerald-400 uppercase block">
                          Answer Script to Write in Exam:
                        </span>
                        {item.answer_to_write_in_exam.map((ans, aIdx) => (
                          <div
                            key={aIdx}
                            className="flex items-start justify-between gap-3 rounded-xl bg-slate-900/60 p-3 border border-white/5 text-xs sm:text-sm text-slate-200"
                          >
                            <div className="flex items-start gap-2 flex-1 leading-relaxed">
                              <span className="font-mono text-emerald-400 font-bold text-xs">
                                {aIdx + 1}.
                              </span>
                              <div className="flex-1">
                                <RichPhysicsText text={ans.point_text} />
                              </div>
                            </div>
                            <span className="flex-shrink-0 rounded-md bg-emerald-500/20 border border-emerald-500/30 px-2 py-0.5 font-mono text-[11px] font-bold text-emerald-300">
                              {ans.marks_given}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* 4. Common Silly Mistakes Audit */}
            {l2.common_silly_mistakes && l2.common_silly_mistakes.length > 0 && (
              <div id="silly-mistakes" className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="h-4 w-4 text-rose-400" />
                    <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-rose-400">
                      Common Silly Mistakes Audit (Save 5–8 Marks)
                    </h4>
                  </div>
                  <span className="text-[11px] text-slate-500 font-mono">
                    Red (Trap) vs Green (Fix)
                  </span>
                </div>

                <div className="space-y-3">
                  {l2.common_silly_mistakes.map((mistake: CommonSillyMistake, mIdx: number) => (
                    <div
                      key={mIdx}
                      className="rounded-2xl border border-white/10 bg-[#111827] p-5 shadow-md space-y-3"
                    >
                      <h5 className="text-sm font-bold text-white flex items-center gap-2">
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-500/20 text-rose-300 text-xs font-mono">
                          !
                        </span>
                        <span>{mistake.mistake_name}</span>
                      </h5>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {/* Red Left: What Students Do Wrong */}
                        <div className="rounded-xl border border-rose-500/25 bg-rose-500/10 p-3.5 text-xs text-rose-200">
                          <span className="font-mono text-[10px] font-bold uppercase text-rose-300 block mb-1">
                            ❌ What Students Do Wrong:
                          </span>
                          <p className="leading-relaxed">
                            <RichPhysicsText text={mistake.what_students_do_wrong} />
                          </p>
                        </div>

                        {/* Green Right: What To Do Instead */}
                        <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-3.5 text-xs text-emerald-200">
                          <span className="font-mono text-[10px] font-bold uppercase text-emerald-300 block mb-1">
                            ✅ What To Do Instead:
                          </span>
                          <p className="leading-relaxed">
                            <RichPhysicsText text={mistake.what_to_do_instead} />
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      {/* ─────────────────────────────────────────────────────────────
          LEVEL 3: TRICKY MCQS & TOPPER TRAPS (AMBER/PURPLE)
         ───────────────────────────────────────────────────────────── */}
      <section
        id="level-3"
        className={`rounded-3xl border transition-all duration-300 ${
          l3Open
            ? 'border-purple-500/30 bg-[#0F0E1F]/80 shadow-2xl'
            : 'border-white/10 bg-[#0E1522]/50'
        }`}
      >
        {/* Level 3 Accordion Header */}
        <button
          onClick={() => setL3Open(!l3Open)}
          className="w-full flex items-center justify-between p-5 sm:p-6 text-left border-b border-white/5 hover:bg-white/5 transition-colors rounded-t-3xl"
        >
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-purple-500/15 text-purple-400 border border-purple-500/30 font-mono font-bold text-xs">
              L3
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Level 3: Tricky MCQs &amp; Topper Traps
                </h3>
                <span className="rounded-full bg-purple-500/15 px-2 py-0.5 text-[10px] font-mono font-bold text-purple-400 border border-purple-500/30">
                  Topper Zone (70/70)
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                Assertion-Reason traps, Points to Ponder nuances &amp; multi-chapter coupling questions
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-slate-400">
            <span className="text-xs font-mono hidden sm:inline-block">
              {l3Open ? 'Collapse' : 'Expand'}
            </span>
            {l3Open ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
          </div>
        </button>

        {/* Level 3 Content */}
        {l3Open && (
          <div className="p-5 sm:p-7 space-y-8">
            {/* Quick Filter Bar for Topper Mode */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/5">
              <span className="text-xs font-mono text-slate-400">Filter Level 3 Content:</span>
              <div className="flex gap-1.5">
                <button
                  onClick={() => setTopperFilter('all')}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                    topperFilter === 'all'
                      ? 'bg-purple-500 text-slate-950 font-bold'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  All (Traps + Mixed)
                </button>
                <button
                  onClick={() => setTopperFilter('traps')}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                    topperFilter === 'traps'
                      ? 'bg-purple-500 text-slate-950 font-bold'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  A&amp;R Traps Only
                </button>
                <button
                  onClick={() => setTopperFilter('mixed')}
                  className={`rounded-lg px-3 py-1 text-xs font-medium transition-colors ${
                    topperFilter === 'mixed'
                      ? 'bg-purple-500 text-slate-950 font-bold'
                      : 'bg-white/5 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  Mixed Chapters Only
                </button>
              </div>
            </div>

            {/* 1. Tricky MCQ & Assertion-Reason Traps */}
            {(topperFilter === 'all' || topperFilter === 'traps') &&
              l3.tricky_mcq_and_ar_traps &&
              l3.tricky_mcq_and_ar_traps.length > 0 && (
                <div id="topper-traps" className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Zap className="h-4 w-4 text-purple-400" />
                      <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-purple-400">
                        Tricky MCQ &amp; Assertion-Reason Traps
                      </h4>
                    </div>
                    <span className="text-[11px] text-slate-500 font-mono">
                      NCERT Points to Ponder Nuances
                    </span>
                  </div>

                  <div className="space-y-4">
                    {l3.tricky_mcq_and_ar_traps.map((trap: TrickyTrap) => (
                      <div
                        key={trap.trap_number}
                        className="rounded-2xl border border-purple-500/20 bg-[#121124] p-5 sm:p-6 shadow-md space-y-3.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-md bg-purple-500/15 border border-purple-500/30 px-2 py-0.5 font-mono text-xs font-bold text-purple-300">
                            Trap #{trap.trap_number}
                          </span>
                          {trap.source_reference && (
                            <span className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-400 border border-white/10">
                              {trap.source_reference}
                            </span>
                          )}
                        </div>

                        {/* Wrong Belief */}
                        <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs sm:text-sm text-rose-200">
                          <div className="flex items-center gap-1.5 font-bold uppercase text-rose-300 text-[11px] mb-1">
                            <XCircle className="h-4 w-4" />
                            <span>Wrong Belief (The Trap):</span>
                          </div>
                          <p className="leading-relaxed">
                            <RichPhysicsText text={trap.wrong_belief_the_trap} />
                          </p>
                        </div>

                        {/* What is Actually True */}
                        <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3.5 text-xs sm:text-sm text-emerald-200">
                          <div className="flex items-center gap-1.5 font-bold uppercase text-emerald-300 text-[11px] mb-1">
                            <CheckCircle2 className="h-4 w-4" />
                            <span>What is Actually True:</span>
                          </div>
                          <p className="leading-relaxed">
                            <RichPhysicsText text={trap.what_is_actually_true} />
                          </p>
                        </div>

                        {/* Where this law stops working */}
                        {trap.where_this_law_stops_working && (
                          <div className="rounded-lg bg-slate-900/60 p-2.5 text-xs text-slate-400 border border-white/5">
                            <span className="font-semibold text-slate-300 mr-1 font-mono text-[11px]">
                              Scope / Limit:
                            </span>
                            <RichPhysicsText text={trap.where_this_law_stops_working} />
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

            {/* 2. How Boards Mix This With Other Chapters */}
            {(topperFilter === 'all' || topperFilter === 'mixed') &&
              l3.mixed_chapter_questions &&
              l3.mixed_chapter_questions.length > 0 && (
                <div id="mixed-chapter-coupling" className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Layers className="h-4 w-4 text-purple-400" />
                      <h4 className="text-xs font-mono font-bold uppercase tracking-wider text-purple-400">
                        How Boards Mix This With Other Chapters (Coupled Questions)
                      </h4>
                    </div>
                    <span className="text-[11px] text-slate-500 font-mono">
                      High Difficulty Multi-Concept Problems
                    </span>
                  </div>

                  <div className="space-y-4">
                    {l3.mixed_chapter_questions.map((mixed: MixedChapterQuestion, mIdx: number) => (
                      <div
                        key={mIdx}
                        className="rounded-2xl border border-white/10 bg-[#121124] p-5 sm:p-6 shadow-md space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="rounded-lg bg-purple-500/15 border border-purple-500/30 px-2.5 py-1 text-xs font-bold text-purple-300">
                            {mixed.mixed_with_chapter_or_topic}
                          </span>

                          {mixed.asked_in_board_exam && (
                            <div className="flex flex-wrap gap-1">
                              {mixed.asked_in_board_exam.map((code, cIdx) => (
                                <span
                                  key={cIdx}
                                  className="rounded-md bg-white/5 px-2 py-0.5 font-mono text-[10px] text-slate-400 border border-white/10"
                                >
                                  {code}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        <div>
                          <span className="font-mono text-[11px] font-bold text-slate-400 uppercase block mb-1">
                            Step-by-Step Board Solution:
                          </span>
                          <MathDisplayBlock latex={mixed.how_to_solve_step_by_step_latex} />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
          </div>
        )}
      </section>

      {/* ─────────────────────────────────────────────────────────────
          PREV / NEXT TOPIC BOTTOM NAVIGATION
         ───────────────────────────────────────────────────────────── */}
      <nav aria-label="Topic pagination" className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
        {onPrevTopic ? (
          <button
            onClick={onPrevTopic}
            className="w-full sm:w-auto flex items-center gap-3 rounded-2xl border border-white/10 bg-[#111827] px-5 py-3 text-left hover:border-white/20 transition-all hover:-translate-x-1"
          >
            <ArrowLeft className="h-5 w-5 text-cyan-400 flex-shrink-0" />
            <div className="min-w-0">
              <span className="font-mono text-[11px] text-slate-400 block">Previous Topic</span>
              <span className="text-sm font-semibold text-white truncate block max-w-xs">
                {prevTopicTitle || 'Previous'}
              </span>
            </div>
          </button>
        ) : (
          <div />
        )}

        {onNextTopic ? (
          <button
            onClick={onNextTopic}
            className="w-full sm:w-auto flex items-center justify-end gap-3 rounded-2xl border border-white/10 bg-[#111827] px-5 py-3 text-right hover:border-white/20 transition-all hover:translate-x-1"
          >
            <div className="min-w-0">
              <span className="font-mono text-[11px] text-slate-400 block">Next Topic</span>
              <span className="text-sm font-semibold text-white truncate block max-w-xs">
                {nextTopicTitle || 'Next'}
              </span>
            </div>
            <ArrowRight className="h-5 w-5 text-cyan-400 flex-shrink-0" />
          </button>
        ) : (
          <div />
        )}
      </nav>
    </article>
  );
};

export default ActiveTopicCanvas;
