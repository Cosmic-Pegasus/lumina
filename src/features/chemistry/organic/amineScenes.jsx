/** Pictures for amines and diazonium salts. */
import React, { useState } from 'react';
import { Prose } from '../ChemBits';
import { Switch } from './Pictures';
import { Bars, CaughtCatalyst, Hub, Pair, Scene, Shared, Tubes } from './sceneKit';

const WHITE = '#f7f6ef';
const START = { word: 'nothing yet' };

/* ── Who is the strongest base? ───────────────────────────────────────── */

const CASES = [
  { name: 'Methyl, in water', group: 'CH₃', water: true, pkb: [3.38, 3.27, 4.22], rank: ['2nd', '1st', '3rd'], say: 'The 2° amine wins: a good push from two CH₃ groups, and still two H atoms for water to hold. The 3° ion has only one H for water, so it drops to last.' },
  { name: 'Ethyl, in water', group: 'C₂H₅', water: true, pkb: [3.29, 3.0, 3.25], rank: ['3rd', '1st', '2nd'], say: 'The 2° amine wins again. Ethyl groups push harder than methyl, so three of them just make up for the lost water, and 3° comes second.' },
  { name: 'As gases', group: 'R', water: false, pkb: null, rank: ['3rd', '2nd', '1st'], say: 'With no water around, only the push of the alkyl groups counts. More groups, more push: 3° wins.' },
];
const ARMS = [-90, 150, 30, 90];

export function WhoWins({ first = 0 }) {
  const [k, setK] = useState(first);
  const c = CASES[k];
  return (
    <div className="ch-stack">
      <Switch options={CASES.map((x) => x.name)} value={k} onChange={setK} label="Which amines, and where" />
      <div className="om-panel">
        <Scene box="0 0 390 222" className="is-wide" label={`${c.name}. ${c.say}`}>
          {[1, 2, 3].map((n) => {
            const x = 65 + (n - 1) * 130;
            const win = c.rank[n - 1] === '1st';
            return (
              <g key={n}>
                <Hub x={x} y={88} el="N" plus arms={ARMS.map((a, i) => (i < n ? { a, t: c.group } : { a, t: 'H', to: c.water ? 'water' : undefined }))} />
                <g className="om-note">
                  <text x={x} y="16" className="is-mid">{n}° amine</text>
                  <text x={x} y="184" className={`is-mid om-big ${win ? 'is-key' : ''}`}>{c.rank[n - 1]}</text>
                  {c.pkb && <text x={x} y="206" className="is-mid is-soft">pK<tspan className="is-sub" dy="3">b</tspan><tspan dy="-3"> {c.pkb[n - 1].toFixed(2)}</tspan></text>}
                </g>
              </g>
            );
          })}
        </Scene>
      </div>
      <Prose text={c.say} />
      <Prose className="is-soft" text="These are the ions formed after the amine takes H⁺. The steadier the ion, the stronger the base." />
    </div>
  );
}

const PkbScale = () => (
  <Bars label="pKb values in water. A shorter bar is a stronger base" unit="" rows={[{ name: 'Aniline', value: 9.38 }, { name: 'Ammonia', value: 4.75 }, { name: 'Benzylamine', value: 4.7, text: '4.70' }, { name: 'Ethanamine', value: 3.29 }, { name: 'Diethylamine', value: 3, text: '3.00', top: true }]} />
);

/* ── N–H bonds and boiling points ─────────────────────────────────────── */

const HoldOn = () => (
  <div className="ch-stack">
    <div className="om-panel">
      <Scene box="0 0 390 156" className="is-wide" label="A primary amine reaches two neighbours, a secondary amine one, a tertiary amine none">
        {[['1° amine', ['C₃H₇', 'H', 'H'], 'two N–H'], ['2° amine', ['C₂H₅', 'CH₃', 'H'], 'one N–H'], ['3° amine', ['CH₃', 'CH₃', 'CH₃'], 'no N–H']].map(([name, groups, count], i) => (
          <g key={name}>
            <Hub x={65 + i * 130} y={72} el="N" arms={groups.map((t, j) => ({ a: [-90, 150, 30][j], t, to: t === 'H' ? 'N' : undefined }))} />
            <g className="om-note"><text x={65 + i * 130} y="16" className="is-mid">{name}</text><text x={65 + i * 130} y="142" className={`is-mid ${i ? 'is-soft' : 'is-key'}`}>{count}</text></g>
          </g>
        ))}
      </Scene>
    </div>
    <Bars label="NCERT’s set with four carbons" rows={[{ name: 'n-C₄H₉NH₂, 1°', value: 350.8, top: true }, { name: '(C₂H₅)₂NH, 2°', value: 329.3 }, { name: 'C₂H₅N(CH₃)₂, 3°', value: 310.5 }]} />
    <Prose text="Each N–H can hold a neighbour. More hands holding on means more heat to pull the molecules apart." />
  </div>
);

/* ── Nitration ────────────────────────────────────────────────────────── */

const NITRO = [
  { name: 'Straight into the acid', rows: [{ name: 'Para', value: 51, top: true }, { name: 'Meta', value: 47 }, { name: 'Ortho', value: 2 }], say: 'The strong acid turns much of the aniline into C₆H₅NH₃⁺. That group sends –NO₂ to meta, which is why meta is so high.' },
  { name: 'Protected first', say: 'Acetylate first. The –NHCOCH₃ group does not pick up H⁺ here, and it sends –NO₂ mainly to para. Then remove the acetyl group with water.' },
];
function Nitration() {
  const [k, setK] = useState(0);
  return (
    <div className="ch-stack">
      <Switch options={NITRO.map((x) => x.name)} value={k} onChange={setK} label="How the nitration is done" />
      <div className="om-panel">
        <Pair items={k ? [{ title: 'Acetanilide, –NHCOCH₃', node: <Shared id="MOL18" ring label="Acetanilide" /> }, { title: 'Main product, p-nitroacetanilide', node: <Shared id="MOL46" label="p-Nitroacetanilide" /> }] : [{ title: 'Some aniline stays as –NH₂', node: <Shared id="MOL09" ring label="Aniline" />, say: 'Goes to ortho and para' }, { title: 'Much of it becomes –NH₃⁺', node: <Anilinium />, say: 'Goes to meta' }]} />
      </div>
      {k === 0 && <Bars label="What you get at 288 K" unit="%" rows={NITRO[0].rows} />}
      <Prose text={NITRO[k].say} />
    </div>
  );
}
const HEX = 'M0 -34 L29.4 -17 V17 L0 34 L-29.4 17 V-17 Z M22 -13 V13 M0 26 L-22 13 M-22 -13 L0 -26';
const Anilinium = () => (
  <Scene box="-70 -92 140 132" className="is-tiny" label="Anilinium ion, a ring carrying NH3 plus">
    <path className="om-bond" d={`${HEX} M0 -34 V-56`} /><g className="om-huge is-less"><text x="8" y="-64">NH₃⁺</text></g>
  </Scene>
);

/* ── The CH₂ gap ──────────────────────────────────────────────────────── */

const Gap = () => (
  <Pair
    items={[
      { title: 'Aniline, pKb 9.38', node: <Shared id="MOL09" ring on={[0]} label="Aniline. The lone pair of nitrogen is shared with the ring" />, say: 'Nitrogen sits on the ring, so its lone pair drifts into the ring. Less is left for H⁺.' },
      { title: 'Benzylamine, pKb 4.70', node: <Shared id="MOL10" on={[0]} label="Benzylamine. A CH2 group keeps the lone pair on nitrogen" />, say: 'One CH₂ stands in between and cuts the link. The lone pair stays on nitrogen, ready for H⁺.' },
    ]}
  />
);

const Caught = () => <CaughtCatalyst id="MOL09" at={0} say="Nitrogen gives its lone pair to AlCl₃ and turns positive. The catalyst is used up and the ring is now poor in electrons, so Friedel-Crafts fails." />;

/* ── The tests ────────────────────────────────────────────────────────── */

const Hinsberg = () => (
  <Tubes
    stages={[
      { name: 'Before', say: 'Three amines, and a bottle of benzenesulphonyl chloride, C₆H₅SO₂Cl.' },
      { name: 'Hinsberg’s reagent', say: '1° and 2° amines lose an N–H and give a solid. The 3° amine has no N–H, so it does not react.' },
      { name: 'Then KOH', say: 'The 1° solid still has one N–H. KOH takes that acidic H, so the solid dissolves. The 2° solid has none left, so it stays.' },
    ]}
    tubes={[
      { name: '1° amine', looks: [START, { solid: WHITE, word: 'solid', key: 1 }, { word: 'dissolves', key: 1 }] },
      { name: '2° amine', looks: [START, { solid: WHITE, word: 'solid', key: 1 }, { solid: WHITE, word: 'solid stays', key: 1 }] },
      { name: '3° amine', looks: [START, { oil: 1, word: 'no reaction' }, { oil: 1, word: 'no reaction' }] },
    ]}
  />
);

const Carbylamine = () => (
  <Tubes
    stages={[{ name: 'Before', say: 'Add chloroform and alcoholic KOH, then heat.' }, { name: 'After heating', say: 'Only a 1° amine has the two N–H bonds needed to make an isocyanide. You know it by its terrible smell.' }]}
    tubes={[{ name: '1° amine', looks: [START, { smell: 1, word: 'foul smell', key: 1 }] }, { name: '2° amine', looks: [START, { word: 'no smell' }] }, { name: '3° amine', looks: [START, { word: 'no smell' }] }]}
  />
);

const AzoDye = () => (
  <Tubes
    stages={[
      { name: 'Before', say: 'Cool both tubes in ice, to 273–278 K.' },
      { name: 'NaNO₂ and HCl', say: 'Aniline gives a diazonium salt that lasts in the cold. Ethanamine’s breaks up at once and N₂ bubbles out.' },
      { name: 'Then alkaline phenol', say: 'The diazonium salt joins phenol to make an orange dye. The other tube has nothing left to join.' },
    ]}
    tubes={[
      { name: 'Aniline', looks: [START, { word: 'clear, no gas' }, { tint: '#ee7a1d', solid: '#ee7a1d', word: 'orange dye', key: 1 }] },
      { name: 'Ethanamine', looks: [START, { gas: 1, word: 'bubbles of N₂', key: 1 }, { word: 'no dye' }] },
    ]}
  />
);

const BromineAniline = () => (
  <Tubes
    stages={[{ name: 'Bromine water added', say: 'Both start orange-brown.' }, { name: 'After shaking', say: 'The –NH₂ on the ring makes it so rich in electrons that three Br go in at once. White 2,4,6-tribromoaniline settles.' }]}
    tubes={[{ name: 'Aniline', looks: [{ tint: '#c9772f', word: 'orange-brown' }, { solid: WHITE, word: 'white solid', key: 1 }] }, { name: 'Ethanamine', looks: [{ tint: '#c9772f', word: 'orange-brown' }, { tint: '#e2b98d', word: 'no solid' }] }]}
  />
);

/* ── Keep the carbon, or lose it ──────────────────────────────────────── */

const ROUTES = [
  { name: 'The amide', say: 'Propanamide has three carbons. One of them is the C=O carbon.' },
  { name: 'LiAlH₄', say: 'The C=O carbon stays and becomes CH₂. Three carbons in, three carbons out: propan-1-amine.' },
  { name: 'Br₂ and NaOH', say: 'The C=O carbon leaves as carbonate, and the chain joins nitrogen. Three carbons in, two out: ethanamine.' },
];
function CountCarbons({ first = 0 }) {
  const [k, setK] = useState(first);
  const ball = (x, t, tone = '', r = 21) => <g className="om-slide" style={{ transform: `translateX(${x}px)` }}><circle className={`om-ball ${tone}`} cx="0" cy="62" r={r} /><text className="om-inball" x="0" y="66.5">{t}</text></g>;
  const lost = k === 2;
  const n = lost ? 166 : 226;
  return (
    <div className="ch-stack">
      <Switch options={ROUTES.map((r) => r.name)} value={k} onChange={setK} label="Reagent" />
      <div className="om-panel">
        <Scene box="0 0 300 128" label={ROUTES[k].say}>
          <path className="om-bond" d={`M46 62 H${n}`} />
          {ball(46, 'CH₃')}{ball(106, 'CH₂')}{ball(n, 'NH₂', 'is-x')}
          <g className="om-slide" style={{ transform: `translate(${lost ? 252 : 166}px, ${lost ? 26 : 0}px)`, opacity: lost ? 0.75 : 1 }}><circle className="om-ball is-block" cx="0" cy="62" r="21" /><text className="om-inball" x="0" y="66.5">{k === 1 ? 'CH₂' : 'C=O'}</text></g>
          <g className="om-note"><text x="106" y="20" className="is-mid is-key om-big">{lost ? '2 carbons' : '3 carbons'}</text>{lost && <text x="252" y="126" className="is-mid is-soft">leaves as Na₂CO₃</text>}</g>
        </Scene>
      </div>
      <Prose text={ROUTES[k].say} />
    </div>
  );
}

const Dissolve = () => (
  <Pair
    items={[
      { title: 'A small amine', node: <Scene box="50 -4 140 136" className="is-small" label="A small amine holding water with both of its hydrogens and its lone pair"><Hub x={115} y={64} el="N" arms={[{ a: 180, t: 'C₂H₅' }, { a: -45, t: 'H', to: 'water' }, { a: 45, t: 'H', to: 'water' }]} /></Scene>, say: 'Its N–H bonds and lone pair hold water, and the chain is short. It mixes with water.' },
      { title: 'Aniline', node: <Shared id="MOL09" ring label="Aniline, with its large ring" />, say: 'The large ring pushes water away, so aniline hardly dissolves.' },
    ]}
  />
);

export const AMINE_SCENES = {
  DT01: <Hinsberg />,
  DT02: <Carbylamine />,
  DT03: <AzoDye />,
  DT04: <BromineAniline />,
  G01: <WhoWins first={1} />,
  G02: <WhoWins />,
  G03: <Gap />,
  G04: <Nitration />,
  G05: <Caught />,
  G06: <HoldOn />,
  G10: <Dissolve />,
  G11: <WhoWins first={2} />,
  RT01: <WhoWins first={2} />,
  RT02: <Gap />,
  RT04: <HoldOn />,
  QD01: <WhoWins />,
  QD02: <Hinsberg />,
  QD03: <Carbylamine />,
  QD04: <CountCarbons />,
  QD05: <AzoDye />,
  QD06: <Nitration />,
  LM01: <PkbScale />,
  LM02: <WhoWins />,
  LM04: <CountCarbons />,
  LM05: <Nitration />,
  T01: <Nitration />,
  // looked up by the practice questions only
  'ask-bases': <Bars label="pKb values in water" unit="" rows={[{ name: 'C₆H₅NH₂', value: 9.38 }, { name: 'C₆H₅NHCH₃', value: 9.3, text: '9.30' }, { name: 'C₂H₅NH₂', value: 3.29 }, { name: '(C₂H₅)₂NH', value: 3, text: '3.00', top: true }]} />,
  'ask-methyl': <Bars label="pKb values in water. A shorter bar is a stronger base" unit="" rows={[{ name: 'C₆H₅NH₂', value: 9.38 }, { name: 'NH₃', value: 4.75 }, { name: '(CH₃)₃N', value: 4.22 }, { name: 'CH₃NH₂', value: 3.38 }, { name: '(CH₃)₂NH', value: 3.27, top: true }]} />,
};
