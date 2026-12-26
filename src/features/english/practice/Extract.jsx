import React, { useState } from 'react';
import { Choices, Help, Why } from '../../guided/Answers';
import { swipes } from '../../guided/Step';
import { Sheet } from './Pieces';
import { RING } from './marks';
import { findHint, findProof } from './proof';

/** 'right', 'again', 'seen' (answer opened, not marked yet) or '' */
export function resultOf(state) {
  if (!state) return '';
  if (state.selected) return state.isCorrect ? 'right' : 'again';
  if (!state.revealed) return '';
  return state.got === true ? 'right' : state.got === false ? 'again' : 'seen';
}
export const isOpen = (q) => q.options.length === 0;

/** The words to underline in the extract: the hint's while it is open, the proof once the question is answered. */
export function linesFor(text, q, state = {}) {
  if (!q) return [];
  if (resultOf(state)) {
    const proof = findProof(text, q);
    return proof.length ? proof : findHint(text, q.hint);
  }
  return state.hinted ? findHint(text, q.hint) : [];
}

export function Passage({ text, lines }) {
  const out = [];
  let at = 0;
  lines.forEach(([a, b]) => {
    out.push(text.slice(at, a), <mark key={`${a}-${b}`}>{text.slice(a, b)}</mark>);
    at = b;
  });
  return <blockquote className="gd-extract pr-passage">{out}{text.slice(at)}</blockquote>;
}

/** The questions of an extract, numbered as they are in the paper and joined by the line. */
export function Numerals({ subs, at, stateOf, onPick }) {
  return (
    <ol className="pr-numerals" aria-label="Questions on this extract">
      {subs.map((s, i) => {
        const result = resultOf(stateOf(s));
        const say = { right: ', right', again: ', to come back to', seen: ', answer seen' }[result] || '';
        return (
          <li key={s.sub_no} className={result && `is-${result}`}>
            <button type="button" aria-current={i === at ? 'true' : undefined} aria-label={`Question ${i + 1}${say}`} onClick={() => onPick(i)}>
              {s.sub_no}
              {i === at && <svg viewBox="0 0 40 40" aria-hidden="true"><path pathLength="1" d={RING} /></svg>}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

const KIND = { mcq: 'Choose one', assertion_reason: 'Assertion and reason', analogy: 'Analogy', bracket_choice: 'Choose the right words', one_line_short: 'Answer in one line', complete_sentence: 'Complete the sentence' };
const PICKS = /\(([^()/]+?)\s*\/\s*([^()/]+?)\)/;

/** Takes a question apart: what to do, the sentence itself, and any statements to judge. */
function readPrompt(prompt) {
  const pair = /^([\s\S]*?)Assertion(?:\s*\(A\))?\s*:\s*([\s\S]*?)\s*Reason(?:\s*\(R\))?\s*:\s*([^\n]*)/.exec(prompt);
  if (pair) return { lead: pair[1].trim().replace(/:$/, '.'), statements: [['A', 'Assertion', pair[2]], ['R', 'Reason', pair[3]]] };
  const rows = prompt.split('\n').map((r) => r.trim()).filter(Boolean);
  const listed = rows.slice(1).map((r) => /^(I{1,3}|IV|V|\d+|\([a-z]\))[.):]\s*(.+)$/.exec(r));
  if (rows.length > 1 && listed.every(Boolean)) return { lead: rows[0].replace(/:$/, '.'), statements: listed.map(([, n, t]) => [n, `Statement ${n}`, t]) };
  const [, lead, body] = /^((?:Complete|Choose|Select|Fill)\b[^:]*?)\s*:\s*([\s\S]+)$/.exec(prompt) || [];
  return body ? { lead: `${lead}.`, body } : { body: prompt };
}

/** A gap in a sentence. The answer is written into it. */
const Gap = ({ fill }) => <span className={`pr-gap ${fill ? 'is-filled' : ''}`}>{fill ? <span>{fill}</span> : <span className="sr-only">blank</span>}</span>;
const withGaps = (text, fill) => text.split(/_{3,}/).map((t, i) => <React.Fragment key={i}>{i > 0 && <Gap fill={fill} />}{t}</React.Fragment>);

/** "a : b :: c : d", set out so that the two pairs can be compared. */
function Analogy({ body, fill }) {
  const pairs = body.replace(/\.$/, '').split('::').map((p) => p.split(/\s:\s/));
  if (pairs.length !== 2 || pairs.some((p) => p.length !== 2)) return withGaps(body, fill);
  return <span className="pr-analogy">{pairs.map(([a, b], i) => <span key={i}><span>{withGaps(a.trim(), fill)}</span><i>is to</i><span>{withGaps(b.trim(), fill)}</span></span>)}</span>;
}

const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** A choice inside the sentence: the right words are ringed, the wrong ones struck through. */
function InLine({ body, answer, picked, onPick }) {
  const hit = PICKS.exec(body);
  const words = [hit[1], hit[2]];
  const right = same(words[1], answer) ? 'B' : 'A';
  return (
    <>
      {withGaps(body.slice(0, hit.index), picked && words[right === 'A' ? 0 : 1])}
      <span className={`pr-picks ${picked ? 'is-marked' : ''}`} role="group" aria-label="Choose the right words">
        {words.map((w, i) => {
          const key = 'AB'[i];
          const state = picked ? (key === right ? 'is-right' : 'is-wrong') : '';
          return (
            <React.Fragment key={key}>
              {i > 0 && <i>or</i>}
              <button type="button" className={state} aria-pressed={picked === key} aria-disabled={Boolean(picked)} onClick={() => !picked && onPick(key, key === right)}>
                <span>{w}</span>{state && <span className="sr-only">{key === right ? ' (right)' : ' (not right)'}</span>}
              </button>
            </React.Fragment>
          );
        })}
      </span>
      {withGaps(body.slice(hit.index + hit[0].length))}
    </>
  );
}

export function Question({ q, state = {}, onState, onMove, children }) {
  const [before] = useState(Boolean(state.revealed));
  const { lead, body, statements } = readPrompt(q.prompt);
  const save = (patch) => onState({ ...state, ...patch });
  const inline = q.sub_type === 'bracket_choice' && body && PICKS.test(body);
  const choices = !inline && q.options.length > 0;
  const open = isOpen(q) && !inline;
  const gap = body && /_{3,}/.test(body);
  const said = q.answer.replace(/^\s*[A-D][.)]\s+/, '');
  const fill = open && gap && state.revealed ? said.replace(/[.\s]+$/, '') : '';
  const right = inline ? (same(PICKS.exec(body)[2], q.answer) ? 'B' : 'A') : q.right;
  return (
    <div {...swipes(onMove)}>
      <p className="gd-small pr-kind">{lead || KIND[q.sub_type] || 'Answer this'}</p>
      {statements ? (
        <dl className={`pr-statements ${statements[0][0] === 'A' ? 'is-named' : ''}`}>{statements.map(([n, name, text]) => <div key={n}><dt aria-label={name}>{n === 'A' || n === 'R' ? name : n}</dt><dd>{text}</dd></div>)}</dl>
      ) : (
        <h2 className={`gd-ask ${inline || gap ? 'has-gap' : ''}`} aria-live={open && gap ? 'polite' : undefined}>
          {inline ? <InLine body={body} answer={q.answer} picked={state.selected} onPick={(selected, isCorrect) => save({ selected, isCorrect })} />
            : q.sub_type === 'analogy' ? <Analogy body={body} fill={fill} /> : withGaps(body, fill)}
        </h2>
      )}
      {choices && <Choices label={q.prompt} options={q.options} picked={state.selected} right={right} onPick={(selected, isCorrect) => save({ selected, isCorrect })} />}
      {open && !state.revealed && <Sheet rows={2} value={state.draft || ''} onChange={(draft) => save({ draft })} placeholder="Try it in one line, or say it in your head" />}
      {q.hint && !resultOf(state) && <Hint text={q.hint} open={Boolean(state.hinted)} onToggle={() => save({ hinted: !state.hinted })} />}
      {children}
      {inline || choices ? (
        inline ? <div className="gd-why" role="status">{state.selected && <><h3>{state.isCorrect ? 'That is right' : `Not quite. It is “${q.answer}”.`}</h3><p className="gd-read">{q.explanation}</p></>}</div>
          : <Why picked={state.selected} right={right}><p className="gd-read">{q.explanation}</p></Why>
      ) : state.revealed && (
        <div className={before ? '' : 'gd-part gd-body'}>
          {!fill && <p className="pr-said">{said}</p>}
          <p className="gd-read">{q.explanation}</p>
          {state.draft?.trim() && <p className="gd-small">You wrote: {state.draft.trim()}</p>}
          <div className="pr-own" role="group" aria-label="Did you have it?">
            <span>Did you have it?</span>
            <button type="button" aria-pressed={state.got === true} onClick={() => save({ got: true })}>Yes</button>
            <button type="button" aria-pressed={state.got === false} onClick={() => save({ got: false })}>Not yet</button>
          </div>
        </div>
      )}
    </div>
  );
}

function Hint({ text, open, onToggle }) {
  return (
    <div className="gd-help">
      <button type="button" className="gd-text-btn" aria-expanded={open} onClick={onToggle}>{open ? 'Put this away' : 'Give me a hint'}</button>
      {open && <div className="gd-body gd-read"><p>{text}</p></div>}
    </div>
  );
}

/** On a phone the extract is far above by the third question, so it can be opened again here. */
export const Again = ({ children }) => <div className="pr-again"><Help ask="Read the extract again">{children}</Help></div>;
