/** The parts of each kind of practice question, and what the main button opens next. */
import React from 'react';
import { Choices, Help, Why } from '../guided/Answers';
import { Tick } from '../guided/bits';
import { PhysicsText, tidyPhysics } from './PhysicsBits';
import { Ask, Boxed, Say, Written, markWords } from './Pieces';

const AR_OPTIONS = [
  'Both are true, and the reason explains the assertion.',
  'Both are true, but the reason does not explain the assertion.',
  'The assertion is true, but the reason is false.',
  'The assertion is false, but the reason is true.',
];

const half = (n) => (n ? String(n).replace('.5', '½').replace(/^0(?=½)/, '') : '0');

/** The board's own marking scheme: tick what you wrote and the marks add up. */
function Rubric({ steps = [], id, ps, setIn }) {
  const on = (i) => Boolean(ps.ticks[`${id}-${i}`]);
  const sum = (list) => list.reduce((n, s) => n + (Number(s.cbse_marks) || 0), 0);
  const total = sum(steps);
  const got = sum(steps.filter((_, i) => on(i)));
  return (
    <>
      <ol className="gd-work">
        {steps.map((s, i) => (
          <li key={i}>
            <p className="gd-do"><span><PhysicsText text={s.plain_english_move || s.part_label || `Step ${i + 1}`} /></span>{s.cbse_marks ? <small>{markWords(s.cbse_marks)}</small> : null}</p>
            <Written latex={s.math_latex || s.expected_math_latex} />
            <Tick on={on(i)} onClick={() => setIn('ticks', `${id}-${i}`, !on(i))}><PhysicsText text={s.tickable_check || 'I got this step'} /></Tick>
          </li>
        ))}
      </ol>
      {total > 0 && <p className="px-score" role="status"><b>{half(got)}</b> of {half(total)} marks{got === total ? '. Full marks.' : ''}</p>}
    </>
  );
}

const Extras = ({ trap, tip }) => (
  <>
    {trap && <Help ask="The common trap"><PhysicsText text={trap} /></Help>}
    {tip && <Help ask="A tip from toppers"><PhysicsText text={tip} /></Help>}
  </>
);

/**
 * partsOf({ task, ps, sub, setIn }) → { parts, shown, reveal, waiting }
 *   reveal: { label, at, open } what the main button opens, or nothing when all is open
 *   waiting: a choice has not been made yet
 */
export function partsOf({ task, ps, sub, setIn }) {
  const { item, kind, id } = task;
  const picked = ps.answers[id];
  const pick = (key) => setIn('answers', id, key);
  const reveal = (label, at, open, fly = true) => ({ label, at, open, fly });

  if (kind === 'formula_unit_mcq') {
    return {
      shown: 1,
      waiting: !picked,
      parts: [{ key: 'ask', label: '', node: (
        <>
          <Ask text={item.question_latex} />
          <Choices label="Answers" options={(item.options || []).map((o) => `${o.key}. ${o.text_latex}`)} show={(o) => <PhysicsText text={o.slice(3)} />} picked={picked} right={item.correct_option} onPick={pick} />
          <Why picked={picked} right={item.correct_option}><Say>{item.instant_why}</Say><Extras trap={item.common_trap} /></Why>
        </>
      ) }],
    };
  }

  if (kind === 'assertion_reason_trap') {
    return {
      shown: 1,
      waiting: !picked,
      parts: [{ key: 'ask', label: '', node: (
        <>
          <dl className="gd-rows is-stacked px-claims"><div><dt>Assertion</dt><dd><Say>{item.assertion_latex}</Say></dd></div><div><dt>Reason</dt><dd><Say>{item.reason_latex}</Say></dd></div></dl>
          <Choices label="Answers" options={AR_OPTIONS} picked={picked} right={item.correct_option} onPick={pick} />
          <Why picked={picked} right={item.correct_option}><Say>{item.verdict_breakdown}</Say><Extras trap={item.common_trap} tip={item.topper_tip} /></Why>
        </>
      ) }],
    };
  }

  if (kind === 'missing_step_derivation') {
    const solutions = Object.fromEntries((item.blank_solutions || []).map((b) => [b.step_no, b]));
    const opened = ps.blanks[id] || {};
    const isOpen = (n) => Boolean(ps.revealAll[id] || opened[n]);
    const blanks = (item.given_steps || []).filter((s) => s.is_blank && solutions[s.step_no]);
    const show = (n) => setIn('blanks', id, { ...opened, [n]: true });
    const next = blanks.find((b) => !isOpen(b.step_no));
    const parts = [
      { key: 'ask', label: 'What to derive', node: <Ask text={item.prompt_title} /> },
      { key: 'lines', label: 'The working', node: (
        <ol className="gd-work">
          {(item.given_steps || []).map((s) => {
            const sol = s.is_blank && solutions[s.step_no];
            const key = `${item.id}-b${s.step_no}`;
            if (!sol) return <li key={s.step_no}><Written latex={s.math_latex} /></li>;
            return (
              <li key={s.step_no}>
                <p className="gd-do"><span><PhysicsText text={sol.plain_english_move || 'A line is missing here'} /></span>{sol.cbse_marks ? <small>{markWords(sol.cbse_marks)}</small> : null}</p>
                {isOpen(s.step_no) ? (
                  <>
                    <div className="gd-inked"><Written latex={sol.expected_math_latex} /></div>
                    <Tick on={Boolean(ps.ticks[key])} onClick={() => setIn('ticks', key, !ps.ticks[key])}><PhysicsText text={sol.tickable_check || 'I wrote this line'} /></Tick>
                  </>
                ) : <button type="button" className="gd-cover px-gap" onClick={() => show(s.step_no)}>Write this line, then tap to check</button>}
              </li>
            );
          })}
        </ol>
      ) },
      item.where_marks_drop && { key: 'drop', label: 'Where marks are lost', node: <Say>{item.where_marks_drop}</Say> },
    ].filter(Boolean);
    return { parts, shown: next ? 2 : parts.length, reveal: next && reveal('Show the next missing line', 1, () => show(next.step_no), false) };
  }

  if (kind === 'spot_the_mistake') {
    const lines = item.flawed_solution_lines || [];
    const right = String(lines.findIndex((l) => l.line_no === item.broken_line_no) + 1);
    const mine = ps.picks[id];
    const done = mine !== undefined || Boolean(ps.revealAll[id]);
    const parts = [
      { key: 'ask', label: 'The question', node: <Ask text={item.problem_latex} /> },
      { key: 'lines', label: 'A student wrote this. Tap the wrong line.', node: (
        <Choices
          numbered
          label="Lines of the solution"
          options={lines}
          show={(l) => <Written latex={l.text_latex} />}
          picked={done ? String(lines.findIndex((l) => l.line_no === mine) + 1 || right) : undefined}
          right={right}
          onPick={(key) => setIn('picks', id, lines[key - 1].line_no)}
        />
      ) },
      { key: 'why', label: mine === undefined ? `The slip is in line ${right}` : mine === item.broken_line_no ? 'You found it' : `Not that one. It is line ${right}.`, node: (
        <>
          <Say>{item.why_it_fails}</Say>
          {item.corrected_line_latex && <div className="gd-sub"><h3>Line {right}, put right</h3><div className="gd-inked"><Written latex={item.corrected_line_latex} /></div></div>}
          {item.correct_final_answer_latex && <Boxed latex={item.correct_final_answer_latex} />}
          <Extras trap={item.common_trap} />
        </>
      ) },
    ];
    return { parts, shown: done ? 3 : 2, reveal: !done && reveal('Show me the mistake', 2, () => setIn('revealAll', id, true), false) };
  }

  if (kind === 'case_study_4m') {
    const q = item.sub_questions?.[sub];
    const opened = ps.caseOpen[id] || {};
    const done = Boolean(opened[sub]);
    const parts = [
      sub === 0 && { key: 'passage', label: 'The situation', node: <Say>{item.passage_latex}</Say> },
      { key: 'ask', label: tidyPhysics(`Question ${sub + 1}`), node: (
        <>
          <Ask text={q.question_latex} />
          <p className="gd-small">{markWords(q.cbse_marks)}</p>
          {sub > 0 && <Help ask="Read the situation again"><PhysicsText text={item.passage_latex} /></Help>}
          {q.checkpoint_hint && !done && <Help ask="Give me a hint"><PhysicsText text={q.checkpoint_hint} /></Help>}
        </>
      ) },
      { key: 'answer', label: 'The board solution', node: <><Rubric steps={q.solution_steps} id={`${item.id}-${sub}`} ps={ps} setIn={setIn} />{q.final_answer_latex && <Boxed latex={q.final_answer_latex} />}</> },
    ].filter(Boolean);
    return { parts, shown: parts.length - (done ? 0 : 1), reveal: !done && reveal('The board solution', parts.length - 1, () => setIn('caseOpen', id, { ...opened, [sub]: true })) };
  }

  // numericals, board questions and graph questions: the question, the setup, then the whole solution
  const [s1, s2, s3] = [item.stage_1_prompt || {}, item.stage_2_checkpoint || {}, item.stage_3_solution_rubric || {}];
  const stage = Math.min(3, ps.stage[id] || 1);
  const cue = s1.given_finder_cue || s2.setup_hint;
  const law = s2.formula_latex || s2.key_laws_or_formulas_latex;
  const parts = [
    { key: 'ask', label: 'The question', node: <><Ask text={s1.question_latex} />{cue && stage === 1 && <Help ask="Where do I start?"><PhysicsText text={cue} /></Help>}</> },
    { key: 'setup', label: 'Check your setup', node: (
      <>
        {law && <div className="gd-inked"><Written latex={law} /></div>}
        {s2.substituted_setup_latex && <div className="gd-sub"><h3>Put the values in</h3><Written latex={s2.substituted_setup_latex} /></div>}
        {cue && <p className="gd-small"><PhysicsText text={cue} /></p>}
      </>
    ) },
    { key: 'solution', label: 'The board solution', node: (
      <>
        <Rubric steps={s3.steps} id={item.id} ps={ps} setIn={setIn} />
        {s3.final_answer_latex && <Boxed latex={s3.final_answer_latex} />}
        <Extras trap={s3.common_trap || item.common_trap} tip={item.topper_tip} />
      </>
    ) },
  ];
  return { parts, shown: stage, reveal: stage < 3 && reveal(parts[stage].label, stage, () => setIn('stage', id, stage + 1)) };
}
