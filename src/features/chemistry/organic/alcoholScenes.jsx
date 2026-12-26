/** Pictures for alcohols, phenols and ethers. */
import React, { useState } from 'react';
import { Prose } from '../ChemBits';
import { MechanismPlayer } from './Mechanism';
import { AtomLabel, BondLine, Drawing, Reaction, drawingsOf, useChapter } from './Molecule';
import { Switch } from './Pictures';
import { Bars, Cross, Dipole, FourOn, Hub, Marked, Pair, Scene, Tubes, atom, spin } from './sceneKit';

const FeCl3 = '#e3c25a';
const YELLOW = '#f0d95e';

/* ── The tests ────────────────────────────────────────────────────────── */

const Lucas = () => (
  <Tubes
    ask="Time after adding Lucas reagent"
    stages={[
      { name: 'At once', say: 'The 3° alcohol turns cloudy straight away. Its cation forms easily, so it becomes the chloride at once.' },
      { name: 'After 5 minutes', say: 'Now the 2° alcohol has gone cloudy too. The cloud is the alkyl chloride, which does not dissolve.' },
      { name: 'Much later', say: 'The 1° alcohol is still clear. It needs heating before it reacts.' },
    ]}
    tubes={[
      { name: '3° alcohol', looks: [{ cloud: 1, word: 'cloudy', key: 1 }, { cloud: 1, word: 'cloudy', key: 1 }, { cloud: 1, word: 'cloudy', key: 1 }] },
      { name: '2° alcohol', looks: [{ word: 'clear' }, { cloud: 1, word: 'cloudy', key: 1 }, { cloud: 1, word: 'cloudy', key: 1 }] },
      { name: '1° alcohol', looks: [{ word: 'clear' }, { word: 'clear' }, { word: 'clear' }] },
    ]}
  />
);

const BrominePhenol = () => (
  <Tubes
    stages={[{ name: 'Bromine water added', say: 'Both tubes start orange-brown, the colour of bromine water.' }, { name: 'After shaking', say: 'Phenol uses up the bromine. The colour goes and white 2,4,6-tribromophenol settles. Ethanol does not react.' }]}
    tubes={[
      { name: 'Phenol', looks: [{ tint: '#c9772f', word: 'orange-brown' }, { solid: '#f7f6ef', word: 'white solid', key: 1 }] },
      { name: 'Ethanol', looks: [{ tint: '#c9772f', word: 'orange-brown' }, { tint: '#c9772f', word: 'no change' }] },
    ]}
  />
);

const Ferric = () => (
  <Tubes
    stages={[{ name: 'Before', say: 'Neutral ferric chloride is a pale yellow solution.' }, { name: 'FeCl₃ added', say: 'Phenol gives a violet colour. An alcohol leaves the yellow as it is.' }]}
    tubes={[
      { name: 'Phenol', looks: [{ word: 'colourless' }, { tint: '#7a3fa0', word: 'violet', key: 1 }] },
      { name: 'Ethanol', looks: [{ word: 'colourless' }, { tint: FeCl3, word: 'stays yellow' }] },
    ]}
  />
);

const Iodoform = () => (
  <Tubes
    stages={[{ name: 'I₂ and NaOH added', say: 'Warm both tubes gently and wait.' }, { name: 'After warming', say: 'Ethanol has the CH₃CH(OH)– part, so yellow iodoform, CHI₃, settles. Methanol does not have it.' }]}
    tubes={[
      { name: 'Ethanol', looks: [{ tint: '#c98a4a', word: 'brown' }, { solid: YELLOW, word: 'yellow solid', key: 1, more: 'CHI₃' }] },
      { name: 'Methanol', looks: [{ tint: '#c98a4a', word: 'brown' }, { word: 'no solid' }] },
    ]}
  />
);

/* ── Hydrogen bonds ───────────────────────────────────────────────────── */

const RING = [[0, -34], [29.4, -17], [29.4, 17], [0, 34], [-29.4, 17], [-29.4, -17]].map(([x, y]) => ({ x, y, el: 'C' }));
const flip = (p) => ({ x: p.y, y: p.x, el: 'C' });
const Ring = ({ x = 0, y = 0, side }) => (
  <g transform={`translate(${x} ${y})`}>
    {RING.map((p, i) => { const [a, b] = [p, RING[(i + 1) % 6]].map(side ? flip : (v) => v); return <BondLine key={i} a={a} b={b} o={i % 2 ? 1 : 2} c={[0, 0]} />; })}
  </g>
);
const Lab = (x, y, el, t = el, more) => <AtomLabel a={{ x, y, el, t, ...more }} />;
const Line = ({ p, q, o = 1 }) => <BondLine a={p} b={q} o={o} />;

const Inside = () => {
  const [O, H, N, O1, O2] = [atom(0, -70, 'O'), atom(28, -86, 'H'), atom(62, -36, 'N'), atom(66, -80, 'O'), atom(100, -18, 'O')];
  return (
    <Scene box="-60 -104 184 148" className="is-small" label="o-Nitrophenol. The hydrogen of OH reaches the oxygen of the nitro group next to it, inside the same molecule">
      <Ring />
      <Line p={RING[0]} q={O} /><Line p={O} q={H} /><Line p={RING[1]} q={N} /><Line p={N} q={O1} o={2} /><Line p={N} q={O2} />
      <path className="om-hbond" d="M37 -85 L56 -82" />
      {[O, H, N, O1, O2].map((a, i) => <AtomLabel key={i} a={a} />)}
    </Scene>
  );
};

const Between = () => {
  const one = (x, y) => {
    const s = (dx, dy, t) => atom(x + dx, y + dy, t);
    const [O, H, N, O1, O2] = [s(-68, 0, 'O'), s(-96, 0, 'H'), s(66, 0, 'N'), s(84, -36, 'O'), s(84, 36, 'O')];
    return (
      <g key={x}>
        <Ring x={x} y={y} side />
        <Line p={{ x: x - 34, y }} q={O} /><Line p={O} q={H} /><Line p={{ x: x + 34, y }} q={N} /><Line p={N} q={O1} o={2} /><Line p={N} q={O2} />
        {[O, H, N, O1, O2].map((a, i) => <AtomLabel key={i} a={a} />)}
      </g>
    );
  };
  return (
    <Scene box="0 2 440 128" label="Two p-nitrophenol molecules. The nitro group of one holds the hydrogen of the next, and the chain goes on">
      {one(112, 46)}{one(330, 82)}
      <path className="om-hbond" d="M206 82 L224 82" /><path className="om-hbond" d="M4 46 L8 46 M423 46 L438 46" />
    </Scene>
  );
};

const NitroPhenols = () => (
  <Pair
    tall
    items={[
      { title: 'o-Nitrophenol', node: <Inside />, say: 'The dotted bond stays inside one molecule. Nothing holds it to its neighbours, so steam carries it away.' },
      { title: 'p-Nitrophenol', node: <Between />, say: 'The groups are too far apart to meet, so each molecule holds the next. The chain is hard to break, so it stays behind.' },
    ]}
  />
);

const Neighbours = () => (
  <Pair
    items={[
      { title: 'An alcohol', node: <Scene box="6 14 204 104" label="Two alcohol molecules joined by a hydrogen bond">{<><Hub x={56} y={62} el="O" arms={[{ a: 200, t: 'C₂H₅' }, { a: 0, t: 'H' }]} /><path className="om-hbond" d="M86 62 H122" /><Hub x={136} y={62} el="O" arms={[{ a: 90, t: 'C₂H₅' }, { a: -30, t: 'H' }]} /><path className="om-hbond" d="M160 48 L190 31" /></>}</Scene>, say: 'The H of one –OH holds the O of the next. Heat must break these bonds too, so the boiling point is high.' },
      { title: 'An ether', node: <Scene box="12 14 204 92" label="Two ether molecules with no hydrogen bond between them"><Hub x={62} y={50} el="O" arms={[{ a: 160, t: 'C₂H₅' }, { a: 20, t: 'C₂H₅' }]} /><Hub x={168} y={64} el="O" arms={[{ a: 160, t: 'C₂H₅' }, { a: 20, t: 'C₂H₅' }]} /></Scene>, say: 'There is no H on oxygen, so ether molecules cannot hold each other this way. They leave easily.' },
    ]}
  />
);

const BOIL = [{ name: 'Butan-1-ol', value: 390, top: true }, { name: 'Butan-2-ol', value: 372.5 }, { name: '2-Methyl­propan-2-ol', value: 355.5 }, { name: 'Ethoxyethane', value: 307.6 }];
const Boiling = () => <><Bars label="Boiling points, all C₄H₁₀O" rows={BOIL} /><Neighbours /></>;

const EtherInWater = () => (
  <div className="ch-stack">
    <Pair
      items={[
        { title: 'Ether with ether', node: <Scene box="6 -10 218 148" label="Two ether molecules that do not hold each other"><Hub x={62} y={56} el="O" arms={[{ a: 160, t: 'C₂H₅' }, { a: 20, t: 'C₂H₅' }]} /><Hub x={168} y={72} el="O" arms={[{ a: 160, t: 'C₂H₅' }, { a: 20, t: 'C₂H₅' }]} /></Scene>, say: 'No hydrogen bonds between them, so it boils at only 307.6 K.' },
        { title: 'Ether with water', node: <Scene box="20 -10 190 148" className="is-small" label="An ether whose oxygen takes a hydrogen bond from each of two water molecules"><Hub x={115} y={64} el="O" arms={[{ a: 180, t: 'C₂H₅' }, { a: 0, t: 'C₂H₅' }]} takes={[-90, 90]} /></Scene>, say: 'Water brings its own H. The ether oxygen only has to take it, so ether dissolves about as well as butan-1-ol.' },
      ]}
    />
    <Bars label="Dissolves in 100 mL of water" unit="g" rows={[{ name: 'Butan-1-ol', value: 9 }, { name: 'Ethoxyethane', value: 7.5, top: true }]} />
  </div>
);

/* ── Same acid, two temperatures ──────────────────────────────────────── */

const HEAT_SAY = ['At 413 K a second ethanol molecule attacks and pushes water out. Two ethanols join to make ethoxyethane.', 'At 443 K the molecule loses water by itself. One ethanol becomes one ethene.'];
function TwoHeats() {
  const [k, setK] = useState(0);
  return (
    <div className="ch-stack">
      <Switch options={['413 K', '443 K']} value={k} onChange={setK} label="Temperature" />
      <div key={k}><Reaction from={['MOL02']} times={k ? undefined : 2} to={[k ? 'MOL29' : 'MOL24']} reagents="conc. H₂SO₄" conditions={k ? '443 K' : '413 K'} /></div>
      <Prose text={HEAT_SAY[k]} />
    </div>
  );
}

/* ── Bond angles at oxygen ────────────────────────────────────────────── */

function Bent({ angle, right, note }) {
  const O = atom(100, 40, 'O');
  const half = angle / 2;
  const at = (r, a) => spin(r, a).map((v, i) => v + (i ? 40 : 100));
  const [lx, ly] = at(58, 90 + half);
  const [rx, ry] = at(right === 'H' ? 44 : 58, 90 - half);
  const [ax, ay] = at(24, 90 + half);
  const [bx, by] = at(24, 90 - half);
  return (
    <Scene box="0 0 200 104" className="is-small" label={`${note}, angle ${angle} degrees`}>
      {right !== 'H' && <path className="om-ray is-hot" d={`M${lx + 26} ${ly + 4} H${rx - 14} M${lx + 34} ${ly - 1} L${lx + 26} ${ly + 4} L${lx + 34} ${ly + 9} M${rx - 22} ${ly - 1} L${rx - 14} ${ly + 4} L${rx - 22} ${ly + 9}`} />}
      <ellipse className="om-lobe" cx="84" cy="22" rx="8" ry="13" transform="rotate(-32 84 22)" /><ellipse className="om-lobe" cx="116" cy="22" rx="8" ry="13" transform="rotate(32 116 22)" />
      <Line p={O} q={{ x: lx, y: ly, el: 'C', t: 'H3C', rev: 1 }} /><Line p={O} q={atom(rx, ry, right[0])} />
      <path className="om-arc" d={`M${ax} ${ay} A24 24 0 0 0 ${bx} ${by}`} />
      {Lab(100, 40, 'O')}{Lab(lx, ly, 'C', 'H3C', { rev: 1 })}{Lab(rx, ry, right[0], right)}
    </Scene>
  );
}
const Angles = () => (
  <Pair
    items={[
      { title: 'Methanol, 108.9°', node: <Bent angle={108.9} right="H" note="Methanol" />, say: 'The two lone pairs push down on the bonds. H is tiny and does not push back, so the angle closes a little.' },
      { title: 'Methoxymethane, 111.7°', node: <Bent angle={111.7} right="CH3" note="Methoxymethane" />, say: 'Two CH₃ groups are bulky. They push each other apart, so the angle opens.' },
    ]}
  />
);

/* ── Williamson: the crowded side must be the alkoxide ────────────────── */

const WILL = [
  { name: 'CH₃Br with a bulky alkoxide', say: 'The carbon of CH₃Br is open. The alkoxide walks in from the back, Br⁻ leaves and the ether forms.' },
  { name: '(CH₃)₃CBr with CH₃ONa', say: 'Three CH₃ groups cover the carbon. The alkoxide cannot get in, so it pulls off an H instead and you get an alkene.' },
];
export function Williamson() {
  const [k, setK] = useState(0);
  const ball = (x, y, r, t, tone = '') => <g key={`${x}${y}`}><circle className={`om-ball ${tone}`} cx={x} cy={y} r={r} /><text className="om-inball" x={x} y={y + 4.5}>{t}</text></g>;
  return (
    <div className="ch-stack">
      <Switch options={WILL.map((w) => w.name)} value={k} onChange={setK} label="Which pair" />
      <div className="om-panel">
        <Scene box="0 14 320 146" label={WILL[k].say}>
          {ball(250, 86, 28, 'Br', 'is-x')}
          {k ? [ball(176, 45, 21, 'CH₃', 'is-block'), ball(154, 86, 21, 'CH₃', 'is-block'), ball(176, 128, 21, 'CH₃', 'is-block')] : [ball(196, 52, 11, 'H'), ball(172, 98, 11, 'H'), ball(200, 120, 11, 'H')]}
          {ball(200, 86, 21, 'C', 'is-c')}
          <g className="om-note"><text x="34" y="91" className="is-mid is-bad om-big">RO⁻</text></g>
          <path className="om-ray is-hot" d={k ? 'M62 86 H110 M102 80 L110 86 L102 92' : 'M62 86 H168 M159 79 L168 86 L159 93'} />
          {k === 1 && <Cross x={120} y={62} />}
        </Scene>
      </div>
      <Prose text={WILL[k].say} />
    </div>
  );
}

/* ── Where HI cuts an ether ───────────────────────────────────────────── */

const CUTS = [
  { name: 'Anisole', id: 'MOL25', cut: [0, 1], say: 'The ring shares oxygen’s lone pair, so the ring–O bond is partly double and does not break. HI cuts the CH₃ side: phenol and CH₃I.' },
  { name: 'With a 3° group', id: 'MOL26', cut: [1, 2], say: 'The 3° side leaves first, because its cation is steady. I⁻ then joins it: (CH₃)₃C–I and CH₃OH.' },
];
function Scissors({ first = 0 }) {
  const [k, setK] = useState(first);
  const c = CUTS[k];
  return (
    <div className="ch-stack">
      <Switch options={CUTS.map((x) => x.name)} value={k} onChange={setK} label="Ether" />
      <div className="om-panel om-fixed"><Marked key={k} id={c.id} cut={[c.cut]} scale={1.4} label={`${c.name}, with the bond HI breaks marked`} /></div>
      <Prose text={c.say} />
      <Prose className="is-soft" text="With only 1° and 2° groups, I⁻ goes to the smaller one, because it is easier to reach." />
    </div>
  );
}

/* ── Which bond breaks, and which alcohol wins ────────────────────────── */

const BREAKS = [
  { name: 'O–H breaks', x: 208, order: '1° > 2° > 3°', say: 'This happens with sodium metal, when the alcohol acts as an acid. More alkyl groups push electrons onto oxygen and hold the H back, so 1° is fastest.' },
  { name: 'C–O breaks', x: 122, order: '3° > 2° > 1°', say: 'This happens with Lucas reagent and in dehydration. A cation is left behind, and the 3° cation is the steadiest, so 3° is fastest.' },
];
function WhichBond({ first = 0 }) {
  const [k, setK] = useState(first);
  const b = BREAKS[k];
  return (
    <div className="ch-stack">
      <Switch options={BREAKS.map((x) => x.name)} value={k} onChange={setK} label="Which bond breaks" />
      <div className="om-panel">
        <Scene box="0 0 330 112" label={`${b.name}. Order ${b.order}`}>
          <g className="om-huge"><text x="74" y="62">R</text><text x="166" y="62">O</text><text x="250" y="62">H</text></g>
          <path className="om-bond" d="M96 54 H146 M188 54 H232" />
          <path className="om-cut" style={{ transform: `translateX(${b.x}px)`, transition: 'transform 500ms ease' }} d="M6 28 L-6 80" />
          <g className="om-note"><text x="165" y="104" className="is-mid is-key om-big">{b.order}</text></g>
        </Scene>
      </div>
      <Prose text={b.say} />
    </div>
  );
}

/* ── Dipoles ──────────────────────────────────────────────────────────── */

const OxygenDipoles = () => {
  const { molecules } = drawingsOf(useChapter().chapterId);
  return (
    <Pair
      items={[
        { title: 'Methanol, 1.71 D', node: <Drawing d={molecules.MOL01} box={[-24, -46, 100, 24]} scale={1.5} label="Methanol. The methyl group pushes electrons towards oxygen"><Dipole from={[0, -26]} to={[66, -26]} /></Drawing>, say: 'CH₃ pushes electrons towards oxygen, so the C–O bond is more polar.' },
        { title: 'Phenol, 1.54 D', node: <Drawing d={molecules.MOL08} box={[-62, -92, 62, 38]} scale={1.3} label="Phenol. The ring pulls electrons back from oxygen"><Dipole from={[28, -32]} to={[28, -78]} /><Dipole from={[-24, -78]} to={[-24, -48]} back /></Drawing>, say: 'The sp² ring carbon pulls electrons back, so the C–O bond is less polar.' },
      ]}
    />
  );
};

/* ── Four groups, or hydrogens that can go ────────────────────────────── */

const Chiral = () => (
  <Pair
    items={[
      { title: 'Butan-2-ol', node: <FourOn groups={['H', 'OH', 'CH3', 'C2H5']} />, say: 'Four different groups on one carbon, so it is chiral.' },
      { title: '2-Methylpropan-2-ol', node: <FourOn groups={['CH3', 'OH', 'CH3', 'CH3']} lit={[0, 2, 3]} />, say: 'Three groups are the same, so it is not chiral.' },
    ]}
  />
);

const TAKES = [
  { name: '1° alcohol', groups: ['H', 'OH', 'H', 'CH3'], lit: [0, 2], say: 'Two H atoms on the carbon. Take one with its partner on oxygen and you get an aldehyde. The second can go too, giving an acid.' },
  { name: '2° alcohol', groups: ['H', 'OH', 'CH3', 'CH3'], lit: [0], say: 'One H on the carbon. It can go once, giving a ketone, and then it stops.' },
  { name: '3° alcohol', groups: ['CH3', 'OH', 'CH3', 'CH3'], lit: [], say: 'No H on the carbon, so there is nothing to take. To oxidise it, a strong C–C bond must break.' },
];
function Oxidise({ first = 0 }) {
  const [k, setK] = useState(first);
  return (
    <div className="ch-stack">
      <Switch options={TAKES.map((x) => x.name)} value={k} onChange={setK} label="Kind of alcohol" />
      <div className="om-panel"><FourOn key={k} groups={TAKES[k].groups} lit={TAKES[k].lit} label={TAKES[k].say} /></div>
      <Prose text={TAKES[k].say} />
    </div>
  );
}

const PhenolScale = () => (
  <Bars label="pKa values. A shorter bar is a stronger acid" unit="" rows={[{ name: 'Ethanol', value: 15.9 }, { name: 'p-Cresol', value: 10.2 }, { name: 'Phenol', value: 10, text: '10.0' }, { name: 'o-Nitrophenol', value: 7.2 }, { name: 'p-Nitrophenol', value: 7.1 }, { name: 'Picric acid', value: 0.4, top: true }]} />
);

const Shift = () => {
  const data = useChapter();
  const say = drawingsOf(data.chapterId).mechanisms.FILM02?.say || [];
  return <MechanismPlayer id="FILM02" steps={say.map((s) => ({ say: s }))} />;
};

export const ALCOHOL_SCENES = {
  DT01: <Lucas />,
  DT02: <BrominePhenol />,
  DT03: <Ferric />,
  DT04: <Iodoform />,
  G01: <PhenolScale />,
  G02: <Boiling />,
  G03: <NitroPhenols />,
  G04: <Scissors />,
  G05: <WhichBond first={1} />,
  G07: <Angles />,
  G08: <Oxidise first={2} />,
  MECH04: <Scissors first={1} />,
  QD02: <Williamson />,
  QD03: <Scissors />,
  QD04: <TwoHeats />,
  RT01: <PhenolScale />,
  RT04: <EtherInWater />,
  LM01: <Williamson />,
  LM02: <TwoHeats />,
  LM03: <Scissors />,
  LM04: <Scissors first={1} />,
  LM05: <NitroPhenols />,
  LM06: <WhichBond />,
  T01: <Chiral />,
  T08: <OxygenDipoles />,
  'WE06-4': <Shift />,
  // looked up by the practice questions only
  'ask-ferric': <Ferric />,
  'ask-boiling': <><Bars label="Boiling points" rows={[{ name: 'Pentan-1-ol', value: 411, top: true }, { name: 'Butan-1-ol', value: 390 }, { name: 'Butan-2-ol', value: 372.5 }, { name: 'Propan-1-ol', value: 370 }]} /></>,
  'ask-ethanol': <><Bars label="Boiling points, both C₂H₆O" rows={[{ name: 'Ethanol', value: 351, top: true }, { name: 'Methoxy­methane', value: 248 }]} /><Neighbours /></>,
  'ask-oxidise': <Oxidise />,
};
