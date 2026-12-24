import React, { useId, useRef, useState } from 'react';
import { Tex } from './MathBits';
import { checkAnswer, isSame, tryRead } from './visuals/expr';

const KEYS = [['x²', '^2'], ['√', '√('], ['eˣ', 'e^('], ['log', 'log|x|'], ['tan⁻¹', 'tan^-1('], ['π', 'π'], ['÷', '/']];

/** A box to type maths in. What was typed is printed underneath, so the student sees how it was read. */
export function MathInput({ label, value, onChange, onEnter, placeholder, small }) {
  const box = useRef(null);
  const id = useId();
  const got = value.trim() && tryRead(value.toLowerCase().replace(/\+\s*c\s*$/, ''));
  const put = (t) => {
    const el = box.current;
    const [a, b] = [el.selectionStart, el.selectionEnd];
    onChange(value.slice(0, a) + t + value.slice(b));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(a + t.length, a + t.length); });
  };
  return (
    <div className="mt-input">
      <label htmlFor={id}>{label}</label>
      <input ref={box} id={id} type="text" value={value} placeholder={placeholder} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck="false" onChange={(e) => onChange(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && onEnter?.()} />
      {!small && <div className="mt-keys" role="group" aria-label="Signs to put in">{KEYS.map(([show, t]) => <button key={show} type="button" onClick={() => put(t)}>{show}</button>)}</div>}
      <p className="mt-reads">{got ? <Tex>{got.tex}</Tex> : value.trim() ? 'Keep typing. This is not a whole expression yet.' : ''}</p>
    </div>
  );
}

const clean = (s) => s.toLowerCase().replace(/^\s*[iy]\s*=/, '').replace(/\+\s*c\s*$/, '');

/** The student types an answer and is told whether it is right, in any form. `f` is what an integral was taken of, `same` an expression in x, `value` a number. */
export default function CheckMine({ f, same, value, halve }) {
  const [text, setText] = useState('');
  const [said, setSaid] = useState(null);
  const check = () => {
    const mine = tryRead(clean(text));
    if (!mine) { setSaid({ ok: false, say: 'I could not read that. Check the brackets.' }); return; }
    if (same) { setSaid(isSame(same, mine.f) ? { ok: true, say: 'Your answer and the book’s agree everywhere.' } : { ok: false, say: 'Not yet. Go back over your last two lines.' }); return; }
    if (value === undefined) { setSaid({ ...checkAnswer(f, mine.f), noC: !/\+\s*c\s*$/i.test(text) }); return; }
    const got = mine.f(0);
    const near = Math.abs(got - value) < 2e-3 * (1 + Math.abs(value));
    setSaid(near ? { ok: true, say: 'That is the exact value.' } : { ok: false, say: Math.abs(got + value) < 2e-3 ? 'Only the sign is wrong.' : halve && Math.abs(got - 2 * value) < 2e-3 ? 'That is 2I. Halve it.' : `Your answer is about ${got.toFixed(2).replace('-', '−')}. The value is about ${value.toFixed(2).replace('-', '−')}.` });
  };
  return (
    <div className="mt-check">
      <MathInput label={value === undefined ? 'Type your own answer' : 'Type the value you got'} placeholder={same ? '3x^2 + 1' : value === undefined ? 'sin(3x)/3 + C' : 'π/4'} value={text} onChange={(t) => { setText(t); setSaid(null); }} onEnter={check} />
      <button type="button" className="mt-btn" disabled={!text.trim()} onClick={check}>Check it</button>
      <p className={`mt-verdict ${said ? (said.ok ? 'is-ok' : 'is-off') : ''}`} role="status">
        {said && <><b>{said.ok ? 'Right.' : ''}</b> {said.say}{said.ok && said.noC ? ' Remember to write + C.' : ''}</>}
      </p>
    </div>
  );
}
