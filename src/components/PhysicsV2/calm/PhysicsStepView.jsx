import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowRight, Compass, PencilRuler, Quote, Ruler } from 'lucide-react';
import { SafeInlineMath } from '../../LatexText';
import PhysicsGraphPlot from '../PhysicsGraphPlot';
import PhysicsExampleDiagram from '../PhysicsExampleDiagram';
import { StepTransition, CalmStepHeader, BeatList, CalmActionBar, useBeatReveal } from '../../EnglishV2/calm/CalmStep';
import { stripLevelPrefix } from '../../EnglishV2/calmPath';
import {
  MathLine,
  Prose,
  Chip,
  Callout,
  Figure,
  firstVisual,
  TapReveal,
  TryFirst,
  WorkingLine,
  FormulaCard,
  FormulaLinks,
  MarksChip,
  PhysicsText,
  tidyPhysics,
} from './PhysicsBits';

/** Data strings sometimes carry a literal "\n" between lines; LaTeX commands (\nabla, \neq) stay intact. */
const lines = (text) =>
  String(text || '')
    .replace(/\\n(?=[A-Z0-9\s(]|$)/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

function Stagger({ children, className = '' }) {
  const reduceMotion = useReducedMotion();
  return (
    <div className={className}>
      {React.Children.toArray(children).map((child, i) => (
        <motion.div
          key={i}
          initial={reduceMotion ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.32, delay: 0.05 * i, ease: [0.22, 1, 0.36, 1] }}
        >
          {child}
        </motion.div>
      ))}
    </div>
  );
}

function MultiLine({ text, className = '' }) {
  const ls = lines(text);
  if (ls.length <= 1) return <Prose text={ls[0] || text} className={className} />;
  return (
    <div className={`ph-lines ${className}`}>
      {ls.map((l, i) => (
        <Prose key={i} text={l} />
      ))}
    </div>
  );
}

/* ── Beats for each kind of step ──────────────────────────────────────── */

function buildBeats(step, data) {
  const p = step.payload || {};
  const fm = data.formulaMap;

  switch (step.kind) {
    case 'strip': {
      const { prefixes = [], constants = [], trig_and_sign_triggers: triggers = [] } = p.strip || {};
      const beats = [];
      if (prefixes.length)
        beats.push({
          key: 'prefixes',
          label: 'Convert these before you substitute',
          node: (
            <Stagger className="ph-rows">
              {prefixes.map((row, i) => (
                <div key={i} className="ph-row">
                  <span className="ph-row-key"><PhysicsText text={row.prefix} /></span>
                  <span className="ph-row-val ph-mono">
                    <PhysicsText text={row.factor} />
                  </span>
                  <span className="ph-row-note">
                    <PhysicsText text={row.quick_use} />
                  </span>
                </div>
              ))}
            </Stagger>
          ),
        });
      if (constants.length)
        beats.push({
          key: 'constants',
          label: 'Five constants to keep handy',
          node: (
            <Stagger className="ph-constants">
              {constants.map((row, i) => (
                <div key={i} className="ph-constant">
                  <span className="ph-constant-sym">
                    <PhysicsText text={row.symbol} />
                  </span>
                  <span className="ph-constant-val ph-mono">
                    <PhysicsText text={row.value} />
                  </span>
                  <span className="ph-constant-mean">{row.meaning}</span>
                </div>
              ))}
            </Stagger>
          ),
        });
      if (triggers.length)
        beats.push({
          key: 'triggers',
          label: 'Angles and signs that trip people up',
          node: (
            <Stagger className="ph-bullets">
              {triggers.map((t, i) => (
                <div key={i} className="ph-bullet">
                  <span className="ph-bullet-dot" aria-hidden="true" />
                  <Prose text={t} />
                </div>
              ))}
            </Stagger>
          ),
        });
      return beats;
    }

    case 'decoder':
      return (p.cues || []).map((cue, i, all) => ({
        key: cue.id || i,
        label: `Cue ${i + 1} of ${all.length}`,
        node: (
          <div className="ph-decode">
            <div className="ph-decode-when">
              <Quote size={14} />
              <div>
                <span className="ph-label">When the question says</span>
                <Prose text={cue.when_question_says} className="is-serif" />
              </div>
            </div>
            <div className="ph-decode-arrow" aria-hidden="true">
              <ArrowDown size={15} />
            </div>
            <div className="ph-decode-do">
              <span className="ph-label is-accent">Your first move</span>
              <Prose text={cue.what_to_do} />
            </div>
            {cue.mini_example && (
              <div className="ph-mini">
                <span className="ph-label">Quick example</span>
                <MultiLine text={cue.mini_example} />
              </div>
            )}
            <FormulaLinks ids={cue.formula_ids} formulaMap={fm} />
          </div>
        ),
      }));

    case 'concept': {
      const c = p.concept || {};
      const beats = [];
      if (c.simple_explanation)
        beats.push({ key: 'plain', label: 'In plain words', node: <Prose text={c.simple_explanation} className="ph-lead" /> });
      if (c.cbse_exam_definition)
        beats.push({
          key: 'board',
          label: 'The line the board wants',
          node: (
            <div className="ph-boardline">
              <Prose text={c.cbse_exam_definition} />
            </div>
          ),
        });
      const vis = firstVisual(c.visual_refs);
      if (vis) beats.push({ key: 'picture', label: 'Picture it', node: <Figure id={vis} /> });
      if ((c.formula_ids || []).some((id) => fm[id]))
        beats.push({
          key: 'formulas',
          label: 'Formulas that come from this',
          node: (
            <div className="ph-stack">
              <p className="ph-hint">Tap one to see it.</p>
              <FormulaLinks ids={c.formula_ids} formulaMap={fm} />
            </div>
          ),
        });
      return beats;
    }

    case 'formulas':
      return (p.formulas || []).map((f, i, all) => ({
        key: f.id || i,
        label: `Formula ${i + 1} of ${all.length}`,
        node: <FormulaCard formula={f} />,
      }));

    case 'derivation': {
      const d = p.derivation || {};
      const steps = d.steps || [];
      const vis = firstVisual(d.visual_refs);
      const beats = [
        {
          key: 'start',
          label: 'Start here',
          node: (
            <div className="ph-stack">
              {d.first_move_anchor && (
                <Callout tone="accent" title="First move" icon={Compass}>
                  <Prose text={d.first_move_anchor} />
                </Callout>
              )}
              {vis && <Figure id={vis} />}
              {(d.assumptions || []).length > 0 && (
                <div className="ph-assume">
                  <span className="ph-label">We assume</span>
                  {d.assumptions.map((a, i) => (
                    <div key={i} className="ph-bullet">
                      <span className="ph-bullet-dot" aria-hidden="true" />
                      <Prose text={a} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ),
        },
      ];
      steps.forEach((s, i) =>
        beats.push({
          key: `s${s.step_no || i}`,
          label: `Line ${i + 1} of ${steps.length}`,
          node: (
            <WorkingLine
              n={s.step_no || i + 1}
              latex={s.board_exam_step_latex}
              why={s.why_this_step}
              dontMiss={s.dont_miss_note}
              marks={s.cbse_marks}
            />
          ),
        })
      );
      if (d.final_box)
        beats.push({
          key: 'result',
          label: 'The result, boxed',
          node: (
            <div className="ph-result">
              <MathLine latex={d.final_box.formula_latex} />
              <div className="ph-result-meta">
                {d.final_box.si_unit && <Chip>SI unit · {d.final_box.si_unit}</Chip>}
              </div>
              {d.final_box.direction_or_condition && <Prose text={d.final_box.direction_or_condition} className="ph-muted" />}
            </div>
          ),
        });
      if ((d.diagram_checklist || []).length || d.where_marks_drop)
        beats.push({
          key: 'marks',
          label: 'Keep every mark',
          node: (
            <div className="ph-stack">
              {(d.diagram_checklist || []).length > 0 && (
                <div className="ph-checklist">
                  <span className="ph-label">
                    <PencilRuler size={13} /> Your diagram must show
                  </span>
                  {d.diagram_checklist.map((item, i) => (
                    <div key={i} className="ph-check">
                      <span className="ph-check-n">{i + 1}</span>
                      <Prose text={item} />
                    </div>
                  ))}
                </div>
              )}
              {d.where_marks_drop && (
                <Callout tone="warn" title="Where marks drop">
                  <Prose text={d.where_marks_drop} />
                </Callout>
              )}
            </div>
          ),
        });
      return beats;
    }

    case 'graph': {
      const g = p.graph || {};
      const beats = [
        {
          key: 'shape',
          label: 'The shape',
          node: (
            <div className="ph-stack">
              <div className="ph-graph">
                <PhysicsGraphPlot graph={g} />
              </div>
              {g.curvature_note && <Prose text={g.curvature_note} className="ph-muted" />}
            </div>
          ),
        },
      ];
      if (g.slope_represents || g.area_or_intercept_represents)
        beats.push({
          key: 'read',
          label: 'What it tells you',
          node: (
            <div className="ph-pairs">
              {g.slope_represents && (
                <div className="ph-pair">
                  <span className="ph-label is-accent">Slope</span>
                  <Prose text={g.slope_represents} />
                </div>
              )}
              {g.area_or_intercept_represents && (
                <div className="ph-pair">
                  <span className="ph-label is-accent">Key point</span>
                  <Prose text={g.area_or_intercept_represents} />
                </div>
              )}
            </div>
          ),
        });
      if ((g.exam_takeaways || []).length)
        beats.push({
          key: 'exam',
          label: 'In the exam',
          node: (
            <Stagger className="ph-bullets">
              {g.exam_takeaways.map((t, i) => (
                <div key={i} className="ph-bullet">
                  <span className="ph-bullet-dot" aria-hidden="true" />
                  <Prose text={t} />
                </div>
              ))}
            </Stagger>
          ),
        });
      return beats;
    }

    case 'diagrams':
      return (p.diagrams || []).map((dg, i) => {
        const hasVisual = Boolean(firstVisual([dg.id]));
        return {
          key: dg.id || i,
          label: dg.title,
          node: (
            <div className="ph-stack">
              {hasVisual && <Figure id={dg.id} />}
              <div className={`ph-drawrule ${hasVisual ? '' : 'is-solo'}`}>
                <span className="ph-label is-accent">
                  <Ruler size={13} /> Draw it like this
                </span>
                <Prose text={dg.exam_drawing_rule} />
              </div>
            </div>
          ),
        };
      });

    case 'example': {
      const ex = p.example || {};
      const steps = ex.steps || [];
      const vis = ex.visual_mode === 'blueprint_fig' ? firstVisual(ex.visual_refs) : null;
      const beats = [
        {
          key: 'q',
          label: 'The question',
          node: (
            <div className="ph-stack">
              <div className="ph-question">
                <div className="ph-question-top">
                  {ex.source_tag && <Chip>{ex.source_tag}</Chip>}
                  <MarksChip marks={ex.cbse_marks} label=" marks" />
                </div>
                <Prose text={ex.problem_statement_latex} className="is-serif" />
              </div>
              {vis && <Figure id={vis} />}
              {ex.visual_mode === 'custom_svg' && ex.example_svg_spec && (
                <div className="ph-graph">
                  <PhysicsExampleDiagram spec={ex.example_svg_spec} />
                </div>
              )}
              {(ex.given_extracted || []).length > 0 && (
                <div className="ph-given">
                  <span className="ph-label">Given</span>
                  <div className="ph-given-row">
                    {ex.given_extracted.map((g, i) => (
                      <span key={i} className="ph-given-chip">
                        <SafeInlineMath math={g} />
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <TryFirst />
            </div>
          ),
        },
      ];
      steps.forEach((s, i) =>
        beats.push({
          key: `s${s.step_no || i}`,
          label: `Line ${i + 1} of ${steps.length}`,
          node: <WorkingLine n={s.step_no || i + 1} latex={s.board_exam_step_latex} why={s.why_this_step} marks={s.cbse_marks} />,
        })
      );
      if (ex.final_answer_latex || ex.common_slip)
        beats.push({
          key: 'answer',
          label: 'Answer',
          node: (
            <div className="ph-stack">
              {ex.final_answer_latex && (
                <div className="ph-result">
                  <MathLine latex={ex.final_answer_latex} />
                </div>
              )}
              {ex.common_slip && (
                <Callout tone="warn" title="The common slip">
                  <Prose text={ex.common_slip} />
                </Callout>
              )}
            </div>
          ),
        });
      return beats;
    }

    case 'decision': {
      const item = p.decision || {};
      const beats = [];
      if (item.context_intro)
        beats.push({ key: 'why', label: 'Why this gets mixed up', node: <Prose text={item.context_intro} className="ph-lead" /> });
      (item.branches || []).forEach((b, i) =>
        beats.push({
          key: `b${i}`,
          label: b.label,
          node: (
            <div className="ph-branch">
              <div className="ph-decode-when">
                <Quote size={14} />
                <div>
                  <span className="ph-label">If the question says</span>
                  <Prose text={b.when_question_says} className="is-serif" />
                </div>
              </div>
              <div className="ph-branch-eq">
                <MathLine latex={b.use_full_formula_latex} />
              </div>
              {b.why_this_one && <Prose text={b.why_this_one} className="ph-muted" />}
            </div>
          ),
        })
      );
      return beats;
    }

    case 'reasons':
      return (p.pairs || []).map((pair, i) => ({
        key: pair.id || i,
        label: `Question ${i + 1}`,
        node: (
          <div className="ph-stack">
            <Prose text={pair.question} className="ph-ask" />
            <TapReveal prompt="Think of your answer, then tap to check">
              <div className="ph-stack">
                {pair.simple_why && (
                  <div className="ph-simple">
                    <span className="ph-label">The simple why</span>
                    <Prose text={pair.simple_why} />
                  </div>
                )}
                {(pair.board_answer_points || []).length > 0 && (
                  <div className="ph-points">
                    <span className="ph-label is-accent">Write this in the exam</span>
                    {pair.board_answer_points.map((pt, k) => (
                      <div key={k} className="ph-point">
                        <span className="ph-point-n">{k + 1}</span>
                        <Prose text={pt.point_text} />
                        <MarksChip marks={pt.cbse_marks} />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TapReveal>
          </div>
        ),
      }));

    case 'case': {
      const cs = p.caseStudy || {};
      const vis = firstVisual(cs.visual_refs);
      const beats = [
        {
          key: 'setup',
          label: 'The situation',
          node: (
            <div className="ph-stack">
              <div className="ph-passage">
                <Prose text={cs.scenario_setup} className="is-serif" />
              </div>
              {vis && <Figure id={vis} />}
              <FormulaLinks ids={cs.linked_formula_ids} formulaMap={fm} />
            </div>
          ),
        },
      ];
      (cs.solved_sub_questions || []).forEach((sq, i) =>
        beats.push({
          key: `q${sq.q_no || i}`,
          label: `Part ${sq.q_no || i + 1}`,
          node: (
            <div className="ph-stack">
              <Prose text={sq.question} className="ph-ask" />
              <TapReveal prompt="Try it, then tap to see the board answer">
                <div className="ph-stack">
                  <div className="ph-boardline">
                    <Prose text={sq.direct_board_answer} />
                  </div>
                  {sq.simple_explanation && <Prose text={sq.simple_explanation} className="ph-muted" />}
                </div>
              </TapReveal>
            </div>
          ),
        })
      );
      return beats;
    }

    case 'landmine': {
      const lm = p.landmine || {};
      const beats = [];
      if (lm.what_students_get_wrong)
        beats.push({
          key: 'trap',
          label: 'The trap',
          node: (
            <Callout tone="warn" title="What students write">
              <Prose text={lm.what_students_get_wrong} />
            </Callout>
          ),
        });
      if (lm.simple_explanation) beats.push({ key: 'why', label: 'Why it happens', node: <Prose text={lm.simple_explanation} className="ph-lead" /> });
      if (lm.exact_exam_rule)
        beats.push({
          key: 'rule',
          label: 'The rule to follow',
          node: (
            <Callout tone="good" title="Always">
              <Prose text={lm.exact_exam_rule} />
            </Callout>
          ),
        });
      if (lm.mini_example)
        beats.push({
          key: 'ex',
          label: 'See it once',
          node: (
            <div className="ph-mini">
              <MultiLine text={lm.mini_example} />
            </div>
          ),
        });
      return beats;
    }

    case 'goldmine':
      return (p.goldmines || []).map((gm, i) => ({
        key: gm.id || i,
        label: gm.source_location || `Line ${i + 1}`,
        node: (
          <div className="ph-stack">
            <Prose text={gm.ncert_fact_in_plain_english} className="ph-lead" />
            {gm.how_cbse_asks_it && (
              <p className="ph-asked">
                <span className="ph-label">How it’s asked</span>
                <PhysicsText text={gm.how_cbse_asks_it} />
              </p>
            )}
            {gm.exact_board_answer && (
              <TapReveal prompt="Tap to see the exact board answer">
                <div className="ph-boardline">
                  <Prose text={gm.exact_board_answer} />
                </div>
              </TapReveal>
            )}
          </div>
        ),
      }));

    case 'scaling':
      return (p.twists || []).map((tw, i) => ({
        key: tw.id || i,
        label: `Twist ${i + 1}`,
        node: (
          <div className="ph-stack">
            <Prose text={tw.twist_question} className="ph-ask" />
            {tw.formula_latex && (
              <div className="ph-inline-eq">
                <span className="ph-label">Start from</span>
                <SafeInlineMath math={tw.formula_latex} />
              </div>
            )}
            <TapReveal prompt="Guess the factor, then tap to check">
              <div className="ph-stack">
                <div className="ph-logic">
                  {lines(tw.step_by_step_logic).map((l, k) => (
                    <Prose key={k} text={l.replace(/^\d+\.\s*/, '')} />
                  ))}
                </div>
                {tw.final_result_latex && (
                  <div className="ph-result">
                    <MathLine latex={tw.final_result_latex} />
                  </div>
                )}
              </div>
            </TapReveal>
          </div>
        ),
      }));

    case 'conversion': {
      const gc = p.conversion || {};
      const beats = [
        {
          key: 'idea',
          label: 'The idea',
          node: (
            <div className="ph-stack">
              <Prose text={gc.simple_explanation} className="ph-lead" />
              {gc.input_formula_latex && gc.converted_formula_latex && (
                <div className="ph-convert">
                  <div className="ph-convert-cell">
                    <MathLine latex={gc.input_formula_latex} />
                  </div>
                  <ArrowRight size={16} className="ph-convert-arrow" />
                  <div className="ph-convert-cell is-after">
                    <MathLine latex={gc.converted_formula_latex} />
                  </div>
                </div>
              )}
            </div>
          ),
        },
      ];
      if (gc.before_graph_spec?.curves?.length)
        beats.push({
          key: 'before',
          label: 'Before',
          node: (
            <div className="ph-graph">
              <PhysicsGraphPlot graph={gc.before_graph_spec} />
            </div>
          ),
        });
      if (gc.after_graph_spec?.curves?.length)
        beats.push({
          key: 'after',
          label: 'After',
          node: (
            <div className="ph-graph is-after">
              <PhysicsGraphPlot graph={gc.after_graph_spec} />
            </div>
          ),
        });
      if (gc.exam_application)
        beats.push({
          key: 'exam',
          label: 'In the exam',
          node: (
            <Callout tone="accent" title="How to use it">
              <MultiLine text={gc.exam_application} />
            </Callout>
          ),
        });
      return beats;
    }

    case 'recapFormulas':
      return [
        {
          key: 'list',
          label: 'Read each, say when you’d use it',
          node: (
            <Stagger className="ph-recap">
              {(p.items || []).map((it, i) => (
                <div key={it.formula_id || i} className="ph-recap-card">
                  <span className="ph-recap-n">{String(i + 1).padStart(2, '0')}</span>
                  <MathLine latex={it.formula_latex} />
                  <Prose text={it.trigger_cue} className="ph-muted" />
                </div>
              ))}
            </Stagger>
          ),
        },
      ];

    case 'recapDerivations':
      return [
        {
          key: 'list',
          label: 'Just remember the opening move',
          node: (
            <Stagger className="ph-recap">
              {(p.items || []).map((it, i) => (
                <div key={it.derivation_id || i} className="ph-recap-card">
                  <span className="ph-recap-n">{String(i + 1).padStart(2, '0')}</span>
                  <h4 className="ph-recap-title">{it.title}</h4>
                  <Prose text={it.first_move_anchor} className="ph-muted" />
                </div>
              ))}
            </Stagger>
          ),
        },
      ];

    case 'recapTraps':
      return [
        {
          key: 'list',
          label: 'Five places marks get cut',
          node: (
            <Stagger className="ph-recap">
              {(p.items || []).map((it, i) => {
                const text = typeof it === 'string' ? it : it?.trap || it?.text || '';
                const [head, ...rest] = text.split(/:\s/);
                return (
                  <div key={i} className="ph-recap-card is-trap">
                    <span className="ph-recap-n">{String(i + 1).padStart(2, '0')}</span>
                    {rest.length ? (
                      <>
                        <h4 className="ph-recap-title">{head}</h4>
                        <Prose text={rest.join(': ')} className="ph-muted" />
                      </>
                    ) : (
                      <Prose text={text} />
                    )}
                  </div>
                );
              })}
            </Stagger>
          ),
        },
      ];

    default:
      return [];
  }
}

/* ── Step view ────────────────────────────────────────────────────────── */

export default function PhysicsStepView({
  step,
  stepIndex,
  path,
  data,
  completedIds = [],
  nextLevelNum,
  finishAction,
  onPrev,
  onCompleteAndNext,
  onLevelUp,
  onOpenSteps,
}) {
  const beats = step ? buildBeats(step, data).map((b) => ({ ...b, label: tidyPhysics(b.label || '') })) : [];
  const isDone = step ? completedIds.includes(step.id) : false;
  const { shown, revealNext, beatRefs, hasMore } = useBeatReveal(step?.id, beats.length, isDone);

  if (!step) return null;

  const stage = path.stages.find((s) => s.id === step.stageId);
  const posInStage = stage ? stage.steps.findIndex((s) => s.id === step.id) + 1 : 1;
  const stageTotal = stage ? stage.steps.length : 1;
  const stageName = stripLevelPrefix(step.stageLabel);
  const isLastStep = stepIndex === path.steps.length - 1;
  const stepsLeftInLevel = path.steps.filter(
    (s) => s.levelNum === step.levelNum && !completedIds.includes(s.id) && s.id !== step.id
  ).length;

  let primary;
  if (hasMore) {
    primary = { tone: 'continue', long: `Continue · ${beats[shown]?.label || 'next part'}`, short: 'Continue', onClick: revealNext };
  } else if (!isLastStep) {
    primary = { tone: 'next', long: 'Next step', short: 'Next', onClick: onCompleteAndNext };
  } else if (nextLevelNum && stepsLeftInLevel === 0) {
    primary = { tone: 'finish', long: `Start Level ${nextLevelNum}`, short: `Level ${nextLevelNum}`, onClick: onLevelUp };
  } else if (nextLevelNum) {
    primary = {
      tone: 'finish',
      long: `${stepsLeftInLevel} step${stepsLeftInLevel === 1 ? '' : 's'} left before Level ${nextLevelNum}`,
      short: `${stepsLeftInLevel} left`,
      onClick: onCompleteAndNext,
    };
  } else {
    primary = finishAction;
  }

  return (
    <>
      <StepTransition stepKey={step.id} index={stepIndex}>
        <CalmStepHeader
          where={stageName}
          position={`Step ${posInStage} of ${stageTotal}`}
          minutes={step.minutes}
          isDone={isDone}
          title={step.friendlyTitle}
          subtitle={step.subtitle}
        />
        <div className="ph-calm">
          {beats.length > 0 ? (
            <BeatList beats={beats} shown={shown} beatRefs={beatRefs} onRevealNext={revealNext} />
          ) : (
            <p className="ph-hint">This part hasn’t been added for this chapter yet.</p>
          )}
        </div>
      </StepTransition>

      <CalmActionBar
        canBack={stepIndex > 0}
        onBack={onPrev}
        where={`${stageName} · ${posInStage}/${stageTotal}`}
        unitCount={beats.length}
        unitDone={shown}
        hint={stageName}
        onOpenSteps={onOpenSteps}
        primary={primary}
      />
    </>
  );
}
