import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Compass,
  Eye,
  HelpCircle,
  Lock,
  Map as MapIcon,
  Moon,
  Sparkles,
  Sun,
  Target,
  X,
  XCircle,
} from 'lucide-react';
import { SafeBlockMath, SafeInlineMath } from '../LatexText';
import LevelUnlockOverlay from '../EnglishV2/components/LevelUnlockOverlay';
import { recordLastActivity } from '../../utils/resumeActivity';
import { normalizePhysicsV2 } from './normalizePhysicsV2';
import {
  PHYSICS_PRACTICE_PROFILES,
  DRILL_TYPE_LABELS,
  normalizePhysicsPractice,
} from './normalizePhysicsPractice';
import PhysicsGraphPlot from './PhysicsGraphPlot';
import PhysicsVisual, { hasPhysicsVisual } from './PhysicsVisual';
import {
  MathAndConstantsView,
  ResourcePeekBar,
  ScannablePhysicsPoints,
  SmartPhysicsText,
} from './PhysicsCardRenderer';
import './physicsV2.css';

const TIER_ORDER = ['weak', 'moderate', 'topper'];

const AR_OPTIONS = [
  { key: 'A', label: 'Both Assertion (A) and Reason (R) are true, and (R) is the correct explanation of (A).' },
  { key: 'B', label: 'Both Assertion (A) and Reason (R) are true, but (R) is NOT the correct explanation of (A).' },
  { key: 'C', label: 'Assertion (A) is true, but Reason (R) is false.' },
  { key: 'D', label: 'Assertion (A) is false, and Reason (R) is true.' },
];

const loadStoredPractice = (chapterId) => {
  try {
    const raw = localStorage.getItem(`lumina-pv2-practice-${chapterId}`);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
};

/* --- 1. MCQ & Assertion-Reason Interactive Card --- */
function McqOrArDrill({ item, onMarkSolved, onOpenFormula, onOpenDiagram }) {
  const isAR = item.drill_type === 'assertion_reason_trap';
  const [selected, setSelected] = useState(null);

  useEffect(() => {
    setSelected(null);
  }, [item.id]);

  const options = isAR ? AR_OPTIONS : item.options || [];
  const isAnswered = selected !== null;
  const isCorrect = selected === item.correct_option;

  const handleChoose = (key) => {
    setSelected(key);
    onMarkSolved?.(item.id, key === item.correct_option);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--accent)]">
          {DRILL_TYPE_LABELS[item.drill_type] || 'Quick Check'} · {item.cbse_marks || 1}M
        </span>
        {item.source_tag && (
          <span className="pv2-mono text-[11px] text-[var(--faint)]">{item.source_tag}</span>
        )}
      </div>

      {isAR ? (
        <div className="space-y-3">
          <div className="pv2-well space-y-1">
            <div className="text-[11px] font-semibold text-[var(--accent)]">
              Assertion (A)
            </div>
            <p className="text-[15px] text-[var(--ink)] leading-relaxed">
              <SmartPhysicsText text={item.assertion_latex} />
            </p>
          </div>
          <div className="pv2-well space-y-1">
            <div className="text-[11px] font-semibold text-[var(--accent)]">
              Reason (R)
            </div>
            <p className="text-[15px] text-[var(--ink)] leading-relaxed">
              <SmartPhysicsText text={item.reason_latex} />
            </p>
          </div>
        </div>
      ) : (
        <div className="pv2-well text-[var(--ink)]">
          <ScannablePhysicsPoints text={item.question_latex} />
        </div>
      )}

      <div className="space-y-2.5">
        {options.map((opt) => {
          const picked = selected === opt.key;
          const correctOpt = opt.key === item.correct_option;

          let cardStyle =
            'bg-[var(--raised)] border-[var(--border)] text-[var(--ink)] hover:border-[var(--accent-line)]';
          if (isAnswered) {
            if (correctOpt) {
              cardStyle = 'bg-[var(--positive-bg)] border-[var(--positive-line)] text-[var(--ink)]';
            } else if (picked && !correctOpt) {
              cardStyle = 'bg-[var(--negative-bg)] border-[var(--negative-line)] text-[var(--ink)]';
            } else {
              cardStyle = 'bg-[var(--ground)] border-[var(--border)] text-[var(--faint)] opacity-75';
            }
          }

          return (
            <button
              key={opt.key}
              type="button"
              onClick={() => handleChoose(opt.key)}
              className={`w-full text-left p-3.5 rounded-xl border flex items-start gap-3 transition-colors cursor-pointer ${cardStyle}`}
            >
              <span
                className={`pv2-mono text-xs w-6 h-6 rounded-md flex items-center justify-center shrink-0 mt-0.5 font-semibold border ${
                  isAnswered && correctOpt
                    ? 'bg-[var(--positive)] text-white border-[var(--positive)]'
                    : isAnswered && picked
                    ? 'bg-[var(--negative)] text-white border-[var(--negative)]'
                    : 'bg-[var(--ground)] border-[var(--border)] text-[var(--muted)]'
                }`}
              >
                {opt.key}
              </span>
              <span className="text-sm leading-relaxed flex-1">
                {isAR ? opt.label : <SmartPhysicsText text={opt.text_latex} />}
              </span>
              {isAnswered && correctOpt && (
                <CheckCircle2 size={17} className="text-[var(--positive)] shrink-0 mt-0.5" />
              )}
              {isAnswered && picked && !correctOpt && (
                <XCircle size={17} className="text-[var(--negative)] shrink-0 mt-0.5" />
              )}
            </button>
          );
        })}
      </div>

      {isAnswered && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          <div
            className={`rounded-xl border p-4 space-y-1 ${
              isCorrect
                ? 'border-[var(--positive-line)] bg-[var(--positive-bg)]'
                : 'border-[var(--accent-line)] bg-[var(--accent-soft)]'
            }`}
          >
            <div className="text-xs font-semibold text-[var(--accent)]">
              {isCorrect ? 'Spot On — Why This Works' : `Correct Option: ${item.correct_option}`}
            </div>
            <ScannablePhysicsPoints text={item.instant_why || item.verdict_breakdown} />
          </div>

          {item.common_trap && (
            <div className="rounded-xl border border-[var(--negative-line)] bg-[var(--negative-bg)] px-4 py-3 text-sm text-[var(--ink)]">
              <span className="font-semibold text-[var(--negative)] mr-1">Examiner Trap:</span>
              <SmartPhysicsText text={item.common_trap} />
            </div>
          )}

          {item.topper_tip && (
            <div className="pv2-well text-xs text-[var(--accent)]">
              <strong>Topper Edge: </strong>
              <SmartPhysicsText text={item.topper_tip} />
            </div>
          )}
        </motion.div>
      )}

      <ResourcePeekBar
        formulaIds={item.formula_ids}
        visualRefs={item.visual_refs}
        onOpenFormula={onOpenFormula}
        onOpenDiagram={onOpenDiagram}
      />
    </div>
  );
}

/* --- 2. Interactive Spot-The-Mistake Card --- */
function SpotMistakeDrill({ item, onMarkSolved, onOpenFormula, onOpenDiagram }) {
  const [pickedLine, setPickedLine] = useState(null);

  useEffect(() => {
    setPickedLine(null);
  }, [item.id]);

  const answered = pickedLine !== null;
  const isRight = pickedLine === item.broken_line_no;

  const handlePick = (lineNo) => {
    setPickedLine(lineNo);
    onMarkSolved?.(item.id, lineNo === item.broken_line_no);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--accent)]">
          Spot the Mistake · {item.cbse_marks || 2}M
        </span>
        {item.source_tag && (
          <span className="pv2-mono text-[11px] text-[var(--faint)]">{item.source_tag}</span>
        )}
      </div>

      <div className="pv2-well text-[var(--ink)]">
        <ScannablePhysicsPoints text={item.problem_latex} />
      </div>

      <div className="space-y-2">
        <div className="text-xs font-semibold text-[var(--muted)]">
          Tap the single line where the student goes wrong:
        </div>
        {(item.flawed_solution_lines || []).map((line) => {
          const isBroken = line.line_no === item.broken_line_no;
          const isPicked = pickedLine === line.line_no;

          let cls = 'bg-[var(--raised)] border-[var(--border)] hover:border-[var(--accent-line)]';
          if (answered) {
            if (isBroken) cls = 'bg-[var(--positive-bg)] border-[var(--positive-line)]';
            else if (isPicked) cls = 'bg-[var(--negative-bg)] border-[var(--negative-line)]';
          }

          return (
            <button
              key={line.line_no}
              type="button"
              onClick={() => handlePick(line.line_no)}
              className={`w-full text-left p-3.5 rounded-xl border flex items-center gap-3 transition-colors cursor-pointer ${cls}`}
            >
              <span className="pv2-mono text-xs px-2 py-0.5 rounded bg-[var(--ground)] border border-[var(--border)] text-[var(--accent)] shrink-0">
                L{line.line_no}
              </span>
              <span className="text-sm text-[var(--ink)] overflow-x-auto flex-1">
                <SafeInlineMath math={line.text_latex} />
              </span>
            </button>
          );
        })}
      </div>

      {answered && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          <div className="rounded-xl border border-[var(--positive-line)] bg-[var(--positive-bg)] p-4 space-y-2.5">
            <div className="text-xs font-semibold text-[var(--positive)]">
              {isRight
                ? `Caught It! Line ${item.broken_line_no} Was Flawed`
                : `Line ${item.broken_line_no} Was the Broken Step`}
            </div>
            <p className="text-sm text-[var(--ink)]">
              <SmartPhysicsText text={item.why_it_fails} />
            </p>
            {item.corrected_line_latex && (
              <div className="pv2-math-box">
                <div className="text-[11px] font-semibold text-[var(--positive)] mb-1">
                  Corrected Line {item.broken_line_no}:
                </div>
                <SafeBlockMath math={item.corrected_line_latex} />
              </div>
            )}
            {item.correct_final_answer_latex && (
              <div className="text-sm text-[var(--ink)] pt-1">
                <strong>Correct Answer: </strong>
                <SafeInlineMath math={item.correct_final_answer_latex} />
              </div>
            )}
          </div>

          {item.common_trap && (
            <div className="rounded-xl border border-[var(--negative-line)] bg-[var(--negative-bg)] px-4 py-3 text-sm text-[var(--ink)]">
              <span className="font-semibold text-[var(--negative)] mr-1">Common Trap:</span>
              <SmartPhysicsText text={item.common_trap} />
            </div>
          )}
        </motion.div>
      )}

      <ResourcePeekBar
        formulaIds={item.formula_ids}
        visualRefs={item.visual_refs}
        onOpenFormula={onOpenFormula}
        onOpenDiagram={onOpenDiagram}
      />
    </div>
  );
}

/* --- 3. Interactive Fill-in-Blank Derivation Drill --- */
function MissingStepDerivationDrill({ item, onMarkSolved, onOpenFormula, onOpenDiagram }) {
  const [revealedBlanks, setRevealedBlanks] = useState({});

  useEffect(() => {
    setRevealedBlanks({});
  }, [item.id]);

  const blanksByStep = useMemo(() => {
    const map = {};
    (item.blank_solutions || []).forEach((b) => {
      map[b.step_no] = b;
    });
    return map;
  }, [item.blank_solutions]);

  const revealStep = (stepNo) => {
    const next = { ...revealedBlanks, [stepNo]: true };
    setRevealedBlanks(next);
    if (Object.keys(next).length >= (item.blank_solutions || []).length) {
      onMarkSolved?.(item.id, true);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--accent)]">
          Fill Derivation Steps · {item.cbse_marks || 3}M
        </span>
        {item.source_tag && (
          <span className="pv2-mono text-[11px] text-[var(--faint)]">{item.source_tag}</span>
        )}
      </div>

      <h2 className="pv2-serif text-xl sm:text-2xl text-[var(--ink)]">{item.prompt_title}</h2>

      <div className="space-y-2.5">
        {(item.given_steps || []).map((step) => {
          const sol = blanksByStep[step.step_no];
          const isOpen = !!revealedBlanks[step.step_no];

          if (!step.is_blank) {
            return (
              <div key={step.step_no} className="pv2-well space-y-1.5">
                <div className="pv2-mono text-xs text-[var(--muted)]">
                  Step {step.step_no} (Given)
                </div>
                <div className="overflow-x-auto text-sm text-[var(--ink)]">
                  <SafeInlineMath math={step.math_latex} />
                </div>
              </div>
            );
          }

          return (
            <div
              key={step.step_no}
              className={`rounded-xl border p-4 space-y-2.5 transition-colors ${
                isOpen
                  ? 'border-[var(--positive-line)] bg-[var(--positive-bg)]'
                  : 'border-[var(--accent-line)] bg-[var(--accent-soft)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="pv2-mono text-xs font-semibold text-[var(--accent)]">
                  Missing Step {step.step_no}
                </span>
                {sol?.cbse_marks != null && (
                  <span className="pv2-mono text-[11px] px-2 py-0.5 rounded bg-[var(--ground)] border border-[var(--border)] text-[var(--ink)]">
                    +{sol.cbse_marks}M
                  </span>
                )}
              </div>

              {!isOpen ? (
                <div className="space-y-2">
                  {sol?.plain_english_move && (
                    <p className="text-sm text-[var(--muted)]">
                      Hint: <SmartPhysicsText text={sol.plain_english_move} />
                    </p>
                  )}
                  <button
                    type="button"
                    onClick={() => revealStep(step.step_no)}
                    className="pv2-primary-btn !h-9 !px-3.5 !text-xs"
                  >
                    <Eye size={13} />
                    <span>Reveal Step {step.step_no} Math</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-2">
                  <p className="text-sm text-[var(--ink)]">
                    <SmartPhysicsText text={sol?.plain_english_move} />
                  </p>
                  <div className="pv2-math-box">
                    <SafeBlockMath math={sol?.expected_math_latex} />
                  </div>
                  {sol?.tickable_check && (
                    <div className="flex items-center gap-1.5 text-xs text-[var(--positive)]">
                      <Check size={13} />
                      <span>Check: {sol.tickable_check}</span>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {item.where_marks_drop && (
        <div className="rounded-xl border border-[var(--negative-line)] bg-[var(--negative-bg)] px-4 py-3 text-sm text-[var(--ink)] flex items-start gap-2">
          <AlertTriangle size={15} className="text-[var(--negative)] shrink-0 mt-0.5" />
          <div>
            <span className="font-semibold text-[var(--negative)] mr-1">Where Marks Drop:</span>
            <SmartPhysicsText text={item.where_marks_drop} />
          </div>
        </div>
      )}

      <ResourcePeekBar
        formulaIds={item.formula_ids}
        visualRefs={item.visual_refs}
        onOpenFormula={onOpenFormula}
        onOpenDiagram={onOpenDiagram}
      />
    </div>
  );
}

/* --- 4. Guided 3-Stage Solver (Numericals, PYQs, Graph Twists) --- */
function StagedSubjectiveDrill({ item, studyData, onMarkSolved, onOpenFormula, onOpenDiagram }) {
  const [stage, setStage] = useState(1); // 1 = Prompt, 2 = Hint/Formula Setup, 3 = Full Rubric

  useEffect(() => {
    setStage(1);
  }, [item.id]);

  const p1 = item.stage_1_prompt || {};
  const p2 = item.stage_2_checkpoint || {};
  const p3 = item.stage_3_solution_rubric || {};

  // Detect referenced graph IDs (e.g. PHY12-CH01-GRF02) inside question_latex
  const embeddedGraph = useMemo(() => {
    if (!studyData?.graphMap || !p1.question_latex) return null;
    const match = p1.question_latex.match(/PHY12-CH01-GRF\d+/);
    return match ? studyData.graphMap[match[0]] || null : null;
  }, [studyData, p1.question_latex]);

  const handleRevealRubric = () => {
    setStage(3);
    onMarkSolved?.(item.id, true);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--accent)]">
          {DRILL_TYPE_LABELS[item.drill_type] || 'Guided Question'} · {item.cbse_marks || 2}M
        </span>
        {item.source_tag && (
          <span className="pv2-mono text-[11px] text-[var(--faint)]">{item.source_tag}</span>
        )}
      </div>

      {/* Stage 1: Clean Prompt */}
      <div className="pv2-well text-[var(--ink)]">
        <ScannablePhysicsPoints text={p1.question_latex} />
      </div>

      {embeddedGraph && (
        <div className="space-y-2">
          <div className="text-xs font-semibold text-[var(--accent)]">
            Referenced Graph: {embeddedGraph.title}
          </div>
          <PhysicsGraphPlot graph={embeddedGraph} />
        </div>
      )}

      {/* Progressive Stage Controls */}
      {stage === 1 && (
        <div className="flex flex-col sm:flex-row gap-2.5">
          <button type="button" onClick={() => setStage(2)} className="pv2-secondary-btn flex-1">
            <HelpCircle size={15} className="text-[var(--accent)]" />
            <span>Need a Nudge? Show Setup & Formula</span>
          </button>
          <button type="button" onClick={handleRevealRubric} className="pv2-primary-btn flex-1">
            <Eye size={15} />
            <span>Check Step-by-Step Rubric</span>
          </button>
        </div>
      )}

      {/* Stage 2: Formula & Setup Checkpoint */}
      {stage >= 2 && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-xl border border-[var(--accent-line)] bg-[var(--accent-soft)] p-4 space-y-2.5"
        >
          <div className="text-xs font-semibold text-[var(--accent)]">
            Checkpoint · Key Formula & Setup
          </div>
          {p1.given_finder_cue && (
            <p className="text-xs text-[var(--muted)]">
              <strong>Cue: </strong>
              <SmartPhysicsText text={p1.given_finder_cue} />
            </p>
          )}
          {(p2.formula_latex || p2.key_laws_or_formulas_latex) && (
            <div className="pv2-math-box">
              <SafeBlockMath math={p2.formula_latex || p2.key_laws_or_formulas_latex} />
            </div>
          )}
          {(p2.substituted_setup_latex || p2.setup_hint) && (
            <p className="text-sm text-[var(--ink)]">
              <SmartPhysicsText text={p2.substituted_setup_latex || p2.setup_hint} />
            </p>
          )}
          {stage === 2 && (
            <button type="button" onClick={handleRevealRubric} className="pv2-primary-btn w-full mt-2">
              <Eye size={15} />
              <span>Reveal Full Marking Scheme</span>
            </button>
          )}
        </motion.div>
      )}

      {/* Stage 3: Full CBSE Marking Rubric */}
      {stage >= 3 && (
        <motion.div
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-3"
        >
          {(p3.steps || []).map((st, idx) => (
            <div key={idx} className="pv2-well space-y-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="pv2-mono font-semibold text-[var(--accent)]">
                  {st.part_label ? `Part ${st.part_label}` : `Step ${st.step_no || idx + 1}`}
                </span>
                {st.cbse_marks != null && (
                  <span className="pv2-mono px-2 py-0.5 rounded bg-[var(--ground)] border border-[var(--border)] text-[var(--muted)]">
                    +{st.cbse_marks}M
                  </span>
                )}
              </div>
              <p className="text-sm text-[var(--ink)]">
                <SmartPhysicsText text={st.plain_english_move} />
              </p>
              {st.math_latex && (
                <div className="pv2-math-box">
                  <SafeBlockMath math={st.math_latex} />
                </div>
              )}
              {st.tickable_check && (
                <div className="flex items-center gap-1.5 text-xs text-[var(--positive)]">
                  <CheckCircle2 size={13} />
                  <span>{st.tickable_check}</span>
                </div>
              )}
            </div>
          ))}

          {p3.final_answer_latex && (
            <div className="rounded-xl border border-[var(--positive-line)] bg-[var(--positive-bg)] p-4 space-y-1">
              <div className="text-xs font-semibold text-[var(--positive)]">Final Answer</div>
              <SafeBlockMath math={p3.final_answer_latex} />
            </div>
          )}

          {(p3.common_trap || item.common_trap) && (
            <div className="rounded-xl border border-[var(--negative-line)] bg-[var(--negative-bg)] px-4 py-3 text-sm text-[var(--ink)]">
              <span className="font-semibold text-[var(--negative)] mr-1">Common Trap:</span>
              <SmartPhysicsText text={p3.common_trap || item.common_trap} />
            </div>
          )}

          {item.topper_tip && (
            <div className="pv2-well text-xs text-[var(--accent)]">
              <strong>Topper Tip: </strong>
              <SmartPhysicsText text={item.topper_tip} />
            </div>
          )}
        </motion.div>
      )}

      <ResourcePeekBar
        formulaIds={item.formula_ids}
        visualRefs={item.visual_refs}
        onOpenFormula={onOpenFormula}
        onOpenDiagram={onOpenDiagram}
      />
    </div>
  );
}

/* --- 5. Case Study 4M (Sub-question tabbed so only 1 sub-part shows at once) --- */
function CaseStudyDrill({ item, onMarkSolved, onOpenFormula, onOpenDiagram }) {
  const subs = item.sub_questions || [];
  const [subIdx, setSubIdx] = useState(0);
  const [useOr, setUseOr] = useState(false);
  const [showSolution, setShowSolution] = useState(false);

  useEffect(() => {
    setSubIdx(0);
    setUseOr(false);
    setShowSolution(false);
  }, [item.id]);

  const rawSub = subs[subIdx] || subs[0];
  const activeSub = useOr && rawSub?.or_option ? rawSub.or_option : rawSub;

  const handleReveal = () => {
    setShowSolution(true);
    if (subIdx === subs.length - 1) onMarkSolved?.(item.id, true);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-[var(--accent)]">
          CBSE 4-Mark Case Study
        </span>
        {item.source_tag && (
          <span className="pv2-mono text-[11px] text-[var(--faint)]">{item.source_tag}</span>
        )}
      </div>

      {/* Case Passage */}
      <div className="pv2-well space-y-1.5">
        <div className="text-[11px] font-semibold text-[var(--accent)]">Read Scenario</div>
        <ScannablePhysicsPoints text={item.passage_latex} alwaysBullets />
      </div>

      {/* Sub-question Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {subs.map((sq, idx) => (
          <button
            key={sq.part_label || idx}
            type="button"
            onClick={() => {
              setSubIdx(idx);
              setUseOr(false);
              setShowSolution(false);
            }}
            className={`pv2-mono text-xs px-3 py-1.5 rounded-lg border cursor-pointer transition-colors ${
              subIdx === idx
                ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                : 'bg-[var(--raised)] border-[var(--border)] text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            Part {sq.part_label} ({sq.cbse_marks}M)
          </button>
        ))}

        {rawSub?.or_option && (
          <button
            type="button"
            onClick={() => {
              setUseOr((o) => !o);
              setShowSolution(false);
            }}
            className="pv2-ctrl-btn !h-[30px]"
          >
            {useOr ? 'Show Main (iv)' : 'Switch to OR Choice'}
          </button>
        )}
      </div>

      {activeSub && (
        <div className="space-y-3">
          <div className="pv2-well space-y-2">
            <div className="flex items-center justify-between text-xs text-[var(--accent)] font-semibold">
              <span>Sub-Question {activeSub.part_label}</span>
              <span>{activeSub.cbse_marks} Mark(s)</span>
            </div>
            <p className="text-[15px] text-[var(--ink)] leading-relaxed">
              <SmartPhysicsText text={activeSub.question_latex} />
            </p>
            {activeSub.checkpoint_hint && (
              <p className="text-xs text-[var(--muted)] pt-1 border-t border-[var(--rule)]">
                <strong>Hint: </strong>
                <SmartPhysicsText text={activeSub.checkpoint_hint} />
              </p>
            )}
          </div>

          {!showSolution ? (
            <button type="button" onClick={handleReveal} className="pv2-primary-btn w-full">
              <Eye size={15} />
              <span>Reveal Marking Steps for {activeSub.part_label}</span>
            </button>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-2.5"
            >
              {(activeSub.solution_steps || []).map((st, idx) => (
                <div key={idx} className="pv2-well space-y-1.5">
                  <div className="flex justify-between text-xs text-[var(--accent)] pv2-mono">
                    <span>Step {st.step_no || idx + 1}</span>
                    {st.cbse_marks != null && <span>+{st.cbse_marks}M</span>}
                  </div>
                  <p className="text-sm text-[var(--ink)]">
                    <SmartPhysicsText text={st.plain_english_move} />
                  </p>
                  {st.math_latex && (
                    <div className="pv2-math-box">
                      <SafeBlockMath math={st.math_latex} />
                    </div>
                  )}
                </div>
              ))}
              {activeSub.final_answer_latex && (
                <div className="rounded-xl border border-[var(--positive-line)] bg-[var(--positive-bg)] p-3.5 text-sm text-[var(--ink)]">
                  <strong className="text-[var(--positive)] mr-1.5">Final Answer:</strong>
                  <SafeInlineMath math={activeSub.final_answer_latex} />
                </div>
              )}
            </motion.div>
          )}
        </div>
      )}

      <ResourcePeekBar
        formulaIds={item.formula_ids}
        visualRefs={item.visual_refs}
        onOpenFormula={onOpenFormula}
        onOpenDiagram={onOpenDiagram}
      />
    </div>
  );
}

/* ==========================================================================
   Main Practice Studio Shell
   ========================================================================== */
export default function PhysicsPracticeStudio({
  questionContent,
  studyContent = null,
  chapterId = 'electric-charges',
}) {
  const [searchParams] = useSearchParams();
  const tierParam = searchParams.get('tier');

  const practice = useMemo(
    () => normalizePhysicsPractice(questionContent, chapterId),
    [questionContent, chapterId]
  );
  const studyData = useMemo(
    () => (studyContent ? normalizePhysicsV2(studyContent, chapterId) : null),
    [studyContent, chapterId]
  );

  const stored = useMemo(() => loadStoredPractice(chapterId), [chapterId]);

  const [isPaper, setIsPaper] = useState(() => {
    try {
      return localStorage.getItem('lumina-pv2-paper') === '1';
    } catch {
      return false;
    }
  });

  const [activeTier, setActiveTier] = useState(() =>
    ['weak', 'moderate', 'topper'].includes(tierParam) ? tierParam : null
  );
  const [unlockedTierNum, setUnlockedTierNum] = useState(() => {
    const paramLevel = PHYSICS_PRACTICE_PROFILES[tierParam]?.levelNum || 1;
    return Math.max(stored?.unlockedTierNum || 1, paramLevel);
  });
  const [qIndexByTier, setQIndexByTier] = useState(
    () => stored?.qIndexByTier || { weak: 0, moderate: 0, topper: 0 }
  );
  const [solvedIds, setSolvedIds] = useState(() => new Set(stored?.solvedIds || []));
  const [mobileMapOpen, setMobileMapOpen] = useState(false);
  const [mathHelpOpen, setMathHelpOpen] = useState(false);
  const [peekResource, setPeekResource] = useState(null);
  const [unlockEvent, setUnlockEvent] = useState(null);

  const togglePaper = useCallback(() => {
    setIsPaper((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('lumina-pv2-paper', next ? '1' : '0');
      } catch {}
      return next;
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        `lumina-pv2-practice-${chapterId}`,
        JSON.stringify({
          unlockedTierNum,
          qIndexByTier,
          solvedIds: Array.from(solvedIds),
        })
      );
    } catch {}
  }, [chapterId, unlockedTierNum, qIndexByTier, solvedIds]);

  const activeTierData = activeTier ? practice?.tiers?.[activeTier] : null;
  const items = activeTierData?.items || [];
  const rawIdx = activeTier ? qIndexByTier[activeTier] || 0 : 0;
  const currentIdx = Math.min(Math.max(0, rawIdx), Math.max(0, items.length - 1));
  const currentItem = items[currentIdx] || null;

  useEffect(() => {
    if (!activeTier || !currentItem || !practice) return;
    recordLastActivity({
      path: `/subjects/physics/chapters/${chapterId}/practice?tier=${activeTier}`,
      title: practice.meta.chapter_title,
      section: 'Physics Practice',
      detail: `${activeTierData?.shortName} · Q${currentIdx + 1}/${items.length}`,
    });
  }, [activeTier, currentItem, practice, chapterId, activeTierData?.shortName, currentIdx, items.length]);

  const goToIndex = useCallback(
    (idx) => {
      if (!activeTier) return;
      const clamped = Math.min(Math.max(0, idx), Math.max(0, items.length - 1));
      setQIndexByTier((prev) => ({ ...prev, [activeTier]: clamped }));
      setMobileMapOpen(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [activeTier, items.length]
  );

  const handleMarkSolved = useCallback((id) => {
    setSolvedIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  }, []);

  const handleAdvanceTier = (nextTierId) => {
    const nextProfile = PHYSICS_PRACTICE_PROFILES[nextTierId];
    if (!nextProfile) return;
    setUnlockedTierNum((prev) => Math.max(prev, nextProfile.levelNum));
    setActiveTier(nextTierId);
    setUnlockEvent({
      levelNum: nextProfile.levelNum,
      title: `${nextProfile.name} Unlocked`,
      subtitle: nextProfile.description,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!practice) return null;

  const handleOpenFormula = useCallback(
    (fid) => {
      const f = studyData?.formulaMap?.[fid];
      if (f) setPeekResource({ type: 'formula', item: f });
    },
    [studyData]
  );

  const handleOpenDiagram = useCallback(
    (vid) => {
      const d = studyData?.diagramMap?.[vid];
      if (d) {
        setPeekResource({ type: 'diagram', item: d });
        return;
      }
      const g = studyData?.graphMap?.[vid];
      if (g) setPeekResource({ type: 'graph', item: g });
    },
    [studyData]
  );

  const notesUrl = `/subjects/physics/chapters/${chapterId}/notes`;
  const pct = items.length > 0 ? Math.round(((currentIdx + 1) / items.length) * 100) : 0;

  return (
    <div className={`pv2-root ${isPaper ? 'is-paper' : ''}`}>
      {!activeTier ? (
        <div className="max-w-5xl mx-auto px-4 sm:px-8 pt-6 pb-16">
          <header className="flex items-center justify-between gap-3 pb-5 border-b border-[var(--rule)]">
            <Link to={notesUrl} className="pv2-back-link">
              <ArrowLeft size={15} />
              <span>Back to Study Notes</span>
            </Link>
            <div className="flex items-center gap-2">
              {studyData?.level1?.unit_math_survival_strip && (
                <button
                  type="button"
                  className="pv2-ctrl-btn"
                  onClick={() => setMathHelpOpen(true)}
                >
                  <Calculator size={13} />
                  <span className="hidden sm:inline">Constants & Math</span>
                </button>
              )}
              <button type="button" className="pv2-ctrl-btn" onClick={togglePaper}>
                {isPaper ? <Moon size={13} /> : <Sun size={13} />}
                <span className="hidden sm:inline">{isPaper ? 'Night' : 'Day'}</span>
              </button>
            </div>
          </header>

          <section className="pt-8 pb-8 max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--accent)] bg-[var(--accent-soft)] border border-[var(--accent-line)] px-3 py-1 rounded-md mb-4">
              <Target size={13} />
              <span>Focused Board Practice · 1 Question at a Time</span>
            </div>
            <h1 className="pv2-serif text-3xl sm:text-4xl text-[var(--ink)] mb-3">
              {practice.meta.chapter_title} · Practice
            </h1>
            <p className="text-sm sm:text-base text-[var(--muted)] leading-relaxed">
              Every drill matches CBSE board marking schemes — solve one step calmly before checking the rubric.
            </p>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {TIER_ORDER.map((tId) => {
              const tier = practice.tiers[tId];
              return (
                <button
                  key={tId}
                  type="button"
                  onClick={() => {
                    setUnlockedTierNum((p) => Math.max(p, tier.levelNum));
                    setActiveTier(tId);
                  }}
                  className="group text-left rounded-2xl p-6 border bg-[var(--surface)] border-[var(--border)] hover:border-[var(--accent-line)] flex flex-col justify-between gap-5 transition-colors cursor-pointer"
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="pv2-mono text-[11px] font-semibold px-2.5 py-1 rounded-md bg-[var(--accent-soft)] text-[var(--accent)] border border-[var(--accent-line)]">
                        Level {tier.levelNum}
                      </span>
                      <span className="pv2-mono text-xs text-[var(--faint)]">
                        {tier.items.length} Drills
                      </span>
                    </div>
                    <h2 className="pv2-serif text-xl text-[var(--ink)]">{tier.name}</h2>
                    <p className="text-xs sm:text-sm text-[var(--muted)] leading-relaxed">
                      {tier.goal || tier.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-[var(--rule)] flex items-center justify-between text-xs font-semibold text-[var(--accent)]">
                    <span>Start Level {tier.levelNum} Practice</span>
                    <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="pv2-shell">
          {/* Desktop Question Rail */}
          <aside className="pv2-rail" aria-label="Practice question list">
            <div className="pv2-rail-head">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTier(null)}
                  className="pv2-back-link bg-transparent border-0 p-0 cursor-pointer"
                >
                  <ArrowLeft size={14} />
                  <span>All Practice Levels</span>
                </button>
                <Link to={notesUrl} className="text-[11px] text-[var(--accent)] hover:underline">
                  Notes
                </Link>
              </div>
              <h2 className="pv2-rail-title">{practice.meta.chapter_title}</h2>

              <div className="pv2-tier-trail">
                {TIER_ORDER.map((tId) => {
                  const p = PHYSICS_PRACTICE_PROFILES[tId];
                  const isLocked = p.levelNum > unlockedTierNum;
                  return (
                    <button
                      key={tId}
                      type="button"
                      disabled={isLocked}
                      onClick={() => setActiveTier(tId)}
                      className={`pv2-tier-chip ${activeTier === tId ? 'is-active' : ''} ${
                        isLocked ? 'is-locked' : ''
                      }`}
                    >
                      {isLocked && <Lock size={10} />}
                      <span>L{p.levelNum}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pv2-rail-scroll">
              {items.map((it, idx) => {
                const isCurrent = idx === currentIdx;
                const isSolved = solvedIds.has(it.id);
                return (
                  <button
                    key={it.id || idx}
                    type="button"
                    onClick={() => goToIndex(idx)}
                    className={`pv2-mod-btn ${isCurrent ? 'is-current' : ''}`}
                  >
                    <div className="min-w-0 flex items-center gap-2.5">
                      <span
                        className={`pv2-mono text-[11px] w-6 h-6 rounded-md flex items-center justify-center shrink-0 ${
                          isCurrent
                            ? 'bg-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                            : isSolved
                            ? 'bg-[var(--positive-bg)] text-[var(--positive)]'
                            : 'bg-[var(--ground)] text-[var(--faint)]'
                        }`}
                      >
                        {isSolved && !isCurrent ? <Check size={12} /> : idx + 1}
                      </span>
                      <span className="text-xs font-medium truncate">
                        {DRILL_TYPE_LABELS[it.drill_type] || `Drill ${idx + 1}`}
                      </span>
                    </div>
                    <span className="pv2-mono text-[11px] text-[var(--faint)]">
                      {it.cbse_marks || 1}M
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* Main Workspace */}
          <div className="pv2-main-col">
            <header className="pv2-topbar">
              <div className="pv2-topbar-inner">
                <div className="pv2-topbar-meta">
                  <div className="pv2-breadcrumb">
                    <button
                      type="button"
                      onClick={() => setActiveTier(null)}
                      className="md:hidden inline-flex items-center gap-1 text-[var(--muted)] bg-transparent border-0 p-0 mr-1 cursor-pointer"
                      aria-label="Back to practice levels"
                    >
                      <ArrowLeft size={13} />
                    </button>
                    <span className="whitespace-nowrap">{activeTierData?.shortName} Practice</span>
                    <span>·</span>
                    <span className="whitespace-nowrap">Q{currentIdx + 1}/{items.length}</span>
                  </div>
                  <div className="pv2-where-line">
                    {DRILL_TYPE_LABELS[currentItem?.drill_type] || 'Drill'} ({currentItem?.cbse_marks || 1} Marks)
                  </div>
                </div>

                <div className="pv2-controls">
                  <Link to={notesUrl} className="pv2-practice-pill">
                    <BookOpen size={13} />
                    <span className="hidden sm:inline">Study Notes</span>
                  </Link>
                  {studyData?.level1?.unit_math_survival_strip && (
                    <button
                      type="button"
                      className="pv2-ctrl-btn"
                      onClick={() => setMathHelpOpen(true)}
                      aria-label="Constants and Math Help"
                    >
                      <Calculator size={13} />
                      <span className="hidden sm:inline">Math Help</span>
                    </button>
                  )}
                  <button
                    type="button"
                    className="pv2-ctrl-btn"
                    onClick={togglePaper}
                    aria-label={isPaper ? 'Dark mode' : 'Paper mode'}
                  >
                    {isPaper ? <Moon size={13} /> : <Sun size={13} />}
                  </button>
                </div>
              </div>

              <div className="pv2-progress-bar-wrap">
                <div className="pv2-progress-track">
                  <motion.div
                    className="pv2-progress-fill"
                    initial={false}
                    animate={{ width: `${pct}%` }}
                  />
                </div>
                <span className="pv2-mono text-[11px] text-[var(--faint)] shrink-0">
                  {pct}% · {currentIdx + 1}/{items.length}
                </span>
              </div>
            </header>

            <main className="pv2-workspace">
              <AnimatePresence mode="wait">
                <motion.article
                  key={currentItem?.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2 }}
                  className="pv2-card"
                >
                  {currentItem && (
                    <>
                      {(currentItem.drill_type === 'formula_unit_mcq' ||
                        currentItem.drill_type === 'assertion_reason_trap') && (
                        <McqOrArDrill
                          item={currentItem}
                          onMarkSolved={handleMarkSolved}
                          onOpenFormula={handleOpenFormula}
                          onOpenDiagram={handleOpenDiagram}
                        />
                      )}

                      {currentItem.drill_type === 'spot_the_mistake' && (
                        <SpotMistakeDrill
                          item={currentItem}
                          onMarkSolved={handleMarkSolved}
                          onOpenFormula={handleOpenFormula}
                          onOpenDiagram={handleOpenDiagram}
                        />
                      )}

                      {currentItem.drill_type === 'missing_step_derivation' && (
                        <MissingStepDerivationDrill
                          item={currentItem}
                          onMarkSolved={handleMarkSolved}
                          onOpenFormula={handleOpenFormula}
                          onOpenDiagram={handleOpenDiagram}
                        />
                      )}

                      {(currentItem.drill_type === 'pen_paper_numerical' ||
                        currentItem.drill_type === 'board_pyq_subjective' ||
                        currentItem.drill_type === 'graph_diagram_twist') && (
                        <StagedSubjectiveDrill
                          item={currentItem}
                          studyData={studyData}
                          onMarkSolved={handleMarkSolved}
                          onOpenFormula={handleOpenFormula}
                          onOpenDiagram={handleOpenDiagram}
                        />
                      )}

                      {currentItem.drill_type === 'case_study_4m' && (
                        <CaseStudyDrill
                          item={currentItem}
                          onMarkSolved={handleMarkSolved}
                          onOpenFormula={handleOpenFormula}
                          onOpenDiagram={handleOpenDiagram}
                        />
                      )}
                    </>
                  )}

                  <footer className="pv2-footer">
                    <button
                      type="button"
                      onClick={() => goToIndex(currentIdx - 1)}
                      disabled={currentIdx === 0}
                      className="pv2-secondary-btn"
                    >
                      <ChevronLeft size={15} />
                      <span>Previous Question</span>
                    </button>

                    <span className="pv2-mono text-xs text-[var(--faint)]">
                      {currentItem?.id} · {currentIdx + 1}/{items.length}
                    </span>

                    {currentIdx < items.length - 1 ? (
                      <button
                        type="button"
                        onClick={() => goToIndex(currentIdx + 1)}
                        className="pv2-primary-btn"
                      >
                        <span>Next Question</span>
                        <ChevronRight size={15} />
                      </button>
                    ) : activeTierData?.nextTier ? (
                      <button
                        type="button"
                        onClick={() => handleAdvanceTier(activeTierData.nextTier)}
                        className="pv2-primary-btn"
                      >
                        <span>Unlock {activeTierData.nextLabel}</span>
                        <Sparkles size={15} />
                      </button>
                    ) : (
                      <Link to={notesUrl} className="pv2-primary-btn">
                        <BookOpen size={14} />
                        <span>Finish Practice</span>
                      </Link>
                    )}
                  </footer>
                </motion.article>
              </AnimatePresence>
            </main>
          </div>
        </div>
      )}

      {/* Mobile Bottom Dock */}
      {activeTier && (
        <div className="pv2-mobile-dock" role="navigation" aria-label="Mobile practice controls">
          <button
            type="button"
            className="pv2-dock-btn"
            disabled={currentIdx === 0}
            onClick={() => goToIndex(currentIdx - 1)}
          >
            <ChevronLeft size={15} />
            <span>Prev</span>
          </button>

          <button type="button" className="pv2-dock-btn" onClick={() => setMobileMapOpen(true)}>
            <MapIcon size={14} className="text-[var(--accent)]" />
            <span>Q {currentIdx + 1}/{items.length}</span>
          </button>

          {currentIdx < items.length - 1 ? (
            <button
              type="button"
              className="pv2-dock-btn is-primary"
              onClick={() => goToIndex(currentIdx + 1)}
            >
              <span>Next</span>
              <ChevronRight size={15} />
            </button>
          ) : activeTierData?.nextTier ? (
            <button
              type="button"
              className="pv2-dock-btn is-primary"
              onClick={() => handleAdvanceTier(activeTierData.nextTier)}
            >
              <span>L{activeTierData.levelNum + 1}</span>
              <ArrowRight size={15} />
            </button>
          ) : (
            <Link to={notesUrl} className="pv2-dock-btn is-primary">
              <span>Notes</span>
            </Link>
          )}
        </div>
      )}

      {/* Mobile Question Sheet */}
      <AnimatePresence>
        {mobileMapOpen && activeTier && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-end"
            onClick={() => setMobileMapOpen(false)}
          >
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-h-[80vh] rounded-t-2xl bg-[var(--surface)] border-t border-[var(--border)] flex flex-col"
            >
              <div className="p-4 border-b border-[var(--rule)] flex items-center justify-between">
                <div className="text-sm font-semibold text-[var(--ink)]">{activeTierData?.name}</div>
                <button type="button" onClick={() => setMobileMapOpen(false)} className="pv2-ctrl-btn">
                  <X size={15} />
                </button>
              </div>
              <div className="p-3 overflow-y-auto space-y-1.5">
                {items.map((it, idx) => (
                  <button
                    key={it.id || idx}
                    type="button"
                    onClick={() => goToIndex(idx)}
                    className={`pv2-mod-btn ${idx === currentIdx ? 'is-current' : ''}`}
                  >
                    <span className="text-xs font-medium">
                      {idx + 1}. {DRILL_TYPE_LABELS[it.drill_type] || it.id}
                    </span>
                    <span className="pv2-mono text-xs text-[var(--faint)]">{it.cbse_marks || 1}M</span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Inline Formula/Diagram Peek Modal */}
      <AnimatePresence>
        {peekResource && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setPeekResource(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className={`w-full rounded-2xl bg-[var(--surface)] border border-[var(--border)] p-6 space-y-4 max-h-[85vh] overflow-y-auto ${
                peekResource.type === 'diagram' && hasPhysicsVisual(peekResource.item.id)
                  ? 'max-w-2xl'
                  : 'max-w-lg'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="pv2-mono text-xs font-semibold text-[var(--accent)]">
                  {peekResource.type === 'formula'
                    ? `Formula Peek · ${peekResource.item.id}`
                    : peekResource.type === 'graph'
                    ? `Graph Peek · ${peekResource.item.id}`
                    : `Diagram Rule · ${peekResource.item.id}`}
                </span>
                <button type="button" onClick={() => setPeekResource(null)} className="pv2-ctrl-btn">
                  <X size={14} />
                </button>
              </div>

              {peekResource.type === 'formula' ? (
                <div className="space-y-3">
                  {peekResource.item.title && (
                    <h3 className="pv2-serif text-lg text-[var(--ink)]">{peekResource.item.title}</h3>
                  )}
                  <div className="pv2-math-box py-4">
                    <SafeBlockMath
                      math={peekResource.item.exam_formula_latex || peekResource.item.formula_latex}
                    />
                  </div>
                  {Array.isArray(peekResource.item.symbols_table) &&
                  peekResource.item.symbols_table.length > 0 ? (
                    <div className="grid grid-cols-1 gap-1.5">
                      {peekResource.item.symbols_table.map((row, idx) => (
                        <div
                          key={idx}
                          className="rounded-lg bg-[var(--raised)] border border-[var(--border)] px-3 py-1.5 flex items-center justify-between gap-2 text-xs"
                        >
                          <span className="text-[var(--ink)] truncate">
                            <span className="text-[var(--accent)] font-semibold mr-1.5">
                              <SafeInlineMath math={row.sym} />
                            </span>
                            {row.means}
                          </span>
                          <span className="pv2-mono text-[11px] text-[var(--muted)] shrink-0">
                            {row.unit}
                          </span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    peekResource.item.symbols_and_units && (
                      <div className="pv2-well text-sm text-[var(--ink)]">
                        <SmartPhysicsText text={peekResource.item.symbols_and_units} />
                      </div>
                    )
                  )}
                  {peekResource.item.when_to_use && (
                    <p className="text-sm text-[var(--muted)]">
                      <strong className="text-[var(--ink)]">Use when: </strong>
                      <SmartPhysicsText text={peekResource.item.when_to_use} />
                    </p>
                  )}
                </div>
              ) : peekResource.type === 'graph' ? (
                <div className="space-y-3">
                  <h3 className="pv2-serif text-lg text-[var(--ink)]">{peekResource.item.title}</h3>
                  <PhysicsGraphPlot graph={peekResource.item} compact />
                </div>
              ) : (
                <div className="space-y-3">
                  <h3 className="pv2-serif text-xl text-[var(--ink)]">{peekResource.item.title}</h3>
                  <PhysicsVisual id={peekResource.item.id} alt={peekResource.item.title} />
                  <div className="pv2-well text-sm text-[var(--ink)] space-y-1.5">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--accent)]">
                      <Compass size={13} />
                      <span>Examiner Drawing Checklist</span>
                    </div>
                    <ScannablePhysicsPoints text={peekResource.item.exam_drawing_rule} alwaysBullets />
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Constants & Math Help Modal (Accessible during Practice) */}
      <AnimatePresence>
        {mathHelpOpen && studyData?.level1?.unit_math_survival_strip && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setMathHelpOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl max-h-[85vh] rounded-2xl bg-[var(--surface)] border border-[var(--border)] flex flex-col overflow-hidden"
            >
              <div className="p-5 border-b border-[var(--rule)] flex items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-semibold text-[var(--accent)] flex items-center gap-1.5">
                    <Calculator size={13} />
                    <span>Quick Reference</span>
                  </div>
                  <h3 className="pv2-serif text-xl text-[var(--ink)] mt-0.5">
                    Constants, SI Prefixes & Math Help
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setMathHelpOpen(false)}
                  className="pv2-ctrl-btn"
                  aria-label="Close Math Help"
                >
                  <X size={15} />
                </button>
              </div>
              <div className="p-5 overflow-y-auto">
                <MathAndConstantsView strip={studyData.level1.unit_math_survival_strip} />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <LevelUnlockOverlay unlockEvent={unlockEvent} onDismiss={() => setUnlockEvent(null)} />
    </div>
  );
}
