import React, { useState } from 'react';
import { T, Tex } from '../ChemBits';
import { Arrow, L, Panel, Panels, Scene, Svg, Switch } from './kit';

/** Drawings for the d- and f-block chapter. Every ion is drawn in the colour it has in water. */

/* ── Shared parts ─────────────────────────────────────────────────────── */

/** Electrons in five boxes: one each first, then pairs. */
const hund = (n, boxes = 5) => Array.from({ length: boxes }, (_, i) => (n <= boxes ? Number(i < n) : 1 + Number(i < n - boxes)));

function Spin({ x, y, up = true, h = 20 }) {
  const a = up ? y - h / 2 : y + h / 2;
  const b = up ? y + h / 2 : y - h / 2;
  const k = up ? 5 : -5;
  return <path className="df-spin" d={`M${x} ${b} V${a} M${x - 4} ${a + k} L${x} ${a} L${x + 4} ${a + k}`} />;
}

function Boxes({ x, y, e, s = 34, lit = [], tone = '' }) {
  return e.map((n, i) => (
    <g key={i}>
      <rect className={`df-box ${lit.includes(i) ? 'is-lit' : ''} ${tone}`} x={x + i * s} y={y} width={s} height={s} />
      {n > 0 && <Spin x={x + i * s + s * (n > 1 ? 0.32 : 0.5)} y={y + s / 2} h={s * 0.58} />}
      {n > 1 && <Spin x={x + i * s + s * 0.68} y={y + s / 2} h={s * 0.58} up={false} />}
    </g>
  ));
}

/** A small corked-open test tube. `hue` is a colour name from chemistry.css, or "clear". */
export function Tube({ x = 0, y = 0, w = 34, h = 96, hue = 'clear', level = 0.72 }) {
  const r = w / 2;
  const top = y + h * (1 - level);
  return (
    <g>
      <path className={`df-fill hue-${hue}`} d={`M${x} ${top} V${y + h - r} A${r} ${r} 0 0 0 ${x + w} ${y + h - r} V${top} Z`} />
      <path className="sc-glass" d={`M${x - 4} ${y} H${x + w + 4} M${x} ${y} V${y + h - r} A${r} ${r} 0 0 0 ${x + w} ${y + h - r} V${y}`} />
    </g>
  );
}

const Swatch = ({ hue }) => <span className={`df-swatch hue-${hue}`} aria-hidden="true" />;

/* ── VS01 · 4s leaves first ───────────────────────────────────────────── */

function Metal({ name, ion, atom, after, stage, passes }) {
  const out = stage > 0;
  const d = out ? after : atom;
  return (
    <div className="df-gate">
      <Svg w={350} h={132} label={`${name}: ${out ? `as ${ion}, 3d${after[0]}` : `as an atom, 3d${atom[0]} 4s${atom[1]}`}`}>
        <L x={16} y={20} anchor="start" size={15}>{out ? ion : `${name} atom`}</L>
        <Boxes x={16} y={44} e={hund(d[0])} lit={out && d[0] < 10 ? [4] : []} />
        <Boxes x={208} y={44} e={d[1] ? [d[1]] : [0]} tone={out ? 'is-empty' : ''} />
        <L x={101} y={100} size={13} className="is-quiet">3d, the inner room</L>
        <L x={225} y={100} size={13} className="is-quiet">4s</L>
        <line className="df-door" x1="270" x2="270" y1="32" y2="54" /><line className="df-door" x1="270" x2="270" y1="72" y2="94" />
        {out ? (
          <>
            <Arrow from={[246, 62]} to={[296, 62]} className="is-strong" w={2.4} />
            <Spin x={312} y={62} /><Spin x={326} y={62} up={atom[1] === 1} />
            <L x={319} y={100} size={13} className="is-quiet">2 out</L>
          </>
        ) : (
          <L x={308} y={66} size={13} className="is-quiet">way out</L>
        )}
      </Svg>
      {stage === 2 && (
        <p className={`df-verdict ${passes ? 'is-pass' : 'is-fail'}`}>
          <T>{passes ? '3d⁹ has a gap, so Cu is a transition element.' : '3d¹⁰ is still full, so Zn is not. Cd and Hg fail the same way.'}</T>
        </p>
      )}
    </div>
  );
}

function ExitGate() {
  const [stage, setStage] = useState(0);
  return (
    <Scene caption={<T>{stage === 0 ? 'Both atoms have a full 3d. The atom alone does not settle it.' : '4s empties first. Zn gives both electrons from 4s. Cu has only one there, so its second comes from 3d.'}</T>}>
      <Switch label="Stage" value={stage} onChange={setStage} options={[[0, 'The atoms'], [1, 'Take 2 electrons'], [2, 'Verdict']]} />
      <div className="df-pair">
        <Metal name="Cu" ion="Cu²⁺" atom={[10, 1]} after={[9, 0]} stage={stage} passes />
        <Metal name="Zn" ion="Zn²⁺" atom={[10, 2]} after={[10, 0]} stage={stage} />
      </div>
    </Scene>
  );
}

/* ── VS02 · Copper's energy bill ──────────────────────────────────────── */

const BILL = [
  { m: 'Cu', cost: [339, 745, 1958], back: 2121, e: '+0.34 V' },
  { m: 'Zn', cost: [126, 906, 1734], back: 2059, e: '−0.76 V' },
];

function Bill({ m, cost, back, e, paid }) {
  const k = 330 / 3042;
  const total = cost.reduce((a, b) => a + b, 0);
  let x = 10;
  return (
    <Svg w={350} h={122} label={`${m}: cost ${total}, hydration pays back ${back}, ${total - back} left unpaid`}>
      <L x={10} y={16} anchor="start" size={15}>{m}</L>
      <L x={340} y={16} anchor="end" size={13} className="is-quiet">{`costs ${total}`}</L>
      {cost.map((c, i) => {
        const at = x;
        x += c * k;
        return (
          <g key={i}>
            <rect className={`df-cost n-${i}`} x={at} y={26} width={c * k - 2} height={30} rx="3" />
            {c > 200 && <L x={at + (c * k) / 2 - 1} y={46} size={13} className="on-dot">{String(c)}</L>}
          </g>
        );
      })}
      <g className={`sc-fade ${paid ? 'is-on' : ''}`}>
        <rect className="df-back" x={10} y={62} width={back * k - 2} height={30} rx="3" />
        <L x={10 + (back * k) / 2} y={82} size={13} className="on-dot">{`water pays ${back}`}</L>
        <rect className="df-unpaid" x={11 + back * k} y={63} width={(total - back) * k - 3} height={28} rx="3" />
        <L x={10 + back * k + ((total - back) * k) / 2} y={82} size={13}>{String(total - back)}</L>
        <L x={340} y={113} anchor="end" size={14}>{`E° = ${e}`}</L>
        <L x={10} y={113} anchor="start" size={13} className="is-quiet">{`${total - back} left unpaid`}</L>
      </g>
    </Svg>
  );
}

function EnergyBill({ start = 0 }) {
  const [stage, setStage] = useState(start);
  return (
    <Scene
      caption={
        <T>
          {stage === 2
            ? 'Taking the second electron costs a lot, but water grips the small Cu²⁺ far more strongly than Cu⁺, and that pays for it.'
            : stage === 1
              ? 'All values in kJ mol⁻¹. Zn gets less back from water, but its bill was smaller to begin with. Cu is left with the bigger unpaid part, so its E° is positive.'
              : 'All values in kJ mol⁻¹. Three costs: free the atom, take electron one, take electron two.'}
        </T>
      }
    >
      <Switch label="Stage" value={stage} onChange={setStage} options={[[0, 'The cost'], [1, 'Water pays back'], [2, 'Cu⁺ in water']]} />
      {stage < 2 ? (
        <>
          <div className="df-pair">{BILL.map((b) => <Bill key={b.m} {...b} paid={stage === 1} />)}</div>
          <ul className="sc-legend">
            {['Atomise', 'First electron', 'Second electron'].map((t, i) => <li key={t}><span className={`df-key n-${i}`} aria-hidden="true" />{t}</li>)}
          </ul>
        </>
      ) : (
        <Svg w={360} h={190} label="Two copper one ions: one becomes copper two, the other becomes copper metal">
          <circle className="df-ion" cx="70" cy="70" r="26" /><circle className="df-ion" cx="70" cy="128" r="26" />
          <L x={70} y={75} size={15}>Cu⁺</L><L x={70} y={133} size={15}>Cu⁺</L>
          <Arrow from={[104, 64]} to={[196, 46]} /><Arrow from={[104, 134]} to={[196, 150]} />
          <path className="df-hop" d="M52 92 Q34 99 50 108" /><L x={26} y={104} size={13}>e⁻</L>
          <circle className="df-ion hue-blue" cx="232" cy="44" r="28" /><rect className="sc-metal" x="204" y="130" width="56" height="42" rx="5" />
          <L x={232} y={49} size={15} className="on-dot">Cu²⁺</L><L x={232} y={156} size={15} className="on-metal">Cu</L>
          <L x={270} y={42} anchor="start" size={13}>loses 1 e⁻</L><L x={270} y={59} anchor="start" size={13} className="is-quiet">blue solution</L>
          <L x={270} y={148} anchor="start" size={13}>gains 1 e⁻</L><L x={270} y={165} anchor="start" size={13} className="is-quiet">brown metal</L>
        </Svg>
      )}
    </Scene>
  );
}

/* ── VS03 · Why an ion has a colour ───────────────────────────────────── */

const IONS = {
  'Sc³⁺': { t: 0, e: 0, hue: 'clear', say: 'No d electron, so nothing can jump. Colourless.' },
  'Ti³⁺': { t: 1, e: 0, hue: 'titanium', away: ['lime', 'yellow-green'], seen: 'purple', say: 'One electron jumps up and takes yellow-green light with it. Your eye gets the rest: purple.' },
  'Cu²⁺': { t: 6, e: 3, hue: 'blue', away: ['orange', 'orange-red'], seen: 'blue', say: 'One gap is left in the upper level, so a jump is possible. Orange-red goes in, blue comes out.' },
  'Zn²⁺': { t: 6, e: 4, hue: 'clear', say: 'Every box is full, so there is nowhere to jump. Colourless.' },
  'MnO₄⁻': { ct: true, hue: 'permanganate', away: ['green', 'green'], seen: 'purple', say: 'Mn has no d electron here. An electron jumps from oxygen to manganese instead: charge transfer. The colour is intense, yet the ion is diamagnetic.' },
};

function ColourJump({ start }) {
  const [id, setId] = useState(start || 'Ti³⁺');
  const ion = IONS[id];
  const upper = ion.ct ? [0, 0] : hund(ion.e, 2);
  const lower = ion.ct ? [0, 0, 0] : hund(ion.t, 3);
  const jumps = Boolean(ion.away);
  return (
    <Scene caption={<T>{ion.say}</T>}>
      <Switch label="Ion" value={id} onChange={setId} options={Object.keys(IONS).map((k) => [k, <T key={k}>{k}</T>])} />
      <Svg w={400} h={210} label={`${id}: ${ion.say}`}>
        {ion.ct ? (
          <>
            <circle className="df-ion" cx="70" cy="120" r="32" /><circle className="df-ion hue-permanganate" cx="190" cy="120" r="32" />
            <L x={70} y={126} size={17}>O</L><L x={190} y={126} size={17} className="on-dot">Mn</L>
            <path className="df-hop" d="M80 82 Q130 34 178 78" /><polygon className="df-hop-head" points="182,84 170,78 180,70" />
            <L x={130} y={44} size={14}>e⁻</L>
            <L x={190} y={174} size={13} className="is-quiet">3d⁰</L>
          </>
        ) : (
          <>
            <Boxes x={64} y={36} e={upper} s={38} /><Boxes x={45} y={128} e={lower} s={38} />
            <L x={150} y={60} anchor="start" size={13} className="is-quiet">upper d</L>
            <L x={168} y={152} anchor="start" size={13} className="is-quiet">lower d</L>
            {jumps ? <Arrow from={[102, 122]} to={[102, 80]} className="is-strong" w={2.6} /> : <L x={102} y={106} size={13} className="is-quiet">no jump</L>}
          </>
        )}
        <Tube x={262} y={26} w={44} h={140} hue={ion.hue} level={0.76} />
        <L x={284} y={194} size={15}>{id}</L>
        {jumps && (
          <>
            <circle className={`df-light hue-${ion.away[0]}`} cx="348" cy="66" r="13" /><L x={348} y={98} size={12.5} className="is-quiet">taken in</L>
            <circle className={`df-light hue-${ion.hue}`} cx="348" cy="128" r="13" /><L x={348} y={160} size={12.5} className="is-quiet">you see</L>
          </>
        )}
      </Svg>
    </Scene>
  );
}

/* ── VS04 · The leaky 4f shield ───────────────────────────────────────── */

const LN = 'La Ce Pr Nd Pm Sm Eu Gd Tb Dy Ho Er Tm Yb Lu'.split(' ');
const LN_R = [106, 103, 101, 99, 98, 96, 95, 94, 92, 91, 89, 88, 87, 86, 85];

function LeakyShield({ start = 'ln' }) {
  const [tab, setTab] = useState(start);
  const [i, setI] = useState(0);
  const r = LN_R[i];
  const big = (r - 85) * 1.5 + 58; // exaggerated on purpose, and the caption says so
  return (
    <Scene
      caption={
        <T>
          {{
            ln: 'Slide from La to Lu. Each step adds a proton and a 4f electron that shields badly, so the outer shell is pulled in. The shrinking is drawn larger than life.',
            zr: 'Hf has one more shell than Zr and should be bigger. The 14 lanthanoids before it shrink it back to the same size.',
            an: 'The shapes are a sketch. A 5f electron shields even worse than a 4f one, so each actinoid step pulls harder.',
          }[tab]}
        </T>
      }
    >
      <Switch label="Show" value={tab} onChange={setTab} options={[['ln', 'La to Lu'], ['zr', 'Zr and Hf'], ['an', 'Actinoids']]} />
      {tab === 'ln' && (
        <>
          <Svg w={360} h={210} label={`${LN[i]} three plus ion, radius ${r} picometres`}>
            <circle className="df-shell is-old" cx="130" cy="105" r={21 * 1.5 + 58} />
            <circle className="df-shell" cx="130" cy="105" r={big} />
            <circle className="df-f" cx="130" cy="105" r="38" />
            <circle className="df-core" cx="130" cy="105" r="19" />
            <L x={130} y={110} size={13.5} className="on-dot">{`+${57 + i}`}</L>
            {[0, 1, 2, 3].map((k) => {
              const a = Math.PI / 4 + (k * Math.PI) / 2;
              return <Arrow key={k} from={[130 + Math.cos(a) * (big - 2), 105 + Math.sin(a) * (big - 2)]} to={[130 + Math.cos(a) * 42, 105 + Math.sin(a) * 42]} w={1 + i * 0.13} className={i ? 'is-strong' : ''} />;
            })}
            <L x={246} y={70} anchor="start" size={24}>{`${LN[i]}³⁺`}</L>
            <L x={246} y={98} anchor="start" size={16}>{`${r} pm`}</L>
            <L x={246} y={122} anchor="start" size={14} className="is-quiet">{i ? `4f${[...String(i)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')}` : '4f⁰'}</L>
          </Svg>
          <label className="sc-slider">
            <span>La³⁺ to Lu³⁺</span>
            <input type="range" min="0" max="14" value={i} onChange={(e) => setI(Number(e.target.value))} aria-valuetext={`${LN[i]}, ${r} picometres`} />
            <output>{LN[i]}</output>
          </label>
        </>
      )}
      {tab === 'zr' && (
        <Svg w={360} h={190} label="Zirconium, 160 picometres, and hafnium, 159 picometres, drawn the same size">
          <circle className="df-ball is-a" cx="104" cy="84" r="64" /><circle className="df-ball is-b" cx="256" cy="84" r="63.6" />
          <L x={104} y={82} size={22} className="on-dot">Zr</L><L x={256} y={82} size={22} className="on-dot">Hf</L>
          <L x={104} y={104} size={14} className="on-dot">160 pm</L><L x={256} y={104} size={14} className="on-dot">159 pm</L>
          <L x={104} y={174} size={13} className="is-quiet">4d series</L><L x={256} y={174} size={13} className="is-quiet">5d, after 14 lanthanoids</L>
        </Svg>
      )}
      {tab === 'an' && (
        <Panels>
          <Panel title="Steeper contraction" text={<T>Size falls faster per element in the 5f row.</T>}>
            <Svg w={220} h={140} label="Two falling lines, the actinoid line steeper">
              <line className="ch-axis" x1="24" x2="206" y1="120" y2="120" /><line className="ch-axis" x1="24" x2="24" y1="14" y2="120" />
              <line className="ch-curve tone-a" x1="36" x2="196" y1="34" y2="72" /><line className="ch-curve tone-b" x1="36" x2="196" y1="34" y2="106" />
              <L x={176} y={56} size={13}>4f row</L><L x={122} y={104} size={13}>5f row</L>
            </Svg>
          </Panel>
          <Panel title="Close energies" text={<T>5f, 6d and 7s sit close together, so electrons from all three can take part: +3 up to +7.</T>}>
            <Svg w={220} h={140} label="Lanthanoid levels far apart, actinoid levels close together">
              {[[30, [104, 52, 30], ['4f', '5d', '6s']], [130, [66, 52, 38], ['5f', '6d', '7s']]].map(([x, ys, names]) => ys.map((y, k) => (
                <g key={names[k]}><line className={`df-level ${x > 100 ? 'is-near' : ''}`} x1={x} x2={x + 44} y1={y} y2={y} /><L x={x + 52} y={y + 4.5} anchor="start" size={12.5}>{names[k]}</L></g>
              )))}
              <L x={52} y={134} size={13} className="is-quiet">4f row</L><L x={152} y={134} size={13} className="is-quiet">5f row</L>
            </Svg>
          </Panel>
        </Panels>
      )}
    </Scene>
  );
}

/* ── VS05 · From ore to crystal, and what each one does ───────────────── */

/** Bottles joined by labelled arrows. Runs down on a phone, across on a wide screen. */
const Route = ({ nodes }) => (
  <ol className="df-route">
    {nodes.map((n, i) => (
      <li key={i}>
        {n.via && <span className="df-via"><T>{n.via}</T></span>}
        <span className="df-node">
          <svg viewBox="0 0 44 74" width="34" aria-hidden="true">
            {n.solid ? <path className={`df-fill hue-${n.hue}`} d="M4 70 Q8 48 18 42 Q28 38 34 52 Q42 62 41 70 Z" /> : <Tube x={8} y={5} w={28} h={64} hue={n.hue} level={0.7} />}
          </svg>
          <strong><T>{n.name}</T></strong>
          <span><T>{n.note}</T></span>
        </span>
      </li>
    ))}
  </ol>
);

const ROUTER = [
  { id: 'acid', from: 'MnO₄⁻ in acid', e: 5, a: 'permanganate', b: 'faintpink', to: 'Mn²⁺, almost colourless', io: 'I⁻ → I₂' },
  { id: 'neutral', from: 'MnO₄⁻, neutral or faintly alkaline', e: 3, a: 'permanganate', b: 'brown', to: 'MnO₂, brown solid', io: 'I⁻ → IO₃⁻' },
  { id: 'dichromate', from: 'Cr₂O₇²⁻ in acid', e: 6, a: 'dichromate', b: 'crgreen', to: '2Cr³⁺, green', io: 'I⁻ → I₂' },
];

function OxidantRoutes({ start = 'cr' }) {
  const [first, focus] = start.split(':');
  const [tab, setTab] = useState(first);
  const [acid, setAcid] = useState(false);
  return (
    <Scene
      caption={
        <T>
          {{
            cr: 'Fuse the ore, add acid, swap Na for K. The potassium salt is less soluble, so its orange crystals settle out.',
            ph: 'Cr is +6 on both sides, so this is not a redox reaction.',
            mn: 'The green manganate always comes first. No route jumps straight to purple.',
            use: 'Never acidify KMnO₄ with HCl: it is oxidised to Cl₂. Use dilute H₂SO₄.',
          }[tab]}
        </T>
      }
    >
      <Switch label="Show" value={tab} onChange={setTab} options={[['cr', <T key="a">K₂Cr₂O₇</T>], ['ph', 'pH switch'], ['mn', <T key="b">KMnO₄</T>], ['use', 'As oxidants']]} />
      {tab === 'cr' && (
        <Route
          nodes={[
            { name: 'FeCr₂O₄', note: 'chromite ore', hue: 'ore', solid: true },
            { via: 'Na₂CO₃, O₂', name: 'Na₂CrO₄', note: 'yellow', hue: 'chromate' },
            { via: 'H⁺', name: 'Na₂Cr₂O₇', note: 'orange', hue: 'dichromate' },
            { via: 'KCl', name: 'K₂Cr₂O₇', note: 'orange crystals', hue: 'dichromate', solid: true },
          ]}
        />
      )}
      {tab === 'mn' && (
        <Route
          nodes={[
            { name: 'MnO₂', note: 'pyrolusite, black', hue: 'ore', solid: true },
            { via: 'KOH, O₂', name: 'K₂MnO₄', note: 'dark green, Mn +6', hue: 'manganate' },
            { via: 'H⁺', name: 'KMnO₄', note: 'dark purple, Mn +7', hue: 'permanganate' },
          ]}
        />
      )}
      {tab === 'ph' && (
        <div className="df-ph">
          <Svg w={150} h={170} label={acid ? 'Orange dichromate solution' : 'Yellow chromate solution'}>
            <Tube x={46} y={12} w={58} h={150} hue={acid ? 'dichromate' : 'chromate'} level={0.74} />
          </Svg>
          <div className="ch-stack">
            <p className="ch-prose is-lead">{acid ? <T>Low pH. Two chromates join: orange Cr₂O₇²⁻.</T> : <T>High pH. Chromate stands alone: yellow CrO₄²⁻.</T>}</p>
            <button type="button" className="ch-reveal" onClick={() => setAcid((a) => !a)}><span><T>{acid ? 'Add alkali, OH⁻' : 'Add acid, H⁺'}</T></span></button>
          </div>
        </div>
      )}
      {tab === 'use' && (
        <ul className="df-router">
          {ROUTER.map((r) => (
            <li key={r.id} className={focus === r.id ? 'is-lit' : ''}>
              <strong><T>{r.from}</T></strong>
              <div>
                <Swatch hue={r.a} />
                <span className="df-take">{`takes ${r.e} e`}<sup>−</sup></span>
                <Swatch hue={r.b} />
                <span><T>{r.to}</T></span>
              </div>
              <span className="df-io"><T>{r.io}</T></span>
            </li>
          ))}
        </ul>
      )}
    </Scene>
  );
}

/* ── VS06 · Glue, gaps and swaps ──────────────────────────────────────── */

function Lattice({ x = 30, y = 30, nx = 4, ny = 4, gap = 46, r = 15, bond = 0, swap = [], gaps = [] }) {
  const at = (i, j) => [x + i * gap, y + j * gap];
  const cells = Array.from({ length: nx * ny }, (_, k) => [k % nx, Math.floor(k / nx)]);
  return (
    <>
      {bond > 0 && cells.map(([i, j]) => (
        <g key={`b${i}${j}`} className="df-glue" strokeWidth={bond}>
          {i < nx - 1 && <line x1={at(i, j)[0]} y1={at(i, j)[1]} x2={at(i + 1, j)[0]} y2={at(i, j)[1]} />}
          {j < ny - 1 && <line x1={at(i, j)[0]} y1={at(i, j)[1]} x2={at(i, j)[0]} y2={at(i, j + 1)[1]} />}
        </g>
      ))}
      {cells.map(([i, j], k) => <circle key={k} className={`df-atom ${swap.includes(k) ? 'is-guest' : ''}`} cx={at(i, j)[0]} cy={at(i, j)[1]} r={swap.includes(k) ? r * 0.94 : r} />)}
      {gaps.map(([i, j]) => <circle key={`g${i}${j}`} className="df-small" cx={x + (i + 0.5) * gap} cy={y + (j + 0.5) * gap} r="6.5" />)}
    </>
  );
}

const MetalLattice = () => (
  <Scene>
    <Panels>
      <Panel title="Unpaired electrons are the glue" text={<T>Top: Cr shares six, so its bonds are strong. Bottom: Zn shares no 3d electron, so its bonds are weak.</T>}>
        <Svg w={200} h={200} label="Chromium atoms joined by thick bonds, zinc atoms by thin ones">
          <Lattice x={40} y={42} ny={2} gap={40} r={14} bond={7} /><Lattice x={40} y={142} ny={2} gap={40} r={14} bond={1.2} />
          <line className="sc-guide" x1="12" x2="188" y1="104" y2="104" />
          <L x={12} y={22} anchor="start" size={14}>Cr</L><L x={12} y={124} anchor="start" size={14}>Zn</L>
        </Svg>
      </Panel>
      <Panel title="Small atoms fill the gaps" text={<T>H, C or N locked between metal atoms: TiC, Mn₄N, Fe₃H. Harder, still conducting.</T>}>
        <Svg w={200} h={200} label="Small atoms sitting in the gaps of a metal lattice"><Lattice gaps={[[0, 0], [2, 0], [1, 1], [0, 2], [2, 2]]} r={17} /></Svg>
      </Panel>
      <Panel title="Similar sizes swap places" text={<T>Radii within 15% mix freely. That makes alloys such as mischmetall.</T>}>
        <Svg w={200} h={200} label="A lattice in which a few atoms are replaced by another metal of similar size"><Lattice swap={[2, 5, 11, 12]} r={18} /></Svg>
      </Panel>
    </Panels>
  </Scene>
);

/* ── VS07 · Oxidation states, oxides, ionisation walls ────────────────── */

const THREE_D = 'Sc Ti V Cr Mn Fe Co Ni Cu Zn'.split(' ');
const STATES = [[3], [2, 3, 4], [2, 3, 4, 5], [2, 3, 4, 5, 6], [2, 3, 4, 5, 6, 7], [2, 3, 4, 6], [2, 3, 4], [2, 3, 4], [1, 2], [2]];
const COMMON = [[3], [4], [5], [3, 6], [2, 4, 7], [2, 3], [2, 3], [2], [2], [2]];
const IE = {
  2: { v: [1235, 1309, 1414, 1592, 1509, 1561, 1644, 1752, 1958, 1734], lit: [3, 8], min: 1100, max: 2000, why: 'The second electron would have to break Cr⁺ (3d⁵) or Cu⁺ (3d¹⁰), so both stand above their neighbours.' },
  3: { v: [2393, 2657, 2833, 2990, 3260, 2962, 3243, 3402, 3556, 3837], lit: [4, 9], min: 2200, max: 3900, why: 'The third electron would have to break Mn²⁺ (3d⁵) or Zn²⁺ (3d¹⁰). Fe drops because losing it creates 3d⁵.' },
};

function StateLadder({ start = 'os' }) {
  const [tab, setTab] = useState(start);
  const X = (i) => 40 + i * 35;
  const ie = tab === 'ie2' ? IE[2] : IE[3];
  return (
    <Scene
      caption={
        <T>
          {tab === 'os'
            ? 'Bright dots are the common states. The top climbs one step per element to Mn, which can use all seven 3d and 4s electrons, then falls as electrons pair up.'
            : tab === 'oxide'
              ? 'A higher charge on the metal pulls the electrons in. The bond turns covalent and the oxide turns acidic.'
              : `${ie.why} Values in kJ mol⁻¹.`}
        </T>
      }
    >
      <Switch label="Show" value={tab} onChange={setTab} options={[['os', 'States'], ['oxide', 'Oxides'], ['ie2', 'IE₂'], ['ie3', 'IE₃']].map(([k, t]) => [k, <T key={k}>{t}</T>])} />
      {tab === 'os' && (
        <Svg w={380} h={236} label="Oxidation states of the ten 3d elements, highest at manganese, plus seven">
          {[1, 2, 3, 4, 5, 6, 7].map((n) => <g key={n}><line className="ch-grid" x1="26" x2="372" y1={210 - n * 27} y2={210 - n * 27} /><L x={18} y={214.5 - n * 27} size={12.5} className="is-quiet">{`+${n}`}</L></g>)}
          {STATES.map((s, i) => (
            <g key={i}>
              {s.map((n) => <circle key={n} className={`df-state ${COMMON[i].includes(n) ? 'is-common' : ''} ${n === 7 ? 'is-top' : ''}`} cx={X(i)} cy={210 - n * 27} r="8" />)}
              <L x={X(i)} y={228} size={14}>{THREE_D[i]}</L>
            </g>
          ))}
        </Svg>
      )}
      {tab === 'oxide' && (
        <div className="df-oxides">
          {[
            ['Low state', 'Basic', ['MnO', 'CrO']],
            ['Middle', 'Amphoteric', ['Cr₂O₃', 'V₂O₅']],
            ['Highest state', 'Acidic', ['Mn₂O₇', 'CrO₃']],
          ].map(([state, kind, list], i) => (
            <div key={kind} className={`n-${i}`}>
              <span>{state}</span>
              <strong>{kind}</strong>
              {list.map((f) => <span key={f} className="df-oxide"><T>{f}</T></span>)}
            </div>
          ))}
        </div>
      )}
      {tab.startsWith('ie') && (
        <Svg w={380} h={226} label={`Ionisation enthalpies of the 3d elements. ${ie.why}`}>
          {ie.v.map((v, i) => {
            const h = ((v - ie.min) / (ie.max - ie.min)) * 162;
            const lit = ie.lit.includes(i);
            return (
              <g key={i}>
                <rect className={`df-wall ${lit ? 'is-lit' : ''}`} x={X(i) - 26} y={196 - h} width={26} height={h} rx="3" />
                {(lit || (tab === 'ie3' && i === 5)) && <L x={X(i) - 13} y={188 - h} size={12.5}>{String(v)}</L>}
                <L x={X(i) - 13} y={216} size={14}>{THREE_D[i]}</L>
              </g>
            );
          })}
          <line className="ch-axis" x1="8" x2="372" y1="196" y2="196" />
        </Svg>
      )}
    </Scene>
  );
}

/* ── VS08 · The catalyst's shortcut, and the pull back to +3 ──────────── */

function Shortcut({ start = 'hill' }) {
  const [tab, setTab] = useState(start);
  return (
    <Scene
      caption={
        <T>
          {tab === 'hill'
            ? 'I⁻ and S₂O₈²⁻ are both negative and repel each other. Fe³⁺ carries the electrons between them, then comes back unchanged.'
            : '+3 is the resting state of a lanthanoid. Ce⁴⁺ gets there by taking an electron, Eu²⁺ by giving one away.'}
        </T>
      }
    >
      <Switch label="Show" value={tab} onChange={setTab} options={[['hill', 'Catalyst'], ['snap', 'Back to +3']]} />
      {tab === 'hill' ? (
        <>
          <Svg w={380} h={196} label="Energy against progress: a high hill without a catalyst, two low hills with iron three plus">
            <line className="ch-axis" x1="20" x2="366" y1="180" y2="180" /><line className="ch-axis" x1="20" x2="20" y1="10" y2="180" />
            <path className="ch-curve is-dashed tone-ref" d="M34 128 C110 128 120 22 190 22 S270 158 352 158" />
            <path className="ch-curve tone-total" d="M34 128 C80 128 92 84 126 84 S160 118 186 118 S222 92 248 92 S292 158 352 158" />
            <L x={204} y={18} anchor="start" size={13} className="is-quiet">no catalyst</L><L x={126} y={76} size={13}>with Fe³⁺</L>
            <L x={36} y={148} anchor="start" size={13} className="is-quiet">I⁻ + S₂O₈²⁻</L><L x={352} y={150} anchor="end" size={13} className="is-quiet">I₂ + SO₄²⁻</L>
          </Svg>
          <ol className="df-loop">
            <li><Eqn>{'2\\text{Fe}^{3+} + 2\\text{I}^- \\rightarrow 2\\text{Fe}^{2+} + \\text{I}_2'}</Eqn></li>
            <li><Eqn>{'2\\text{Fe}^{2+} + \\text{S}_2\\text{O}_8^{2-} \\rightarrow 2\\text{Fe}^{3+} + 2\\text{SO}_4^{2-}'}</Eqn></li>
          </ol>
        </>
      ) : (
        <Svg w={380} h={180} label="Europium two plus gives an electron and cerium four plus takes one, both ending at plus three">
          <rect className="df-basin" x="144" y="22" width="92" height="128" rx="12" />
          <L x={190} y={50} size={14}>+3</L><L x={190} y={86} size={16}>Eu³⁺</L><L x={190} y={116} size={16}>Ce³⁺</L><L x={190} y={140} size={12.5} className="is-quiet">stable</L>
          <circle className="df-ion" cx="48" cy="82" r="30" /><L x={48} y={88} size={16}>Eu²⁺</L>
          <circle className="df-ion is-hot" cx="332" cy="112" r="30" /><L x={332} y={118} size={16}>Ce⁴⁺</L>
          <Arrow from={[82, 82]} to={[142, 82]} className="is-strong" w={3} /><Arrow from={[298, 112]} to={[238, 112]} className="is-strong" w={3} />
          <L x={110} y={70} size={13}>gives e⁻</L><L x={268} y={100} size={13}>takes e⁻</L>
          <L x={48} y={136} size={13} className="is-quiet">reducing agent</L><L x={326} y={166} size={13} className="is-quiet">oxidising agent</L>
        </Svg>
      )}
    </Scene>
  );
}
const Eqn = ({ children }) => <Tex>{children}</Tex>;

/* ── FIG01 and FIG02 · Tetrahedra ─────────────────────────────────────── */

const Bond = ({ a, b, dbl }) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const [ox, oy] = [(-(b[1] - a[1]) / len) * 3, ((b[0] - a[0]) / len) * 3];
  return (dbl ? [1, -1] : [0]).map((s) => <line key={s} className="sc-cov" x1={a[0] + ox * s} y1={a[1] + oy * s} x2={b[0] + ox * s} y2={b[1] + oy * s} />);
};
const Ox = ({ at: [x, y], neg }) => <><circle className="df-o" cx={x} cy={y} r="15" /><L x={x} y={y + 5.5} size={15}>{neg ? 'O⁻' : 'O'}</L></>;
const Centre = ({ at: [x, y], hue, children }) => <><circle className={`df-fill hue-${hue}`} cx={x} cy={y} r="22" /><L x={x} y={y + 6} size={16} className={`on-hue is-${hue}`}>{children}</L></>;

function Tetra({ metal, hue, singles, label }) {
  const c = [100, 92];
  const os = [[100, 28], [36, 116], [164, 116], [112, 162]];
  return (
    <Svg w={200} h={186} label={label}>
      {os.map((o, i) => <Bond key={i} a={c} b={o} dbl={i >= singles} />)}
      {os.map((o, i) => <Ox key={i} at={o} neg={i < singles} />)}
      <Centre at={c} hue={hue}>{metal}</Centre>
    </Svg>
  );
}

function ChromateShapes() {
  const p = [210, 58];
  const c = [[140, 94], [280, 94]];
  const ends = [[[84, 56], [80, 134], [150, 160]], [[336, 56], [340, 134], [270, 160]]];
  return (
    <Scene>
      <div className="df-uneven">
        <Panel title={<T>Chromate, CrO₄²⁻</T>} text="Yellow. One tetrahedron.">
          <Tetra metal="Cr" hue="chromate" singles={2} label="Chromate ion: chromium at the centre of four oxygens" />
        </Panel>
        <Panel title={<T>Dichromate, Cr₂O₇²⁻</T>} text={<span>Orange. Two tetrahedra share one oxygen. Six outer bonds are equal; the two bridge bonds are longer.</span>}>
          <Svg w={420} h={186} label="Dichromate ion: two chromium atoms joined through one oxygen at 126 degrees">
            {c.map((m, i) => <Bond key={i} a={m} b={p} />)}
            {c.map((m, i) => ends[i].map((o, k) => <Bond key={`${i}${k}`} a={m} b={o} dbl={k !== 1} />))}
            {ends.flat().map((o, i) => <Ox key={i} at={o} neg={i % 3 === 1} />)}
            <Ox at={p} />
            {c.map((m, i) => <Centre key={i} at={m} hue="dichromate">Cr</Centre>)}
            <path className="df-angle" d="M192 78 Q210 90 228 78" /><L x={210} y={105} size={14}>126°</L>
            <L x={170} y={56} size={13}>179</L><L x={250} y={56} size={13}>179</L><L x={112} y={56} size={13} className="is-quiet">163</L><L x={308} y={56} size={13} className="is-quiet">163</L>
            <L x={404} y={26} size={15}>2−</L><path className="df-bracket" d="M44 16 H36 V176 H44 M376 16 H386 V176 H376" />
          </Svg>
        </Panel>
      </div>
      <figcaption>Bond lengths in picometres.</figcaption>
    </Scene>
  );
}

const ManganateShapes = () => (
  <Scene>
    <Panels>
      <Panel title={<T>Manganate, MnO₄²⁻</T>} text={<T>Dark green. Mn is +6, 3d¹. One unpaired electron, so it is paramagnetic.</T>}>
        <Tetra metal="Mn" hue="manganate" singles={2} label="Manganate ion: manganese with four oxygens, two single and two double bonds" />
      </Panel>
      <Panel title={<T>Permanganate, MnO₄⁻</T>} text={<T>Dark purple. Mn is +7, 3d⁰. No unpaired electron, so it is diamagnetic.</T>}>
        <Tetra metal="Mn" hue="permanganate" singles={1} label="Permanganate ion: manganese with four oxygens, one single and three double bonds" />
      </Panel>
    </Panels>
  </Scene>
);

/* ── FIG03 · Fill the boxes, read the magnet ──────────────────────────── */

const MU = ['0', '1.73', '2.84', '3.87', '4.90', '5.92'];
const WHO = ['Sc³⁺, Ti⁴⁺', 'Ti³⁺', 'V³⁺', 'V²⁺, Cr³⁺', 'Cr²⁺, Mn³⁺', 'Mn²⁺, Fe³⁺', 'Fe²⁺', 'Co²⁺', 'Ni²⁺', 'Cu²⁺', 'Cu⁺, Zn²⁺'];
const JUMPS = [
  { from: 'Cr²⁺', to: 'Cr³⁺', a: [1, 1, 1, 1, 0], b: [1, 1, 1, 0, 0], split: true, text: 'Losing one leaves the three lower boxes exactly half full. Cr²⁺ is a strong reducing agent.' },
  { from: 'Mn³⁺', to: 'Mn²⁺', a: [1, 1, 1, 1, 0], b: [1, 1, 1, 1, 1], text: 'Gaining one completes a half-full 3d⁵. Mn³⁺ is a strong oxidising agent.' },
  { from: 'Fe²⁺', to: 'Fe³⁺', a: [2, 1, 1, 1, 1], b: [1, 1, 1, 1, 1], text: 'Losing the paired electron leaves a half-full 3d⁵.' },
];

function BoxFill({ start = 'count' }) {
  const [tab, setTab] = useState(start);
  const [n, setN] = useState(5);
  const single = hund(n).filter((x) => x === 1).length;
  return (
    <Scene caption={tab === 'count' ? 'One electron per box first, all pointing the same way. Only then do they pair.' : null}>
      <Switch label="Show" value={tab} onChange={setTab} options={[['count', 'Count unpaired'], ['jumps', 'Stability jumps']]} />
      {tab === 'count' ? (
        <>
          <Svg w={360} h={150} label={`3d ${n}: ${single} unpaired electrons, magnetic moment ${MU[single]} BM`}>
            <Boxes x={55} y={22} e={hund(n)} s={50} />
            <L x={180} y={104} size={19}>{`${single} unpaired, μ = ${MU[single]} BM`}</L>
            <L x={180} y={132} size={14} className="is-quiet">{WHO[n]}</L>
          </Svg>
          <label className="sc-slider">
            <span>3d electrons</span>
            <input type="range" min="0" max="10" value={n} onChange={(e) => setN(Number(e.target.value))} aria-valuetext={`${n} electrons, ${single} unpaired`} />
            <output>{n}</output>
          </label>
        </>
      ) : (
        <div className="df-jumps">
          {JUMPS.map((j) => (
            <div key={j.from}>
              <Svg w={360} h={82} label={`${j.from} to ${j.to}. ${j.text}`}>
                {[[j.a, 6, j.from], [j.b, 208, j.to]].map(([e, x, name], k) => (
                  <g key={k}>
                    <Boxes x={x} y={32} e={j.split ? e.slice(0, 3) : e} s={28} lit={k ? (j.split ? [0, 1, 2] : [0, 1, 2, 3, 4]) : []} />
                    {j.split && <Boxes x={x + 90} y={24} e={e.slice(3)} s={28} />}
                    <L x={x} y={17} anchor="start" size={14}>{name}</L>
                  </g>
                ))}
                <Arrow from={[160, 46]} to={[196, 46]} className="is-strong" w={2.4} />
              </Svg>
              <p className="ch-prose is-soft"><T>{j.text}</T></p>
            </div>
          ))}
        </div>
      )}
    </Scene>
  );
}

/* ── FIG04 · What lanthanoids react with ──────────────────────────────── */

const SPOKES = [
  ['O₂', 'Ln₂O₃'], ['halogens', 'LnX₃'], ['H₂O', 'Ln(OH)₃ + H₂'], ['acids', 'H₂'], ['N₂, heat', 'LnN'], ['S, heat', 'Ln₂S₃'], ['C, 2773 K', 'LnC₂'],
];

const LanthanoidWheel = () => (
  <Scene caption={<T>Every product here keeps Ln at +3 except the carbide, LnC₂. Learn that one as the odd one out.</T>}>
    <Svg w={612} h={400} label={`Lanthanoid reactions. ${SPOKES.map(([a, b]) => `With ${a}: ${b}`).join('. ')}`}>
      {SPOKES.map(([via, out], i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / SPOKES.length;
        const at = (r) => [290 + Math.cos(a) * r * 1.35, 200 + Math.sin(a) * r];
        const [tx, ty] = at(162);
        const mid = at(80);
        return (
          <g key={out}>
            <Arrow from={at(38)} to={at(i ? 116 : 138)} w={2} className={i === 6 ? 'is-strong' : ''} />
            <rect className="df-tag" x={mid[0] - via.length * 5 - 6} y={mid[1] - 12} width={via.length * 10 + 12} height="24" rx="6" />
            <L x={mid[0]} y={mid[1] + 5} size={17} className="is-quiet">{via}</L>
            <L x={i === 2 ? at(116)[0] + 10 : i === 5 ? at(116)[0] - 10 : tx} y={ty + 6} size={22} anchor={i === 2 ? 'start' : i === 5 ? 'end' : 'middle'} className={i === 6 ? 'is-odd' : ''}>{out}</L>
          </g>
        );
      })}
      <circle className="df-core" cx="290" cy="200" r="38" /><L x={290} y={208} size={23} className="on-dot">Ln</L>
    </Svg>
  </Scene>
);

/* ── Registry ─────────────────────────────────────────────────────────── */

const P = 'CHEM12-CH04-';
export const DF_SCENES = {
  [`${P}VS01`]: ExitGate,
  [`${P}VS02`]: EnergyBill,
  [`${P}VS03`]: ColourJump,
  [`${P}VS04`]: LeakyShield,
  [`${P}VS05`]: OxidantRoutes,
  [`${P}VS06`]: MetalLattice,
  [`${P}VS07`]: StateLadder,
  [`${P}VS08`]: Shortcut,
  [`${P}FIG01`]: ChromateShapes,
  [`${P}FIG02`]: ManganateShapes,
  [`${P}FIG03`]: BoxFill,
  [`${P}FIG04`]: LanthanoidWheel,
};

/** Which view a drawing opens on, so a card about pH never opens on the ore. */
const OPEN_ON = {
  VS02: { G12: 2, DEF03: 2, R10: 2, R12: 2, T11: 2, WE07: 2, F04: 1, G07: 1, G08: 1, QD05: 1, M02: 1, CS01: 1 },
  VS03: { T03: 'MnO₄⁻' },
  VS04: { G02: 'zr', QD07: 'zr', T02: 'zr', LM02: 'an', M04: 'an', G10: 'an', G15: 'an', DT05: 'an', WE06: 'an' },
  VS05: {
    R02: 'ph', DT02: 'ph', T12: 'ph', R03: 'mn', R11: 'mn', WE03: 'mn', CS02: 'mn',
    F06: 'use', R04: 'use:acid', R05: 'use:acid', R06: 'use:acid', R07: 'use:neutral', WE05: 'use:neutral', RC01: 'use', LM03: 'use:neutral', T05: 'use', R08: 'use:dichromate', R09: 'use:dichromate',
  },
  VS07: { G13: 'ie2', DT01: 'ie2', WE04: 'ie2', TW05: 'ie3', G14: 'oxide', DT03: 'oxide', T08: 'oxide' },
  VS08: { G16: 'snap', DT04: 'snap', CS03: 'snap' },
  FIG03: { G09: 'jumps', G11: 'jumps', LM04: 'jumps', T09: 'jumps', WE07: 'jumps' },
};
export const openOn = (sceneId, cardId) => OPEN_ON[String(sceneId).slice(P.length)]?.[cardId];
