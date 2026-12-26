/** Inorganic chemistry: the kinds of step only this branch has. */
import React from 'react';
import { Help } from '../guided/Answers';
import { Prose } from './ChemBits';
import { Visual, drawable } from './ChemVisual';
import LookupTable, { Tally } from './LookupTable';
import { isEquation, splitAnswer } from './chemInorganic';
import { sourceLabel } from './chemText';
import { nameFor, tidyName } from './chemNames';
import { stripCards } from './warmup';
import { Ask, Board, Boxed, Linked, Numbered, Peek, Points, Say, Sub, Written, boardParts, figOf, firstDrawn, only } from './Pieces';
import { caseCards, deciding, formulaCard, inorganicGraph, reasonCard, trapParts } from './pagesPhysical';

const upper = (s) => s.replace(/^[a-z]/, (c) => c.toUpperCase());
const NO_UNIT = /^(?:count|shell|charge|electrons|shell number|electron count)$/i;

/** The first drawing beside the page, the second one folded at its end. */
function pictures(ids, ctx, card) {
  const list = [...new Set(ids)].filter((id) => drawable(id, ctx.data, ctx.level));
  return { side: figOf(list[0], ctx, card), rest: list.slice(1).map((id) => <Peek key={id} id={id} card={card} ctx={ctx} />) };
}

export const INORGANIC = {
  cheatstrip: (p, ctx) => ({ noun: 'Card', cards: stripCards([...p.electron_and_ion_rules, ...p.quick_number_anchors, ...p.exam_medium_and_naming_triggers], ctx.data) }),

  meanings: (list, ctx) => ({
    noun: 'Definition',
    cards: list.map((d) => {
      const { side, rest } = pictures([d.visual_ref, d.linked_graph_id], ctx, d.id);
      return {
        key: d.id,
        name: nameFor(ctx.data, d.id, d.term),
        ...side,
        parts: [
          { key: 'simple', label: 'In simple words', node: <Say>{d.simple_meaning}</Say> },
          { key: 'words', label: 'Write it word for word', node: <Board>{d.verbatim_1m_definition}</Board> },
          { key: 'eg', label: 'For example', node: <><Say>{d.quick_example}</Say>{rest}</> },
        ],
      };
    }),
  }),

  table: (t, ctx) => ({
    cards: [{
      key: t.id,
      across: true,
      figFirst: true,
      noInside: true,
      fig: () => <LookupTable title={t.title} columns={t.columns} rows={t.rows} />,
      parts: only(
        { key: 'read', label: 'How to read it', node: <Say>{t.how_to_read_in_5_sec}</Say> },
        { key: 'keep', label: 'Keep it in your head', node: <Say>{t.quick_memory_trick}</Say> },
        ...[...new Set([t.visual_ref, t.linked_graph_id])].filter((id) => drawable(id, ctx.data, ctx.level)).map((id) => ({ key: id, label: /GRF/.test(id) ? 'See it as a graph' : 'Picture it', full: true, node: <Visual id={id} card={t.id} {...ctx} /> }))
      ),
    }],
  }),

  rule: (f, ctx) => ({
    cards: [{
      ...formulaCard({ ...f, symbols_table: (f.symbols_table || []).map((r) => (NO_UNIT.test(r.unit || '') ? { ...r, unit: '' } : r)) }, ctx, { label: 'The rule', care: 'The shortcut', text: f.simple_shortcut_rule }),
      name: undefined,
    }],
  }),

  why(g, ctx) {
    const { side, rest } = pictures([g.visual_ref, g.linked_graph_id], ctx, g.id);
    return {
      cards: [reasonCard({
        key: g.id,
        ...side,
        ask: g.board_question_asked.replace(/\s*\(\d(?:\.\d)?M\)\s*$/, '').replace(/, \d marks?\)$/, ')'),
        marks: g.cbse_marks,
        idea: g.simple_story,
        points: g.board_answer_points,
        proof: g.quick_data_anchor,
        slip: g.common_slip,
        more: rest,
      })],
    };
  },

  fork: (d, ctx) => ({
    noun: 'Question',
    cards: d.branches.map((b) => ({
      key: b.label,
      name: tidyName(b.label).replace(/\bIE \(/, 'IE ('),
      ...pictures([d.visual_ref, d.linked_graph_id], ctx, d.id).side,
      parts: [
        { key: 'ask', label: 'The question', node: <Ask text={b.when_question_says} /> },
        { key: 'answer', label: 'Which way it goes', node: <Board>{b.simple_verdict}</Board> },
        { key: 'why', label: 'Why', node: <><Say>{b.why_in_simple_words}</Say><Sub title="For example">{b.example}</Sub></> },
      ],
    })),
  }),

  /** The scene and what happens in it on top, then each equation the whole width of the page. */
  reaction(r, ctx) {
    const seen = drawable(r.visual_ref, ctx.data, ctx.level);
    const more = [...new Set(r.equations_or_steps.map((e) => String(e.step_visual_ref || '').split('@')[0]))].filter((id) => id !== r.visual_ref);
    return {
      cards: [{
        key: r.id,
        across: true,
        noInside: true,
        parts: [
          { key: 'what', label: 'What happens', full: true, node: <div className={seen ? 'ct-scene' : ''}>{seen && <Visual id={r.visual_ref} card={r.id} {...ctx} />}<Say>{r.simple_summary}</Say></div> },
          ...r.equations_or_steps.map((e, i) => ({
            key: i,
            label: tidyName(e.label),
            full: true,
            node: <div className={isEquation(e.balanced_equation_latex) ? 'ct-equation' : 'ct-list'}><Written latex={e.balanced_equation_latex} /><Tally raw={e.charge_check} /></div>,
          })),
          { key: 'keep', label: 'Remember it as', node: <Say>{r.easy_memory_trick}</Say> },
          { key: 'slip', label: 'Don’t slip here', node: <><Say>{r.common_trap}</Say>{more.map((id) => <Peek key={id} id={id} card={r.id} ctx={ctx} />)}</> },
        ],
      }],
    };
  },

  graph: (g) => inorganicGraph(g),

  clue: (list, ctx) => ({
    noun: 'Clue',
    cards: list.map((q) => {
      const says = q.when_question_says.split(/,\s+or\s+/i).map(upper);
      const { side, rest } = pictures([q.visual_ref, q.linked_graph_id], ctx, q.id);
      return {
        key: q.id,
        name: nameFor(ctx.data, q.id, q.title),
        ...side,
        parts: only(
          { key: 'says', label: 'When the question says', node: says.length > 1 ? <Points items={says} /> : <div className="ct-says"><Say>{says[0]}</Say></div> },
          { key: 'moves', label: 'Your moves, in order', node: <><Numbered items={q.simple_steps} /><Linked ids={q.linked_ids} formulas={ctx.data.formulas} noun="rule" />{rest}</> },
          boardParts(q.data_example, 'Now try one')
        ),
      };
    }),
  }),

  case: (c, ctx) => caseCards(c, {
    ask: (q) => Number(/\((\d(?:\.\d)?)M\)/.exec(q.q_no)?.[1]) || null,
    steps: (q) => q.simple_steps,
    fig: figOf(firstDrawn(c.visual_refs, ctx), ctx),
    first: <Linked ids={c.linked_ids} formulas={ctx.data.formulas} noun="rule" />,
  }),

  trap(t, ctx) {
    const pick = (word) => {
      const s = t.wrong_vs_right_steps.map((x) => x.replace(/^\uE000(\w+)\uE001?:?\uE001?/, '$1:')).find((x) => new RegExp(`^${word}:`, 'i').test(x));
      return s && upper(s.replace(/^\w+:+\s*/, ''));
    };
    return { cards: [{ key: t.id, ...pictures([t.visual_ref, t.linked_graph_id], ctx, t.id).side, parts: trapParts(t, pick) }] };
  },

  nugget: (list, ctx) => ({
    noun: 'Line',
    cards: list.map((h) => {
      const { ask, answer } = splitAnswer(h.data_example_or_mcq);
      const { side, rest } = pictures([h.visual_ref, h.linked_graph_id], ctx, h.id);
      return {
        key: h.id,
        name: nameFor(ctx.data, h.id, h.title),
        ...side,
        parts: [
          { key: 'line', label: 'In simple words', node: <><Say>{h.simple_meaning}</Say><p className="gd-small">{sourceLabel(h.source_location)}</p></> },
          deciding(ask, `Ans: ${answer} ${h.exact_board_answer}`, answer && <Say>{answer.replace(/\s*\bAns:\s*/g, ' ')}</Say>),
          { key: 'answer', label: 'The board answer', node: <><Board>{h.exact_board_answer}</Board><Help ask="How it is asked"><Prose text={h.how_cbse_asks_it} /></Help>{rest}</> },
        ],
      };
    }),
  }),

  twist: (list, ctx) => ({
    noun: 'Question',
    cards: list.map((r) => ({
      key: r.id,
      name: nameFor(ctx.data, r.id, r.title),
      parts: [
        { key: 'ask', label: 'Guess first', node: <Ask text={r.twist_question} /> },
        { key: 'working', label: 'The working', node: <Numbered items={r.simple_steps} /> },
        { key: 'end', label: 'The answer', node: <><Boxed latex={r.final_result_latex} /><Sub title="Does it make sense?">{r.realistic_check}</Sub>{[...new Set([r.visual_ref, r.linked_graph_id])].filter(Boolean).map((id) => <Peek key={id} id={id} ctx={ctx} />)}</> },
      ],
    })),
  }),

  compare: (c, ctx) => ({
    cards: [{
      key: c.id,
      across: true,
      figFirst: true,
      noInside: true,
      fig: () => <LookupTable title={c.title} columns={c.columns} rows={c.rows} />,
      parts: [
        { key: 'how', label: 'Learn it one row at a time', node: <Say>Read a row, look away, and say it aloud. Then hide the table and test yourself.</Say> },
        { key: 'line', label: 'The line that settles it', node: <><Board>{c.board_killer_line}</Board>{(c.visual_refs || []).map((id) => <Peek key={id} id={id} ctx={ctx} />)}</> },
      ],
    }],
  }),
};
