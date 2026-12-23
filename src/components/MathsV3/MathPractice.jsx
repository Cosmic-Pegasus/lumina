import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight } from 'lucide-react';
import { StepTransition } from '../EnglishV2/calm/CalmStep';
import { marksText, printedLength } from '../ChemistryV3/chemText';
import { Choices, Eq, Label, Moves, Note, Prose, Reveal, T, shuffled } from './MathBits';
import { tidy } from './mathText';

const MARKS = { MCQ: 1, 'Assertion Reason': 1, '1_mark': 1, '2_mark': 2, '3_mark': 3, '5_mark': 5, case_based: 4 };
const GROUPS = [['all', 'All'], [1, '1 mark'], [2, '2 marks'], [3, '3 marks'], [4, 'Case'], [5, '5 marks']];
const marksOf = (q) => MARKS[q.question_type] || 3;

/** "$$ x $$" → "$x$", with typed line breaks made real. */
const settle = (s) => tidy(String(s || '').replace(/\s*-{2,3}\s*\((Equation \d)\)/g, ' ($1)').replace(/\\n(?![a-z])/g, '\n').replace(/\$\$\s*([\s\S]*?)\s*\$\$/g, (_, m) => `$${m.replace(/\s*\n\s*/g, ' ')}$`))
  .replace(/\$[^$]+\$/g, (m) => m.replace(/([)}\w])\s*d([xtuvy])(?![a-zA-Z{])/g, '$1\\,\\allowbreak d$2'));

/** A paragraph; an integral at the end of a line gets its own row. */
function Lines({ text }) {
  return settle(text).split(/\n+/).map((l) => l.trim()).filter(Boolean).map((l, i) => {
    const m = /^([^$]*?):?\s*\$([^$]+)\$\s*\.?$/.exec(l);
    if (m && printedLength(m[2]) > 4) return <div key={i} className="mx-ask">{m[1] && <Label>{m[1]}</Label>}<Eq latex={m[2]} size="big" /></div>;
    return <Prose key={i} text={l} className="is-lead" />;
  });
}

/** The solution, one move at a time, with the answer and advice after the last one. */
function Solution({ steps, children }) {
  const [n, setN] = useState(1);
  const all = n >= steps.length;
  return (
    <div className="mx-stack">
      <Moves items={steps.slice(0, n)} />
      {all ? children : (
        <div className="mx-more">
          <button type="button" className="mx-write" onClick={() => setN(n + 1)}>Next move <ArrowDown size={16} aria-hidden="true" /></button>
          <button type="button" className="mx-quiet" onClick={() => setN(steps.length)}>Show the whole answer</button>
        </div>
      )}
    </div>
  );
}

function Item({ q }) {
  const right = q.correct_answer;
  const [picked, setPicked] = useState(false);
  const options = useMemo(() => {
    const list = q.options.map((o) => ({ id: o, text: settle(o) }));
    return q.question_type === 'MCQ' ? shuffled(list, `q${q.question_id}`) : list;
  }, [q]);
  const answer = (
    <Solution steps={Object.values(q.topper_solution || {}).map(settle)}>
      <div className="mx-final"><Label tone="good">Answer</Label><Prose text={settle(right)} /></div>
      <Note label="On your sheet">{settle(q.board_presentation_tip)}</Note>
      {q.common_student_mistakes?.length > 0 && <Note label="Watch out" tone="warn">{settle(q.common_student_mistakes[0])}</Note>}
    </Solution>
  );
  return (
    <article className="ch-body cp-sheet">
      <p className="ch-question-meta"><span><T plain>{settle(q.concept_tested)}</T></span><span className="ch-marks">{marksText(marksOf(q))}</span></p>
      <Lines text={q.question_text} />
      {options.length > 0 && <Choices options={options} answer={right} onPick={() => setPicked(true)} />}
      {options.length > 0 ? picked && answer : <Reveal prompt="Write your answer, then check">{answer}</Reveal>}
    </article>
  );
}

/** Practice, one question on screen at a time. */
export default function MathPractice({ isPaper, title, questions, onClose, actions }) {
  const [group, setGroup] = useState('all');
  const [i, setI] = useState(0);
  const list = useMemo(() => questions.filter((q) => group === 'all' || marksOf(q) === group), [questions, group]);
  const q = list[i];
  const go = (n) => {
    setI(n);
    window.scrollTo({ top: 0 });
  };
  return (
    <div className={`ev2-root ev2-calm is-zen cl-page ${isPaper ? 'is-paper' : ''}`}>
      <header className="cl-top">
        <button type="button" className="ev2-back cp-back" onClick={onClose}><ArrowLeft size={15} aria-hidden="true" /><span>Back to {title}</span></button>
        {actions}
      </header>
      <main className="cp-main">
        <h1>Practice</h1>
        <div className="sc-switch cp-filter" role="group" aria-label="Filter by marks">
          {GROUPS.filter(([id]) => id === 'all' || questions.some((x) => marksOf(x) === id)).map(([id, text]) => (
            <button key={id} type="button" aria-pressed={group === id} onClick={() => { setGroup(id); go(0); }}>{text}</button>
          ))}
        </div>
        {q && <StepTransition stepKey={q.question_id} index={i} className="cp-step"><Item q={q} /></StepTransition>}
        <nav className="cp-nav" aria-label="Questions">
          <button type="button" disabled={i === 0} onClick={() => go(i - 1)}><ArrowLeft size={16} aria-hidden="true" /> Previous</button>
          <span>{i + 1} of {list.length}</span>
          <button type="button" className="is-next" onClick={() => (i + 1 < list.length ? go(i + 1) : onClose())}>{i + 1 < list.length ? <>Next <ArrowRight size={16} aria-hidden="true" /></> : 'Finish'}</button>
        </nav>
      </main>
    </div>
  );
}
