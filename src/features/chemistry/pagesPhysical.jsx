/** Physical chemistry: what each kind of step shows, card by card. */
import React from 'react';
import { Help } from '../guided/Answers';
import ChemGraph, { axisName } from './ChemGraph';
import ChemScene, { hasScene } from './scenes';
import { T } from './ChemBits';
import { isGraph } from './ChemVisual';
import { marksText, sourceLabel, splitAssertion, splitMcq, takeMarks } from './chemText';
import { nameFor, tidyName } from './chemNames';
import { resolveRecap } from './chemPath';
import { stripCards } from './warmup';
import { Ask, Blank, Board, Boxed, Given, Linked, Numbered, Peek, Points, Rows, Rule, Say, Slip, Sub, Symbols, Written, boardParts, chosen, figOf, firstDrawn, lineParts, only } from './Pieces';

export const BOTH = ['Both are true, and the reason explains it', 'Both are true, but the reason does not explain it', 'The assertion is true, the reason is false', 'The assertion is false, the reason is true'];
export const letterIn = (s) => /(?:Options?|Choose|Correct:?|Ans:?)\s*(?:Option\s*)?\(?([A-Da-d])\)?(?=[\s.:,)]|$)/.exec(String(s || ''))?.[1].toUpperCase();

/** A question to decide. With options in it, and a known right one, it can be tapped. */
export function deciding(text, answer, after) {
  const mcq = splitMcq(text);
  const ar = splitAssertion(text);
  const right = letterIn(answer);
  const before = mcq ? <Ask text={mcq.stem} /> : ar ? <Rows rows={[['Assertion', ar.assertion], ['Reason', ar.reason]]} /> : <Ask text={text} />;
  if (right && (mcq || ar)) return chosen({ label: 'Decide', before, ask: 'Choose one', options: mcq ? mcq.options.map((o) => o.text) : BOTH, right, after });
  return { key: 'ask', label: 'Decide', node: <>{before}{mcq && <ol className="ct-options">{mcq.options.map((o) => <li key={o.key}><T>{o.text}</T></li>)}</ol>}</> };
}

/** Three kinds of question share this page: ask, idea, the points to write, the proof. */
export const reasonCard = ({ key, name, ask, marks, idea, points, proof, slip, more, ...card }) => ({
  key,
  name,
  ...card,
  parts: only(
    { key: 'ask', label: 'The question', node: <Ask text={ask} marks={marks} /> },
    { key: 'idea', label: 'The idea', node: <><Say>{idea}</Say>{more}</> },
    { key: 'points', label: 'Write these points', node: <Numbered items={points} /> },
    (proof || slip) && { key: 'proof', label: proof ? 'Proof in numbers' : 'Don’t slip here', node: <>{proof && <Say>{proof}</Say>}{slip && (proof ? <Sub title="Don’t slip here">{slip}</Sub> : <Say>{slip}</Say>)}</> }
  ),
});

export const trapParts = (t, pick, drawn) => only(
  { key: 'ask', label: 'Try it first', node: <Ask text={t.data_example.question} /> },
  { key: 'compare', label: 'Compare your answer', node: <><Slip wrong={t.data_example.wrong_way} right={t.data_example.right_way} />{drawn}</> },
  (pick('Wrong') || pick('Right')) && { key: 'think', label: 'What goes wrong', node: <Slip wrong={pick('Wrong')} right={pick('Right')} /> },
  { key: 'rule', label: 'The rule to keep', node: <Board>{t.exact_rule}</Board> }
);

/** The case, then one card to each question. The text stays one tap away. */
export function caseCards(c, { ask, steps, fig, first, extra }) {
  return {
    noun: 'Part',
    cards: [
      { key: 'case', ...fig, parts: only({ key: 'read', label: 'Read the case', node: <><div className="gd-read is-large ct-case"><Say>{c.scenario_setup}</Say></div>{first}</> }, extra) },
      ...c.solved_sub_questions.map((q, i) => ({
        key: q.q_no || i,
        parts: [
          { key: 'ask', label: `Question ${i + 1}`, node: <><Ask text={q.question} marks={ask(q)} /><Help ask="Read the case again"><Say>{c.scenario_setup}</Say></Help></> },
          { key: 'steps', label: 'The working', node: <Numbered items={steps(q)} /> },
          { key: 'end', label: 'Write it like this', node: <Board>{q.direct_board_answer}</Board> },
        ],
      })),
    ],
  };
}

export const recapCard = (list) => ({
  cards: [{
    key: 'recap',
    parts: list.map(({ name, text, lost }, i) => ({
      key: i,
      label: name || `Number ${i + 1}`,
      node: <><Say>{text}</Say>{lost ? <p className="gd-small ct-lost">Costs {lost === 0.5 ? 'half a mark' : marksText(lost)}</p> : null}</>,
    })),
  }],
});

const formParts = (f, label = 'The formula') => ({
  key: 'rule',
  label,
  node: (
    <>
      <Rule latex={f.exam_formula_latex} />
      <Help ask="What each letter means"><Symbols rows={f.symbols_table} /></Help>
      {f.formal_board_form?.length > 0 && (
        <Help ask={f.formal_board_form.length > 1 ? 'Other forms the board accepts' : 'The full form for the board'}>
          {f.formal_board_form.map((b, i) => <div key={i} className="ct-linked"><p className="gd-small"><T>{b.label}</T></p><Written latex={b.formula_latex} /><Say soft>{b.when_required}</Say></div>)}
        </Help>
      )}
    </>
  ),
});

export const formulaCard = (f, ctx, extra) => {
  const id = firstDrawn([f.visual_ref, f.linked_graph_id], ctx);
  const other = [f.visual_ref, f.linked_graph_id].find((v) => v && v !== id);
  return {
    key: f.id,
    name: nameFor(ctx.data, f.id, f.title),
    ...figOf(id, ctx, f.id),
    parts: only(
      { key: 'when', label: 'Use it when', node: <Say>{f.when_to_use}</Say> },
      formParts(f, extra?.label),
      { key: 'care', label: extra?.care || 'Watch out', node: <><Say>{extra ? extra.text : f.stoichiometry_sign_rule}</Say><Peek id={other} card={f.id} ctx={ctx} /></> },
      boardParts(f.board_example)
    ),
  };
};

const graphCards = (g, again, points, azeotrope) => ({
  cards: [{
    key: g.id,
    figLate: again,
    figFirst: true,
    noInside: again,
    fig: ({ shown }) => (again && shown < 2 ? <Blank x={axisName(g.x_axis)} y={axisName(g.y_axis)} /> : <ChemGraph graph={g} />),
    parts: only(
      again && { key: 'draw', label: 'Draw it from memory', node: <Say>{azeotrope ? 'Copy the two axes on paper. Add the dashed ideal line, then the real curve, and mark the azeotrope.' : 'Copy the two axes on paper. Draw the curve and mark the points that matter.'}</Say> },
      { key: 'shape', label: again ? 'Now compare' : 'What it looks like', node: <Say>{g.simple_shape}</Say> },
      { key: 'tells', label: points ? 'Why it bends' : 'What it tells you', node: <>{g.slope_in_simple_words && !points && <Say>{g.slope_in_simple_words}</Say>}<Points items={points || g.key_points} /></> },
      boardParts(g.board_question_example)
    ),
  }],
});
export const inorganicGraph = (g) => graphCards(g, false, g.key_anomalies_in_simple_words);

export const PHYSICAL = {
  strip(p, ctx) {
    const gas = p.constants.filter((c) => /^R /.test(c.symbol));
    const rest = p.constants.filter((c) => !/^R /.test(c.symbol));
    return {
      noun: 'Card',
      cards: [
        ...(gas.length ? [{ key: 'R', name: nameFor(ctx.data, 'strip-R', 'The gas constant'), raw: 'R (atm)', parts: [{ key: 'values', node: <Rows rows={gas.map((c) => [c.value.replace(/\s*\(=.*$/, ''), c.when_to_use])} /> }] }] : []),
        ...rest.map((c) => ({ key: c.symbol, name: nameFor(ctx.data, 'strip-water', c.symbol), raw: c.symbol, parts: [{ key: 'values', node: <><ul className="ct-values">{c.value.split(/,\s+/).map((v) => <li key={v}><T>{v}</T></li>)}</ul><Say soft>{c.when_to_use}</Say></> }] })),
        ...stripCards([...p.unit_and_molar_mass_triggers, ...p.log_and_math_shortcuts], ctx.data),
      ].map(({ raw, ...c }) => (raw ? { ...c, ...stripCards([raw], ctx.data, true)[0], key: c.key, name: c.name, parts: c.parts } : c)),
    };
  },

  definitions: (list, ctx) => ({
    noun: 'Definition',
    cards: list.map((d) => ({
      key: d.id,
      name: nameFor(ctx.data, d.id, d.term),
      ...figOf(d.visual_ref, ctx, d.id),
      parts: [
        { key: 'words', label: 'Write it word for word', node: <Board>{d.verbatim_1m_definition}</Board> },
        { key: 'check', label: 'Check it with a number', node: <Say>{d.quick_data_check}</Say> },
      ],
    })),
  }),

  law: (c, ctx) => ({
    cards: [{
      key: c.id,
      ...figOf(firstDrawn([c.visual_ref, c.linked_graph_id], ctx), ctx, c.id),
      parts: [
        { key: 'line', label: 'The line the board wants', node: <Board>{c.one_line_board_definition}</Board> },
        { key: 'rows', label: 'Compare and learn', node: <><Rows rows={(c.quick_rows || []).map((r) => [r.label.replace('High-Yield ', ''), r.detail])} />{c.linked_graph_id !== c.visual_ref && firstDrawn([c.visual_ref], ctx) && <Peek id={c.linked_graph_id} ctx={ctx} />}</> },
        { key: 'keep', label: 'Keep it in your head', node: <><Say>{c.memory_hook}</Say><Sub title="Don’t slip here">{c.common_trap}</Sub></> },
      ],
    }],
  }),

  formulas: (list, ctx) => ({ noun: 'Formula', cards: list.map((f) => formulaCard(f, ctx)) }),

  decoder: (list, ctx) => ({
    noun: 'Clue',
    cards: list.map((q) => ({
      key: q.id,
      name: nameFor(ctx.data, q.id, q.title),
      ...figOf(q.visual_ref, ctx, q.id),
      parts: only(
        { key: 'says', label: 'When the question', node: <div className="ct-says"><Say>{q.when_question_says.replace(/^[A-Z]/, (c) => c.toLowerCase())}</Say></div> },
        { key: 'moves', label: 'Your moves, in order', node: <><Numbered items={q.steps} /><Linked ids={q.formula_ids} formulas={ctx.data.formulas} /></> },
        boardParts(q.data_example, 'Now try one')
      ),
    })),
  }),

  decision: (d, ctx) => ({
    noun: 'Question',
    // not in the order of the choices, or the answers would simply be A, B, C
    cards: [...d.branches.slice(1), d.branches[0]].map((b, i, all) => ({
      key: b.label,
      parts: only(
        chosen({
          label: 'The question',
          before: <div className="ct-says"><Say>{b.when_question_says}</Say></div>,
          ask: 'What does it need?',
          options: d.branches.map((x) => tidyName(x.label).replace(/\bpi\b/i, 'Π').replace(/x1, x2/, 'x₁, x₂').replace(/y1, y2/, 'y₁, y₂')),
          right: String.fromCharCode(65 + d.branches.indexOf(b)),
          after: <Say>{b.why_this_one}</Say>,
        }),
        { key: 'use', label: 'Then use this', node: <Rule latex={b.use_formula_latex} /> },
        { key: 'numbers', label: 'With numbers', node: <><Say>{b.data_example}</Say>{i === all.length - 1 && <Peek id={d.visual_ref} ctx={ctx} />}</> }
      ),
    })),
  }),

  reasons: (list, ctx) => ({
    noun: 'Question',
    cards: list.map((r) => reasonCard({ key: r.id, name: nameFor(ctx.data, r.id, r.title), ...figOf(r.visual_ref, ctx, r.id), ask: r.question, idea: r.simple_why, points: r.board_answer_points, proof: r.data_proof_or_example })),
  }),

  derivation: (d, ctx) => ({
    cards: [{
      key: d.id,
      ...figOf(firstDrawn(d.visual_refs, ctx), ctx),
      figWith: 'ask',
      parts: only(
        { key: 'ask', label: 'What you have to show', node: <Ask text={d.board_question_asked} marks={d.cbse_marks} /> },
        { key: 'before', label: 'Before you start', node: <Points items={d.diagram_checklist} /> },
        lineParts(d.steps, <><Boxed latex={d.final_box.formula_latex} /><Say soft>{d.final_box.condition}</Say></>),
        { key: 'slips', label: 'Where marks slip away', node: <><Points items={d.mistakes_to_avoid} /><Sub title="For full marks"><Points items={d.exam_tips} /></Sub></> }
      ),
    }],
  }),

  graph: ({ graph: g, again }, { data }) => graphCards(g, again, null, data.chapterId === 'solutions'),

  diagram: (d) => ({ cards: [{ key: d.id, ...(hasScene(d.id) && { across: true, figFirst: true, fig: () => <ChemScene id={d.id} /> }), parts: [{ key: 'rule', node: <Sub title="When you draw it in the exam">{d.exam_drawing_rule}</Sub> }] }] }),

  case: (c, ctx) => caseCards(c, {
    ask: (q) => Number(/\[(\d)M\]/.exec(q.q_no)?.[1]) || null,
    steps: (q) => q.steps,
    fig: figOf((c.visual_refs || []).find((id) => !isGraph(id)), ctx),
    first: <Linked ids={c.linked_formula_ids} formulas={ctx.data.formulas} />,
  }),

  trap(t, ctx) {
    const pick = (word) => t.wrong_vs_right_steps.find((s) => new RegExp(`^${word}:`, 'i').test(s))?.replace(/^\w+:\s*/, '');
    return { cards: [{ key: t.id, ...figOf(t.visual_ref, ctx), parts: trapParts(t, pick) }] };
  },

  hidden: (list, ctx) => ({
    noun: 'Line',
    cards: list.map((h) => ({
      key: h.id,
      name: nameFor(ctx.data, h.id, h.title),
      ...figOf(h.visual_ref, ctx, h.id),
      parts: [
        { key: 'line', label: 'In simple words', node: <><Say>{h.simple_meaning}</Say><p className="gd-small"><T>{sourceLabel(h.source_location)}</T></p></> },
        deciding(h.data_example_or_mcq, h.exact_board_answer, <Say>{h.how_cbse_asks_it}</Say>),
        { key: 'answer', label: 'The board answer', node: <Board>{h.exact_board_answer}</Board> },
      ],
    })),
  }),

  ranking: (list, ctx) => ({
    noun: 'Question',
    cards: list.map((r) => ({
      key: r.id,
      name: nameFor(ctx.data, r.id, r.title),
      parts: only(
        { key: 'ask', label: 'Guess first', node: <Ask text={r.twist_question} /> },
        { key: 'working', label: 'The working', node: <>{r.formula_latex && <div className="ct-start"><Written latex={r.formula_latex} /></div>}<Numbered items={r.steps} /></> },
        { key: 'end', label: 'The answer', node: <><Boxed latex={r.final_result_latex} /><Sub title="Does it make sense?">{r.realistic_number_check}</Sub><Peek id={r.visual_ref} ctx={ctx} /></> }
      ),
    })),
  }),

  conversion: (g) => ({
    cards: [{
      key: g.id,
      across: true,
      figFirst: true,
      noInside: true,
      fig: ({ shown }) => (
        <div className="ct-two">
          <ChemGraph graph={g.before_graph_spec} />
          {shown > 1 ? <div className="ct-uncovered"><ChemGraph graph={g.after_graph_spec} /></div> : <Blank x={axisName(g.after_graph_spec.x_axis)} y={axisName(g.after_graph_spec.y_axis)} />}
        </div>
      ),
      parts: only(
        { key: 'before', label: 'Before', node: <><Written latex={g.input_formula_latex} /><Say>{g.before_graph_spec.simple_shape}</Say></> },
        { key: 'after', label: 'After', node: <><Written latex={g.converted_formula_latex} /><Say>{g.simple_explanation}</Say><Points items={[g.after_graph_spec.slope_in_simple_words, ...(g.after_graph_spec.key_points || [])]} /></> },
        boardParts(g.board_question_example)
      ),
    }],
  }),

  example: (e, ctx) => ({
    cards: [{
      key: e.id,
      ...figOf(firstDrawn(e.visual_refs, ctx), ctx, e.id),
      figWith: 'ask',
      parts: only(
        { key: 'ask', label: 'The question', node: <Ask text={e.problem_statement_latex} source={e.source_tag} marks={e.cbse_marks} /> },
        { key: 'given', label: 'What you are given', node: <><Given latex={e.given_extracted} /><Linked ids={e.formula_ids} formulas={ctx.data.formulas} noun={ctx.data.branch === 'inorganic' ? 'rule' : 'formula'} /></> },
        lineParts(e.steps, <><Boxed latex={e.final_answer_latex} /><Sub title="The common slip">{e.common_slip}</Sub></>)
      ),
    }],
  }),

  recap: ({ items }, { data }) => recapCard(items.map((raw) => {
    const { text, lost } = takeMarks(raw);
    const r = resolveRecap(text, data.titles);
    const ids = /^([A-Z]\d{2}(?:\s*&\s*[A-Z]\d{2})*):/.exec(text)?.[1].split(/\s*&\s*/);
    return { name: ids ? ids.map((id) => nameFor(data, id, data.titles[id])).join(', and ') : r.title && tidyName(r.title), text: r.text, lost };
  })),
};
