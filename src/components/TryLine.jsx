import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { play } from '../utils/sound';

const F = ({ a, b }) => <span className="tl-f"><span>{a}</span><span>{b}</span></span>;
const V = ({ children }) => <i>{children}</i>;

/** One short board question a subject, solved the way the lessons solve them. Plain HTML, so the homepage stays light. */
const QUESTIONS = [
  {
    id: 'physics',
    name: 'Physics',
    ask: <>Charges of 2 μC and 3 μC sit 30 cm apart. Find the force between them.</>,
    lines: [
      ['Coulomb’s law', <><V>F</V> = <F a={<><V>k</V> <V>q</V><sub>1</sub><V>q</V><sub>2</sub></>} b={<><V>r</V><sup>2</sup></>} /></>],
      ['Put the numbers', <><V>F</V> = <F a={<>9×10<sup>9</sup> × 2×10<sup>−6</sup> × 3×10<sup>−6</sup></>} b={<>(0.3)<sup>2</sup></>} /></>],
      ['Force', <><V>F</V> = 0.6 N, they repel</>],
    ],
    to: '/subjects/physics/chapters/electric-charges/notes',
    chapter: 'Electric Charges and Fields',
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    ask: <>1.17 g of NaCl is dissolved in 100 g of water. How far does the freezing point fall? (<V>K<sub>f</sub></V> = 1.86 K kg mol<sup>−1</sup>)</>,
    lines: [
      ['Molality', <><V>m</V> = <F a="1.17 / 58.5" b="0.100" /> = 0.2 mol kg<sup>−1</sup></>],
      ['Two ions, so i = 2', <>Δ<V>T<sub>f</sub></V> = <V>i K<sub>f</sub> m</V> = 2 × 1.86 × 0.2</>],
      ['Fall in freezing point', <>Δ<V>T<sub>f</sub></V> = 0.744 K</>],
    ],
    to: '/subjects/chemistry/chapters/solutions/notes',
    chapter: 'Solutions',
  },
  {
    id: 'mathematics',
    name: 'Maths',
    ask: <>Find ∫ <V>x</V> cos <V>x</V> d<V>x</V>.</>,
    lines: [
      ['Differentiate x, integrate cos x', <><V>u</V> = <V>x</V>, <V>v</V> = sin <V>x</V></>],
      ['By parts', <><V>x</V> sin <V>x</V> − ∫ sin <V>x</V> d<V>x</V></>],
      ['Finish the integral', <><V>x</V> sin <V>x</V> + cos <V>x</V> + <V>C</V></>],
    ],
    to: '/subjects/mathematics/chapters/integrals/notes',
    chapter: 'Integrals',
  },
];

export default function TryLine({ start }) {
  const [id, setId] = useState(QUESTIONS.some((q) => q.id === start) ? start : 'physics');
  const [seen, setSeen] = useState(1);
  const q = QUESTIONS.find((x) => x.id === id);
  const finished = seen === q.lines.length;

  const pick = (next) => {
    setId(next);
    setSeen(1);
  };

  return (
    <section className="tl" aria-labelledby="try-title">
      <div className="tl-say">
        <h2 id="try-title">Try one. Say the next line before you tap.</h2>
        <p>Every solution here opens like this, one step at a time, with the reason beside it. Start a chapter at Foundation, move to Board-ready, and finish with the Topper traps.</p>
        <div className="tl-pick" role="group" aria-label="Pick a question">
          {QUESTIONS.map((x) => (
            <button key={x.id} type="button" aria-pressed={x.id === id} onClick={() => pick(x.id)}>{x.name}</button>
          ))}
        </div>
      </div>

      <div className="tl-sheet">
        <p className="tl-ask">{q.ask}</p>
        <ol key={id} aria-live="polite">
          {q.lines.slice(0, seen).map(([why, maths]) => (
            <li key={why}>
              <span className="tl-why">{why}</span>
              <span className="tl-maths">{maths}</span>
            </li>
          ))}
        </ol>
        <div className="tl-act">
          {finished ? (
            <>
              <Link to={q.to} className="bt">Open {q.chapter} <ArrowRight size={18} aria-hidden="true" /></Link>
              <button type="button" className="bt is-plain" onClick={() => setSeen(1)}><RotateCcw size={16} aria-hidden="true" /> Again</button>
            </>
          ) : (
            <button type="button" className="bt" onClick={() => { play('line'); setSeen((n) => n + 1); }}>Next line</button>
          )}
        </div>
      </div>
    </section>
  );
}
