/**
 * "Show first" pages for physics: a real question comes before any rule, every move sits beside the line
 * it makes, and the picture moves. Each piece reads the additive `show_first` object in the chapter file;
 * chapters without it keep the older layout in PhysicsStepView.
 */
import React, { useEffect, useId, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, Check, ChevronDown, Plus, RotateCcw, X } from 'lucide-react';
import { Fit, Tex } from '../chemistry/ChemBits';
import { turns } from '../lesson/turns';
import PhysicsGraphPlot from './PhysicsGraphPlot';
import Live from './live';
import { paint } from './live/kit';
import { boardForms, derivationStepVisuals, diagramMaxStep, markerNotes, visualIds } from './physicsSchema';
import './physicsShow.css';
import { BoardExample, Figure, MathLine, NumberedSteps, PhysicsText, Prose, Visual, firstVisual, latexToMixed } from './PhysicsBits';

const EASE = [0.22, 1, 0.36, 1];

/* ── Lines ────────────────────────────────────────────────────────────── */

export function Line({ latex, className = '' }) {
  const parts = turns(latex);
  return (
    <Fit as="span" least={0.55} className={`ps-ln ${className}`}>
      {parts.map((p, i) => <span key={i} className={`ps-turn ${/\\quad\s*$/.test(p) ? 'is-gap' : ''}`}><Tex display>{`${i ? '{}' : ''}${paint(p.replace(/\\\s*$/, ''))}`}</Tex></span>)}
    </Fit>
  );
}

/** Board lines are sometimes a sentence with maths in it. Those are set as words, not as one long formula. */
const isSentence = (latex) => /^\s*\\text\{[^}]{4,}/.test(latex) || (latex.match(/\\text\{[^}]*\}/g) || []).some((t) => t.length > 34);
const Written = ({ latex }) => (isSentence(latex) ? <p className="ps-say"><PhysicsText text={latexToMixed(latex).mixed} /></p> : <Line latex={latex} />);

/** "(a) … \quad (b) …" becomes one line for each part. */
function Answer({ latex }) {
  const parts = latex.split(/[,;]?\s*\\q?quad\s*(?=(?:\\text\{\s*)?\([a-z]\))/);
  if (parts.length < 2) return <Written latex={latex} />;
  return parts.map((p) => <Line key={p} latex={p} />);
}

const INK = { hidden: { clipPath: 'inset(-8px 100% -8px 0)' }, shown: { clipPath: 'inset(-8px 0% -8px 0)' } };
function Ink({ still, delay = 0, children }) {
  const reduce = useReducedMotion();
  return <motion.div className="ps-ink" variants={INK} initial={still || reduce ? false : 'hidden'} animate="shown" transition={{ duration: 0.6, delay, ease: [0.4, 0.1, 0.3, 1] }}>{children}</motion.div>;
}

const Ask = ({ text, small = false }) => <p className={`ps-ask ${small ? 'is-small' : ''}`}><PhysicsText text={text} /></p>;
const Words = ({ children }) => <p className="ps-words"><PhysicsText text={children} /></p>;

export function More({ label, children, startOpen = false }) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(startOpen);
  const id = useId();
  return (
    <div className={`ps-more ${open ? 'is-open' : ''}`}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}><span>{label}</span><ChevronDown size={17} aria-hidden="true" /></button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={id} className="ps-more-body" initial={reduce ? false : { height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={reduce ? { opacity: 0 } : { height: 0, opacity: 0 }} transition={{ duration: 0.26, ease: EASE }}>
            <div className="ps-stack">{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Working: what you do, beside the line it makes ───────────────────── */

/** Short working. One tap writes every line, one after another. */
export function Steps({ lines, done, prompt = 'Try it, then see the working' }) {
  const [open, setOpen] = useState(done);
  const tapped = useRef(false);
  if (!open) return <button type="button" className="ps-btn" onClick={() => { tapped.current = true; setOpen(true); }}>{prompt} <ArrowDown size={16} aria-hidden="true" /></button>;
  return (
    <ol className="ps-rows">
      {lines.map((l, i) => (
        <li key={i}>
          <span className="ps-do">{l.do}</span>
          <Ink still={!tapped.current} delay={i * 0.45}><Written latex={l.latex} /></Ink>
        </li>
      ))}
    </ol>
  );
}

const marks = (n) => (n ? <span className="ps-marks">{n === 0.5 ? '½' : String(n).replace('.5', '½')} mark{n > 1 ? 's' : ''}</span> : null);

function Row({ s, on, still, next }) {
  const [why, setWhy] = useState(false);
  const reason = [s.why_this_step, s.dont_miss_note].filter(Boolean);
  return (
    <li className={on ? '' : next ? 'is-next' : 'is-later'}>
      <span className="ps-do">{s.do}{on && marks(s.cbse_marks)}</span>
      <div className="ps-did">
        {on && <Ink still={still}><Written latex={s.board_exam_step_latex} /></Ink>}
        {on && reason.length > 0 && (
          <>
            <button type="button" className="ps-why" aria-expanded={why} onClick={() => setWhy(!why)}><Plus size={14} aria-hidden="true" /> Why</button>
            {why && reason.map((t, i) => <Words key={i}>{t}</Words>)}
          </>
        )}
      </div>
    </li>
  );
}

/** Long working, one tap per line. The figure stays in view and grows with it. */
export function Build({ steps, figure, done }) {
  const reduce = useReducedMotion();
  const [upto, setUpto] = useState(done ? steps.length : 0);
  const tapped = useRef(false);
  const list = useRef(null);
  const full = upto >= steps.length;
  useEffect(() => {
    if (!tapped.current) return undefined;
    const t = setTimeout(() => {
      const row = list.current?.children[Math.max(0, upto - 1)]?.getBoundingClientRect();
      const box = list.current?.parentElement?.getBoundingClientRect();
      if (!row || !box) return;
      const fig = list.current.previousElementSibling?.getBoundingClientRect();
      const top = fig && fig.left < row.right ? fig.bottom : 60; // beside the lines on a PC, above them on a phone
      const by = Math.min(box.bottom - (window.innerHeight - 110), row.top - Math.max(130, top + 12));
      if (by > 4) window.scrollBy({ top: by, behavior: reduce ? 'auto' : 'smooth' });
    }, reduce ? 40 : 300);
    return () => clearTimeout(t);
  }, [upto, reduce]);
  return (
    <div className={`ps-build ${figure ? 'has-figure' : ''}`}>
      {figure && <div className="ps-build-fig">{figure(Math.max(0, upto - 1), upto)}</div>}
      <ol className="ps-rows" ref={list}>{steps.map((s, i) => <Row key={i} s={s} on={i < upto} next={i === upto} still={!tapped.current} />)}</ol>
      {!full && <button type="button" className="ps-btn" onClick={() => { tapped.current = true; setUpto(upto + 1); }}>{upto ? 'Next line' : 'Write the first line'} <ArrowDown size={16} aria-hidden="true" /></button>}
    </div>
  );
}

const Cases = ({ rows, label }) => (
  <dl className="ps-cases" aria-label={label}>{rows.map((r, i) => <div key={i}><dt><Line latex={r.if_latex} /></dt><dd><Line latex={r.then_latex} /></dd></div>)}</dl>
);
const Rule = ({ latex }) => (
  <div className="ps-rule">
    <span className="ps-label">The rule</span>
    {[].concat(latex).map((l, i) => {
      const parts = l.split(/\\q?quad(?![a-z])/);
      return parts.length < 2 ? <Line key={i} latex={l} className="is-big" /> : <div key={i} className="ps-rule-row">{parts.map((p) => <Line key={p} latex={p} className="is-big" />)}</div>;
    })}
  </div>
);

const Board = ({ children, title = 'Write this in the exam' }) => <div className="ps-board"><span className="ps-label">{title}</span>{children}</div>;
const Slip = ({ wrong, right }) => (
  <div className="ps-slip">
    <div className="is-no"><X size={18} strokeWidth={2.6} aria-label="Wrong" /><span>{[].concat(wrong).map((l, i) => <Line key={i} latex={l} />)}</span></div>
    <div className="is-yes"><Check size={18} strokeWidth={2.6} aria-label="Right" /><span>{[].concat(right).map((l, i) => <Line key={i} latex={l} />)}</span></div>
  </div>
);

/** The moving picture if the file names one, else the drawn figure; `live: null` means none here. */
function pictureOf(item, graphMap) {
  const { live } = item.show_first || {};
  if (live) return <Live name={live} />;
  if (live === null) return null;
  const id = firstVisual(visualIds(item)) || visualIds(item).find((v) => graphMap[v]);
  return id ? <Visual id={id} graphMap={graphMap} /> : null;
}

/** Question, picture, working: one under the other on a phone; on a PC the picture stays in view on the right. */
function Side({ ask, fig, children }) {
  if (!fig) return <div className="ps-stack">{ask}{children}</div>;
  return (
    <div className="ps-side">
      {ask && <div className="ps-stack ps-side-ask">{ask}</div>}
      <div className="ps-side-fig">{fig}</div>
      {children && <div className="ps-stack ps-side-rest">{children}</div>}
    </div>
  );
}

/* ── Choosing ─────────────────────────────────────────────────────────── */

/** One question, a few answers. The first tap decides; then the line that proves it appears. */
function Choice({ options, pick, done, label, children }) {
  const [got, setGot] = useState(done ? pick : null);
  const open = got !== null;
  return (
    <>
      <div className={`ps-options ${options.length === 4 ? 'is-four' : ''}`} role="group" aria-label={label}>
        {options.map((o, i) => {
          const state = !open ? '' : i === pick ? 'is-right' : i === got ? 'is-wrong' : 'is-off';
          return (
            <button key={i} type="button" className={state} disabled={open} onClick={() => setGot(i)}>
              {typeof o === 'string' ? <Tex>{paint(o)}</Tex> : o.text}
              {state === 'is-right' && <Check size={16} strokeWidth={2.8} aria-label="Right answer" />}
              {state === 'is-wrong' && <X size={16} strokeWidth={2.8} aria-label="Your answer" />}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">{open && children(got === pick, done)}</div>
    </>
  );
}

function Quiz({ s, done }) {
  return (
    <div className="ps-stack">
      <Ask text={s.ask} small />
      <ol className="ps-quiz">
        {s.items.map((it, i) => (
          <li key={i}>
            <p className="ps-quiz-q"><PhysicsText text={it.question} /></p>
            <Choice options={s.options_latex} pick={it.pick} done={done} label={`Answers for question ${i + 1}`}>
              {(_, still) => <div className="ps-proof"><Ink still={still}><Line latex={it.line_latex} /></Ink>{it.note && <Words>{it.note}</Words>}</div>}
            </Choice>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Words the student must reproduce exactly, with the ones that earn the mark picked out. */
function KeyWords({ text, keys }) {
  const parts = [];
  let rest = String(text);
  keys.forEach((k) => {
    const i = rest.indexOf(k);
    if (i < 0) return;
    parts.push(rest.slice(0, i), { k });
    rest = rest.slice(i + k.length);
  });
  parts.push(rest);
  return <p className="ps-exact">{parts.map((p, i) => (typeof p === 'string' ? <PhysicsText key={i} text={p} /> : <mark key={i}>{p.k}</mark>))}</p>;
}

/** Watch it being drawn again. */
function DrawnFigure({ id }) {
  const [n, setN] = useState(0);
  return (
    <div className="ps-drawn">
      <Figure key={n} id={id} />
      <button type="button" className="ps-quiet" onClick={() => setN(n + 1)}><RotateCcw size={15} aria-hidden="true" /> Draw it again</button>
    </div>
  );
}

const sentences = (t) => String(t || '').split(/(?<=[a-z)°$])\.\s+(?=[A-Z$])/).map((x) => x.replace(/\.$/, ''));
const Ticks = ({ items }) => <ul className="ps-ticks">{items.filter(Boolean).map((t, i) => <li key={i}><PhysicsText text={t} /></li>)}</ul>;

/** Recall: say the formula, then turn it over. */
function Recall({ items, formulaMap, done }) {
  const [open, setOpen] = useState(done ? items.map((_, i) => i) : []);
  return (
    <ul className="ps-recall">
      {items.map((it, i) => {
        const on = open.includes(i);
        const f = formulaMap[it.id || it.formula_id];
        return (
          <li key={i}>
            <button type="button" aria-expanded={on} onClick={() => setOpen(on ? open.filter((x) => x !== i) : [...open, i])}>
              <span className="ps-recall-n"><PhysicsText text={f?.show_first?.name || it.name || f?.title} /></span>
              {on ? <Ink still={done}><Line latex={f?.show_first?.rule_latex || it.latex || it.formula_latex} className="is-big" /></Ink> : <em>Write it, then tap</em>}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

/* ── One builder per kind of step ─────────────────────────────────────── */

/** Sentence case for headings that arrive in Title Case. Names and symbols keep their capitals. */
const NAMES = /^(Coulomb|Gauss|Gaussian|NCERT|SI|Faraday|Newton)/;
const plain = (t) => String(t || '').split(' ').map((w, i) => (i === 0 || NAMES.test(w) || !/^\(?[A-Z][a-z]{1,}/.test(w) ? w : w.toLowerCase())).join(' ');

const all = (list) => Array.isArray(list) && list.length > 0 && list.every((x) => x?.show_first);

const BUILD = {
  definitions: ({ definitions }, { gm, done }) => all(definitions) && definitions.map((d) => ({
    key: d.id, label: plain(d.term),
    node: (
      <Side ask={<Ask text={d.show_first.ask} />} fig={pictureOf(d, gm)}>
        <Steps lines={d.show_first.lines} done={done} />
        <Board title="Write it word for word"><KeyWords text={d.verbatim_1m_definition} keys={d.show_first.keys} /></Board>
      </Side>
    ),
  })),

  decoder: ({ cues }, { gm, done }) => all(cues) && cues.map((c) => ({
    key: c.id, label: c.show_first.name,
    node: (
      <Side
        ask={(
          <>
            <Ask text={c.data_example?.question || c.data_example?.question_latex || c.when_question_says} />
            <p className="ps-cues"><span className="ps-label">Words to spot</span>{c.show_first.cues.map((w) => <b key={w}>{w}</b>)}</p>
          </>
        )}
        fig={pictureOf(c, gm)}
      >
        <Steps lines={c.show_first.moves} done={done} />
      </Side>
    ),
  })),

  formulas: ({ formulas }, { gm, done }) => all(formulas) && formulas.map((f) => {
    const s = f.show_first;
    const forms = boardForms(f);
    return {
      key: f.id, label: s.name,
      node: (
        <Side ask={<Ask text={s.ask} />} fig={pictureOf(f, gm)}>
          <Steps lines={s.lines} done={done} />
          <Rule latex={s.rule_latex} />
          <Cases rows={s.cases} label="What changes" />
          <div>
            <More label="Symbols, units and full form">
              <dl className="ps-symbols">{(f.symbols_table || []).map((r, i) => <div key={i}><dt><Tex>{r.sym}</Tex></dt><dd><PhysicsText text={r.means} />{r.unit && r.unit !== 'dimensionless' && <em>{r.unit}</em>}</dd></div>)}</dl>
              {forms.map((x, i) => <div key={i} className="ps-form">{x.label && <span className="ps-label"><PhysicsText text={x.label} /></span>}<MathLine latex={x.formula_latex} /></div>)}
              {f.sign_rule && <Words>{f.sign_rule}</Words>}
            </More>
            {f.board_example && <More label="Try a board question"><BoardExample example={f.board_example} title="Board question" /></More>}
          </div>
        </Side>
      ),
    };
  }),

  derivation: ({ derivation: d }, { gm, done }) => {
    if (!d?.show_first) return null;
    const refs = visualIds(d).filter((r) => !/GRF/i.test(r));
    const base = firstVisual(refs);
    const start = base && diagramMaxStep(base) > 0 && d.steps.some((s) => s.step_visual_ref === base) ? `${base}@0` : base;
    // where the figure stands on each line: the last change made to it so far
    let now = start;
    const seen = derivationStepVisuals(d.steps, start, { allowGraphs: /graph|plot|sketch/i.test(d.board_question_asked || '') }).map((v) => { now = v || now; return now; });
    return [
      {
        key: 'ask', label: 'How the board asks it',
        node: (
          <div className="ps-stack">
            <Ask text={d.board_question_asked} />
            <div>
              {(d.assumptions || []).length > 0 && <More label="What we assume"><Ticks items={d.assumptions} /></More>}
              {(d.diagram_checklist || []).length > 0 && <More label="What your diagram must show"><Ticks items={d.diagram_checklist} /></More>}
            </div>
          </div>
        ),
      },
      { key: 'build', label: 'Write it, one line at a time', node: <Build steps={d.steps} done={done} figure={start ? (i, on) => <Visual id={on ? seen[i] : start} graphMap={gm} /> : null} /> },
      {
        key: 'end', label: 'Box this',
        node: (
          <div className="ps-stack">
            <div className="ps-box"><Line latex={d.final_box?.formula_latex || ''} className="is-big" />{d.final_box?.si_unit && <p className="ps-words">Unit: {d.final_box.si_unit}</p>}</div>
            {d.final_box?.direction_or_condition && <Words>{d.final_box.direction_or_condition}</Words>}
            <div>
              <More label="Where marks are lost"><Ticks items={[...(d.mistakes_to_avoid || []), ...[].concat(d.where_marks_drop || [])]} /></More>
              {(d.exam_tips || []).length > 0 && <More label="Exam tips"><Ticks items={d.exam_tips} /></More>}
            </div>
          </div>
        ),
      },
    ];
  },

  graph: ({ graph: g }) => {
    if (!g?.show_first) return null;
    const notes = [...(g.key_points || []), ...(g.exam_takeaways || []), ...markerNotes(g)];
    return [
      {
        key: 'shape', label: 'Read the graph',
        node: (
          <Side fig={<div className="ps-graph"><PhysicsGraphPlot graph={g} /></div>}>
            <Cases rows={g.show_first.reads} label="Values to read off" />
            <More label="Slope, shape and what to mark on your sketch"><Ticks items={[g.simple_shape || g.curvature_note, g.slope_in_simple_words || g.slope_represents, g.area_or_intercept_represents, ...notes]} /></More>
          </Side>
        ),
      },
      ...(g.board_question_example ? [{ key: 'board', label: 'As a board question', node: <BoardExample example={g.board_question_example} title="Board question" /> }] : []),
    ];
  },

  diagrams: ({ diagrams }, { showing }) => showing && (diagrams || []).map((d) => ({
    key: d.id, label: plain(d.title),
    node: <Side fig={<DrawnFigure id={d.id} />}><Board title="To get full marks"><Ticks items={sentences(d.exam_drawing_rule)} /></Board></Side>,
  })),

  example: ({ example: x }, { gm, done }) => {
    if (!x?.show_first) return null;
    const spec = [].concat(x.example_svg_spec || [])[0];
    const id = firstVisual([spec?.id, spec?.svg_id, ...visualIds(x)].filter(Boolean));
    const given = (x.given_extracted || []).filter(Boolean);
    return [
      {
        key: 'ask', label: 'The question',
        node: (
          <Side
            ask={<><Ask text={x.problem_statement_latex} /><p className="ps-worth">{x.cbse_marks} marks{x.source_tag ? `, ${x.source_tag}` : ''}</p></>}
            fig={x.show_first.live ? <Live name={x.show_first.live} /> : id ? <Visual id={id} graphMap={gm} /> : null}
          >
            {given.length > 0 && <div className="ps-given"><span className="ps-label">Given</span>{given.map((g, i) => <span key={i}>{/\\/.test(g) && !/\$/.test(g) ? <Tex>{g}</Tex> : <PhysicsText text={g} />}</span>)}</div>}
          </Side>
        ),
      },
      { key: 'solve', label: 'Solve it, one line at a time', node: <Build steps={x.steps} done={done} /> },
      {
        key: 'end', label: 'Answer',
        node: (
          <div className="ps-stack">
            {x.final_answer_latex && <div className="ps-box"><Answer latex={x.final_answer_latex} /></div>}
            {x.common_slip && <Board title="The common slip"><Words>{x.common_slip}</Words></Board>}
          </div>
        ),
      },
    ];
  },

  decision: ({ decision: d }, { gm, done }) => d?.show_first && [
    { key: 'quiz', label: 'You pick', node: <Quiz s={d.show_first} done={done} /> },
    {
      key: 'why', label: 'How to tell them apart',
      node: (
        <Side fig={pictureOf(d, gm)}>
          <ul className="ps-branches">
            {(d.branches || []).map((b, i) => (
              <li key={i}>
                <span className="ps-label"><PhysicsText text={plain(b.label)} /></span>
                <MathLine latex={b.use_formula_latex || b.use_full_formula_latex} />
                {b.why_this_one && <Words>{b.why_this_one}</Words>}
              </li>
            ))}
          </ul>
        </Side>
      ),
    },
  ],

  reasons: ({ pairs }, { gm, done }) => all(pairs) && pairs.map((p, i) => ({
    key: p.id, label: `Question ${i + 1}`,
    node: (
      <Side ask={<Ask text={p.question} />} fig={pictureOf(p, gm)}>
        <Steps lines={p.show_first.chain} done={done} prompt="Think of your answer, then check" />
        <More label="Write this in the exam" startOpen={done}>
          <ol className="ps-points">{(p.board_answer_points || []).map((b, k) => <li key={k}><span><PhysicsText text={b.point_text} /></span>{marks(b.cbse_marks)}</li>)}</ol>
        </More>
      </Side>
    ),
  })),

  case: ({ caseStudy: c }, { gm, done }) => c?.show_first && [
    { key: 'setup', label: 'The situation', node: <Side ask={<Ask text={c.scenario_setup} small />} fig={pictureOf(c, gm)} /> },
    ...(c.solved_sub_questions || []).map((q, i) => ({
      key: `q${i}`, label: `Part ${i + 1}`,
      node: (
        <div className="ps-stack">
          <Ask text={q.question} />
          {q.show_first ? <Steps lines={q.show_first.lines} done={done} /> : <NumberedSteps steps={q.steps} />}
          <More label="The board answer in words"><Prose text={q.direct_board_answer} /></More>
        </div>
      ),
    })),
  ],

  landmine: ({ landmine: m }, { gm, done }) => {
    const s = m?.show_first;
    if (!s) return null;
    // the right line is second on even-numbered traps, so its place gives nothing away
    const second = Number(/\d+$/.exec(m.id)?.[0] || 0) % 2 === 0;
    const [r, w] = [{ text: <Tex>{paint(s.right_latex[0])}</Tex> }, { text: <Tex>{paint(s.wrong_latex[0])}</Tex> }];
    return [
      {
        key: 'trap', label: 'Which line is right?',
        node: (
          <div className="ps-stack ps-wide">
            <Ask text={s.ask} />
            <Choice options={second ? [w, r] : [r, w]} pick={second ? 1 : 0} done={done} label="Two answers">
              {(ok) => <div className="ps-stack"><p className="ps-verdict">{ok ? 'Right. Here is why.' : 'That is the trap. Here is the way out.'}</p><Steps lines={s.lines} done /></div>}
            </Choice>
          </div>
        ),
      },
      { key: 'rule', label: 'Never slip here again', node: <Side fig={pictureOf(m, gm)}><Rule latex={s.rule_latex} />{m.simple_explanation && <More label="Why students slip here"><Words>{m.simple_explanation}</Words></More>}</Side> },
    ];
  },

  goldmine: ({ goldmines }, { gm, done }) => all(goldmines) && goldmines.map((g, i) => ({
    key: g.id, label: `True or false? ${i + 1} of ${goldmines.length}`,
    node: (
      <div className="ps-stack">
        <Ask text={g.show_first.claim} />
        <Choice options={[{ text: 'True' }, { text: 'False' }]} pick={g.show_first.truth ? 0 : 1} done={done} label="True or false">
          {(_, still) => <Side ask={<Steps lines={g.show_first.lines} done key={still ? 's' : 'n'} />} fig={pictureOf(g, gm)}>{g.exact_board_answer && <More label="The exact board answer"><Prose text={g.exact_board_answer} /></More>}</Side>}
        </Choice>
      </div>
    ),
  })),

  scaling: ({ twists }, { gm, done }) => all(twists) && twists.map((t, i) => ({
    key: t.id, label: `Twist ${i + 1}`,
    node: (
      <div className="ps-stack">
        <Ask text={t.show_first.ask} />
        <Choice options={t.show_first.guesses_latex} pick={t.show_first.pick} done={done} label="Your guess">
          {() => <Side ask={<Steps lines={t.show_first.lines} done />} fig={pictureOf(t, gm)} />}
        </Choice>
      </div>
    ),
  })),

  conversion: ({ conversion: c }, { done }) => {
    if (!c?.show_first) return null;
    const [a, b] = [c.before_graph_spec, c.after_graph_spec];
    const drawable = (g) => g && (g.curves?.length || g.math_js_expr || g.sample_points?.length);
    return [
      { key: 'idea', label: 'Change the axis', node: <Steps lines={c.show_first.lines} done={done} prompt="See the change, line by line" /> },
      { key: 'graphs', label: 'The curve becomes a line', node: <div className="ps-two">{[a, b].filter(drawable).map((g, i) => <div key={i} className="ps-graph"><span className="ps-label">{i ? 'After' : 'Before'}</span><PhysicsGraphPlot graph={g} compact /></div>)}</div> },
      ...(c.board_question_example ? [{ key: 'board', label: 'As a board question', node: <BoardExample example={c.board_question_example} title="Board question" /> }] : []),
    ];
  },

  recapFormulas: ({ items }, { fm, done, showing }) => showing && [{ key: 'list', label: 'Write each one from memory', node: <Recall items={items} formulaMap={fm} done={done} /> }],

  recapTraps: (_, { qr }) => qr?.show_first_traps && [{
    key: 'list', label: 'Wrong line, right line',
    node: <ol className="ps-traps">{qr.show_first_traps.map((t, i) => <li key={i}><h3>{t.name}</h3><Slip wrong={t.wrong_latex} right={t.right_latex} /></li>)}</ol>,
  }],
};

/** Angle table and sign rules on the first page. */
export const StripTriggers = ({ s }) => (
  <div className="ps-two">
    <dl className="ps-cases is-angles">{s.angles.map((r) => <div key={r.do}><dt>{r.do}</dt><dd><Line latex={r.latex} /></dd></div>)}</dl>
    <Cases rows={s.signs} label="Directions to remember" />
  </div>
);

/** Beats for a step whose content has `show_first`, or null to use the older layout. */
export function showBeats(step, data, done) {
  const make = BUILD[step.kind];
  const showing = Object.values(data.formulaMap || {}).some((f) => f.show_first);
  const beats = make?.(step.payload || {}, { gm: data.graphMap || {}, fm: data.formulaMap || {}, qr: data.qr, done, showing });
  return Array.isArray(beats) && beats.length ? beats : null;
}
