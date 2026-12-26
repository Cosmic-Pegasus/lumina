import React from 'react';
import { Asked, Lines as AnswerLines, figureOf, paperSet } from '../chemistry/Asked';
import { T } from '../chemistry/ChemBits';
import { cleanTitle, typeset } from '../chemistry/chemText';
import { tidyDeep } from '../chemistry/chemInorganic';
import { tidyName } from '../chemistry/chemNames';
import { reactionsOf, tidyOrganicDeep } from '../chemistry/chemOrganic';
import { normalizeChemistry } from '../chemistry/chemPath';
import { OrganicChapter, Reaction } from '../chemistry/organic/Molecule';
import { Written } from '../chemistry/Pieces';
import '../chemistry/chemistry.css';
import '../chemistry/pages.css';
import { Grid, List, Pairs, Para, Topic, Working, part, some } from './parts';

const all = (d, ...keys) => [1, 2, 3].flatMap((n) => keys.flatMap((k) => some(d.levels[n]?.[k])));
/** A heading that already holds typed maths is shown as it is; the rest has its names tidied. */
const Name = ({ children }) => {
  const raw = cleanTitle(String(children || ''));
  return <T>{raw.includes('$') ? raw : tidyName(raw, true).replace(/S_\{?N\}?/g, '$\\text{S}_\\text{N}$').replace(/_\{(\w+)\}/g, '_$1')}</T>;
};
const Lines = ({ text }) => <>{typeset(text).split('\n').map((l) => l.trim()).filter(Boolean).map((l, i) => <Para key={i}><T>{l}</T></Para>)}</>;
const steps = (list) => <Working lines={some(list).map((s) => <Written latex={s.board_exam_step_latex} />)} />;
const rows = (list) => some(list).map((r) => [<T key="a">{r.label}</T>, <T key="b">{r.detail}</T>]);

export function notes(content, id) {
  const d = normalizeChemistry(content, id);
  const seen = new Set();
  const formulas = all(d, 'survival_formula_card', 'formula_cards', 'rule_cards').filter((f) => f.exam_formula_latex && !seen.has(f.id) && seen.add(f.id));
  const tables = all(d, 'master_lookup_tables', 'rapid_comparison_cards');
  const cards = all(d, 'reaction_and_law_cards');
  const reactions = all(d, 'reaction_and_algorithm_cards');
  const named = all(d, 'named_reactions_or_bio_cards');
  const reagents = all(d, 'reagent_gps');
  const slips = some(d.quick?.top_5_examiner_traps);
  const list = [
    part('definitions', 'Definitions', all(d, 'must_know_definitions').length > 0 && <Pairs wide rows={all(d, 'must_know_definitions').map((x) => [<Name key="t">{x.term}</Name>, <T key="d">{x.verbatim_1m_definition}</T>])} />),
    part('laws', 'Laws and key ideas', cards.length > 0 && (
      <>{cards.map((c, i) => <Topic key={i} title={<Name>{c.title}</Name>}><Para><T>{c.one_line_board_definition}</T></Para><Pairs wide rows={rows(c.quick_rows)} />{c.common_trap && <p className="nt-small"><T>{c.common_trap}</T></p>}</Topic>)}</>
    )),
    part('formulas', 'Formulas', formulas.length > 0 && (
      <>{formulas.map((f) => <Topic key={f.id} title={<Name>{f.title}</Name>}><div className="nt-eq"><Written latex={f.exam_formula_latex} /></div>{f.when_to_use && <Para><T>{f.when_to_use}</T></Para>}</Topic>)}</>
    )),
    part('tables', 'Tables to learn', tables.length > 0 && (
      <>{tables.map((t, i) => <Topic key={i} title={<Name>{t.title}</Name>}><Grid heads={t.columns.map((c, k) => <T key={k}>{c}</T>)} rows={t.rows.map((r) => r.map((c, k) => <T key={k}>{String(c)}</T>))} /></Topic>)}</>
    )),
    part('reactions', 'Reactions and preparations', reactions.length > 0 && (
      <>{reactions.map((r, i) => (
        <Topic key={i} title={<Name>{r.title}</Name>}>
          <Para><T>{r.simple_summary}</T></Para>
          <Working lines={some(r.equations_or_steps).map((e) => <><span className="nt-do"><T>{e.label}</T></span>{e.balanced_equation_latex && <Written latex={e.balanced_equation_latex} />}</>)} />
        </Topic>
      ))}</>
    )),
    part('named', 'Named reactions', named.length > 0 && (
      <>{named.map((n, i) => <Topic key={i} title={<Name>{n.title}</Name>}>{reactionsOf(n, d).map((r, k) => <div key={k} className="nt-scroll"><Reaction {...r} /></div>)}<Para><T>{n.bond_swap_cheat}</T></Para>{n.common_trap && <p className="nt-small"><T>{n.common_trap}</T></p>}</Topic>)}</>
    )),
    part('reagents', 'Reagents and what they do', reagents.length > 0 && <Grid heads={['Reagent', 'Conditions', 'What it does']} rows={reagents.map((r) => [r.reagents || r.reagent, r.conditions, r.bond_swap_transform].map((x, k) => <T key={k}>{x}</T>))} />),
    part('mechanisms', 'Mechanisms', all(d, 'mechanisms').length > 0 && (
      <>{all(d, 'mechanisms').map((m, i) => <Topic key={i} title={<Name>{m.title}</Name>}><Para><T>{m.simple_overview}</T></Para><Working lines={some(m.steps).map((s) => <T>{s.say}</T>)} /></Topic>)}</>
    )),
    part('tests', 'Tests to tell compounds apart', all(d, 'distinguishing_tests').length > 0 && (
      <>{all(d, 'distinguishing_tests').map((t, i) => <Topic key={i} title={<Name>{t.title}</Name>}><Para><T>{t.reagents}</T></Para><Para><T>{t.visible_observation}</T></Para></Topic>)}</>
    )),
    part('derivations', 'Derivations', all(d, 'derivations').length > 0 && (
      <>{all(d, 'derivations').map((x, i) => <Topic key={i} title={<Name>{x.title}</Name>}><Para><T>{x.board_question_asked}</T></Para>{steps(x.steps)}<div className="nt-eq is-final"><Written latex={x.final_box?.formula_latex} /></div></Topic>)}</>
    )),
    part('mistakes', 'Where marks are lost', slips.length > 0 && <List items={slips} draw={(s) => <T>{s}</T>} />),
  ];
  return d.branch === 'organic' ? list.map((p) => p && { ...p, node: <OrganicChapter.Provider value={d}>{p.node}</OrganicChapter.Provider> }) : list;
}

const yearOf = (y) => (/^\d/.test(y || '') ? `CBSE ${y}` : String(y || '').replace('SQP', 'Sample paper'));
const flat = (s) => String(s || '').replace(/\n+/g, ' ');

function paper(q, d) {
  const options = Object.entries(q.quiz_mode?.options || {});
  const figure = figureOf(q, d);
  const base = { ask: <>{figure}<Asked text={q.question_text} /></>, marks: q.marks, from: yearOf(q.year) };
  const a = q.board_style_answer || {};
  if (options.length) {
    const right = options.find(([k]) => k === q.quiz_mode.correct_option_if_mcq)?.[1] || a.final_answer_boxed;
    return { ...base, options: options.map(([k, v]) => <T key={k}>{typeset(v)}</T>), right: <T>{typeset(right)}</T>, question: flat(q.question_text), plain: flat(right) };
  }
  return { ...base, answer: <AnswerLines text={a.structured_answer} />, question: flat(q.question_text), plain: flat(a.structured_answer) };
}

export function questions({ lesson, papers }, id) {
  const d = normalizeChemistry(lesson, id);
  let list = some(paperSet(papers)?.questions);
  if (d.branch === 'organic') list = tidyOrganicDeep(list, {});
  if (d.branch === 'inorganic') list = tidyDeep(list);
  const asked = list.map((q) => paper(q, d));
  const reasons = all(d, 'give_reason_pairs', 'give_reason_chains', 'give_reason_and_ranking_chains');
  return [
    { id: 'mcqs', title: 'One mark questions', items: asked.filter((q) => q.marks <= 1) },
    { id: 'short', title: 'Two and three mark questions', items: asked.filter((q) => q.marks > 1 && q.marks < 4) },
    { id: 'long', title: 'Long answer and case questions', items: asked.filter((q) => q.marks >= 4) },
    { id: 'reasons', title: 'Give reason questions', items: reasons.map((g) => ({ ask: <Name>{g.question || g.board_question_asked}</Name>, marks: g.cbse_marks, answer: <List items={g.board_answer_points} draw={(x) => <T>{x.point_text}</T>} /> })) },
    { id: 'solved', title: 'Solved examples', items: all(d, 'worked_examples').map((x) => ({ lead: <Name>{x.title}</Name>, ask: <T>{x.problem_statement_latex}</T>, marks: x.cbse_marks, answer: <>{steps(x.steps)}<div className="nt-eq is-final"><Written latex={x.final_answer_latex} /></div></> })) },
  ];
}
