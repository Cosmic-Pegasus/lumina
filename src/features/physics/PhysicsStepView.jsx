import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowRight, Calculator, Compass, PencilRuler, Quote, Ruler, Sparkles } from 'lucide-react';
import { SafeInlineMath } from '../../components/LatexText';
import PhysicsGraphPlot from './PhysicsGraphPlot';
import PhysicsExampleDiagram from './PhysicsExampleDiagram';
import { StepTransition, StepHeader, BeatList, ActionBar, useBeatReveal } from '../lesson/StepParts';
import { stripLevelPrefix } from '../lesson/path';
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
  BoardExample,
  NumberedSteps,
  WrongRight,
  Visual,
  splitEquationChain,
} from './PhysicsBits';
import { StripTriggers, showBeats } from './PhysicsShow';
import { derivationStepVisuals, diagramMaxStep, markerNotes, splitWrongRight, visualIds } from './physicsSchema';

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

const Bullets = ({ items }) => {
  const list = (Array.isArray(items) ? items : items ? [items] : []).filter(Boolean);
  if (!list.length) return null;
  return (
    <Stagger className="ph-bullets">
      {list.map((t, i) => (
        <div key={i} className="ph-bullet">
          <span className="ph-bullet-dot" aria-hidden="true" />
          <Prose text={typeof t === 'string' ? t : t?.text || t?.point_text || ''} />
        </div>
      ))}
    </Stagger>
  );
};

function buildBeats(step, data, done) {
  const shown = showBeats(step, data, done);
  if (shown) return shown;
  const p = step.payload || {};
  const fm = data.formulaMap || {};
  const gm = data.graphMap || {};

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
                  <span className="ph-row-key">
                    <PhysicsText text={row.symbol || row.prefix} />
                    {row.name && <span className="ph-row-sub"><PhysicsText text={row.name} /></span>}
                  </span>
                  <span className="ph-row-val ph-mono">
                    {row.multiplier_latex ? (
                      splitEquationChain(row.multiplier_latex).map((part, k) => (
                        <span key={k} className="ph-row-eq">
                          <SafeInlineMath math={part} />
                        </span>
                      ))
                    ) : (
                      <PhysicsText text={row.factor} />
                    )}
                  </span>
                  <span className="ph-row-note">
                    <PhysicsText text={row.quick_example || row.quick_use} />
                  </span>
                </div>
              ))}
            </Stagger>
          ),
        });
      if (constants.length)
        beats.push({
          key: 'constants',
          label: `${constants.length} constants to keep handy`,
          node: (
            <Stagger className="ph-constants">
              {constants.map((row, i) => (
                <div key={i} className="ph-constant">
                  <span className="ph-constant-sym">
                    {/\\/.test(row.symbol || '') ? <SafeInlineMath math={row.symbol} /> : <PhysicsText text={row.symbol} />}
                  </span>
                  <span className="ph-constant-val ph-mono">
                    {row.value_latex ? <SafeInlineMath math={row.value_latex} /> : <PhysicsText text={row.value} />}
                  </span>
                  <span className="ph-constant-mean"><PhysicsText text={row.name || row.meaning} /></span>
                </div>
              ))}
            </Stagger>
          ),
        });
      if (triggers.length)
        beats.push({ key: 'triggers', label: 'Angles and signs that trip people up', node: p.strip.show_first ? <StripTriggers s={p.strip.show_first} /> : <Bullets items={triggers} /> });
      return beats;
    }

    case 'definitions':
      return (p.definitions || []).map((d, i, all) => ({
        key: d.id || i,
        label: `${d.term} · ${i + 1} of ${all.length}`,
        node: (
          <div className="ph-stack">
            <div className="ph-defn">
              <span className="ph-label is-accent">
                <Quote size={13} /> Write it word for word
              </span>
              <Prose text={d.verbatim_1m_definition} className="is-serif ph-defn-text" />
            </div>
            <Visual id={firstVisual(visualIds(d))} graphMap={gm} />
            {d.quick_data_check && (
              <Callout tone="accent" title="Quick number check" icon={Calculator}>
                <Prose text={d.quick_data_check} />
              </Callout>
            )}
          </div>
        ),
      }));

    case 'decoder':
      return (p.cues || []).map((cue, i, all) => {
        const ex = cue.data_example;
        const exObj = ex && typeof ex === 'object' ? ex : null;
        const moves = Array.isArray(cue.steps) ? cue.steps : null;
        return {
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
                <span className="ph-label is-accent">{moves && moves.length > 1 ? 'Your moves, in order' : 'Your first move'}</span>
                {moves && moves.length ? <NumberedSteps steps={moves} /> : <Prose text={cue.what_to_do} />}
              </div>
              <Visual id={firstVisual(visualIds(cue))} graphMap={gm} />
              {exObj && <BoardExample example={exObj} title="See it on real numbers" prompt="Try it, then tap to check" />}
              {!exObj && (ex || cue.mini_example) && (
                <div className="ph-mini">
                  <span className="ph-label">Quick example</span>
                  <MultiLine text={ex || cue.mini_example} />
                </div>
              )}
              <FormulaLinks ids={cue.formula_ids} formulaMap={fm} />
            </div>
          ),
        };
      });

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
      const refs = visualIds(d);
      const baseVis = firstVisual(refs.filter((r) => !/GRF/i.test(r)));
      // A figure that the working builds up starts from its bare setup, not the finished drawing
      const buildsUp = baseVis && diagramMaxStep(baseVis) > 0 && steps.some((s) => s.step_visual_ref === baseVis);
      const startVis = buildsUp ? `${baseVis}@0` : baseVis;
      const asksForGraph = /\b(graph|plot|sketch|variation)\b/i.test(`${d.board_question_asked || ''} ${d.title || ''}`);
      const stepVis = derivationStepVisuals(steps, startVis, { allowGraphs: asksForGraph });
      const beats = [
        {
          key: 'start',
          label: 'Start here',
          node: (
            <div className="ph-stack">
              {d.board_question_asked && (
                <div className="ph-question">
                  <div className="ph-question-top">
                    <span className="ph-label">How the board asks it</span>
                    <MarksChip marks={d.cbse_marks} label=" marks" />
                  </div>
                  <Prose text={d.board_question_asked} className="is-serif" />
                </div>
              )}
              {d.first_move_anchor && (
                <Callout tone="accent" title="First move" icon={Compass}>
                  <Prose text={d.first_move_anchor} />
                </Callout>
              )}
              {startVis && <Figure id={startVis} />}
              {(d.assumptions || []).length > 0 && (
                <div className="ph-assume">
                  <span className="ph-label">We assume</span>
                  <Bullets items={d.assumptions} />
                </div>
              )}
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
            </div>
          ),
        },
      ];
      steps.forEach((s, i) =>
        beats.push({
          key: `s${s.step_no || i}`,
          label: `Line ${i + 1} of ${steps.length}`,
          node: (
            <div className="ph-stack">
              {stepVis[i] && <Visual id={stepVis[i]} graphMap={gm} />}
              <WorkingLine
                latex={s.board_exam_step_latex}
                why={s.why_this_step}
                dontMiss={s.dont_miss_note}
                marks={s.cbse_marks}
              />
            </div>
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
              <div className="ph-result-meta">{d.final_box.si_unit && <Chip>SI unit · {d.final_box.si_unit}</Chip>}</div>
              {d.final_box.direction_or_condition && <Prose text={d.final_box.direction_or_condition} className="ph-muted" />}
            </div>
          ),
        });
      const mistakes = [...(d.mistakes_to_avoid || []), ...(d.where_marks_drop ? [d.where_marks_drop] : [])];
      if (mistakes.length || (d.exam_tips || []).length)
        beats.push({
          key: 'marks',
          label: 'Keep every mark',
          node: (
            <div className="ph-stack">
              {mistakes.length > 0 && (
                <Callout tone="warn" title="Where marks drop">
                  <Bullets items={mistakes} />
                </Callout>
              )}
              {(d.exam_tips || []).length > 0 && (
                <Callout tone="good" title="Exam tip" icon={Sparkles}>
                  <Bullets items={d.exam_tips} />
                </Callout>
              )}
            </div>
          ),
        });
      return beats;
    }

    case 'graph': {
      const g = p.graph || {};
      const notes = markerNotes(g);
      const beats = [
        {
          key: 'shape',
          label: 'The shape',
          node: (
            <div className="ph-stack">
              <div className="ph-graph">
                <PhysicsGraphPlot graph={g} />
              </div>
              {(g.simple_shape || g.curvature_note) && <Prose text={g.simple_shape || g.curvature_note} className="ph-lead" />}
            </div>
          ),
        },
      ];
      const slope = g.slope_in_simple_words || g.slope_represents;
      if (slope || g.area_or_intercept_represents)
        beats.push({
          key: 'read',
          label: 'What it tells you',
          node: (
            <div className="ph-pairs">
              {slope && (
                <div className="ph-pair">
                  <span className="ph-label is-accent">Slope</span>
                  <Prose text={slope} />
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
      const points = [...(g.key_points || []), ...(g.exam_takeaways || [])];
      if (points.length || notes.length)
        beats.push({
          key: 'exam',
          label: 'Points to mark on your sketch',
          node: (
            <div className="ph-stack">
              <Bullets items={points} />
              {notes.length > 0 && (
                <div className="ph-checklist">
                  <span className="ph-label">
                    <PencilRuler size={13} /> Mark these on the graph
                  </span>
                  {notes.map((n, i) => (
                    <div key={i} className="ph-check">
                      <span className="ph-check-n">{i + 1}</span>
                      <Prose text={n} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ),
        });
      if (g.board_question_example)
        beats.push({ key: 'board', label: 'As a board question', node: <BoardExample example={g.board_question_example} /> });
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
      const spec = Array.isArray(ex.example_svg_spec) ? ex.example_svg_spec[0] : ex.example_svg_spec;
      const specId = spec?.id || spec?.svg_id;
      const vis = firstVisual([...(specId ? [specId] : []), ...visualIds(ex)]);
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
              {!vis && spec?.elements_needed && (
                <div className="ph-graph">
                  <PhysicsExampleDiagram spec={spec} />
                </div>
              )}
              {(ex.given_extracted || []).length > 0 && (
                <div className="ph-given">
                  <span className="ph-label">Given</span>
                  <div className="ph-given-row">
                    {ex.given_extracted.map((g, i) => (
                      <span key={i} className="ph-given-chip">
                        {/\\/.test(g) ? <SafeInlineMath math={g} /> : <PhysicsText text={g} />}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              <FormulaLinks ids={ex.formula_ids} formulaMap={fm} />
              <TryFirst />
            </div>
          ),
        },
      ];
      steps.forEach((s, i) =>
        beats.push({
          key: `s${s.step_no || i}`,
          label: `Line ${i + 1} of ${steps.length}`,
          node: <WorkingLine latex={s.board_exam_step_latex} why={s.why_this_step} marks={s.cbse_marks} />,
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
      const vis = firstVisual(visualIds(item));
      if (item.context_intro || vis)
        beats.push({
          key: 'why',
          label: 'Why this gets mixed up',
          node: (
            <div className="ph-stack">
              {item.context_intro ? (
                <Prose text={item.context_intro} className="ph-lead" />
              ) : (
                <p className="ph-hint">These situations look alike but need different formulas. Look at the picture, then go case by case.</p>
              )}
              {vis && <Figure id={vis} />}
            </div>
          ),
        });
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
                <MathLine latex={b.use_formula_latex || b.use_full_formula_latex} />
              </div>
              {b.why_this_one && <Prose text={b.why_this_one} className="ph-muted" />}
              {b.data_example && (
                <div className="ph-mini">
                  <span className="ph-label">With numbers</span>
                  <Prose text={b.data_example} />
                </div>
              )}
            </div>
          ),
        })
      );
      return beats;
    }

    case 'reasons':
      return (p.pairs || []).map((pair, i) => {
        const vis = firstVisual(visualIds(pair));
        return {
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
                  {vis && <Figure id={vis} />}
                  {pair.data_proof_or_example && (
                    <div className="ph-mini">
                      <span className="ph-label">Proof in numbers</span>
                      <Prose text={pair.data_proof_or_example} />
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
        };
      });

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
                  <NumberedSteps steps={sq.steps} />
                  <div className="ph-boardline">
                    <span className="ph-label is-accent">Board answer</span>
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
      const parts = splitWrongRight(lm.wrong_vs_right_steps);
      const wrong = parts.filter((x) => x.tone === 'wrong').map((x) => x.text).join(' ');
      const right = parts.filter((x) => x.tone === 'right').map((x) => x.text).join(' ');
      const untagged = parts.filter((x) => !x.tone).map((x) => x.text);
      const vis = firstVisual(visualIds(lm));
      if (wrong || right || lm.what_students_get_wrong)
        beats.push({
          key: 'trap',
          label: 'The trap',
          node: (
            <div className="ph-stack">
              {wrong || right ? (
                <WrongRight wrong={wrong} right={right} />
              ) : (
                <Callout tone="warn" title="What students write">
                  <Prose text={lm.what_students_get_wrong} />
                </Callout>
              )}
              {untagged.length > 0 && <Bullets items={untagged} />}
              {vis && <Figure id={vis} />}
            </div>
          ),
        });
      if (lm.simple_explanation) beats.push({ key: 'why', label: 'Why it happens', node: <Prose text={lm.simple_explanation} className="ph-lead" /> });
      const rule = lm.exact_rule || lm.exact_exam_rule;
      if (rule)
        beats.push({
          key: 'rule',
          label: 'The rule to follow',
          node: (
            <Callout tone="good" title="Always">
              <Prose text={rule} />
            </Callout>
          ),
        });
      const dx = lm.data_example;
      if (dx && typeof dx === 'object')
        beats.push({
          key: 'ex',
          label: 'See it once',
          node: (
            <div className="ph-stack">
              {dx.question && <Prose text={dx.question} className="ph-ask" />}
              <TapReveal prompt="Spot the slip, then tap to compare">
                <WrongRight wrong={dx.wrong_way} right={dx.right_way} wrongTitle="Wrong way" rightTitle="Right way" />
              </TapReveal>
            </div>
          ),
        });
      else if (dx || lm.mini_example)
        beats.push({
          key: 'ex',
          label: 'See it once',
          node: (
            <div className="ph-mini">
              <MultiLine text={dx || lm.mini_example} />
            </div>
          ),
        });
      return beats;
    }

    case 'goldmine':
      return (p.goldmines || []).map((gmn, i) => {
        const vis = firstVisual(visualIds(gmn));
        return {
          key: gmn.id || i,
          label: gmn.source_location || `Line ${i + 1}`,
          node: (
            <div className="ph-stack">
              <Prose text={gmn.simple_meaning || gmn.ncert_fact_in_plain_english} className="ph-lead" />
              {vis && <Figure id={vis} />}
              {gmn.how_cbse_asks_it && (
                <p className="ph-asked">
                  <span className="ph-label">How it’s asked</span>
                  <PhysicsText text={gmn.how_cbse_asks_it} />
                </p>
              )}
              {gmn.data_example_or_mcq && (
                <div className="ph-mini">
                  <span className="ph-label">With numbers</span>
                  <MultiLine text={gmn.data_example_or_mcq} />
                </div>
              )}
              {gmn.exact_board_answer && (
                <TapReveal prompt="Tap to see the exact board answer">
                  <div className="ph-boardline">
                    <Prose text={gmn.exact_board_answer} />
                  </div>
                </TapReveal>
              )}
            </div>
          ),
        };
      });

    case 'scaling':
      return (p.twists || []).map((tw, i) => {
        const vis = firstVisual(visualIds(tw));
        const logic = Array.isArray(tw.steps) ? tw.steps : lines(tw.step_by_step_logic);
        return {
          key: tw.id || i,
          label: `Twist ${i + 1}`,
          node: (
            <div className="ph-stack">
              <Prose text={tw.twist_question} className="ph-ask" />
              {vis && <Figure id={vis} />}
              {tw.formula_latex && (
                <div className="ph-inline-eq">
                  <span className="ph-label">Start from</span>
                  <SafeInlineMath math={tw.formula_latex} />
                </div>
              )}
              <TapReveal prompt="Guess the factor, then tap to check">
                <div className="ph-stack">
                  <NumberedSteps steps={logic} />
                  {tw.final_result_latex && (
                    <div className="ph-result">
                      <MathLine latex={tw.final_result_latex} />
                    </div>
                  )}
                  {tw.realistic_number_check && (
                    <Callout tone="accent" title="Sanity check with real numbers" icon={Calculator}>
                      <Prose text={tw.realistic_number_check} />
                    </Callout>
                  )}
                </div>
              </TapReveal>
            </div>
          ),
        };
      });

    case 'conversion': {
      const gc = p.conversion || {};
      const hasCurve = (spec) => Boolean(spec && (spec.curves?.length || spec.math_js_expr || spec.sample_points?.length));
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
      if (hasCurve(gc.before_graph_spec))
        beats.push({
          key: 'before',
          label: gc.before_graph_spec.title || 'Before',
          node: (
            <div className="ph-graph">
              <PhysicsGraphPlot graph={gc.before_graph_spec} />
            </div>
          ),
        });
      if (hasCurve(gc.after_graph_spec))
        beats.push({
          key: 'after',
          label: gc.after_graph_spec.title || 'After',
          node: (
            <div className="ph-graph is-after">
              <PhysicsGraphPlot graph={gc.after_graph_spec} />
            </div>
          ),
        });
      if (gc.board_question_example)
        beats.push({ key: 'board', label: 'As a board question', node: <BoardExample example={gc.board_question_example} /> });
      else if (gc.exam_application)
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
              {(p.items || []).map((it, i) => {
                const id = it.id || it.formula_id;
                const name = it.name || fm[id]?.title;
                const cue = it.trigger_cue || fm[id]?.when_to_use;
                return (
                  <div key={id || i} className="ph-recap-card">
                    <span className="ph-recap-n">{String(i + 1).padStart(2, '0')}</span>
                    {name && <h4 className="ph-recap-title"><PhysicsText text={name} /></h4>}
                    <MathLine latex={it.latex || it.formula_latex} />
                    {cue && <Prose text={cue} className="ph-muted" />}
                  </div>
                );
              })}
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
                <div key={it.id || it.derivation_id || i} className="ph-recap-card">
                  <span className="ph-recap-n">{String(i + 1).padStart(2, '0')}</span>
                  <h4 className="ph-recap-title">
                    <PhysicsText text={it.title} /> <MarksChip marks={it.marks} label=" marks" />
                  </h4>
                  <Prose text={it.first_move || it.first_move_anchor} className="ph-muted" />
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
          label: `${(p.items || []).length} places marks get cut`,
          node: (
            <Stagger className="ph-recap">
              {(p.items || []).map((it, i) => {
                const text = typeof it === 'string' ? it : it?.trap || it?.text || '';
                const cut = /\((-\s*\d*\.?\d+\s*M)\)\s*\.?$/i.exec(text);
                const body = cut ? text.slice(0, cut.index).trim() : text;
                const [head, ...rest] = body.split(/:\s/);
                return (
                  <div key={i} className="ph-recap-card is-trap">
                    <span className="ph-recap-n">{String(i + 1).padStart(2, '0')}</span>
                    {rest.length ? (
                      <>
                        <h4 className="ph-recap-title">{head}</h4>
                        <Prose text={rest.join(': ')} className="ph-muted" />
                      </>
                    ) : (
                      <Prose text={body} />
                    )}
                    {cut && <span className="ph-marks is-loss">{cut[1].replace(/\s+/g, '')}</span>}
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
  const isDone = step ? completedIds.includes(step.id) : false;
  const beats = step ? buildBeats(step, data, isDone).map((b) => ({ ...b, label: tidyPhysics(b.label || '') })) : [];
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
        <StepHeader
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

      <ActionBar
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
