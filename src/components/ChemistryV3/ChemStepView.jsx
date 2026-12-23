import React from 'react';
import { StepTransition, CalmStepHeader, BeatList, CalmActionBar, useBeatReveal } from '../EnglishV2/calm/CalmStep';
import {
  Answer, BoardExample, BoardLine, Bullets, Disclosure, Eq, FormulaLinks, Label, Marks, Note, Prose, Question, Reveal, SymbolTable, T, Tex, Working, WrongRight,
} from './ChemBits';
import { WarmPicture, WarmRules } from './warmup';
import ChemGraph from './ChemGraph';
import ChemScene from './scenes';
import { INORGANIC_BUILD } from './ChemInorganicSteps';
import { ORGANIC_BUILD } from './ChemOrganicSteps';
import { Line, PictureFold, Visual, WhenSays, drawable, isGraph, nth } from './ChemVisual';
import { cleanTitle, sourceLabel, splitAssertion, splitGiven, splitMcq, splitNamed, takeMarks } from './chemText';
import { resolveRecap } from './chemPath';

/* ── What each kind of step shows, one part at a time ─────────────────── */

const BUILD = {
  strip(p) {
    const beats = [];
    const lastR = (p.constants || []).map((c) => /^R /.test(c.symbol)).lastIndexOf(true);
    if (p.constants?.length)
      beats.push({
        label: 'Constants to know by heart',
        node: (
          <div className="ch-constants">
            {p.constants.map((c, i) => {
              const many = (c.value.match(/=/g) || []).length > 1 && !/\(=/.test(c.value);
              return (
                <React.Fragment key={i}>
                <div className={many ? 'is-wide' : ''}>
                  <Label>{c.symbol.replace(/^R \((?:SI \/ )?(.+)\)$/, 'R, when pressure is in $1').replace('Water Anchors', 'Water, when nothing is given')}</Label>
                  {many ? (
                    <ul className="ch-values">{c.value.split(/,\s+/).map((v) => <li key={v}><T>{v}</T></li>)}</ul>
                  ) : (
                    <p className="ch-constant">{c.value}</p>
                  )}
                  <Prose text={c.when_to_use} className="is-soft" />
                  {many && <WarmPicture branch="physical" raw={c.symbol} />}
                </div>
                {i === lastR && <WarmPicture branch="physical" raw="R (atm)" />}
                </React.Fragment>
              );
            })}
          </div>
        ),
      });
    if (p.unit_and_molar_mass_triggers?.length) beats.push({ label: 'Unit habits that save marks', node: <WarmRules items={p.unit_and_molar_mass_triggers} branch="physical" split={splitNamed} /> });
    if (p.log_and_math_shortcuts?.length) beats.push({ label: 'Quicker arithmetic', node: <WarmRules items={p.log_and_math_shortcuts} branch="physical" split={splitNamed} /> });
    return beats;
  },

  definitions: (list, { data, level }) =>
    list.map((d) => ({
      label: <T>{d.term}</T>,
      node: (
        <div className="ch-stack">
          <BoardLine label="Word for word">{d.verbatim_1m_definition}</BoardLine>
          <Note label="Check it with a number">{d.quick_data_check}</Note>
          <PictureFold id={d.visual_ref} data={data} level={level} />
        </div>
      ),
    })),

  law(c, { data, level }) {
    const beats = [{ label: 'The line the board wants', node: <BoardLine label={null}>{c.one_line_board_definition}</BoardLine> }];
    if (drawable(c.visual_ref, data, level)) beats.push({ label: 'Picture it', node: <Visual id={c.visual_ref} data={data} level={level} /> });
    beats.push({
      label: 'Compare and learn',
      node: (
        <div className="ch-stack">
          <dl className="ch-table">
            {(c.quick_rows || []).map((r, i) => (
              <div key={i}>
                <dt><T>{r.label.replace('High-Yield ', '')}</T></dt>
                <dd><Prose text={r.detail} /></dd>
              </div>
            ))}
          </dl>
          <PictureFold id={c.linked_graph_id} data={data} level={level} />
        </div>
      ),
    });
    beats.push({
      label: 'Keep it in your head',
      node: (
        <div className="ch-stack">
          <Note label="Remember it as" tone="good">{c.memory_hook}</Note>
          <Note label="Don’t slip here" tone="warn">{c.common_trap}</Note>
        </div>
      ),
    });
    return beats;
  },

  formulas: (list, { data, level }) =>
    list.flatMap((f) => [
      {
        label: list.length > 1 ? <T>{f.title}</T> : 'The formula',
        node: (
          <div className="ch-stack">
            <Eq latex={f.exam_formula_latex} size="hero" />
            <SymbolTable rows={f.symbols_table} />
            <div className="ch-duo">
              <Note label="Use it when">{f.when_to_use}</Note>
              <Note label="Watch out" tone="warn">{f.stoichiometry_sign_rule}</Note>
            </div>
            {f.formal_board_form?.length > 0 && (
              <Disclosure label={f.formal_board_form.length > 1 ? `${f.formal_board_form.length} other forms the board accepts` : 'The full form for the board'}>
                <div className="ch-stack">
                  {f.formal_board_form.map((b, i) => (
                    <div key={i} className="ch-flink">
                      <Label><T>{b.label}</T></Label>
                      <Eq latex={b.formula_latex} />
                      <Prose text={b.when_required} className="is-soft" />
                    </div>
                  ))}
                </div>
              </Disclosure>
            )}
            <PictureFold id={f.visual_ref} data={data} level={level} />
            <PictureFold id={f.linked_graph_id !== f.visual_ref ? f.linked_graph_id : null} data={data} level={level} />
          </div>
        ),
      },
      ...(f.board_example ? [{ label: 'Use it once', node: <BoardExample example={f.board_example} /> }] : []),
    ]),

  decoder: (list, { data }) =>
    list.map((q, i) => ({
      label: nth('Clue', i, list, 'The clue'),
      node: (
        <div className="ch-stack">
          <WhenSays>{q.when_question_says}</WhenSays>
          <div>
            <Label tone="accent">Your moves, in order</Label>
            <Working steps={q.steps} />
          </div>
          <BoardExample example={q.data_example} prompt="Try this one, then check" />
          <FormulaLinks ids={q.formula_ids} formulas={data.formulas} />
        </div>
      ),
    })),

  decision(d, { data, level }) {
    const beats = d.branches.map((b, i) => ({
      label: <T>{b.label}</T>,
      node: (
        <div className="ch-stack">
          <WhenSays>{b.when_question_says}</WhenSays>
          <Eq latex={b.use_formula_latex} size="hero" />
          <Prose text={b.why_this_one} />
          <Note label="With numbers">{b.data_example}</Note>
          {i === d.branches.length - 1 && <PictureFold id={d.visual_ref} data={data} level={level} />}
        </div>
      ),
    }));
    return beats;
  },

  reasons: (list, { data, level }) =>
    list.map((r, i) => ({
      label: nth('Question', i, list, 'The question'),
      node: (
        <div className="ch-stack">
          <Question text={r.question} />
          <Reveal prompt="Answer in your head, then check">
            <Prose text={r.simple_why} className="is-lead" />
            <div className="ch-boardline">
              <Label tone="accent">Write these points</Label>
              <Working steps={r.board_answer_points.map((p) => `${p.point_text} (${p.cbse_marks || 0}M)`)} />
            </div>
            <Note label="Proof in numbers">{r.data_proof_or_example}</Note>
            <PictureFold id={r.visual_ref} data={data} level={level} />
          </Reveal>
        </div>
      ),
    })),

  derivation(d, { data, level }) {
    const pic = (d.visual_refs || []).find((id) => drawable(id, data, level));
    return [
      {
        label: 'What you have to show',
        node: (
          <div className="ch-stack">
            <Question text={d.board_question_asked} marks={d.cbse_marks} />
            <Note label="Before you start"><Bullets items={d.diagram_checklist} /></Note>
            <PictureFold id={pic} data={data} level={level} label="See what is happening" />
          </div>
        ),
      },
      ...d.steps.map((s, i) => ({ label: `Line ${i + 1} of ${d.steps.length}`, node: <Line s={s} /> })),
      {
        label: 'Box the result',
        node: (
          <div className="ch-stack">
            <div className="ch-answer">
              <Eq latex={d.final_box.formula_latex} />
              <Prose text={d.final_box.condition} className="is-soft" />
            </div>
            <Note label="Where marks slip away" tone="warn"><Bullets items={d.mistakes_to_avoid} /></Note>
            <Note label="Earn full marks" tone="good"><Bullets items={d.exam_tips} /></Note>
          </div>
        ),
      },
    ];
  },

  graph({ graph: g, again }) {
    const plot = <ChemGraph graph={g} />;
    return [
      {
        label: again ? 'From memory' : 'The shape',
        node: (
          <div className="ch-stack">
            {again ? (
              <>
                <Prose className="is-lead" text="Draw both axes, the dashed ideal line, then the real curve. Mark the azeotrope." />
                <Reveal prompt="I’ve sketched it, show the graph">
                  {plot}
                  <Prose text={g.simple_shape} />
                </Reveal>
              </>
            ) : (
              <>
                {plot}
                <Prose text={g.simple_shape} className="is-lead" />
              </>
            )}
          </div>
        ),
      },
      {
        label: 'What it tells you',
        node: (
          <div className="ch-stack">
            <Prose text={g.slope_in_simple_words} />
            <Bullets items={g.key_points} />
          </div>
        ),
      },
      ...(g.board_question_example ? [{ label: 'As the board asks it', node: <BoardExample example={g.board_question_example} /> }] : []),
    ];
  },

  diagram: (d) => [
    {
      label: 'The figure',
      node: (
        <div className="ch-stack">
          <ChemScene id={d.id} />
          <Note label="In the exam" tone="good">{d.exam_drawing_rule}</Note>
        </div>
      ),
    },
  ],

  case: (c, { data, level }) => [
    {
      label: 'Read the case',
      node: (
        <div className="ch-stack">
          <Question text={c.scenario_setup} />
          {(c.visual_refs || []).filter((id) => drawable(id, data, level) && !isGraph(id)).slice(0, 1).map((id) => <PictureFold key={id} id={id} data={data} level={level} />)}
          <FormulaLinks ids={c.linked_formula_ids} formulas={data.formulas} />
        </div>
      ),
    },
    ...c.solved_sub_questions.map((q) => {
      const m = /^(\([ivx]+\))\s*\[(\d)M\]/.exec(q.q_no) || [];
      return {
        label: `Part ${m[1] || q.q_no}`,
        node: (
          <div className="ch-stack">
            <Question text={q.question} marks={Number(m[2]) || null} />
            <Reveal prompt="Answer it, then check">
              <Working steps={q.steps} />
              <BoardLine>{q.direct_board_answer}</BoardLine>
            </Reveal>
          </div>
        ),
      };
    }),
  ],

  trap(t, { data, level }) {
    const pick = (word) => t.wrong_vs_right_steps.find((s) => new RegExp(`^${word}:`, 'i').test(s))?.replace(/^\w+:\s*/, '');
    return [
      {
        label: 'Try it first',
        node: (
          <div className="ch-stack">
            <Question text={t.data_example.question} />
            <Reveal prompt="Solve it, then compare">
              <WrongRight wrong={t.data_example.wrong_way} right={t.data_example.right_way} />
            </Reveal>
          </div>
        ),
      },
      { label: 'What goes wrong', node: <WrongRight wrong={pick('Wrong')} right={pick('Right')} /> },
      {
        label: 'The rule',
        node: (
          <div className="ch-stack">
            <Note label="Keep this" tone="good">{t.exact_rule}</Note>
            <PictureFold id={t.visual_ref} data={data} level={level} />
          </div>
        ),
      },
    ];
  },

  hidden: (list, { data, level }) =>
    list.map((h) => {
      const mcq = splitMcq(h.data_example_or_mcq);
      const ar = splitAssertion(h.data_example_or_mcq);
      return {
        label: sourceLabel(h.source_location),
        node: (
          <div className="ch-stack">
            <Prose text={h.simple_meaning} className="is-lead" />
            <Note label="How it is asked">{h.how_cbse_asks_it}</Note>
            {mcq ? (
              <div className="ch-question">
                <Prose text={mcq.stem} />
                <ol className="ch-options">{mcq.options.map((o) => <li key={o.key}><span>{o.key}</span><span><T>{o.text}</T></span></li>)}</ol>
              </div>
            ) : ar ? (
              <div className="ch-question">
                <p className="ch-prose"><Label>Assertion</Label><T>{ar.assertion}</T></p>
                <p className="ch-prose"><Label>Reason</Label><T>{ar.reason}</T></p>
              </div>
            ) : (
              <Question text={h.data_example_or_mcq} />
            )}
            <Reveal prompt="Decide, then see the board answer">
              {ar?.verdict && <Prose text={ar.verdict} />}
              <BoardLine label="Board answer">{h.exact_board_answer}</BoardLine>
            </Reveal>
            <PictureFold id={h.visual_ref} data={data} level={level} />
          </div>
        ),
      };
    }),

  ranking: (list, { data, level }) =>
    list.map((r, i) => ({
      label: nth('Twist', i, list, 'The twist'),
      node: (
        <div className="ch-stack">
          <Question text={r.twist_question} />
          <Reveal prompt="Make your guess, then check">
            <Eq latex={r.formula_latex} />
            <Working steps={r.steps} />
            <Answer latex={r.final_result_latex} />
            <Note label="Sense check">{r.realistic_number_check}</Note>
            <PictureFold id={r.visual_ref} data={data} level={level} />
          </Reveal>
        </div>
      ),
    })),

  conversion(g) {
    return [
      {
        label: 'Before',
        node: (
          <div className="ch-stack">
            <Eq latex={g.input_formula_latex} />
            <ChemGraph graph={g.before_graph_spec} />
            <Prose text={g.before_graph_spec.simple_shape} />
          </div>
        ),
      },
      {
        label: 'After',
        node: (
          <div className="ch-stack">
            <Prose text={g.simple_explanation} className="is-lead" />
            <Eq latex={g.converted_formula_latex} />
            <ChemGraph graph={g.after_graph_spec} />
            <Bullets items={[g.after_graph_spec.slope_in_simple_words, ...(g.after_graph_spec.key_points || [])]} />
          </div>
        ),
      },
      { label: 'As the board asks it', node: <BoardExample example={g.board_question_example} /> },
    ];
  },

  example(e, { data, level }) {
    const pic = (e.visual_refs || []).find((id) => drawable(id, data, level));
    return [
      {
        label: 'The question',
        node: (
          <div className="ch-stack">
            <Question text={e.problem_statement_latex} source={e.source_tag} marks={e.cbse_marks} />
            <div className="ch-given">
              <Label>What you are given</Label>
              <ul>{splitGiven(e.given_extracted).map((g, i) => <li key={i}><Tex>{g}</Tex></li>)}</ul>
            </div>
            <FormulaLinks ids={e.formula_ids} formulas={data.formulas} noun={data.branch === 'inorganic' ? 'rule' : 'formula'} />
            <PictureFold id={pic} card={e.id} data={data} level={level} label="Picture the situation" />
          </div>
        ),
      },
      ...e.steps.map((s, i) => ({ label: `Line ${i + 1} of ${e.steps.length}`, node: <Line s={s} /> })),
      {
        label: 'Where it lands',
        node: (
          <div className="ch-stack">
            <Answer latex={e.final_answer_latex} />
            <Note label="The common slip" tone="warn">{e.common_slip}</Note>
          </div>
        ),
      },
    ];
  },

  recap: ({ items, mode }, { data }) => [
    {
      label: null,
      node: (
        <ol className={`ch-recap is-${mode}`}>
          {items.map((raw, i) => {
            const { text, lost } = takeMarks(raw);
            const r = resolveRecap(text, data.titles);
            return (
              <li key={i}>
                {r.title && <h3><T>{cleanTitle(r.title)}</T></h3>}
                <Prose text={r.text} />
                <Marks n={lost} lost />
              </li>
            );
          })}
        </ol>
      ),
    },
  ],
};

export function beatsFor(step, data) {
  const build = { inorganic: INORGANIC_BUILD, organic: ORGANIC_BUILD }[data.branch]?.[step.kind] || BUILD[step.kind];
  const beats = build?.(step.payload, { data, level: step.levelNum }) || [];
  return beats.map((b, i) => ({ ...b, key: `${step.id}-${i}` }));
}

/* ── The step on screen ───────────────────────────────────────────────── */

export default function ChemStepView({ step, path, data, done, nextLevel, finish, onPrev, onNext, onLevelUp, onOpenSteps }) {
  const beats = step ? beatsFor(step, data) : [];
  const isDone = done.includes(step?.id);
  const { shown, revealNext, beatRefs, hasMore } = useBeatReveal(step?.id, beats.length, isDone);
  if (!step) return null;

  const stage = path.stages.find((s) => s.id === step.stageId);
  const pos = stage.steps.findIndex((s) => s.id === step.id) + 1;
  const last = step.index === path.steps.length - 1;
  const left = path.steps.filter((s) => s.levelNum === step.levelNum && s.id !== step.id && !done.includes(s.id)).length;

  let primary;
  if (hasMore) primary = { tone: 'continue', long: 'Continue', short: 'Continue', onClick: revealNext };
  else if (!last) primary = { tone: 'next', long: 'Done, next step', short: 'Next', onClick: onNext };
  else if (nextLevel && left === 0) primary = { tone: 'finish', long: `Start Level ${nextLevel}`, short: `Level ${nextLevel}`, onClick: onLevelUp };
  else if (left > 0) primary = { tone: 'finish', long: `Go to the ${left === 1 ? 'step' : `${left} steps`} you skipped`, short: `${left} left`, onClick: onNext };
  else primary = finish;

  return (
    <>
      <StepTransition stepKey={step.id} index={step.index}>
        <CalmStepHeader
          where={step.stage}
          position={stage.steps.length > 1 ? `${pos} of ${stage.steps.length}` : null}
          minutes={step.minutes}
          isDone={isDone}
          title={<T>{step.title}</T>}
          subtitle={<T>{step.subtitle}</T>}
        />
        <div className="ch-body">
          <BeatList beats={beats} shown={shown} beatRefs={beatRefs} onRevealNext={revealNext} />
        </div>
      </StepTransition>
      <CalmActionBar
        canBack={step.index > 0}
        onBack={onPrev}
        where={step.stage}
        unitCount={beats.length}
        unitDone={shown}
        hint={`Step ${step.index + 1} of ${path.steps.length}`}
        onOpenSteps={onOpenSteps}
        primary={primary}
      />
    </>
  );
}
