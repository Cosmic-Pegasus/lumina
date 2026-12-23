import React, { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Check, Flag, Minus, Play } from 'lucide-react';
import { marksText } from '../ChemistryV3/chemText';
import { Choices, Disclosure, EASE, Eq, FormulaChips, Label, Moves, Note, Prose, Reveal, T, Tex, shuffled } from './MathBits';
import { SelfSheet } from './AnswerSheet';
import { LeastLines, Line, Lines, Mini, Minis, SeeDo, ShowFormula, Slip, SlipRules, SlipTicks, TestIt, TrapFirst, Twist, showBeats } from './ShowFirst';
import { short } from './mathPath';
import Picture, { isFlow } from './visuals/Picture';
import WarmPicture, { hasWarmPicture } from './visuals/warm';

/* ── Formula cards: the right side stays covered until you have said it ── */

/** "∫… = …;\quad ∫… = …" → [{ left, right }]. A statement that starts at "=" belongs to the one before it. */
export function statements(latex) {
  if (/\\text\{If /.test(latex)) return [{ right: latex }];
  const out = [];
  latex.split(/;\\quad\s*|,\\ (?=\\int)/).forEach((s) => {
    let depth = 0;
    let cut = -1;
    for (let i = 0; i < s.length && cut < 0; i += 1) {
      if ('{(['.includes(s[i])) depth += 1;
      if ('})]'.includes(s[i])) depth -= 1;
      if (s[i] === '=' && depth === 0) cut = i;
    }
    const left = cut < 0 ? '' : s.slice(0, cut).trim();
    const right = cut < 0 ? s.trim() : s.slice(cut + 1).trim();
    if (!left && cut >= 0 && out.length) out.push({ left: out[out.length - 1].left, right });
    else out.push({ left, right });
  });
  return out;
}

function Recall({ left, right, open, onOpen }) {
  const reduce = useReducedMotion();
  if (!left) return <div className="mx-recall is-open is-solo"><Eq latex={right} /></div>;
  return (
    <button type="button" className={`mx-recall ${open ? 'is-open' : ''}`} onClick={onOpen} aria-expanded={open}>
      <span className="mx-recall-l"><Eq latex={`${left} =`} /></span>
      <span className="mx-recall-r">
        {open ? (
          <motion.span initial={reduce ? false : { clipPath: 'inset(-4px 100% -4px 0)' }} animate={{ clipPath: 'inset(-4px 0% -4px 0)' }} transition={{ duration: 0.5, ease: EASE }}><Eq latex={right} /></motion.span>
        ) : <em>Say it, then tap</em>}
      </span>
    </button>
  );
}

function FormulaCard({ f, done }) {
  const rows = statements(f.formula_latex);
  const hidden = rows.filter((r) => r.left).length;
  const [open, setOpen] = useState([]);
  const all = open.length >= hidden;
  const recalls = <div className="mx-recalls">{rows.map((r, i) => <Recall key={i} {...r} open={open.includes(i)} onOpen={() => setOpen(open.includes(i) ? open.filter((x) => x !== i) : [...open, i])} />)}</div>;
  if (f.show_first) return <ShowFormula f={f} recalls={recalls} done={done} />;
  return (
    <div className="mx-stack">
      {recalls}
      {hidden > 1 && !all && <button type="button" className="mx-quiet" onClick={() => setOpen(rows.map((_, i) => i))}>Show them all</button>}
      <Note label="Remember it like this">{f.memory_hook}</Note>
      <p className="mx-soft"><T>{`Works when: ${f.domain_or_condition}`}</T></p>
    </div>
  );
}

/* ── "See it, do it" ──────────────────────────────────────────────────── */

function Reflexes({ items }) {
  const [open, setOpen] = useState([]);
  const reduce = useReducedMotion();
  return (
    <ul className="mx-reflex">
      {items.map((raw, i) => {
        const [, see, act] = /^See (.*?\$?)\? (.*)$/s.exec(raw) || [null, raw, ''];
        const on = open.includes(i);
        return (
          <li key={i}>
            <button type="button" className={on ? 'is-on' : ''} aria-expanded={on} onClick={() => setOpen(on ? open.filter((x) => x !== i) : [...open, i])}>
              <span className="mx-reflex-see"><Label>You see</Label><span><T plain>{see}</T></span></span>
              {on ? (
                <motion.span className="mx-reflex-do" initial={reduce ? false : { opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.28, ease: EASE }}><Label tone="good">You do</Label><span><T plain>{act}</T></span></motion.span>
              ) : <span className="mx-reflex-ask">What do you do?</span>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

const Rules = ({ items }) => <ol className="mx-rules">{items.map((t, i) => <li key={i}><Prose text={t} /></li>)}</ol>;

/* ── Save your marks ──────────────────────────────────────────────────── */

const outOf = (raw) => {
  const m = /([\d.]+)M(?: to ([\d.]+)M)? out of (\d)M/.exec(raw || '');
  return m ? { got: Number(m[2] || m[1]), text: `${m[2] ? `${marksText(+m[1]).replace(/ marks?/, '')} to ` : ''}${marksText(Number(m[2] || m[1]))} of ${m[3]}`, total: Number(m[3]) } : null;
};

function Rescue({ items }) {
  const [open, setOpen] = useState(0);
  const reduce = useReducedMotion();
  return (
    <ul className="mx-rescue">
      {items.map((r, i) => {
        const o = outOf(r.marks_saved);
        const on = i === open;
        return (
          <li key={r.rule_id} className={on ? 'is-on' : ''}>
            <button type="button" aria-expanded={on} onClick={() => setOpen(on ? -1 : i)}>
              <span><T plain>{r.question_type.replace(/\s*\([^()]*mark[^()]*\)$/, '').replace(/\s*\(\dM.*\)$/, '').replace(/\s*\/ Standard Forms.*$/, '')}</T></span>
              {o && (
                <span className="mx-rescue-m">
                  <span className="mx-rescue-bar" aria-hidden="true"><motion.i initial={false} animate={{ width: on ? `${(o.got / o.total) * 100}%` : '0%' }} transition={{ duration: reduce ? 0 : 0.6, ease: EASE }} /></span>
                  {o.text}
                </span>
              )}
            </button>
            <AnimatePresence initial={false}>
              {on && (
                <motion.div initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }} transition={{ duration: 0.28, ease: EASE }}>
                  <div className="mx-rescue-in">{r.show_first ? <LeastLines s={r.show_first} /> : <><Label tone="accent">Write at least this</Label><Prose text={r.minimum_lines_for_credit} /></>}</div>
                </motion.div>
              )}
            </AnimatePresence>
          </li>
        );
      })}
    </ul>
  );
}

const lost = (raw) => {
  const n = String(raw || '').match(/[\d.]+/g) || [];
  return n.length ? `costs ${n.length > 1 ? `${marksText(+n[0]).replace(/ marks?/, '')} to ` : ''}${marksText(+n[n.length - 1])}` : '';
};

function Slips({ items }) {
  const [ok, setOk] = useState([]);
  return (
    <>
      <ul className="mx-slips">
        {items.map((d, i) => {
          const on = ok.includes(i);
          return (
            <li key={d.id} className={on ? 'is-on' : ''}>
              <button type="button" role="checkbox" aria-checked={on} onClick={() => setOk(on ? ok.filter((x) => x !== i) : [...ok, i])}>
                <span className="mx-tick" aria-hidden="true">{on && <Check size={15} strokeWidth={3} />}</span>
                <span className="mx-slips-t">
                  <span className="mx-slips-bad"><T plain>{d.mistake}</T> <em>{lost(d.penalty)}</em></span>
                  <span className="mx-slips-good"><T plain>{d.fix_habit}</T></span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mx-soft" role="status">{ok.length === items.length ? 'All of them. Those marks are yours now.' : `${ok.length} of ${items.length} habits ticked`}</p>
    </>
  );
}

/* ── Faster routes ────────────────────────────────────────────────────── */

function Race({ slow, fast }) {
  const reduce = useReducedMotion();
  const [run, setRun] = useState(0);
  const count = (t) => (Array.isArray(t) ? `, ${t.length} lines` : '');
  const lane = (name, text, secs, quick) => (
    <section className={quick ? 'is-fast' : 'is-slow'}>
      <div className="mx-race-lane">
        <strong>{name}{count(text)}</strong>
        <span className="mx-race-track" aria-hidden="true">
          <motion.i key={run} initial={{ width: '0%' }} animate={{ width: run ? '100%' : '0%' }} transition={{ duration: reduce ? 0 : secs, ease: 'linear' }} />
          {run > 0 && <motion.span key={`f${run}`} initial={{ opacity: reduce ? 1 : 0, scale: reduce ? 1 : 0.4 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: reduce ? 0 : secs, type: 'spring', stiffness: 400, damping: 18 }}><Flag size={15} /></motion.span>}
        </span>
      </div>
      {run > 0 && <motion.div initial={reduce ? false : { opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: reduce ? 0 : quick ? 0.9 : 0.3, duration: 0.4 }}>{Array.isArray(text) ? <div className="mx-test"><Lines list={text} /></div> : <Prose text={text} />}</motion.div>}
    </section>
  );
  return (
    <div className="mx-race">
      {lane('The long way', slow, 4.2, false)}
      {lane('The quick way', fast, 0.9, true)}
      <button type="button" className="mx-write" onClick={() => setRun(run + 1)}><Play size={15} aria-hidden="true" /> {run ? 'Race again' : 'Start both'}</button>
    </div>
  );
}

/* ── What each kind of step shows, one part at a time ─────────────────── */

const clean = (t) => String(t || '').replace(/ \((?:«|\uE002)[^)]*\)$/, '');

function pictureBeats(ids, data, first) {
  return ids.map((id, i) => {
    const v = data.visuals[id];
    return { label: i ? <T plain>{clean(v.title)}</T> : first || (isFlow(v) ? 'Walk through the method' : 'Watch it happen'), node: <Picture visual={v} /> };
  });
}

const Ask = ({ latex }) => {
  const body = latex.replace(/^\\text\{Evaluate:?\s*\}\s*/, '');
  return (
    <div className="mx-ask">
      <Label>{body !== latex ? 'Evaluate' : 'The question'}</Label>
      <Eq latex={body} size={/\\text/.test(body) ? '' : 'big'} />
    </div>
  );
};

export { Ask };

const bookPlace = (s) => s.replace(/\s*&\s*/g, ' and ').replace(/\bSec\b/g, 'section').replace(/\bMisc\b/g, 'miscellaneous').replace(/\bEx\b/g, 'exercise');

export const BUILD = {
  warm: (p, { data, done }) => [
    ...(hasWarmPicture(data.meta.chapter_id, p.id) ? [{ label: 'See the idea', node: <WarmPicture chapter={data.meta.chapter_id} id={p.id} /> }] : []),
    { label: 'Learn the line', node: <div className="mx-stack"><div className="mx-hero"><Eq latex={p.identity_latex} /></div>{p.show_first ? <><Minis items={p.show_first.examples} done={done} /><Disclosure label="When you need it"><Prose text={p.when_needed} /></Disclosure></> : <Prose text={p.when_needed} />}</div> },
    { label: 'Keep it safe', node: <Note tone="good">{p.quick_check}</Note> },
  ],

  rules: (p, { done }) => [
    { label: 'Four rules', node: p.show_first ? <SlipRules items={p.show_first.rules} /> : <Rules items={p.core_rules} /> },
    { label: 'See it, do it', node: p.show_first ? <SeeDo items={p.show_first.reflexes} done={done} /> : <Reflexes items={p.instant_triggers} /> },
  ],

  formulas: (list, { done }) => list.map((f) => ({ label: <T plain>{f.name}</T>, node: <FormulaCard f={f} done={done} /> })),

  type({ form, spot, ids, pictures, template }, { data, done }) {
    // the general flow repeats what the solved question already shows, so only real pictures follow it
    if (form.show_first) return [...showBeats(form.show_first, { ids, done }), ...pictureBeats(pictures.filter((id) => !isFlow(data.visuals[id])), data)];
    const pics = pictures.map((id) => data.visuals[id]);
    const flow = isFlow(pics[0]);
    const seen = pictureBeats(pictures, data);
    const beats = [{
      label: 'How to spot it',
      node: (
        <div className="mx-stack">
          <Prose text={spot} className="is-lead" />
          {spot !== form.what_you_see && <Disclosure label="More ways it can look"><Prose text={form.what_you_see} /></Disclosure>}
        </div>
      ),
    }, ...seen.slice(0, 1)];
    beats.push({
      label: flow ? 'What to write in the exam' : 'Your moves',
      node: (
        <div className="mx-stack">
          <Note label="First move" tone="accent">{form.instant_first_move}</Note>
          {template && <Moves items={template.skeleton_steps} />}
          {template && <Note label="The common slip" tone="warn">{template.common_slip}</Note>}
          <FormulaChips ids={ids} />
        </div>
      ),
    });
    return [...beats, ...seen.slice(1)];
  },

  save: ({ rescue, slips, habits }) =>
    rescue
      ? [{ label: null, node: <Rescue items={rescue} /> }]
      : [{ label: 'Five slips examiners look for', node: slips.every((d) => d.show_first) ? <SlipTicks items={slips.map((d) => ({ slip: d.show_first, cost: lost(d.penalty) }))} /> : <Slips items={slips} /> }, ...(habits.length ? [{ label: 'Three habits that never lose a mark', node: <Rules items={habits} /> }] : [])],

  choose: (d, { data }) => {
    const ids = [...new Set(d.branch_options.map((b) => b.choose_form_id))];
    return [...d.branch_options.map((b, i) => ({
      label: `Clue ${i + 1} of ${d.branch_options.length}`,
      node: <Pick clue={b.condition} show={b.show_first} why={b.why_this_wins} answer={b.choose_form_id} options={shuffled(ids, `${d.id}${i}`).map((id) => ({ id, text: data.forms[id]?.pattern_name || id }))} />,
    })), ...(d.pictures || []).map((id) => ({ label: <T plain>{data.visuals[id].title}</T>, node: <Picture visual={data.visuals[id]} /> }))];
  },

  method: ({ method: m, form, pictures }, { data, done }) => {
    const show = m.show_first || form?.show_first;
    if (show) return [...showBeats(show, { ids: m.formula_ids, done }), ...pictureBeats(pictures.filter((id) => !isFlow(data.visuals[id])), data)];
    const seen = pictureBeats(pictures, data);
    return [
      ...(form ? [{ label: 'When to use it', node: <Prose text={form.what_you_see} className="is-lead" /> }] : []),
      ...seen.slice(0, 1),
      {
        label: 'The moves, in order',
        node: (
          <div className="mx-stack">
            <Moves items={m.move_sequence} />
            <Note label="The common slip" tone="warn">{m.common_slip}</Note>
            <FormulaChips ids={m.formula_ids} />
          </div>
        ),
      },
      ...seen.slice(1),
    ];
  },

  case: (c, { data }) => [
    { label: 'Read the case', node: <div className="mx-stack"><Prose text={c.scenario_setup} className="is-lead" /><FormulaChips ids={c.formula_ids} /></div> },
    ...c.solved_sub_questions.map((q) => {
      const v = data.visuals[short(q.visual_ref)];
      return {
        label: q.is_or_choice || /^OR/.test(q.sub_id) ? 'Or answer this one instead' : `Part ${q.sub_id}`,
        node: (
          <div className="mx-stack">
            <Ask latex={q.question_latex} />
            <SelfSheet steps={q.steps} total={q.cbse_marks} answer={q.direct_board_answer_latex} />
            {v && <Disclosure label="See the idea behind it"><Picture visual={v} /></Disclosure>}
          </div>
        ),
      };
    }),
  ],

  trap: (t, { data, done }) => {
    const v = data.visuals[short(t.visual_ref)];
    const s = t.show_first;
    if (s) return [
      { label: 'Your turn first', node: <TrapFirst s={s} /> },
      {
        label: 'Now try its twin',
        node: (
          <div className="mx-stack">
            <Mini e={s.twin} done={done} />
            {v && !isFlow(v) && <Disclosure label="See it on a picture"><Picture visual={v} /></Disclosure>}
            {t.ar_option_note && <Disclosure label="If it comes as Assertion-Reason"><Prose text={t.ar_option_note} /></Disclosure>}
          </div>
        ),
      },
    ];
    return [
      {
        label: 'Your turn first',
        node: (
          <div className="mx-stack">
            <Prose text={t.trap_question} className="is-lead" />
            <Reveal prompt="I have my answer">
              <div className="mx-versus">
                <div className="is-no"><Label tone="bad">What most write</Label><Prose text={t.wrong_instinct} /></div>
                <div className="is-yes"><Label tone="good">Correct answer</Label><Prose text={t.exact_answer} /></div>
              </div>
            </Reveal>
          </div>
        ),
      },
      {
        label: 'The safe way to think',
        node: (
          <div className="mx-stack">
            <Prose text={t.right_logic} />
            {t.ar_option_note && <Disclosure label="If it comes as Assertion-Reason"><Prose text={t.ar_option_note} /></Disclosure>}
            {v && <Disclosure label="See it on a picture"><Picture visual={v} /></Disclosure>}
          </div>
        ),
      },
    ];
  },

  twists: (list, { data, done }) =>
    list.map((t, i) => {
      const v = data.visuals[short(t.visual_ref)];
      if (t.show_first) return {
        label: `Twist ${i + 1}`,
        node: (
          <div className="mx-stack">
            <Twist s={t.show_first} done={done} />
            {v && !isFlow(v) && <Disclosure label="See it on a picture"><Picture visual={v} /></Disclosure>}
            <Disclosure label="Where it is in the book"><div className="mx-stack"><p className="mx-soft">{bookPlace(t.source_location)}</p><Prose text={t.twist_summary} /></div></Disclosure>
          </div>
        ),
      };
      return {
        label: `Twist ${i + 1}`,
        node: (
          <div className="mx-stack">
            <Prose text={t.twist_summary} className="is-lead" />
            <Ask latex={t.board_example_latex} />
            <p className="mx-soft">{bookPlace(t.source_location)}</p>
            <Reveal prompt="Plan your first move, then check">
              <Note label="The move" tone="accent">{t.kill_move}</Note>
              <div className="mx-final"><Label tone="good">Answer</Label><Eq latex={t.exact_answer_latex} /></div>
              {v && <Disclosure label="See it on a picture"><Picture visual={v} /></Disclosure>}
            </Reveal>
          </div>
        ),
      };
    }),

  race: (r, { data }) => {
    const v = data.visuals[short(r.visual_ref)];
    const s = r.show_first;
    return [
      { label: 'Same answer, two routes', node: <div className="mx-stack">{r.source && <p className="mx-soft">Asked in {r.source.replace(/\s*\/\s*/g, ', ')}</p>}{s && <Line latex={s.question_latex} className="is-big" />}<Race slow={s?.slow_latex || r.slow_brute_force} fast={s?.fast_latex || r.fast_cbse_legal_route} /></div> },
      { label: 'When you may use it', node: <div className="mx-stack">{!s && <Note label="What you gain" tone="good">{r.time_saved}</Note>}<Note label="Safe in the board exam when">{s?.safe || r.when_safe_to_use}</Note></div> },
      ...(v && !(s && isFlow(v)) ? pictureBeats([short(r.visual_ref)], data) : []),
    ];
  },

  checks: (list) =>
    list.map((c, i) => c.show_first ? { label: <T plain>{c.show_first.name}</T>, node: <TestIt s={c.show_first} /> } : ({
      label: `Check ${i + 1}`,
      node: (
        <div className="mx-stack">
          <Prose text={c.when_to_run} className="is-soft" />
          <Prose text={c.check_procedure} className="is-lead" />
          <Note label="If it fails" tone="warn">{c.red_flag_if_failed}</Note>
        </div>
      ),
    })),

  recap: ({ mode, items }, { data }) => [{ label: null, node: <Recap mode={mode} items={items} data={data} /> }],
};

function Pick({ clue, show, options, answer, why }) {
  const [state, setState] = useState(null);
  return (
    <div className="mx-stack">
      {show ? <Line latex={show.question_latex} className="is-big" /> : <Prose text={clue} className="is-lead" />}
      <Choices options={options} answer={answer} onPick={(right) => setState(right)} />
      {state !== null && <div role="status"><Note label={state ? 'Yes' : 'Not this time'} tone={state ? 'good' : ''}>{show ? <div className="mx-first"><Prose text={show.tip} /><Label>First line</Label><Lines list={show.first_latex} /></div> : why}</Note></div>}
    </div>
  );
}

function Recap({ mode, items, data }) {
  return (
    <ol className={`mx-recap is-${mode}`}>
      {items.map((raw, i) => {
        if (mode === 'traps') {
          const m = /^(.*?)\s*\(([^()]*mark[^()]*)\)\.?$/s.exec(raw);
          const s = data.quick.show_first?.traps?.[i];
          if (s) return <li key={i}><Slip slip={s} />{m && <p className="mx-lost"><Minus size={14} aria-hidden="true" /> {m[2]}</p>}</li>;
          return <li key={i}><Prose text={m ? `${m[1]}.` : raw} />{m && <p className="mx-lost"><Minus size={14} aria-hidden="true" /> {m[2]}</p>}</li>;
        }
        if (mode === 'formulas') {
          const ids = [...raw.matchAll(/\uE002(F\d+)\uE003/g)].map((m) => m[1]).filter((id) => data.formulas[id]);
          const tip = /\(((?:[^()$]|\$[^$]*\$)*)\)\.?$/.exec(raw)?.[1];
          return (
            <li key={i}>
              <h3><T plain>{ids.map((id, k) => (k ? data.formulas[id].name.replace(/^One/, 'one') : data.formulas[id].name)).join(' and ')}</T></h3>
              {ids.map((id) => <Eq key={id} latex={statements(data.formulas[id].formula_latex).slice(0, 1).map((s) => (s.left ? `${s.left} = ${s.right}` : s.right))[0]} />)}
              {tip && !/^P/.test(tip) && <p className="mx-soft"><T>{`${tip[0].toUpperCase()}${tip.slice(1).replace(/[.!]+$/, '')}.`}</T></p>}
            </li>
          );
        }
        const m = /^FORM\d+:\s*(.*?):\s(.*?)\s*\(([^()]*mark[^()]*)\)\.?$/s.exec(raw);
        if (!m) return <li key={i}><Prose text={raw.replace(/^FORM\d+:\s*/, '')} /></li>;
        const n = m[3].match(/\d/g) || [];
        const q = data.forms[/^FORM\d+/.exec(raw)[0]]?.show_first?.pair.question_latex;
        return <li key={i}><h3><T plain>{m[1]}</T></h3>{q && <Line latex={q} />}<Prose text={`${m[2][0] === '$' ? m[2] : m[2][0].toUpperCase() + m[2].slice(1)}.`} /><p className="mx-soft">Comes for {n.length > 1 ? `${n.slice(0, -1).join(', ')} or ${n[n.length - 1]}` : n[0]} marks</p></li>;
      })}
    </ol>
  );
}

export { Tex };
