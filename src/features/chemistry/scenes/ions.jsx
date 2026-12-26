/** Electrochemistry beyond the Daniell cell: diluting, measuring, splitting with current, and cells that run the world or eat it. */
import React, { useState } from 'react';
import { T } from '../ChemBits';
import { Arrow, L, scatter, Svg, Switch } from './kit';
import './cells.css';
import './drawn.css';

/* ── Add water: κ falls, Λm rises. The readings are NCERT's for KCl at 298 K ── */

const POTS = [
  { c: '1.00 M', top: 176, k: '0.1113', m: '111.3', in: 6 },
  { c: '0.10 M', top: 116, k: '0.0129', m: '129.0', in: 3 },
  { c: '0.01 M', top: 50, k: '0.00141', m: '141.0', in: 1 },
];
const BASE = scatter(14, 0.06, 0.08, 0.88, 0.84, 15);
/** The same fourteen ions every time, spread through whatever water there is. The square holds exactly `in` of them. */
const spread = ({ top, in: inside }) => {
  const out = [];
  BASE.forEach(([u, v], i) => {
    if (i < inside) { out.push([154 + ((i % 3) + 0.5) * 17.3, 185 + (Math.floor(i / 3) + 0.5) * 25]); return; }
    let x = 34 + u * 292;
    const y = top + 12 + v * (230 - top - 14);
    if (x > 140 && x < 220 && y > 170) x += x < 180 ? -52 : 54;
    out.push([x, y]);
  });
  return out;
};

function Dilution() {
  const [at, setAt] = useState(0);
  const pot = POTS[at];
  return (
    <figure className="cl-scene">
      <Switch label="Concentration of KCl" value={at} onChange={setAt} options={POTS.map((p, i) => [i, p.c])} />
      <Svg w={360} h={252} label={`KCl at ${pot.c}. The small square holds ${pot.in} of the 14 ions.`}>
        <clipPath id="dr-pot"><path d="M20 0H340V226Q340 240 326 240H34Q20 240 20 226Z" /></clipPath>
        <g clipPath="url(#dr-pot)"><path className="cl-water dr-level" style={{ transform: `translateY(${pot.top - 50}px)` }} d="M20 50H340V400H20Z" /></g>
        <rect className="dr-cube" x="152" y="183" width="56" height="54" rx="4" />
        {spread(pot).map(([x, y], i) => <circle key={i} className={`dr-ion ${i % 2 ? 'is-anion' : 'is-cation'}`} r="7.5" style={{ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` }} />)}
        <path className="cl-glass" d="M12 24Q20 25 20 33V226Q20 240 34 240H326Q340 240 340 226V33Q340 25 348 24" />
      </Svg>
      <dl className="dr-reads">
        <div><dt><T>{'$\\kappa$, for the ions in the square'}</T></dt><dd><T>{`$${pot.k}$ S cm⁻¹`}</T></dd></div>
        <div><dt><T>{'$\\Lambda_m$, for all the ions of 1 mole'}</T></dt><dd><T>{`$${pot.m}$ S cm² mol⁻¹`}</T></dd></div>
      </dl>
      <figcaption aria-live="polite">{at ? 'The same ions, more water. Fewer sit in each 1 cm³, so κ drops. All of them together move more freely, so Λₘ rises.' : 'The square is 1 cm³ of solution. Add water and count the ions inside it. (Not drawn to scale.)'}</figcaption>
    </figure>
  );
}

/* ── The conductivity cell ── */

function ConductivityCell() {
  const [l, setL] = useState(1);
  const x = l === 1 ? 236 : 292;
  const plate = (at) => `M${at} 96L${at + 26} 78V178L${at} 196Z`;
  return (
    <figure className="cl-scene">
      <Svg w={400} h={262} label={`Conductivity cell. Two platinum plates of area 1 square centimetre, ${l} centimetre apart, joined to an AC supply.`}>
        <path className="cl-water" d="M70 72H370V214Q370 230 354 230H86Q70 230 70 214Z" />
        <path className="dr-wire" d="M137 87V34H190M222 34H305V87" style={{ opacity: l === 1 ? 0 : 1 }} />
        <path className="dr-wire" d="M137 87V34H177M209 34H249V87" style={{ opacity: l === 1 ? 1 : 0 }} />
        <g style={{ transform: `translateX(${l === 1 ? -13 : 0}px)` }}><circle className="cl-meter" cx="206" cy="34" r="16" /><path className="cl-needle" d="M197 34Q201.5 24 206 34T215 34" /></g>
        <path className="dr-plate" d={plate(124)} />
        <path className="dr-plate is-moving" d={plate(236)} style={{ transform: `translateX(${x - 236}px)` }} />
        <path className="cl-glass" d="M62 50Q70 51 70 60V214Q70 230 86 230H354Q370 230 370 214V60Q370 51 378 50" />
        <Arrow from={[158, 208]} to={[x - 4, 208]} w={2} /><Arrow from={[x - 4, 208]} to={[130, 208]} w={2} />
        <L x={(130 + x) / 2} y={200} size={16}>l</L>
        <L x={112} y={144} size={16}>A</L>
        <L x={52} y={38} size={14} anchor="start">AC supply</L>
        <L x={220} y={252} size={14} className="is-quiet">Platinum plates in the solution</L>
      </Svg>
      <Switch label="Distance between the plates" value={l} onChange={setL} options={[[1, '1 cm apart'], [2, '2 cm apart']]} />
      <dl className="dr-reads">
        <div><dt><T>{'Cell constant, $l/A$'}</T></dt><dd><T>{`$${l}$ cm⁻¹`}</T></dd></div>
        <div><dt><T>{'Resistance, $R$'}</T></dt><dd><T>{`$${l === 1 ? '77.5' : '155'}\\,\\Omega$`}</T></dd></div>
        <div><dt><T>{'$\\kappa$, cell constant ÷ $R$'}</T></dt><dd><T>{'$0.0129$ S cm⁻¹'}</T></dd></div>
      </dl>
      <figcaption>Moving the plates changes the cell constant and the resistance together. κ belongs to the solution, so it stays the same. The supply is AC, because DC would split the solution.</figcaption>
    </figure>
  );
}

/* ── What comes off at each electrode ── */

const BATHS = {
  molten: { name: 'Molten NaCl', ions: ['Na^{+}', 'Cl^{−}'], cathode: ['Sodium', 'Na^{+} + e^{−} → Na'], anode: ['Chlorine gas', '2Cl^{−} → Cl_{2} + 2e^{−}'], gas: [0, 1], say: 'There is no water here, so only the ions of the salt can react.' },
  brine: { name: 'NaCl in water', ions: ['Na^{+}', 'Cl^{−}'], cathode: ['Hydrogen gas', '2H_{2}O + 2e^{−} → H_{2} + 2OH^{−}'], anode: ['Chlorine gas', '2Cl^{−} → Cl_{2} + 2e^{−}'], gas: [1, 1], say: 'Water is easier to reduce than Na⁺, so hydrogen comes off. At the anode oxygen needs an extra push, the overpotential, so chlorine wins. OH⁻ is left behind and the pH rises.' },
  copper: { name: 'CuSO₄, copper rods', ions: ['Cu^{2+}', 'SO_{4}^{2−}'], cathode: ['Copper builds up', 'Cu^{2+} + 2e^{−} → Cu'], anode: ['Copper dissolves', 'Cu → Cu^{2+} + 2e^{−}'], gas: [0, 0], wear: true, say: 'A copper anode takes part itself: it dissolves, and the same amount of copper lands on the cathode. This is how copper is purified.' },
};
const BUBBLES = [[-13, 0], [12, 0.8], [-9, 1.6], [14, 2.4]];

function Electrolysis() {
  const [key, setKey] = useState('brine');
  const b = BATHS[key];
  const rod = b.wear ? 'is-cu' : 'is-pt';
  const width = (side) => (!b.wear ? 14 : side ? 9 : 22);
  return (
    <figure className="cl-scene">
      <Switch label="What is being split" value={key} onChange={setKey} options={Object.entries(BATHS).map(([k, x]) => [k, x.name])} />
      <Svg w={400} h={322} label={`${b.name}. At the cathode: ${b.cathode[0]}. At the anode: ${b.anode[0]}.`}>
        <path className={`cl-water ${b.wear ? 'is-blue' : ''}`} d="M60 110H340V240Q340 256 324 256H76Q60 256 60 240Z" />
        <path className="dr-wire" d="M118 80V26H186M214 26H282V80" />
        <path className="dr-wire" d="M190 19V33M196 12V40M204 19V33M210 12V40" />
        {[118, 282].map((x, i) => <rect key={x} className={`dr-rod ${rod}`} x={x - width(i) / 2} y="78" width={width(i)} height="150" rx="2" />)}
        {[118, 282].map((x, i) => b.gas[i] > 0 && BUBBLES.map(([dx, wait]) => <circle key={`${key}${x}${dx}`} className="cl-bubble is-long" cx={x + dx} cy="210" r="4.5" style={{ '--wait': `${-wait}s` }} />))}
        <g className="dr-drift"><circle className="dr-ion is-cation" cx="218" cy="150" r="17" /><L x={218} y={155} size={13} className="on-dot">{b.ions[0]}</L></g>
        <Arrow from={[192, 150]} to={[152, 150]} w={2.2} />
        <g className="dr-drift is-right"><circle className="dr-ion is-anion" cx="182" cy="206" r="19" /><L x={182} y={211} size={13} className="on-dot">{b.ions[1]}</L></g>
        <Arrow from={[208, 206]} to={[248, 206]} w={2.2} />
        <path className="cl-glass" d="M52 90Q60 91 60 100V240Q60 256 76 256H324Q340 256 340 240V100Q340 91 348 90" />
        <L x={104} y={66} size={20} anchor="end" className="is-lit">−</L><L x={296} y={66} size={20} anchor="start" className="is-lit">+</L>
        <L x={104} y={278} size={14.5} className="is-lit">Cathode</L><L x={298} y={278} size={14.5} className="is-lit">Anode</L>
        <L x={104} y={298} size={14.5}>{b.cathode[0]}</L><L x={298} y={298} size={14.5}>{b.anode[0]}</L>
        <L x={104} y={317} size={12.5} className="is-quiet">{b.cathode[1]}</L><L x={298} y={317} size={12.5} className="is-quiet">{b.anode[1]}</L>
      </Svg>
      <figcaption aria-live="polite">{b.say}</figcaption>
    </figure>
  );
}

/* ── The fuel cell ── */

const FuelCell = () => (
  <figure className="cl-scene">
    <Svg w={400} h={312} label="Hydrogen enters at the anode and oxygen at the cathode, with sodium hydroxide solution between them. Electrons cross the wire through a lamp. Water comes out.">
      <rect className="cl-water" x="152" y="100" width="96" height="160" />
      <rect className="dr-porous" x="122" y="92" width="30" height="176" rx="3" /><rect className="dr-porous" x="248" y="92" width="30" height="176" rx="3" />
      <path className="dr-wire" d="M137 92V38H182M218 38H263V92" />
      <circle className="cl-meter" cx="200" cy="38" r="18" /><path className="cl-needle" d="M188 26L212 50M212 26L188 50" />
      <path className="cl-flow" style={{ '--pace': '2s' }} d="M137 92V38H180" /><path className="cl-flow" style={{ '--pace': '2s' }} d="M220 38H263V92" />
      <Arrow from={[32, 130]} to={[114, 130]} w={3} className="is-strong" /><Arrow from={[368, 130]} to={[286, 130]} w={3} className="is-strong" />
      <L x={70} y={116} size={16}>{'H_{2}'}</L><L x={330} y={116} size={16}>{'O_{2}'}</L>
      <Arrow from={[238, 176]} to={[164, 176]} w={2.4} /><L x={200} y={166} size={15}>{'OH^{−}'}</L>
      <L x={200} y={222} size={13.5} className="is-quiet">NaOH(aq)</L>
      <Arrow from={[114, 226]} to={[38, 226]} w={3} /><L x={70} y={214} size={15}>{'H_{2}O out'}</L>
      <L x={106} y={42} size={14.5} anchor="end">{'e^{−} →'}</L>
      <L x={126} y={290} size={14.5} className="is-lit">Anode (−)</L><L x={274} y={290} size={14.5} className="is-lit">Cathode (+)</L>
      <L x={200} y={310} size={13} className="is-quiet">Porous carbon with Pt or Pd</L>
    </Svg>
    <figcaption>It never runs down while gas is fed in. Hydrogen gives electrons at the anode, they light the lamp on the way to oxygen, and the only thing left over is water.</figcaption>
  </figure>
);

/* ── Rust, and zinc that rusts in its place ── */

function Rust({ start }) {
  const [zinc, setZinc] = useState(start === 'zinc');
  return (
    <figure className="cl-scene">
      <Switch label="The iron" value={zinc} onChange={setZinc} options={[[false, 'Bare iron'], [true, 'Scratched zinc coat']]} />
      <Svg w={400} h={270} label={zinc ? 'Iron with a scratched zinc coating under a water drop. Zinc loses electrons and iron stays safe.' : 'A drop of water on iron. Iron loses electrons at one spot, they travel through the metal, and oxygen takes them at the edge.'}>
        <path className="cl-water is-blue" d="M70 150C84 70 316 70 330 150Z" />
        <rect className="dr-iron" x="20" y={zinc ? 164 : 150} width="360" height="76" rx="3" />
        {zinc && <path className="dr-zinc" d="M20 150H158L166 164H20ZM242 150H380V164H234Z" />}
        {zinc ? (
          <>
            <L x={112} y={138} size={15}>{'Zn^{2+}'}</L>
            <path className="cl-flow" style={{ '--pace': '1.6s' }} d="M118 158Q136 200 196 176" />
            <L x={148} y={212} size={14.5} className="on-iron">{'e^{−}'}</L>
          </>
        ) : (
          <>
            <path className="dr-pit" d="M178 150Q200 182 222 150Z" />
            <L x={200} y={132} size={15}>{'Fe^{2+}'}</L>
            <path className="cl-flow" style={{ '--pace': '1.8s' }} d="M206 186Q262 206 304 158" />
            <L x={252} y={212} size={14.5} className="on-iron">{'e^{−}'}</L>
          </>
        )}
        <L x={zinc ? 214 : 274} y={zinc ? 116 : 134} size={15}>{'O_{2}'}</L>
        <L x={zinc ? 214 : 92} y={zinc ? 144 : 98} size={13.5} className="is-quiet">{zinc ? '+ H^{+}' : 'Water drop'}</L>
        <L x={60} y={zinc ? 226 : 212} size={14.5} className="on-iron">Iron</L>
        {!zinc && <><path className="dr-rust" d="M318 150Q326 138 336 142Q346 134 352 143Q364 142 366 150Z" /><L x={344} y={128} size={14.5}>Rust</L></>}
        <L x={zinc ? 70 : 200} y={262} size={14.5} className="is-lit">{zinc ? 'Zinc is the anode' : 'Anode: iron dissolves'}</L>
        <L x={zinc ? 300 : 340} y={262} size={14.5} className="is-lit">{zinc ? 'Iron is only the cathode' : 'Cathode'}</L>
      </Svg>
      <figcaption aria-live="polite">{zinc ? 'Zinc gives up electrons more easily than iron. Even when the coat is scratched, the zinc goes first and the iron stays whole.' : 'One spot of iron acts as the anode and gives electrons. They run through the metal to where oxygen and H⁺ take them. The Fe²⁺ meets more oxygen and becomes rust, Fe₂O₃·xH₂O.'}</figcaption>
    </figure>
  );
}
const ZincCoat = () => <Rust start="zinc" />;

/* ── The ladder of E° ── */

const RUNGS = [['Ag⁺', 'Ag', 0.8], ['Cu²⁺', 'Cu', 0.34], ['H⁺', 'H₂', 0], ['Ni²⁺', 'Ni', -0.25], ['Fe²⁺', 'Fe', -0.44], ['Zn²⁺', 'Zn', -0.76], ['Mg²⁺', 'Mg', -2.36]];
const volts = (v) => (v === 0 ? '0.00' : `${v > 0 ? '+' : '−'}${Math.abs(v).toFixed(2)}`);

function Ladder() {
  const [picked, setPicked] = useState([1, 5]);
  const pick = (i) => setPicked((p) => (p.includes(i) ? p : [p[1], i]));
  const [up, down] = [...picked].sort((a, b) => a - b);
  const emf = RUNGS[up][2] - RUNGS[down][2];
  return (
    <figure className="cl-scene">
      <div className="dr-ladder">
        <p>Stronger oxidising agent, wants electrons</p>
        <ol>
          {RUNGS.map(([ion, metal, e], i) => (
            <li key={ion}>
              <button type="button" aria-pressed={picked.includes(i)} onClick={() => pick(i)}>
                <span><T>{`${ion} / ${metal}`}</T></span>
                <span>{i === up ? 'cathode' : i === down ? 'anode' : ''}</span>
                <b>{volts(e)} V</b>
              </button>
            </li>
          ))}
        </ol>
        <p>Stronger reducing agent, gives electrons</p>
      </div>
      <figcaption aria-live="polite">
        <T>{`Tap any two. The higher one is the cathode, the lower one is the anode. $E^\\circ_{\\text{cell}} = ${RUNGS[up][2].toFixed(2)} - (${RUNGS[down][2].toFixed(2)}) = ${emf.toFixed(2)}\\,\\text{V}$. So ${RUNGS[down][1]} gives its electrons to ${RUNGS[up][0]}.`}</T>
      </figcaption>
    </figure>
  );
}

export const ION_SCENES = {
  'CHEM12-CH02-M01': Dilution,
  'CHEM12-CH02-M02': ConductivityCell,
  'CHEM12-CH02-M03': Electrolysis,
  'CHEM12-CH02-M04': FuelCell,
  'CHEM12-CH02-M05': Rust,
  'CHEM12-CH02-M06': ZincCoat,
  'CHEM12-CH02-M07': Ladder,
};
