import React from 'react';
import { normalizeWriting } from '../writing/writingUnits';
import Sheet from '../writing/Sheet';
import { Grid, List, Pairs, Para, Topic, part, some } from './parts';

const Page = ({ x, mode }) => <Sheet blocks={x.blocks} table={x.table} box={x.in_box} mode={mode} />;

export function notes(content, id) {
  const { meta, level_1_weak: a = {}, level_2_moderate: b = {}, level_3_topper: c = {} } = normalizeWriting(content, id);
  return [
    part('format', 'The format', <>{some(a.format_layouts).map((f, i) => <Topic key={i} title={f.sub_type}><Page x={f} mode="plan" /></Topic>)}</>),
    part('marks', 'How the marks are given', some(meta.rubric).length > 0 && <Pairs rows={meta.rubric.map((r) => [r.part, `${r.marks} ${r.marks === 1 ? 'mark' : 'marks'}`])} />),
    part('rules', 'Rules to follow', some(a.must_follow_rules).length > 0 && <List items={a.must_follow_rules} />),
    part('templates', 'Templates to fill in', some(a.ready_templates).length > 0 && <>{a.ready_templates.map((t, i) => <Topic key={i} title={t.sub_type}>{t.when_to_use && <Para>{t.when_to_use}</Para>}<Page x={t} mode="fill" /></Topic>)}</>),
    part('examples', 'Solved examples', some(b.model_answers).length > 0 && (
      <>{b.model_answers.map((m, i) => <Topic key={i} title={m.sub_type}><Para><b>Question.</b> {m.question_prompt}</Para><Page x={m} mode="answer" /></Topic>)}</>
    )),
    part('types', 'Kinds of questions the board asks', some(b.question_types).length > 0 && <Pairs wide rows={b.question_types.map((t) => [t.type_name, t.what_changes])} />),
    part('lines', 'Better lines', some(c.better_lines).length > 0 && <Grid heads={['Plain', 'Better']} rows={c.better_lines.map((l) => [l.basic_line, l.better_line])} />),
    part('mistakes', 'Common mistakes', some(b.common_mistakes).length > 0 && <Grid heads={['Do not write', 'Write this instead']} rows={b.common_mistakes.map((m) => [m.dont_write, m.write_instead])} />),
  ];
}
