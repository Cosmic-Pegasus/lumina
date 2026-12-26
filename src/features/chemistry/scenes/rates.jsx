/** Chemical kinetics: the hill, the slope, the half-lives, and what happens when molecules meet. */
import React, { useState } from 'react';
import { T } from '../ChemBits';
import { Arrow, L, scatter, Svg, Switch } from './kit';
import './cells.css';
import './drawn.css';

const Slide = ({ label, say, ...rest }) => (
  <label className="cl-slide">
    <span>{label}</span>
    <input type="range" aria-valuetext={say} {...rest} />
    <output>{say}</output>
  </label>
);
const Axes = ({ x, y }) => (
  <>
    <path className="cl-axis" d="M44 22V292H392" />
    <L x={44} y={14} size={14.5} anchor="start">{y}</L>
    <L x={392} y={312} size={14.5} anchor="end">{x}</L>
  </>
);
/** A height, measured from one level to another. */
const Gap = ({ x, from, to, label, side = 'start', tone = '', at = (from + to) / 2 }) => (
  <g className={`dr-gap ${tone}`}>
    <path d={`M${x} ${from}V${to}M${x - 5} ${from + (to < from ? -8 : 8)}L${x} ${from}L${x + 5} ${from + (to < from ? -8 : 8)}M${x - 5} ${to + (to < from ? 8 : -8)}L${x} ${to}L${x + 5} ${to + (to < from ? 8 : -8)}`} />
    <L x={x + (side === 'start' ? 9 : -9)} y={at + 5} anchor={side} size={15.5}>{label}</L>
  </g>
);

/* ── The energy hill ── */

const HILL = 'M56 190H108C152 190 160 52 200 52C240 52 254 250 300 250H384';
const LOW_HILL = 'M56 190H108C156 190 164 122 200 122C238 122 256 250 300 250H384';

function CatalystHill() {
  const [on, setOn] = useState(false);
  return (
    <figure className="cl-scene">
      <Svg w={400} h={320} label={`Energy hill from reactants to products. ${on ? 'With a catalyst the peak is lower.' : 'Without a catalyst the peak is high.'} Both paths start and end at the same heights.`}>
        <Axes x="Progress of the reaction" y="Energy" />
        <path className="dr-dash" d="M108 190H384M300 250H332" />
        <path className={`cl-curve ${on ? 'is-faint' : ''}`} pathLength="1" d={HILL} />
        <path className={`dr-low ${on ? '' : 'is-faint'}`} d={LOW_HILL} />
        <Gap x={200} from={190} to={on ? 122 : 52} at={on ? 156 : 92} label="E_{a}" />
        <Gap x={352} from={190} to={250} label="ΔH" tone="is-quiet" />
        <L x={56} y={212} anchor="start" size={14.5}>Reactants</L>
        <L x={384} y={272} anchor="end" size={14.5}>Products</L>
        <L x={200} y={40} size={13.5} className={on ? 'is-quiet' : ''}>Activated complex</L>
      </Svg>
      <Switch label="Catalyst" value={on} onChange={setOn} options={[[false, 'No catalyst'], [true, 'Add a catalyst']]} />
      <figcaption aria-live="polite">{on ? 'A lower path opens, so more molecules get over each second. The start and the end have not moved, so ΔH is the same.' : 'Molecules must climb this high before they can change into products. Few of them manage it.'}</figcaption>
    </figure>
  );
}

const BareHill = () => (
  <figure className="cl-scene">
    <Svg w={400} h={320} label="Two energy curves from the same reactants to the same products. The solid curve has a high peak, the dashed curve a lower one.">
      <Axes x="Progress of the reaction" y="Energy" />
      <path className="cl-curve" pathLength="1" d={HILL} />
      <path className="dr-low" d={LOW_HILL} />
      <L x={56} y={212} anchor="start" size={14.5}>Reactants</L>
      <L x={384} y={272} anchor="end" size={14.5}>Products</L>
    </Svg>
  </figure>
);

const EndoHill = () => (
  <figure className="cl-scene">
    <Svg w={400} h={320} label="Endothermic energy hill. Products lie E2 above reactants, the peak lies E1 above products, and the climb from reactants to the peak is E1 plus E2.">
      <Axes x="Progress of the reaction" y="Energy" />
      <path className="dr-dash" d="M108 250H372M212 52H336M300 172H372" />
      <path className="cl-curve" pathLength="1" d="M56 250H108C158 250 164 52 206 52C246 52 254 172 300 172H384" />
      <Gap x={206} from={250} to={56} label="E_{a}" side="end" />
      <Gap x={318} from={172} to={52} label="E_{1}" tone="is-quiet" />
      <Gap x={318} from={250} to={172} label="E_{2}" tone="is-quiet" />
      <L x={56} y={272} anchor="start" size={14.5}>Reactants</L>
      <L x={330} y={162} anchor="start" size={14.5}>Products</L>
    </Svg>
    <figcaption>{'The molecules start at the bottom, so they climb both heights: Eₐ = E₁ + E₂. The products end up higher than the reactants, so they are less stable.'}</figcaption>
  </figure>
);

/* ── Average rate becomes the rate at one moment ── */

const left = (t) => Math.exp(-t / 35);
const RX = (t) => 44 + t * 3.4;
const RY = (r) => 292 - r * 240;
const FALL = Array.from({ length: 51 }, (_, i) => `${i ? 'L' : 'M'}${RX(i * 2).toFixed(1)} ${RY(left(i * 2)).toFixed(1)}`).join('');
const NOW = 25;

function RateSlope() {
  const [gap, setGap] = useState(50);
  const end = NOW + gap;
  const average = (left(NOW) - left(end)) / gap;
  const at = (t) => RY(left(NOW) - average * (t - NOW));
  const from = Math.max(2, NOW - 22);
  const to = Math.max(end + 6, NOW + 22);
  const wide = gap > 12;
  return (
    <figure className="cl-scene">
      <Svg w={400} h={320} label={`Concentration of reactant falling with time. The line through the curve covers ${gap} seconds.`}>
        <Axes x="Time" y="[R]" />
        <path className="dr-curve" d={FALL} />
        {wide && <path className="dr-dash" d={`M${RX(NOW)} ${RY(left(NOW))}V${RY(left(end))}H${RX(end)}`} />}
        <line className="dr-chord" x1={RX(from)} y1={at(from)} x2={RX(to)} y2={at(to)} />
        <circle className="dr-point" cx={RX(NOW)} cy={RY(left(NOW))} r="6" />
        <circle className="dr-point" cx={RX(end)} cy={RY(left(end))} r="6" />
        {wide && <><L x={RX(NOW) - 9} y={(RY(left(NOW)) + RY(left(end))) / 2 + 5} anchor="end" size={14.5}>Δ[R]</L><L x={(RX(NOW) + RX(end)) / 2} y={RY(left(end)) + 20} size={14.5}>Δt</L></>}
        <L x={388} y={60} anchor="end" size={15}>{`Rate = ${average.toFixed(4)}`}</L>
        <L x={388} y={80} anchor="end" size={13} className="is-quiet">{'mol L^{−1} s^{−1}'}</L>
      </Svg>
      <Slide label="Time gap" min="2" max="70" step="2" value={gap} say={`${gap} s`} onChange={(e) => setGap(Number(e.target.value))} />
      <figcaption aria-live="polite">{gap > 6 ? 'This is the average rate over the whole gap. Make the gap smaller and watch the line.' : 'With almost no gap, the line only touches the curve. Its slope is the rate at that one moment.'}</figcaption>
    </figure>
  );
}

/* ── Half-lives, one after another ── */

const HALVES = {
  first: { stops: [0, 76, 152, 228, 304], path: Array.from({ length: 81 }, (_, i) => `${i ? 'L' : 'M'}${(44 + i * 4.2).toFixed(1)} ${(292 - 240 * 0.5 ** ((i * 4.2) / 76)).toFixed(1)}`).join('') },
  zero: { stops: [0, 152, 228, 266, 285], path: 'M44 52L348 292' },
};
const SHARE = ['all of it', '½', '¼', '⅛', '1/16'];

function HalfLives({ start = 'first' }) {
  const [order, setOrder] = useState(start);
  const [n, setN] = useState(1);
  const { stops, path } = HALVES[order];
  return (
    <figure className="cl-scene">
      <Switch label="Order" value={order} onChange={(o) => { setOrder(o); setN(1); }} options={[['first', 'First order'], ['zero', 'Zero order']]} />
      <Svg w={400} h={336} label={`${order === 'first' ? 'First' : 'Zero'} order. After ${n} half-lives, ${SHARE[n]} of the reactant is left.`}>
        <Axes x="" y="[R]" />
        <path className="dr-curve" d={path} />
        {stops.slice(1, n + 1).map((x, i) => {
          const y = 292 - 240 * 0.5 ** (i + 1);
          const w = x - stops[i];
          return (
            <g key={`${order}${i}`} className="dr-in">
              <path className="dr-dash" d={`M44 ${y}H${44 + x}V292`} />
              <rect className={`dr-span ${i % 2 ? 'is-odd' : ''}`} x={44 + stops[i] + 1} y="298" width={w - 2} height="9" rx="4" />
              {w > 30 && <L x={44 + stops[i] + w / 2} y={325} size={14.5}>{'t_{1/2}'}</L>}
              <circle className="dr-point" cx={44 + x} cy={y} r="5.5" />
            </g>
          );
        })}
        <L x={392} y={70} anchor="end" size={17}>{`Left: ${SHARE[n]}`}</L>
      </Svg>
      <button type="button" className="gd-text-btn" onClick={() => setN(n < 4 ? n + 1 : 1)}>{n < 4 ? 'Wait one more half-life' : 'Start again'}</button>
      <figcaption aria-live="polite">{order === 'first' ? 'Every bar has the same length. However much is left, half of it goes in the same time.' : 'Each bar is half as long as the one before. The less you start with, the sooner half of it is gone.'}</figcaption>
    </figure>
  );
}

/* ── Which way they hit ── */

const HITS = {
  good: ['Right side', 'Enough energy, and OH⁻ meets the carbon from behind. The new bond forms as bromine leaves. This is an effective collision.'],
  wrong: ['Wrong side', 'Enough energy, but OH⁻ runs into bromine. Both are negative there, so it bounces off and nothing changes.'],
  slow: ['Too slow', 'The direction is right, but the energy is below the threshold. It bounces off unchanged.'],
};
const Ball = ({ x, y, r, kind, children, size = 15 }) => <g className={`dr-ball is-${kind}`} style={{ transform: `translate(${x}px, ${y}px)` }}><circle r={r} /><L x={0} y={size * 0.35} size={size}>{children}</L></g>;

function Collision() {
  const [way, setWay] = useState('good');
  const hit = way === 'good';
  const lean = hit ? 13 : -13;
  return (
    <figure className="cl-scene">
      <Switch label="How they meet" value={way} onChange={setWay} options={Object.entries(HITS).map(([k, [name]]) => [k, name])} />
      <Svg w={400} h={210} label={HITS[way][1]}>
        <g key={way} className={`dr-hit is-${way}`}>
          <Ball x={196 + lean} y={62} r={14} kind="h" size={13}>H</Ball>
          <Ball x={196 + lean * 0.6} y={148} r={14} kind="h" size={13}>H</Ball>
          <Ball x={hit ? 330 : 246} y={104} r={29} kind="br">{hit ? 'Br^{−}' : 'Br'}</Ball>
          <Ball x={196} y={104} r={24} kind="c">C</Ball>
          <Ball x={196 + lean * 2} y={110} r={14} kind="h" size={13}>H</Ball>
          <g className="dr-oh"><Ball x={hit ? 150 : way === 'slow' ? 62 : 340} y={104} r={25} kind="oh">{hit ? 'OH' : 'OH^{−}'}</Ball></g>
          {way === 'slow' && <Arrow from={[100, 160]} to={[44, 160]} w={2.4} className="is-strong" />}
          {way === 'wrong' && <Arrow from={[306, 160]} to={[362, 160]} w={2.4} className="is-strong" />}
          {hit && <Arrow from={[300, 160]} to={[356, 160]} w={2.4} className="is-strong" />}
        </g>
        <L x={200} y={200} size={16} className={hit ? 'is-lit' : 'is-quiet'}>{hit ? 'CH_{3}OH + Br^{−}' : 'No reaction'}</L>
      </Svg>
      <figcaption aria-live="polite">{HITS[way][1]}</figcaption>
    </figure>
  );
}

/* ── A full surface ── */

const SITES = 8;
const GAS = scatter(18, 40, 30, 320, 110, 12);
function FullSurface() {
  const [p, setP] = useState(3);
  const taken = Math.min(SITES, p * 2);
  const full = taken === SITES;
  return (
    <figure className="cl-scene">
      <Svg w={400} h={262} label={`Platinum with ${taken} of ${SITES} places taken by ammonia. ${full ? 'The surface is full.' : 'Some places are free.'}`}>
        {GAS.slice(0, p * 2).map(([x, y], i) => <circle key={i} className="dr-gas" cx={x} cy={y} r="8" />)}
        <rect className="dr-metal" x="24" y="182" width="352" height="30" rx="5" />
        {Array.from({ length: SITES }, (_, i) => <g key={i}><path className="dr-seat" d={`M${34 + i * 42} 170Q${48 + i * 42} 190 ${62 + i * 42} 170`} />{i < taken && <circle className="dr-gas is-held" cx={48 + i * 42} cy="168" r="10" />}</g>)}
        <L x={200} y={203} size={14} className="on-metal">Hot platinum</L>
        <L x={24} y={250} anchor="start" size={15}>Rate</L>
        <rect className="dr-track" x="72" y="238" width="304" height="13" rx="6" />
        <rect className="dr-fill" x="72" y="238" width={(304 * taken) / SITES} height="13" rx="6" />
      </Svg>
      <Slide label="Pressure of ammonia" min="1" max="9" step="1" value={p} say={p < 4 ? 'low' : p < 7 ? 'high' : 'higher'} onChange={(e) => setP(Number(e.target.value))} />
      <figcaption aria-live="polite">{full ? 'Every place on the metal is taken. Extra gas has to wait, so the rate stays the same: zero order.' : 'There are free places on the metal. More gas fills more of them, so the rate still rises.'}</figcaption>
    </figure>
  );
}

/* ── One gas becomes two ── */

const two = (v) => v.toFixed(2);
function GasPressure() {
  const [x, setX] = useState(0.1);
  const start = 0.5;
  const S = 340;
  const [a, b] = [(start - x) * S, x * S];
  return (
    <figure className="cl-scene">
      <Svg w={400} h={196} label={`A has ${two(start - x)} atm, B and C have ${two(x)} atm each. The total is ${two(start + x)} atm.`}>
        <L x={30} y={22} anchor="start" size={14.5}>At the start: only A</L>
        <rect className="dr-bar is-a" x="30" y="32" width={start * S} height="34" rx="5" />
        <L x={30 + (start * S) / 2} y={54} size={15} className="on-bar">0.50 atm</L>
        <L x={30} y={104} anchor="start" size={14.5}>{`After time t: total p_{t} = ${two(start + x)} atm`}</L>
        <rect className="dr-bar is-a" x="30" y="114" width={a} height="34" rx="5" />
        <rect className="dr-bar is-b" x={30 + a} y="114" width={b} height="34" rx="5" />
        <rect className="dr-bar is-c" x={30 + a + b} y="114" width={b} height="34" rx="5" />
        {a > 20 && <L x={30 + a / 2} y={136} size={15} className="on-bar">A</L>}
        {b > 20 && <><L x={30 + a + b / 2} y={136} size={15} className="on-bar">B</L><L x={30 + a + b * 1.5} y={136} size={15} className="on-bar">C</L></>}
        {a > 40 && <L x={30 + a / 2} y={170} size={14}>{'p_{i} − x'}</L>}
        {b > 20 && <><L x={30 + a + b / 2} y={170} size={14}>x</L><L x={30 + a + b * 1.5} y={170} size={14}>x</L></>}
      </Svg>
      <Slide label="A used up, x" min="0" max="0.5" step="0.05" value={x} say={two(x)} onChange={(e) => setX(Number(e.target.value))} />
      <figcaption aria-live="polite">
        <T>{`Each A that breaks leaves two gases, so the total grows by $x$. The gauge gives $p_t$, so $x = p_t - p_i = ${two(x)}$ and $p_A = 2p_i - p_t = ${two(start - x)}$ atm. This shortcut is only for one gas becoming two.`}</T>
      </figcaption>
    </figure>
  );
}

/* ── So much water that nobody notices ── */

const Tube = ({ x, share, kind, name, was, now }) => (
  <g>
    <rect className={`dr-tube-in is-${kind}`} x={x} y={222 - 170 * share} width="86" height={170 * share} rx="4" />
    <path className="cl-glass" d={`M${x - 3} 40V212Q${x - 3} 225 ${x + 10} 225H${x + 76}Q${x + 89} 225 ${x + 89} 212V40`} />
    <L x={x + 43} y={250} size={15}>{name}</L>
    <L x={x + 43} y={270} size={13.5} className="is-quiet">{`${was} mol at first`}</L>
    <L x={x + 43} y={26} size={15}>{`${now} mol`}</L>
  </g>
);
function Excess() {
  const [done, setDone] = useState(50);
  const used = done / 10000;
  return (
    <figure className="cl-scene">
      <Svg w={400} h={284} label={`${done} percent done. Ester left ${(0.01 - used).toFixed(4)} mol. Water left ${(10 - used).toFixed(3)} mol.`}>
        <Tube x={70} share={1 - done / 100} kind="b" name="Ester" was="0.01" now={(0.01 - used).toFixed(4)} />
        <Tube x={246} share={1 - used / 10} kind="a" name="Water" was="10" now={(10 - used).toFixed(3)} />
      </Svg>
      <Slide label="Reaction done" min="0" max="100" step="10" value={done} say={`${done}%`} onChange={(e) => setDone(Number(e.target.value))} />
      <figcaption>Each tube is full at the start, whatever its size. The ester runs out while the water hardly drops, so the rate follows the ester alone. It looks like first order.</figcaption>
    </figure>
  );
}

export const RATE_SCENES = {
  'CHEM12-CH03-FIG01': CatalystHill,
  'CHEM12-CH03-FIG01@0': BareHill,
  'CHEM12-CH03-M01': RateSlope,
  'CHEM12-CH03-M02': HalfLives,
  'CHEM12-CH03-M03': Collision,
  'CHEM12-CH03-M04': EndoHill,
  'CHEM12-CH03-M05': FullSurface,
  'CHEM12-CH03-M06': GasPressure,
  'CHEM12-CH03-M07': Excess,
};
