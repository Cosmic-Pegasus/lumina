import React, { useState } from 'react';
import { Check, Eye, EyeOff } from 'lucide-react';
import {
  Answer, BoardExample, BoardLine, Bullets, Disclosure, Eq, FormulaLinks, Label, Note, Prose, Question, Reaction, Reveal, SymbolTable, T, Working, WrongRight,
} from './ChemBits';
import ChemGraph from './ChemGraph';
import { PictureFold, Visual, WhenSays, drawable, nth } from './ChemVisual';
import { isEquation, splitAnswer, tally } from './chemInorganic';
import { sourceLabel, splitAssertion, splitMcq, splitNamed } from './chemText';

/* ── Pieces only this branch needs ────────────────────────────────────── */

/** The drawing and the graph a card points to, both folded, never the same one twice. */
const Pictures = ({ card, ids, ctx }) =>
  [...new Set(ids || [card.visual_ref, card.linked_graph_id])].filter(Boolean).map((id) => <PictureFold key={id} id={id} card={card.id} {...ctx} />);

const SWATCH = {
  colourless: 'clear', purple: 'titanium', blue: 'blue', green: 'nickel', violet: 'violet', pink: 'pink', yellow: 'iron',
  orange: 'dichromate', 'dark purple': 'permanganate', 'dark green': 'manganate',
};

/** Ions whose shade differs from the usual one, matched to the tubes on the chapter's first page. */
const OWN = { 'Co²⁺': 'cobalt', 'V³⁺': 'vanadium' };

/** "Ti³⁺ (purple), V⁴⁺ (blue)" with a dot of each colour in front of its name. */
function ColourCell({ children }) {
  const lines = String(children).split(/(?<=\)),\s*/);
  if (lines.length > 1) return lines.map((l) => <span key={l} className="df-line"><ColourCell>{l}</ColourCell></span>);
  const ion = Object.keys(OWN).find((k) => lines[0].includes(k));
  const parts = lines[0].replace(/\(((?:dark |colourless|purple|blue|green|violet|pink|yellow|orange)[^()]*)\)$/i, '$1').split(/\b(dark purple|dark green|colourless|purple|blue|green|violet|pink|yellow|orange)\b/i);
  return parts.map((p, i) =>
    i % 2 ? (
      <span key={i} className="df-colour"><span className={`df-swatch hue-${OWN[ion] || SWATCH[p.toLowerCase()]}`} aria-hidden="true" />{p}</span>
    ) : (
      <T key={i}>{p}</T>
    )
  );
}

/** A table to learn. Hidden mode leaves the first column and gives back one row per tap. */
export function LookupTable({ title, columns, rows }) {
  const [testing, setTesting] = useState(false);
  const [open, setOpen] = useState([]);
  const colour = columns.findIndex((c) => /colour/i.test(c));
  const toggle = () => {
    setTesting((t) => !t);
    setOpen([]);
  };
  return (
    <div className="df-tablewrap">
      <button type="button" className="df-test" aria-pressed={testing} onClick={toggle}>
        {testing ? <Eye size={16} aria-hidden="true" /> : <EyeOff size={16} aria-hidden="true" />}
        {testing ? 'Show the whole table' : 'Hide it and test yourself'}
      </button>
      <table className={`df-table cols-${columns.length} ${testing ? 'is-testing' : ''}`} aria-label={title}>
        <thead>
          <tr>{columns.map((c) => <th key={c} scope="col"><T>{c}</T></th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const shut = testing && !open.includes(i);
            return (
              <tr key={i} className={shut ? 'is-shut' : ''}>
                <th scope="row"><T>{r[0]}</T></th>
                {shut ? (
                  <td className="df-peek" colSpan={columns.length - 1}>
                    <button type="button" onClick={() => setOpen((o) => [...o, i])}>Say it, then check</button>
                  </td>
                ) : (
                  r.slice(1).map((cell, k) => (
                    <td key={k}>
                      <span className="df-th" aria-hidden="true"><T>{columns[k + 1]}</T></span>
                      <span>{k + 1 === colour ? <ColourCell>{cell}</ColourCell> : <T>{cell}</T>}</span>
                    </td>
                  ))
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** Both sides counted, so a student sees why the equation is balanced. */
function Tally({ raw }) {
  const t = tally(raw);
  return (
    <>
      {(t.left || t.atoms) && (
        <p className="df-tally">
          <Check size={15} strokeWidth={2.4} aria-hidden="true" />
          {t.atoms ? <span>Atoms balance: <T>{t.atoms}</T></span> : <span>Charge balances. Left: <T>{t.left}</T>. Right: <T>{t.right}</T>.</span>}
        </p>
      )}
      {t.note && <Prose text={t.note} className="is-soft" />}
    </>
  );
}

const NO_UNIT = /^(?:count|shell|charge|electrons|shell number|electron count)$/i;
const symbols = (rows = []) => rows.map((r) => (NO_UNIT.test(r.unit || '') ? { ...r, unit: '' } : r));
const upper = (s) => s.replace(/^[a-z]/, (c) => c.toUpperCase());

const Named = ({ items }) => (
  <div className="ch-rules">
    {items.map((raw, i) => {
      const { name, text } = splitNamed(raw);
      return (
        <div key={i}>
          {name && <h3><T>{name}</T></h3>}
          <Prose text={text} />
        </div>
      );
    })}
  </div>
);

/** The question alone; its answer waits behind the reveal. */
export function Ask({ text }) {
  const mcq = splitMcq(text);
  const ar = splitAssertion(text);
  if (mcq) {
    return (
      <div className="ch-question">
        <Prose text={mcq.stem} />
        <ol className="ch-options">{mcq.options.map((o) => <li key={o.key}><span>{o.key}</span><span><T>{o.text}</T></span></li>)}</ol>
      </div>
    );
  }
  if (ar) {
    return (
      <div className="ch-question">
        <div><Label>Assertion</Label><Prose text={ar.assertion} /></div>
        <div><Label>Reason</Label><Prose text={ar.reason} /></div>
      </div>
    );
  }
  return <Question text={text} />;
}

/* ── What each kind of step shows ─────────────────────────────────────── */

export const INORGANIC_BUILD = {
  cheatstrip: (p) => [
    { label: 'Electrons and ions', node: <Named items={p.electron_and_ion_rules} /> },
    { label: 'Numbers to know', node: <Named items={p.quick_number_anchors} /> },
    { label: 'Medium, colour and oxides', node: <Named items={p.exam_medium_and_naming_triggers} /> },
  ],

  meanings: (list, ctx) =>
    list.map((d) => ({
      label: <T>{d.term}</T>,
      node: (
        <div className="ch-stack">
          <Prose text={d.simple_meaning} className="is-lead" />
          <BoardLine label="Write it word for word">{d.verbatim_1m_definition}</BoardLine>
          <Note label="For example">{d.quick_example}</Note>
          <Pictures card={d} ctx={ctx} />
        </div>
      ),
    })),

  table: (t, ctx) => [
    {
      label: 'The table',
      node: (
        <div className="ch-stack">
          <Prose text={t.how_to_read_in_5_sec} />
          <LookupTable title={t.title} columns={t.columns} rows={t.rows} />
        </div>
      ),
    },
    {
      label: 'Keep it in your head',
      node: (
        <div className="ch-stack">
          <Note label="Remember it as" tone="good">{t.quick_memory_trick}</Note>
          <Pictures card={t} ctx={ctx} />
        </div>
      ),
    },
  ],

  rule: (f, ctx) => [
    {
      label: 'The rule',
      node: (
        <div className="ch-stack">
          <Eq latex={f.exam_formula_latex} size="hero" />
          <SymbolTable rows={symbols(f.symbols_table)} />
          <Note label="Use it when">{f.when_to_use}</Note>
          <Note label="The shortcut" tone="good">{f.simple_shortcut_rule}</Note>
          {f.formal_board_form?.length > 0 && (
            <Disclosure label={f.formal_board_form.length > 1 ? `${f.formal_board_form.length} other forms the board accepts` : 'The full form for the board'}>
              <div className="ch-stack">
                {f.formal_board_form.map((b, i) => (
                  <div key={i} className="ch-flink">
                    <Label><T>{b.label}</T></Label>
                    <Reaction latex={b.formula_latex} />
                    <Prose text={b.when_required} className="is-soft" />
                  </div>
                ))}
              </div>
            </Disclosure>
          )}
          <Pictures card={f} ctx={ctx} />
        </div>
      ),
    },
    ...(f.board_example ? [{ label: 'Use it once', node: <BoardExample example={f.board_example} /> }] : []),
  ],

  why: (g, ctx) => [
    {
      label: 'The question',
      node: (
        <div className="ch-stack">
          <Question text={g.board_question_asked.replace(/\s*\(\d(?:\.\d)?M\)\s*$/, '').replace(/, \d marks?\)$/, ')')} marks={g.cbse_marks} />
          <Reveal prompt="Answer in your head, then check">
            <Prose text={g.simple_story} className="is-lead" />
            <div className="ch-boardline">
              <Label tone="accent">Write these points</Label>
              <Working steps={g.board_answer_points.map((p) => `${p.point_text} (${p.cbse_marks || 0}M)`)} />
            </div>
            <Note label="Proof in numbers"><p className="ch-prose"><T>{g.quick_data_anchor}</T></p></Note>
            <Note label="Don’t slip here" tone="warn">{g.common_slip}</Note>
            <Pictures card={g} ctx={ctx} />
          </Reveal>
        </div>
      ),
    },
  ],

  fork: (d, ctx) =>
    d.branches.map((b, i) => ({
      label: <T>{b.label}</T>,
      node: (
        <div className="ch-stack">
          <WhenSays>{b.when_question_says}</WhenSays>
          <Reveal prompt="Decide which way it goes, then check">
            <BoardLine label="The answer">{b.simple_verdict}</BoardLine>
            <Prose text={b.why_in_simple_words} />
            <Note label="For example">{b.example}</Note>
          </Reveal>
          {i === d.branches.length - 1 && <Pictures card={d} ctx={ctx} />}
        </div>
      ),
    })),

  reaction: (r, ctx) => [
    {
      label: 'What happens',
      node: (
        <div className="ch-stack">
          <Prose text={r.simple_summary} className="is-lead" />
          {drawable(r.visual_ref, ctx.data, ctx.level) && <Visual id={r.visual_ref} card={r.id} {...ctx} />}
        </div>
      ),
    },
    ...r.equations_or_steps.map((e) => ({
      label: <T>{e.label}</T>,
      node: (
        <div className="ch-stack is-tight">
          {isEquation(e.balanced_equation_latex) ? <Reaction latex={e.balanced_equation_latex} hero /> : <Eq latex={e.balanced_equation_latex} size="list" />}
          <Tally raw={e.charge_check} />
        </div>
      ),
    })),
    {
      label: 'Keep it in your head',
      node: (
        <div className="ch-stack">
          <Note label="Remember it as" tone="good">{r.easy_memory_trick}</Note>
          <Note label="Don’t slip here" tone="warn">{r.common_trap}</Note>
          <Pictures card={r} ids={r.equations_or_steps.map((e) => String(e.step_visual_ref || '').split('@')[0]).filter((id) => id !== r.visual_ref)} ctx={ctx} />
        </div>
      ),
    },
  ],

  graph: (g) => [
    {
      label: 'The shape',
      node: (
        <div className="ch-stack">
          <ChemGraph graph={g} />
          <Prose text={g.simple_shape} className="is-lead" />
        </div>
      ),
    },
    { label: 'Why it bends', node: <Bullets items={g.key_anomalies_in_simple_words} /> },
    ...(g.board_question_example ? [{ label: 'As the board asks it', node: <BoardExample example={g.board_question_example} /> }] : []),
  ],

  clue: (list, ctx) =>
    list.map((q, i) => {
      const says = q.when_question_says.split(/,\s+or\s+/i).map(upper);
      return {
        label: nth('Clue', i, list, 'The clue'),
        node: (
          <div className="ch-stack">
            <WhenSays>{says.length > 1 ? <Bullets items={says} /> : says[0]}</WhenSays>
            <div>
              <Label tone="accent">Your moves, in order</Label>
              <Working steps={q.simple_steps} />
            </div>
            <BoardExample example={q.data_example} prompt="Try this one, then check" />
            <FormulaLinks ids={q.linked_ids} formulas={ctx.data.formulas} noun="rule" />
            <Pictures card={q} ctx={ctx} />
          </div>
        ),
      };
    }),

  case: (c, ctx) => [
    {
      label: 'Read the case',
      node: (
        <div className="ch-stack">
          <Question text={c.scenario_setup} />
          <Pictures card={c} ids={(c.visual_refs || []).slice(0, 1)} ctx={ctx} />
          <FormulaLinks ids={c.linked_ids} formulas={ctx.data.formulas} noun="rule" />
        </div>
      ),
    },
    ...c.solved_sub_questions.map((q, i) => ({
      label: `Part ${i + 1} of ${c.solved_sub_questions.length}`,
      node: (
        <div className="ch-stack">
          <Question text={q.question} marks={Number(/\((\d(?:\.\d)?)M\)/.exec(q.q_no)?.[1]) || null} />
          <Reveal prompt="Answer it, then check">
            <Working steps={q.simple_steps} />
            <BoardLine>{q.direct_board_answer}</BoardLine>
          </Reveal>
        </div>
      ),
    })),
  ],

  trap(t, ctx) {
    const pick = (word) => {
      const s = t.wrong_vs_right_steps.map((x) => x.replace(/^\uE000(\w+)\uE001?:?\uE001?/, '$1:')).find((x) => new RegExp(`^${word}:`, 'i').test(x));
      return s && upper(s.replace(/^\w+:+\s*/, ''));
    };
    return [
      {
        label: 'Try it first',
        node: (
          <div className="ch-stack">
            <Question text={t.data_example.question} />
            <Reveal prompt="Solve it, then compare">
              <WrongRight wrong={t.data_example.wrong_way} right={t.data_example.right_way} />
            </Reveal>
          </div>
        ),
      },
      { label: 'What goes wrong', node: <WrongRight wrong={pick('Wrong')} right={pick('Right')} /> },
      {
        label: 'The rule',
        node: (
          <div className="ch-stack">
            <Note label="Keep this" tone="good">{t.exact_rule}</Note>
            <Pictures card={t} ctx={ctx} />
          </div>
        ),
      },
    ];
  },

  nugget: (list, ctx) =>
    list.map((h) => {
      const { ask, answer } = splitAnswer(h.data_example_or_mcq);
      return {
        label: <T>{sourceLabel(h.source_location)}</T>,
        node: (
          <div className="ch-stack">
            <Prose text={h.simple_meaning} className="is-lead" />
            <Note label="How it is asked">{h.how_cbse_asks_it}</Note>
            <Ask text={ask} />
            <Reveal prompt="Decide, then see the board answer">
              {answer && <Prose text={answer.replace(/\s*\bAns:\s*/g, ' ')} />}
              <BoardLine label="Board answer">{h.exact_board_answer}</BoardLine>
            </Reveal>
            <Pictures card={h} ctx={ctx} />
          </div>
        ),
      };
    }),

  twist: (list, ctx) =>
    list.map((r, i) => ({
      label: nth('Twist', i, list, 'The twist'),
      node: (
        <div className="ch-stack">
          <Question text={r.twist_question} />
          <Reveal prompt="Make your guess, then check">
            <Working steps={r.simple_steps} />
            <Answer latex={r.final_result_latex} />
            <Note label="Sense check">{r.realistic_check}</Note>
            <Pictures card={r} ctx={ctx} />
          </Reveal>
        </div>
      ),
    })),

  compare: (c, ctx) => [
    { label: 'Side by side', node: <LookupTable title={c.title} columns={c.columns} rows={c.rows} /> },
    {
      label: 'The line that settles it',
      node: (
        <div className="ch-stack">
          <BoardLine label={null}>{c.board_killer_line}</BoardLine>
          <Pictures card={c} ids={c.visual_refs} ctx={ctx} />
        </div>
      ),
    },
  ],
};
