import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, X } from 'lucide-react';
import { StepTransition } from '../EnglishV2/calm/CalmStep';
import { Label, Marks, Note, Reveal, T } from './ChemBits';
import { typeset } from './chemText';

const GROUPS = [
  ['all', 'All'],
  ['mcq', '1 mark'],
  ['short', '2 marks'],
  ['mid', '3 marks'],
  ['long', '4 and 5 marks'],
];
const groupOf = (q) => (q.marks <= 1 ? 'mcq' : q.marks === 2 ? 'short' : q.marks === 3 ? 'mid' : 'long');
const blank = (s) => !s || /^(?:n\/?a|none)\.?$/i.test(String(s).trim());
const lines = (s) => typeset(s).split('\n').map((x) => x.trim()).filter(Boolean);

/** Typed answers, line by line; "Given:" and "Calculation:" become small headings. */
const Lines = ({ text }) => (
  <div className="ch-lines">
    {lines(text).map((l, i) =>
      /^[^.]{3,60}:$/.test(l) ? <strong key={i} className="cp-head"><T>{l.slice(0, -1)}</T></strong> : <p key={i} className="ch-prose"><T>{l}</T></p>
    )}
  </div>
);

function Paper({ q }) {
  const [picked, setPicked] = useState(null);
  const options = q.quiz_mode?.options ? Object.entries(q.quiz_mode.options) : [];
  const right = q.quiz_mode?.correct_option_if_mcq;
  const a = q.board_style_answer || {};
  const slip = q.examiner_intent_analysis?.common_student_mistake;

  const solution = (
    <>
      {!options.length && (
        <div className="ch-boardline">
          <Label tone="accent">Board answer</Label>
          <Lines text={a.structured_answer} />
        </div>
      )}
      {q.marks > 1 && !blank(a.stepwise_marking_scheme_breakdown) && (
        <Note label="How the marks are given">
          <Lines text={a.stepwise_marking_scheme_breakdown} />
        </Note>
      )}
      {!blank(slip) && <Note label="The common slip" tone="warn">{typeset(slip)}</Note>}
    </>
  );

  return (
    <article className="ch-body cp-sheet">
      <p className="ch-question-meta">
        <span>{/^\d/.test(q.year) ? `CBSE ${q.year}` : q.year.replace('SQP', 'Sample paper')}</span>
        <Marks n={q.marks} />
      </p>
      <div className="cp-q"><Lines text={q.question_text} /></div>
      {options.length > 0 ? (
        <>
          <ol className="ch-options is-live">
            {options.map(([k, text]) => {
              const state = picked ? (k === right ? 'is-right' : k === picked ? 'is-wrong' : 'is-off') : '';
              return (
                <li key={k}>
                  <button type="button" className={state} disabled={Boolean(picked)} onClick={() => setPicked(k)}>
                    <span>{k}</span>
                    <span><T>{typeset(text)}</T></span>
                    {state === 'is-right' && <Check size={16} aria-label="Correct answer" />}
                    {state === 'is-wrong' && <X size={16} aria-label="Your answer, not correct" />}
                  </button>
                </li>
              );
            })}
          </ol>
          {picked && <div className="ch-stack" role="status"><p className="ch-prose is-lead">{picked === right ? 'Correct.' : 'Not this time. Read why, then move on.'}</p>{solution}</div>}
        </>
      ) : (
        <Reveal prompt="Write your answer, then check">{solution}</Reveal>
      )}
    </article>
  );
}

/** Past papers, one question on screen at a time. */
export default function ChemPastPapers({ isPaper, title, questions, onClose, actions }) {
  const [group, setGroup] = useState('all');
  const [i, setI] = useState(0);
  const list = useMemo(() => questions.filter((q) => group === 'all' || groupOf(q) === group), [questions, group]);
  const q = list[i];
  const go = (n) => {
    setI(n);
    window.scrollTo({ top: 0 });
  };

  return (
    <div className={`ev2-root ev2-calm is-zen cl-page ${isPaper ? 'is-paper' : ''}`}>
      <header className="cl-top">
        <button type="button" className="ev2-back cp-back" onClick={onClose}>
          <ArrowLeft size={15} aria-hidden="true" />
          <span>Back to {title}</span>
        </button>
        {actions}
      </header>
      <main className="cp-main">
        <h1>Past papers</h1>
        <div className="sc-switch cp-filter" role="group" aria-label="Filter by marks">
          {GROUPS.filter(([id]) => id === 'all' || questions.some((x) => groupOf(x) === id)).map(([id, text]) => (
            <button key={id} type="button" aria-pressed={group === id} onClick={() => { setGroup(id); go(0); }}>{text}</button>
          ))}
        </div>
        {q && (
          <StepTransition stepKey={q.question_id} index={i} className="cp-step">
            <Paper q={q} />
          </StepTransition>
        )}
        <nav className="cp-nav" aria-label="Questions">
          <button type="button" disabled={i === 0} onClick={() => go(i - 1)}><ArrowLeft size={16} aria-hidden="true" /> Previous</button>
          <span>{i + 1} of {list.length}</span>
          <button type="button" className="is-next" onClick={() => (i + 1 < list.length ? go(i + 1) : onClose())}>
            {i + 1 < list.length ? <>Next <ArrowRight size={16} aria-hidden="true" /></> : 'Finish'}
          </button>
        </nav>
      </main>
    </div>
  );
}
