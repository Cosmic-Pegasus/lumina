import React from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Check, Compass, Lightbulb, Sparkles, Target } from 'lucide-react';
import PhysicsGraphPlot from '../PhysicsGraphPlot';
import { OptionList, AnswerFeedback, Reveal } from '../../EnglishV2/calm/CalmPractice';
import { MathLine, Prose, Chip, Callout, Figure, firstVisual, TapReveal, MarksChip, PhysicsText } from './PhysicsBits';

export const AR_OPTIONS = [
  'A. Both Assertion and Reason are true, and Reason is the correct explanation of Assertion.',
  'B. Both Assertion and Reason are true, but Reason is not the correct explanation of Assertion.',
  'C. Assertion is true, but Reason is false.',
  'D. Assertion is false, but Reason is true.',
];

const renderLatex = (t) => <PhysicsText text={t} />;

/* ── Shared pieces ────────────────────────────────────────────────────── */

export function TaskVisual({ refs, graphMap }) {
  const fig = firstVisual(refs);
  const graphId = (refs || []).find((id) => /GRF/i.test(id) && graphMap?.[id]);
  if (!fig && !graphId) return null;
  return (
    <div className="ph-stack">
      {fig && <Figure id={fig} />}
      {!fig && graphId && (
        <div className="ph-graph">
          <PhysicsGraphPlot graph={graphMap[graphId]} />
        </div>
      )}
    </div>
  );
}

function QuestionCard({ source, marks, text, children }) {
  return (
    <section className="ph-question">
      <div className="ph-question-top">
        {source && <Chip>{source}</Chip>}
        <MarksChip marks={marks} label={marks === 1 ? ' mark' : ' marks'} />
      </div>
      <Prose text={text} className="is-serif" />
      {children}
    </section>
  );
}

/** Self-marking: tick each step you got, watch the score fill. */
export function RubricSteps({ steps = [], ticks = {}, onToggle, idPrefix }) {
  const reduceMotion = useReducedMotion();
  const total = steps.reduce((n, s) => n + (Number(s.cbse_marks) || 0), 0);
  const got = steps.reduce((n, s, i) => n + (ticks[`${idPrefix}-${i}`] ? Number(s.cbse_marks) || 0 : 0), 0);
  return (
    <div className="ph-rubric">
      {total > 0 && (
        <div className="ph-rubric-meter" aria-live="polite">
          <span className="ph-rubric-score">
            <strong>{got}</strong> / {total} marks
          </span>
          <span className="ph-rubric-track">
            <motion.span
              initial={false}
              animate={{ width: `${total ? (got / total) * 100 : 0}%` }}
              transition={reduceMotion ? { duration: 0 } : { type: 'spring', stiffness: 160, damping: 24 }}
            />
          </span>
          <span className="ph-rubric-help">Tick each step you wrote</span>
        </div>
      )}
      {steps.map((s, i) => {
        const key = `${idPrefix}-${i}`;
        const on = Boolean(ticks[key]);
        return (
          <motion.div
            key={key}
            className={`ph-rstep ${on ? 'is-on' : ''}`}
            initial={reduceMotion ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.32, delay: 0.06 * i, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="ph-rstep-head">
              {s.part_label && <span className="ph-rstep-part">{s.part_label}</span>}
              <span className="ph-rstep-move">
                <PhysicsText text={s.plain_english_move || `Step ${s.step_no || i + 1}`} />
              </span>
              <MarksChip marks={s.cbse_marks} />
            </div>
            <MathLine latex={s.math_latex || s.expected_math_latex} />
            {onToggle && (
              <button
                type="button"
                className={`ph-tick ${on ? 'is-on' : ''}`}
                onClick={() => onToggle(key)}
                aria-pressed={on}
              >
                <span className="ph-tick-box">
                  <AnimatePresence initial={false}>
                    {on && (
                      <motion.span
                        initial={reduceMotion ? false : { scale: 0.3, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.3, opacity: 0 }}
                        transition={{ type: 'spring', stiffness: 520, damping: 26 }}
                        style={{ display: 'flex' }}
                      >
                        <Check size={12} strokeWidth={3} />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                <span><PhysicsText text={s.tickable_check || 'I got this step'} /></span>
              </button>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}

function Extras({ trap, tip }) {
  if (!trap && !tip) return null;
  return (
    <div className="ph-stack">
      {trap && (
        <Callout tone="warn" title="The common trap">
          <Prose text={trap} />
        </Callout>
      )}
      {tip && (
        <Callout tone="accent" title="Topper tip" icon={Sparkles}>
          <Prose text={tip} />
        </Callout>
      )}
    </div>
  );
}

/* ── MCQ & Assertion–Reason ───────────────────────────────────────────── */

export function McqTask({ item, choice, onChoose, graphMap }) {
  const options = (item.options || []).map((o) => `${o.key}. ${o.text_latex}`);
  return (
    <div className="ph-stack ph-task">
      <QuestionCard source={item.source_tag} marks={item.cbse_marks} text={item.question_latex} />
      <TaskVisual refs={item.visual_refs} graphMap={graphMap} />
      <OptionList
        options={options}
        selectedKey={choice}
        correctKey={item.correct_option}
        onSelect={(key) => onChoose(key)}
        label="Options"
        renderText={renderLatex}
      />
      <AnswerFeedback show={Boolean(choice)} isRight={choice === item.correct_option} correctKey={item.correct_option}>
        <div className="ph-stack">
          {item.instant_why && <Prose text={item.instant_why} />}
          {item.common_trap && (
            <p className="ph-feedback-trap">
              <Lightbulb size={13} />
              <span>
                <PhysicsText text={item.common_trap} />
              </span>
            </p>
          )}
        </div>
      </AnswerFeedback>
    </div>
  );
}

export function AssertionTask({ item, choice, onChoose, graphMap }) {
  return (
    <div className="ph-stack ph-task">
      <div className="ph-ar">
        <div className="ph-ar-card">
          <span className="ph-ar-tag">Assertion</span>
          <Prose text={item.assertion_latex} className="is-serif" />
        </div>
        <div className="ph-ar-card">
          <span className="ph-ar-tag is-reason">Reason</span>
          <Prose text={item.reason_latex} className="is-serif" />
        </div>
      </div>
      <TaskVisual refs={item.visual_refs} graphMap={graphMap} />
      <OptionList
        options={AR_OPTIONS}
        selectedKey={choice}
        correctKey={item.correct_option}
        onSelect={(key) => onChoose(key)}
        label="Options"
      />
      <AnswerFeedback show={Boolean(choice)} isRight={choice === item.correct_option} correctKey={item.correct_option}>
        <Prose text={item.verdict_breakdown} />
      </AnswerFeedback>
      <Reveal show={Boolean(choice)}>
        <Extras trap={item.common_trap} tip={item.topper_tip} />
      </Reveal>
    </div>
  );
}

/* ── Three-stage problems: question → setup → full solution ─────────── */

export function StagedTask({ item, stage = 1, ticks, onToggleTick, graphMap }) {
  const s1 = item.stage_1_prompt || {};
  const s2 = item.stage_2_checkpoint || {};
  const s3 = item.stage_3_solution_rubric || {};
  const cue = s1.given_finder_cue || s2.setup_hint;
  return (
    <div className="ph-stack ph-task">
      <QuestionCard source={item.source_tag} marks={item.cbse_marks} text={s1.question_latex} />
      <TaskVisual refs={item.visual_refs} graphMap={graphMap} />
      {stage === 1 && cue && (
        <TapReveal prompt="Stuck? Tap for a nudge">
          <Callout tone="accent" title="Where to start" icon={Compass}>
            <Prose text={cue} />
          </Callout>
        </TapReveal>
      )}

      <Reveal show={stage >= 2}>
        <section className="ph-checkpoint">
          <span className="ph-label is-accent">
            <Target size={13} /> Check your setup
          </span>
          {(s2.formula_latex || s2.key_laws_or_formulas_latex) && (
            <MathLine latex={s2.formula_latex || s2.key_laws_or_formulas_latex} />
          )}
          {s2.substituted_setup_latex && (
            <div className="ph-checkpoint-sub">
              <span className="ph-label">Put the values in</span>
              <MathLine latex={s2.substituted_setup_latex} />
            </div>
          )}
          {stage >= 2 && cue && <Prose text={cue} className="ph-muted" />}
          {stage === 2 && <p className="ph-hint">Finish it on paper, then see the full board solution.</p>}
        </section>
      </Reveal>

      <Reveal show={stage >= 3}>
        <section className="ph-stack">
          <span className="ph-label">The board solution</span>
          <RubricSteps steps={s3.steps || []} ticks={ticks} onToggle={onToggleTick} idPrefix={item.id} />
          {s3.final_answer_latex && (
            <div className="ph-result">
              <span className="ph-label is-accent">Final answer</span>
              <MathLine latex={s3.final_answer_latex} />
            </div>
          )}
          <Extras trap={s3.common_trap || item.common_trap} tip={item.topper_tip} />
        </section>
      </Reveal>
    </div>
  );
}

/* ── Fill the missing derivation lines ────────────────────────────────── */

export function MissingStepTask({ item, revealedAll, shownBlanks = {}, onShowBlank, ticks, onToggleTick, graphMap }) {
  const reduceMotion = useReducedMotion();
  const solutions = Object.fromEntries((item.blank_solutions || []).map((b) => [b.step_no, b]));
  return (
    <div className="ph-stack ph-task">
      <QuestionCard source={item.source_tag} marks={item.cbse_marks} text={item.prompt_title}>
        <p className="ph-hint">Some lines are missing. Write them on paper, then open each one to check.</p>
      </QuestionCard>
      <TaskVisual refs={item.visual_refs} graphMap={graphMap} />
      <div className="ph-derive">
        {(item.given_steps || []).map((st) => {
          const sol = solutions[st.step_no];
          const open = revealedAll || shownBlanks[st.step_no];
          if (!st.is_blank) {
            return (
              <div key={st.step_no} className="ph-derive-line">
                <span className="ph-derive-n">{st.step_no}</span>
                <div className="ph-derive-body">
                  <MathLine latex={st.math_latex} />
                </div>
              </div>
            );
          }
          const key = `${item.id}-b${st.step_no}`;
          const on = Boolean(ticks[key]);
          return (
            <div key={st.step_no} className={`ph-derive-line is-blank ${open ? 'is-open' : ''}`}>
              <span className="ph-derive-n">{st.step_no}</span>
              <div className="ph-derive-body">
                <AnimatePresence mode="wait" initial={false}>
                  {open && sol ? (
                    <motion.div
                      key="open"
                      className="ph-stack"
                      initial={reduceMotion ? { opacity: 0 } : { opacity: 0, y: 6, filter: 'blur(3px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      transition={{ duration: 0.32 }}
                    >
                      <div className="ph-derive-move">
                        <PhysicsText text={sol.plain_english_move} />
                        <MarksChip marks={sol.cbse_marks} />
                      </div>
                      <MathLine latex={sol.expected_math_latex} />
                      <button
                        type="button"
                        className={`ph-tick ${on ? 'is-on' : ''}`}
                        onClick={() => onToggleTick(key)}
                        aria-pressed={on}
                      >
                        <span className="ph-tick-box">{on && <Check size={12} strokeWidth={3} />}</span>
                        <span><PhysicsText text={sol.tickable_check || 'I wrote this line'} /></span>
                      </button>
                    </motion.div>
                  ) : (
                    <motion.button
                      key="closed"
                      type="button"
                      className="ph-derive-slot"
                      onClick={() => onShowBlank(st.step_no)}
                      exit={{ opacity: 0, transition: { duration: 0.1 } }}
                    >
                      <span>{sol?.plain_english_move ? <PhysicsText text={sol.plain_english_move} /> : 'Missing line'}</span>
                      <span className="ph-derive-slot-cta">Check</span>
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </div>
          );
        })}
      </div>
      <Reveal show={revealedAll}>
        {item.where_marks_drop && (
          <Callout tone="warn" title="Where marks drop">
            <Prose text={item.where_marks_drop} />
          </Callout>
        )}
      </Reveal>
    </div>
  );
}

/* ── Spot the mistake ─────────────────────────────────────────────────── */

export function SpotMistakeTask({ item, pick, revealed, onPick, graphMap }) {
  const reduceMotion = useReducedMotion();
  const broken = item.broken_line_no;
  const done = revealed || pick !== undefined;
  return (
    <div className="ph-stack ph-task">
      <QuestionCard source={item.source_tag} marks={item.cbse_marks} text={item.problem_latex} />
      <TaskVisual refs={item.visual_refs} graphMap={graphMap} />
      <div className="ph-spot">
        <span className="ph-label">A student wrote this. Tap the line that goes wrong.</span>
        {(item.flawed_solution_lines || []).map((ln) => {
          const isBroken = ln.line_no === broken;
          const isPick = pick === ln.line_no;
          let state = '';
          if (done) state = isBroken ? 'is-broken' : isPick ? 'is-wrong' : 'is-dim';
          return (
            <motion.button
              key={ln.line_no}
              type="button"
              className={`ph-spot-line ${state}`}
              disabled={done}
              onClick={() => onPick(ln.line_no)}
              animate={!reduceMotion && isPick && !isBroken ? { x: [0, -6, 6, -4, 4, 0] } : {}}
              transition={{ duration: 0.4 }}
              whileTap={reduceMotion || done ? undefined : { scale: 0.99 }}
            >
              <span className="ph-spot-n">{ln.line_no}</span>
              <span className="ph-spot-math">
                <MathLine latex={ln.text_latex} wrap />
              </span>
            </motion.button>
          );
        })}
      </div>
      <Reveal show={done}>
        <div className="ph-stack">
          {pick !== undefined && (
            <div className={`ph-spot-verdict ${pick === broken ? 'is-right' : ''}`}>
              {pick === broken ? <Sparkles size={15} /> : <Lightbulb size={15} />}
              <span>{pick === broken ? 'You found it.' : `Close. The slip is on line ${broken}.`}</span>
            </div>
          )}
          <Callout tone="warn" title="Why it fails">
            <Prose text={item.why_it_fails} />
          </Callout>
          {item.corrected_line_latex && (
            <div className="ph-fixline">
              <span className="ph-label is-accent">Line {broken}, corrected</span>
              <MathLine latex={item.corrected_line_latex} />
            </div>
          )}
          {item.correct_final_answer_latex && (
            <div className="ph-result">
              <span className="ph-label is-accent">Correct answer</span>
              <MathLine latex={item.correct_final_answer_latex} />
            </div>
          )}
          <Extras trap={item.common_trap} />
        </div>
      </Reveal>
    </div>
  );
}

/* ── 4-mark case study ────────────────────────────────────────────────── */

export function CaseStudyTask({ item, subIdx = 0, onSubIdx, revealedSubs = {}, ticks, onToggleTick, graphMap }) {
  const reduceMotion = useReducedMotion();
  const subs = item.sub_questions || [];
  const safe = Math.min(subIdx, Math.max(0, subs.length - 1));
  const sq = subs[safe];
  const open = Boolean(revealedSubs[safe]);
  return (
    <div className="ph-stack ph-task">
      <section className="ph-passage">
        <div className="ph-question-top" style={{ marginBottom: 10 }}>
          {item.source_tag && <Chip>{item.source_tag}</Chip>}
          <MarksChip marks={item.cbse_marks} label=" marks" />
        </div>
        <Prose text={item.passage_latex} className="is-serif" />
      </section>
      <TaskVisual refs={item.visual_refs} graphMap={graphMap} />

      <div className="ev2-prac-subq-nav" role="tablist" aria-label="Parts of this case study">
        {subs.map((s, i) => (
          <button
            key={s.part_label || i}
            type="button"
            role="tab"
            aria-selected={i === safe}
            onClick={() => onSubIdx(i)}
            className={`ev2-prac-subq-pill ${i === safe ? 'is-active' : ''} ${revealedSubs[i] ? 'is-done' : ''}`}
          >
            {revealedSubs[i] && i !== safe ? <Check size={12} strokeWidth={3} /> : s.part_label || `(${i + 1})`}
          </button>
        ))}
      </div>

      {sq && (
        <AnimatePresence mode="wait" initial={false}>
          <motion.section
            key={safe}
            className="ph-stack"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
            transition={{ duration: 0.25 }}
          >
            <div className="ph-subq">
              <div className="ph-question-top">
                <span className="ph-rstep-part">{sq.part_label}</span>
                <MarksChip marks={sq.cbse_marks} label={sq.cbse_marks === 1 ? ' mark' : ' marks'} />
              </div>
              <Prose text={sq.question_latex} className="ph-ask" />
            </div>
            {!open && sq.checkpoint_hint && (
              <TapReveal prompt="Need a hint?">
                <Callout tone="accent" title="Hint" icon={Compass}>
                  <Prose text={sq.checkpoint_hint} />
                </Callout>
              </TapReveal>
            )}
            <Reveal show={open}>
              <div className="ph-stack">
                <RubricSteps steps={sq.solution_steps || []} ticks={ticks} onToggle={onToggleTick} idPrefix={`${item.id}-${safe}`} />
                {sq.final_answer_latex && (
                  <div className="ph-result">
                    <span className="ph-label is-accent">Answer</span>
                    <MathLine latex={sq.final_answer_latex} />
                  </div>
                )}
              </div>
            </Reveal>
          </motion.section>
        </AnimatePresence>
      )}
    </div>
  );
}
