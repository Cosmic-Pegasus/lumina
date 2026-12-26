import React, { useEffect, useMemo, useState } from 'react';
import { marksText } from '../chemistry/chemText';
import { Note } from '../guided/bits';
import { Bar, go } from '../guided/Lesson';
import { Parts, Step, openPart, swipes } from '../guided/Step';
import { Points, Say, choice } from '../guided/pieces';
import { T } from '../maths/MathBits';
import { Scene } from './visuals';
import { SKETCH } from './visuals/yoga/Pose';
import { posesIn } from './visuals/yoga/poses';
import './written.css';

const GROUPS = [['all', 'All'], [1, '1 mark'], [2, '2 marks'], [3, '3 marks'], [4, 'Case'], [5, '5 marks']];
const TIME = {
  1: 'One mark, so about a minute. Write only the answer.',
  2: 'Two marks, so about three minutes. Two clear points are enough.',
  3: 'Three marks, so about five minutes. Three points, each under its own heading.',
  4: 'Four marks for the whole case. Answer each part under its own number.',
  5: 'Five marks, so about nine minutes. Write the headings first, then fill them.',
};

/** Markdown bold and typed maths, in the marks our text component reads. */
export const inline = (s) => String(s || '')
  .replace(/\s*\[cite:[^\]]*\]/g, '')
  .replace(/\$\$\s*([\s\S]*?)\s*\$\$/g, (_, m) => `$${m.replace(/\s*\n\s*/g, ' ')}$`)
  .replace(/\\\(\s*([\s\S]*?)\s*\\\)/g, (_, m) => `$${m}$`)
  .replace(/\*\*(.+?)\*\*/g, (_, m) => `\uE000${m}\uE001`)
  .replace(/(?<![*\w])\*(?! )([^*\n]+?)\*(?!\w)/g, '$1');

/** A typed answer → one entry per written line, with how deep it sits and what marks it. */
function parse(text) {
  return inline(text).split('\n').filter((l) => l.trim()).map((l) => {
    const [, pad, mark = '', body] = /^(\s*)(\*|-|\d+\.)?\s*(.*)$/.exec(l);
    return { deep: pad.length > 1, mark: /\d/.test(mark) ? mark.slice(0, -1) : mark ? '•' : '', body: body.trim() };
  });
}

export const Written = ({ text }) => (
  <div className="pe-written">
    {parse(text).map((l, i) => (
      <div key={i} className={`${l.mark ? 'has-mark' : ''} ${l.deep ? 'is-deep' : ''}`}>
        {l.mark && <i aria-hidden="true">{l.mark === '•' ? '' : l.mark}</i>}
        <p><T>{l.body}</T></p>
      </div>
    ))}
  </div>
);

/** A question that asks for a drawing, or for how a pose is done, gets it. */
function drawing(text) {
  const pose = /procedure|benefits/i.test(text) && posesIn(text)[0];
  if (pose && /stick diagram/i.test(text) && SKETCH[pose]) return { name: 'sketch', n: pose };
  if (pose) return { name: 'pose', n: pose };
  const n = Number(/(\d+) teams/.exec(text)?.[1]);
  if (!n || !/draw/i.test(text)) return null;
  if (/staircase/i.test(text)) return { name: 'staircase', n, pick: false, done: true };
  if (/cyclic/i.test(text)) return { name: 'cyclic', n, pick: false };
  if (/tabular/i.test(text)) return { name: 'tabular', n, pick: false, done: true };
  if (/knock-?out/i.test(text)) return { name: 'bracket', n, pick: false };
  return null;
}

/** "Given below are two statements" is only the instruction; the statements are what you read. */
export const linesOf = (q) => q.question.split(/\n+/)
  .filter((l, i, all) => l.trim() && !(all.length > 1 && /^Given below/.test(l)))
  .map((l) => inline(l.replace(/^(Assertion|Reason) \([AR]\):/, (m) => `**${m}**`)));

function partsOf(q, fix) {
  const { explanation, key_points: points = [], final_answer: final } = q.answer;
  const options = Object.entries(q.options || {}).map(([id, text]) => ({ id, text: inline(text) })); // some files write an empty object, some null
  if (options.length) return [choice({ label: '', ask: 'Choose one', answer: q.correct_option, seed: q.type === 'mcq' && q.id, options, after: <Say>{inline(explanation)}</Say> })];
  const picture = drawing(q.question);
  return [
    { key: 'ask', label: 'Try it on paper first', node: <p className="gd-read">{TIME[q.marks] || TIME[3]}</p> },
    { key: 'answer', label: 'A full-marks answer', node: <Written text={fix ? final.replace(fix[0], fix[1]) : final} /> },
    picture && { key: 'draw', label: picture.name === 'pose' ? 'See it move' : 'The drawing', node: <Scene {...picture} play /> },
    points.length > 1 && { key: 'marks', label: 'What earns the marks', node: <Note><Points items={points.map(inline)} /></Note> },
  ].filter(Boolean);
}

/** Practice, one question on the page at a time. `fixes` corrects a slip in a printed answer: { questionId: [find, replace] }. */
export default function PePractice({ questions, onClose, closeWords, fixes = {} }) {
  const [group, setGroup] = useState('all');
  const [i, setI] = useState(0);
  const [open, setOpen] = useState({});
  const [picks, setPicks] = useState({});
  const list = useMemo(() => questions.filter((q) => group === 'all' || q.marks === group), [questions, group]);
  const q = list[i];
  const { id } = q;
  const parts = useMemo(() => partsOf(q, fixes[q.id]), [q, fixes]);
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
        note={[marksText(q.marks), q.asked_in].filter(Boolean).join(', ')}
        aside={(
          <>
            <div className="mt-chips" role="group" aria-label="Filter by marks">
              {GROUPS.filter(([g]) => g === 'all' || questions.some((x) => x.marks === g)).map(([g, text]) => <button key={g} type="button" aria-pressed={group === g} onClick={() => go(1, () => { setGroup(g); setI(0); })}>{text}</button>)}
            </div>
            <div className={`gd-fig pe-asked ${q.question.length > 260 ? 'is-long' : ''}`} key={id}>{linesOf(q).map((l) => <p key={l} className="gd-ask"><T>{l}</T></p>)}</div>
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
