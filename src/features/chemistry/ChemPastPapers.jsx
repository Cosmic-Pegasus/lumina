import React, { useEffect, useMemo, useState } from 'react';
import { Bar, go } from '../guided/Lesson';
import { Parts, Step, openPart, swipes } from '../guided/Step';
import { T } from './ChemBits';
import { marksText, typeset } from './chemText';
import { Say, chosen } from './Pieces';

const GROUPS = [['all', 'All'], ['mcq', '1 mark'], ['short', '2 marks'], ['mid', '3 marks'], ['long', '4 and 5 marks']];
const groupOf = (q) => (q.marks <= 1 ? 'mcq' : q.marks === 2 ? 'short' : q.marks === 3 ? 'mid' : 'long');
const blank = (s) => !s || /^(?:n\/?a|none)\.?$/i.test(String(s).trim());
const lines = (s) => typeset(s).split('\n').map((x) => x.trim()).filter(Boolean);
const yearOf = (q) => (/^\d/.test(q.year) ? `CBSE ${q.year}` : q.year.replace('SQP', 'Sample paper'));

/** Typed answers, line by line; "Given:" and "Calculation:" become small headings. */
const Lines = ({ text }) => (
  <div className="ct-lines">
    {lines(text).map((l, i) => (/^[^.]{3,60}:$/.test(l) ? <h3 key={i}><T>{l.slice(0, -1)}</T></h3> : <p key={i}><T>{l}</T></p>))}
  </div>
);

function partsOf(q) {
  const options = q.quiz_mode?.options ? Object.values(q.quiz_mode.options) : [];
  const right = q.quiz_mode?.correct_option_if_mcq;
  const a = q.board_style_answer || {};
  const slip = q.examiner_intent_analysis?.common_student_mistake;
  const ask = <div className={`gd-ask ct-ask ${q.question_text.length > 150 ? 'is-long' : ''}`}><Lines text={q.question_text} /></div>;
  const lost = !blank(slip) && <Say>{typeset(slip)}</Say>;
  if (options.length) return [chosen({ label: '', before: ask, ask: 'Choose one', options: options.map(typeset), right, after: lost })];
  return [
    { key: 'ask', label: 'The question', node: ask },
    { key: 'answer', label: 'The board answer', node: <div className="gd-exact"><Lines text={a.structured_answer} /></div> },
    !blank(a.stepwise_marking_scheme_breakdown) && { key: 'marks', label: 'How the marks are given', node: <Lines text={a.stepwise_marking_scheme_breakdown} /> },
    lost && { key: 'slip', label: 'The common slip', node: lost },
  ].filter(Boolean);
}

/** Past papers, one question on the page at a time. What was open or picked stays while the page is open. */
export default function ChemPastPapers({ questions, onClose, closeWords }) {
  const [group, setGroup] = useState('all');
  const [i, setI] = useState(0);
  const [open, setOpen] = useState({});
  const [picks, setPicks] = useState({});
  const list = useMemo(() => questions.filter((q) => group === 'all' || groupOf(q) === group), [questions, group]);
  const q = list[i];
  const parts = useMemo(() => partsOf(q), [q]);
  const shown = Math.min(parts.length, open[q.question_id] || 1);
  const waiting = parts[0].right && !picks[q.question_id];
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, []);

  const to = (n) => n >= 0 && n < list.length && go(n > i ? 1 : -1, () => setI(n));
  let primary;
  if (shown < parts.length) primary = { long: parts[shown].label, tone: 'reveal', fly: true, onClick: (el) => openPart(shown, () => setOpen({ ...open, [q.question_id]: shown + 1 }), el) };
  else if (i < list.length - 1) primary = waiting ? { long: 'Skip this one', tone: 'quiet', onClick: () => to(i + 1) } : { long: 'Next question', tone: 'card', onClick: () => to(i + 1) };
  else primary = { long: closeWords, tone: 'next', onClick: onClose };

  return (
    <>
      <Step
        id="papers"
        className="ct-papers"
        title="Past papers"
        note={`${yearOf(q)}, ${marksText(q.marks)}`}
        aside={(
          <div className="ct-filter" role="group" aria-label="Filter by marks">
            {GROUPS.filter(([id]) => id === 'all' || questions.some((x) => groupOf(x) === id)).map(([id, text]) => (
              <button key={id} type="button" aria-pressed={group === id} onClick={() => go(1, () => { setGroup(id); setI(0); })}>{text}</button>
            ))}
          </div>
        )}
      >
        <div key={q.question_id} {...swipes((d) => to(i + d))}>
          <Parts shown={shown} parts={parts.map((p) => ({ ...p, node: typeof p.node === 'function' ? p.node({ got: picks[q.question_id], pick: (k) => setPicks({ ...picks, [q.question_id]: k }) }) : p.node }))} />
        </div>
      </Step>
      <Bar canBack onBack={() => (i > 0 ? to(i - 1) : onClose())} backLabel={i > 0 ? 'Back' : 'Close'} mid={`Question ${i + 1} of ${list.length}`} read={(i + shown / parts.length) / list.length} primary={primary} />
    </>
  );
}
