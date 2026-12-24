import React from 'react';
import { T } from '../maths/MathBits';
import { CHAPTERS } from '../physical-education/peChapters';
import { normalizePe } from '../physical-education/pePath';
import { rows } from '../physical-education/peText';
import { Written, inline, linesOf } from '../physical-education/PePractice';
import { List, Pairs, Para, Topic, part, some } from './parts';

const Lines = ({ s }) => rows(s).map((r, i) => <Para key={i}><T>{r}</T></Para>);

export function notes(content, id) {
  const d = normalizePe(content, id);
  const l2 = d.levels[2];
  const l3 = d.levels[3];
  const formulas = Object.values(d.formulas);
  return [
    part('ideas', 'The chapter, idea by idea', <Pairs wide rows={Object.values(d.cards).map((c) => [<T key="a">{c.board_heading}</T>, <Lines key="b" s={c.plain_line} />])} />),
    part('formulas', 'Formulas', formulas.length > 0 && <Pairs wide rows={formulas.map((f) => [<T key="a">{f.name}</T>, <React.Fragment key="b"><Para><T>{f.expression}</T></Para>{f.quick_example && <p className="nt-small"><T>{f.quick_example}</T></p>}</React.Fragment>])} />),
    part('words', 'Words to know', <Pairs rows={Object.values(d.words).map((w) => [<T key="a">{w.term}</T>, <T key="b">{w.plain_meaning}</T>])} />),
    part('answers', 'Answers the board wants, heading by heading', some(l2.rubric_playbooks).length > 0 && (
      <>{l2.rubric_playbooks.map((r) => <Topic key={r.id} title={<T>{d.extra.titles?.[r.id] || r.question_trigger}</T>}><Pairs wide rows={r.mandatory_headings.map((h) => [<T key="a">{h.heading}</T>, <List key="b" items={h.bullet_points} draw={(b) => <T>{b}</T>} />])} /></Topic>)}</>
    )),
    part('differences', 'Easily mixed up', some(l2.confusion_killers).length > 0 && <Pairs wide rows={l2.confusion_killers.map((c) => [<T key="a">{c.title}</T>, <Lines key="b" s={c.one_second_hook} />])} />),
    part('facts', 'Numbers and dates', some(l3.exact_numbers_and_dates).length > 0 && <Pairs rows={l3.exact_numbers_and_dates.map((f) => [<T key="a">{f.fact}</T>, <T key="b">{f.exact_value}</T>])} />),
    part('mistakes', 'Where marks are lost', some(l3.mark_bleed_audit).length > 0 && <List items={l3.mark_bleed_audit} draw={(m) => <><b><T>{m.student_mistake}</T></b> <T>{m.fix}</T></>} />),
  ];
}

const flat = (s) => inline(s).replace(/[\uE000\uE001]/g, '').replace(/\n+/g, ' ');

export function questions({ lesson, papers }, id) {
  const d = normalizePe(lesson, id);
  const extra = CHAPTERS[d.meta.unit_id] || {};
  const asked = some(papers?.questions).filter((q) => !extra.skip?.includes(q.id)).map((q) => {
    const options = Object.entries(q.options || {});
    const fix = extra.fixes?.[q.id];
    const final = fix ? q.answer.final_answer.replace(fix[0], fix[1]) : q.answer.final_answer;
    const base = { marks: q.marks, ask: <>{linesOf(q).map((l, i) => <Para key={i}><T>{l}</T></Para>)}</>, question: flat(q.question) };
    if (!options.length) return { ...base, answer: <Written text={final} />, plain: flat(final) };
    const right = options.find(([k]) => k === q.correct_option)?.[1];
    return { ...base, options: options.map(([k, v]) => <T key={k}>{inline(v)}</T>), right: <T>{inline(right)}</T>, answer: <T>{inline(q.answer.explanation)}</T>, plain: flat(right) };
  });
  return [
    { id: 'mcqs', title: 'One mark questions', items: asked.filter((q) => q.marks === 1) },
    { id: 'short', title: 'Two and three mark questions', items: asked.filter((q) => q.marks === 2 || q.marks === 3) },
    { id: 'long', title: 'Case and five mark questions', items: asked.filter((q) => q.marks > 3) },
    { id: 'cases', title: 'More case studies', items: some(d.levels[2].case_studies).map((c) => ({ marks: c.marks, ask: <T>{c.scenario}</T>, answer: <List ordered items={c.sub_questions} draw={(s) => <><b><T>{s.question}</T></b> <T>{s.answer}</T></>} /> })) },
  ];
}
