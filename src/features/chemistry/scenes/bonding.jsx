/** Coordination compounds: what comes loose in water, how a ligand holds on, which boxes it fills, the colour and the name. */
import React, { useState } from 'react';
import { T } from '../ChemBits';
import { Octahedron } from './complexes';
import { Arrow, Beaker, L, Svg, Switch } from './kit';
import './cells.css';
import './drawn.css';

const Reads = ({ rows }) => <dl className="dr-reads" aria-live="polite">{rows.map(([a, b]) => <div key={a}><dt><T>{a}</T></dt><dd><T>{b}</T></dd></div>)}</dl>;
const Say = ({ children }) => <figcaption aria-live="polite"><T>{children}</T></figcaption>;
const Ball = ({ x, y, kind, r = 15, size = 13, children, className = '', style }) => <g className={`dr-ball is-${kind} ${className}`} style={{ transform: `translate(${x}px, ${y}px)`, ...style }}><circle r={r} /><L x={0} y={size * 0.36} size={size}>{children}</L></g>;

/* ── Werner's test: only what is outside the bracket falls as AgCl ── */

const SALTS = {
  6: { name: 'CoCl₃·6NH₃', real: '[Co(NH₃)₆]Cl₃', cl: [], charge: '3+' },
  5: { name: 'CoCl₃·5NH₃', real: '[CoCl(NH₃)₅]Cl₂', cl: ['T'], charge: '2+' },
  4: { name: 'CoCl₃·4NH₃', real: '[CoCl₂(NH₃)₄]Cl', cl: ['T', 'B'], charge: '+' },
  3: { name: 'CoCl₃·3NH₃', real: '[CoCl₃(NH₃)₃]', cl: ['T', 'FL', 'FR'], charge: '' },
};
const LOOSE = [[306, 92], [352, 138], [300, 178]];
const NAMES = { NH3: 'NH_{3}' };

function Werner({ start }) {
  const [n, setN] = useState(start || 5);
  const [silver, setSilver] = useState(false);
  const s = SALTS[n];
  const free = 3 - s.cl.length;
  const ends = Object.fromEntries(['T', 'B', 'FL', 'FR', 'BL', 'BR'].map((k) => [k, s.cl.includes(k) ? 'Cl' : 'NH3']));
  return (
    <figure className="cl-scene">
      <Switch label="Salt" value={n} onChange={(v) => { setN(v); setSilver(false); }} options={[6, 5, 4, 3].map((k) => [k, SALTS[k].name])} />
      <Svg w={420} h={286} label={`${s.real} in water. ${s.cl.length} chloride inside the bracket, ${free} free outside. ${silver ? `${free} mol of AgCl has settled.` : ''}`}>
        <Beaker x={16} y={14} w={388} h={262} top={36}>
          <g transform="translate(26 22)"><Octahedron x={118} metal="Co" ends={ends} names={NAMES} charge={s.charge} /></g>
          {LOOSE.slice(0, free).map(([x, y], i) => <Ball key={i} x={silver ? 296 + i * 38 : x} y={silver ? 256 : y} kind="cl" r={17} size={silver ? 11.5 : 14} className={`dr-moves ${silver ? 'is-solid' : ''}`} style={{ transitionDelay: `${i * 140}ms` }}>{silver ? 'AgCl' : 'Cl^{−}'}</Ball>)}
          {free === 0 && <L x={332} y={140} size={14} className="is-quiet">nothing free</L>}
        </Beaker>
      </Svg>
      <button type="button" className="dr-do" onClick={() => setSilver(!silver)}>{silver ? 'Start again' : 'Add AgNO₃'}</button>
      <Reads rows={[['Real formula', s.real], ['AgCl from 1 mol', silver ? `${free} mol` : 'add AgNO₃ and see'], ['Ions in water', free ? `${free + 1}: one complex ion and ${free} Cl⁻` : 'none, so it does not conduct']]} />
      <Say>Silver can only catch the Cl⁻ that floats free. A Cl inside the bracket is held by the metal and never comes out.</Say>
    </figure>
  );
}

/* ── One hand, two hands, six hands ── */

const six = (v) => Object.fromEntries(['T', 'B', 'FL', 'FR', 'BL', 'BR'].map((k) => [k, v]));
const HOLD = {
  nh3: { tab: 'NH₃', ends: six('NH3'), charge: '3+', sum: '6 ligands × 1 = 6', kind: 'Unidentate: one hand', lose: 'FR', say: 'NH₃ holds with one hand. Break that one bond and it floats away.' },
  en: { tab: 'en', rings: [['T', 'FL'], ['B', 'BL'], ['FR', 'BR']], charge: '3+', sum: '3 ligands × 2 = 6', kind: 'Didentate: two hands', lose: 'FR', say: 'en holds with two hands and makes a ring. Break one bond and the other still holds, so the loose end soon grips again. This is the chelate effect.' },
  edta: { tab: 'EDTA⁴⁻', rings: [['FL', 'FR'], ['FL', 'T'], ['FL', 'BL'], ['FR', 'BR'], ['FR', 'B']], charge: '−', sum: '1 ligand × 6 = 6', kind: 'Hexadentate: six hands', lose: 'B', say: 'One EDTA⁴⁻ wraps right round the metal, with 2 N and 4 O. Break one bond and five others still hold.' },
};
function Grip({ start = 'en' }) {
  const [id, setId] = useState(start);
  const [cut, setCut] = useState(false);
  const h = HOLD[id];
  return (
    <figure className="cl-scene">
      <Switch label="Ligand" value={id} onChange={(v) => { setId(v); setCut(false); }} options={Object.entries(HOLD).map(([k, v]) => [k, v.tab])} />
      <Svg w={330} h={246} label={`${h.kind}. ${h.sum}. ${cut ? h.say : ''}`}>
        <Octahedron key={id} x={160} metal="Co" ends={h.ends} rings={h.rings} ring={id === 'en' ? 'en' : ''} atoms={id === 'edta' ? { FL: 'N', FR: 'N', T: 'O', B: 'O', BL: 'O', BR: 'O' } : id === 'en' ? six('N') : null} names={NAMES} charge={h.charge} loose={cut ? h.lose : null} />
      </Svg>
      <button type="button" className="dr-do" onClick={() => setCut(!cut)}>{cut ? 'Join it again' : 'Break one bond'}</button>
      <Reads rows={[['Kind of ligand', h.kind], ['Coordination number', h.sum]]} />
      <Say>{cut ? h.say : 'Count the bonds to the metal, not the ligands. All three complexes have coordination number 6.'}</Say>
    </figure>
  );
}

/* ── A ligand with two ends ── */

const ENDS = {
  no2: { tab: 'NO₂⁻', both: [
    { name: 'nitrito-N', note: 'yellow, joined through N', hue: '#e9c53a', at: [['n', 'N', 112, 74], ['br', 'O', 160, 44], ['br', 'O', 160, 104]], bonds: [[0, 1, 2], [0, 2, 1]] },
    { name: 'nitrito-O', note: 'red, joined through O', hue: '#cf4b3c', at: [['br', 'O', 100, 74], ['n', 'N', 146, 50], ['br', 'O', 192, 74]], bonds: [[0, 1, 1], [1, 2, 2]] },
  ] },
  scn: { tab: 'SCN⁻', both: [
    { name: 'thiocyanato-S', note: 'joined through S', at: [['s', 'S', 100, 74], ['c', 'C', 148, 74], ['n', 'N', 196, 74]], bonds: [[0, 1, 1], [1, 2, 3]] },
    { name: 'thiocyanato-N', note: 'joined through N', at: [['n', 'N', 100, 74], ['c', 'C', 148, 74], ['s', 'S', 196, 74]], bonds: [[0, 1, 2], [1, 2, 2]] },
  ] },
};
function Lines({ a, b, n }) {
  const [dx, dy] = [b[2] - a[2], b[3] - a[3]];
  const len = Math.hypot(dx, dy);
  const off = n === 1 ? [0] : n === 2 ? [-3.5, 3.5] : [-6, 0, 6];
  return off.map((o) => <line key={o} className="dr-bond" x1={a[2] - (dy / len) * o} y1={a[3] + (dx / len) * o} x2={b[2] - (dy / len) * o} y2={b[3] + (dx / len) * o} />);
}
function TwoEnds() {
  const [id, setId] = useState('no2');
  return (
    <figure className="cl-scene">
      <Switch label="Ligand" value={id} onChange={setId} options={Object.entries(ENDS).map(([k, v]) => [k, v.tab])} />
      <div className="dr-two">
        {ENDS[id].both.map((e) => (
          <div key={e.name} className="dr-in">
            <Svg w={226} h={132} label={`${e.name}: ${e.note}`}>
              <line className="dr-bond is-new" x1="38" y1="74" x2={e.at[0][2]} y2={e.at[0][3]} />
              {e.bonds.map(([a, b, n]) => <Lines key={`${a}${b}`} a={e.at[a]} b={e.at[b]} n={n} />)}
              <Ball x={38} y={74} kind="m" r={20} size={15}>M</Ball>
              {e.at.map(([kind, t, x, y], i) => <Ball key={i} x={x} y={y} kind={kind} r={16} size={14}>{t}</Ball>)}
            </Svg>
            <p><strong>{e.name}</strong><span>{e.hue && <i style={{ background: e.hue }} aria-hidden="true" />}{e.note}</span></p>
          </div>
        ))}
      </div>
      <Say>{id === 'no2' ? 'The same NO₂⁻ can hold the metal by N or by O, but only one at a time. In [Co(NH₃)₅(NO₂)]Cl₂ that gives two different salts: linkage isomers.' : 'SCN⁻ has S at one end and N at the other. The atom touching the metal goes in the name.'}</Say>
    </figure>
  );
}

/* ── Which boxes the ligands use ── */

const MU = ['0', '1.73', '2.83', '3.87', '4.90', '5.92'];
/** Slots are [box, 0 up or 1 down]. `pushed` is where each electron sits once the ligands are in. */
const up5 = [[0, 0], [1, 0], [2, 0], [3, 0], [4, 0]];
const VBT = {
  Co: { tab: 'Co³⁺', ion: 'Co³⁺, 3d⁶', bare: [...up5, [0, 1]], list: {
    'Co-NH3': { name: '[Co(NH₃)₆]³⁺', pushed: [[0, 0], [1, 0], [2, 0], [1, 1], [2, 1], [0, 1]], uses: [3, 4, 5, 6, 7, 8], hy: 'd^{2}sp^{3}', shape: 'Octahedral, inner orbital', why: 'NH₃ is strong here. It pushes six electrons into three boxes, and two 3d boxes come free.' },
    'Co-F': { name: '[CoF₆]³⁻', uses: [5, 6, 7, 8, 9, 10], hy: 'sp^{3}d^{2}', shape: 'Octahedral, outer orbital', why: 'F⁻ is weak. No electron moves, no 3d box is free, so the ligands use the outer 4d boxes.' },
  } },
  Fe: { tab: 'Fe³⁺', ion: 'Fe³⁺, 3d⁵', bare: up5, list: {
    'Fe-CN': { name: '[Fe(CN)₆]³⁻', pushed: [[0, 0], [1, 0], [2, 0], [0, 1], [1, 1]], uses: [3, 4, 5, 6, 7, 8], hy: 'd^{2}sp^{3}', shape: 'Octahedral, inner orbital', why: 'CN⁻ is strong. Five electrons squeeze into three boxes, and one is left without a partner.' },
    'Fe-H2O': { name: '[Fe(H₂O)₆]³⁺', uses: [5, 6, 7, 8, 9, 10], hy: 'sp^{3}d^{2}', shape: 'Octahedral, outer orbital', why: 'Water is weak. All five electrons stay single, so the ligands use the outer 4d boxes.' },
  } },
  Ni: { tab: 'Ni²⁺', ion: 'Ni²⁺, 3d⁸', bare: [...up5, [0, 1], [1, 1], [2, 1]], list: {
    'Ni-CN': { name: '[Ni(CN)₄]²⁻', pushed: [[0, 0], [1, 0], [2, 0], [3, 0], [3, 1], [0, 1], [1, 1], [2, 1]], uses: [4, 5, 6, 7], hy: 'dsp^{2}', shape: 'Square planar, inner orbital', why: 'CN⁻ is strong. The last two electrons pair up, and one 3d box comes free.' },
    'Ni-Cl': { name: '[NiCl₄]²⁻', uses: [5, 6, 7, 8], hy: 'sp^{3}', shape: 'Tetrahedral', why: 'Cl⁻ is weak. No 3d box comes free, so the ligands use 4s and 4p only.' },
    'Ni-NH3': { name: '[Ni(NH₃)₆]²⁺', uses: [5, 6, 7, 8, 9, 10], hy: 'sp^{3}d^{2}', shape: 'Octahedral, outer orbital', why: 'Six ligands need two free 3d boxes. Eight electrons can free only one, however strong the ligand is. So it has to go outer.' },
  } },
  Ni0: { tab: 'Ni(0)', ion: 'Ni atom, 3d⁸4s²', bare: [...up5, [0, 1], [1, 1], [2, 1], [5, 0], [5, 1]], list: {
    'Ni-CO': { name: '[Ni(CO)₄]', pushed: [...up5, [0, 1], [1, 1], [2, 1], [3, 1], [4, 1]], uses: [5, 6, 7, 8], hy: 'sp^{3}', shape: 'Tetrahedral', why: 'Nickel is at zero here, so it still has its 4s electrons. CO pushes them into 3d, which fills up, and 4s comes free.' },
  } },
};
const SIZE = 27;
const boxX = (i) => 8 + i * SIZE + (i > 4 ? 10 : 0) + (i > 5 ? 10 : 0) + (i > 8 ? 10 : 0);
const Tick = () => <path className="dr-spin" d="M0 9V-9M-4 -4L0 -9L4 -4" />;

function Boxes({ start = 'Co-NH3' }) {
  const [id, setId] = useState(start);
  const [bare, setBare] = useState(false);
  const metal = Object.keys(VBT).find((m) => VBT[m].list[id]);
  const m = VBT[metal];
  const c = m.list[id];
  const at = bare ? m.bare : c.pushed || m.bare;
  const single = at.filter(([b]) => at.filter(([o]) => o === b).length === 1).length;
  const used = bare ? [] : c.uses;
  const [a, z] = [boxX(c.uses[0]), boxX(c.uses[c.uses.length - 1]) + SIZE];
  return (
    <figure className="cl-scene">
      <Switch label="Metal" value={metal} onChange={(v) => setId(Object.keys(VBT[v].list)[0])} options={Object.entries(VBT).map(([k, v]) => [k, v.tab])} />
      <Svg w={426} h={150} label={bare ? `${m.ion}: ${single} unpaired electrons.` : `${c.name}: ${c.hy.replace(/[\^{}]/g, '')}, ${c.shape}, ${single} unpaired.`} className="dr-boxes">
        {Array.from({ length: 14 }, (_, i) => <rect key={i} className={`dr-box ${used.includes(i) ? 'is-used' : ''}`} x={boxX(i)} y={44} width={SIZE} height={34} />)}
        {[['3d', 2], ['4s', 5], ['4p', 7], ['4d', 11]].map(([t, i]) => <L key={t} x={boxX(i) + SIZE / 2} y={30} size={14} className="is-quiet">{t}</L>)}
        {at.map(([b, down], i) => {
          const alone = at.filter(([o]) => o === b).length === 1;
          return <g key={`${metal}${i}`} className="dr-moves" style={{ transform: `translate(${boxX(b) + SIZE / 2 + (alone ? 0 : down ? 6 : -6)}px, 61px) rotate(${down ? 180 : 0}deg)` }}><Tick /></g>;
        })}
        {used.map((b, i) => <g key={`${id}${b}`} className="dr-pair" style={{ animationDelay: `${450 + i * 80}ms` }}><g transform={`translate(${boxX(b) + SIZE / 2 - 6} 61)`}><Tick /></g><g transform={`translate(${boxX(b) + SIZE / 2 + 6} 61) rotate(180)`}><Tick /></g></g>)}
        {!bare && <g key={id} className="dr-in"><path className="dr-measure" d={`M${a} 88V95H${z}V88`} /><L x={(a + z) / 2} y={120} size={19} className="is-lit">{c.hy}</L></g>}
        {bare && <L x={boxX(2) + SIZE / 2} y={104} size={14}>{m.ion}</L>}
      </Svg>
      {Object.keys(m.list).length > 1 && <Switch label="Complex" value={id} onChange={(v) => { setId(v); setBare(false); }} options={Object.entries(m.list).map(([k, v]) => [k, v.name])} />}
      <button type="button" className="dr-do" onClick={() => setBare(!bare)}>{bare ? 'Bring the ligands in' : 'Show it without ligands'}</button>
      <Reads rows={[['Complex', c.name], ['Shape', bare ? 'bring the ligands in' : c.shape], ['Unpaired electrons', `${single}, so ${single ? 'paramagnetic' : 'diamagnetic'}`], ['Magnetic moment', `${MU[single]} BM`]]} />
      <Say>{bare ? 'One electron to a box first, then they pair. The empty boxes are where ligands can put their pairs.' : `${c.why} The orange pairs come from the ligands.`}</Say>
    </figure>
  );
}

/* ── The gap decides the colour ── */

const BANDS = [[400, 435, '#7a5bd0'], [435, 480, '#3f7fe0'], [480, 510, '#2fa9a4'], [510, 530, '#4fae4f'], [530, 595, '#e6c93a'], [595, 620, '#ef8a34'], [620, 700, '#d8473c']];
const wave = (l) => 20 + ((l - 280) / 420) * 250;
const LIGHT = [
  { name: '[CoCl(NH₃)₅]²⁺', nm: 535, takes: 'yellow', see: 'violet', hue: '#7a5bc4' },
  { name: '[Co(NH₃)₅(H₂O)]³⁺', nm: 500, takes: 'blue-green', see: 'red', hue: '#cf4b4b' },
  { name: '[Co(NH₃)₆]³⁺', nm: 475, takes: 'blue', see: 'yellow-orange', hue: '#eba93a' },
  { name: '[Co(CN)₆]³⁻', nm: 310, takes: 'ultraviolet', see: 'pale yellow', hue: '#eee0a0' },
];
const Flask = ({ x, y, hue }) => <g transform={`translate(${x} ${y})`}><path className="dr-tint" style={{ fill: hue }} d="M0 28V84A17 17 0 0 0 34 84V28Z" /><path className="sc-glass" d="M-4 0H38M0 0V84A17 17 0 0 0 34 84V0" /></g>;

function Colour({ start = 'gap' }) {
  const [tab, setTab] = useState(start);
  const [i, setI] = useState(2);
  const [hot, setHot] = useState(false);
  const c = LIGHT[i];
  const rise = 26000 / c.nm;
  return (
    <figure className="cl-scene">
      <Switch label="Show" value={tab} onChange={setTab} options={[['gap', 'Change the ligand'], ['heat', 'Drive off the water']]} />
      {tab === 'gap' ? (
        <>
          <Svg w={430} h={232} label={`${c.name} absorbs ${c.takes} light at ${c.nm} nanometres and looks ${c.see}.`}>
            <g className="dr-moves" style={{ transform: `translateY(${-rise}px)` }}>{[0, 1].map((k) => <path key={k} className="dr-level-line" d={`M${72 + k * 38} 136h30`} />)}<L x={190} y={141} size={14} anchor="start">{'e_{g}'}</L></g>
            {[0, 1, 2].map((k) => <path key={k} className="dr-level-line" d={`M${53 + k * 38} 136h30`} />)}<L x={190} y={141} size={14} anchor="start">{'t_{2g}'}</L>
            <g key={i} className="dr-in"><Arrow from={[30, 132]} to={[30, 142 - rise]} w={2.6} /></g>
            <L x={106} y={136 - rise / 2 + 5} size={14}>{'gap Δ_{o}'}</L>
            {BANDS.map(([a, b, hue]) => <rect key={a} x={wave(a)} y={176} width={wave(b) - wave(a) + 0.5} height={20} fill={hue} />)}
            <path className="dr-uv" d={`M${wave(400)} 176H${wave(280)}V196H${wave(400)}`} />
            <L x={wave(340)} y={191} size={12.5} className="is-quiet">UV</L>
            <L x={wave(400)} y={216} size={13} className="is-quiet">400 nm</L><L x={wave(700)} y={216} size={13} className="is-quiet">700 nm</L>
            <g className="dr-moves" style={{ transform: `translateX(${wave(c.nm)}px)` }}><path className="dr-pointer" d="M0 173L-8 159H8Z" /></g>
            <Flask x={340} y={26} hue={c.hue} />
            <L x={357} y={150} size={14}>{c.see}</L>
          </Svg>
          <label className="cl-slide"><span>Ligand strength</span><input type="range" min="0" max="3" value={i} aria-valuetext={c.name} onChange={(e) => setI(Number(e.target.value))} /><output>{['low', '', '', 'high'][i]}</output></label>
          <Reads rows={[['Complex', c.name], ['Takes in', `${c.takes}, ${c.nm} nm`], ['You see', c.see]]} />
          <Say>A stronger ligand opens a bigger gap. A bigger gap needs more energy, and more energy means a shorter wavelength. Your eye gets the light that is left over.</Say>
        </>
      ) : (
        <>
          <Svg w={430} h={190} label={hot ? 'Without water the five d levels are level and the solid is colourless.' : 'With six water ligands the d levels are split, one electron jumps, and the ion is violet.'}>
            {[0, 1].map((k) => <g key={k} className="dr-moves" style={{ transform: hot ? `translate(${174 + k * 38}px, 96px)` : `translate(${79 + k * 38}px, 40px)` }}><path className="dr-level-line" d="M0 0h30" /></g>)}
            {[0, 1, 2].map((k) => <g key={k} className="dr-moves" style={{ transform: `translate(${60 + k * 38}px, ${hot ? 96 : 134}px)` }}><path className="dr-level-line" d="M0 0h30" /></g>)}
            <g className="dr-moves" style={{ transform: `translate(75px, ${hot ? 96 : 134}px)` }}><path className="dr-spin" d="M0 12V-12M-4 -7L0 -12L4 -7" /></g>
            {!hot && <g className="dr-in"><Arrow from={[75, 114]} to={[92, 48]} w={2.6} /><L x={134} y={92} size={14}>jumps</L></g>}
            {hot && <L x={155} y={140} size={14}>five equal levels, no gap</L>}
            <Flask x={340} y={26} hue={hot ? 'var(--hue-clear, transparent)' : '#8e5bb5'} />
            <L x={357} y={150} size={14}>{hot ? 'colourless' : 'violet'}</L>
          </Svg>
          <button type="button" className="dr-do" onClick={() => setHot(!hot)}>{hot ? 'Put the water back' : 'Heat it'}</button>
          <Say>{hot ? 'Heat drives the water away. With no ligand there is no splitting, so no light is taken in and the colour goes.' : 'In [Ti(H₂O)₆]³⁺ water splits the d levels. The one d electron takes in blue-green light at 498 nm, and you see violet. Sc³⁺ has no d electron to jump, so it has no colour.'}</Say>
        </>
      )}
    </figure>
  );
}

/* ── The name, one piece at a time ── */

const NAMED = [
  { tab: 'K₃[Fe(C₂O₄)₃]', bits: ['K₃', '[', 'Fe', '(C₂O₄)₃', ']'], steps: [
    ['potassium ', [0], 'The positive ion first. Do not say how many: never “tripotassium”.'],
    ['trioxalato', [3], 'Next the ligands. Three oxalates, C₂O₄²⁻. Negative ligands end in o.'],
    ['ferrate', [1, 2, 4], 'Now the metal. The bracket is negative, so iron becomes ferrate.'],
    ['(III)', [2], 'Last, its oxidation state: x + 3(−2) = −3, so x = +3.'],
  ] },
  { tab: '[CoCl(H₂O)(NH₃)₄]Cl₂', bits: ['[', 'Co', 'Cl', '(H₂O)', '(NH₃)₄', ']', 'Cl₂'], steps: [
    ['tetraammine', [4], 'Ligands go from A to Z. Ammine is first. The “tetra” does not count for the order.'],
    ['aqua', [3], 'Water in a complex is aqua. It comes after ammine.'],
    ['chlorido', [2], 'Cl⁻ inside the bracket is chlorido.'],
    ['cobalt', [0, 1, 5], 'The bracket is positive, so the metal keeps its plain name.'],
    ['(III) ', [1], 'x − 1 = +2, so x = +3.'],
    ['chloride', [6], 'The Cl⁻ outside comes last. Again, no number: never “dichloride”.'],
  ] },
  { tab: '[CoCl₂(en)₂]Cl', bits: ['[', 'Co', 'Cl₂', '(en)₂', ']', 'Cl'], steps: [
    ['dichlorido', [2], 'c comes before e, so chlorido is first. Two of them: di.'],
    ['bis(ethane-1,2-diamine)', [3], 'This name already has “di” in it, so two of them is bis, with a bracket round the name.'],
    ['cobalt', [0, 1, 4], 'The bracket is positive, so it is plain cobalt.'],
    ['(III) ', [1], 'x − 2 = +1, so x = +3.'],
    ['chloride', [5], 'The Cl⁻ outside comes last.'],
  ] },
];
function Naming() {
  const [which, setWhich] = useState(0);
  const [step, setStep] = useState(0);
  const n = NAMED[which];
  const done = step === n.steps.length - 1;
  return (
    <figure className="cl-scene">
      <Switch label="Complex" value={which} onChange={(v) => { setWhich(v); setStep(0); }} options={NAMED.map((x, i) => [i, x.tab])} />
      <p className="dr-formula" aria-label={n.tab}>{n.bits.map((b, i) => <span key={i} className={n.steps[step][1].includes(i) ? 'is-on' : ''}>{b}</span>)}</p>
      <p className="dr-name" aria-live="polite">{n.steps.slice(0, step + 1).map(([t], i) => <span key={`${which}${i}`} className={`dr-in ${i === step ? 'is-on' : ''}`}>{t}</span>)}</p>
      <button type="button" className="dr-do" onClick={() => setStep(done ? 0 : step + 1)}>{done ? 'Start again' : 'Next piece'}</button>
      <Say>{n.steps[step][2]}</Say>
    </figure>
  );
}

/* ── What a drop of reagent can find, and what falls apart ── */

const TUBES = [{ name: '[Co(NH₃)₅(SO₄)]Br', free: 'Br⁻ is free' }, { name: '[Co(NH₃)₅Br]SO₄', free: 'SO₄²⁻ is free' }];
const DROP = { none: ['', ''], ag: ['pale yellow AgBr', 'no change'], ba: ['no change', 'white BaSO₄'] };
const SPLIT = [
  { name: 'Mohr’s salt', kind: 'Double salt', ions: [['m', 'Fe^{2+}', 52, 92], ['nh3', 'NH_{4}^{+}', 104, 72], ['nh3', 'NH_{4}^{+}', 78, 144], ['br', 'SO_{4}^{2−}', 140, 120], ['br', 'SO_{4}^{2−}', 126, 172]], text: 'Every ion comes loose, so a test for Fe²⁺ works.' },
  { name: 'K₄[Fe(CN)₆]', kind: 'Complex', ions: [['nh3', 'K^{+}', 44, 82], ['nh3', 'K^{+}', 150, 76], ['nh3', 'K^{+}', 46, 166], ['nh3', 'K^{+}', 150, 168]], core: true, text: 'Iron stays locked inside [Fe(CN)₆]⁴⁻, so a test for Fe²⁺ fails.' },
];
function Tests({ start = 'iso' }) {
  const [tab, setTab] = useState(start);
  const [drop, setDrop] = useState('none');
  return (
    <figure className="cl-scene">
      <Switch label="Show" value={tab} onChange={setTab} options={[['iso', 'Two isomers'], ['salt', 'Double salt or complex']]} />
      <div className="dr-two">
        {tab === 'iso' ? TUBES.map((t, i) => {
          const out = DROP[drop][i];
          const solid = out && out !== 'no change';
          return (
            <div key={t.name}>
              <Svg w={120} h={132} label={`${t.name}. ${t.free}. ${out}`}>
                <path className="dr-tint" style={{ fill: i ? '#7a68c4' : '#cf5f6e' }} d="M40 36V104A20 20 0 0 0 80 104V36Z" />
                {solid && <path key={drop} className="dr-settle" style={{ fill: i ? '#fbfbfb' : '#f3e6a2' }} d="M40 98V104A20 20 0 0 0 80 104V98Q60 90 40 98Z" />}
                <path className="sc-glass" d="M35 10H85M40 10V104A20 20 0 0 0 80 104V10" />
              </Svg>
              <p><strong><T>{t.name}</T></strong><span><T>{out || t.free}</T></span></p>
            </div>
          );
        }) : SPLIT.map((s) => (
          <div key={s.name} className="dr-in">
            <Svg w={196} h={212} label={`${s.name}: ${s.text}`}>
              <Beaker x={14} y={12} w={168} h={190} top={36}>
                {s.ions.map(([kind, t, x, y], i) => <g key={i} className={`dr-drift ${i % 2 ? 'is-right' : ''}`}><Ball x={x} y={y} kind={kind} r={20} size={t.length > 6 ? 12 : 13.5}>{t}</Ball></g>)}
                {s.core && <g>{Array.from({ length: 6 }, (_, k) => [98 + 32 * Math.cos((k * Math.PI) / 3), 124 + 32 * Math.sin((k * Math.PI) / 3)]).map(([x, y], k) => <g key={k}><line className="dr-bond" x1="98" y1="124" x2={x} y2={y} /><Ball x={x} y={y} kind="cl" r={13} size={11.5}>CN</Ball></g>)}<Ball x={98} y={124} kind="m" r={16}>Fe</Ball></g>}
              </Beaker>
            </Svg>
            <p><strong><T>{s.name}</T></strong><span>{s.kind}</span><span><T>{s.text}</T></span></p>
          </div>
        ))}
      </div>
      {tab === 'iso' && <Switch label="Reagent" value={drop} onChange={setDrop} options={[['none', 'Nothing added'], ['ag', 'AgNO₃'], ['ba', 'BaCl₂']]} />}
      <Say>{tab === 'iso' ? 'Same atoms, but a different ion is outside the bracket. A reagent only meets the one outside, so one drop tells them apart.' : 'Both are made of two salts. In water the double salt falls apart completely. The complex keeps its bracket whole.'}</Say>
    </figure>
  );
}

const C = 'CHEM12-CH05-FIG';
export const BONDING_SCENES = { [`${C}07`]: Werner, [`${C}08`]: Grip, [`${C}09`]: Boxes, [`${C}10`]: Colour, [`${C}11`]: Naming, [`${C}12`]: Tests, [`${C}13`]: TwoEnds };

/** The view each card needs first. */
const OPEN = {
  [`${C}07`]: { inside: 3 },
  [`${C}08`]: { T01: 'edta' },
  [`${C}09`]: { G02: 'Ni-CN', WE03: 'Ni-CN', LM04: 'Ni-CO', G03: 'Ni-CO', G06: 'Ni-NH3', LM03: 'Ni-NH3', G05: 'Fe-CN', WE04: 'Fe-CN', T08: 'Fe-CN', TW03: 'Fe-H2O', NiCl4: 'Ni-Cl' },
  [`${C}10`]: { G08: 'heat' },
  [`${C}12`]: { G12: 'salt', RC01: 'salt' },
};
export const bondingOpen = (id, card) => OPEN[id]?.[card];
