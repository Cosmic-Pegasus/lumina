import React, { useEffect, useRef, useState } from 'react';
import { useCalm } from '../../../utils/motion';
import { Prose, T } from '../ChemBits';
import { LADDER } from '../chemOrganic';
import { AtomLabel, BondLine, Charge, Drawing, Mol, drawingsOf, nameOf, useChapter } from './Molecule';

const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => 1 - (1 - t) ** 3;

/** A number that glides to its target, or jumps when motion is reduced. */
export function useGlide(target, ms = 800) {
  const reduce = useCalm();
  const [v, setV] = useState(target);
  const now = useRef(target);
  useEffect(() => {
    if (reduce || now.current === target) {
      now.current = target;
      setV(target);
      return undefined;
    }
    let raf;
    let start;
    const from = now.current;
    const tick = (t) => {
      start ??= t;
      const k = Math.min(1, (t - start) / ms);
      now.current = lerp(from, target, ease(k));
      setV(now.current);
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, reduce, ms]);
  return v;
}

export const Switch = ({ options, value, onChange, label }) => (
  <div className="om-switch" role="group" aria-label={label}>
    {options.map((o, i) => <button key={o} type="button" aria-pressed={i === value} onClick={() => onChange(i)}><T>{o}</T></button>)}
  </div>
);

/* ── SN2: the umbrella ────────────────────────────────────────────────── */

const Delta = ({ x, y }) => <text className="om-delta" x={x} y={y}>δ−</text>;

/** s = 0 before, 0.5 transition state, 1 after. */
function UmbrellaDrawing({ s }) {
  const C = { x: 170, y: 84, el: 'C', t: 'C' };
  const near = Math.abs(s - 0.5);
  const inX = C.x - (s < 0.5 ? lerp(112, 66, s * 2) : lerp(66, 48, s * 2 - 1));
  const outX = C.x + (s < 0.5 ? lerp(48, 66, s * 2) : lerp(66, 112, s * 2 - 1));
  const tip = lerp(-20, 20, s);
  const H = [{ x: C.x + tip, y: 34 }, { x: C.x + tip - 13, y: 131 }, { x: C.x + tip + 17, y: 122 }].map((h) => ({ ...h, el: 'H', t: 'H' }));
  const O = { x: inX, y: C.y, el: 'O', t: 'HO', rev: 1, ...(s < 0.25 && { q: -1 }) };
  const X = { x: outX, y: C.y, el: 'Cl', t: 'Cl', ...(s > 0.75 && { q: -1 }) };
  const ts = Math.max(0, 1 - near * 4);
  return (
    <svg data-own="" className="om-scene" viewBox="10 10 320 142" role="img" aria-label={s < 0.25 ? 'OH⁻ lines up behind the carbon, opposite chlorine' : s > 0.75 ? 'The alcohol, turned inside out, and a free chloride ion' : 'The transition state: OH and Cl both half bonded to carbon'}>
      {/* a bond being made or broken is dashed, exactly as the board wants it */}
      <BondLine a={O} b={C} o={1} className={s < 0.9 ? 'is-partial' : ''} opacity={Math.min(1, s * 2.4)} />
      <BondLine a={C} b={X} o={1} className={s > 0.1 ? 'is-partial' : ''} opacity={Math.min(1, (1 - s) * 2.4)} />
      <BondLine a={C} b={H[0]} o={1} />
      <BondLine a={C} b={H[2]} o={1} s="hash" />
      <BondLine a={C} b={H[1]} o={1} s="wedge" />
      {[C, ...H, O, X].map((a, i) => <AtomLabel key={i} a={a} />)}
      <g opacity={ts}>
        <Delta x={inX} y={C.y - 16} />
        <Delta x={outX} y={C.y - 16} />
        <path className="om-bracket" d="M76 22 H66 V146 H76 M264 22 H274 V146 H264" />
        <text className="om-dagger" x="284" y="32">‡</text>
      </g>
    </svg>
  );
}

const UMBRELLA = ['Before', 'Transition state', 'After'];
const UMBRELLA_SAYS = [
  'OH⁻ comes in from the back, exactly opposite chlorine. The three H atoms lean away from the chlorine.',
  'Both bonds are half made, so both are dashed. The three H atoms lie flat in one plane, and carbon has five neighbours for an instant.',
  'Chlorine has left. The H atoms have flipped to the other side, like an umbrella in the wind. This is inversion.',
];

export function Umbrella() {
  const [k, setK] = useState(0);
  const s = useGlide(k / 2);
  return (
    <div className="ch-stack">
      <Switch options={UMBRELLA} value={k} onChange={setK} label="Stage of the reaction" />
      <div className="om-panel"><UmbrellaDrawing s={s} /></div>
      <Prose text={UMBRELLA_SAYS[k]} />
    </div>
  );
}

/** The three pictures a board answer needs, held still. */
export const UmbrellaStill = () => (
  <ol className="om-frames">
    {UMBRELLA.map((u, i) => <li key={u}><UmbrellaDrawing s={i / 2} /><span>{u}</span></li>)}
  </ol>
);

/* ── Energy curves ────────────────────────────────────────────────────── */

function Curve({ two }) {
  const d = two
    ? 'M40 156 C76 156 80 40 116 40 C146 40 148 104 170 104 C190 104 194 72 214 72 C246 72 250 186 292 186'
    : 'M40 156 C104 156 112 46 160 46 C212 46 216 186 292 186';
  return (
    <svg className="om-scene" viewBox="0 0 316 240" role="img" aria-label={two ? 'SN1 energy curve: a tall first peak, a valley, then a lower second peak' : 'SN2 energy curve: a single peak'}>
      <path className="om-axis" d="M24 14 V218 H302 M20 20 L24 12 L28 20 M296 214 L304 218 L296 222" />
      <path className="om-guide" d={two ? 'M40 156 H116 M170 104 H214 M170 108 V128' : 'M40 156 H160'} />
      <path className={`om-curve ${two ? 'is-two' : ''}`} d={d} />
      <path className="om-ea" d={two ? 'M116 152 V48 M112 55 L116 46 L120 55 M112 145 L116 154 L120 145 M214 101 V79 M210.5 84 L214 77 L217.5 84' : 'M160 152 V54 M156 61 L160 52 L164 61 M156 145 L160 154 L164 145'} />
      <g className="om-note">
        {two ? (
          <>
            <text x="116" y="30" className="is-mid">Slow step</text>
            <text x="224" y="62" className="is-mid">Fast step</text>
            <text x="122" y="104">E<tspan className="is-sub" dy="4">a1</tspan></text>
            <text x="207" y="124">E<tspan className="is-sub" dy="4">a2</tspan></text>
            <text x="172" y="142" className="is-mid is-key">Carbocation</text>
          </>
        ) : (
          <>
            <text x="160" y="34" className="is-mid is-key">Transition state</text>
            <text x="168" y="116">E<tspan className="is-sub" dy="4">a</tspan></text>
          </>
        )}
        <text x="34" y="176">R–X + OH⁻</text>
        <text x="298" y="205" className="is-end">R–OH + X⁻</text>
        <text x="302" y="235" className="is-end is-soft">Progress of reaction</text>
        <text x="32" y="20" className="is-soft">Energy</text>
      </g>
    </svg>
  );
}

export const EnergyCurves = () => (
  <div className="om-pairs">
    <figure className="om-panel">
      <figcaption><T>{'$\\text{S}_\\text{N}2$: one step, one peak'}</T></figcaption>
      <Curve />
    </figure>
    <figure className="om-panel">
      <figcaption><T>{'$\\text{S}_\\text{N}1$: two steps, two peaks'}</T></figcaption>
      <Curve two />
    </figure>
  </div>
);

/* ── SN1: a flat carbocation, attacked from both faces ────────────────── */

const FACES = ['Bromide has left', 'Attack from the front', 'Attack from the back'];
const FACE_SAYS = [
  'The carbocation is flat. Its empty p orbital is open equally on both sides, so OH⁻ has no favourite.',
  'Attack on the side bromide left from keeps the arrangement. That is retention.',
  'Attack on the other side turns the arrangement over. That is inversion.',
];

export function TwoFaces() {
  const [k, setK] = useState(0);
  const C = { x: 158, y: 104, el: 'C', t: 'C', q: 1 };
  const arms = [{ x: 96, y: 118, el: 'C', t: 'H3C', rev: 1 }, { x: 200, y: 126, el: 'C', t: 'C2H5' }, { x: 214, y: 84, el: 'H', t: 'H' }];
  const oh = (y) => ({ x: 158, y, el: 'O', t: 'OH', q: -1 });
  return (
    <div className="ch-stack">
      <Switch options={FACES} value={k} onChange={setK} label="Side of attack" />
      <div className="om-faces">
        <div className="om-panel">
          <svg className="om-scene" viewBox="40 0 240 208" role="img" aria-label="A flat carbocation with its empty p orbital above and below the plane">
            <path className="om-plane" d="M62 138 L112 70 H262 L212 138 Z" />
            <path className={`om-lobe ${k === 1 ? 'is-lit' : ''}`} d="M158 94 C132 62 142 34 158 34 C174 34 184 62 158 94 Z" />
            <path className={`om-lobe ${k === 2 ? 'is-lit' : ''}`} d="M158 114 C132 146 142 174 158 174 C174 174 184 146 158 114 Z" />
            {arms.map((a) => <BondLine key={a.t} a={C} b={a} o={1} />)}
            {[C, ...arms].map((a) => <AtomLabel key={a.t} a={a} />)}
            {k !== 2 && <g opacity={k ? 1 : 0.55}><AtomLabel a={oh(18)} /></g>}
            {k !== 1 && <g opacity={k ? 1 : 0.55}><AtomLabel a={oh(192)} /></g>}
          </svg>
        </div>
        <div className="om-half">
          {[['MOL22', 1, 'Retention'], ['MOL21', 2, 'Inversion']].map(([id, n, word]) => (
            <div key={id} className={k && k !== n ? 'is-off' : ''}>
              <strong>50%</strong>
              <Mol id={id} />
              <span>{word}</span>
            </div>
          ))}
        </div>
      </div>
      <Prose text={FACE_SAYS[k]} />
      <Prose text="The two alcohols are mirror images. In equal amounts their rotations cancel, so the mixture is optically inactive. This is racemisation." className="is-soft" />
    </div>
  );
}

/* ── E2: the transition state, then the choice of hydrogen ────────────── */

export function EliminationState() {
  const at = (x, y, el, t, more) => ({ x, y, el, t, ...more });
  const [O, H, Cb, Ca, Br, M1, M2, H1, H2] = [
    at(46, 40, 'O', 'HO', { rev: 1 }), at(104, 40, 'H', 'H'), at(132, 98, 'C', 'C'), at(196, 98, 'C', 'C'), at(226, 156, 'Br', 'Br'),
    at(84, 98, 'C', 'H3C', { rev: 1 }), at(244, 98, 'C', 'CH3'), at(126, 146, 'H', 'H'), at(202, 50, 'H', 'H'),
  ];
  return (
    <div className="om-panel">
      <svg className="om-scene" viewBox="14 8 300 172" role="img" aria-label="The transition state: base to hydrogen, hydrogen to carbon and carbon to bromine are half bonds, and the double bond is half formed">
        <BondLine a={O} b={H} o={1} className="is-partial" />
        <BondLine a={H} b={Cb} o={1} className="is-partial" />
        <BondLine a={Ca} b={Br} o={1} className="is-partial" />
        <BondLine a={{ ...Cb, y: 95 }} b={{ ...Ca, y: 95 }} o={1} />
        <BondLine a={{ ...Cb, y: 102 }} b={{ ...Ca, y: 102 }} o={1} className="is-partial" />
        {[M1, H1].map((a) => <BondLine key={a.t} a={Cb} b={a} o={1} />)}
        {[M2, H2].map((a) => <BondLine key={a.t} a={Ca} b={a} o={1} />)}
        {[O, H, Cb, Ca, Br, M1, M2, H1, H2].map((a, i) => <AtomLabel key={i} a={a} />)}
        <Delta x={40} y={22} />
        <Delta x={256} y={150} />
        <text className="om-greek" x="150" y="84">β</text>
        <text className="om-greek" x="180" y="84">α</text>
      </svg>
    </div>
  );
}

const SIDES = {
  inner: { id: 'MOL23', word: 'Major', text: 'Two alkyl groups sit on the double bond. The more substituted alkene is more stable, so this is the main product.' },
  end: { id: 'but1ene', word: 'Minor', text: 'Only one alkyl group sits on the double bond, so less of this forms.' },
};

export function WhichHydrogen() {
  const [side, setSide] = useState(null);
  const pick = SIDES[side];
  return (
    <div className="ch-stack">
      <Prose text="2-Bromobutane has a β-hydrogen on both sides. Which one does the base take?" />
      <div className="om-choice">
        <button type="button" aria-pressed={side === 'inner'} onClick={() => setSide('inner')}><strong>From carbon 3</strong><span><T>the CH₂ inside the chain</T></span></button>
        <button type="button" aria-pressed={side === 'end'} onClick={() => setSide('end')}><strong>From carbon 1</strong><span><T>the CH₃ at the end</T></span></button>
      </div>
      <div className="om-outcome" aria-live="polite">
        {pick ? (
          <>
            <Mol id={pick.id} />
            <div><strong className={side === 'inner' ? 'is-good' : ''}>{pick.word} product</strong><Prose text={pick.text} /></div>
          </>
        ) : (
          <p className="ch-prose is-soft">Tap a side to see the alkene it gives.</p>
        )}
      </div>
    </div>
  );
}

/* ── The nitro ladder ─────────────────────────────────────────────────── */

const HEAT = { MOL30: 1, MOL33: 0.52, MOL35: 0.36, MOL36: 0.2 };

export function Ladder({ meta = true }) {
  const data = useChapter();
  const rows = [...Object.keys(LADDER), ...(meta ? ['mnitro'] : [])];
  return (
    <ol className="om-ladder">
      {rows.map((id) => (
        <li key={id} className={id === 'mnitro' ? 'is-meta' : ''}>
          <Drawing d={drawingsOf(data.chapterId).molecules[id]} scale={0.86} label={nameOf(data, id)} />
          <div>
            <span className="om-lname"><T>{nameOf(data, id)}</T></span>
            <strong><T>{LADDER[id] || 'No help from meta'}</T></strong>
            <i style={{ width: `${(HEAT[id] || 1) * 100}%` }} aria-hidden="true" />
          </div>
        </li>
      ))}
    </ol>
  );
}

export { Charge };
