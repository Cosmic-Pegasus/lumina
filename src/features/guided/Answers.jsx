import React, { useState } from 'react';
import { play } from '../../utils/sound';

/** Pieces for answering questions, shared by every guided subject. */

function countWords(text) {
  const t = String(text || '').trim();
  return t ? t.split(/\s+/).length : 0;
}

const letterOf = (text) => /^\s*([A-Da-d])[.)]/.exec(text || '')?.[1].toUpperCase();
export const firstLetter = (text) => letterOf(text) || String(text || '').trim().charAt(0).toUpperCase();

const RING = 'M30 9C18 2 5 8 5 20C5 32 17 37 27 32C37 27 38 13 27 7C23 5 18 5 14 8';
const CROSS = 'M9 10C15 16 24 25 32 31M31 9C24 16 15 25 9 32';

const asText = (option) => String(option).replace(/^\s*[A-Da-d][.)]\s*/, '').replace(/->/g, '→');

/** Choices, marked the way a teacher marks them (`show` draws an option that is not plain text, `numbered` counts 1, 2, 3 in place of A, B, C): the right letter is circled, a wrong pick is crossed. */
export function Choices({ label, options = [], picked, right, onPick, show = asText, numbered = false }) {
  return (
    <div className={`gd-choices ${picked ? 'is-marked' : ''}`} role="group" aria-label={label}>
      {options.map((option, i) => {
        const key = numbered ? String(i + 1) : letterOf(option) || String.fromCharCode(65 + i);
        const good = Boolean(picked) && key === right;
        const bad = picked === key && !good;
        return (
          <button key={key} type="button" className={good ? 'is-right' : bad ? 'is-wrong' : ''} aria-pressed={picked === key} aria-disabled={Boolean(picked)} onClick={() => { if (picked) return; play(key === right ? 'right' : 'wrong'); onPick(key, key === right); }}>
            <span className="gd-letter">
              {key}
              {(good || bad) && <svg viewBox="0 0 40 40" aria-hidden="true"><path pathLength="1" d={good ? RING : CROSS} /></svg>}
            </span>
            <span>{show(option)}{good && <span className="sr-only"> (right answer)</span>}{bad && <span className="sr-only"> (your answer, not right)</span>}</span>
          </button>
        );
      })}
    </div>
  );
}

/** Why the answer is what it is, once a choice is made. */
export function Why({ picked, right, children }) {
  return (
    <div className="gd-why" role="status">
      {picked && <><h3>{picked === right ? 'That is right' : `Not quite. It is ${right}.`}</h3>{children}</>}
    </div>
  );
}

/** Somewhere to write. The count beside it says how close the length is. */
export function Draft({ value, onChange, range, rows = 5, placeholder, label = 'Your answer' }) {
  const words = countWords(value);
  const [low, high] = range || [];
  const say = !range || !words ? (range ? `Aim for ${low} to ${high} words` : '') : words < low ? `${words} words, ${low - words} more to reach ${low}` : words > high ? `${words} words, ${words - high} over` : `${words} words, a good length`;
  return (
    <div className="gd-draft">
      <textarea rows={rows} value={value} aria-label={label} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
      {range && <p className="gd-small">{say}</p>}
    </div>
  );
}

/** Help that stays folded until it is wanted. */
export function Help({ ask, children }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="gd-help">
      <button type="button" className="gd-text-btn" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Put this away' : ask}</button>
      {open && <div className="gd-body gd-read">{children}</div>}
    </div>
  );
}
