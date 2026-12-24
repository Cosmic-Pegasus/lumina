import React, { useId, useState } from 'react';

/** Relative atomic masses the way the board gives them. */
const MASS = {
  H: 1, He: 4, Li: 7, Be: 9, B: 11, C: 12, N: 14, O: 16, F: 19, Ne: 20, Na: 23, Mg: 24, Al: 27, Si: 28, P: 31, S: 32, Cl: 35.5, Ar: 40, K: 39, Ca: 40,
  Ti: 48, V: 51, Cr: 52, Mn: 55, Fe: 56, Co: 59, Ni: 58.7, Cu: 63.5, Zn: 65, Br: 80, Ag: 108, Sn: 119, I: 127, Ba: 137, Pt: 195, Au: 197, Hg: 200.6, Pb: 207,
};
const TRY = ['CaCl2', 'K2SO4', 'C6H12O6', 'Na2SO4.10H2O'];
const SMALL = '₀₁₂₃₄₅₆₇₈₉';

/** "Al2(SO4)3" and "Na2SO4.10H2O" → { Al: 2, S: 3, O: 12 }. Returns { error } when it cannot be read. */
export function countAtoms(raw) {
  const text = String(raw).replace(/[₀-₉]/g, (c) => SMALL.indexOf(c)).replace(/\s+/g, '').replace(/[·•*]/g, '.').replace(/[[{]/g, '(').replace(/[\]}]/g, ')');
  const total = {};
  for (const piece of text.split('.').filter(Boolean)) {
    const [, times, body] = /^(\d*)(.*)$/.exec(piece);
    const stack = [{}];
    const parts = body.match(/[A-Z][a-z]?\d*|\(|\)\d*|./g) || [];
    for (const p of parts) {
      const el = /^([A-Z][a-z]?)(\d*)$/.exec(p);
      if (p === '(') stack.push({});
      else if (p[0] === ')') {
        if (stack.length < 2) return { error: 'One bracket has no partner.' };
        const inside = stack.pop();
        const top = stack[stack.length - 1];
        Object.entries(inside).forEach(([k, n]) => { top[k] = (top[k] || 0) + n * (Number(p.slice(1)) || 1); });
      } else if (el) {
        if (!MASS[el[1]]) return { error: `${el[1]} is not in this small table.` };
        const top = stack[stack.length - 1];
        top[el[1]] = (top[el[1]] || 0) + (Number(el[2]) || 1);
      } else return { error: 'Begin each element with a capital letter, as in NaCl.' };
    }
    if (stack.length > 1) return { error: 'One bracket is still open.' };
    Object.entries(stack[0]).forEach(([k, n]) => { total[k] = (total[k] || 0) + n * (Number(times) || 1); });
  }
  return { atoms: total };
}

const neat = (n) => String(Math.round(n * 100) / 100);
const pretty = (s) => s.replace(/([A-Za-z)])(\d+)/g, (_, a, n) => a + [...n].map((d) => SMALL[d]).join('')).replace(/\./g, '·');

/** Type a formula and see its molar mass, with the sum written out as you would on paper. */
export default function MolarMass() {
  const id = useId();
  const [text, setText] = useState('CaCl2');
  const { atoms, error } = countAtoms(text);
  const list = Object.entries(atoms || {});
  const sum = list.reduce((t, [el, n]) => t + MASS[el] * n, 0);
  return (
    <div className="ct-mass">
      <label htmlFor={id}>Type a formula</label>
      <input id={id} value={text} onChange={(e) => setText(e.target.value.slice(0, 40))} autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck="false" />
      <div className="ct-try">{TRY.map((f) => <button key={f} type="button" aria-pressed={f === text} onClick={() => setText(f)}>{pretty(f)}</button>)}</div>
      <div className="ct-sum" aria-live="polite">
        {error ? <p>{error}</p> : list.length > 0 && (
          <>
            <p>{list.map(([el, n]) => `${n > 1 ? `${n} × ` : ''}${neat(MASS[el])}`).join(' + ')}</p>
            <p><strong>{neat(sum)}</strong> g mol⁻¹</p>
            <p className="gd-small">{list.map(([el, n]) => `${n} ${el}`).join(', ')}</p>
          </>
        )}
      </div>
    </div>
  );
}
