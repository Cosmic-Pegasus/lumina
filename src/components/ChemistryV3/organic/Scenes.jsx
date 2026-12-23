import React, { useState } from 'react';
import { Label, Prose, T } from '../ChemBits';
import { AtomLabel, Arrow, BondLine, Drawing, Mol, drawingsOf, nameOf, useChapter } from './Molecule';
import { Switch, useGlide } from './Pictures';

/* Pictures for the ideas a structure alone cannot show: bottles, test tubes, light, packing, dipoles, crowding. */

const Scene = ({ box, label, className = '', children }) => (
  <svg className={`om-scene ${className}`} viewBox={box} role="img" aria-label={label}>{children}</svg>
);

const Pair = ({ items }) => (
  <div className="om-pairs">
    {items.map(({ title, node, say }) => (
      <figure key={title} className="om-panel om-fig">
        <figcaption><T>{title}</T></figcaption>
        {node}
        {say && <Prose text={say} className="is-soft" />}
      </figure>
    ))}
  </div>
);

/** Lengths to compare. The number is always printed, because close values look alike. */
function Bars({ rows, unit = 'K', label }) {
  const max = Math.max(...rows.map((r) => r.value));
  return (
    <div>
      {label && <Label>{label}</Label>}
      <ul className="om-bars">
        {rows.map((r) => (
          <li key={r.name} className={r.top ? 'is-top' : ''}>
            <span><T>{r.name}</T></span>
            <i style={{ width: `${(r.value / max) * 100}%` }} aria-hidden="true" />
            <strong>{r.value} {unit}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

const Cross = ({ x, y }) => <path className="om-cross" d={`M${x - 7} ${y - 7} L${x + 7} ${y + 7} M${x + 7} ${y - 7} L${x - 7} ${y + 7}`} />;

/** A dipole the way the textbook draws it: crossed tail at the positive end, head at the negative end. */
function Dipole({ from: [x1, y1], to: [x2, y2], back }) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const turn = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return <path className={`om-dip ${back ? 'is-back' : ''}`} transform={`translate(${x1} ${y1}) rotate(${turn})`} d={`M0 0 H${len} M${len - 7} -4.5 L${len} 0 L${len - 7} 4.5 M6 -5 V5`} />;
}

/* ── Chloroform: light and air kept out ───────────────────────────────── */

const BOTTLE = 'M94 34 V56 C94 68 68 70 68 88 V182 Q68 192 78 192 H142 Q152 192 152 182 V88 C152 70 126 68 126 56 V34 Z';

const Bottle = ({ dark }) => (
  <Scene box="0 8 220 192" className="is-small" label={dark ? 'A dark bottle filled to the brim. Light bounces off and there is no air inside' : 'A clear bottle, half full. Light enters and there is oxygen above the liquid'}>
    <path className={dark ? 'om-brown' : 'om-liquid'} d={dark ? BOTTLE : 'M68 134 H152 V182 Q152 192 142 192 H78 Q68 192 68 182 Z'} />
    <path className="om-glass" d={BOTTLE} />
    <rect className="om-cork" x="90" y="20" width="40" height="14" rx="3" />
    <path className="om-ray" d={dark ? 'M8 92 L60 118 L14 146 M23 134 L14 146 L29 146' : 'M8 92 L92 134 M79 133 L92 134 L85 123'} />
    <g className="om-note">
      <text x="8" y="82" className="is-soft">Light</text>
      {dark ? (
        <text x="110" y="128" className="is-mid om-on-brown">CHCl₃</text>
      ) : (
        <>
          <text x="110" y="102" className="is-mid">O₂ from air</text>
          <text x="110" y="121" className="is-mid is-bad">COCl₂</text>
          <text x="110" y="168" className="is-mid">CHCl₃</text>
        </>
      )}
    </g>
  </Scene>
);

const Bottles = () => (
  <Pair
    items={[
      { title: 'Dark and full', node: <Bottle dark />, say: 'The dark glass stops light. No gap means no oxygen. The chloroform stays safe.' },
      { title: 'Clear and half empty', node: <Bottle />, say: 'Light and oxygen both get in, so poisonous phosgene, COCl₂, forms.' },
    ]}
  />
);

/* ── Dichlorobenzenes: a neat solid against a polar liquid ────────────── */

const spin = (r, deg) => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];
const HEX = [0, 60, 120, 180, 240, 300].map((a) => spin(11, a).map((v) => v.toFixed(1)).join(' ')).join(' L');

/** A small dichlorobenzene. `gap` is the angle between its two chlorines: 180 for para, 60 for ortho. */
const Tiny = ({ x, y, turn = 0, gap }) => (
  <g transform={`translate(${x} ${y}) rotate(${turn})`}>
    <path className="om-ring" d={`M${HEX} Z`} />
    {[-gap / 2, gap / 2].map((a) => {
      const [cx, cy] = spin(18, a);
      return <circle key={a} className="om-cl" cx={cx} cy={cy} r="5" />;
    })}
  </g>
);

const BRICKS = [28, 66, 104].flatMap((y, r) => [0, 1, 2, 3].map((c) => ({ x: 32 + c * 56 + (r % 2 ? 28 : 0), y, turn: 90 }))).filter((b) => b.x < 226);
const LOOSE = [[34, 30, 20], [96, 34, 150], [160, 26, 250], [212, 48, 70], [58, 92, 300], [124, 86, 40], [186, 104, 190]];

const DCB = {
  melt: { label: 'Melting point', rows: [{ name: '1,4 (para)', value: 323, top: true }, { name: '1,2 (ortho)', value: 256 }, { name: '1,3 (meta)', value: 249 }] },
  boil: { label: 'Boiling point', rows: [{ name: '1,2 (ortho)', value: 453, top: true }, { name: '1,4 (para)', value: 448 }, { name: '1,3 (meta)', value: 446 }] },
};

function Dichlorobenzenes() {
  const [k, setK] = useState(0);
  const boil = k === 1;
  return (
    <div className="ch-stack">
      <Switch options={['Melting the solid', 'Boiling the liquid']} value={k} onChange={setK} label="Which change" />
      <Pair
        items={[
          {
            title: 'Para',
            node: (
              <Scene box="0 0 244 132" label={boil ? 'Para molecules in the liquid. Their two bond dipoles cancel' : 'Para molecules stacked in neat rows'}>
                {(boil ? LOOSE.map(([x, y, turn]) => ({ x, y, turn })) : BRICKS).map((b, i) => <Tiny key={i} {...b} gap={180} />)}
              </Scene>
            ),
            say: boil ? 'The two C–Cl pulls are opposite, so they cancel. The molecules attract less.' : 'Straight and symmetrical, so it stacks tightly. More heat is needed to break the solid.',
          },
          {
            title: 'Ortho',
            node: (
              <Scene box="0 0 244 132" label={boil ? 'Ortho molecules in the liquid, each with a net dipole attracting the next' : 'Ortho molecules packed unevenly, with gaps'}>
                {boil
                  ? [[34, 34], [112, 34], [190, 34], [60, 98], [138, 98], [214, 98]].map(([x, y], i) => (
                    <g key={i}><Tiny x={x} y={y} gap={60} />{x < 200 && <Dipole from={[x - 16, y + 24]} to={[x + 22, y + 24]} />}</g>
                  ))
                  : LOOSE.map(([x, y, turn], i) => <Tiny key={i} x={x} y={y} turn={turn} gap={60} />)}
              </Scene>
            ),
            say: boil ? 'Both C–Cl pulls point the same way, so each molecule has a dipole and tugs harder on the next.' : 'Lopsided, so it leaves gaps. The solid falls apart at a lower temperature.',
          },
        ]}
      />
      <Bars {...DCB[boil ? 'boil' : 'melt']} />
      {boil && <Prose className="is-soft" text="The three boiling points are close. Ortho wins only by a few kelvin." />}
    </div>
  );
}

/* ── Dipole moments ───────────────────────────────────────────────────── */

const atom = (x, y, t) => ({ x, y, el: t, t });
const CHLOROS = [
  { id: 'MOL55', net: 1.6, near: [['H', 46, 24], ['H', 104, 24], ['Cl', 32, 96], ['Cl', 118, 96]], say: 'Both C–Cl pulls add up.' },
  { id: 'MOL47', net: 1.0, near: [['H', 75, 14], ['Cl', 22, 78], ['Cl', 128, 78], ['Cl', 75, 112]], say: 'The third C–Cl pulls partly against the other two.' },
  { id: 'MOL54', net: 0, near: [['Cl', 75, 14], ['Cl', 22, 78], ['Cl', 128, 78], ['Cl', 75, 112]], say: 'Four equal pulls cancel exactly.' },
];

function ChloroDipoles() {
  const data = useChapter();
  return (
    <div className="om-trio">
      {CHLOROS.map(({ id, net, near, say }) => {
        const C = atom(75, 62, 'C');
        return (
          <figure key={id} className="om-panel om-fig">
            <Scene box="6 0 170 124" className="is-small" label={`${nameOf(data, id)}, net dipole ${net ? `about ${net.toFixed(1)} debye` : 'zero'}`}>
              {near.map(([t, x, y], i) => <BondLine key={i} a={C} b={atom(x, y, t)} o={1} />)}
              {[C, ...near.map(([t, x, y]) => atom(x, y, t))].map((a, i) => <AtomLabel key={i} a={a} />)}
              {net > 0 && <Dipole from={[158, 62 - net * 24]} to={[158, 62 + net * 24]} />}
            </Scene>
            <strong>{net ? `about ${net.toFixed(1)} D` : '0 D'}</strong>
            <span className="om-lname"><T>{nameOf(data, id)}</T></span>
            <Prose text={say} className="is-soft" />
          </figure>
        );
      })}
    </div>
  );
}

function RingDipoles() {
  const { molecules } = drawingsOf(useChapter().chapterId);
  const draw = (id, back) => (
    <Drawing d={molecules[id]} box={[-62, -92, 62, 36]} scale={1.35} label={back ? 'Chlorobenzene: chlorine pulls electrons, but its lone pair also pushes some back into the ring' : 'Cyclohexyl chloride: chlorine only pulls electrons'}>
      <Dipole from={[24, -30]} to={[24, back ? -68 : -84]} />
      {back && <Dipole from={[-24, -78]} to={[-24, -46]} back />}
      <g className="om-note"><text x="32" y="-52">−I</text>{back && <text x="-32" y="-58" className="is-end is-bad">+R</text>}</g>
    </Drawing>
  );
  return (
    <Pair
      items={[
        { title: 'Cyclohexyl chloride', node: draw('MOL57'), say: 'sp³ carbon, C–Cl 177 pm. Chlorine pulls and nothing pushes back, so the dipole is larger.' },
        { title: 'Chlorobenzene', node: draw('MOL30', true), say: 'sp² carbon, C–Cl 169 pm. The lone pair pushes charge back into the ring, so the dipole is smaller.' },
      ]}
    />
  );
}

/** Two bonds to scale: the longer one wins, though its charges are smaller. */
const MethylDipoles = () => (
  <figure className="om-panel om-fig">
    <figcaption>Dipole moment is charge times distance</figcaption>
    <Scene box="0 6 330 142" label="The C–F bond is 139 picometres and gives 1.847 debye. The C–Cl bond is 178 picometres and gives 1.860 debye">
      {[['F', 139, '1.847 D', 44], ['Cl', 178, '1.860 D', 112]].map(([t, pm, mu, y]) => {
        const a = { x: 34, y, el: 'C', t: 'CH3', rev: 1 };
        const b = atom(34 + pm * 0.95, y, t);
        const from = { ...a, x: 54 };
        return (
          <g key={t}>
            <BondLine a={{ x: 64, y }} b={b} o={1} />
            <AtomLabel a={{ ...from, x: 32, rev: undefined }} />
            <AtomLabel a={b} />
            <g className="om-note">
              <text x={(64 + b.x) / 2} y={y - 12} className="is-mid is-soft">{pm} pm</text>
              <text x="322" y={y + 5} className={`is-end ${t === 'Cl' ? 'is-key' : ''}`}>{mu}</text>
            </g>
          </g>
        );
      })}
    </Scene>
    <Prose className="is-soft" text="Fluorine holds more charge, but the C–Cl bond is so much longer that chloromethane just wins." />
  </figure>
);

/* ── Boiling points ───────────────────────────────────────────────────── */

const HalideBars = () => (
  <Bars
    label="Boiling points of the ethyl halides"
    rows={[{ name: 'C₂H₅–I', value: 345, top: true }, { name: 'C₂H₅–Br', value: 311 }, { name: 'C₂H₅–Cl', value: 285 }, { name: 'C₂H₅–F', value: 235 }]}
  />
);

const Touching = () => (
  <Pair
    items={[
      {
        title: '1-Bromobutane, 375 K',
        node: (
          <Scene box="0 0 244 118" label="Two long molecules side by side, touching along their whole length">
            <rect className="om-body" x="34" y="18" width="176" height="38" rx="19" />
            <rect className="om-body" x="34" y="60" width="176" height="38" rx="19" />
            <path className="om-touch" d="M54 58 H190" />
          </Scene>
        ),
        say: 'Long chains touch along their whole length, so they hold on tightly.',
      },
      {
        title: '2-Bromo-2-methylpropane, 346 K',
        node: (
          <Scene box="0 0 244 118" label="Two round molecules side by side, touching at one point">
            <circle className="om-body" cx="82" cy="58" r="37" />
            <circle className="om-body" cx="160" cy="58" r="37" />
            <path className="om-touch" d="M121 50 V66" />
          </Scene>
        ),
        say: 'Branching rolls the molecule into a ball. Balls meet at one small spot, so they part easily.',
      },
    ]}
  />
);

/* ── Water, SOCl₂ and phenol ──────────────────────────────────────────── */

const Water = ({ x, y }) => (
  <g>
    <circle className="om-h" cx={x - 11} cy={y + 9} r="6" />
    <circle className="om-h" cx={x + 11} cy={y + 9} r="6" />
    <circle className="om-ox" cx={x} cy={y} r="11" />
  </g>
);

const THREE = ['Haloalkane and water', 'Alcohol and SOCl₂', 'Phenol and SOCl₂'];
const THREE_SAY = [
  'Water molecules hold each other by hydrogen bonds. A haloalkane cannot offer anything as strong, so water keeps it out and two layers form.',
  'Both side products are gases. They leave by themselves, so only pure R–Cl is left behind.',
  'Oxygen shares its lone pair with the ring, so the C–O bond is partly double. It is too strong for SOCl₂ to break.',
];

function ThreeReasons() {
  const [k, setK] = useState(0);
  const { molecules } = drawingsOf(useChapter().chapterId);
  const phenol = molecules.MOL32;
  const link = phenol.bonds.find((b) => [b.a, b.b].some((i) => phenol.atoms[i].el === 'O'));
  const [o, c] = [link.a, link.b].map((i) => phenol.atoms[i]).sort((p) => (p.el === 'O' ? -1 : 1));
  return (
    <div className="ch-stack">
      <Switch options={THREE} value={k} onChange={setK} label="Which part of the question" />
      <div className="om-panel om-fixed">
        {k === 0 && (
          <Scene box="0 6 330 160" label="Water molecules joined by hydrogen bonds, with haloalkane molecules left outside">
            <path className="om-hbond" d="M40 46 H164 M40 106 H164 M40 58 V94 M102 58 V94 M164 58 V94" />
            {[40, 102, 164].flatMap((x) => [42, 102].map((y) => <Water key={`${x}${y}`} x={x} y={y} />))}
            <path className="om-divide" d="M212 18 V140" />
            {[36, 78, 120].map((y) => (
              <g key={y}>
                <rect className="om-body" x="236" y={y - 14} width="72" height="28" rx="14" />
                <text className="om-inbody" x="272" y={y + 5}>R–Cl</text>
              </g>
            ))}
            <g className="om-note">
              <text x="102" y="158" className="is-mid is-soft">Hydrogen bonds</text>
              <text x="272" y="158" className="is-mid is-soft">Left out</text>
            </g>
          </Scene>
        )}
        {k === 1 && (
          <Scene box="0 0 330 166" label="A beaker holding R–Cl, with sulphur dioxide and hydrogen chloride gas leaving from the top">
            <path className="om-liquid" d="M107 104 H223 V146 Q223 156 213 156 H117 Q107 156 107 146 Z" />
            <path className="om-glass" d="M107 66 V146 Q107 156 117 156 H213 Q223 156 223 146 V66" />
            <text className="om-inbody is-plain" x="165" y="135">R–Cl</text>
            <path className="om-ray" d="M138 92 V34 M132 43 L138 34 L144 43 M192 92 V34 M186 43 L192 34 L198 43" />
            <g className="om-note">
              <text x="138" y="24" className="is-mid">SO₂</text>
              <text x="192" y="24" className="is-mid">HCl</text>
              <text x="214" y="42" className="is-soft">gases escape</text>
            </g>
          </Scene>
        )}
        {k === 2 && (
          <Drawing d={phenol} box={[-70, -86, 96, 38]} scale={1.3} label="Phenol, with its C–O bond marked as partly double">
            <BondLine a={{ x: c.x + 5, y: c.y - 2 }} b={{ x: o.x + 5, y: o.y + 11 }} o={1} className="is-partial is-hot" />
            <g className="om-note"><text x={o.x + 22} y={(o.y + c.y) / 2 + 6} className="is-bad">partly double</text></g>
          </Drawing>
        )}
      </div>
      <Prose text={THREE_SAY[k]} />
    </div>
  );
}

/* ── Test tubes ───────────────────────────────────────────────────────── */

const tube = (x, top, w = 36, h = 118) => `M${x - w / 2} ${top} V${top + h - w / 2} A${w / 2} ${w / 2} 0 0 0 ${x + w / 2} ${top + h - w / 2} V${top}`;
const fill = (x, from, bottom, w = 36) => `M${x - w / 2} ${from} V${bottom - w / 2} A${w / 2} ${w / 2} 0 0 0 ${x + w / 2} ${bottom - w / 2} V${from} Z`;

const SILVER = [['R–Cl', 'AgCl', 'white', '#f7f6ef'], ['R–Br', 'AgBr', 'pale yellow', '#f3e7a4'], ['R–I', 'AgI', 'yellow', '#ecc944'], ['Ar–Cl', 'no solid', 'stays clear', null]];

const SilverTubes = () => (
  <div className="om-panel">
    <Scene box="0 4 340 206" label="Four test tubes with silver nitrate. Alkyl chloride gives a white solid, bromide pale yellow, iodide yellow, and an aryl chloride stays clear">
      {SILVER.map(([halide, solid, colour, paint], i) => {
        const x = 44 + i * 84;
        return (
          <g key={halide}>
            <path className="om-liquid" d={fill(x, 66, 146)} />
            {paint && <path className="om-solid" style={{ fill: paint }} d={`M${x - 18} 116 Q${x - 9} 109 ${x} 115 T${x + 18} 114 V128 A18 18 0 0 1 ${x - 18} 128 Z`} />}
            <path className="om-glass" d={tube(x, 28)} />
            <path className="om-glass" d={`M${x - 22} 28 H${x + 22}`} />
            <g className="om-note">
              <text x={x} y="18" className="is-mid">{halide}</text>
              <text x={x} y="170" className={`is-mid ${paint ? 'is-key' : ''}`}>{solid}</text>
              <text x={x} y="188" className="is-mid is-soft">{colour}</text>
            </g>
          </g>
        );
      })}
    </Scene>
  </div>
);

function BromineTubes() {
  const [k, setK] = useState(0);
  return (
    <div className="ch-stack">
      <Switch options={['Bromine just added', 'After shaking']} value={k} onChange={setK} label="Stage of the test" />
      <div className="om-panel">
        <Scene box="-30 4 360 190" label={k ? 'The alkene tube is now colourless. The haloalkane tube is still reddish-brown' : 'Both tubes are reddish-brown'}>
          {[['Alkene', 90, k], ['Haloalkane', 210, 0]].map(([name, x, clear]) => (
            <g key={name}>
              <path className="om-liquid" d={fill(x, 58, 146, 44)} />
              <path className="om-bromine" style={{ opacity: clear ? 0 : 1 }} d={fill(x, 58, 146, 44)} />
              <path className="om-glass" d={tube(x, 28, 44)} />
              <path className="om-glass" d={`M${x - 26} 28 H${x + 26}`} />
              <g className="om-note">
                <text x={x} y="18" className="is-mid">{name}</text>
                <text x={x} y="172" className={`is-mid ${clear ? 'is-key' : 'is-soft'}`}>{clear ? 'colourless' : 'reddish-brown'}</text>
              </g>
            </g>
          ))}
        </Scene>
      </div>
      <Prose text={k ? 'The C=C bond has used up the bromine, so the colour goes. The haloalkane has no double bond, so nothing changes.' : 'Both tubes start reddish-brown. Shake them and compare.'} />
    </div>
  );
}

/* ── Polarised light ──────────────────────────────────────────────────── */

const LIGHT = [
  { name: '(+) form', turn: 34, say: 'The plane turns clockwise. This enantiomer is dextrorotatory, (+).' },
  { name: '(−) form', turn: -34, say: 'The plane turns anticlockwise by the same angle. This one is laevorotatory, (−).' },
  { name: '50:50 mixture', turn: 0, say: 'The two turns cancel. A racemic mixture, or any achiral compound, reads 0°.' },
];

function Polarimeter() {
  const [k, setK] = useState(0);
  const turn = useGlide(LIGHT[k].turn, 700);
  const [ex, ey] = spin(30, -90 + turn);
  return (
    <div className="ch-stack">
      <Switch options={LIGHT.map((l) => l.name)} value={k} onChange={setK} label="Sample in the tube" />
      <div className="om-panel">
        <Scene box="0 10 346 128" label={`Lamp, Nicol prism, sample tube and dial. The dial reads ${LIGHT[k].turn ? (LIGHT[k].turn > 0 ? 'clockwise' : 'anticlockwise') : 'zero'}`}>
          <path className="om-guide" d="M36 66 H254" />
          <circle className="om-lamp" cx="24" cy="66" r="12" />
          {[0, 45, 90, 135].map((a) => <path key={a} className="om-wave" transform={`translate(60 66) rotate(${a})`} d="M-12 0 H12" />)}
          <path className="om-body" d="M90 44 H114 L104 88 H80 Z" />
          <path className="om-wave" d="M130 49 V83" />
          <rect className="om-liquid" x="148" y="50" width="88" height="32" rx="7" />
          <rect className="om-glass" x="148" y="50" width="88" height="32" rx="7" />
          <circle className="om-dial" cx="296" cy="66" r="38" />
          <path className="om-guide" d="M296 30 V102" />
          {Math.abs(turn) > 2 && <path className="om-arc" d={`M296 36 A30 30 0 0 ${turn > 0 ? 1 : 0} ${(296 + ex).toFixed(1)} ${(66 + ey).toFixed(1)}`} />}
          <path className="om-wave" transform={`rotate(${turn.toFixed(1)} 296 66)`} d="M296 34 V98" />
          <g className="om-note">
            {[['Lamp', 24], ['Nicol prism', 97], ['Sample', 192], ['What you see', 296]].map(([t, x]) => <text key={t} x={x} y="130" className="is-mid is-soft">{t}</text>)}
          </g>
        </Scene>
      </div>
      <Prose text={LIGHT[k].say} />
    </div>
  );
}

const Mirror = () => (
  <div className="ch-stack">
    <div className="om-panel">
      <div className="om-mirror"><Mol id="MOL21" /><i aria-hidden="true" /><Mol id="MOL22" /></div>
      <span className="om-lname">Mirror</span>
    </div>
    <dl className="ch-table">
      <div><dt>Same</dt><dd>Melting point, boiling point, density, refractive index</dd></div>
      <div><dt>Opposite</dt><dd>The direction each one turns polarised light</dd></div>
    </dl>
  </div>
);

/** The chiral carbon keeps all four bonds, though the sign changes. */
function SignFlip() {
  const { molecules } = drawingsOf(useChapter().chapterId);
  const side = (id, sign, label) => (
    <figure className="om-mol">
      <Drawing d={molecules[id]} box={[-72, -54, 72, 36]} label={label}><circle className="om-spot" r="15" /></Drawing>
      <figcaption><strong className="om-sign">{sign}</strong></figcaption>
    </figure>
  );
  return (
    <div className="ch-stack">
      <div className="om-rx"><div className="om-rx-in">{side('MOL69', '(−)', '2-methylbutan-1-ol')}<Arrow reagents="conc. HCl" conditions="only C–OH breaks" />{side('MOL70', '(+)', '1-chloro-2-methylbutane')}</div></div>
      <Prose className="is-soft" text="Look at the circled carbon. None of its four bonds broke, so its arrangement is kept. The sign changed only because this is a different compound." />
    </div>
  );
}

/* ── Which hydrogens are the same? ────────────────────────────────────── */

const KINDS = [
  { name: 'Cyclopentane', count: '10 H atoms, one kind', products: '1 monochloride' },
  { name: 'Neopentane', count: '12 H atoms, one kind', products: '1 monochloride' },
  { name: 'Pentane, to compare', count: '12 H atoms, three kinds', products: '3 monochlorides' },
];

function SameHydrogens() {
  const [k, setK] = useState(0);
  const mid = atom(160, 76, 'C');
  const arms = [[160, 26], [160, 126], [66, 76], [224, 76]];
  const corners = [0, 1, 2, 3, 4].map((i) => spin(38, -90 + i * 72));
  return (
    <div className="ch-stack">
      <Switch options={KINDS.map((x) => x.name)} value={k} onChange={setK} label="Hydrocarbon" />
      <div className="om-panel om-fixed">
        <Scene box="0 0 320 152" label={`${KINDS[k].name}: ${KINDS[k].count}`}>
          {k === 0 && (
            <g transform="translate(160 80)">
              <path className="om-bond" d={`M${corners.map((p) => p.map((v) => v.toFixed(1)).join(' ')).join(' L')} Z`} />
              {corners.map((p, i) => [-15, 15].map((off) => {
                const [x, y] = spin(66, -90 + i * 72 + off);
                return <g key={`${i}${off}`}><path className="om-bond" d={`M${p.map((v) => v.toFixed(1)).join(' ')} L${(p[0] + (x - p[0]) * 0.62).toFixed(1)} ${(p[1] + (y - p[1]) * 0.62).toFixed(1)}`} /><text className="om-kind is-a" x={x} y={y + 4.5}>H</text></g>;
              }))}
            </g>
          )}
          {k === 1 && (
            <g>
              {arms.map(([x, y]) => <BondLine key={`${x}${y}`} a={mid} b={{ x, y, el: 'C', t: 'CH3' }} o={1} />)}
              <AtomLabel a={mid} />
              {arms.map(([x, y]) => <Group key={`${x}${y}`} x={x} y={y} n={3} kind="a" />)}
            </g>
          )}
          {k === 2 && (
            <g>
              {[0, 1, 2, 3].map((i) => <path key={i} className="om-bond" d={`M${52 + i * 60} 76 H${72 + i * 60}`} />)}
              {['a', 'b', 'c', 'b', 'a'].map((kind, i) => <Group key={i} x={20 + i * 60} y={76} n={i % 4 ? 2 : 3} kind={kind} />)}
              <g className="om-note">{['a', 'b', 'c', 'b', 'a'].map((kind, i) => <text key={i} x={32 + i * 60} y="112" className="is-mid is-soft">{kind}</text>)}</g>
            </g>
          )}
        </Scene>
      </div>
      <dl className="ch-table">
        <div><dt>{KINDS[k].count}</dt><dd>{KINDS[k].products}. {k < 2 ? 'Whichever H chlorine replaces, the product is the same.' : 'It depends on whether an a, b or c hydrogen goes.'}</dd></div>
      </dl>
    </div>
  );
}

/** CH₂ or CH₃ with its hydrogens coloured by kind. */
const Group = ({ x, y, n, kind }) => (
  <text className="om-grp" x={x - 6} y={y + 6}>
    C<tspan className={`om-kind is-${kind}`}>H<tspan className="is-low" dy="4">{n}</tspan></tspan>
  </text>
);

/* ── Which halogen can leave? ─────────────────────────────────────────── */

/** One molecule, two chlorines: one free to go, one held. */
function TwoChlorines() {
  const { molecules } = drawingsOf(useChapter().chapterId);
  const d = molecules.MOL61;
  return (
    <figure className="om-panel om-fig">
      <Drawing d={d} box={[-40, -96, 206, 98]} scale={1.25} label="1-chloro-4-(chloromethyl)benzene. The side-chain chlorine leaves. The ring chlorine stays">
        <circle className="om-spot" cx={d.atoms[0].x} cy={d.atoms[0].y} r="17" />
        <circle className="om-spot is-held" cx={d.atoms[6].x} cy={d.atoms[6].y} r="17" />
        <g className="om-note">
          <text x="94" y="-74" className="is-key">Leaves</text>
          <text x="94" y="-58" className="is-soft">on an sp³ carbon</text>
          <text x="26" y="67">Stays</text>
          <text x="26" y="83" className="is-soft">on an sp² ring carbon</text>
        </g>
      </Drawing>
    </figure>
  );
}

const HALOGEN = /^(?:F|Cl|Br|I)$/;

/** Circles the carbon that holds the halogen and reads its hybridisation off the drawing. */
export function CarbonTouch({ ids }) {
  const data = useChapter();
  const { molecules } = drawingsOf(data.chapterId);
  return (
    <div className="om-quad">
      {ids.map((id) => {
        const d = molecules[id];
        const x = d.atoms.findIndex((a) => HALOGEN.test(a.el));
        const link = d.bonds.find((b) => b.a === x || b.b === x);
        const c = link.a === x ? link.b : link.a;
        const flat = d.bonds.some((b) => (b.a === c || b.b === c) && b.o > 1);
        const at = d.atoms[c];
        return (
          <figure key={id} className="om-panel om-fig">
            <Drawing d={d} label={nameOf(data, id)}><circle className={`om-spot ${flat ? 'is-held' : ''}`} cx={at.x + (at.t && at.t.length > 1 ? 7 : 0)} cy={at.y} r={at.t ? 21 : 13} /></Drawing>
            <strong className={flat ? '' : 'is-key'}>{flat ? 'sp², held tightly' : 'sp³, can leave'}</strong>
            <span className="om-lname"><T>{nameOf(data, id)}</T></span>
          </figure>
        );
      })}
    </div>
  );
}

/* ── Crowding and charge sharing ──────────────────────────────────────── */

const SHIELD_SAY = ['The back of the carbon is open. OH⁻ walks straight in, so this is fast.', 'Also primary, but three CH₃ groups next door cover the back. OH⁻ cannot reach the carbon, so this is very slow.'];

function Shield() {
  const [k, setK] = useState(0);
  const ball = (x, y, r, t, tone = '') => <g key={`${x}${y}`}><circle className={`om-ball ${tone}`} cx={x} cy={y} r={r} />{t && <text className="om-inball" x={x} y={y + 4.5}>{t}</text>}</g>;
  return (
    <div className="ch-stack">
      <Switch options={['1-Bromobutane', 'Neopentyl bromide']} value={k} onChange={setK} label="Halide" />
      <div className="om-panel">
        <Scene box="0 14 320 168" label={k ? 'Three methyl groups cover the back of the carbon and stop OH⁻' : 'OH⁻ reaches the back of the carbon freely'}>
          {ball(244, 86, 30, 'Br', 'is-x')}
          {ball(196, 52, 11, 'H')}
          {k ? [ball(160, 114, 18, 'C'), ball(126, 93, 21, 'CH₃', 'is-block'), ball(125, 135, 21, 'CH₃', 'is-block'), ball(165, 152, 21, 'CH₃', 'is-block')]
            : [ball(192, 126, 18, 'CH₂'), ball(168, 152, 18, 'CH₂'), ball(202, 162, 18, 'CH₃')]}
          {ball(186, 86, 21, 'C', 'is-c')}
          <g className="om-note"><text x="28" y="90" className="is-mid is-bad om-big">OH⁻</text></g>
          <path className="om-ray is-hot" d={k ? 'M52 86 H84 M76 80 L84 86 L76 92' : 'M52 86 H156 M147 79 L156 86 L147 93'} />
          {k === 1 && <Cross x={96} y={70} />}
        </Scene>
      </div>
      <Prose text={SHIELD_SAY[k]} />
    </div>
  );
}

/** The cation left when chlorine goes: same drawing, no chlorine, a plus on its carbon. */
function cationOf(d) {
  const x = d.atoms.findIndex((a) => HALOGEN.test(a.el));
  const link = d.bonds.find((b) => b.a === x || b.b === x);
  const c = link.a === x ? link.b : link.a;
  const move = (i) => (i > x ? i - 1 : i);
  const atoms = d.atoms.map((a, i) => (i === c ? { ...a, q: 1 } : a)).filter((_, i) => i !== x);
  const bonds = d.bonds.filter((b) => b !== link).map((b) => ({ ...b, a: move(b.a), b: move(b.b) }));
  const xs = atoms.map((a) => a.x);
  const ys = atoms.map((a) => a.y);
  const rings = [...new Set(bonds.filter((b) => b.c).map((b) => b.c.join()))].map((s) => s.split(',').map(Number));
  return { atoms, bonds, rings, box: [Math.min(...xs) - 10, Math.min(...ys) - 24, Math.max(...xs) + 34, Math.max(...ys) + 8] };
}

function SharedCharge() {
  const { molecules } = drawingsOf(useChapter().chapterId);
  const show = (id, label) => {
    const d = cationOf(molecules[id]);
    return <Drawing d={d} label={label}>{d.rings.map(([x, y]) => <circle key={x} className="om-share" cx={x} cy={y} r="17" />)}</Drawing>;
  };
  return (
    <Pair
      items={[
        { title: 'From benzyl chloride', node: show('MOL28', 'Benzyl cation, with one ring'), say: 'One ring shares the positive charge.' },
        { title: 'From chlorodiphenylmethane', node: show('MOL78', 'Diphenylmethyl cation, with two rings'), say: 'Two rings share it, so this cation forms more easily and hydrolysis is faster.' },
      ]}
    />
  );
}

/* ── Where the negative charge lands ──────────────────────────────────── */

const SEATS = [
  { name: 'Ortho', at: [29.4, -17], say: 'The charge visits the ortho carbons. NO₂ is waiting there and spreads it further, so the reaction is easier.' },
  { name: 'Para', at: [0, 34], say: 'The charge visits the para carbon. NO₂ is waiting there and spreads it further, so the reaction is easier.' },
  { name: 'Meta', at: [29.4, 17], say: 'The charge never visits a meta carbon. NO₂ sits there with nothing to hold, so it does not help.' },
];
const VISITS = [[29.4, -17], [0, 34], [-29.4, -17]];

function NitroSeat() {
  const [k, setK] = useState(1);
  const { at, say } = SEATS[k];
  const pin = { x: at[0], y: at[1], el: 'C' };
  const nitro = { x: at[0] * 2.1, y: at[1] * 2.1, el: 'N', t: 'NO2' };
  const ring = [[0, -34], [29.4, -17], [29.4, 17], [0, 34], [-29.4, 17], [-29.4, -17]];
  const [HO, Cl] = [{ x: -26, y: -66, el: 'O', t: 'HO', rev: 1 }, { x: 26, y: -66, el: 'Cl', t: 'Cl' }];
  const top = { x: 0, y: -34, el: 'C' };
  return (
    <div className="ch-stack">
      <Switch options={SEATS.map((s) => s.name)} value={k} onChange={setK} label="Position of the nitro group" />
      <div className="om-panel">
        <Scene box="-100 -84 220 176" className="is-small" label={`The ring after OH⁻ has joined. Negative charge sits on both ortho carbons and the para carbon. The nitro group is ${SEATS[k].name.toLowerCase()}`}>
          {VISITS.map(([x, y]) => <circle key={`${x}${y}`} className={`om-visit ${x === at[0] && y === at[1] ? 'is-met' : ''}`} cx={x} cy={y} r="11" />)}
          <path className="om-bond" d={`M${ring.map((p) => p.join(' ')).join(' L')} Z`} />
          <path className="om-bond is-partial is-hot" d="M22 -9.5 V12.5 L0 25.5 L-22 12.5 V-9.5" />
          {[HO, Cl].map((a) => <BondLine key={a.t} a={top} b={a} o={1} />)}
          <BondLine a={pin} b={nitro} o={1} />
          {[HO, Cl, nitro].map((a) => <AtomLabel key={a.t} a={a} />)}
          <g className="om-note"><text x="-44" y="-20" className="is-end is-bad">δ−</text>{k !== 0 && <text x="44" y="-20" className="is-bad">δ−</text>}{k !== 1 && <text x="-8" y="58" className="is-bad">δ−</text>}</g>
        </Scene>
      </div>
      <Prose text={say} />
    </div>
  );
}

/** Which card shows which scene. Keyed by chapter, because short ids repeat from chapter to chapter. */
export const SCENES = {
  'CHEM12-CH06': {
    G02: <NitroSeat />,
    G05: <><HalideBars /><Touching /></>,
    G06: <Bottles />,
    G08: <Dichlorobenzenes />,
    G12: <RingDipoles />,
    G13: <ThreeReasons />,
    MECH03: <NitroSeat />,
    DT01: <SilverTubes />,
    DT02: <BromineTubes />,
    DT03: <Polarimeter />,
    QD01: <CarbonTouch ids={['MOL27', 'MOL28', 'MOL29', 'MOL30']} />,
    LM02: <TwoChlorines />,
    LM05: <NitroSeat />,
    LM06: <><Shield /><SharedCharge /><MethylDipoles /></>,
    T01: <><MethylDipoles /><HalideBars /></>,
    T02: <TwoChlorines />,
    T06: <Mirror />,
    T07: <SignFlip />,
    T10: <Dichlorobenzenes />,
    T11: <ChloroDipoles />,
    T12: <SameHydrogens />,
    T13: <><Shield /><SharedCharge /></>,
    // a worked example names the line each picture belongs to
    'WE08-2': <SameHydrogens />,
    'WE08-4': <TwoChlorines />,
    'WE08-5': <SharedCharge />,
    'WE08-6': <ChloroDipoles />,
  },
};
