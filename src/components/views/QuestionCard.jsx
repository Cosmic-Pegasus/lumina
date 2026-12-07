import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  CheckCircle2,
  Lightbulb,
  FileText,
  ShieldAlert,
  Flame,
  AlertTriangle,
  Sparkles,
  Check,
  X,
  HelpCircle,
} from "lucide-react";
import { useLuminaSystem } from "../../context/LuminaSystemContext";
import {
  MathBlock,
  InlineMathText,
  RichMathText,
  ForeignKeyBadge,
} from "../shared/MathBlock";
import { SvgBlueprintCard } from "../shared/SvgBlueprintCard";

function getTierPillClasses(tier) {
  const s = String(tier || "");
  if (s.includes("Tier 1") || s.includes("Weak")) {
    return "text-[#8fcab5] bg-[#8fcab5]/12 border-[#8fcab5]/25";
  }
  if (s.includes("Tier 2") || s.includes("Moderate")) {
    return "text-[#a3bdea] bg-[#a3bdea]/12 border-[#a3bdea]/25";
  }
  if (s.includes("Tier 3") || s.includes("Strong")) {
    return "text-[#c4b5fd] bg-[#c4b5fd]/12 border-[#c4b5fd]/25";
  }
  return "text-[#b5bcba] bg-white/[0.06] border-white/12";
}

export function QuestionCard({ question, defaultOpenSolution = false }) {
  const { completedQuestions, toggleQuestionDone, openPeek } =
    useLuminaSystem();

  const [selectedOption, setSelectedOption] = useState(null);
  const [openDrawer, setOpenDrawer] = useState(
    defaultOpenSolution ? "solution" : null
  );

  if (!question) return null;

  const qid = question.question_id;
  const isSolved = completedQuestions.includes(qid);
  const links = question.system_links || {};
  const stmt = question.question_statement || {};
  const options = Array.isArray(stmt.options) ? stmt.options : [];
  const correctOption = stmt.correct_option || "";
  const subParts = Array.isArray(stmt.sub_parts) ? stmt.sub_parts : [];
  const diagrams = Array.isArray(question.diagrams) ? question.diagrams : [];

  const questionDiagrams = diagrams.filter(
    (d) => !d.placement || d.placement === "question"
  );
  const answerDiagrams = diagrams.filter(
    (d) => d.placement && d.placement !== "question"
  );

  const triggerClue = question.five_second_trigger_clue || {};
  const steps = Array.isArray(question.cbse_osm_step_by_step_solution)
    ? question.cbse_osm_step_by_step_solution
    : [];
  const finalBox = question.final_answer_box || {};
  const mistakeShield = question.silly_mistake_shield || {};
  const distractorBreakdown = Array.isArray(
    mistakeShield.mcq_distractor_breakdown
  )
    ? mistakeShield.mcq_distractor_breakdown
    : [];
  const boardTwists = Array.isArray(question.if_cbse_changes_the_question)
    ? question.if_cbse_changes_the_question
    : [];

  const toggleDrawer = (drawerName) => {
    setOpenDrawer((prev) => (prev === drawerName ? null : drawerName));
  };

  // Find distractor explanation if student clicked a wrong MCQ/AR option
  const getDistractorFeedback = (optKey) => {
    if (!optKey) return null;
    const match = distractorBreakdown.find((item) => {
      const s = String(item).trim();
      return (
        s.startsWith(`Option ${optKey}`) ||
        s.startsWith(`(${optKey})`) ||
        s.startsWith(`${optKey}:`) ||
        s.toLowerCase().includes(`option ${optKey.toLowerCase()}`)
      );
    });
    return match || mistakeShield.the_1_mark_trap || null;
  };

  return (
    <div
      id={`question-${qid}`}
      className={`rounded-2xl bg-[#12161a] border transition-all shadow-[0_10px_30px_rgba(0,0,0,0.3)] overflow-hidden ${
        isSolved
          ? "border-[#8fcab5]/45 ring-1 ring-[#8fcab5]/20"
          : "border-white/[0.08]"
      }`}
    >
      {/* 1. Card Header */}
      <div className="px-4 sm:px-5 py-3 bg-[#161b21] border-b border-white/[0.07] flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-[#a3bdea]/15 text-[#a3bdea] border border-[#a3bdea]/30">
            {qid}
          </span>
          {question.source_citation && (
            <span className="text-xs font-medium px-2.5 py-0.5 rounded-lg bg-white/[0.04] text-[#d5dcd9] border border-white/10">
              {question.source_citation}
            </span>
          )}
          <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-lg bg-white/[0.06] text-[#ecebe6] border border-white/10">
            {question.exam_format} • {question.total_marks}M
          </span>
          {question.student_tier && (
            <span
              className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded-lg border ${getTierPillClasses(
                question.student_tier
              )}`}
            >
              {question.student_tier}
            </span>
          )}
          {question.priority === "MUST_DO_PARETO" && (
            <span className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold px-2 py-0.5 rounded-lg bg-[#e6c17a]/15 text-[#e6c17a] border border-[#e6c17a]/30">
              <Flame className="w-3 h-3 text-[#e6c17a]" />
              MUST-DO PARETO
            </span>
          )}
        </div>

        {/* Completion Toggle Button */}
        <button
          type="button"
          onClick={() => toggleQuestionDone(qid)}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer shrink-0 ${
            isSolved
              ? "bg-[#8fcab5] text-[#0b1512] border-[#8fcab5] shadow-xs"
              : "bg-white/[0.05] text-[#d5dcd9] border-white/12 hover:bg-white/[0.1] hover:text-white"
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5" />
          <span>{isSolved ? "Question Solved ✓" : "Mark Question Solved"}</span>
        </button>
      </div>

      {/* Foreign-Key Relational Pills Strip */}
      <div className="px-4 sm:px-5 py-2.5 bg-[#14191e] border-b border-white/[0.06] flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm sm:text-base font-bold text-[#ecebe6]">
          <InlineMathText text={question.title} />
        </h3>

        <div className="flex flex-wrap items-center gap-1">
          {links.topic_id && (
            <ForeignKeyBadge id={links.topic_id} onClick={openPeek} />
          )}
          {links.arch_qid && (
            <ForeignKeyBadge id={links.arch_qid} onClick={openPeek} />
          )}
          {(links.formula_ids || []).map((fid) => (
            <ForeignKeyBadge key={fid} id={fid} onClick={openPeek} />
          ))}
          {(links.linked_deriv_ids || []).map((did) => (
            <ForeignKeyBadge key={did} id={did} onClick={openPeek} />
          ))}
          {(links.linked_graph_ids || []).map((gid) => (
            <ForeignKeyBadge key={gid} id={gid} onClick={openPeek} />
          ))}
        </div>
      </div>

      {/* 2. Question Body & Question-Placement Diagrams */}
      <div className="p-4 sm:p-5 space-y-4">
        <div className="text-sm sm:text-[15px] text-[#ecebe6] leading-relaxed">
          <RichMathText text={stmt.text} />
        </div>

        {/* Sub-parts (for 2M / 3M / 4M Case / 5M LA) */}
        {subParts.length > 0 && (
          <div className="space-y-2 pl-1">
            {subParts.map((sp, idx) => (
              <div
                key={idx}
                className="p-3 rounded-xl bg-[#161b21] border border-white/[0.08] flex items-start justify-between gap-3"
              >
                <div className="text-xs sm:text-sm text-[#d5dcd9] leading-relaxed">
                  <span className="font-mono font-bold text-[#a3bdea] mr-1.5">
                    ({sp.part})
                  </span>
                  <InlineMathText text={sp.text} />
                </div>
                {sp.marks != null && (
                  <span className="font-mono text-[11px] font-semibold px-2 py-0.5 rounded bg-white/[0.06] text-[#8fcab5] border border-white/10 shrink-0">
                    [{sp.marks}M]
                  </span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Question Placement SVG Blueprints */}
        {questionDiagrams.map((diag, idx) => (
          <SvgBlueprintCard
            key={idx}
            diagram={diag}
            badgeLabel="Question Figure"
            compact
          />
        ))}

        {/* 3. Interactive Option Selector (for 1M_MCQ & 1M_AR) */}
        {options.length > 0 && (
          <div className="space-y-2 pt-1">
            <div className="text-[11px] font-mono uppercase tracking-wider text-[#889290] font-semibold">
              Select an Option to Test Recall:
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {options.map((opt) => {
                const isPicked = selectedOption === opt.key;
                const isCorrect = opt.key === correctOption;
                const showResult = selectedOption !== null;

                let cardStyle =
                  "bg-[#161b21] hover:bg-[#1b222a] border-white/[0.08] text-[#ecebe6]";
                if (showResult) {
                  if (isCorrect) {
                    cardStyle =
                      "bg-[#8fcab5]/12 border-[#8fcab5]/50 text-[#ecebe6] ring-1 ring-[#8fcab5]/30";
                  } else if (isPicked && !isCorrect) {
                    cardStyle =
                      "bg-[#eba198]/12 border-[#eba198]/50 text-[#ecebe6] ring-1 ring-[#eba198]/30";
                  }
                }

                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setSelectedOption(opt.key)}
                    className={`p-3 rounded-xl border text-left transition-all flex items-start justify-between gap-2.5 cursor-pointer ${cardStyle}`}
                  >
                    <div className="flex items-start gap-2.5 text-xs sm:text-sm">
                      <span
                        className={`font-mono text-xs font-bold w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border ${
                          showResult && isCorrect
                            ? "bg-[#8fcab5] text-[#0b1512] border-[#8fcab5]"
                            : showResult && isPicked && !isCorrect
                            ? "bg-[#eba198] text-[#1f0d0b] border-[#eba198]"
                            : "bg-white/[0.06] text-[#d5dcd9] border-white/12"
                        }`}
                      >
                        {opt.key}
                      </span>
                      <div className="pt-0.5 leading-relaxed">
                        <InlineMathText text={opt.text} />
                      </div>
                    </div>

                    {showResult && isCorrect && (
                      <Check className="w-4 h-4 text-[#8fcab5] shrink-0 mt-1" />
                    )}
                    {showResult && isPicked && !isCorrect && (
                      <X className="w-4 h-4 text-[#eba198] shrink-0 mt-1" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Instant Feedback Banner on Option Selection */}
            <AnimatePresence>
              {selectedOption && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  {selectedOption === correctOption ? (
                    <div className="mt-2 p-3 rounded-xl bg-[#8fcab5]/12 border border-[#8fcab5]/35 flex items-start justify-between gap-3 text-xs text-[#ecebe6]">
                      <div className="flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#8fcab5] shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-[#8fcab5]">
                            Spot on! Option ({correctOption}) is correct.
                          </span>{" "}
                          Open the Step-by-Step Solution below to verify the
                          exact CBSE marking logic.
                        </div>
                      </div>
                      {!isSolved && (
                        <button
                          type="button"
                          onClick={() => toggleQuestionDone(qid)}
                          className="px-2.5 py-1 rounded-lg bg-[#8fcab5] text-[#0b1512] font-semibold shrink-0 cursor-pointer"
                        >
                          Mark Solved ✓
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="mt-2 p-3.5 rounded-xl bg-[#eba198]/10 border border-[#eba198]/30 space-y-1.5 text-xs text-[#ecebe6]">
                      <div className="flex items-center gap-1.5 font-mono font-bold uppercase text-[#eba198]">
                        <AlertTriangle className="w-4 h-4 text-[#eba198]" />
                        Examiner Distractor Trap Detected (Option{" "}
                        {selectedOption})
                      </div>
                      <p className="leading-relaxed text-[#d5dcd9]">
                        <InlineMathText
                          text={
                            getDistractorFeedback(selectedOption) ||
                            `Option (${selectedOption}) is a classic CBSE distractor. The correct answer is Option (${correctOption}).`
                          }
                        />
                      </p>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* 4. 3 Progressive Disclosure Action Buttons */}
        <div className="pt-2 border-t border-white/[0.07] flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => toggleDrawer("clue")}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              openDrawer === "clue"
                ? "bg-[#e6c17a] text-[#171208] border-[#e6c17a] shadow-xs"
                : "bg-[#e6c17a]/10 hover:bg-[#e6c17a]/20 text-[#e6c17a] border-[#e6c17a]/25"
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>💡 5-Second Trigger Clue</span>
          </button>

          <button
            type="button"
            onClick={() => toggleDrawer("solution")}
            className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
              openDrawer === "solution"
                ? "bg-[#8fcab5] text-[#0b1512] border-[#8fcab5] shadow-xs"
                : "bg-white/[0.05] hover:bg-white/[0.1] text-[#ecebe6] border-white/12"
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>📝 Step-by-Step CBSE OSM Solution</span>
          </button>

          {boardTwists.length > 0 && (
            <button
              type="button"
              onClick={() => toggleDrawer("twists")}
              className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                openDrawer === "twists"
                  ? "bg-[#a3bdea] text-[#0d1624] border-[#a3bdea] shadow-xs"
                  : "bg-[#a3bdea]/10 hover:bg-[#a3bdea]/20 text-[#a3bdea] border-[#a3bdea]/25"
              }`}
            >
              <ShieldAlert className="w-3.5 h-3.5" />
              <span>
                🛡️ Board Variation Shield ({boardTwists.length} Twists)
              </span>
            </button>
          )}
        </div>

        {/* Progressive Disclosure Panels */}
        <AnimatePresence initial={false} mode="wait">
          {/* DRAWER 1: 5-Second Trigger Clue */}
          {openDrawer === "clue" && (
            <motion.div
              key="clue"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="p-4 rounded-2xl bg-[#181611] border border-[#e6c17a]/25 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-[#e6c17a]">
                  <Sparkles className="w-3.5 h-3.5 text-[#e6c17a]" />
                  5-Second Exam-Hall Trigger Clue
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5 text-xs">
                  {triggerClue.keyword_in_question && (
                    <div className="p-3 rounded-xl bg-[#13171c] border border-white/[0.08]">
                      <div className="font-mono font-bold text-[#e6c17a] uppercase text-[10px] mb-1">
                        Spotted Keyword in Question
                      </div>
                      <p className="text-[#d5dcd9] leading-relaxed">
                        <InlineMathText
                          text={triggerClue.keyword_in_question}
                        />
                      </p>
                    </div>
                  )}
                  {triggerClue.starting_formula_to_pick && (
                    <div className="p-3 rounded-xl bg-[#13171c] border border-white/[0.08]">
                      <div className="font-mono font-bold text-[#e6c17a] uppercase text-[10px] mb-1">
                        Starting Formula to Pick
                      </div>
                      <p className="text-[#ecebe6] font-medium leading-relaxed">
                        <InlineMathText
                          text={triggerClue.starting_formula_to_pick}
                        />
                      </p>
                    </div>
                  )}
                  {triggerClue.decoding_hack && (
                    <div className="p-3 rounded-xl bg-[#13171c] border border-white/[0.08]">
                      <div className="font-mono font-bold text-[#e6c17a] uppercase text-[10px] mb-1">
                        5-Second Decoding Hack
                      </div>
                      <p className="text-[#d5dcd9] leading-relaxed">
                        <InlineMathText text={triggerClue.decoding_hack} />
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          )}

          {/* DRAWER 2: Step-by-Step CBSE OSM Solution */}
          {openDrawer === "solution" && (
            <motion.div
              key="solution"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.22 }}
              className="overflow-hidden"
            >
              <div className="p-4 sm:p-5 rounded-2xl bg-[#15191e] border border-white/10 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold uppercase tracking-wider text-[#b5bcba]">
                    Official CBSE OSM Step-by-Step Marking Scheme
                  </span>
                  <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-[#8fcab5]/15 text-[#8fcab5] border border-[#8fcab5]/30">
                    Total: {question.total_marks} Marks
                  </span>
                </div>

                {/* Solution Steps */}
                <div className="space-y-3">
                  {steps.map((step) => {
                    const stepDiagrams = answerDiagrams.filter(
                      (d) => d.placement === `step_${step.step_number}`
                    );
                    return (
                      <div
                        key={step.step_number}
                        className="p-3.5 sm:p-4 rounded-xl bg-[#12161a] border border-white/[0.08] space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#a3bdea]/15 text-[#a3bdea] border border-[#a3bdea]/30">
                              Step {step.step_number}
                            </span>
                            <h4 className="text-xs sm:text-sm font-bold text-[#ecebe6]">
                              <InlineMathText text={step.step_title} />
                            </h4>
                          </div>
                          {step.marks_allocated != null && (
                            <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-[#8fcab5]/12 text-[#8fcab5] border border-[#8fcab5]/25 shrink-0">
                              [{step.marks_allocated} Mark]
                            </span>
                          )}
                        </div>

                        {step.what_to_write && (
                          <p className="text-xs sm:text-sm text-[#d5dcd9] leading-relaxed">
                            <InlineMathText text={step.what_to_write} />
                          </p>
                        )}

                        {step.key_equation && (
                          <MathBlock latex={step.key_equation} />
                        )}

                        {step.examiner_credit_note && (
                          <div className="text-[11px] text-[#b5bcba] bg-[#161b21] px-2.5 py-1.5 rounded-lg border border-white/[0.06]">
                            <span className="font-mono font-semibold text-[#8fcab5]">
                              OSM Credit Rule:{" "}
                            </span>
                            <InlineMathText text={step.examiner_credit_note} />
                          </div>
                        )}

                        {stepDiagrams.map((diag, i) => (
                          <SvgBlueprintCard
                            key={i}
                            diagram={diag}
                            badgeLabel={`Step ${step.step_number} Figure`}
                            compact
                          />
                        ))}
                      </div>
                    );
                  })}
                </div>

                {/* Remaining Answer Diagrams */}
                {answerDiagrams
                  .filter((d) => !String(d.placement).startsWith("step_"))
                  .map((diag, i) => (
                    <SvgBlueprintCard
                      key={i}
                      diagram={diag}
                      badgeLabel="Solution Figure"
                      compact
                    />
                  ))}

                {/* Final Boxed Result */}
                {finalBox.result && (
                  <div className="p-4 rounded-2xl bg-[#131d1a] border border-[#8fcab5]/40 space-y-1.5">
                    <div className="text-xs font-mono font-bold uppercase tracking-wider text-[#8fcab5]">
                      Final Answer Box
                    </div>
                    <div className="text-xs sm:text-sm font-semibold text-[#ecebe6] leading-relaxed">
                      <RichMathText text={finalBox.result} />
                    </div>
                    {finalBox.mandatory_unit_and_sign_check && (
                      <div className="text-xs text-[#8fcab5] pt-1.5 border-t border-[#8fcab5]/20">
                        <span className="font-mono font-bold">
                          Mandatory Unit & Sign Check:{" "}
                        </span>
                        <InlineMathText
                          text={finalBox.mandatory_unit_and_sign_check}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* Silly Mistake Shield */}
                {(mistakeShield.the_1_mark_trap ||
                  mistakeShield.how_to_never_make_it ||
                  distractorBreakdown.length > 0) && (
                  <div className="p-4 rounded-2xl bg-[#1a1415] border border-[#eba198]/25 space-y-2 text-xs">
                    <div className="flex items-center gap-1.5 font-mono font-bold uppercase tracking-wider text-[#eba198]">
                      <AlertTriangle className="w-3.5 h-3.5 text-[#eba198]" />
                      Silly Mistake Shield
                    </div>
                    {mistakeShield.the_1_mark_trap && (
                      <p className="text-[#ecebe6]">
                        <span className="font-semibold text-[#eba198]">
                          The 1-Mark Trap:{" "}
                        </span>
                        <InlineMathText text={mistakeShield.the_1_mark_trap} />
                      </p>
                    )}
                    {mistakeShield.how_to_never_make_it && (
                      <p className="text-[#d5dcd9] bg-[#13171b] p-2.5 rounded-xl border border-white/[0.07]">
                        <span className="font-semibold text-[#8fcab5]">
                          Immunity Rule:{" "}
                        </span>
                        <InlineMathText
                          text={mistakeShield.how_to_never_make_it}
                        />
                      </p>
                    )}
                    {distractorBreakdown.length > 0 && (
                      <div className="pt-1 space-y-1">
                        <div className="font-mono text-[11px] font-semibold text-[#eba198]">
                          MCQ Distractor Breakdown:
                        </div>
                        {distractorBreakdown.map((d, idx) => (
                          <div
                            key={idx}
                            className="p-2 rounded-lg bg-[#13171b] border border-white/[0.06] text-[#d5dcd9]"
                          >
                            <InlineMathText text={d} />
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* DRAWER 3: Board Variation Shield (2 Twists) */}
          {openDrawer === "twists" && (
            <motion.div
              key="twists"
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="p-4 rounded-2xl bg-[#131820] border border-[#a3bdea]/25 space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-wider text-[#a3bdea]">
                  <HelpCircle className="w-3.5 h-3.5 text-[#a3bdea]" />
                  If CBSE Changes the Question (Board Variation Shield)
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {boardTwists.map((twist, idx) => (
                    <div
                      key={idx}
                      className="p-3.5 rounded-xl bg-[#12161a] border border-white/[0.08] space-y-2 text-xs"
                    >
                      <span className="inline-block font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-[#a3bdea]/15 text-[#a3bdea] border border-[#a3bdea]/30">
                        Twist {idx + 1}: {twist.twist_type}
                      </span>
                      <p className="text-[#ecebe6] font-medium leading-relaxed">
                        <InlineMathText text={twist.modified_question} />
                      </p>
                      <div className="p-2.5 rounded-lg bg-[#131d1a] border border-[#8fcab5]/25 text-[#d5dcd9]">
                        <span className="font-mono font-bold text-[#8fcab5]">
                          How Answer Changes:{" "}
                        </span>
                        <InlineMathText text={twist.how_answer_changes} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

export default QuestionCard;
