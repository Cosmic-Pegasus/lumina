import React, { useEffect, useMemo, useState } from 'react';
import { Help } from '../guided/Answers';
import { Bar, go } from '../guided/Lesson';
import { Parts, Step, openPart, swipes } from '../guided/Step';
import { Asked, Lines, figureOf } from './Asked';
import { answerPicture } from './answerPictures';
import { answersOf, marksOf, stepsOf, tidyMarks } from './askedText';
import { T } from './ChemBits';
import { useChapter } from './organic/Molecule';
import { organicAnswer } from './organic/answers';
import { marksText, typeset } from './chemText';
import { Rows, Say, Sub, chosen } from './Pieces';
import ChemScene, { hasScene } from './scenes';
import { Lamp } from './scenes/cells';
import './practice.css';

const GROUPS = [['1 mark', (m) => m <= 1], ['2 marks', (m) => m === 2], ['3 marks', (m) => m === 3], ['4 and 5 marks', (m) => m > 3]];
const TIME = { 2: 'About 4 minutes.', 3: 'About 6 minutes.', 4: 'About 8 minutes.', 5: 'About 10 minutes.' };
const blank = (s) => !s || /^(?:n\/?a|none)\.?$/i.test(String(s).trim());
const yearOf = (q) => (/^\d/.test(q.year) ? `CBSE ${q.year}` : String(q.year).replace('SQP', 'Sample paper'));
const RING = 'M30 9C18 2 5 8 5 20C5 32 17 37 27 32C37 27 38 13 27 7C23 5 18 5 14 8';

/* ── What has been answered, kept on this device: { questionId: { marks, pick } } ── */
const key = (id) => `lumina-chem-papers-${id}`;
function load(id) {
  try {
    const v = JSON.parse(localStorage.getItem(key(id)));
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  } catch {
    return {};
  }
}
function save(id, done) {
  try {
    localStorage.setItem(key(id), JSON.stringify(done));
  } catch {
    // storage blocked: the page still works, it just isn't remembered
  }
}

/** Words typed for symbols in the notes on what is asked most. */
const spell = (s) => typeset(s)
  .replace(/\(kappa\)/g, '$\\kappa$').replace(/\(Lambda_m\)/g, '$\\Lambda_m$')
  .replace(/\(?Delta_r G°\)?/g, '$\\Delta_rG^\\circ$').replace(/\(log K_c\)/g, '$\\log K_c$')
  .replace(/E°_cell/g, '$E^\\circ_{\\text{cell}}$').replace(/E_ext/g, '$E_{\\text{ext}}$');

/** The student marks a written answer. The number chosen is ringed by hand. */
const MarkIt = ({ total, got, onPick }) => (
  <div className="cp-mark" role="group" aria-label="Marks you would give yourself">
    <p>Compare it with yours. How many marks did you earn?</p>
    <div>
      {Array.from({ length: total + 1 }, (_, n) => (
        <button key={n} type="button" aria-pressed={got === n} aria-label={n ? marksText(n) : 'No marks'} onClick={() => onPick(n)}>
          {n}
          {got === n && <svg viewBox="0 0 40 40" aria-hidden="true"><path pathLength="1" d={RING} /></svg>}
        </button>
      ))}
    </div>
  </div>
);

const Work = ({ steps, upto, after }) => (
  <><ol className="gd-numbered cp-work">{steps.slice(0, upto).map((s, i) => <li key={i}><div className="gd-inked"><Lines text={s} /></div></li>)}</ol>{upto >= steps.length && after}</>
);

function partsOf(q) {
  const options = q.quiz_mode?.options ? Object.values(q.quiz_mode.options) : [];
  const right = q.quiz_mode?.correct_option_if_mcq?.toUpperCase();
  const a = q.board_style_answer || {};
  const { common_student_mistake: slip, trap_zone: trap } = q.examiner_intent_analysis || {};
  const steps = stepsOf(a.structured_answer);
  const [scene, card] = answerPicture(q) || [];
  const drawn = hasScene(scene) ? <ChemScene id={scene} card={card} /> : organicAnswer(q.question_id);
  const seen = drawn && <div className="cp-seen"><Help ask="See it in a picture">{drawn}</Help></div>;
  const working = steps.length ? { lines: steps, node: ({ upto }) => <Work steps={steps} upto={upto} after={seen} /> } : { node: <><Lines text={a.structured_answer} />{seen}</> };
  if (options.length) {
    return [
      chosen({ label: 'Choose one', ask: 'Choose one', options: options.map(typeset), right, after: !blank(slip) && <Sub title="The usual slip"><Say>{typeset(slip)}</Say></Sub> }),
      !blank(a.structured_answer) && { key: 'why', label: steps.length ? 'Why, step by step' : 'Why', ...working },
    ].filter(Boolean);
  }
  const marks = marksOf(a.stepwise_marking_scheme_breakdown);
  const lost = [!blank(slip) && ['Common slip', typeset(slip)], !blank(trap) && ['The trap', typeset(trap)]].filter(Boolean);
  return [
    { key: 'try', label: 'Try it on paper first', node: <p className="gd-read">{TIME[q.marks] || TIME[5]} Then check your answer one step at a time.</p> },
    { key: 'work', label: 'The board answer', ...working },
    { key: 'end', label: 'What to end with', marked: true, node: ({ got, mark }) => <>{!blank(a.final_answer_boxed) && <div className="gd-box ct-box cp-final">{answersOf(a.final_answer_boxed).map((x) => <p key={x}><T>{x}</T></p>)}</div>}<MarkIt total={q.marks} got={got} onPick={mark} /></> },
    !blank(a.stepwise_marking_scheme_breakdown) && { key: 'marks', label: 'How the marks are given', node: marks.length ? <Rows rows={marks.map(([n, each, what]) => [`${marksText(n)}${each ? ' each' : ''}`, typeset(what)])} /> : <Lines text={tidyMarks(a.stepwise_marking_scheme_breakdown)} /> },
    lost.length > 0 && { key: 'slip', label: 'Where marks are lost', node: <Rows rows={lost} /> },
  ].filter(Boolean);
}

/** Every question of the sheet as a bead on a wire. The wire is lit as far as the student has answered. */
function Map({ list, done, analysis, chapterId, onOpen, onClear }) {
  const total = list.reduce((t, q) => t + q.marks, 0);
  const got = list.reduce((t, q) => t + (done[q.question_id]?.marks || 0), 0);
  const tried = list.filter((q) => done[q.question_id]).length;
  const years = [...new Set(list.map((q) => /^\d{4}/.exec(q.year)?.[0]).filter(Boolean))].sort();
  const most = [['Asked again and again', analysis?.most_repeated_concepts], ['Worth extra practice', analysis?.high_probability_2026_focus]].filter(([, x]) => Array.isArray(x) && x.length);
  return (
    <article className="gd-wr cp-map">
      <header>
        <div>
          <h1>Practice</h1>
          <p className="gd-note-top">{list.length} questions{years.length > 1 ? `, with papers from ${years[0]} to ${years[years.length - 1]}` : ''}. Each comes with the answer the board wants.</p>
        </div>
        <div className="cp-score" role="status">
          {chapterId === 'electrochemistry' && <Lamp charge={got / total} />}
          <p>{tried ? <><b>{got}</b> of {total} marks so far, from {tried} question{tried > 1 ? 's' : ''}</> : chapterId === 'electrochemistry' ? 'Every mark you earn makes the lamp brighter.' : 'Your marks add up here.'}</p>
        </div>
      </header>
      {GROUPS.map(([name, test]) => {
        const own = list.map((q, i) => [q, i]).filter(([q]) => test(q.marks));
        return own.length > 0 && (
          <section key={name} className="cp-run">
            <h2>{name}</h2>
            <ol>
              {own.map(([q, i], k) => {
                const d = done[q.question_id];
                const say = !d ? 'not tried' : d.marks >= q.marks ? 'full marks' : `${d.marks} of ${q.marks} marks`;
                return (
                  <li key={q.question_id} className={d ? 'is-done' : ''} style={{ '--k': k }}>
                    <button type="button" className={d ? (d.marks >= q.marks ? 'is-full' : d.marks ? 'is-part' : 'is-none') : ''} style={d && { '--share': d.marks / q.marks }} aria-label={`Question ${i + 1}, ${yearOf(q)}, ${say}`} onClick={(e) => onOpen(i, e.currentTarget)}><span>{i + 1}</span></button>
                  </li>
                );
              })}
            </ol>
          </section>
        );
      })}
      {tried > 0 && <p className="cp-key">A filled bead is full marks. A part-filled one is worth another try. <button type="button" className="gd-text-btn" onClick={onClear}>Start the sheet again</button></p>}
      {most.length > 0 && <div className="cp-most">{most.map(([name, items]) => <section key={name}><h2>{name}</h2><ul className="gd-points">{items.map((x) => <li key={x}><T>{spell(x)}</T></li>)}</ul></section>)}</div>}
    </article>
  );
}

/** The practice sheet: a map of every question, then one question on the page at a time. */
export default function ChemPastPapers({ questions, analysis, chapterId, onClose, closeWords }) {
  const list = useMemo(() => GROUPS.flatMap(([, test]) => questions.filter((q) => test(q.marks))), [questions]);
  const [at, setAt] = useState(null); // null is the map
  const [open, setOpen] = useState({});
  const [upto, setUpto] = useState({});
  const [done, setDone] = useState(() => load(chapterId));
  const [sure, setSure] = useState(false);
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, []);
  useEffect(() => { if (Object.keys(done).length) save(chapterId, done); }, [chapterId, done]);
  const q = list[at ?? 0];
  const id = q.question_id;
  const parts = useMemo(() => partsOf(q), [q]);
  const data = useChapter();
  const figure = useMemo(() => figureOf(q, data), [q, data]);

  const openAt = (i, from) => go('in', () => setAt(i), from);
  const toMap = () => go('out', () => setAt(null));

  if (at === null) {
    const fresh = list.findIndex((x) => !done[x.question_id]);
    const weak = list.findIndex((x) => (done[x.question_id]?.marks ?? 0) < x.marks);
    const n = fresh >= 0 ? fresh : weak;
    const some = Object.keys(done).length > 0;
    return (
      <>
        <Map
          list={list}
          done={done}
          analysis={analysis}
          chapterId={chapterId}
          onOpen={openAt}
          onClear={() => setSure(true)}
        />
        {sure && (
          <div className="gd-wr cp-sure" role="alert">
            <p>This clears your marks for this sheet.</p>
            <button type="button" className="gd-text-btn" onClick={() => { setDone({}); setOpen({}); setUpto({}); setSure(false); try { localStorage.removeItem(key(chapterId)); } catch { /* nothing was stored */ } window.scrollTo({ top: 0, behavior: 'smooth' }); }}>Clear them</button>
            <button type="button" className="gd-text-btn" onClick={() => setSure(false)}>Keep them</button>
          </div>
        )}
        <Bar canBack onBack={onClose} backLabel="Close" mid="" primary={n < 0 ? { long: closeWords, tone: 'next', onClick: onClose } : { long: fresh < 0 ? `Try question ${n + 1} again` : some ? `Go to question ${n + 1}` : 'Start with question 1', tone: 'next', onClick: (el) => openAt(n, el) }} />
      </>
    );
  }

  const shown = Math.min(parts.length, open[id] || 1);
  const part = parts[shown - 1];
  const written = upto[id] || 1;
  const pick = done[id]?.pick;
  const waiting = Boolean(part.right && !pick);
  const to = (n) => n >= 0 && n < list.length && go(n > at ? 1 : -1, () => setAt(n));
  const onwards = at < list.length - 1 ? { long: 'Next question', tone: 'card', onClick: () => to(at + 1) } : { long: 'See how you did', tone: 'next', onClick: toMap };
  let primary;
  if (waiting) primary = { ...onwards, long: 'Skip this one', tone: 'quiet' };
  else if (part.lines && written < part.lines.length) primary = { long: `Step ${written + 1}`, tone: 'continue', onClick: (el) => openPart(shown - 1, () => setUpto({ ...upto, [id]: written + 1 }), el) };
  else if (shown < parts.length) primary = { long: parts[shown].label, tone: 'reveal', fly: true, onClick: (el) => openPart(shown, () => setOpen({ ...open, [id]: shown + 1 }), el) };
  else primary = onwards;

  const state = {
    upto: written,
    got: part.right || parts[0].right ? pick : done[id]?.marks,
    pick: (k) => setDone({ ...done, [id]: { pick: k, marks: k === parts[0].right ? q.marks : 0 } }),
    mark: (n) => setDone({ ...done, [id]: { marks: n } }),
  };
  return (
    <>
      <Step
        id={`papers-${id}`}
        className="ct-papers"
        where={<button type="button" className="gd-text-btn cp-all" onClick={toMap}>All {list.length} questions</button>}
        title={`Question ${at + 1}`}
        note={`${yearOf(q)}, ${marksText(q.marks)}`}
        aside={(
          <div className={`gd-ask ct-ask cp-ask ${q.question_text.length > 230 ? 'is-long' : ''}`}>
            {figure && <div key={id} className="cp-figure">{figure}</div>}
            <Asked text={q.question_text} />
          </div>
        )}
      >
        <div key={id} {...swipes((d) => to(at + d))}>
          <Parts shown={shown} parts={parts.map((p) => ({ ...p, node: typeof p.node === 'function' ? p.node(state) : p.node }))} />
        </div>
      </Step>
      <Bar canBack onBack={() => (at > 0 ? to(at - 1) : toMap())} backLabel="Back" mid={`Question ${at + 1} of ${list.length}`} read={(at + shown / parts.length) / list.length} primary={primary} />
    </>
  );
}
