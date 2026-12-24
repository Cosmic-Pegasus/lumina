import React, { useEffect, useMemo, useState } from 'react';
import { marksText, printedLength } from '../chemistry/chemText';
import { Note } from '../guided/bits';
import { Bar, go } from '../guided/Lesson';
import { Parts, Step, openPart, swipes } from '../guided/Step';
import { Prose, T } from './MathBits';
import { tidy } from './mathText';
import { Board, Line, choice } from './Pieces';

const MARKS = { MCQ: 1, 'Assertion Reason': 1, '1_mark': 1, '2_mark': 2, '3_mark': 3, '5_mark': 5, case_based: 4 };
const GROUPS = [['all', 'All'], [1, '1 mark'], [2, '2 marks'], [3, '3 marks'], [4, 'Case'], [5, '5 marks']];
const ASK = {
  1: 'One mark, so about a minute. Write only the answer.',
  2: 'Two marks, so about three minutes. Show the formula you use.',
  3: 'Three marks, so about five minutes. Write every line.',
  4: 'Four marks for the whole case. Answer each part under its own number.',
  5: 'Five marks, so about eight minutes. Name the property or the substitution before you use it.',
};
const marksOf = (q) => MARKS[q.question_type] || 3;

/** "$$ x $$" → "$x$", with typed line breaks made real. */
export const settle = (s) => tidy(String(s || '').replace(/\s*-{2,3}\s*\((Equation \d)\)/g, ' ($1)').replace(/\\n(?![a-z])/g, '\n').replace(/\$\$\s*([\s\S]*?)\s*\$\$/g, (_, m) => `$${m.replace(/\s*\n\s*/g, ' ')}$`))
  .replace(/\$[^$]+\$/g, (m) => m.replace(/([)}\w])\s*d([xtuvy])(?![a-zA-Z{])/g, '$1\\,\\allowbreak d$2'));

/** Words, and any long formula inside them on a row of its own. */
function Rows({ text, big }) {
  return settle(text).split(/\n+/).map((l) => l.trim()).filter(Boolean).flatMap((l, i) => {
    const out = [];
    let rest = '';
    l.split(/(\$[^$]+\$)/).forEach((p, k) => {
      const latex = p[0] === '$' ? p.slice(1, -1) : '';
      if (latex && /=|int/.test(latex) && (printedLength(latex) > 13 || (big && /int/.test(latex)))) {
        if (rest.trim()) out.push(<Prose key={`${i}-${k}t`} text={rest.trim()} />);
        out.push(<Line key={`${i}-${k}`} latex={latex.replace(/\\allowbreak /g, '')} size={big ? 'big' : ''} />);
        rest = '';
      } else rest += rest ? p : p.replace(/^\s*[.,;]\s*/, '');
    });
    if (rest.trim()) out.push(<Prose key={`${i}e`} text={rest.trim()} />);
    return out;
  });
}

function partsOf(q) {
  const steps = Object.values(q.topper_solution || {});
  const working = <ol className="gd-numbered mt-numbered">{steps.map((s, i) => <li key={i}><div><Rows text={s} /></div></li>)}</ol>;
  const tip = <><Note title="On your sheet"><Prose text={settle(q.board_presentation_tip)} /></Note>{q.common_student_mistakes?.length > 0 && <Note title="Watch out"><Prose text={settle(q.common_student_mistakes[0])} /></Note>}</>;
  if (q.options.length) {
    return [
      choice({ label: 'Choose one', ask: 'Choose one', answer: q.correct_answer, seed: q.question_type === 'MCQ' && `q${q.question_id}`, options: q.options.map((o) => ({ id: o, text: settle(o) })) }),
      { key: 'work', label: 'How you get there', node: working },
      { key: 'tip', label: 'Before you move on', node: tip },
    ];
  }
  return [
    { key: 'ask', label: 'Try it on paper first', node: <p className="gd-read">{ASK[marksOf(q)] || ASK[3]}</p> },
    { key: 'work', label: 'The answer, step by step', node: working },
    { key: 'end', label: 'What you should have', node: <div className="gd-box"><Rows text={q.correct_answer} big /></div> },
    { key: 'tip', label: 'Before you move on', node: tip },
  ];
}

/** Practice, one question on the page at a time. What was open or picked stays while the page is open. */
export default function MathPractice({ questions, onClose, closeWords }) {
  const [group, setGroup] = useState('all');
  const [i, setI] = useState(0);
  const [open, setOpen] = useState({});
  const [picks, setPicks] = useState({});
  const list = useMemo(() => questions.filter((q) => group === 'all' || marksOf(q) === group), [questions, group]);
  const q = list[i];
  const id = q.question_id;
  const parts = useMemo(() => partsOf(q), [q]);
  const shown = Math.min(parts.length, open[id] || 1);
  const waiting = parts[shown - 1].right && !picks[id];
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, []);

  const to = (n) => n >= 0 && n < list.length && go(n > i ? 1 : -1, () => setI(n));
  let primary;
  if (waiting) primary = i < list.length - 1 ? { long: 'Skip this one', tone: 'quiet', onClick: () => to(i + 1) } : { long: closeWords, tone: 'quiet', onClick: onClose };
  else if (shown < parts.length) primary = { long: parts[shown].label, tone: 'reveal', fly: true, onClick: (el) => openPart(shown, () => setOpen({ ...open, [id]: shown + 1 }), el) };
  else if (i < list.length - 1) primary = { long: 'Next question', tone: 'card', onClick: () => to(i + 1) };
  else primary = { long: closeWords, tone: 'next', onClick: onClose };

  return (
    <>
      <Step
        id="practice"
        className="has-fig"
        title="Practice"
        note={marksText(marksOf(q))}
        aside={(
          <>
            <div className="mt-chips" role="group" aria-label="Filter by marks">
              {GROUPS.filter(([g]) => g === 'all' || questions.some((x) => marksOf(x) === g)).map(([g, text]) => <button key={g} type="button" aria-pressed={group === g} onClick={() => go(1, () => { setGroup(g); setI(0); })}>{text}</button>)}
            </div>
            <div className="gd-fig" key={id}><Board words={<div className={`mt-ask ${q.question_text.length > 260 ? 'is-long' : ''}`}><Rows text={q.question_text} big /></div>} /></div>
          </>
        )}
      >
        <div key={id} {...swipes((d) => to(i + d))}>
          <Parts shown={shown} parts={parts.map((p) => ({ ...p, node: typeof p.node === 'function' ? p.node({ got: picks[id], pick: (k) => setPicks({ ...picks, [id]: k }) }) : p.node }))} />
        </div>
      </Step>
      <Bar canBack onBack={() => (i > 0 ? to(i - 1) : onClose())} backLabel={i > 0 ? 'Back' : 'Close'} mid={`Question ${i + 1} of ${list.length}`} read={(i + shown / parts.length) / list.length} primary={primary} />
    </>
  );
}
