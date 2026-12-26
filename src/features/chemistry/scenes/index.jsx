import React, { useState } from 'react';
import { T, Tex } from '../ChemBits';
import { BONDING_SCENES, bondingOpen } from './bonding';
import { CELL_SCENES } from './cells';
import { COMPLEX_SCENES } from './complexes';
import { DF_SCENES, openOn } from './dfblock';
import { ION_SCENES } from './ions';
import { RATE_SCENES } from './rates';
import Sketch, { hasSketch } from './Sketch';
import { Arrow, Beaker, Dot, Dots, Ion, L, Panel, Panels, Scene, scatter, Svg, Switch } from './kit';

/* ── M01 · Which units care about temperature ─────────────────────────── */

const M01_PTS = scatter(30, 50, 84, 100, 70, 3);

function ConcentrationSplit() {
  const [hot, setHot] = useState(false);
  return (
    <Scene caption="Heating changes the volume, never the mass. Any unit with a volume in it changes too." legend={[['solvent', '90 g solvent'], ['solute', '10 g solute']]}>
      <Switch label="Temperature" value={hot} onChange={setHot} options={[[false, '25 °C'], [true, '60 °C']]} />
      <div className="sc-split">
        <Svg w={200} h={190} label={`Beaker with 90 g solvent and 10 g solute at ${hot ? '60' : '25'} °C`}>
          <Beaker top={hot ? 60 : 74}>
            <Dots pts={M01_PTS} r={5} kind={(i) => (i % 10 === 4 ? 'solute' : 'solvent')} />
          </Beaker>
          <line className="sc-guide" x1="34" x2="166" y1="74" y2="74" />
          <L x={100} y={184} className="is-quiet">{hot ? 'The liquid has expanded' : '100 g of solution'}</L>
        </Svg>
        <div className="sc-facts">
          <div>
            <span className="ch-label is-good">Stays the same</span>
            <p><T>{'Mass %, ppm, mole fraction $x$, molality $m$'}</T></p>
          </div>
          <div className={hot ? 'is-lit' : ''}>
            <span className="ch-label is-warn">{hot ? 'Falls as volume grows' : 'Depends on temperature'}</span>
            <p><T>{'Molarity $M$, $w/V\\,\\%$, $V/V\\,\\%$'}</T></p>
          </div>
        </div>
      </div>
    </Scene>
  );
}

/* ── M02 · Ideal, positive, negative ──────────────────────────────────── */

function Chamber({ bond, vapour, label, seed }) {
  const xs = [55, 85, 115, 145];
  const rows = [128, 162];
  return (
    <Svg w={200} h={200} label={label}>
      <path className="sc-liquid" d="M26 102 V170 Q26 186 42 186 H158 Q174 186 174 170 V102 Z" />
      <line className="sc-surface" x1="26" x2="174" y1="102" y2="102" />
      {rows.map((y) => xs.slice(0, 3).map((x) => <line key={`${x}-${y}`} className={`sc-bond is-${bond}`} x1={x} y1={y} x2={x + 30} y2={y} />))}
      {xs.map((x) => <line key={x} className={`sc-bond is-${bond}`} x1={x} y1={rows[0]} x2={x} y2={rows[1]} />)}
      {rows.map((y, r) => xs.map((x, i) => <Dot key={`${x}${y}`} at={[x, y]} r={9} kind={(i + r) % 2 ? 'b' : 'a'} />))}
      <Dots pts={scatter(vapour, 42, 28, 116, 58, seed)} r={6} kind={(i) => (i % 2 ? 'b' : 'a')} />
      <rect className="sc-glass" x="26" y="14" width="148" height="172" rx="16" />
    </Svg>
  );
}

const Stat = ({ children }) => <span className="sc-stat"><T>{children}</T></span>;

const DeviationStrip = () => (
  <Scene legend={[['a', 'Molecule A'], ['b', 'Molecule B']]} caption="Weak A–&#8288;B forces let molecules escape. Strong A–&#8288;B forces hold them back.">
    <Panels>
      <Panel title="Ideal" text={<><span>A–&#8288;B forces same as in the pure liquids</span><Stat>{'$\\Delta H = 0,\\ \\Delta V = 0$'}</Stat><span>No azeotrope</span></>}>
        <Chamber bond="even" vapour={5} seed={4} label="Ideal solution: equal forces, normal vapour" />
      </Panel>
      <Panel title="Positive deviation" text={<><span>Weaker A–&#8288;B forces, flask cools</span><Stat>{'$\\Delta H > 0,\\ \\Delta V > 0$'}</Stat><span>Minimum-boiling azeotrope</span></>}>
        <Chamber bond="weak" vapour={10} seed={5} label="Positive deviation: weak forces, more vapour" />
      </Panel>
      <Panel title="Negative deviation" text={<><span>Stronger A–&#8288;B forces, flask warms</span><Stat>{'$\\Delta H < 0,\\ \\Delta V < 0$'}</Stat><span>Maximum-boiling azeotrope</span></>}>
        <Chamber bond="strong" vapour={2} seed={6} label="Negative deviation: strong forces, less vapour" />
      </Panel>
    </Panels>
  </Scene>
);

/* ── M03 · One unit in, how many particles out ────────────────────────── */

const M03_ROWS = [
  { name: 'Glucose', i: 'i = 1', m: 'M_{\\text{abn}} = M', parts: [{ k: 'solute', t: 'Glu', a: 110, b: 110 }] },
  { name: 'NaCl', i: 'i = 2', m: 'M_{\\text{abn}} = \\tfrac{M}{2}', parts: [{ k: 'cation', t: 'Na^{+}', a: 95, b: 70 }, { k: 'anion', t: 'Cl^{−}', a: 126, b: 150 }] },
  { name: 'CaCl₂', i: 'i = 3', m: 'M_{\\text{abn}} = \\tfrac{M}{3}', parts: [{ k: 'anion', t: 'Cl^{−}', a: 79, b: 38 }, { k: 'cation', t: 'Ca^{2+}', a: 110, b: 110 }, { k: 'anion', t: 'Cl^{−}', a: 141, b: 182 }] },
  { name: '2 CH₃COOH in benzene', i: 'i = 0.5', m: 'M_{\\text{abn}} = 2M', join: true, parts: [{ k: 'solute', t: 'AcOH', a: 70, b: 91 }, { k: 'solute', t: 'AcOH', a: 150, b: 129 }] },
];

function ParticleMultiplier() {
  const [mixed, setMixed] = useState(false);
  return (
    <Scene caption={mixed ? 'Colligative properties count particles. More particles, bigger effect, smaller measured molar mass.' : 'Guess how many particles each one gives. Then add the solvent.'}>
      <Switch label="Solute" value={mixed} onChange={setMixed} options={[[false, 'Before mixing'], [true, 'In solution']]} />
      <div className="sc-rows">
        {M03_ROWS.map((r) => (
          <div key={r.name} className="sc-row">
            <strong>{r.name}</strong>
            <Svg w={220} h={52} label={`${r.name}, ${mixed ? r.i : 'before mixing'}`} className={mixed ? 'is-wet' : ''}>
              <rect className="sc-wet" x="1" y="1" width="218" height="50" rx="14" />
              {r.join && <line className={`sc-bond is-strong sc-fade ${mixed ? 'is-on' : ''}`} x1="100" x2="120" y1="26" y2="26" />}
              {r.parts.map((p, i) => <Ion key={i} x={mixed ? p.b : p.a} y={26} kind={p.k} label={p.t} size={p.t === 'AcOH' ? 9.5 : 12} />)}
            </Svg>
            <span className={`sc-row-out ${mixed ? 'is-on' : ''}`} aria-hidden={!mixed}>
              <T>{`$${r.i}$`}</T>
              <T>{`$${r.m}$`}</T>
            </span>
          </div>
        ))}
      </div>
    </Scene>
  );
}

/* ── M04 · Vapour is richer in the volatile one ───────────────────────── */

const M04_LIQ = scatter(12, 34, 140, 152, 62, 11);
const M04_VAP = scatter(6, 34, 36, 152, 66, 5);

const LiquidVapour = () => (
  <Scene legend={[['a', 'A, less volatile'], ['b', 'B, more volatile']]} caption="The vapour is always richer in the more volatile liquid.">
    <div className="sc-split">
      <Svg w={220} h={230} label="Closed flask: liquid is half A and half B, vapour is one-third A and two-thirds B">
        <path className="sc-liquid" d="M20 126 V200 Q20 216 36 216 H184 Q200 216 200 200 V126 Z" />
        <line className="sc-surface" x1="20" x2="200" y1="126" y2="126" />
        <Dots pts={M04_VAP} r={8} kind={(i) => (i % 3 === 0 ? 'a' : 'b')} />
        <Dots pts={M04_LIQ} r={8} kind={(i) => (i % 2 ? 'b' : 'a')} />
        <rect className="sc-glass" x="20" y="14" width="180" height="202" rx="16" />
      </Svg>
      <div className="sc-facts is-zones">
        <div className="is-lit">
          <span className="ch-label is-accent">Vapour</span>
          <p><Tex>{'y_A = 0.33'}</Tex><Tex>{'y_B = 0.67'}</Tex></p>
        </div>
        <div>
          <span className="ch-label">Liquid</span>
          <p><Tex>{'x_A = 0.50'}</Tex><Tex>{'x_B = 0.50'}</Tex></p>
        </div>
      </div>
    </div>
  </Scene>
);

/* ── M05 · Slide α and watch i ────────────────────────────────────────── */

const Bar = ({ parts, max }) => (
  <div className="sc-bar">
    {parts.map(([kind, v]) => <span key={kind} className={`is-${kind}`} style={{ width: `${(v / max) * 100}%` }} />)}
  </div>
);

function AlphaBalance() {
  const [pct, setPct] = useState(50);
  const a = pct / 100;
  const up = (1 + 2 * a).toFixed(2);
  const down = (1 - a / 2).toFixed(2);
  return (
    <Scene caption="Splitting pushes i above 1. Pairing pulls it below 1.">
      <label className="sc-slider">
        <span>Degree <Tex>{'\\alpha'}</Tex></span>
        <input type="range" min="0" max="100" step="5" value={pct} onChange={(e) => setPct(Number(e.target.value))} aria-valuetext={`${pct} percent`} />
        <output>{pct}%</output>
      </label>
      <Panels>
        <Panel
          title="Dissociation in water"
          text={
            <>
              <span className="sc-bar-l">Start: 1 mol</span>
              <Bar max={3} parts={[['whole', 1]]} />
              <span className="sc-bar-l">Now: {up} mol of particles</span>
              <Bar max={3} parts={[['whole', 1 - a], ['cation', a], ['anion', 2 * a]]} />
              <Stat>{`$i = 1 + (3 - 1)\\alpha = ${up}$`}</Stat>
            </>
          }
        >
          <Svg w={240} h={70} label="CaCl2 splits into one calcium ion and two chloride ions">
            <Ion x={32} y={35} r={23} kind="whole" label="CaCl_{2}" size={12} />
            <Arrow from={[64, 35]} to={[92, 35]} />
            <Ion x={118} y={35} kind="cation" label="Ca^{2+}" />
            <Ion x={164} y={35} kind="anion" label="Cl^{−}" />
            <Ion x={206} y={35} kind="anion" label="Cl^{−}" />
          </Svg>
        </Panel>
        <Panel
          title="Association in benzene"
          text={
            <>
              <span className="sc-bar-l">Start: 1 mol</span>
              <Bar max={1} parts={[['whole', 1]]} />
              <span className="sc-bar-l">Now: {down} mol of particles</span>
              <Bar max={1} parts={[['whole', 1 - a], ['solute', a / 2]]} />
              <Stat>{`$i = 1 - \\tfrac{\\alpha}{2} = ${down}$`}</Stat>
            </>
          }
        >
          <Svg w={240} h={70} label="Two acetic acid molecules pair into one dimer">
            <Ion x={30} y={35} r={20} kind="whole" label="AcOH" size={10.5} />
            <Ion x={76} y={35} r={20} kind="whole" label="AcOH" size={10.5} />
            <Arrow from={[106, 35]} to={[134, 35]} />
            <line className="sc-bond is-strong" x1="176" x2="196" y1="35" y2="35" />
            <Ion x={162} y={35} r={20} kind="solute" label="AcOH" size={10.5} />
            <Ion x={210} y={35} r={20} kind="solute" label="AcOH" size={10.5} />
          </Svg>
        </Panel>
      </Panels>
    </Scene>
  );
}

/* ── M06 · Crystal water, and ions that pair up ───────────────────────── */

const M06_FREE = [[66, 88, 0], [134, 94, 1], [68, 140, 1], [128, 143, 0]];

const HydratedAndPaired = () => (
  <Scene caption="Crystal water becomes solvent, so it is never counted in i.">
    <Panels>
      <Panel title="Na₂SO₄·10H₂O" text={<><span>2 sodium ions and 1 sulphate ion. The 10 water molecules join the solvent.</span><Stat>{'$i = 3$, not 13'}</Stat></>}>
        <Svg w={200} h={180} label="Hydrated sodium sulphate gives three ions; its water joins the solvent">
          <Beaker top={64}>
            <Dots pts={scatter(10, 50, 76, 100, 76, 9)} r={4} kind="ghost" />
            <Ion x={66} y={98} r={15} kind="cation" label="Na^{+}" size={11.5} />
            <Ion x={134} y={98} r={15} kind="cation" label="Na^{+}" size={11.5} />
            <Ion x={100} y={136} r={19} kind="anion" label="SO_{4}^{2−}" size={11.5} />
          </Beaker>
        </Svg>
      </Panel>
      <Panel title="0.1 m MgSO₄" text={<><span>Crowded, so many ions sit in pairs and count as one.</span><Stat>{'$i = 1.21$'}</Stat></>}>
        <Svg w={200} h={180} label="Concentrated magnesium sulphate: ions form pairs">
          <Beaker top={64}>
            {[[66, 86], [122, 92], [62, 128], [118, 136]].map(([x, y], i) => (
              <g key={i}>
                <Ion x={x} y={y} r={13} kind="cation" label="2+" size={10.5} />
                <Ion x={x + 24} y={y + 3} r={13} kind="anion" label="2−" size={10.5} />
              </g>
            ))}
          </Beaker>
        </Svg>
      </Panel>
      <Panel title="0.001 m MgSO₄" text={<><span>Far apart, so almost every ion moves alone.</span><Stat>{'$i = 1.82$'}</Stat></>}>
        <Svg w={200} h={180} label="Dilute magnesium sulphate: ions stay apart">
          <Beaker top={64}>
            {M06_FREE.map(([x, y, an], i) => <Ion key={i} x={x} y={y} r={13} kind={an ? 'anion' : 'cation'} label={an ? '2−' : '2+'} size={10.5} />)}
          </Beaker>
        </Svg>
      </Panel>
    </Panels>
  </Scene>
);

/* ── M07 · Same 1%, different particle count ──────────────────────────── */

const M07_ROWS = [
  { f: 'NaCl', i: 2, m: '58.5', v: 0.0342, n: 34, cat: 2 },
  { f: 'CaCl₂', i: 3, m: '111', v: 0.027, n: 27, cat: 3 },
  { f: 'KCl', i: 2, m: '74.5', v: 0.0268, n: 26, cat: 2 },
];

const EqualPercent = () => (
  <Scene legend={[['cation', 'Positive ions'], ['anion', 'Negative ions']]} caption="NaCl gives the most particles per gram, so it has the lowest freezing point, even though CaCl₂ has the larger i.">
    <Panels>
      {M07_ROWS.map((r, k) => (
        <Panel
          key={r.f}
          title={`1% ${r.f}`}
          text={
            <>
              <Stat>{`$\\frac{i}{M_2} = \\frac{${r.i}}{${r.m}} = ${r.v.toFixed(4)}$`}</Stat>
              <Bar max={0.0342} parts={[[k === 0 ? 'solute' : 'whole', r.v]]} />
            </>
          }
        >
          <Svg w={200} h={176} label={`1% ${r.f}: relative particle count ${r.v}`}>
            <Beaker top={56}>
              <Dots pts={scatter(r.n, 50, 66, 100, 88, 21 + k)} r={4.6} kind={(i) => (i % r.cat === 0 ? 'cation' : 'anion')} />
            </Beaker>
          </Svg>
        </Panel>
      ))}
    </Panels>
  </Scene>
);

/* ── FIG01 · Pressure and gas solubility ──────────────────────────────── */

function Cylinder({ piston, weights, gas, dissolved, label, seed }) {
  const deck = piston - 38;
  const start = 100 - (weights.length * 30) / 2;
  return (
    <Svg w={200} h={232} label={label}>
      <path className="sc-liquid" d="M48 160 V202 Q48 216 62 216 H138 Q152 216 152 202 V160 Z" />
      <line className="sc-surface" x1="48" x2="152" y1="160" y2="160" />
      <Dots pts={scatter(gas, 60, piston + 18, 80, 160 - piston - 30, seed)} r={5} kind="solute" />
      <Dots pts={scatter(dissolved, 60, 172, 80, 34, seed + 2)} r={5} kind="solute" />
      <path className="sc-glass" d="M48 62 V202 Q48 216 62 216 H138 Q152 216 152 202 V62" />
      <rect className="sc-metal" x="50" y={piston} width="100" height="9" rx="2" />
      <line className="sc-rod" x1="100" x2="100" y1={deck} y2={piston} />
      <line className="sc-rod" x1={start - 4} x2={200 - start + 4} y1={deck} y2={deck} />
      {weights.map((w, i) => (
        <g key={w}>
          <rect className="sc-metal" x={start + i * 30 + 1} y={deck - 25} width="28" height="24" rx="3" />
          <L x={start + i * 30 + 15} y={deck - 9} size={12} className="on-metal">{w}</L>
        </g>
      ))}
    </Svg>
  );
}

const PressureSolubility = () => (
  <Scene legend={[['solute', 'Gas particles']]} caption="Press harder and more gas is forced into the liquid.">
    <Panels>
      <Panel title="Low pressure" text={<span>One weight. The gas is spread out, little dissolves.</span>}>
        <Cylinder piston={78} weights={['W_{1}']} gas={10} dissolved={3} seed={3} label="Cylinder with one weight: few dissolved gas particles" />
      </Panel>
      <Panel title="High pressure" text={<span>Three weights. The gas is squeezed, more dissolves.</span>}>
        <Cylinder piston={116} weights={['W_{1}', 'W_{2}', 'W_{3}']} gas={5} dissolved={8} seed={8} label="Cylinder with three weights: many dissolved gas particles" />
      </Panel>
    </Panels>
  </Scene>
);

/* ── FIG02 · Solute blocks the surface ────────────────────────────────── */

function BellJar({ blocked, vapour, seed, label }) {
  const row = Array.from({ length: 8 }, (_, i) => 67 + i * 12.3);
  return (
    <Svg w={220} h={206} label={label}>
      <path className="sc-liquid" d="M58 122 V176 Q58 186 68 186 H152 Q162 186 162 176 V122 Z" />
      {[122, 138, 154, 170].map((y, r) => row.map((x, i) => <Dot key={`${x}${y}`} at={[x, y]} r={5} kind={blocked && (i + r * 2) % 3 === 1 ? 'green' : 'solvent'} />))}
      <path className="sc-glass" d="M58 104 V176 Q58 186 68 186 H152 Q162 186 162 176 V104" />
      <Dots pts={scatter(vapour, 58, 40, 104, 58, seed)} r={4.5} kind="solvent" />
      <path className="sc-glass" d="M28 190 V94 A82 78 0 0 1 192 94 V190" />
      <line className="sc-rod" x1="14" x2="206" y1="191" y2="191" />
    </Svg>
  );
}

const SurfaceBlockage = () => (
  <Scene legend={[['solvent', 'Solvent'], ['green', 'Non-volatile solute']]} caption="Fewer solvent molecules at the surface means fewer escape, so the vapour pressure drops.">
    <Panels>
      <Panel title="Pure solvent" text={<span>Solvent fills the whole surface.</span>}>
        <BellJar vapour={12} seed={4} label="Pure solvent under a bell jar with many vapour particles" />
      </Panel>
      <Panel title="Solution" text={<span>Solute takes up some of the surface.</span>}>
        <BellJar blocked vapour={6} seed={9} label="Solution under a bell jar with fewer vapour particles" />
      </Panel>
    </Panels>
  </Scene>
);

/* ── FIG03 and FIG04 · Osmosis and its reverse ────────────────────────── */

function Tank({ children, label }) {
  return (
    <Svg w={460} h={290} label={label}>
      <path className="sc-liquid" d="M60 112 V226 Q60 240 74 240 H386 Q400 240 400 226 V112 Z" />
      {children}
      <path className="sc-glass" d="M60 78 V226 Q60 240 74 240 H386 Q400 240 400 226 V78" />
      <line className="sc-mem" x1="230" x2="230" y1="78" y2="240" />
    </Svg>
  );
}

const Osmosis = () => (
  <Scene caption={<T>{'$\\Pi$ is the extra pressure on the solution that just stops the solvent flowing in.'}</T>} legend={[['solvent', 'Solvent'], ['solute', 'Solute']]}>
    <Tank label="Osmosis: solvent passes the membrane into the solution until the extra pressure Π stops it">
      <Dots pts={scatter(18, 74, 126, 142, 58, 5)} r={5} kind="solvent" />
      <Dots pts={scatter(20, 246, 126, 140, 58, 8)} r={5} kind={(i) => (i % 5 < 2 ? 'solute' : 'solvent')} />
      <rect className="sc-metal" x="63" y="104" width="163" height="8" rx="2" />
      <rect className="sc-metal" x="234" y="104" width="163" height="8" rx="2" />
      <Arrow from={[145, 60]} to={[145, 100]} w={2} />
      <Arrow from={[315, 48]} to={[315, 100]} w={5} className="is-strong" />
      <L x={145} y={46}>{'p_{atm}'}</L>
      <L x={315} y={34}>{'p_{atm} + Π'}</L>
      <Arrow from={[180, 212]} to={[282, 212]} w={3} className="is-strong" />
      <L x={118} y={217}>Pure solvent</L>
      <L x={342} y={217}>Solution</L>
      <L x={230} y={262}>SPM</L>
      <L x={230} y={280} className="is-quiet" size={12}>lets only solvent through</L>
    </Tank>
  </Scene>
);

const ReverseOsmosis = () => (
  <Scene caption={<T>{'Push harder than $\\Pi$ and the solvent flows backwards, leaving the salt behind.'}</T>} legend={[['solvent', 'Water'], ['solute', 'Salt']]}>
    <Tank label="Reverse osmosis: pressure above Π drives pure water from salt water through the membrane to the left">
      <path className="sc-pipe" d="M60 206 H22 V250" />
      <Dots pts={scatter(18, 74, 126, 142, 58, 5)} r={5} kind="solvent" />
      <Dots pts={scatter(20, 246, 126, 140, 58, 8)} r={5} kind={(i) => (i % 5 < 2 ? 'solute' : 'solvent')} />
      <rect className="sc-metal" x="234" y="104" width="163" height="8" rx="2" />
      <Arrow from={[315, 48]} to={[315, 100]} w={6} className="is-strong" />
      <L x={315} y={34}>{'Pressure > Π'}</L>
      <Arrow from={[280, 212]} to={[178, 212]} w={3} className="is-strong" />
      <L x={118} y={217}>Fresh water</L>
      <L x={342} y={217}>Salt water</L>
      <Arrow from={[22, 236]} to={[22, 264]} w={2} />
      <L x={10} y={284} anchor="start" size={12}>Pure water out</L>
      <L x={230} y={262}>SPM</L>
      <L x={230} y={280} className="is-quiet" size={12}>cellulose acetate</L>
    </Tank>
  </Scene>
);

/* ── FIG05 · Red blood cells in saline ────────────────────────────────── */

const spiky = Array.from({ length: 24 }, (_, i) => {
  const a = (i / 24) * Math.PI * 2;
  const r = i % 2 ? 20 : 27;
  return `${(100 + Math.cos(a) * r).toFixed(1)},${(112 + Math.sin(a) * r * 0.82).toFixed(1)}`;
}).join(' ');

const ring = (n, seed) => scatter(n * 3, 50, 72, 100, 82, seed).filter(([x, y]) => Math.hypot(x - 100, y - 112) > 47).slice(0, n);

const BloodCells = () => (
  <Scene legend={[['solute', 'Dissolved salt']]} caption="Water always moves towards the side with more solute.">
    <Panels>
      <Panel title="Isotonic, 0.9%" text={<span>Water in equals water out. The cell keeps its shape.</span>}>
        <Svg w={200} h={176} label="Normal red blood cell in 0.9 percent saline">
          <Beaker top={56}>
            <Dots pts={ring(9, 4)} r={4} kind="solute" />
            <ellipse className="sc-cell" cx="100" cy="112" rx="32" ry="26" />
            <ellipse className="sc-cell-in" cx="100" cy="112" rx="14" ry="10" />
          </Beaker>
        </Svg>
      </Panel>
      <Panel title="Hypotonic, below 0.9%" text={<span>Water rushes in. The cell swells and may burst.</span>}>
        <Svg w={200} h={176} label="Swollen red blood cell, water moving in">
          <Beaker top={56}>
            <Dots pts={ring(3, 6)} r={4} kind="solute" />
            <circle className="sc-cell" cx="100" cy="112" r="35" />
            <Arrow from={[46, 112]} to={[82, 112]} className="is-strong" w={3} />
            <Arrow from={[154, 112]} to={[118, 112]} className="is-strong" w={3} />
          </Beaker>
        </Svg>
      </Panel>
      <Panel title="Hypertonic, above 0.9%" text={<span>Water leaves. The cell shrinks and wrinkles.</span>}>
        <Svg w={200} h={176} label="Shrivelled red blood cell, water moving out">
          <Beaker top={56}>
            <Dots pts={ring(18, 8)} r={4} kind="solute" />
            <polygon className="sc-cell" points={spiky} />
            <Arrow from={[88, 112]} to={[52, 112]} className="is-strong" w={3} />
            <Arrow from={[112, 112]} to={[148, 112]} className="is-strong" w={3} />
          </Beaker>
        </Svg>
      </Panel>
    </Panels>
  </Scene>
);

/* ── FIG06 · Hydrogen bonds ───────────────────────────────────────────── */

const B = ({ a, b, dbl }) => {
  if (!dbl) return <line className="sc-cov" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const ox = (-(b[1] - a[1]) / len) * 2.8;
  const oy = ((b[0] - a[0]) / len) * 2.8;
  return [1, -1].map((s) => <line key={s} className="sc-cov" x1={a[0] + ox * s} y1={a[1] + oy * s} x2={b[0] + ox * s} y2={b[1] + oy * s} />);
};
const HB = ({ a, b }) => <line className="sc-hbond" x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} />;
const Atom = ({ x, y, children, tone = '' }) => <L x={x} y={y + 5} size={16} className={`sc-atom ${tone}`}>{children}</L>;

const HydrogenBonds = () => (
  <Scene legend={[['hbond', 'Hydrogen bond']]}>
    <Panels>
      <Panel title="Chloroform and acetone" text={<span>A new hydrogen bond holds them together, so the vapour pressure drops: negative deviation.</span>}>
        <Svg w={360} h={180} label="Chloroform hydrogen-bonded to the oxygen of acetone">
          <g transform="translate(14 0)">
          <B a={[76, 80]} b={[76, 46]} /><B a={[68, 90]} b={[44, 90]} /><B a={[76, 100]} b={[76, 134]} /><B a={[85, 90]} b={[114, 90]} />
          <HB a={[133, 90]} b={[182, 90]} />
          <B a={[203, 90]} b={[238, 90]} dbl />
          <B a={[254, 82]} b={[280, 56]} /><B a={[254, 98]} b={[280, 124]} />
          <Atom x={76} y={90}>C</Atom><Atom x={76} y={34}>Cl</Atom><Atom x={32} y={90}>Cl</Atom><Atom x={76} y={147}>Cl</Atom>
          <Atom x={123} y={90} tone="is-plus">H</Atom><Atom x={193} y={90} tone="is-minus">O</Atom><Atom x={248} y={90}>C</Atom>
          <Atom x={296} y={46}>{'CH_{3}'}</Atom><Atom x={296} y={134}>{'CH_{3}'}</Atom>
          <L x={125} y={72} size={12} className="is-quiet">δ+</L><L x={193} y={72} size={12} className="is-quiet">δ−</L>
          </g>
        </Svg>
      </Panel>
      <Panel title="Acetic acid dimer in benzene" text={<span>Two hydrogen bonds close an 8-membered ring. Two molecules now count as one particle.</span>}>
        <Svg w={360} h={180} label="Two acetic acid molecules joined by two hydrogen bonds in an eight-membered ring">
          <B a={[52, 90]} b={[82, 90]} /><B a={[97, 83]} b={[127, 55]} dbl /><B a={[97, 97]} b={[127, 125]} /><B a={[145, 133]} b={[160, 133]} />
          <HB a={[179, 133]} b={[213, 133]} />
          <B a={[263, 97]} b={[233, 125]} dbl /><B a={[263, 83]} b={[233, 55]} /><B a={[215, 47]} b={[200, 47]} />
          <HB a={[181, 47]} b={[147, 47]} />
          <B a={[278, 90]} b={[308, 90]} />
          <Atom x={32} y={90}>{'H_{3}C'}</Atom><Atom x={90} y={90}>C</Atom><Atom x={136} y={47} tone="is-minus">O</Atom><Atom x={136} y={133} tone="is-minus">O</Atom>
          <Atom x={170} y={133} tone="is-plus">H</Atom><Atom x={224} y={133} tone="is-minus">O</Atom><Atom x={224} y={47} tone="is-minus">O</Atom><Atom x={190} y={47} tone="is-plus">H</Atom>
          <Atom x={270} y={90}>C</Atom><Atom x={328} y={90}>{'CH_{3}'}</Atom>
        </Svg>
      </Panel>
    </Panels>
  </Scene>
);

/* ── Registry ─────────────────────────────────────────────────────────── */

export const CHEM_SCENES = {
  'CHEM12-CH01-M01': ConcentrationSplit,
  'CHEM12-CH01-M02': DeviationStrip,
  'CHEM12-CH01-M03': ParticleMultiplier,
  'CHEM12-CH01-M04': LiquidVapour,
  'CHEM12-CH01-M05': AlphaBalance,
  'CHEM12-CH01-M06': HydratedAndPaired,
  'CHEM12-CH01-M07': EqualPercent,
  'CHEM12-CH01-FIG01': PressureSolubility,
  'CHEM12-CH01-FIG02': SurfaceBlockage,
  'CHEM12-CH01-FIG03': Osmosis,
  'CHEM12-CH01-FIG04': ReverseOsmosis,
  'CHEM12-CH01-FIG05': BloodCells,
  'CHEM12-CH01-FIG06': HydrogenBonds,
  ...CELL_SCENES,
  ...ION_SCENES,
  ...RATE_SCENES,
  ...COMPLEX_SCENES,
  ...BONDING_SCENES,
  ...DF_SCENES,
};

/** True when there is something to draw for this id. */
export const hasScene = (id) => Boolean(CHEM_SCENES[id]) || hasSketch(id);

/** A drawing by id. Unknown ids render nothing, so a new chapter works before its art exists. */
export default function ChemScene({ id, card }) {
  const Drawing = CHEM_SCENES[id];
  if (Drawing) return <Drawing start={bondingOpen(id, card) || openOn(id, card)} />;
  return hasSketch(id) ? <Sketch key={id} id={id} /> : null;
}
