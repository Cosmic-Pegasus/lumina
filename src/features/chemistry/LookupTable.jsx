import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { T } from './ChemBits';
import { tally } from './chemInorganic';

const SWATCH = {
  colourless: 'clear', purple: 'titanium', blue: 'blue', green: 'nickel', violet: 'violet', pink: 'pink', yellow: 'iron', red: 'red',
  orange: 'dichromate', 'dark purple': 'permanganate', 'dark green': 'manganate',
};

const ONE = 'colourless|purple|blue|green|violet|pink|yellow|orange|red';
/** A colour as it is said: "dark green", "pale blue", "yellow-orange". */
const SAID = new RegExp(`\\b((?:dark |deep |pale |light |bright )?(?:${ONE})(?:-(?:${ONE}))?)\\b`, 'i');
const hueOf = (said) => SWATCH[said.toLowerCase()] || SWATCH[said.toLowerCase().split(/[ -]/).pop()];

/** Ions whose shade differs from the usual one, matched to the tubes on the chapter's first page. */
const OWN = { 'Co²⁺': 'cobalt', 'V³⁺': 'vanadium' };

/** "Ti³⁺ (purple), V⁴⁺ (blue)" with a dot of each colour in front of its name. */
function ColourCell({ children }) {
  const lines = String(children).split(/(?<=\)),\s*/);
  if (lines.length > 1) return lines.map((l) => <span key={l} className="df-line"><ColourCell>{l}</ColourCell></span>);
  const ion = Object.keys(OWN).find((k) => lines[0].includes(k));
  const parts = lines[0].replace(/\(((?:dark |colourless|purple|blue|green|violet|pink|yellow|orange|red)[^()]*)\)$/i, '$1').split(SAID);
  return parts.map((p, i) =>
    i % 2 ? (
      <span key={i} className="df-colour"><span className={`df-swatch hue-${OWN[ion] || hueOf(p)}`} aria-hidden="true" />{p}</span>
    ) : (
      <T key={i}>{p}</T>
    )
  );
}

/** A table to learn. Hidden mode leaves the first column and gives back one row per tap. */
export default function LookupTable({ title, columns, rows }) {
  const [testing, setTesting] = useState(false);
  const [open, setOpen] = useState([]);
  const colour = columns.findIndex((c) => /colour/i.test(c));
  const toggle = () => {
    setTesting((t) => !t);
    setOpen([]);
  };
  return (
    <div className="df-tablewrap">
      <table className={`df-table cols-${columns.length} ${testing ? 'is-testing' : ''}`} aria-label={title}>
        <thead>
          <tr>{columns.map((c) => <th key={c} scope="col"><T>{c}</T></th>)}</tr>
        </thead>
        <tbody>
          {rows.map((r, i) => {
            const shut = testing && !open.includes(i);
            return (
              <tr key={i} className={shut ? 'is-shut' : ''}>
                <th scope="row"><T>{r[0]}</T></th>
                {shut ? (
                  <td className="df-peek" colSpan={columns.length - 1}>
                    <button type="button" onClick={() => setOpen((o) => [...o, i])}>Say it, then check</button>
                  </td>
                ) : (
                  r.slice(1).map((cell, k) => (
                    <td key={k}>
                      <span className="df-th" aria-hidden="true"><T>{columns[k + 1]}</T></span>
                      <span>{k + 1 === colour ? <ColourCell>{cell}</ColourCell> : <T>{cell}</T>}</span>
                    </td>
                  ))
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
      <button type="button" className="gd-text-btn" aria-pressed={testing} onClick={toggle}>{testing ? 'Show the whole table' : 'Hide the table and test me'}</button>
    </div>
  );
}

/** Both sides of an equation counted, so a student sees why the equation is balanced. */
export function Tally({ raw }) {
  const t = tally(raw);
  return (
    <>
      {(t.left || t.atoms) && (
        <p className="df-tally">
          <Check size={15} strokeWidth={2.4} aria-hidden="true" />
          {t.atoms ? <span>Atoms balance: <T>{t.atoms}</T></span> : <span>Charge balances. Left: <T>{t.left}</T>. Right: <T>{t.right}</T>.</span>}
        </p>
      )}
      {t.note && <p className="gd-small"><T>{t.note}</T></p>}
    </>
  );
}
