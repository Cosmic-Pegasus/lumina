import React from 'react';

const LEVEL = /(_\{[^}]*\}|\^\{[^}]*\}|[₀-₉₊₋]+|[⁰¹²³⁴-⁹⁺⁻]+)/;
const plainDigits = (s) => [...s].map((c) => '0123456789+−0123456789+−'['₀₁₂₃₄₅₆₇₈₉₊₋⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻'.indexOf(c)] || c).join('');

/** "S_{N}1", "KMnO₄" and "Fe^{2+}" with real small letters, lower or higher. */
const small = (word) => (!LEVEL.test(word) ? word : word.split(LEVEL).map((t, i) => {
  if (i % 2 === 0) return t;
  const Tag = t[0] === '_' || '₀₁₂₃₄₅₆₇₈₉₊₋'.includes(t[0]) ? 'sub' : 'sup';
  return <Tag key={i}>{plainDigits(t.replace(/^[_^]\{|\}$/g, ''))}</Tag>;
}));

/** Text whose words can travel: tapped here, they fly to wherever the same text stands next. See journey/glide.js. */
export default function Words({ text }) {
  const all = String(text || '').trim();
  return (
    <span className="gd-words" data-words={all}>
      {all.split(/\s+/).map((w, i) => (
        // the space sits between the words, so the text still wraps and copies as usual
        <React.Fragment key={i}>{i > 0 && ' '}<span>{small(w)}</span></React.Fragment>
      ))}
    </span>
  );
}

/** A quotation that is written out word by word when it first appears. */
export function Ink({ text }) {
  const all = String(text || '').trim().split(/\s+/);
  const gap = Math.min(55, 1300 / all.length);
  return all.map((w, i) => (
    <React.Fragment key={i}>{i > 0 && ' '}<span className="gd-ink" style={{ animationDelay: `${Math.round(260 + i * gap)}ms` }}>{w}</span></React.Fragment>
  ));
}
