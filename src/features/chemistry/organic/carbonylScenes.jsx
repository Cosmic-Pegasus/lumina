/** Pictures for aldehydes, ketones and carboxylic acids. */
import React, { useState } from 'react';
import { Prose } from '../ChemBits';
import { AtomLabel, BondLine, Drawing, drawingsOf, nameOf, useChapter } from './Molecule';
import { Switch } from './Pictures';
import { Bars, CaughtCatalyst, Cross, FourOn, Hub, Marked, Pair, Scene, Tubes, atom } from './sceneKit';

const YELLOW = '#f0d95e';
const BLUE = '#3b7fd0';
const RUST = '#a8432a';
const WHITE = '#f7f6ef';
const START = { word: 'no change yet' };

/* ── The tests ────────────────────────────────────────────────────────── */

const Tollens = () => (
  <Tubes
    stages={[{ name: 'Reagent added', say: 'Tollens’ reagent is colourless. Warm both tubes in hot water.' }, { name: 'After warming', say: 'The aldehyde gives electrons to Ag⁺. Silver metal coats the glass like a mirror. A ketone cannot do this.' }]}
    tubes={[{ name: 'Aldehyde', looks: [{ word: 'colourless' }, { mirror: 1, word: 'silver mirror', key: 1 }] }, { name: 'Ketone', looks: [{ word: 'colourless' }, { word: 'no mirror' }] }]}
  />
);

const Fehling = () => (
  <Tubes
    stages={[{ name: 'Reagent added', say: 'Fehling’s solution is deep blue because of Cu²⁺. Heat all three.' }, { name: 'After heating', say: 'Only the aldehyde with no ring on its –CHO turns Cu²⁺ into red-brown Cu₂O. Benzaldehyde and ketones stay blue.' }]}
    tubes={[
      { name: 'Ethanal', looks: [{ tint: BLUE, word: 'blue' }, { solid: RUST, word: 'red-brown', key: 1, more: 'Cu₂O' }] },
      { name: 'Benzaldehyde', looks: [{ tint: BLUE, word: 'blue' }, { tint: BLUE, word: 'stays blue' }] },
      { name: 'Propanone', looks: [{ tint: BLUE, word: 'blue' }, { tint: BLUE, word: 'stays blue' }] },
    ]}
  />
);

const Iodoform = () => (
  <Tubes
    stages={[{ name: 'I₂ and NaOH added', say: 'Look for CH₃ joined straight to C=O before you guess.' }, { name: 'After warming', say: 'Propanone and ethanal have CH₃–C=O, so yellow CHI₃ settles. Pentan-3-one has C₂H₅ on both sides, so nothing happens.' }]}
    tubes={[
      { name: 'Propanone', looks: [{ tint: '#c98a4a', word: 'brown' }, { solid: YELLOW, word: 'yellow solid', key: 1, more: 'CHI₃' }] },
      { name: 'Ethanal', looks: [{ tint: '#c98a4a', word: 'brown' }, { solid: YELLOW, word: 'yellow solid', key: 1, more: 'CHI₃' }] },
      { name: 'Pentan-3-one', looks: [{ tint: '#c98a4a', word: 'brown' }, { word: 'no solid' }] },
    ]}
  />
);

const Fizz = () => (
  <Tubes
    stages={[{ name: 'Before', say: 'Add NaHCO₃ solution to each tube.' }, { name: 'NaHCO₃ added', say: 'A carboxylic acid is strong enough to push CO₂ out, so it fizzes. Phenol and aldehydes are not.' }]}
    tubes={[{ name: 'Carboxylic acid', looks: [START, { gas: 1, word: 'fizzes', key: 1, more: 'CO₂' }] }, { name: 'Phenol', looks: [START, { word: 'no bubbles' }] }, { name: 'Aldehyde', looks: [START, { word: 'no bubbles' }] }]}
  />
);

const Dnp = () => (
  <Tubes
    stages={[{ name: 'Before', say: 'This test only asks one thing: is there a C=O of an aldehyde or a ketone?' }, { name: '2,4-DNP added', say: 'Both an aldehyde and a ketone give an orange solid. An acid or an alcohol does not.' }]}
    tubes={[{ name: 'Aldehyde', looks: [START, { solid: '#e8862e', word: 'orange solid', key: 1 }] }, { name: 'Ketone', looks: [START, { solid: '#e8862e', word: 'orange solid', key: 1 }] }, { name: 'Acid', looks: [START, { word: 'no solid' }] }]}
  />
);

const Bisulphite = () => (
  <Tubes
    stages={[{ name: 'Before', say: 'Saturated NaHSO₃ is a colourless solution.' }, { name: 'NaHSO₃ added', say: 'The small, open aldehyde adds NaHSO₃ and white crystals form. A crowded ketone does not let it in.' }, { name: 'Dilute acid added', say: 'Acid breaks the crystals apart and gives the pure aldehyde back. That is why this is used to purify aldehydes.' }]}
    tubes={[{ name: 'Aldehyde', looks: [START, { solid: WHITE, word: 'white crystals', key: 1 }, { word: 'aldehyde is back' }] }, { name: 'Crowded ketone', looks: [START, { word: 'no crystals' }, { word: 'no change' }] }]}
  />
);

/* ── A nucleophile walking up to C=O ──────────────────────────────────── */

const ATTACK = [
  { name: 'Methanal', left: ['H', 'H'], say: 'Two tiny H atoms. The carbon is wide open and strongly positive, so attack is fastest.' },
  { name: 'Ethanal', left: ['CH₃', 'H'], say: 'One CH₃ takes up some room and pushes electrons in, so the carbon is a little less positive. Slower.' },
  { name: 'Propanone', left: ['CH₃', 'CH₃'], say: 'Two CH₃ groups crowd the carbon and both push electrons in. Slowest of the three.' },
];
function Attack() {
  const [k, setK] = useState(0);
  const { left, name, say } = ATTACK[k];
  const big = left.filter((t) => t !== 'H').length;
  const ball = (x, y, r, t, tone = '') => <g key={`${x}${y}`}><circle className={`om-ball ${tone}`} cx={x} cy={y} r={r} /><text className="om-inball" x={x} y={y + 4.5}>{t}</text></g>;
  return (
    <div className="ch-stack">
      <Switch options={ATTACK.map((a) => a.name)} value={k} onChange={setK} label="Carbonyl compound" />
      <div className="om-panel">
        <Scene box="0 0 330 176" label={`${name}. ${say}`}>
          <path className="om-bond" d="M176 104 H262 M176 113 H262 M172 108 L112 66 M172 108 L112 150" />
          {[[112, 66], [112, 150]].map(([x, y], i) => ball(x, y, left[i] === 'H' ? 11 : 23, left[i], left[i] === 'H' ? '' : 'is-block'))}
          {ball(176, 108, 21, 'C', 'is-c')}
          {ball(268, 108, 21, 'O')}
          <g className="om-note"><text x="176" y="146" className="is-mid is-bad" style={{ fontSize: 20 - big * 4 }}>δ+</text><text x="268" y="146" className="is-mid is-key">δ−</text><text x="222" y="22" className="is-mid is-bad om-big">Nu⁻</text></g>
          <path className="om-ray is-hot" style={{ strokeWidth: 3.4 - big * 0.9 }} strokeDasharray={big === 2 ? '5 6' : undefined} d="M215 30 L189 78 M188 66 L189 78 L200 73" />
        </Scene>
      </div>
      <Prose text={say} />
    </div>
  );
}

function CrowdedRing() {
  const { molecules } = drawingsOf(useChapter().chapterId);
  const hits = (d) => d.atoms.map((a, i) => i).filter((i) => d.atoms[i].t === 'CH3' || d.atoms[i].t === 'H3C');
  const crowd = molecules.MOL65;
  return (
    <Pair
      items={[
        { title: 'Cyclohexanone', node: <Marked id="MOL64" label="Cyclohexanone with nothing near its carbonyl group" />, say: 'Nothing stands near the C=O, so CN⁻ gets in and the cyanohydrin forms well.' },
        { title: '2,2,6-Trimethylcyclohexanone', node: crowd && <Marked id="MOL65" on={hits(crowd)} label="2,2,6-Trimethylcyclohexanone. Three methyl groups stand beside the carbonyl group" />, say: 'Three CH₃ groups guard both sides of the C=O. CN⁻ cannot get close, so hardly any product forms.' },
      ]}
    />
  );
}

/* ── Boiling points and pairs of acids ────────────────────────────────── */

const Dimer = () => {
  const A = { C: atom(64, 62, 'C'), R: { x: 18, y: 62, el: 'C', t: 'H3C', rev: 1 }, O: atom(94, 24, 'O'), X: atom(94, 100, 'O'), H: atom(128, 100, 'H') };
  const B = { C: atom(246, 62, 'C'), R: atom(292, 62, 'C'), O: atom(216, 100, 'O'), X: atom(216, 24, 'O'), H: atom(182, 24, 'H') };
  B.R.t = 'CH3';
  return (
    <Scene box="-16 6 342 112" label="Two ethanoic acid molecules held face to face by two hydrogen bonds">
      {[A, B].map((m, i) => (
        <g key={i}>
          <BondLine a={m.C} b={m.R} o={1} /><BondLine a={m.C} b={m.O} o={2} /><BondLine a={m.C} b={m.X} o={1} /><BondLine a={m.X} b={m.H} o={1} />
          {Object.values(m).map((a, k) => <AtomLabel key={k} a={a} />)}
        </g>
      ))}
      <path className="om-hbond" d="M106 24 H172 M138 100 H204" />
    </Scene>
  );
};
const PairOfAcids = () => (
  <figure className="om-panel om-fig">
    <figcaption>Two acid molecules hold hands twice</figcaption>
    <Dimer />
    <Prose className="is-soft" text="Each acid gives one H and takes one H. The pair behaves like one big molecule, so it needs more heat to boil." />
  </figure>
);
const Boiling = () => <><Bars label="Boiling points at similar mass" rows={[{ name: 'Ethanoic acid', value: 391, top: true }, { name: 'Ethanol', value: 351 }, { name: 'Ethanal', value: 294 }, { name: 'Propane', value: 231 }]} /><PairOfAcids /></>;

/* ── Aldol or Cannizzaro? Count the α-hydrogens ───────────────────────── */

const sumAt = (d, i) => d.bonds.filter((b) => b.a === i || b.b === i).reduce((t, b) => t + b.o, 0);
const nextTo = (d, i) => d.bonds.filter((b) => b.a === i || b.b === i).map((b) => (b.a === i ? b.b : b.a));
/** The carbons beside C=O that carry hydrogen, and how many hydrogens in all. */
function alphaOf(d) {
  const link = d.bonds.find((b) => b.o === 2 && [b.a, b.b].some((i) => d.atoms[i].el === 'O'));
  const c = d.atoms[link.a].el === 'O' ? link.b : link.a;
  const list = nextTo(d, c).filter((i) => d.atoms[i].el === 'C').map((i) => [i, 4 - sumAt(d, i)]).filter(([i, h]) => h > 0 && !d.bonds.some((b) => b.o > 1 && (b.a === i || b.b === i)));
  return { at: list.map(([i]) => i), h: list.reduce((t, [, h]) => t + h, 0) };
}
function CountAlpha({ ids = ['MOL02', 'MOL03', 'MOL07', 'MOL04'] }) {
  const data = useChapter();
  const { molecules } = drawingsOf(data.chapterId);
  return (
    <div className="om-quad">
      {ids.filter((id) => molecules[id]).map((id) => {
        const { at, h } = alphaOf(molecules[id]);
        return (
          <figure key={id} className="om-panel om-fig">
            <Marked id={id} on={at} scale={1.15} label={`${nameOf(data, id)}, ${h} alpha hydrogens`} />
            <strong className={h ? 'is-key' : ''}>{h ? `${h} α-H, so aldol` : 'No α-H, so Cannizzaro'}</strong>
            <span className="om-lname">{nameOf(data, id)}</span>
          </figure>
        );
      })}
    </div>
  );
}

/* ── How far a halogen can pull ───────────────────────────────────────── */

const FAR = [
  { name: 'On carbon 2', at: 2, say: 'Right beside –COOH. The pull on the O–H is strong, so the acid is strongest.' },
  { name: 'On carbon 3', at: 1, say: 'One carbon further away. The pull has already faded a lot.' },
  { name: 'On carbon 4', at: 0, say: 'Two carbons further. Hardly any pull is left, so it acts almost like plain butanoic acid.' },
];
function FadingPull({ x: X_ = 'Br', name: full = 'Bromine', from = 0 }) {
  const [k, setK] = useState(from);
  const X = [46, 112, 178];
  const { at, say, name } = FAR[k];
  return (
    <div className="ch-stack">
      <Switch options={FAR.map((f) => f.name)} value={k} onChange={setK} label={`Where ${full.toLowerCase()} sits`} />
      <div className="om-panel">
        <Scene box="0 0 330 126" label={`${full} ${name.toLowerCase()} of butanoic acid. ${say}`}>
          {X.map((x, i) => i >= at && <circle key={x} className="om-share" style={{ opacity: 1 - (i - at) * 0.36 }} cx={x} cy="82" r="24" />)}
          <circle className="om-share" style={{ opacity: [0.75, 0.36, 0.12][k] }} cx="256" cy="82" r="30" />
          <path className="om-bond" d="M66 82 H92 M132 82 H158 M198 82 H222" /><path className="om-bond" d={`M${X[at]} 66 V44`} />
          <g className="om-huge is-less">{X.map((x) => <text key={x} x={x} y="88">C</text>)}<text x="262" y="88">COOH</text><text x={X[at]} y="36" className="is-br">{X_}</text></g>
          <g className="om-note">{X.map((x, i) => <text key={x} x={x} y="120" className="is-mid is-soft">{4 - i}</text>)}</g>
        </Scene>
      </div>
      <Prose text={say} />
    </div>
  );
}

const pk = (rows, label = 'pKa values. A shorter bar is a stronger acid') => <Bars label={label} unit="" rows={rows} />;
const AcidScale = () => pk([{ name: 'CH₃COOH', value: 4.76 }, { name: 'C₆H₅COOH', value: 4.19 }, { name: 'HCOOH', value: 3.75 }, { name: 'ClCH₂COOH', value: 2.86 }, { name: 'CF₃COOH', value: 0.23, top: true }]);
const RingAcids = () => pk([{ name: '4-Methoxy­benzoic', value: 4.46 }, { name: 'Benzoic', value: 4.19 }, { name: '4-Nitro­benzoic', value: 3.41, top: true }]);
const SpacerAcids = () => pk([{ name: 'Ethanoic', value: 4.76 }, { name: '2-Phenyl­ethanoic', value: 4.31 }, { name: 'Benzoic', value: 4.19, top: true }]);
const SixAcids = () => pk([{ name: 'Phenol', value: 10 }, { name: 'Ethanoic', value: 4.76 }, { name: '4-Methoxy­benzoic', value: 4.46 }, { name: 'Benzoic', value: 4.19 }, { name: '4-Nitro­benzoic', value: 3.41 }, { name: 'CF₃COOH', value: 0.23, top: true }]);

/* ── A ring with electrons pulled out of it ───────────────────────────── */

function MetaSeat() {
  const d = drawingsOf(useChapter().chapterId).molecules.MOL21;
  const poor = [[29.4, -17], [0, 34], [-29.4, -17]];
  const meta = [[29.4, 17], [-29.4, 17]];
  return (
    <figure className="om-panel om-fig">
      <Drawing d={d} box={[-118, -130, 118, 62]} scale={1.3} label="Benzoic acid. Ortho and para carbons are positive. Meta carbons are the least poor in electrons">
        {poor.map(([x, y]) => <circle key={`${x}${y}`} className="om-visit" cx={x} cy={y} r="11" />)}
        {meta.map(([x, y]) => <circle key={x} className="om-spot" cx={x} cy={y} r="11" />)}
        <g className="om-note"><text x="46" y="-18" className="is-bad">δ+ ortho</text><text x="-46" y="-18" className="is-end is-bad">ortho δ+</text><text x="0" y="60" className="is-mid is-bad">δ+ para</text><text x="46" y="26" className="is-key">meta</text><text x="-46" y="26" className="is-end is-key">meta</text></g>
      </Drawing>
      <Prose className="is-soft" text="–COOH pulls electrons out of the whole ring. Ortho and para lose the most. Meta is not rich, only less poor, so the new group goes there." />
    </figure>
  );
}

/* ── Acetal or hemiacetal ─────────────────────────────────────────────── */

const Acetals = () => (
  <Pair
    items={[
      { title: 'Hemiacetal', node: <FourOn groups={['H', 'OCH3', 'OH', 'CH3']} lit={[1, 2]} />, say: 'One –OCH₃ and one –OH on the same carbon. This is the halfway stage.' },
      { title: 'Acetal', node: <FourOn groups={['H', 'OCH3', 'OCH3', 'CH3']} lit={[1, 2]} />, say: 'Two –OCH₃ on the same carbon. If they sit on different carbons, it is only an ether.' },
    ]}
  />
);

const EasyHydrogen = () => (
  <Pair
    items={[
      { title: 'Aldehyde', node: <Scene box="0 0 200 116" className="is-small" label="An aldehyde. The hydrogen on the carbonyl carbon is easily taken"><circle className="om-spot" cx="146" cy="88" r="15" /><BondLine a={atom(100, 62, 'C')} b={atom(100, 16, 'O')} o={2} /><BondLine a={atom(100, 62, 'C')} b={atom(54, 88, 'R')} o={1} /><BondLine a={atom(100, 62, 'C')} b={atom(146, 88, 'H')} o={1} />{[atom(100, 62, 'C'), atom(100, 16, 'O'), atom(54, 88, 'R'), atom(146, 88, 'H')].map((a, i) => <AtomLabel key={i} a={a} />)}</Scene>, say: 'The H on C=O is easy to swap for OH, so even a mild reagent gives the acid.' },
      { title: 'Ketone', node: <Scene box="0 0 200 116" className="is-small" label="A ketone. A strong carbon to carbon bond would have to break"><BondLine a={atom(100, 62, 'C')} b={atom(100, 16, 'O')} o={2} /><BondLine a={atom(100, 62, 'C')} b={atom(54, 88, 'R')} o={1} /><BondLine a={atom(100, 62, 'C')} b={atom(146, 88, 'R')} o={1} />{[atom(100, 62, 'C'), atom(100, 16, 'O'), atom(54, 88, 'R'), atom(146, 88, 'R')].map((a, i) => <AtomLabel key={i} a={a} />)}<Cross x={176} y={62} /></Scene>, say: 'No H there. A strong C–C bond must break, which needs a strong reagent and heat.' },
    ]}
  />
);

const Caught = () => <CaughtCatalyst id="MOL21" at={0} say="AlCl₃ joins the oxygen of –COOH and is used up. The ring is also poor in electrons, so Friedel-Crafts fails." />;

const Dissolve = () => (
  <Pair
    items={[
      { title: 'Short chain', node: <Scene box="40 -4 150 136" className="is-small" label="A small ketone whose oxygen takes hydrogen bonds from water"><Hub x={115} y={64} el="O" arms={[{ a: 180, t: 'R' }]} takes={[-60, 60]} /></Scene>, say: 'The C=O oxygen takes hydrogen bonds from water, so small ones mix with water.' },
      { title: 'Long chain', node: <Scene box="6 -4 190 136" className="is-small" label="A long chain that water cannot hold"><rect className="om-body" x="22" y="47" width="120" height="34" rx="17" /><text className="om-inbody" x="82" y="69">long chain</text><circle className="om-ball" cx="166" cy="64" r="14" /><text className="om-inball" x="166" y="68.5">O</text><path className="om-bond" d="M142 64 H152" /></Scene>, say: 'A long oily chain pushes water away, and one oxygen cannot make up for it.' },
    ]}
  />
);

export const ALDEHYDE_SCENES = {
  DT01: <Tollens />,
  DT02: <Fehling />,
  DT03: <Iodoform />,
  DT04: <Fizz />,
  DT05: <Dnp />,
  DT06: <Bisulphite />,
  G01: <Attack />,
  G02: <AcidScale />,
  G03: <RingAcids />,
  G04: <Boiling />,
  G07: <Caught />,
  G09: <EasyHydrogen />,
  G11: <PairOfAcids />,
  QD01: <Iodoform />,
  QD04: <Attack />,
  QD05: <AcidScale />,
  TW01: <FadingPull />,
  TW03: <SpacerAcids />,
  LM01: <Fehling />,
  LM02: <AcidScale />,
  LM03: <Caught />,
  LM05: <CountAlpha />,
  LM06: <Iodoform />,
  T01: <Fehling />,
  T02: <MetaSeat />,
  T06: <CrowdedRing />,
  T07: <Acetals />,
  T08: <Dissolve />,
  // looked up by the practice questions only
  'ask-six': <SixAcids />,
  'ask-fluoro': <FadingPull x="F" name="Fluorine" from={1} />,
  'ask-nitro': pk([{ name: 'CH₃COOH', value: 4.76 }, { name: 'C₆H₅COOH', value: 4.19 }, { name: 'HCOOH', value: 3.75 }, { name: 'O₂NCH₂COOH', value: 1.68, top: true }]),
};
