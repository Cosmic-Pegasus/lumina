/** Electrochemistry: one cell, drawn once. The Daniell cell, the hydrogen electrode, and the same cell pushed backwards. */
import React, { useState } from 'react';
import { L, Svg, Switch } from './kit';
import './cells.css';

const WIRE = 'M96 96V44H364V96';
const BRIDGE = 'M168 250V150Q168 118 200 118H260Q292 118 292 150V250';
const CUP = (x) => `M${x - 7} 150Q${x} 151 ${x} 159V286Q${x} 300 ${x + 14} 300H${x + 136}Q${x + 150} 300 ${x + 150} 286V159Q${x + 150} 151 ${x + 157} 150`;
const WATER = (x) => `M${x} 186V286Q${x} 300 ${x + 14} 300H${x + 136}Q${x + 150} 300 ${x + 150} 286V186Z`;

/** Beads that run along a line: a row of dots, moved by its dash offset. `way` is 1, 0 (none) or -1. */
const Flow = ({ d, way, slow = 1, kind = 'electron' }) => (way ? <path className={`cl-flow is-${kind} ${way < 0 ? 'is-back' : ''}`} d={d} style={{ '--pace': `${1.5 * slow}s` }} /> : null);

/** way: which way the electrons go, 1 is Zn to Cu. wear: how far each rod has thinned (-) or grown (+). */
function Cell({ label, way = 0, slow, bridge = true, meter, turn = 0, names, wear = 0 }) {
  const rod = (x, by, kind) => <rect className={`cl-rod is-${kind}`} x={x - 9} y="92" width="18" height="182" rx="3" style={{ transform: `scaleX(${1 + by})`, transformOrigin: `${x}px 183px` }} />;
  return (
    <Svg w={460} h={350} label={label}>
      <path className="cl-water" d={WATER(40)} />
      <path className="cl-water is-blue" d={WATER(270)} />
      {rod(96, -wear, 'zn')}
      {rod(364, wear, 'cu')}
      <g className={`cl-bridge ${bridge ? '' : 'is-out'}`}>
        <path className="cl-bridge-glass" d={BRIDGE} />
        <path className="cl-bridge-in" d={BRIDGE} />
        {bridge && <><Flow d={BRIDGE} way={way} slow={2.4} kind="cation" /><Flow d={BRIDGE} way={-way} slow={3} kind="anion" /></>}
        <L x={230} y={147} size={13}>salt bridge</L>
      </g>
      <path className="cl-glass" d={CUP(40)} />
      <path className="cl-glass" d={CUP(270)} />
      <path className="cl-wire" pathLength="1" d={WIRE} />
      <Flow d={WIRE} way={way} slow={slow} />
      <circle className="cl-meter" cx="230" cy="44" r="29" />
      <path className="cl-needle" d="M230 60V26" style={{ transform: `rotate(${turn}deg)` }} />
      <text className="cl-read" x="230" y="92" textAnchor="middle">{meter}</text>
      <L x={62} y={118} size={16}>Zn</L>
      <L x={398} y={118} size={16}>Cu</L>
      <L x={115} y={322} size={14}>{'ZnSO_{4}(aq)'}</L>
      <L x={345} y={322} size={14}>{'CuSO_{4}(aq)'}</L>
      {names && <><L x={115} y={344} size={14} className="is-lit">{names[0]}</L><L x={345} y={344} size={14} className="is-lit">{names[1]}</L></>}
      {way !== 0 && <><L x={way > 0 ? 152 : 308} y={30} size={14}>{way > 0 ? 'e^{−} →' : '← e^{−}'}</L><L x={way > 0 ? 308 : 152} y={30} size={14} className="is-quiet">{way > 0 ? '← current' : 'current →'}</L></>}
    </Svg>
  );
}

export function DaniellCell() {
  const [on, setOn] = useState(true);
  return (
    <figure className="cl-scene">
      <Cell label={on ? 'Daniell cell. Electrons run from zinc to copper through the wire. The voltmeter reads 1.10 volts.' : 'The salt bridge is lifted out. Nothing moves and the voltmeter reads zero.'} way={on ? 1 : 0} bridge={on} turn={on ? 48 : -48} meter={on ? '1.10 V' : '0 V'} names={['Anode (−)', 'Cathode (+)']} wear={0.12} />
      <Switch label="Salt bridge" value={on} onChange={setOn} options={[[true, 'Bridge in'], [false, 'Lift it out']]} />
      <figcaption aria-live="polite">{on ? 'Zinc gives up electrons. They cross the wire to copper, and ions in the bridge keep both solutions neutral.' : 'The circuit is broken and charge would pile up in each beaker. Everything stops at once.'}</figcaption>
    </figure>
  );
}

/** For a question: the set-up alone, with nothing given away. */
const BareCell = () => <figure className="cl-scene"><Cell label="A zinc rod in zinc sulphate and a copper rod in copper sulphate, joined by a salt bridge and by a wire through a voltmeter" meter="V" turn={0} /></figure>;

export function CellReversal() {
  const [volts, setVolts] = useState(0.6);
  const gap = Math.round((volts - 1.1) * 10) / 10;
  const way = -Math.sign(gap);
  const say = way > 0
    ? 'Outside push below 1.1 V. The cell wins: electrons go from Zn to Cu, zinc dissolves and copper grows. It is a galvanic cell.'
    : way < 0 ? 'Outside push above 1.1 V. The supply wins: electrons are forced from Cu to Zn, copper dissolves and zinc grows. It is an electrolytic cell.'
      : 'Exactly 1.1 V. The two pushes balance, no current flows and the reaction stops.';
  return (
    <figure className="cl-scene">
      <Cell label={say} way={way} slow={0.7 + 0.5 / Math.max(0.1, Math.abs(gap))} turn={-gap * 52} meter={way ? 'current flows' : 'no current'} names={way > 0 ? ['Anode (−)', 'Cathode (+)'] : way < 0 ? ['Cathode (−)', 'Anode (+)'] : ['Zn', 'Cu']} wear={Math.max(-0.35, Math.min(0.35, -gap * 0.35))} />
      <label className="cl-slide">
        <span>Opposing voltage</span>
        <input type="range" min="0" max="2.2" step="0.1" value={volts} onChange={(e) => setVolts(Number(e.target.value))} aria-valuetext={`${volts.toFixed(1)} volts`} />
        <output>{volts.toFixed(1)} V</output>
      </label>
      <figcaption aria-live="polite">{say}</figcaption>
    </figure>
  );
}

const BUBBLES = [[222, 0], [258, 0.7], [229, 1.4], [251, 2.1], [240, 2.8]];
function Hydrogen({ bare }) {
  const lead = (d, x, y, words, anchor = 'start') => <g><path className="cl-lead" d={d} /><L x={x} y={y} anchor={anchor} size={13.5}>{words}</L></g>;
  return (
    <figure className="cl-scene">
      <Svg w={460} h={330} label="Hydrogen electrode: a platinum foil in acid, inside a glass jacket, with hydrogen gas bubbling over it">
        <path className="cl-water" d="M140 178V286Q140 300 154 300H326Q340 300 340 286V178Z" />
        <path className="cl-jacket" d="M264 40V226L276 262M204 262L216 226V112H126M126 90H216V40" />
        <path className="cl-wire" pathLength="1" d="M240 14V206" />
        <rect className="cl-foil" x="225" y="206" width="30" height="44" rx="2" />
        {BUBBLES.map(([x, wait]) => <circle key={x} className="cl-bubble" cx={x} cy="246" r="4" style={{ '--wait': `${-wait}s` }} />)}
        <path className="cl-flow is-gas" d="M126 101H216" style={{ '--pace': '1.8s' }} />
        <path className="cl-glass" d="M133 140Q140 141 140 149V286Q140 300 154 300H326Q340 300 340 286V149Q340 141 347 140" />
        <L x={118} y={98} anchor="end" size={13.5}>{'H_{2} gas in'}</L>
        {!bare && <L x={118} y={117} anchor="end" size={13.5} className="is-lit">1 bar</L>}
        {lead('M244 30H292', 298, 35, 'Pt wire')}
        {lead('M264 84H292', 298, 89, 'Glass jacket')}
        {lead('M256 220L352 206', 358, 204, 'Pt foil with')}
        <L x={358} y={221} anchor="start" size={13.5}>platinum black</L>
        <L x={240} y={322} size={14}>{bare ? 'H^{+}(aq)' : '1 M H^{+}(aq)'}</L>
      </Svg>
      {!bare && <figcaption>{'By agreement its potential is 0.00 V at every temperature. Write all three conditions: 1 bar of hydrogen, 1 M acid, platinum black.'}</figcaption>}
    </figure>
  );
}
const HydrogenElectrode = () => <Hydrogen />;
const BareHydrogen = () => <Hydrogen bare />;

const XY = (f, a, b) => Array.from({ length: 60 }, (_, i) => a + ((b - a) * i) / 59).map((x, i) => `${i ? 'L' : 'M'}${(56 + x * 850).toFixed(1)} ${(276 - f(x) * 0.6).toFixed(1)}`).join('');
/** Two curves with letters for names, so the graph asks and does not tell. */
const BareGraph = () => (
  <figure className="cl-scene">
    <Svg w={460} h={330} label="Molar conductivity against the square root of concentration. X is a straight line that rises gently to the left. Y is a curve that climbs steeply near the axis.">
      <path className="cl-axis" d="M56 24V276H436" />
      <path className="cl-curve" pathLength="1" d={XY((x) => 150 - 90 * x, 0.012, 0.42)} />
      <path className="cl-curve is-other" pathLength="1" d={XY((x) => (390.5 * (-0.0000178 + Math.sqrt(0.0000178 ** 2 + 4 * 0.0000178 * x * x))) / (2 * x * x), 0.0018, 0.42)} />
      <L x={330} y={196} size={18}>X</L>
      <L x={90} y={90} size={18}>Y</L>
      <L x={56} y={16} size={15}>{'Λ_{m}'}</L>
      <L x={428} y={304} size={15} anchor="end">{'c^{1/2}'}</L>
    </Svg>
  </figure>
);

export const CELL_SCENES = {
  'CHEM12-CH02-FIG01': DaniellCell,
  'CHEM12-CH02-FIG01@0': BareCell,
  'CHEM12-CH02-FIG02': HydrogenElectrode,
  'CHEM12-CH02-FIG02@0': BareHydrogen,
  'CHEM12-CH02-FIG03': CellReversal,
  'CHEM12-CH02-GRF01@0': BareGraph,
};

/** Practice so far as a cell and its lamp: the more marks, the brighter it burns. `charge` runs from 0 to 1. */
export const Lamp = ({ charge }) => (
  <svg className={`cl-lamp ${charge > 0 ? 'is-lit' : ''}`} viewBox="0 0 320 170" aria-hidden="true" style={{ '--charge': charge }}>
    <circle className="cl-glow" cx="250" cy="62" r="58" />
    <path className="cl-water" d="M20 112V146Q20 156 30 156H130Q140 156 140 146V112Z" />
    <path className="cl-rod is-zn" d="M44 82H54V146H44Z" /><path className="cl-rod is-cu" d="M106 82H116V146H106Z" />
    <path className="cl-glass" d="M16 92Q20 93 20 97V146Q20 156 30 156H130Q140 156 140 146V97Q140 93 144 92" />
    <path className="cl-wire" pathLength="1" d="M49 82V26Q49 14 61 14H180Q192 14 192 26V114Q192 126 204 126H230Q240 126 240 116V104C240 80 224 62 231 48C238 38 243 62 250 62C257 62 262 38 269 48C276 62 260 80 260 104V134Q260 146 248 146H182Q170 146 170 134V56Q170 44 158 44H123Q111 44 111 56V82" />
    {charge > 0 && <path className="cl-flow" style={{ '--pace': '2.2s' }} d="M49 82V26Q49 14 61 14H180Q192 14 192 26V114Q192 126 204 126H230Q240 126 240 116V104" />}
    <path className="cl-glass" d="M234 104C234 86 208 84 208 54A42 42 0 0 1 292 54C292 84 266 86 266 104Z" />
  </svg>
);
