/** A maths step as cards for guided/Cards.jsx: a real question first, the working beside it, the picture that shows why. */
import React from 'react';
import { marksText, sourceLabel } from '../chemistry/chemText';
import { Help } from '../guided/Answers';
import { Note } from '../guided/bits';
import Words from '../guided/Words';
import CheckMine from './CheckMine';
import { Board, Boxed, Line, paint, Points, Rule, Say, Sheet, Slip, Tally, Tries, Working, Written, choice, isFlow, isWords, only, visualCard, watch, whichLine } from './Pieces';
import { T, shuffled } from './MathBits';
import { short } from './mathPath';
import { sayMath } from './mathText';
import Picture from './visuals/Picture';
import Twin, { Area, FormulaPicture, hasTwin } from './visuals/Twin';
import { compile, tryRead } from './visuals/expr';
import WarmPicture, { warmWords } from './visuals/warm';

/** "∫… = …;\quad ∫… = …" → one statement to a line. One that starts at "=" belongs to the one before it. */
export const statements = (latex) => (/\\text\{If /.test(latex) ? [latex.replace(/,\\text\{ then \}\s*/, ',\\quad ')] : latex.split(/;\\quad\s*|,\\quad\s*|,\\ (?=\\int)/).map((s) => s.trim()).filter(Boolean));

const leftOf = (latex) => {
  let depth = 0;
  const s = [].concat(latex)[0];
  for (let i = 0; i < s.length; i += 1) {
    if ('{(['.includes(s[i])) depth += 1;
    else if ('})]'.includes(s[i])) depth -= 1;
    else if (s[i] === '=' && !depth) return s.slice(0, i).trim();
  }
  return '';
};
/** The question two lines share, when they share one. */
const shared = (s) => { const l = leftOf(s.wrong_latex); return /int/.test(l) && l === leftOf(s.right_latex) ? l : null; };

/** A card that shows two lines and asks which one is right. The question they share stands on the board. */
const slipCard = (s, { key, name, seed, after, label }) => {
  const q = shared(s);
  const cut = (l) => (q ? [].concat(l).map((x) => (leftOf(x) === q ? x.slice(x.indexOf('=', q.length - 1)).trim() : x)) : l);
  return {
    key, name, noInside: true, figFirst: true,
    ...(q && { fig: () => <Board latex={q} /> }),
    parts: [whichLine(q ? { ...s, right_latex: cut(s.right_latex), wrong_latex: cut(s.wrong_latex) } : s, { key: 'ask', label, seed, after })],
  };
};

/** Formulas used here, folded until they are wanted. */
const Need = ({ ids = [], data }) => {
  const list = [...new Set(ids.map(short))].map((id) => data.formulas[id]).filter(Boolean);
  return list.length > 0 && (
    <Help ask={list.length > 1 ? 'Need the formulas?' : 'Need the formula?'}>
      {list.map((f) => <div key={f.id} className="mt-need"><p className="gd-small"><Words text={sayMath(f.name)} /></p>{statements(f.formula_latex).map((l) => <Line key={l} latex={l} />)}</div>)}
    </Help>
  );
};

const works = (key, name, question, moves, { general, pair, first, after = [], label = 'Solve it, one line at a time' } = {}) => ({
  key,
  name,
  noInside: true,
  figFirst: true,
  begin: first ? 0 : 1,
  fig: () => <Board latex={question} pair={pair} />,
  parts: only(first, {
    key: 'work',
    label,
    lines: moves,
    node: ({ upto, still }) => <Working question={question} general={general} moves={moves} upto={upto} still={still} />,
  }, after),
});

/** A question type, from one solved question to the one that only looks like it. */
function typeCards(s, { ids, pictures, data, id, name, spot }) {
  const looks = (list) => list.map((l) => ({ q: l.question_latex, a: l.reveal_latex }));
  const ask = s.looks_like_ask || 'Which piece is t?';
  const drawn = pictures.map((p) => data.visuals[p]).filter((v) => v && !isFlow(v));
  const n = s.not_this;
  return {
    noun: 'Page',
    cards: only(
      works('solve', name, s.pair.question_latex, s.worked.moves, {
        general: s.worked.general_question_latex,
        pair: s.pair,
        first: { key: 'see', label: sayMath(s.opener || 'See the pair'), node: <><Say>{s.pair.note}</Say>{spot && <Help ask="What this type looks like"><Say>{spot}</Say></Help>}<Need ids={ids} data={data} /></> },
      }),
      drawn.map((v) => visualCard(v)),
      s.variant && {
        key: 'variant', name: sayMath(s.variant.title), across: true,
        parts: [{ key: 'v', full: true, label: 'What changes', node: <><Say>{s.variant.note}</Say><dl className="gd-pairs mt-pairs">{s.variant.rows.map((r) => <div key={r.tag}><dt><Words text={sayMath(r.tag)} /></dt><dd><Line latex={r.latex} />{r.result_latex && <Line latex={`= ${r.result_latex}`} />}</dd></div>)}</dl></> }],
      },
      s.with_limits && works('limits', 'When there are limits', s.with_limits.question_latex, s.with_limits.moves),
      (s.more || []).map((m, i) => works(`more-${i}`, sayMath(m.label), m.question_latex, m.moves)),
      {
        key: 'looks', name: 'Same type, different look', across: true,
        parts: only(
          { key: 'looks', full: true, label: sayMath(ask), node: ({ still }) => <Tries items={looks(s.looks_like)} ask={ask} still={still} /> },
          s.harder_looks && { key: 'harder', full: true, label: 'Four harder ones', node: ({ still }) => <Tries items={looks(s.harder_looks)} ask={ask} still={still} /> }
        ),
      },
      n && {
        key: 'not', name: 'Is this the same type?', noInside: true, figFirst: true,
        fig: () => <Board latex={n.question_latex} />,
        parts: [choice({
          label: 'Decide', ask: 'Is this the same type?', answer: 'no', options: [{ id: 'yes', text: 'Yes, the same moves work' }, { id: 'no', text: 'No, it only looks like it' }],
          after: <><Say>{`${n.missing_latex ? `$${paint(n.missing_latex)}$ ` : ''}${n.why}`}</Say><Help ask={sayMath(n.instead)}><Line latex={n.instead_latex} /></Help></>,
        })],
      },
      slipCard(s.slip, { key: 'slip', name: 'Which line is right?', seed: `${id}s`, label: 'Choose one' })
    ),
  };
}

/** Three names to choose from: the real type and two others met by this level. */
function typeChoice(e, data, level) {
  const near = Object.values(data.forms).filter((f) => f.id !== e.form_id && Number(f.tier[1]) <= level && Number(f.tier[1]) >= Math.min(level, 2) - 1);
  return [data.forms[e.form_id], ...shuffled(near, e.id).slice(0, 2)].map((f) => ({ id: f.id, text: f.pattern_name }));
}

/** The picture of a solved question: the answer over the question, or the area between its limits. Read from the sum the file checks itself with. */
function proofOf(c) {
  const f = tryRead(c?.input_expr)?.f;
  if (!f) return null;
  if (c.check_type === 'definite_integral') {
    const [a, b, value] = [c.lower_limit, c.upper_limit, c.expected_expr].map((x) => compile(x)(0));
    return { fig: () => <Area f={f} a={a} b={b} pi={/pi/.test(c.upper_limit)} />, check: <CheckMine value={value} />, say: 'The shaded area is the answer. Parts above the axis add, parts below take away.' };
  }
  const F = compile(c.expected_expr);
  // stay where both curves exist
  let [lo, hi] = [-5, 5];
  const fine = (x) => Number.isFinite(f(x)) && Number.isFinite(F(x)) && Math.abs(f(x)) < 40;
  while (lo < 0 && !fine(lo + 0.02)) lo += 0.05;
  while (hi > lo + 1 && !fine(hi - 0.02)) hi -= 0.05;
  if (!fine((lo + hi) / 2 + 0.013)) lo = 0.35; // broken at zero: keep to the right of it
  return { fig: () => <Twin f={f} F={F} dom={[lo + 0.05, hi - 0.05]} />, check: <CheckMine f={f} />, say: 'Differentiating undoes integrating. So the slope of a right answer is the question again, at every x.' };
}

const paper = (tag) => sourceLabel(tag).replace(/,? ?(?:CBSE )?(?:PYQ|Board)? ?(?:pattern|Classic|High-Freq|Core|Standard|High-Frequency CBSE 5M)$/i, '');
const bookPlace = (s) => s.replace(/\s*&\s*/g, ' and ').replace(/\bSec\b/g, 'section').replace(/\bMisc\b/g, 'miscellaneous').replace(/\bEx\b/g, 'exercise');
const sum = (steps, n) => steps.slice(0, n).reduce((t, s) => t + (s.cbse_marks || 0), 0);

const outOf = (raw) => {
  const m = /([\d.]+)M(?: to ([\d.]+)M)? out of (\d)M/.exec(raw || '');
  return m ? `These lines alone earn ${m[2] ? `${marksText(+m[1]).replace(/ marks?/, '')} to ` : ''}${marksText(Number(m[2] || m[1]))} out of ${m[3]}.` : '';
};
const lost = (raw) => {
  const n = String(raw || '').match(/[\d.]+/g) || [];
  return n.length ? `Costs ${n.length > 1 ? `${marksText(+n[0]).replace(/ marks?/, '')} to ` : ''}${marksText(+n[n.length - 1])}.` : '';
};

/** The numbers NCERT gives the properties of definite integrals, which examiners like to see quoted. */
const NUMBERED = { F24: '$P_0$, $P_1$ and $P_2$', F25: '$P_3$, and $P_4$ when it starts at $0$', F26: '$P_5$ and $P_6$', F27: '$P_7$' };

const BUILD = {
  warm(p, { data }) {
    const words = warmWords(data.meta.chapter_id, p.id);
    const rest = [
      { key: 'rule', label: 'The line to remember', node: <><Rule latex={statements(p.identity_latex)} /><Help ask="When you need it"><Say>{p.when_needed}</Say></Help><Help ask="A quick way to be sure"><Say>{p.quick_check}</Say></Help></> },
      { key: 'try', label: 'Try these two', node: ({ still }) => <Tries items={p.show_first.examples.map((e) => ({ q: e.question_latex, a: e.answer_latex.map((l) => `= ${l}`), name: e.label }))} ask="Say it, then tap" still={still} /> },
    ];
    return { cards: [words ? watch({ key: p.id, name: sayMath(p.title), picture: <WarmPicture chapter={data.meta.chapter_id} id={p.id} />, words, after: rest }) : { key: p.id, parts: rest }] };
  },

  rules(p) {
    const s = p.show_first;
    return {
      noun: 'Rule',
      cards: [
        ...s.rules.map((r, i) => slipCard(r, { key: i, name: sayMath(r.do), seed: r.do, label: 'Which line is right?' })),
        { key: 'reflex', name: 'See it, do it', across: true, parts: [{ key: 'r', full: true, label: 'What do you write first?', node: ({ still }) => <Tries items={s.reflexes.map((r) => ({ q: r.see_latex, a: `= ${r.do_latex}` }))} ask="Say it, then tap" still={still} /> }] },
      ],
    };
  },

  formulas: (list, { data }) => ({
    noun: 'Formula',
    cards: list.map((f) => {
      const id = short(f.id);
      const s = f.show_first;
      const own = { F25: 'VIS07', F27: 'VIS06', F28: 'VIS11', F29: 'VIS12' }[id];
      const drawn = data.meta.chapter_id === 'MATH12-CH07' && (hasTwin(id) ? <FormulaPicture id={id} /> : data.visuals[own] && <Picture visual={data.visuals[own]} />);
      const rule = s.rule_latex ? [s.rule_latex] : statements(f.formula_latex);
      return {
        key: id,
        name: sayMath(f.name),
        figFirst: !drawn,
        figWith: drawn ? 'rule' : undefined,
        noInside: !drawn,
        fig: () => drawn || <Board latex={rule} />,
        parts: only(
          s.origin && { key: 'origin', label: sayMath(s.origin.title), node: <Written latex={s.origin.example_latex} /> },
          { key: 'try', label: 'Try these two', node: ({ still }) => <Tries items={s.examples.map((e) => ({ q: e.question_latex, a: e.answer_latex.map((l) => (e.lead === false ? l : `= ${l}`)), name: e.label }))} ask="Try it, then tap" still={still} /> },
          { key: 'rule', label: 'The rule', node: <>{drawn && <Rule latex={rule} />}<p className={drawn ? 'gd-small' : 'gd-read'}><T>{`Works when: ${f.domain_or_condition}`}</T></p>{NUMBERED[id] && data.meta.chapter_id === 'MATH12-CH07' && <p className="gd-small"><T>{`Your book calls this ${NUMBERED[id]}. Write that beside the line where you use it.`}</T></p>}<Help ask="A way to remember it"><Say>{f.memory_hook}</Say></Help></> },
          whichLine(s.slip, { seed: f.id })
        ),
      };
    }),
  }),

  type: ({ form, ids, pictures }, { data }) => typeCards(form.show_first, { ids, pictures, data, id: form.id, name: sayMath(form.pattern_name), spot: form.what_you_see }),
  method: ({ method: m, form, pictures }, { data }) => typeCards(m.show_first || form.show_first, { ids: m.formula_ids, pictures, data, id: m.id, name: sayMath(m.title), spot: form?.what_you_see }),

  example({ example: e, pictures = [] }, { data, level }) {
    const proof = proofOf(e.sympy_check);
    const drawn = [short(e.visual_ref), ...pictures].filter((id, i, all) => all.indexOf(id) === i).map((id) => data.visuals[id]).filter((v) => v && !isFlow(v));
    return {
      noun: 'Page',
      cards: only(
        {
          key: 'write',
          name: sayMath(e.title),
          noInside: true,
          figFirst: true,
          fig: ({ upto, shown }) => <Board latex={e.problem_statement_latex} done={shown > 2 ? e.final_answer_latex : null}><Tally earned={sum(e.steps, upto)} total={e.cbse_marks} /></Board>,
          parts: [
            choice({
              label: 'Before you write: which type is it?', ask: 'Which type is it?', answer: e.form_id, seed: `${e.id}x`, options: typeChoice(e, data, level),
              before: <p className="gd-small mt-from">{paper(e.source_tag)}</p>,
              after: <><Say>{data.forms[e.form_id].what_you_see}</Say><Need ids={e.formula_ids} data={data} /></>,
            }),
            { key: 'write', label: 'Write the answer', lines: e.steps, node: ({ upto, still }) => <Sheet question={e.problem_statement_latex} steps={e.steps} upto={upto} still={still} /> },
            { key: 'end', label: 'Box the final answer', node: <><Boxed latex={e.final_answer_latex} /><Note title="The common slip"><Say>{e.common_slip}</Say></Note></> },
          ],
        },
        proof && {
          key: 'proof',
          name: 'Is it right? Look and see',
          figFirst: true,
          fig: proof.fig,
          parts: [
            { key: 'why', label: 'What the picture says', node: <Say>{proof.say}</Say> },
            { key: 'mine', label: 'Check your own answer', node: <><p className="gd-read">Solve it once more on paper, then type what you got. Any correct form is accepted.</p>{proof.check}</> },
          ],
        },
        drawn.map((v) => visualCard(v))
      ),
    };
  },

  save({ rescue, slips, habits }) {
    if (rescue) {
      return {
        noun: 'Question',
        cards: rescue.map((r) => ({
          key: r.rule_id,
          name: 'Stuck? These lines still score',
          noInside: true,
          figFirst: true,
          begin: 1,
          fig: () => <Board latex={r.show_first.question_latex} />,
          parts: [
            { key: 'least', label: 'Write at least this', lines: r.show_first.lines_latex.map((l) => ({ l })), node: ({ upto, still }) => <ol className="gd-work">{r.show_first.lines_latex.slice(0, upto).map((l, i) => <li key={i}><div className={still ? '' : 'gd-inked'}><Written latex={l} /></div></li>)}</ol> },
            { key: 'worth', label: 'What it is worth', node: <><p className="gd-read">{outOf(r.marks_saved) || 'Part of the marks, even with no final answer.'}</p><Say>{r.minimum_lines_for_credit}</Say></> },
          ],
        })),
      };
    }
    return {
      noun: 'Slip',
      cards: [
        ...slips.map((d) => slipCard(d.show_first, { key: d.id, name: 'Which one gets full marks?', seed: d.id, label: 'Choose one', after: <p className="gd-small">{lost(d.penalty)}</p> })),
        ...(habits.length ? [{ key: 'habits', name: 'Three habits that never lose a mark', parts: [{ key: 'h', label: 'Every time you write', node: <Points items={habits} /> }] }] : []),
      ],
    };
  },

  choose(d, { data }) {
    const ids = [...new Set(d.branch_options.map((b) => b.choose_form_id))];
    const nameOf = (id) => data.forms[id]?.pattern_name || id;
    const extra = (d.pictures || []).map((id) => data.visuals[id]);
    return {
      noun: 'Question',
      cards: [
        ...d.branch_options.map((b, i) => ({
          key: i,
          name: sayMath(d.if_question_shows),
          noInside: true,
          figFirst: true,
          fig: () => <Board latex={b.show_first.question_latex} />,
          parts: [choice({
            label: 'Which method?', ask: 'Which method?', answer: b.choose_form_id, seed: `${d.id}${i}`, options: ids.map((id) => ({ id, text: nameOf(id) })),
            after: <><Say>{b.show_first.tip}</Say><div className="gd-sub"><h3>Your first line</h3>{b.show_first.first_latex.map((l) => <Line key={l} latex={l} />)}</div><Help ask="Why this method wins"><Say>{b.why_this_wins}</Say></Help></>,
          })],
        })),
        ...extra.filter((v) => !isFlow(v)).map((v) => visualCard(v)),
        {
          key: 'all', name: 'All of it at one glance', across: true,
          parts: [{ key: 'all', full: true, label: 'You see this, so you do that', node: <dl className="gd-pairs mt-pairs mt-glance">{d.branch_options.map((b, i) => <div key={i}><dt><Line latex={b.show_first.question_latex} /></dt><dd><b><T>{nameOf(b.choose_form_id)}</T></b><T>{b.show_first.tip}</T></dd></div>)}</dl> }],
        },
      ],
    };
  },

  case(c, { data }) {
    return {
      noun: 'Part',
      cards: [
        { key: 'case', name: sayMath(c.theme_title), parts: [{ key: 'read', label: 'Read the case', node: <><div className="gd-read is-large"><Say>{c.scenario_setup}</Say></div><Need ids={c.formula_ids} data={data} /></> }] },
        ...c.solved_sub_questions.map((q, i) => {
          const v = data.visuals[short(q.visual_ref)];
          const words = isWords(q.question_latex);
          const or = q.is_or_choice || /^OR/.test(q.sub_id);
          const board = { noInside: true, figFirst: true, fig: ({ upto, shown }) => <Board latex={q.question_latex} done={shown > 1 && upto >= q.steps.length ? q.direct_board_answer_latex : null}><Tally earned={shown > 1 ? sum(q.steps, upto) : 0} total={q.cbse_marks} /></Board> };
          return {
            key: q.sub_id || i,
            name: or ? 'Or answer this one instead' : `Question ${i + 1}`,
            ...board,
            parts: only(
              { key: 'ask', label: 'Try it on paper first', node: <><p className="gd-read">{words ? 'Pick out what is given and what is asked.' : 'Write your own first line before you look.'}</p><Help ask="Read the case again"><Say>{c.scenario_setup}</Say></Help></> },
              { key: 'steps', label: 'Write the answer', lines: q.steps, node: ({ upto, still }) => <Sheet steps={q.steps} upto={upto} still={still} /> },
              { key: 'end', label: 'Box the final answer', node: <><Boxed latex={q.direct_board_answer_latex} />{v && !isFlow(v) && <Help ask="See the idea behind it"><Picture visual={v} /></Help>}</> }
            ),
          };
        }),
      ],
    };
  },

  trap(t, { data }) {
    const s = t.show_first;
    const v = data.visuals[short(t.visual_ref)];
    return {
      noun: 'Page',
      cards: only(
        {
          key: 'trap', name: sayMath(t.title), noInside: true, figFirst: true,
          fig: () => <Board latex={s.question_latex} />,
          parts: only(
            choice({ label: 'Your turn first', ask: 'Choose the right answer', answer: 'right', seed: t.id, options: [{ id: 'right', latex: s.right_latex }, { id: 'wrong', latex: s.wrong_latex }], after: <><Say>{s.why}</Say><Help ask="More about this trap"><Say>{t.right_logic}</Say></Help>{t.ar_option_note && <Help ask="If it comes as assertion and reason"><Say>{t.ar_option_note}</Say></Help>}</> }),
            s.twin && { key: 'twin', label: 'Now try its twin', node: ({ still }) => <Tries items={[{ q: s.twin.question_latex, a: s.twin.answer_latex.map((l) => (s.twin.lead === false ? l : `= ${l}`)), name: s.twin.label }]} ask="Try it, then tap" still={still} /> }
          ),
        },
        v && !isFlow(v) && visualCard(v)
      ),
    };
  },

  twists: (list, { data }) => ({
    noun: 'Twist',
    cards: list.flatMap((t) => {
      const s = t.show_first;
      const v = data.visuals[short(t.visual_ref)];
      return only(
        works(t.id, 'Hidden in the textbook', s.question_latex, s.moves, {
          after: [{ key: 'keep', label: 'What to keep', node: <><Note><Say>{s.lesson}</Say></Note><Help ask="Where it is in the book"><p>{bookPlace(t.source_location)}</p><Say>{t.twist_summary}</Say></Help></> }],
        }),
        v && !isFlow(v) && visualCard(v)
      );
    }),
  }),

  race(r, { data }) {
    const s = r.show_first;
    const v = data.visuals[short(r.visual_ref)];
    return {
      noun: 'Page',
      cards: only(
        {
          key: 'race', name: sayMath(r.title), across: true, noInside: true, figFirst: true,
          fig: () => <Board latex={s.question_latex} />,
          parts: [
            { key: 'slow', label: `The long way, ${s.slow_latex.length} lines`, node: ({ still }) => <ol className="gd-work mt-slow">{s.slow_latex.map((l, i) => <li key={i}><div className={still ? '' : 'gd-inked'} style={{ animationDelay: `${300 + i * 420}ms` }}><Written latex={l} /></div></li>)}</ol> },
            { key: 'fast', label: `The quick way, ${s.fast_latex.length} lines`, lines: s.fast_latex.map((l) => ({ l })), node: ({ upto, still }) => <ol className="gd-work">{s.fast_latex.slice(0, upto).map((l, i) => <li key={i}><div className={still ? '' : 'gd-inked'}><Written latex={l} /></div></li>)}</ol> },
            { key: 'safe', full: true, label: 'When you may use it', node: <><Say>{s.safe}</Say><Say>{r.time_saved}</Say>{r.source && <p className="gd-small">Asked in {r.source.replace(/\s*\/\s*/g, ', ')}</p>}</> },
          ],
        },
        v && !isFlow(v) && visualCard(v)
      ),
    };
  },

  checks: (list) => ({
    noun: 'Check',
    cards: list.map(({ show_first: s }, i) => ({
      key: i,
      name: sayMath(s.name),
      noInside: true,
      figFirst: true,
      begin: 0,
      fig: () => <Board latex={s.claim_latex}><p className="mt-board-say">Someone wrote this. Is it right?</p></Board>,
      parts: [
        { key: 'think', label: 'Test it before you trust it', node: <p className="gd-read">Do not solve it again. One quick test is enough.</p> },
        { key: 'test', label: 'The test', lines: s.test_latex.map((l) => ({ l })), node: ({ upto, still }) => <ol className="gd-work">{s.test_latex.slice(0, upto).map((l, k) => <li key={k}><div className={still ? '' : 'gd-inked'}><Written latex={l} /></div></li>)}</ol> },
        { key: 'right', label: 'So the right line is', node: <><Boxed latex={s.right_latex} /><Say>{s.why}</Say></> },
      ],
    })),
  }),

  recap({ mode, items }, { data }) {
    return { cards: [{ key: 'recap', across: mode !== 'forms', parts: items.map((raw, i) => ({ key: i, ...RECAP[mode](raw, i, data) })) }] };
  },
};

const RECAP = {
  traps(raw, i, data) {
    const m = /^(.*?)\s*\(([^()]*mark[^()]*)\)\.?$/s.exec(raw);
    const s = data.quick.show_first?.traps?.[i];
    return { label: s ? sayMath(s.why) : `Number ${i + 1}`, node: <>{s ? <Slip wrong={s.wrong_latex} right={s.right_latex} /> : <Say>{raw}</Say>}{m && <p className="gd-small mt-lost">Costs {m[2]}</p>}</> };
  },
  formulas(raw, i, data) {
    const ids = [...raw.matchAll(/\uE002(F\d+)\uE003/g)].map((m) => m[1]).filter((id) => data.formulas[id]);
    const tip = /\(((?:[^()$]|\$[^$]*\$)*)\)\.?$/.exec(raw)?.[1];
    return {
      label: ids.map((id, k) => (k ? sayMath(data.formulas[id].name).replace(/^One/, 'one') : sayMath(data.formulas[id].name))).join(' and ') || `Number ${i + 1}`,
      node: <>{ids.map((id) => <Line key={id} latex={data.formulas[id].show_first?.rule_latex || statements(data.formulas[id].formula_latex)[0]} />)}{tip && !/^(?:P|\$P|King’s property$|the \w+ (?:and odd )?rule$)/.test(tip) && <Say>{`${tip[0].toUpperCase()}${tip.slice(1).replace(/[.!]+$/, '')}.`}</Say>}</>,
    };
  },
  forms(raw, i, data) {
    const m = /^FORM\d+:\s*(.*?):\s(.*?)\s*\(([^()]*mark[^()]*)\)\.?$/s.exec(raw);
    const form = data.forms[/^FORM\d+/.exec(raw)?.[0]];
    if (!m || !form) return { label: `Number ${i + 1}`, node: <Say>{raw.replace(/^FORM\d+:\s*/, '')}</Say> };
    const n = m[3].match(/\d/g) || [];
    return {
      label: sayMath(form.pattern_name),
      node: <><Line latex={form.show_first.pair.question_latex} /><Say>{`${m[2][0] === '$' ? m[2] : m[2][0].toUpperCase() + m[2].slice(1)}.`}</Say><p className="gd-small">Comes for {n.length > 1 ? `${n.slice(0, -1).join(', ')} or ${n[n.length - 1]}` : n[0]} marks</p></>,
    };
  },
};

export const pagesOf = (step, data) => BUILD[step.kind](step.payload, { data, level: step.levelNum });
/** What the student meets first in a step. */
export const nameOfPage = (step, data) => pagesOf(step, data).cards[0].name || step.friendlyTitle;
/** One name for the list of steps, and one for the page itself. */
export function withNames(step) {
  const title = sayMath(step.title);
  return { ...step, subtitle: sayMath(step.subtitle), friendlyTitle: title, listName: title };
}
