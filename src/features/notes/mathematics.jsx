import React from 'react';
import { FormulaBook, T } from '../maths/MathBits';
import { normalizeMaths } from '../maths/mathPath';
import { settle } from '../maths/MathPractice';
import { Written } from '../maths/Pieces';
import { List, Para, Topic, Working, part, some } from './parts';

const all = (d, ...keys) => [1, 2, 3].flatMap((n) => keys.flatMap((k) => some(d.levels[n]?.[k])));
const inBook = (d, node) => <FormulaBook formulas={d.formulas}>{node}</FormulaBook>;
const steps = (list) => <Working lines={some(list).map((s) => <><span className="nt-do"><T>{s.why_this_move}</T></span><Written latex={s.board_line_latex} /></>)} />;

export function notes(content, id) {
  const d = normalizeMaths(content, id);
  const slips = all(d, 'mark_bleed_checklist');
  const forms = Object.values(d.forms);
  return [
    part('formulas', 'Formulas', <>{Object.values(d.formulas).map((f) => <Topic key={f.id} title={<T>{f.name}</T>}><div className="nt-eq"><Written latex={f.formula_latex} /></div>{f.memory_hook && <Para><T>{f.memory_hook}</T></Para>}</Topic>)}</>),
    part('methods', 'Types of questions and how to start each', forms.length > 0 && (
      <>{forms.map((f) => <Topic key={f.id} title={<T>{f.pattern_name}</T>}>{f.show_first?.pair?.question_latex && <div className="nt-eq"><Written latex={f.show_first.pair.question_latex} /></div>}<Para><T>{f.what_you_see}</T></Para><Para><b>First line.</b> <T>{f.instant_first_move}</T></Para></Topic>)}</>
    )),
    part('identities', 'Identities you will need', all(d, 'micro_prereq_patch').length > 0 && (
      <>{all(d, 'micro_prereq_patch').map((p) => <Topic key={p.id} title={<T>{p.title}</T>}><div className="nt-eq"><Written latex={p.identity_latex} /></div><Para><T>{p.when_needed}</T></Para></Topic>)}</>
    )),
    part('mistakes', 'Where marks are lost', slips.length > 0 && <List items={slips} draw={(s) => <><b><T>{s.mistake}</T></b> <T>{s.fix_habit}</T></>} />),
  ].map((p) => p && { ...p, node: inBook(d, p.node) });
}

const MARKS = { MCQ: 1, 'Assertion Reason': 1, '1_mark': 1, '2_mark': 2, '3_mark': 3, '5_mark': 5, case_based: 4 };
const Rows = ({ text }) => <>{settle(text).split(/\n+/).map((l) => l.trim()).filter(Boolean).map((l, i) => <Para key={i}><T>{l}</T></Para>)}</>;

export function questions({ lesson, papers }, id) {
  const d = normalizeMaths(lesson, id);
  const asked = some(papers?.questions).map((q) => {
    const working = <Working lines={Object.values(q.topper_solution || {}).map((s) => <Rows text={s} />)} />;
    return {
      marks: MARKS[q.question_type] || 3, ask: <Rows text={q.question_text} />, answer: working, right: <T>{settle(q.correct_answer)}</T>,
      options: some(q.options).map((o, i) => <T key={i}>{settle(o)}</T>),
    };
  });
  return [
    { id: 'mcqs', title: 'One mark questions', items: asked.filter((q) => q.marks === 1) },
    { id: 'short', title: 'Two and three mark questions', items: asked.filter((q) => q.marks === 2 || q.marks === 3) },
    { id: 'long', title: 'Case and five mark questions', items: asked.filter((q) => q.marks > 3) },
    { id: 'solved', title: 'Solved examples', items: all(d, 'worked_examples').map((x) => ({ lead: <T>{x.title}</T>, marks: x.cbse_marks, ask: <Written latex={x.problem_statement_latex} />, answer: steps(x.steps), right: <Written latex={x.final_answer_latex} /> })) },
  ].map((g) => ({ ...g, items: g.items.map((q) => ({ ...q, ask: inBook(d, q.ask), answer: inBook(d, q.answer) })) }));
}
