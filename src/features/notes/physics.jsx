import React from 'react';
import { PhysicsText } from '../physics/PhysicsBits';
import { Written } from '../physics/Pieces';
import { normalizePhysicsCalm } from '../physics/physicsPath';
import { normalizePhysicsPractice } from '../physics/normalizePhysicsPractice';
import { List, Pairs, Para, Topic, Working, part, some } from './parts';

const T = ({ children }) => <PhysicsText text={children} />;
const all = (d, ...keys) => [d.l1, d.l2, d.l3].flatMap((l) => keys.flatMap((k) => some(l?.[k])));
const name = (s) => <T>{String(s || '').replace(/\s*\((?:\dx PYQ|.*Pattern.*)\)/g, '')}</T>;
const steps = (list, key = 'board_exam_step_latex') => <Working lines={some(list).map((s) => <>{(s.do || s.plain_english_move) && <span className="nt-do"><T>{s.do || s.plain_english_move}</T></span>}<Written latex={s[key]} /></>)} />;

export function notes(content, id) {
  const d = normalizePhysicsCalm(content, id);
  const formulas = Object.values(d.formulaMap);
  const slips = some(d.qr?.top_5_examiner_traps);
  return [
    part('definitions', 'Definitions', <Pairs wide rows={all(d, 'must_know_definitions').map((x) => [name(x.term), <T key="d">{x.verbatim_1m_definition}</T>])} />),
    part('formulas', 'Formulas', (
      <>{formulas.map((f) => (
        <Topic key={f.id} title={name(f.title)}>
          <div className="nt-eq"><Written latex={f.exam_formula_latex} /></div>
          {f.when_to_use && <Para><T>{f.when_to_use}</T></Para>}
          {f.sign_rule && <p className="nt-small"><T>{f.sign_rule}</T></p>}
        </Topic>
      ))}</>
    )),
    part('derivations', 'Derivations', (
      <>{Object.values(d.derivationMap).map((x) => (
        <Topic key={x.id} title={name(x.title)}>
          <Para><T>{x.board_question_asked}</T></Para>
          {steps(x.steps)}
          {x.final_box && <div className="nt-eq is-final"><Written latex={x.final_box.formula_latex} /></div>}
          <List items={x.mistakes_to_avoid} draw={(m) => <T>{m}</T>} />
        </Topic>
      ))}</>
    )),
    part('graphs', 'Graphs to know', Object.keys(d.graphMap).length > 0 && (
      <>{Object.values(d.graphMap).map((g) => <Topic key={g.id} title={name(g.title)}><Para><T>{g.simple_shape}</T></Para><List items={g.key_points} draw={(p) => <T>{p}</T>} /></Topic>)}</>
    )),
    part('mistakes', 'Where marks are lost', slips.length > 0 && <List items={slips} draw={(s) => <T>{s}</T>} />),
  ];
}

const rubric = (q) => {
  const r = q.stage_3_solution_rubric;
  return r && <>{steps(r.steps, 'math_latex')}{r.final_answer_latex && <div className="nt-eq is-final"><Written latex={r.final_answer_latex} /></div>}</>;
};
const from = (s) => { const y = /20\d\d/.exec(s || '')?.[0]; return /NCERT/.test(s || '') ? 'NCERT' : y ? `CBSE ${y} pattern` : ''; };

function item(q) {
  const base = { marks: q.cbse_marks, from: from(q.source_tag) };
  if (q.options) return { ...base, ask: <T>{q.question_latex}</T>, options: q.options.map((o) => <T key={o.key}>{o.text_latex}</T>), right: <T>{q.options.find((o) => o.key === q.correct_option)?.text_latex}</T>, answer: <T>{q.instant_why}</T> };
  if (q.assertion_latex) {
    const say = { A: 'Both are true, and the reason explains the assertion.', B: 'Both are true, but the reason does not explain the assertion.', C: 'The assertion is true, the reason is false.', D: 'The assertion is false.' };
    return { ...base, lead: 'Assertion and reason', ask: <><b>Assertion.</b> <T>{q.assertion_latex}</T> <b>Reason.</b> <T>{q.reason_latex}</T></>, right: say[q.correct_option], answer: <T>{q.verdict_breakdown}</T> };
  }
  if (q.passage_latex) {
    return { ...base, lead: 'Case study', ask: <T>{q.passage_latex}</T>, answer: <List ordered items={q.sub_questions} draw={(s) => <><b><T>{s.question_latex}</T></b>{steps(s.solution_steps, 'math_latex')}<Written latex={s.final_answer_latex} /></>} /> };
  }
  if (q.stage_1_prompt) return { ...base, ask: <T>{q.stage_1_prompt.question_latex}</T>, answer: rubric(q) };
  return null;
}

export function questions({ lesson, practice }, id) {
  const d = normalizePhysicsCalm(lesson, id);
  const p = practice && normalizePhysicsPractice(practice, id);
  const drills = p ? Object.values(p.tiers).flatMap((t) => t.items).map(item).filter(Boolean) : [];
  return [
    { id: 'mcqs', title: 'Multiple choice, assertion and reason', items: drills.filter((q) => q.marks === 1) },
    { id: 'numericals', title: 'Numericals and long answers with steps', items: drills.filter((q) => q.marks !== 1) },
    { id: 'reasons', title: 'Give reason questions', items: all(d, 'give_reason_pairs').map((g) => ({ ask: <T>{g.question}</T>, answer: <List items={g.board_answer_points} draw={(x) => <T>{x.point_text}</T>} />, marks: some(g.board_answer_points).reduce((n, x) => n + (x.cbse_marks || 0), 0) })) },
    { id: 'solved', title: 'Solved examples', items: Object.values(d.exampleMap).map((x) => ({ lead: name(x.title), ask: <Sentence s={x.problem_statement_latex} />, marks: x.cbse_marks, from: from(x.source_tag), answer: <>{steps(x.steps)}<div className="nt-eq is-final"><Written latex={x.final_answer_latex} /></div></> })) },
  ];
}
const Sentence = ({ s }) => (/\$/.test(s) || !/\\/.test(s) ? <T>{s}</T> : <Written latex={s} />);
