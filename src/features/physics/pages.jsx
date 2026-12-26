/**
 * What each kind of physics step shows. A step is one or more cards that lie side by side; a card has a picture
 * and a few parts, one under the other. Every page starts from a real question; the rule comes after it.
 *
 * pagesOf(step, data) → { noun, cards }
 *   card: { key, name, fig(state), figLate, figFirst, parts }
 *         figLate: the picture would give the answer away, so it waits. figFirst: on a phone it stands above the words.
 *   part: { key, label, node, lines, right }
 *         lines: these are written one tap at a time. right: a choice has to be made, and this letter is right.
 *         node may be a function of { upto, still, got, pick }.
 */
import React, { useState } from 'react';
import { Tex } from '../chemistry/ChemBits';
import { Choices, Help } from '../guided/Answers';
import { Note } from '../guided/bits';
import PhysicsGraphPlot from './PhysicsGraphPlot';
import { PhysicsText, tidyPhysics } from './PhysicsBits';
import { boardForms, derivationStepVisuals, diagramMaxStep, markerNotes, visualIds } from './physicsSchema';
import { Ask, Boxed, Cases, KeyWords, Line, Numbered, Picture, Points, Rule, Say, Slip, Working, Written, firstPicture, markWords, pictureOf } from './Pieces';
import { splitEquationChain } from './PhysicsBits';
import { paint } from './live/kit';
import Live from './live';

const NAMES = /^\(?(Coulomb|Gauss|NCERT|SI|Faraday|Newton)/;
/** Sentence case for headings that arrive in Title Case. Names and symbols keep their capitals. */
const plain = (t) => String(t || '').split(' ').map((w, i) => (i === 0 || NAMES.test(w) || !/^\(?[A-Z][a-z]{1,}/.test(w) ? w : w.toLowerCase())).join(' ');
const sentences = (t) => String(t || '').split(/(?<=[a-z)°$])[.;]\s+(?=[A-Za-z$])/).map((x) => x.charAt(0).toUpperCase() + x.slice(1).replace(/\.$/, ''));
const FREQ = { HIGH: 'asked almost every year', MEDIUM: 'asked often', LOW: 'asked now and then' };

const working = (key, lines, label = 'The working') => ({ key, label, node: ({ still }) => <Working lines={lines} still={still} once /> });
const written = (steps) => steps.map((s) => ({ do: s.do, latex: s.board_exam_step_latex, marks: s.cbse_marks, why: [s.why_this_step, s.dont_miss_note].filter(Boolean) }));

/** A solved board question becomes two parts: the question, then its answer. */
const boardParts = (x) => (!x ? [] : [
  { key: 'board', label: 'A board question', node: <><Ask text={x.question_latex || x.question} />{x.source_tag && <p className="gd-small">{x.source_tag}</p>}</> },
  { key: 'board-end', label: 'Its answer', node: <BoardAnswer x={x} /> },
]);
const BoardAnswer = ({ x }) => (
  <>
    {x.steps && <Numbered items={x.steps} />}
    {(x.final_answer_latex || x.answer) && <Boxed latex={x.final_answer_latex || x.answer} />}
  </>
);

/** A question with a few answers. The first tap decides, then the line that proves it is written. */
const chosen = ({ key = 'ask', label, ask, options, at, name, after }) => {
  const right = String.fromCharCode(65 + at);
  return {
    key, label, right,
    node: ({ got, pick, still }) => (
      <>
        {ask}
        <Choices label={name} options={options} picked={got} right={right} onPick={pick} show={(o) => (o.latex ? <Tex>{paint(o.latex)}</Tex> : o.text)} />
        {got && <div className="gd-why" role="status"><h3>{got === right ? 'That is right' : `Not quite. It is ${right}.`}</h3>{after(still)}</div>}
      </>
    ),
  };
};
const maths = (list) => list.map((latex) => ({ latex }));

function Symbols({ f }) {
  const forms = boardForms(f);
  return (
    <Help ask="Symbols, units and full form">
      <dl className="gd-symbols">{(f.symbols_table || []).map((r, i) => <div key={i}><dt><Tex>{r.sym}</Tex></dt><dd><PhysicsText text={r.means} />{r.unit && r.unit !== 'dimensionless' && <small><PhysicsText text={r.unit} /></small>}</dd></div>)}</dl>
      {forms.map((x, i) => <div key={i} className="px-form">{x.label && <p className="gd-small"><PhysicsText text={plain(x.label)} /></p>}<Written latex={x.formula_latex} /></div>)}
      {f.sign_rule && <p><PhysicsText text={f.sign_rule} /></p>}
    </Help>
  );
}

/** Watch it being drawn again. */
function DrawnFigure({ id }) {
  const [n, setN] = useState(0);
  return <><Picture key={n} id={id} /><button type="button" className="gd-text-btn" onClick={() => setN(n + 1)}>Draw it again</button></>;
}

/** Say the formula, then turn it over. */
function Recall({ items, still }) {
  const [open, setOpen] = useState(still ? items.map((_, i) => i) : []);
  return (
    <ul className="px-recall">
      {items.map((it, i) => (
        <li key={i}>
          <h3><PhysicsText text={it.name} /></h3>
          {open.includes(i) ? <div className={still ? '' : 'gd-inked'}><Rule latex={it.latex} /></div> : <button type="button" className="gd-cover" onClick={() => setOpen([...open, i])}>Write it, then tap to check</button>}
        </li>
      ))}
    </ul>
  );
}

/** An item with no show_first yet: what the file holds, in the order it is best read. */
function asWritten(item, i) {
  const s = item || {};
  const read = (...keys) => keys.map((k) => s[k]).find((v) => typeof v === 'string');
  const ask = read('question', 'when_question_says', 'board_question_asked', 'problem_statement_latex', 'twist_question', 'scenario_setup', 'when_to_use');
  const say = read('simple_explanation', 'simple_why', 'simple_meaning', 'what_to_do', 'context_intro', 'simple_shape');
  const exact = read('verbatim_1m_definition', 'cbse_exam_definition', 'exact_board_answer', 'exact_rule', 'exact_exam_rule', 'exam_drawing_rule');
  const rule = read('exam_formula_latex', 'final_answer_latex', 'final_result_latex') || s.final_box?.formula_latex;
  const steps = (s.steps || []).map((x) => (typeof x === 'string' ? x : x.board_exam_step_latex)).filter(Boolean);
  return {
    key: s.id || i,
    name: plain(tidyPhysics(s.term || s.title || s.heading || '')),
    parts: [
      ask && { key: 'ask', label: 'The question', node: <Ask text={ask} /> },
      say && { key: 'say', label: 'In plain words', node: <Say>{say}</Say> },
      steps.length > 0 && { key: 'steps', label: 'The working', node: <ol className="gd-work">{steps.map((x, k) => <li key={k}><Written latex={x} /></li>)}</ol> },
      rule && { key: 'rule', label: 'The rule', node: <Rule latex={rule} /> },
      exact && { key: 'exact', label: 'Write this in the exam', node: <Note><Say>{exact}</Say></Note> },
      s.board_answer_points && { key: 'points', label: 'Write this in the exam', node: <Numbered items={s.board_answer_points} /> },
    ].filter(Boolean),
  };
}

/* ── One maker per kind of step ── */

const MAKE = {
  strip: ({ strip }) => {
    const { prefixes = [], constants = [], trig_and_sign_triggers: triggers = [], show_first: s } = strip;
    return { cards: [{ key: 'strip', parts: [
      prefixes.length > 0 && {
        key: 'prefixes', label: 'Change these first',
        node: <dl className="gd-pairs">{prefixes.map((r) => (
          <div key={r.symbol || r.prefix}>
            <dt><PhysicsText text={r.symbol || r.prefix} /><small><PhysicsText text={r.name} /></small></dt>
            <dd>{r.multiplier_latex ? splitEquationChain(r.multiplier_latex).map((x) => <Line key={x} latex={x} />) : <PhysicsText text={r.factor} />}<small><PhysicsText text={r.quick_example || r.quick_use} /></small></dd>
          </div>
        ))}</dl>,
      },
      constants.length > 0 && {
        key: 'constants', label: 'Constants to know',
        node: <dl className="gd-pairs">{constants.map((r) => <div key={r.symbol}><dt><Tex>{r.symbol}</Tex><small>{r.name || r.meaning}</small></dt><dd>{r.value_latex ? <Line latex={r.value_latex} /> : <PhysicsText text={r.value} />}</dd></div>)}</dl>,
      },
      (s || triggers.length > 0) && {
        key: 'angles', label: 'Angles and directions',
        node: s ? <><Cases rows={s.angles?.map((r) => (r.do ? { if_latex: r.do.replace('°', '^\\circ'), then_latex: r.latex } : r))} label="Angles" /><div className="gd-sub"><Cases rows={s.signs} label="Directions" /></div></> : <Points items={triggers} />,
      },
    ].filter(Boolean) }] };
  },

  definitions: ({ definitions }, { gm }) => ({ noun: 'Definition', cards: definitions.map((d) => (!d.show_first ? asWritten(d) : {
    key: d.id, name: plain(tidyPhysics(d.term)), fig: () => pictureOf(d, gm),
    parts: [
      { key: 'ask', label: 'The question', node: <Ask text={d.show_first.ask} /> },
      working('lines', d.show_first.lines),
      { key: 'exact', label: 'Write it word for word', node: <KeyWords text={d.verbatim_1m_definition} keys={d.show_first.keys} /> },
    ],
  })) }),

  decoder: ({ cues }, { gm }) => ({ noun: 'Question', cards: cues.map((c) => (!c.show_first ? asWritten(c) : {
    key: c.id, name: c.show_first.name, fig: () => pictureOf(c, gm),
    parts: [
      { key: 'ask', label: 'The question', node: <Ask text={c.data_example?.question || c.data_example?.question_latex || c.when_question_says} /> },
      { key: 'cues', label: 'Words to spot', node: <ul className="gd-cues">{c.show_first.cues.map((w) => <li key={w}><mark>{w}</mark></li>)}</ul> },
      working('moves', c.show_first.moves, 'Your moves'),
    ],
  })) }),

  concept: ({ concept: c }, { gm }) => ({ cards: [{ ...asWritten(c), name: '', fig: () => pictureOf(c, gm) }] }),

  formulas: ({ formulas }, { gm }) => ({ noun: 'Formula', cards: formulas.map((f) => {
    const s = f.show_first;
    if (!s) return { ...asWritten(f), fig: () => pictureOf(f, gm) };
    return {
      key: f.id, name: s.name, fig: () => pictureOf(f, gm),
      parts: [
        { key: 'ask', label: 'The question', node: <Ask text={s.ask} /> },
        working('lines', s.lines),
        {
          key: 'rule', label: 'The rule',
          node: (
            <>
              <Rule latex={s.rule_latex} />
              <Cases rows={s.cases} label="What changes" />
              <Symbols f={f} />
              {f.board_example && <Help ask="Try a board question"><Ask text={f.board_example.question_latex || f.board_example.question} /><Help ask="See its answer"><BoardAnswer x={f.board_example} /></Help></Help>}
            </>
          ),
        },
      ],
    };
  }) }),

  derivation: ({ derivation: d }, { gm }) => {
    if (!d.show_first) return { cards: [asWritten(d)] };
    const base = firstPicture(visualIds(d).filter((r) => !/GRF/i.test(r)), gm);
    const start = base && diagramMaxStep(base) > 0 && d.steps.some((s) => s.step_visual_ref === base) ? `${base}@0` : base;
    // where the figure stands on each line: the last change made to it so far
    let now = start;
    const seen = derivationStepVisuals(d.steps, start, { allowGraphs: /graph|plot|sketch/i.test(d.board_question_asked || '') }).map((v) => { now = v || now; return now; });
    const lines = written(d.steps);
    const often = FREQ[String(d.pyq_freq || '').toUpperCase()];
    return { cards: [{
      key: d.id, fig: start && (({ upto }) => <Picture id={upto ? seen[Math.min(upto, seen.length) - 1] : start} graphMap={gm} />), figWith: 'work',
      parts: [
        {
          key: 'ask', label: 'How the board asks it',
          node: (
            <>
              <Ask text={d.board_question_asked} />
              <p className="gd-small">{markWords(d.cbse_marks || 3)}{often ? `, ${often}` : ''}</p>
              {d.assumptions?.length > 0 && <Help ask="What we assume"><Points items={d.assumptions} /></Help>}
              {d.diagram_checklist?.length > 0 && <Help ask="What your diagram must show"><Points items={d.diagram_checklist} /></Help>}
            </>
          ),
        },
        { key: 'work', label: 'The working', lines, node: ({ upto, still }) => <Working lines={lines} upto={upto} still={still} /> },
        {
          key: 'end', label: 'Box this',
          node: (
            <>
              <Boxed latex={d.final_box?.formula_latex} unit={d.final_box?.si_unit} />
              {d.final_box?.direction_or_condition && <p className="gd-small"><PhysicsText text={d.final_box.direction_or_condition} /></p>}
              <Help ask="Where marks are lost"><Points items={[...(d.mistakes_to_avoid || []), ...[].concat(d.where_marks_drop || [])]} /></Help>
              {d.exam_tips?.length > 0 && <Help ask="Exam tips"><Points items={d.exam_tips} /></Help>}
            </>
          ),
        },
      ],
    }] };
  },

  graph: ({ graph: g }) => {
    const notes = [g.simple_shape || g.curvature_note, g.slope_in_simple_words || g.slope_represents, g.area_or_intercept_represents, ...(g.key_points || []), ...(g.exam_takeaways || []), ...markerNotes(g)];
    return { cards: [{
      key: g.id, fig: () => <PhysicsGraphPlot graph={g} />, figFirst: true,
      parts: [
        {
          key: 'shape', label: 'What to read off it',
          node: g.show_first ? <><Cases rows={g.show_first.reads} label="Values to read off" /><Help ask="Slope, shape and what to mark on your sketch"><Points items={notes} /></Help></> : <Points items={notes} />,
        },
        ...boardParts(g.board_question_example),
      ],
    }] };
  },

  diagrams: ({ diagrams }) => ({ noun: 'Diagram', cards: diagrams.map((d) => ({
    key: d.id, name: plain(tidyPhysics(d.title)).replace(/&/g, 'and'), fig: firstPicture([d.id]) && (() => <DrawnFigure id={d.id} />), figFirst: true,
    parts: [{ key: 'marks', label: '', node: <><h2 className="px-head">To get full marks</h2><Points items={sentences(d.exam_drawing_rule)} /></> }],
  })) }),

  example: ({ example: x }, { gm }) => {
    if (!x.show_first) return { cards: [asWritten(x)] };
    const spec = [].concat(x.example_svg_spec || [])[0];
    const id = firstPicture([spec?.id, spec?.svg_id, ...visualIds(x)].filter(Boolean), gm);
    const { live } = x.show_first;
    const lines = written(x.steps);
    return { cards: [{
      key: x.id, fig: live ? () => <Live name={live} /> : id ? () => <Picture id={id} graphMap={gm} /> : null,
      parts: [
        {
          key: 'ask', label: 'The question',
          node: (
            <>
              <Ask text={x.problem_statement_latex} />
              <p className="gd-small">{markWords(x.cbse_marks)}{x.source_tag ? `, ${x.source_tag}` : ''}</p>
              {x.given_extracted?.length > 0 && <div className="gd-sub"><h3>Given</h3><ul className="gd-given">{x.given_extracted.filter(Boolean).map((g, i) => <li key={i}>{/\\/.test(g) && !/\$/.test(g) ? <Tex>{g}</Tex> : <PhysicsText text={g} />}</li>)}</ul></div>}
            </>
          ),
        },
        { key: 'work', label: 'The working', lines, node: ({ upto, still }) => <Working lines={lines} upto={upto} still={still} /> },
        { key: 'end', label: 'The answer', node: <>{x.final_answer_latex && <Boxed latex={x.final_answer_latex} />}{x.common_slip && <div className="gd-sub"><h3>The common slip</h3><Say>{x.common_slip}</Say></div>}</> },
      ],
    }] };
  },

  decision: ({ decision: d }, { gm }) => {
    const tell = {
      key: 'tell', fig: () => pictureOf(d, gm),
      parts: [{
        key: 'tell', label: '',
        node: (
          <>
            <h2 className="px-head">How to tell them apart</h2>
            <dl className="gd-pairs is-stacked">{(d.branches || []).map((b, i) => <div key={i}><dt><PhysicsText text={plain(b.label)} /></dt><dd><Written latex={b.use_formula_latex || b.use_full_formula_latex} />{b.why_this_one && <small><PhysicsText text={b.why_this_one} /></small>}</dd></div>)}</dl>
          </>
        ),
      }],
    };
    if (!d.show_first) return { cards: [tell] };
    const s = d.show_first;
    return { noun: 'Question', cards: [
      ...s.items.map((it, i) => ({
        key: `q${i}`,
        parts: [chosen({
          label: '', name: `Answers for question ${i + 1}`, options: maths(s.options_latex), at: it.pick,
          ask: <><p className="gd-lead"><PhysicsText text={s.ask} /></p><Ask text={it.question} /></>,
          after: (still) => <><div className={still ? '' : 'gd-inked'}><Written latex={it.line_latex} /></div>{it.note && <Say>{it.note}</Say>}</>,
        })],
      })),
      tell,
    ] };
  },

  reasons: ({ pairs }, { gm }) => ({ noun: 'Question', cards: pairs.map((p) => (!p.show_first ? asWritten(p) : {
    key: p.id, fig: () => pictureOf(p, gm),
    parts: [
      { key: 'ask', label: 'The question', node: <><Ask text={p.question} /><p className="gd-small">Say your answer first. Then see it built.</p></> },
      working('chain', p.show_first.chain, 'The reason, step by step'),
      { key: 'exam', label: 'Write this in the exam', node: <Numbered items={p.board_answer_points} /> },
    ],
  })) }),

  case: ({ caseStudy: c }, { gm }) => {
    const fig = () => pictureOf(c, gm);
    return { noun: 'Part', cards: [
      { key: 'setup', fig, parts: [{ key: 'setup', label: '', node: <><h2 className="px-head">The situation</h2><Say>{c.scenario_setup}</Say></> }] },
      ...(c.solved_sub_questions || []).map((q, i) => ({
        key: `q${i}`, fig,
        parts: [
          { key: 'ask', label: `Question ${i + 1}`, node: <><Ask text={q.question} /><Help ask="Read the situation again"><PhysicsText text={c.scenario_setup} /></Help></> },
          q.show_first ? working('lines', q.show_first.lines) : { key: 'lines', label: 'The working', node: <Numbered items={q.steps} /> },
          { key: 'exam', label: 'Write this in the exam', node: <Note><Say>{q.direct_board_answer}</Say></Note> },
        ],
      })),
    ] };
  },

  landmine: ({ landmine: m }, { gm }) => {
    const s = m.show_first;
    if (!s) return { cards: [asWritten(m)] };
    // the right line is second on even-numbered traps, so its place gives nothing away
    const second = Number(/\d+$/.exec(m.id)?.[0] || 0) % 2 === 0;
    const pair = maths([s.right_latex[0], s.wrong_latex[0]]);
    return { cards: [{
      key: m.id, fig: () => pictureOf(m, gm), figLate: true,
      parts: [
        chosen({ label: 'Which line is right?', name: 'Two answers', ask: <Ask text={s.ask} />, options: second ? pair.reverse() : pair, at: second ? 1 : 0, after: (still) => <Working lines={s.lines} still={still} once /> }),
        { key: 'rule', label: 'Never slip here again', node: <><Rule latex={s.rule_latex} />{m.simple_explanation && <Help ask="Why students slip here"><PhysicsText text={m.simple_explanation} /></Help>}</> },
      ],
    }] };
  },

  goldmine: ({ goldmines }, { gm }) => ({ noun: 'Line', cards: goldmines.map((g) => (!g.show_first ? asWritten(g) : {
    key: g.id, fig: () => pictureOf(g, gm), figLate: true,
    parts: [chosen({
      label: '', name: 'True or false', ask: <><p className="gd-lead">True or false?</p><Ask text={g.show_first.claim} /></>,
      options: [{ text: 'True' }, { text: 'False' }], at: g.show_first.truth ? 0 : 1,
      after: (still) => <><Working lines={g.show_first.lines} still={still} once />{g.exact_board_answer && <Help ask="The exact board answer"><PhysicsText text={g.exact_board_answer} /></Help>}</>,
    })],
  })) }),

  scaling: ({ twists }, { gm }) => ({ noun: 'Twist', cards: twists.map((t) => (!t.show_first ? asWritten(t) : {
    key: t.id, fig: () => pictureOf(t, gm), figLate: true,
    parts: [chosen({ label: '', name: 'Your guess', ask: <Ask text={t.show_first.ask} />, options: maths(t.show_first.guesses_latex), at: t.show_first.pick, after: (still) => <Working lines={t.show_first.lines} still={still} once /> })],
  })) }),

  conversion: ({ conversion: c }) => {
    const drawable = (g) => g && (g.curves?.length || g.math_js_expr || g.sample_points?.length);
    const [a, b] = [c.before_graph_spec, c.after_graph_spec];
    return { cards: [{
      key: c.id, fig: drawable(a) && (() => <PhysicsGraphPlot graph={a} compact />), figFirst: true,
      parts: [
        c.show_first ? working('idea', c.show_first.lines, 'Change the axis') : { key: 'idea', label: 'Change the axis', node: <Say>{c.simple_explanation}</Say> },
        drawable(b) && { key: 'after', label: /straight line/i.test(c.conversion_title) ? 'The curve becomes a line' : 'The new graph', node: <PhysicsGraphPlot graph={b} compact /> },
        ...boardParts(c.board_question_example),
      ].filter(Boolean),
    }] };
  },

  recapFormulas: ({ items }, { fm }) => {
    const list = items.map((it) => {
      const f = fm[it.id || it.formula_id];
      return { name: f?.show_first?.name || plain(it.name || f?.title), latex: f?.show_first?.rule_latex || it.latex || it.formula_latex };
    });
    return { cards: [{ key: 'list', parts: [{ key: 'list', label: '', node: ({ still }) => <Recall items={list} still={still} /> }] }] };
  },

  recapDerivations: ({ items }) => ({ cards: [{ key: 'list', parts: [{
    key: 'list', label: '',
    node: <dl className="gd-pairs is-stacked">{items.map((it, i) => <div key={i}><dt><PhysicsText text={plain(String(it.title).replace(/\s*\(\d+x PYQ\)/i, ''))} /></dt><dd><Say>{it.first_move || it.first_move_anchor}</Say><small>{markWords(it.marks)}</small></dd></div>)}</dl>,
  }] }] }),

  recapTraps: ({ items }, { qr }) => ({ cards: [{ key: 'list', parts: [{
    key: 'list', label: '',
    node: qr?.show_first_traps ? <ol className="px-traps">{qr.show_first_traps.map((t, i) => <li key={i}><h3>{t.name}</h3><Slip wrong={t.wrong_latex} right={t.right_latex} /></li>)}</ol> : <Points items={items} />,
  }] }] }),
};

const EMPTY = { cards: [{ key: 'none', parts: [{ key: 'none', label: '', node: <p className="gd-read">This part has not been written yet.</p> }] }] };

export function pagesOf(step, data) {
  const made = MAKE[step.kind]?.(step.payload || {}, { gm: data.graphMap || {}, fm: data.formulaMap || {}, qr: data.qr });
  return made?.cards?.length ? made : EMPTY;
}

/** What the student meets first in a step: the name of its first card, or the step's own. */
export const nameOfPage = (step, data) => pagesOf(step, data).cards[0].name || step.friendlyTitle;
