import React, { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { StepTransition } from '../EnglishV2/calm/CalmStep';
import { marksText } from '../ChemistryV3/chemText';
import { Disclosure, Note } from '../MathsV3/MathBits';
import { Choices, P, T, shuffled } from './PeBits';
import { Scene } from './visuals';
import { posesIn } from './visuals/yoga/poses';

const GROUPS = [['all', 'All'], [1, '1 mark'], [2, '2 marks'], [3, '3 marks'], [4, 'Case'], [5, '5 marks']];
const KIND = { mcq: 'Pick one', assertion_reason: 'Assertion and reason', case_based: 'Case study' };

/** Markdown bold and typed maths, in the marks our text component reads. */
const inline = (s) => String(s || '')
  .replace(/\s*\[cite:[^\]]*\]/g, '')
  .replace(/\$\$\s*([\s\S]*?)\s*\$\$/g, (_, m) => `$${m.replace(/\s*\n\s*/g, ' ')}$`)
  .replace(/\\\(\s*([\s\S]*?)\s*\\\)/g, (_, m) => `$${m}$`)
  .replace(/\*\*(.+?)\*\*/g, (_, m) => `\uE000${m}\uE001`);

/** A typed answer → one entry per written line, with how deep it sits and what marks it. */
function parse(text) {
  return inline(text).split('\n').filter((l) => l.trim()).map((l) => {
    const [, pad, mark = '', body] = /^(\s*)(\*|-|\d+\.)?\s*(.*)$/.exec(l);
    return { deep: pad.length > 1, mark: /\d/.test(mark) ? mark.slice(0, -1) : mark ? '•' : '', body: body.trim() };
  });
}

const Written = ({ text }) => (
  <div className="pe-written">
    {parse(text).map((l, i) => (
      <div key={i} className={`${l.mark ? 'has-mark' : ''} ${l.deep ? 'is-deep' : ''}`}>
        {l.mark && <i aria-hidden="true">{l.mark === '•' ? '' : l.mark}</i>}
        <p><T plain>{l.body}</T></p>
      </div>
    ))}
  </div>
);

/** A question that asks for a drawing, or for how a pose is done, gets it. */
function drawing(text) {
  const pose = /procedure|benefits/i.test(text) && posesIn(text)[0];
  if (pose) return { name: 'pose', n: pose };
  const n = Number(/(\d+) teams/.exec(text)?.[1]);
  if (!n || !/draw/i.test(text)) return null;
  if (/staircase/i.test(text)) return { name: 'staircase', n, pick: false, done: true };
  if (/cyclic/i.test(text)) return { name: 'cyclic', n, pick: false };
  if (/tabular/i.test(text)) return { name: 'tabular', n, pick: false };
  if (/knock-?out/i.test(text)) return { name: 'bracket', n, pick: false };
  return null;
}

function Item({ q, fix }) {
  const [picked, setPicked] = useState(false);
  const pickable = Object.keys(q.options || {}).length > 0; // some files write an empty object, some null
  const options = useMemo(() => {
    const list = Object.entries(q.options || {}).map(([id, text]) => ({ id, text: inline(text) }));
    return q.type === 'mcq' ? shuffled(list, q.id) : list;
  }, [q]);
  const { explanation, key_points: points = [], final_answer: final } = q.answer;
  const picture = drawing(q.question);
  // "Given below are two statements" is only the instruction; the statements are what you read
  const lines = q.question.split(/\n+/).filter((l, i, all) => l.trim() && !(all.length > 1 && /^Given below/.test(l)));
  return (
    <article className="ch-body cp-sheet">
      <p className="ch-question-meta"><span>{KIND[q.type] || 'Written answer'}</span><span className="ch-marks">{marksText(q.marks)}</span></p>
      <div className="mx-stack">
        {lines.map((l) => <p key={l} className="pe-ask"><T plain>{inline(l.replace(/^(Assertion|Reason) \([AR]\):/, (m) => `**${m}**`))}</T></p>)}
      </div>
      {pickable && <Choices options={options} answer={q.correct_option} onPick={() => setPicked(true)} />}
      {pickable && picked && <Note tone="accent" label="Why">{inline(explanation)}</Note>}
      {!pickable && (
        <Disclosure label="Write your answer, then check">
          <div className="mx-stack">
            <Written text={fix ? final.replace(fix[0], fix[1]) : final} />
            {picture && <Scene {...picture} play />}
            {points.length > 1 && <div className="pe-points"><span className="ch-label">What earns the marks</span><ul>{points.map((x) => <li key={x}><P>{inline(x)}</P></li>)}</ul></div>}
          </div>
        </Disclosure>
      )}
    </article>
  );
}

/** Practice, one question on screen at a time. `fixes` corrects a slip in a printed answer: { questionId: [find, replace] }. */
export default function PePractice({ isPaper, title, questions, onClose, actions, fixes = {} }) {
  const [group, setGroup] = useState('all');
  const [i, setI] = useState(0);
  const list = useMemo(() => questions.filter((q) => group === 'all' || q.marks === group), [questions, group]);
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
          {GROUPS.filter(([id]) => id === 'all' || questions.some((x) => x.marks === id)).map(([id, text]) => (
            <button key={id} type="button" aria-pressed={group === id} onClick={() => { setGroup(id); go(0); }}>{text}</button>
          ))}
        </div>
        {q && <StepTransition stepKey={q.id} index={i} className="cp-step"><Item key={q.id} q={q} fix={fixes[q.id]} /></StepTransition>}
        <nav className="cp-nav" aria-label="Questions">
          <button type="button" disabled={i === 0} onClick={() => go(i - 1)}><ArrowLeft size={16} aria-hidden="true" /> Previous</button>
          <span>{i + 1} of {list.length}</span>
          <button type="button" className="is-next" onClick={() => (i + 1 < list.length ? go(i + 1) : onClose())}>{i + 1 < list.length ? <>Next <ArrowRight size={16} aria-hidden="true" /></> : 'Finish'}</button>
        </nav>
      </main>
    </div>
  );
}
