import React from 'react';
import { normalizeEnglish } from '../english/normalizeEnglish';
import { normalizeEnglishPractice } from '../english/practice/normalizeEnglishPractice';
import { Grid, List, Pairs, Para, Topic, each, part, some } from './parts';

const quote = (q) => q && <blockquote className="nt-quote">{q}</blockquote>;
const years = (list) => {
  const own = [...new Set(some(list).map((y) => /20\d\d/.exec(y)?.[0]).filter(Boolean))].sort();
  return own.length ? `asked in ${own.join(', ')}` : '';
};
const point = (p) => String(p).replace(/^Point \d+ \([^)]*\):\s*/, '');

export function notes(content) {
  const { level1: a, level2: b, level3: c, isPoem } = normalizeEnglish(content);
  const words = a.walkthrough.flatMap((s) => some(s.words_made_easy));
  const devices = some(b.devices_and_symbols);
  return [
    part('summary', isPoem ? 'Summary and explanation' : 'Summary', (
      <>
        {a.setting_and_background && <Para>{a.setting_and_background}</Para>}
        {a.walkthrough.map((s, i) => (
          <Topic key={i} title={s.title}>
            {isPoem && s.line_range && <p className="nt-small">{s.line_range}</p>}
            <Para>{s.story_in_simple_english}</Para>
            {quote(s.key_ncert_quote)}
            {s.dont_miss_this && <p className="nt-small">{s.dont_miss_this}</p>}
          </Topic>
        ))}
      </>
    )),
    part('themes', 'Themes', some(b.core_themes).length > 0 && <Pairs wide rows={b.core_themes.map((t) => [t.theme, t.simple_takeaway])} />),
    part('characters', isPoem ? 'Who is in the poem' : 'Characters', some(a.whos_who).length > 0 && (
      <>
        <Pairs wide rows={a.whos_who.map((w) => [w.name, w.in_one_line])} />
        {each(b.character_marks_cards, (w, i) => (
          <Topic key={i} title={`${w.name}, for the exam`}>
            {w.role && <Para>{w.role}</Para>}
            <List items={w.exam_points} draw={(p) => <><b>{p.trait}.</b> {p.what_to_write}</>} />
          </Topic>
        ))}
      </>
    )),
    part('devices', isPoem ? 'Poetic devices and symbols' : 'Literary devices and symbols', devices.length > 0 && (
      <Grid heads={['Device', 'Line from the text', 'What it means']} rows={devices.map((d) => [d.name, d.ncert_quote, d.simple_meaning])} />
    )),
    part('tone', 'Tone and mood', some(b.tone_and_mood).length > 0 && <Pairs wide rows={b.tone_and_mood.map((t) => [t.tone_or_mood, t.ncert_quote])} />),
    part('words', 'Word meanings', words.length > 0 && <Pairs rows={words.map((w) => [w.word, w.meaning])} />),
    part('facts', 'Facts to remember', some(a.must_remember_facts).length > 0 && <List items={a.must_remember_facts} />),
    part('insights', 'Deeper points for full marks', some(c.hidden_insights).length > 0 && <Pairs wide rows={c.hidden_insights.map((x) => [x.insight_title, x.why_examiners_love_it])} />),
    part('mistakes', 'Common mistakes', some(b.silly_mistakes_to_avoid).length > 0 && <Grid heads={['Do not write', 'Write this instead']} rows={b.silly_mistakes_to_avoid.map((m) => [m.dont_write, m.write_instead])} />),
  ];
}

const from = (t) => (t.years.length ? `CBSE ${t.years.join(', ')}` : '');
const mcq = (t) => ({ ask: t.ask, options: t.options, answer: t.why, right: t.options.find((o) => o.startsWith(`${t.right}.`)) || t.right, marks: 1 });
const written = (t) => ({ ask: t.ask, answer: t.laidOut ? <>{t.model.split(/\n+/).map((p, i) => <Para key={i}>{p}</Para>)}</> : t.model, plain: t.model, marks: t.marks, from: from(t), lead: t.section || (t.paired && `With ${t.paired}`) });
const extract = (t) => ({
  ask: <>{quote(t.text)}</>, lead: 'Read the extract and answer.', marks: t.marks, from: from(t),
  answer: <List ordered items={t.subs} draw={(s) => <><b>{s.prompt}</b>{s.options.length > 0 && <List items={s.options} />}<Para>{s.answer}</Para>{s.explanation && <p className="nt-small">{s.explanation}</p>}</>} />,
});

export function questions({ lesson, practice }) {
  const { level2: b, level3: c } = normalizeEnglish(lesson);
  const tasks = normalizeEnglishPractice(practice)?.levels.flatMap((l) => l.tasks) || [];
  const ncert = tasks.filter((t) => t.stageId === 'l1-ncert');
  const answers = (long) => tasks.filter((t) => t.kind === 'written' && !ncert.includes(t) && t.marks >= 5 === long).map(written);
  const short = b.short_answer_formula_2m;
  const long = c.long_answer_5m_kit;
  return [
    { id: 'ncert', title: 'NCERT questions and answers', items: ncert.map(written) },
    { id: 'short', title: 'Short answer questions', items: [
      short?.sample_question && { ask: short.sample_question, answer: short.model_answer, plain: short.model_answer, marks: 2 },
      ...answers(false),
    ] },
    { id: 'long', title: 'Long answer questions', items: [
      long?.sample_question && { ask: long.sample_question, answer: long.model_answer, plain: long.model_answer, marks: 5 },
      ...answers(true),
    ] },
    { id: 'topics', title: 'What the board asks from this chapter', items: some(b.what_cbse_actually_asks).map((t) => ({ ask: t.angle, from: years(t.pyq_years), answer: <List items={some(t.value_points_to_hit).map(point)} /> })) },
    { id: 'extracts', title: 'Extract based questions', items: tasks.filter((t) => t.kind === 'extract').map(extract) },
    { id: 'mcqs', title: 'Multiple choice questions', items: tasks.filter((t) => t.kind === 'mcq').map(mcq) },
    { id: 'compare', title: 'Questions that join two chapters', items: some(c.cross_chapter_cards).map((x) => ({
      ask: x.likely_question, lead: `With ${x.paired_chapter}`,
      answer: <>{x.connection && <Para>{x.connection}.</Para>}{some(x.glance_table).length > 0 && <Grid heads={['Point', 'This chapter', x.paired_chapter]} rows={x.glance_table.map((r) => [r.point, r.this_chapter, r.paired_chapter])} />}{x.killer_closing_line && <Para>{x.killer_closing_line}</Para>}</>,
    })) },
  ].map((g) => ({ ...g, items: g.items.filter(Boolean) }));
}
