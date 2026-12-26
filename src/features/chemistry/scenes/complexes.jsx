/** Coordination compounds: d levels that split, ligands around a metal, and carbon monoxide giving and taking. */
import React, { useState } from 'react';
import { T } from '../ChemBits';
import { L, Svg, Switch } from './kit';
import './cells.css';
import './drawn.css';

/* ── Splitting ── */

const FIELDS = {
  oct: { low: { n: 3, y: 192, name: 't_{2g}', who: ['xy', 'yz', 'xz'], gap: '−2/5 Δ_{o}' }, high: { n: 2, y: 72, name: 'e_{g}', who: ['x²−y²', 'z²'], gap: '+3/5 Δ_{o}' }, gap: 'Δ_{o}' },
  tet: { low: { n: 2, y: 176, name: 'e', who: ['x²−y²', 'z²'], gap: '−3/5 Δ_{t}' }, high: { n: 3, y: 119, name: 't_{2}', who: ['xy', 'yz', 'xz'], gap: '+2/5 Δ_{t}' }, gap: 'Δ_{t}' },
};
/** How many electrons sit on each line. A strong field fills the lower set before the upper one is touched. */
function fill(count, low, high, strong) {
  const each = Array(low + high).fill(0);
  const lower = [...Array(low).keys()];
  const upper = [...Array(high).keys()].map((i) => i + low);
  const order = strong ? [...lower, ...lower, ...upper, ...upper] : [...lower, ...upper, ...lower, ...upper];
  order.slice(0, count).forEach((i) => { each[i] += 1; });
  return each;
}
const Spin = ({ x, y, up }) => <path className="dr-spin" d={up ? `M${x} ${y + 12}V${y - 12}M${x - 4} ${y - 7}L${x} ${y - 12}L${x + 4} ${y - 7}` : `M${x} ${y - 12}V${y + 12}M${x - 4} ${y + 7}L${x} ${y + 12}L${x + 4} ${y + 7}`} />;
const Level = ({ x, y, w = 34, e = 0 }) => <g><path className="dr-level-line" d={`M${x} ${y}H${x + w}`} />{e > 0 && <Spin x={x + w / 2 - (e > 1 ? 6 : 0)} y={y} up />}{e > 1 && <Spin x={x + w / 2 + 6} y={y} />}</g>;
/** "d" with its axes under it. The small 2 is typed, since a power cannot sit inside a subscript here. */
const Orbitals = ({ x, y, of }) => <text x={x} y={y} textAnchor="middle" className="sc-t is-quiet" style={{ fontSize: 13 }}>{of.map((o, i) => <React.Fragment key={o}><tspan dy={i ? -3 : 0}>{i ? ', d' : 'd'}</tspan><tspan dy="3" fontSize="10.5">{o}</tspan></React.Fragment>)}</text>;
const sup = (n) => [...String(n)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('');

function Split({ kind, bare }) {
  const f = FIELDS[kind];
  const [count, setCount] = useState(kind === 'oct' ? 4 : 7);
  const [strong, setStrong] = useState(false);
  const each = bare ? [] : fill(count, f.low.n, f.high.n, strong);
  const low = each.slice(0, f.low.n).reduce((a, b) => a + b, 0);
  const single = each.filter((e) => e === 1).length;
  const start = (n) => 236 + ((3 - n) * 42) / 2;
  const set = (s, from) => Array.from({ length: s.n }, (_, i) => <Level key={i} x={start(s.n) + i * 42} y={s.y} e={each[from + i]} />);
  return (
    <figure className="cl-scene">
      <Svg w={470} h={306} label={`${kind === 'oct' ? 'Octahedral' : 'Tetrahedral'} splitting. Five equal d levels rise together, then split into an upper set of ${f.high.n} and a lower set of ${f.low.n}.`}>
        <path className="cl-axis" d="M22 282V34M16 42L22 34L28 42" />
        <L x={12} y={22} size={14} anchor="start">Energy</L>
        {[0, 1, 2, 3, 4].map((i) => <path key={i} className="dr-level-line is-free" d={`M${36 + i * 15} 262h11M${132 + i * 15} 144h11`} />)}
        <path className="dr-dash" d={`M112 262L130 144M208 144H452M208 144L${start(f.high.n) - 4} ${f.high.y}M208 144L${start(f.low.n) - 4} ${f.low.y}`} />
        {set(f.low, 0)}{set(f.high, f.low.n)}
        <path className="dr-measure" d={`M376 ${f.low.y}V${f.high.y}M371 ${f.high.y + 8}L376 ${f.high.y}L381 ${f.high.y + 8}M371 ${f.low.y - 8}L376 ${f.low.y}L381 ${f.low.y - 8}`} />
        <L x={74} y={286} size={13.5}>Free ion</L>
        <L x={170} y={172} size={13.5}>Even field</L>
        {bare ? <L x={388} y={136} size={16} anchor="start">Δ</L> : (
          <>
            <L x={298} y={f.high.y - 38} size={17} className="is-lit">{f.high.name}</L><Orbitals x={298} y={f.high.y - 20} of={f.high.who} />
            <L x={298} y={f.low.y + 34} size={17} className="is-lit">{f.low.name}</L><Orbitals x={298} y={f.low.y + 53} of={f.low.who} />
            <L x={388} y={(f.high.y + 144) / 2 + 5} size={13.5} anchor="start">{f.high.gap}</L><L x={388} y={(f.low.y + 144) / 2 + 8} size={13.5} anchor="start">{f.low.gap}</L>
            <L x={376} y={f.high.y - 12} size={16} className="is-lit">{f.gap}</L>
          </>
        )}
      </Svg>
      {!bare && (
        <>
          {kind === 'oct' && <Switch label="Strength of the ligand" value={strong} onChange={setStrong} options={[[false, 'Weak ligand'], [true, 'Strong ligand']]} />}
          <label className="cl-slide"><span>d electrons</span><input type="range" min="1" max="10" value={count} aria-valuetext={`d${count}`} onChange={(e) => setCount(Number(e.target.value))} /><output>{count}</output></label>
          <figcaption aria-live="polite">
            <T>{kind === 'oct'
              ? `d${sup(count)} fills as $t_{2g}^{${low}}e_g^{${count - low}}$, with ${single} unpaired. ${strong ? 'The gap is bigger than the pairing energy, so electrons pair up below before any goes up.' : 'The gap is smaller than the pairing energy, so electrons go up before they pair.'}`
              : `d${sup(count)} fills as $e^{${low}}t_2^{${count - low}}$, with ${single} unpaired. The order is upside down, and the gap is only 4/9 as big, so electrons go up before they pair. Tetrahedral complexes are high spin.`}</T>
          </figcaption>
        </>
      )}
    </figure>
  );
}

/* ── Six places round a metal. Opposite pairs: T and B, FL and BR, FR and BL ── */

const AT = { T: [0, -74], B: [0, 74], FL: [-46, 32], BR: [46, -32], FR: [68, 20], BL: [-68, -20] };
const BACK = ['BL', 'BR'];
/** ends: { T: 'Cl', … }. rings: pairs of neighbours joined by one "en". atoms: what sits at each end of a ring. loose: the one bond that has let go. */
export function Octahedron({ x, metal, ends = {}, rings = [], ring = 'en', atoms, charge, mirror, names, face, plane, loose }) {
  const away = (k) => (k === loose && rings.length ? 1.2 : 1);
  const p = (k) => [(mirror ? -AT[k][0] : AT[k][0]) * away(k), AT[k][1] * (away(k) > 1 && k !== 'B' ? 2.4 : 1)];
  const bond = (k) => k !== loose && <line key={k} className={`dr-bond ${BACK.includes(k) ? 'is-back' : ''}`} x1="0" y1="0" x2={p(k)[0]} y2={p(k)[1]} />;
  const poly = (ks) => ks.map((k) => p(k).join(',')).join(' ');
  const say = (k) => names?.[ends[k]] || ends[k];
  const ball = (k) => ends[k] && <g key={k} className={`dr-ball is-${ends[k].toLowerCase()}`} style={{ transform: `translate(${p(k)[0]}px, ${p(k)[1]}px)` }}><g className={k === loose ? 'dr-gone' : ''}><circle r="17" /><L x={0} y={5} size={say(k).length > 2 ? 12 : 14}>{say(k)}</L></g></g>;
  return (
    <g transform={`translate(${x} 122)`}>
      {plane && <polygon className="dr-mirror" points={poly(['FL', 'FR', 'BR', 'BL'])} />}
      {BACK.map(bond)}
      {BACK.map(ball)}
      {face && <polygon className="dr-face" points={poly(face)} />}
      {['T', 'B', 'FL', 'FR'].map(bond)}
      {rings.map(([a, b]) => {
        const [[ax, ay], [bx, by]] = [p(a), p(b)];
        const [mx, my] = [(ax + bx) / 2, (ay + by) / 2];
        const out = 46 / Math.max(20, Math.hypot(mx, my));
        const [cx, cy] = [mx * (1 + out * 1.5), my * (1 + out * 1.5)];
        const wide = Math.abs(mx) > 40;
        return <g key={a + b}><path className="dr-ring" d={`M${ax} ${ay}Q${cx} ${cy} ${bx} ${by}`} />{!atoms && [[ax, ay], [bx, by]].map(([u, v]) => <circle key={`${u}${v}`} className="dr-bite" cx={u} cy={v} r="5" />)}{ring && <L x={wide ? Math.sign(mx) * 82 : mx + (cx - mx) * 0.5 + Math.sign(Math.round(mx)) * 15} y={wide ? (mx > 0 ? -36 : 48) : my + (cy - my) * 0.5 + Math.sign(my) * 17} size={14}>{ring}</L>}</g>;
      })}
      {atoms && Object.entries(atoms).map(([k, a]) => <g key={k} transform={`translate(${p(k).join(' ')})`}><circle className={`dr-atom ${a === 'O' ? 'is-o' : ''}`} r="12" /><L x={0} y={4.5} size={13} className="on-dot">{a}</L></g>)}
      {['T', 'B', 'FL', 'FR'].map(ball)}
      <g className="dr-ball is-m"><circle r="18" /><L x={0} y={5} size={14}>{metal}</L></g>
      <path className="dr-bracket" d="M-92 -104H-104V104H-92M92 -104H104V104H92" />
      <L x={111} y={-94} size={15} anchor="start">{charge}</L>
    </g>
  );
}
const Pair = ({ label, left, right, names, children, caption }) => (
  <figure className="cl-scene">
    <Svg w={500} h={names ? 286 : 240} label={label}>
      {left}{right}{children}
      {names && names.map(([a, b], i) => <g key={a}><L x={i ? 372 : 118} y={256} size={16} className="is-lit">{a}</L><L x={i ? 372 : 118} y={276} size={13.5} className="is-quiet">{b}</L></g>)}
    </Svg>
    {caption && <figcaption>{caption}</figcaption>}
  </figure>
);

const CIS = { ends: { T: 'Cl', FR: 'Cl' }, rings: [['BL', 'BR'], ['FL', 'B']] };
const TRANS = { ends: { T: 'Cl', B: 'Cl' }, rings: [['FL', 'BL'], ['FR', 'BR']] };
const CisTrans = ({ bare }) => (
  <Pair
    label={bare ? 'Two arrangements of two Cl and two en around cobalt.' : 'Cis has the two Cl next to each other. Trans has them opposite, with a plane of symmetry between.'}
    left={<Octahedron x={118} metal="Co" charge="+" {...CIS} />}
    right={<Octahedron x={372} metal="Co" charge="+" {...TRANS} plane={!bare} />}
    names={!bare && [['cis', 'Cl side by side, optically active'], ['trans', 'Cl opposite, optically inactive']]}
    caption={!bare && 'Cut the trans form along the shaded plane and the two halves match, so it cannot rotate light. The cis form has no such plane.'}
  />
);

const three = (ks, a, b) => Object.fromEntries(Object.keys(AT).map((k) => [k, ks.includes(k) ? a : b]));
const FacMer = ({ bare }) => {
  const names = bare ? { NH3: 'a', NO2: 'b' } : { NH3: 'NH_{3}', NO2: 'NO_{2}' };
  return (
    <Pair
      label={bare ? 'Two arrangements of three a and three b around M.' : 'In fac the three NH3 make one triangular face. In mer they lie along a line round the middle.'}
      left={<Octahedron x={118} metal={bare ? 'M' : 'Co'} ends={three(['T', 'FL', 'FR'], 'NH3', 'NO2')} names={names} face={!bare && ['T', 'FL', 'FR']} />}
      right={<Octahedron x={372} metal={bare ? 'M' : 'Co'} ends={three(['T', 'FR', 'B'], 'NH3', 'NO2')} names={names} face={!bare && ['T', 'FR', 'B']} />}
      names={!bare && [['fac', 'three on one face, all at 90°'], ['mer', 'three in a row, two of them at 180°']]}
      caption={!bare && 'Look only at the three NH₃. If any two are opposite each other, it is mer. If none are, it is fac.'}
    />
  );
};

const Mirror = ({ bare }) => (
  <Pair
    label="Two forms of cis dichloridobis(en)platinum with a mirror line between them. Each is the reflection of the other."
    left={<Octahedron x={118} metal="Pt" charge="2+" {...CIS} />}
    right={<Octahedron x={372} metal="Pt" charge="2+" {...CIS} mirror />}
    names={!bare && [['One hand', 'turns light one way'], ['The other hand', 'turns light the other way']]}
    caption={!bare && 'They are like your two hands: the same parts, but one never fits exactly on the other. One is the d form and the other the l form. Draw both, with the mirror between.'}
  >
    <path className="dr-dash" d="M250 6V234" />
    {!bare && <L x={250} y={254} size={13.5}>Mirror</L>}
  </Pair>
);

/* ── Carbon monoxide gives with one hand and takes with the other ── */

const lobe = (x, y, r, turn, cls) => <path className={`dr-lobe ${cls}`} transform={`translate(${x} ${y}) rotate(${turn})`} d={`M0 0C${r * 0.45} ${-r * 0.55} ${r} ${-r * 0.5} ${r} 0C${r} ${r * 0.5} ${r * 0.45} ${r * 0.55} 0 0Z`} />;
function Synergic({ bare }) {
  const [back, setBack] = useState(false);
  return (
    <figure className="cl-scene">
      {!bare && <Switch label="Which way the electrons go" value={back} onChange={setBack} options={[[false, 'CO gives'], [true, 'The metal gives back']]} />}
      <Svg w={460} h={270} label={bare ? 'A metal atom M with its d lobes, facing carbon monoxide.' : back ? 'Electrons go from filled d lobes of the metal into the empty pi star lobes of CO.' : 'The lone pair on carbon goes into an empty orbital on the metal.'}>
        {[-45, 45, 135, 225].map((t) => <g key={t}>{lobe(110, 136, 82, t, back ? 'is-full is-on' : 'is-full')}</g>)}
        {lobe(110, 136, 74, 0, back ? '' : 'is-on')}
        {lobe(284, 136, 78, 180, back ? 'is-full' : 'is-full is-on')}
        {[[284, -115], [284, 115], [376, -65], [376, 65]].map(([x, t]) => <g key={`${x}${t}`}>{lobe(x, 136, 70, t, back ? 'is-on' : '')}</g>)}
        <path className="dr-bond" d="M306 129H354M306 136H354M306 143H354" />
        {!bare && <g key={String(back)} className="dr-in">
          {back ? <><path className="cl-flow" style={{ '--pace': '1.4s' }} d="M168 66Q210 40 252 68" /><path className="cl-flow" style={{ '--pace': '1.4s' }} d="M168 206Q210 232 252 204" /></> : <path className="cl-flow" style={{ '--pace': '1.4s' }} d="M252 136H150" />}
        </g>}
        <g className="dr-ball is-m" style={{ transform: 'translate(110px, 136px)' }}><circle r="19" /><L x={0} y={5} size={15}>M</L></g>
        <g className="dr-ball is-c" style={{ transform: 'translate(284px, 136px)' }}><circle r="19" /><L x={0} y={5} size={15}>C</L></g>
        <g className="dr-ball is-br" style={{ transform: 'translate(376px, 136px)' }}><circle r="19" /><L x={0} y={5} size={15}>O</L></g>
        {!bare && <><L x={110} y={256} size={13.5}>{back ? 'Filled d orbital' : 'Empty orbital'}</L>
        <L x={326} y={256} size={13.5}>{back ? 'Empty π* orbital' : 'Lone pair on carbon'}</L></>}
      </Svg>
      {!bare && <figcaption aria-live="polite">{back ? 'The metal sends electrons back from a filled d orbital into the empty π* of CO. This is the π bond. It pulls more from carbon, so each bond makes the other stronger.' : 'Carbon gives its lone pair to an empty orbital of the metal. This is the σ bond.'}</figcaption>}
    </figure>
  );
}

const C = 'CHEM12-CH05-FIG0';
export const COMPLEX_SCENES = {
  [`${C}1`]: () => <Split kind="oct" />,
  [`${C}1@0`]: () => <Split kind="oct" bare />,
  [`${C}2`]: () => <Split kind="tet" />,
  [`${C}2@0`]: () => <Split kind="tet" bare />,
  [`${C}3`]: () => <CisTrans />,
  [`${C}3@0`]: () => <CisTrans bare />,
  [`${C}4`]: () => <FacMer />,
  [`${C}4@0`]: () => <FacMer bare />,
  [`${C}5`]: () => <Mirror />,
  [`${C}5@0`]: () => <Mirror bare />,
  [`${C}6`]: () => <Synergic />,
  [`${C}6@0`]: () => <Synergic bare />,
};
