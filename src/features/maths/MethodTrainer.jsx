import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { Bar, go } from '../guided/Lesson';
import { Parts, Step } from '../guided/Step';
import Words from '../guided/Words';
import { sheetOf } from './MathSheet';
import { Board, Line, Say, choice } from './Pieces';

const ROUND = 10;
/** Types whose questions can honestly be solved by the other's method are never offered against each other. */
const ALIKE = { 'MATH12-CH07': [['FORM02', 'FORM10'], ['FORM04', 'FORM05'], ['FORM06', 'FORM07'], ['FORM08', 'FORM09'], ['FORM01', 'FORM03'], ['FORM02', 'FORM03'], ['FORM10', 'FORM13', 'FORM14'], ['FORM11', 'FORM12', 'FORM13'], ['FORM02', 'FORM04'], ['FORM03', 'FORM14'], ['FORM02', 'FORM08'], ['FORM01', 'FORM02'], ['FORM06', 'FORM02']] };
const noMethod = (data, id) => data.meta.chapter_id === 'MATH12-CH07' && id === 'FORM15';
const mix = (list) => list.map((x) => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);

/** Every question of the chapter whose method is known. */
function poolOf(data) {
  const out = [];
  Object.values(data.forms).filter((f) => !noMethod(data, f.id)).forEach((f) => {
    const s = f.show_first;
    if (!s) return;
    out.push({ form: f.id, q: s.pair.question_latex, first: s.worked.moves[0].example_latex, tip: s.pair.note });
    [...s.looks_like, ...(s.harder_looks || [])].forEach((l) => out.push({ form: f.id, q: l.question_latex, first: [l.reveal_latex] }));
  });
  data.stepsByLevel[2].filter((s) => s.kind === 'choose').forEach((s) => s.payload.branch_options.forEach((b) => out.push({ form: b.choose_form_id, q: b.show_first.question_latex, first: b.show_first.first_latex, tip: b.show_first.tip })));
  return out.filter((x) => data.forms[x.form]);
}

/** Ten questions with nothing to solve: only name the method. Different types come one after another. */
function roundOf(pool, data) {
  const alike = ALIKE[data.meta.chapter_id] || data.meta.look_alikes || [];
  const picked = [];
  const byForm = {};
  mix(pool).forEach((x) => { (byForm[x.form] ??= []).push(x); });
  while (picked.length < ROUND && Object.values(byForm).some((l) => l.length)) {
    mix(Object.keys(byForm)).forEach((id) => { if (picked.length < ROUND && byForm[id].length && picked.at(-1)?.form !== id) picked.push(byForm[id].pop()); });
  }
  return picked.map((x) => {
    const near = alike.filter((g) => g.includes(x.form)).flat();
    const others = mix(Object.keys(data.forms).filter((id) => id !== x.form && !noMethod(data, id) && !near.includes(id))).slice(0, 3);
    return { ...x, options: mix([x.form, ...others]).map((id) => ({ id, text: data.forms[id].pattern_name })) };
  });
}

export default function MethodTrainer({ data, onOpen, onClose, closeWords }) {
  const pool = useMemo(() => poolOf(data), [data]);
  const [round, setRound] = useState(() => roundOf(pool, data));
  const [i, setI] = useState(0);
  const [picks, setPicks] = useState({});
  useEffect(() => { window.scrollTo({ top: 0, behavior: 'instant' }); }, []);
  const parts = useMemo(() => round.map((x) => choice({
    label: '', ask: 'Which method?', options: x.options, answer: x.form,
    after: <>{x.tip && <Say>{x.tip}</Say>}<div className="gd-sub"><h3>Your first line</h3>{[].concat(x.first).map((l) => <Line key={l} latex={l} />)}</div></>,
  })), [round]);
  const again = () => go('in', () => { setRound(roundOf(pool, data)); setPicks({}); setI(0); });

  if (i >= round.length) {
    const wrong = round.filter((x, k) => picks[k] !== parts[k].right);
    const pages = sheetOf(data).types.filter((t) => wrong.some((x) => x.form === t.form));
    const right = round.length - wrong.length;
    return (
      <>
        <div className="gd-wr gd-recap mt-score">
          <header>
            <h1>{right} of {round.length} on sight</h1>
            <p>{right === round.length ? 'You knew every one. In the exam that is minutes saved.' : right >= 7 ? 'Strong. A quick look at these and you will know them all.' : 'These are the types to look at again. It gets faster every round.'}</p>
          </header>
          {pages.length > 0 && <section><h2>Look at again</h2><ul>{pages.map((t) => <li key={t.id}><button type="button" className="gd-to" onClick={(e) => onOpen(t, e.currentTarget)}><Words text={t.name} /><ArrowRight size={16} aria-hidden="true" /></button><Line latex={t.ask} /></li>)}</ul></section>}
        </div>
        <Bar canBack onBack={onClose} backLabel={closeWords} mid="" primary={{ long: 'Another ten', tone: 'next', onClick: again }} />
      </>
    );
  }

  const x = round[i];
  const got = picks[i];
  const part = parts[i];
  return (
    <>
      <Step
        id="methods"
        className="has-fig"
        title="Which method?"
        note="Nothing to solve. Look at the question and name the method."
        aside={(
          <>
            <div className="mt-score-dots" aria-label={`${i + 1} of ${round.length}`} role="img">{round.map((_, k) => <i key={k} className={k === i ? 'is-now' : picks[k] ? (picks[k] === parts[k].right ? 'is-ok' : 'is-off') : ''} />)}</div>
            <div className="gd-fig" key={i}><Board latex={x.q} /></div>
          </>
        )}
      >
        <div key={i}><Parts shown={1} parts={[{ ...part, node: part.node({ got, pick: (k) => setPicks({ ...picks, [i]: k }) }) }]} /></div>
      </Step>
      <Bar
        canBack
        backLabel={i ? 'Back' : 'Close'}
        onBack={() => (i ? go(-1, () => setI(i - 1)) : onClose())}
        mid={`Question ${i + 1} of ${round.length}`}
        read={(i + (got ? 1 : 0.4)) / round.length}
        primary={got ? { long: i === round.length - 1 ? 'See how you did' : 'Next question', tone: 'card', onClick: () => go(1, () => setI(i + 1)) } : { long: 'Skip this one', tone: 'quiet', onClick: () => go(1, () => setI(i + 1)) }}
      />
    </>
  );
}
