import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  Compass,
  Eye,
  FileText,
  Flame,
  Lightbulb,
  Link2,
  Shield,
  Sparkles,
  TrendingUp,
  XCircle,
} from 'lucide-react';
import MathBlock, { InlineMathText } from './MathBlock';
import SvgBlueprintFrame from './SvgBlueprintFrame';
import { extractCorrectOptionKey, getTierMeta } from './normalizeQuestions';

const FORMAT_LABELS = {
  '1M_MCQ': '1M • MCQ',
  '1M_AR': '1M • Assertion-Reason',
  '2M_SA1': '2M • Short Answer I',
  '3M_SA2': '3M • Short Answer II',
  '4M_CASE': '4M • Case Study',
  '5M_LA': '5M • Long Answer',
};

export default function QuestionCard({
  question,
  subjectId = 'physics',
  chapterId = 'electrostatic-potential',
  isMastered = false,
  onToggleMastered,
  onSelectTopic,
  isFocusMode = false,
  stepRevealSignal = 0, // Incremented when user presses Space in Focus Mode
}) {
  // Progressive disclosure drawers — NEVER open by default
  const [showClue, setShowClue] = useState(false);
  const [showSolution, setShowSolution] = useState(false);
  const [showTwists, setShowTwists] = useState(false);

  // Interactive MCQ / AR state
  const [selectedOption, setSelectedOption] = useState(null);

  // Progressive step-by-step reveal state (used in Focus Mode or when user steps through)
  const totalSteps = question?.answer?.steps?.length || 0;
  const [revealedStepsCount, setRevealedStepsCount] = useState(
    isFocusMode ? 1 : totalSteps
  );

  // Reset card state when question changes
  useEffect(() => {
    setShowClue(false);
    setShowSolution(false);
    setShowTwists(false);
    setSelectedOption(null);
    setRevealedStepsCount(isFocusMode ? 1 : question?.answer?.steps?.length || 0);
  }, [question?.question_id, isFocusMode, question?.answer?.steps?.length]);

  // Handle Spacebar step reveal signal in Focus Mode
  useEffect(() => {
    if (!isFocusMode || stepRevealSignal === 0) return;
    if (!showSolution) {
      setShowSolution(true);
      setRevealedStepsCount(1);
    } else if (revealedStepsCount < totalSteps) {
      setRevealedStepsCount((c) => Math.min(totalSteps, c + 1));
    }
  }, [stepRevealSignal]);

  // Keep revealedStepsCount synced in List View
  useEffect(() => {
    if (!isFocusMode) {
      setRevealedStepsCount(totalSteps);
    }
  }, [isFocusMode, totalSteps]);

  const correctOptionKey = useMemo(
    () => extractCorrectOptionKey(question),
    [question]
  );

  if (!question) return null;

  const tierMeta = getTierMeta(question.student_tier);
  const isPareto = question.priority === 'MUST_DO_PARETO';
  const options = question.question_statement?.options || [];
  const subParts = question.question_statement?.sub_parts || [];
  const diagrams = question.answer?.diagrams || [];
  const questionDiagrams = diagrams.filter((d) => d.placement === 'question');
  const startDiagrams = diagrams.filter((d) => d.placement === 'start');
  const steps = question.answer?.steps || [];
  const visibleSteps = isFocusMode
    ? steps.slice(0, revealedStepsCount)
    : steps;
  const allStepsShown = revealedStepsCount >= totalSteps;

  const systemLinks = question.system_links || {};
  const derivationsBase = `/subjects/${subjectId}/chapters/${chapterId}/derivations`;
  const graphsBase = `/subjects/${subjectId}/chapters/${chapterId}/graphs`;
  const notesBase = `/subjects/${subjectId}/chapters/${chapterId}/notes`;

  const handleOptionClick = (optKey) => {
    setSelectedOption(optKey);
    if (optKey === correctOptionKey) {
      setShowSolution(true);
      if (isFocusMode) {
        setRevealedStepsCount(totalSteps);
      }
    }
  };

  const isAnswered = selectedOption !== null;
  const isSelectedWrong =
    isAnswered && correctOptionKey && selectedOption !== correctOptionKey;

  return (
    <motion.article
      layout="position"
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22 }}
      id={question.question_id}
      className={`bg-white rounded-2xl shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden ${
        isMastered
          ? 'border-2 border-emerald-400/90 ring-2 ring-emerald-500/10'
          : 'border border-slate-200/90'
      }`}
    >
      {/* ===================================================================
          A. CARD HEADER (Metadata & Clickable Foreign-Key Pills)
         =================================================================== */}
      <div className="px-5 sm:px-6 py-4 bg-slate-50/70 border-b border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
        {/* Left Row: Core Metadata Badges */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Bold Question ID Badge */}
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg bg-slate-900 text-white font-mono text-xs font-bold tracking-wide">
            {question.question_id}
          </span>

          {/* Student Tier Badge */}
          <span
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold ${tierMeta.badgeClass}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${tierMeta.dotClass}`} />
            {question.student_tier}
          </span>

          {/* Priority Badge */}
          {isPareto ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs bg-amber-50 text-amber-800 border border-amber-300 font-semibold">
              <Flame className="w-3.5 h-3.5 text-amber-600 fill-amber-500" />
              MUST-DO PARETO
            </span>
          ) : (
            <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs bg-indigo-50 text-indigo-700 border border-indigo-200 font-medium">
              {question.priority || 'HIGH YIELD'}
            </span>
          )}

          {/* Marks & Section Pill */}
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-medium bg-white text-slate-700 border border-slate-200">
            {question.total_marks}{' '}
            {question.total_marks === 1 ? 'Mark' : 'Marks'} • Sec{' '}
            {question.section || 'A'}
            {question.exam_format && (
              <span className="text-slate-400 font-mono text-[11px] ml-1.5">
                ({FORMAT_LABELS[question.exam_format] || question.exam_format})
              </span>
            )}
          </span>

          {/* Source Citation Pill */}
          {question.source_citation && (
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-100 text-slate-600 border border-slate-200/80">
              <FileText className="w-3 h-3 text-slate-500 shrink-0" />
              <span>{question.source_citation}</span>
            </span>
          )}
        </div>

        {/* Right Row: Relational System Links + Mastered Toggle */}
        <div className="flex flex-wrap items-center gap-1.5 ml-auto">
          {systemLinks.topic_id && (
            <button
              type="button"
              onClick={() => onSelectTopic?.(systemLinks.topic_id)}
              title={`Filter by ${systemLinks.topic_id}`}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 hover:bg-indigo-100 transition-colors cursor-pointer"
            >
              <span>{systemLinks.topic_id}</span>
            </button>
          )}

          {Array.isArray(systemLinks.formula_ids) &&
            systemLinks.formula_ids.map((fId) => (
              <Link
                key={fId}
                to={`${notesBase}#${fId}`}
                title={`View formula ${fId} in Cheatbook Notes`}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono font-medium bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 transition-colors"
              >
                <span>{fId}</span>
              </Link>
            ))}

          {Array.isArray(systemLinks.linked_deriv_ids) &&
            systemLinks.linked_deriv_ids.map((dId) => (
              <Link
                key={dId}
                to={`${derivationsBase}#${dId}`}
                title={`Open ${dId} in Derivation Studio`}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 transition-colors"
              >
                <Compass className="w-3 h-3" />
                <span>{dId}</span>
              </Link>
            ))}

          {Array.isArray(systemLinks.linked_graph_ids) &&
            systemLinks.linked_graph_ids.map((gId) => (
              <Link
                key={gId}
                to={`${graphsBase}#${gId}`}
                title={`Open ${gId} in Graph Lab`}
                className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-mono font-medium bg-sky-50 text-sky-700 border border-sky-200 hover:bg-sky-100 transition-colors"
              >
                <TrendingUp className="w-3 h-3" />
                <span>{gId}</span>
              </Link>
            ))}

          {/* Mastered Toggle Button */}
          <button
            type="button"
            onClick={() => onToggleMastered?.(question.question_id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all cursor-pointer ml-1 ${
              isMastered
                ? 'bg-emerald-600 text-white shadow-sm hover:bg-emerald-700'
                : 'bg-white text-slate-700 border border-slate-300 hover:border-emerald-400 hover:text-emerald-700'
            }`}
          >
            <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            <span>{isMastered ? 'Mastered' : 'Mastered'}</span>
          </button>
        </div>
      </div>

      {/* ===================================================================
          B. PROBLEM STATEMENT, QUESTION SVG & INTERACTIVE MCQ/A-R TESTER
         =================================================================== */}
      <div className="p-5 sm:p-6 space-y-4">
        {/* Question Title */}
        {question.title && (
          <h3 className="text-sm font-bold uppercase tracking-wider text-indigo-600">
            {question.title}
          </h3>
        )}

        {/* Full Question Text with Inline KaTeX */}
        <div className="text-[16px] leading-[1.65] text-slate-900 font-normal">
          <InlineMathText text={question.question_statement?.text} />
        </div>

        {/* Question SVG (placement === "question") */}
        {questionDiagrams.map((d) => (
          <SvgBlueprintFrame key={d.diagram_id} diagram={d} />
        ))}

        {/* Sub-Parts (if multi-part subjective / case question) */}
        {subParts.length > 0 && (
          <div className="space-y-2.5 pt-1">
            {subParts.map((sp, idx) => (
              <div
                key={idx}
                className="flex items-start justify-between gap-3 p-3.5 rounded-xl bg-slate-50/90 border border-slate-200/80"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md bg-indigo-100 text-indigo-800 font-mono text-xs font-bold shrink-0 mt-0.5">
                    {sp.part_label || `(${String.fromCharCode(97 + idx)})`}
                  </span>
                  <div className="text-[15px] leading-relaxed text-slate-800">
                    <InlineMathText text={sp.text} />
                  </div>
                </div>
                {sp.marks != null && (
                  <span className="shrink-0 font-mono text-xs font-semibold px-2 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                    [{sp.marks}M]
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Interactive MCQ / Assertion-Reason Tester */}
        {options.length > 0 && (
          <div className="space-y-3 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {options.map((opt) => {
                const isThisSelected = selectedOption === opt.key;
                const isThisCorrect =
                  correctOptionKey && opt.key === correctOptionKey;

                let btnStyle =
                  'bg-slate-50/70 hover:bg-slate-100/80 border-slate-200 text-slate-800';
                let badgeStyle =
                  'bg-white border border-slate-300 text-slate-700';

                if (isAnswered) {
                  if (isThisCorrect) {
                    btnStyle =
                      'bg-emerald-50 border-emerald-500 text-emerald-900 ring-1 ring-emerald-500/30';
                    badgeStyle = 'bg-emerald-600 text-white border-emerald-600';
                  } else if (isThisSelected && !isThisCorrect) {
                    btnStyle =
                      'bg-rose-50 border-rose-400 text-rose-900 ring-1 ring-rose-400/30';
                    badgeStyle = 'bg-rose-600 text-white border-rose-600';
                  } else {
                    btnStyle = 'bg-slate-50/40 border-slate-200/60 text-slate-500';
                  }
                }

                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => handleOptionClick(opt.key)}
                    className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start gap-3 cursor-pointer ${btnStyle}`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 transition-colors ${badgeStyle}`}
                    >
                      {opt.key}
                    </span>
                    <div className="flex-1 text-[15px] leading-snug pt-0.5">
                      <InlineMathText text={opt.text} />
                    </div>
                    {isAnswered && isThisCorrect && (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    )}
                    {isAnswered && isThisSelected && !isThisCorrect && (
                      <XCircle className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Trap Alert when a wrong MCQ option is clicked */}
            <AnimatePresence>
              {isSelectedWrong && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-950 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-700">
                        <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                        <span>
                          Examiner Trap Triggered! Option ({correctOptionKey}) is Correct
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowSolution(true)}
                        className="text-xs font-semibold text-indigo-700 hover:underline cursor-pointer"
                      >
                        See Full Solution →
                      </button>
                    </div>
                    {question.common_mistakes?.[0] ? (
                      <div className="text-sm space-y-1">
                        <p className="text-rose-900 font-medium">
                          <span className="font-bold">Why students miss this: </span>
                          <InlineMathText text={question.common_mistakes[0].mistake} />
                        </p>
                        {question.common_mistakes[0].correct_practice && (
                          <p className="text-emerald-800 bg-emerald-50/90 border border-emerald-200/80 px-3 py-1.5 rounded-lg text-xs font-medium">
                            <span className="font-bold">✅ Fix: </span>
                            <InlineMathText
                              text={question.common_mistakes[0].correct_practice}
                            />
                          </p>
                        )}
                      </div>
                    ) : (
                      <p className="text-sm text-rose-800">
                        Check the step-by-step CBSE solution below to see how the sign and formula work.
                      </p>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* ===================================================================
            C. THE 3-BUTTON PROGRESSIVE ACTION BAR
           =================================================================== */}
        <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center gap-2.5">
          {/* 1. 5-Second Trigger Clue */}
          <button
            type="button"
            onClick={() => setShowClue((v) => !v)}
            aria-expanded={showClue}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
              showClue
                ? 'bg-amber-500 text-white border-amber-500 shadow-sm'
                : 'bg-amber-50/80 hover:bg-amber-100/80 text-amber-900 border-amber-200'
            }`}
          >
            <Lightbulb className="w-4 h-4 shrink-0" />
            <span>💡 5-Second Trigger Clue</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                showClue ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* 2. Step-by-Step CBSE OSM Solution */}
          <button
            type="button"
            onClick={() => setShowSolution((v) => !v)}
            aria-expanded={showSolution}
            className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
              showSolution
                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                : 'bg-indigo-50/90 hover:bg-indigo-100 text-indigo-900 border-indigo-200'
            }`}
          >
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>📝 Step-by-Step CBSE OSM Solution</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                showSolution ? 'rotate-180' : ''
              }`}
            />
          </button>

          {/* 3. Board Variation Shield */}
          {question.board_variations?.length > 0 && (
            <button
              type="button"
              onClick={() => setShowTwists((v) => !v)}
              aria-expanded={showTwists}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                showTwists
                  ? 'bg-purple-600 text-white border-purple-600 shadow-sm'
                  : 'bg-purple-50/80 hover:bg-purple-100/80 text-purple-900 border-purple-200'
              }`}
            >
              <Shield className="w-4 h-4 shrink-0" />
              <span>
                🛡️ Board Variation Shield ({question.board_variations.length}{' '}
                {question.board_variations.length === 1 ? 'Twist' : 'Twists'})
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 transition-transform ${
                  showTwists ? 'rotate-180' : ''
                }`}
              />
            </button>
          )}
        </div>

        {/* ===================================================================
            D. DRAWER 1: THE 5-SECOND TRIGGER CLUE
           =================================================================== */}
        <AnimatePresence initial={false}>
          {showClue && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden"
            >
              <div className="mt-2 p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-amber-50/95 via-white to-indigo-50/60 border border-amber-300/80 shadow-sm space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    5-Second Exam-Hall Trigger Reflex
                  </span>
                </div>

                {question.trigger_clue?.phrase_in_question && (
                  <div className="text-sm text-slate-700">
                    <span className="font-semibold text-slate-900">
                      Spotted Trigger Phrase:{' '}
                    </span>
                    <span className="italic px-2 py-0.5 rounded bg-amber-100/80 text-amber-950 font-medium">
                      “{question.trigger_clue.phrase_in_question}”
                    </span>
                  </div>
                )}

                {question.trigger_clue?.what_to_do_immediately && (
                  <div className="p-3.5 rounded-xl bg-white border border-indigo-200/80 text-[15px] leading-relaxed text-slate-900 font-medium">
                    <span className="font-bold text-indigo-700 mr-1.5">
                      Immediate Action & Formula:
                    </span>
                    <InlineMathText
                      text={question.trigger_clue.what_to_do_immediately}
                    />
                  </div>
                )}

                {question.trigger_keywords?.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 mr-1">
                      Trigger Keywords:
                    </span>
                    {question.trigger_keywords.map((kw, i) => (
                      <span
                        key={i}
                        className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 border border-indigo-200/80"
                      >
                        {kw}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ===================================================================
            E. DRAWER 2: THE SURGICAL STEP-BY-STEP CBSE OSM SOLUTION
           =================================================================== */}
        <AnimatePresence initial={false}>
          {showSolution && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="mt-2 p-5 sm:p-6 rounded-2xl bg-slate-50/70 border border-slate-200/90 space-y-5">
                {/* 1. OSM Marking Scheme Strip (Top of Solution) */}
                {question.marking_scheme?.length > 0 && (
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        CBSE On-Screen Marking (OSM) Checkpoints
                      </span>
                      <span className="font-mono text-xs font-semibold text-indigo-700">
                        Total: {question.total_marks}M
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {question.marking_scheme.map((ms, idx) => {
                        const stepRange =
                          ms.at_steps?.length > 1
                            ? `Steps ${ms.at_steps[0]}–${
                                ms.at_steps[ms.at_steps.length - 1]
                              }`
                            : ms.at_steps?.length === 1
                            ? `Step ${ms.at_steps[0]}`
                            : `Checkpoint ${idx + 1}`;
                        return (
                          <div
                            key={idx}
                            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-white border border-slate-200/90 text-xs text-slate-700 shadow-2xs"
                          >
                            <span className="font-mono font-bold text-indigo-600">
                              {stepRange}:
                            </span>
                            <span className="font-medium">
                              <InlineMathText text={ms.checkpoint} />
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono font-bold">
                              [{ms.marks}M]
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 2. Given Data Setup + Start Diagram (placement === "start") */}
                {(question.answer?.setup?.length > 0 ||
                  startDiagrams.length > 0) && (
                  <div className="p-4 rounded-xl bg-white border border-slate-200/90 space-y-2.5">
                    {question.answer?.setup?.length > 0 && (
                      <>
                        <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                          Given & Standard SI Setup
                        </div>
                        <ul className="space-y-1.5 text-sm text-slate-700 list-disc list-inside">
                          {question.answer.setup.map((item, idx) => (
                            <li key={idx} className="leading-relaxed">
                              <InlineMathText text={item} />
                            </li>
                          ))}
                        </ul>
                      </>
                    )}
                    {startDiagrams.map((d) => (
                      <SvgBlueprintFrame key={d.diagram_id} diagram={d} />
                    ))}
                  </div>
                )}

                {/* 3. Numbered Step-by-Step Timeline */}
                {visibleSteps.length > 0 && (
                  <div className="space-y-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                        Step-by-Step Execution ({visibleSteps.length} of{' '}
                        {totalSteps} steps)
                      </span>
                      {isFocusMode && totalSteps > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedStepsCount(
                              allStepsShown ? 1 : totalSteps
                            )
                          }
                          className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 cursor-pointer"
                        >
                          {allStepsShown
                            ? 'Collapse to Step 1'
                            : 'Show All Steps'}
                        </button>
                      )}
                    </div>

                    <div className="space-y-3">
                      {visibleSteps.map((step) => {
                        // Find matching marks from marking_scheme where at_steps includes step.step_no
                        const matchingMarks = (
                          question.marking_scheme || []
                        ).filter(
                          (ms) =>
                            Array.isArray(ms.at_steps) &&
                            ms.at_steps.includes(step.step_no)
                        );
                        const stepDiagrams = diagrams.filter(
                          (d) => d.placement === `step_${step.step_no}`
                        );

                        return (
                          <div
                            key={step.step_no}
                            className="p-4 sm:p-5 rounded-xl bg-white border border-slate-200/90 shadow-2xs space-y-3"
                          >
                            {/* Step Header */}
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <span className="px-2.5 py-0.5 rounded-md bg-indigo-600 text-white font-mono text-xs font-bold">
                                  Step {step.step_no}
                                </span>
                                {matchingMarks.map((mm, mIdx) => (
                                  <span
                                    key={mIdx}
                                    className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono text-xs font-bold"
                                    title={mm.checkpoint}
                                  >
                                    [+{mm.marks}M]
                                  </span>
                                ))}
                              </div>
                            </div>

                            {/* 1-Line Surgical Explanation */}
                            {step.text && (
                              <div className="text-[15px] leading-relaxed font-medium text-slate-800">
                                <InlineMathText text={step.text} />
                              </div>
                            )}

                            {/* Linked Derivation Studio Card */}
                            {step.linked_deriv_id && (
                              <Link
                                to={`${derivationsBase}#${step.linked_deriv_id}`}
                                className="flex items-center justify-between gap-3 p-3 rounded-xl bg-indigo-50/80 hover:bg-indigo-100/80 border border-indigo-200 text-indigo-900 text-xs sm:text-sm font-semibold transition-colors"
                              >
                                <span className="flex items-center gap-2">
                                  <Link2 className="w-4 h-4 text-indigo-600 shrink-0" />
                                  <span>
                                    🔗 Standard Board Derivation Required (
                                    {step.linked_deriv_id}) — Click to open full
                                    step-marked derivation in Derivation Studio
                                  </span>
                                </span>
                                <ArrowRight className="w-4 h-4 shrink-0 text-indigo-600" />
                              </Link>
                            )}

                            {/* Equations Stack */}
                            {step.equations?.length > 0 && (
                              <div className="space-y-1.5">
                                {step.equations.map((eq, eqIdx) => (
                                  <MathBlock key={eqIdx} latex={eq} />
                                ))}
                              </div>
                            )}

                            {/* Inline Progressive Step SVG (placement === "step_" + step.step_no) */}
                            {stepDiagrams.map((d) => (
                              <SvgBlueprintFrame
                                key={d.diagram_id}
                                diagram={d}
                              />
                            ))}
                          </div>
                        );
                      })}
                    </div>

                    {/* Focus Mode: "Reveal Next Step (Space)" interactive button */}
                    {isFocusMode && !allStepsShown && (
                      <div className="pt-1 flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedStepsCount((c) =>
                              Math.min(totalSteps, c + 1)
                            )
                          }
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold shadow-sm transition-all cursor-pointer"
                        >
                          <Eye className="w-4 h-4" />
                          <span>
                            Reveal Next Step ({revealedStepsCount + 1} of{' '}
                            {totalSteps})
                          </span>
                          <kbd className="ml-1 px-1.5 py-0.5 text-[11px] font-mono bg-indigo-700 text-indigo-100 rounded border border-indigo-400">
                            Space
                          </kbd>
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* 4. Final Boxed Answer Banner */}
                {(!isFocusMode || allStepsShown) &&
                  question.answer?.final_result?.latex && (
                    <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-emerald-50/90 via-white to-indigo-50/70 border-2 border-emerald-300/90 shadow-xs space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-800">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                          Final Exam Answer
                        </span>
                        {question.answer.final_result.condition && (
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-800 border border-amber-200">
                            <InlineMathText
                              text={question.answer.final_result.condition}
                            />
                          </span>
                        )}
                      </div>
                      <MathBlock
                        latex={question.answer.final_result.latex}
                        variant="emerald"
                        className="!my-0 !bg-white/90"
                      />
                    </div>
                  )}

                {/* 5. Exam-Hall Silly Mistake Shield (common_mistakes) */}
                {(!isFocusMode || allStepsShown) &&
                  question.common_mistakes?.length > 0 && (
                    <div className="bg-rose-50/70 border border-rose-200 rounded-xl p-4 mt-4 space-y-3">
                      <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-800">
                        <AlertTriangle className="w-4 h-4 text-rose-600" />
                        <span>Exam-Hall Silly Mistake Shield</span>
                      </div>
                      <div className="space-y-3">
                        {question.common_mistakes.map((m, idx) => (
                          <div
                            key={idx}
                            className="p-3.5 rounded-xl bg-white/90 border border-rose-200/80 space-y-1.5 text-sm"
                          >
                            <div className="text-rose-900 font-medium leading-relaxed">
                              <span className="font-bold text-rose-700">
                                ⚠️ Common Trap (Marks lost at{' '}
                                {m.marks_lost_at || 'step 1'}):{' '}
                              </span>
                              <InlineMathText text={m.mistake} />
                            </div>
                            {m.correct_practice && (
                              <div className="text-emerald-900 font-medium leading-relaxed pt-1 border-t border-slate-100">
                                <span className="font-bold text-emerald-700">
                                  ✅ Exact Fix:{' '}
                                </span>
                                <InlineMathText text={m.correct_practice} />
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ===================================================================
            F. DRAWER 3: THE BOARD VARIATION SHIELD (board_variations)
           =================================================================== */}
        <AnimatePresence initial={false}>
          {showTwists && question.board_variations?.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="overflow-hidden"
            >
              <div className="mt-2 p-5 sm:p-6 rounded-2xl bg-purple-50/50 border border-purple-200/90 space-y-4">
                <div className="flex items-center gap-2 text-sm font-bold text-purple-900">
                  <Shield className="w-4 h-4 text-purple-600 shrink-0" />
                  <span>
                    🛡️ Zero-Surprise Guarantee: How CBSE Twists This Exact
                    Question
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {question.board_variations.map((twist, idx) => (
                    <div
                      key={twist.twist_id || idx}
                      className="p-4 rounded-xl bg-white border border-purple-200/80 shadow-2xs flex flex-col justify-between space-y-3"
                    >
                      <div className="space-y-2.5">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-md bg-purple-100 text-purple-800 font-mono text-xs font-bold">
                          Board Twist {idx + 1}
                        </span>

                        <div className="text-sm leading-relaxed text-slate-900">
                          <span className="font-bold text-purple-900">
                            What If CBSE Changes:{' '}
                          </span>
                          <InlineMathText text={twist.what_if_twist} />
                        </div>

                        {twist.simple_explanation && (
                          <div className="text-sm leading-relaxed text-slate-600">
                            <span className="font-semibold text-slate-800">
                              Simple Reason:{' '}
                            </span>
                            <InlineMathText text={twist.simple_explanation} />
                          </div>
                        )}
                      </div>

                      {twist.equations?.length > 0 && (
                        <div className="pt-1 space-y-1">
                          <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            New Setup & Answer:
                          </span>
                          {twist.equations.map((eq, eqIdx) => (
                            <MathBlock key={eqIdx} latex={eq} />
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.article>
  );
}
