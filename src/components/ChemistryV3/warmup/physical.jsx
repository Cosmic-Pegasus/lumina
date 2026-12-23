import React, { useState } from 'react';
import { T } from '../ChemBits';
import { Beak, Chips, Dial, F, lerp, part, Play, Txt } from './kit';

/* ── Which R ──────────────────────────────────────────────────────────── */

const GAS = [
  { p: 'atm', v: 'L', r: '0.0821', u: 'L atm K^−1 mol^−1' },
  { p: 'bar', v: 'L', r: '0.083', u: 'L bar K^−1 mol^−1' },
  { p: 'Pa', v: 'm³', r: '8.314', u: 'J K^−1 mol^−1' },
  { p: 'Pa', v: 'L', r: '8314', u: 'Pa L K^−1 mol^−1' },
];

const WhichR = () => (
  <Play
    cases={['atm and L', 'bar and L', 'Pa and m³', 'Pa and L']}
    pick="Units in the question"
    label="The pressure and volume units in the question choose the value of R"
    ms={1300}
    box="0 0 360 132"
    draw={(t, i) => {
      const g = GAS[i];
      const drop = part(t, 0, 0.55);
      const on = part(t, 0.55, 0.9);
      return (
        <>
          {[['Pressure in', g.p, 62], ['Volume in', g.v, 298]].map(([k, u, x]) => (
            <g key={k}>
              <Txt x={x} y={18} c="is-soft" s={13}>{k}</Txt>
              <rect className="wm-card" x={x - 42} y={27} width="84" height="34" rx="9" />
              <Txt x={x} y={50} s={17}>{u}</Txt>
              <path className="wm-flow" d={`M${x} 66 C${x} 98 ${x < 180 ? 80 : 280} 98 ${x < 180 ? 100 : 260} 98`} pathLength="1" strokeDasharray="1" strokeDashoffset={1 - drop} />
            </g>
          ))}
          <g opacity={on}>
            <rect className="wm-card is-hot" x="100" y="72" width="160" height="54" rx="12" />
            <Txt x={180} y={97} s={21} c="is-key">{`R = ${g.r}`}</Txt>
            <F x={180} y={117} s={13.5} c="is-soft">{g.u}</F>
          </g>
        </>
      );
    }}
    says={[
      'Pressure in atm, volume in litres: use 0.0821.',
      'Pressure in bar, volume in litres: use 0.083.',
      'Pressure in Pa, volume in m³: use 8.314.',
      'Pressure in Pa but volume still in litres: use 8314.',
    ]}
  />
);

/* ── Water, before and after a solute ─────────────────────────────────── */

const WaterPoints = () => (
  <Play
    cases={['Pure water', 'Add 1 mol of glucose per kg']}
    first={1}
    label="A temperature scale. The solute pushes the boiling point up by 0.52 K and the freezing point down by 1.86 K"
    box="0 0 360 158"
    draw={(t, i) => {
      const k = i ? part(t, 0.1, 0.9) : 0;
      const b = lerp(268, 280, k);
      const f = lerp(92, 49, k);
      return (
        <>
          <rect className="wm-band is-ice" x="14" y="62" width={f - 14} height="26" rx="6" />
          <rect className="wm-band is-water" x={f} y="62" width={b - f} height="26" />
          <rect className="wm-band is-steam" x={b} y="62" width={346 - b} height="26" rx="6" />
          <Txt x={180} y={80} s={13.5}>liquid</Txt>
          <Txt x={Math.max(31, f / 2 + 7)} y={80} s={13}>ice</Txt><Txt x={(b + 346) / 2} y={80} s={13}>steam</Txt>
          {i === 1 && <path className="wm-dash" d="M92 50 V100 M268 50 V100" />}
          <path className="wm-mark" d={`M${f} 54 V96 M${b} 54 V96`} />
          <Txt x={92} y={28} s={13} c="is-soft">Freezes</Txt><Txt x={92} y={45} s={15}>{`${(273.15 - 1.86 * k).toFixed(2)} K`}</Txt>
          <Txt x={272} y={28} s={13} c="is-soft">Boils</Txt><Txt x={272} y={45} s={15}>{`${(373.15 + 0.52 * k).toFixed(2)} K`}</Txt>
          <g opacity={i ? part(t, 0.6, 1) : 0}>
            <Txt x={70} y={122} s={14} c="is-hot">down 1.86</Txt><Txt x={274} y={122} s={14} c="is-hot">up 0.52</Txt>
            <Txt x={180} y={148} s={12.5} c="is-soft">Shifts drawn larger than life</Txt>
          </g>
        </>
      );
    }}
    says={['Pure water freezes at 273.15 K and boils at 373.15 K.', 'The freezing point drops by $K_f$ and the boiling point rises by $K_b$. The liquid range gets wider at both ends.']}
  />
);

/* ── Unit habits ──────────────────────────────────────────────────────── */

const Kelvin = () => (
  <Dial
    name="Temperature" min={0} max={100} start={27} show={(v) => `${v} °C`}
    label="Two thermometers side by side, one in Celsius and one in kelvin, rising together"
    box="0 0 360 158"
    draw={(v) => {
      const y = lerp(120, 26, v / 100);
      const col = (x, unit, val, lo, hi) => (
        <g>
          <rect className="wm-tube" x={x - 7} y="16" width="14" height="112" rx="7" />
          <rect className="wm-merc" x={x - 4} y={y} width="8" height={126 - y} rx="4" />
          <circle className="wm-merc" cx={x} cy="134" r="12" />
          <Txt x={x + 18} y={124} a="start" s={12} c="is-soft">{lo}</Txt><Txt x={x + 18} y={30} a="start" s={12} c="is-soft">{hi}</Txt>
          <Txt x={x - 18} y={y + 5} a="end" s={18} c="is-key">{val}</Txt>
          <Txt x={x + 18} y={77} a="start" s={14}>{unit}</Txt>
        </g>
      );
      return <>{col(84, '°C', v, '0', '100')}<path className="wm-dash" d={`M96 ${y} H214`} /><Txt x={166} y={y > 60 ? y - 8 : y + 18} s={13} c="is-hot">+ 273</Txt>{col(272, 'K', v + 273, '273', '373')}</>;
    }}
    says={(v) => `${v} °C is ${v + 273} K. Both columns rise by the same amount, so a temperature gap has one value in both units.`}
  />
);

const PerKilo = () => (
  <Play
    label="A beaker with 250 g of water and 3 moles is scaled up to 1000 g of water, which holds 12 moles"
    box="0 0 360 158"
    draw={(t) => {
      const k = part(t, 0.15, 0.85);
      const top = lerp(115, 34, k);
      const n = Math.round(lerp(3, 12, k));
      return (
        <>
          <Beak x={104} y={16} w={120} h={126} top={top}>
            {Array.from({ length: n }, (_, i) => <circle key={i} className="wm-dot is-b" cx={130 + (i % 3) * 34} cy={128 - Math.floor(i / 3) * 27} r="6" />)}
          </Beak>
          <path className="wm-dash" d="M104 115 H238 M104 34 H238" />
          <Txt x={244} y={120} a="start" s={14}>250 g</Txt><Txt x={244} y={39} a="start" s={14} c="is-key">1000 g</Txt>
          <Txt x={92} y={70} a="end" s={22} c="is-hot">{n}</Txt><Txt x={92} y={88} a="end" s={13} c="is-soft">mol solute</Txt>
        </>
      );
    }}
    says={['Molality means “in 1000 g of solvent”. With 3 mol in every 250 g, four layers give $\\frac{3 \\times 1000}{250} = 12\\,\\text{m}$. That is where the 1000 comes from.']}
  />
);

const SolventOnly = () => (
  <Play
    label="A 100 gram block of solution splits into 10 grams of solute and 90 grams of solvent"
    box="0 0 360 124"
    draw={(t) => {
      const k = part(t, 0.2, 0.7);
      const on = part(t, 0.6, 1);
      return (
        <>
          <rect className="wm-solute" x={36 - 14 * k} y="38" width="28" height="42" rx="5" />
          <rect className="wm-solvent" x={64 + 14 * k} y="38" width="252" height="42" rx="5" />
          <g opacity={1 - part(t, 0.1, 0.4)}><path className="wm-mark" d="M36 28 V22 H316 V28" /><Txt x={176} y={16} s={14}>100 g of solution</Txt></g>
          <g opacity={on}>
            <Txt x={36} y={28} s={14} c="is-hot">10 g</Txt><F x={36} y={102} s={15}>w_2</F><Txt x={36} y={119} s={12.5} c="is-soft">solute</Txt>
            <Txt x={204} y={28} s={14} c="is-key">90 g</Txt><F x={204} y={102} s={15}>w_1</F><Txt x={204} y={119} s={12.5} c="is-soft">solvent only</Txt>
          </g>
        </>
      );
    }}
    says={['100 g is the whole solution. Take the 10 g of solute away first. Only 90 g goes into $w_1$.']}
  />
);

const MASSES = [
  ['Urea', 'NH₂CONH₂', 60], ['Acetic acid', 'CH₃COOH', 60], ['Ethylene glycol', 'C₂H₆O₂', 62], ['Benzene', 'C₆H₆', 78],
  ['Benzoic acid', 'C₆H₅COOH', 122], ['Glucose', 'C₆H₁₂O₆', 180], ['Sucrose', 'C₁₂H₂₂O₁₁', 342],
];

/** Say the mass, then tap to turn the card. */
function MassCards() {
  const [open, setOpen] = useState([]);
  const all = open.length === MASSES.length;
  return (
    <figure className="wm">
      <div className="wm-top"><p className="wm-count">{all ? 'All seven turned' : `Say the mass, then tap. ${open.length} of 7`}</p>{open.length > 0 && <button type="button" className="wm-link" onClick={() => setOpen([])}>Hide them again</button>}{open.length === 0 && <button type="button" className="wm-link" onClick={() => setOpen(MASSES.map((m) => m[0]))}>Show all</button>}</div>
      <div className="wm-cards">
        {MASSES.map(([name, f, m]) => {
          const on = open.includes(name);
          return (
            <button key={name} type="button" aria-pressed={on} onClick={() => setOpen((o) => (on ? o.filter((x) => x !== name) : [...o, name]))}>
              <span><T>{name}</T></span>
              <strong key={on ? 'm' : 'f'}>{on ? `${m} g mol⁻¹` : f}</strong>
            </button>
          );
        })}
      </div>
    </figure>
  );
}

/* ── Quicker arithmetic ───────────────────────────────────────────────── */

const HOPS = [
  { a: 'kbar', b: 'bar', hop: 3, from: '2.5', to: '2500' },
  { a: 'bar', b: 'Pa', hop: 5, from: '2.5', to: '250000' },
  { a: 'mg', b: 'g', hop: -3, from: '2.5', to: '0.0025' },
  { a: 'mol', b: 'mmol', hop: 3, from: '2.5', to: '2500' },
];

/** The point hops one digit at a time; empty places fill with zeros. */
const PointHop = () => (
  <Play
    cases={HOPS.map((h) => `${h.a} → ${h.b}`)}
    pick="Conversion"
    label="A decimal point hopping along a row of digits"
    ms={2000}
    box="0 0 360 124"
    draw={(t, i) => {
      const { a, b, hop, from, to } = HOPS[i];
      const n = Math.abs(hop);
      const dir = Math.sign(hop);
      const W = 34;
      const digits = hop > 0 ? ['2', '5', ...Array(n - 1).fill('0')] : [...Array(n).fill('0'), '2', '5'];
      const x0 = 180 - (digits.length * W) / 2;
      const at = hop > 0 ? 1 : n + 1;
      const done = t * n;
      const pos = at + dir * done;
      const k = done % 1;
      return (
        <>
          {digits.map((d, j) => {
            const need = hop > 0 ? j > 1 && done > j - 0.6 : j < n && done > n - j - 0.4;
            const own = hop > 0 ? j < 2 : j >= n;
            return <Txt key={j} x={x0 + W * (j + 0.5)} y={78} s={30} c={own ? '' : 'is-soft'} o={own || need ? 1 : 0.12}>{d}</Txt>;
          })}
          {Array.from({ length: Math.min(n, Math.ceil(done)) }, (_, j) => {
            const p = x0 + W * (at + dir * j);
            return <path key={j} className="wm-hop" d={`M${p} 48 Q${p + (dir * W) / 2} 24 ${p + dir * W} 48`} pathLength="1" strokeDasharray="1" strokeDashoffset={Math.max(0, 1 - (done - j))} />;
          })}
          <circle className="wm-point" cx={x0 + W * pos} cy={76 - Math.sin(k * Math.PI) * 26} r="5" />
          <Txt x={180} y={112} s={15} c="is-soft">{`${from} ${a} = ${to} ${b}`}</Txt>
        </>
      );
    }}
    says={['Bigger unit to smaller unit: the point hops 3 places right.', '1 bar is 10⁵ Pa: the point hops 5 places right.', 'Smaller unit to bigger unit: the point hops 3 places left.', '1 mol is 1000 mmol: the point hops 3 places right.']}
  />
);

const SCALES = [['atm', '1'], ['bar', '1.013'], ['Pa', '1.013 × 10⁵'], ['mm Hg', '760'], ['torr', '760']];

const Barometer = () => (
  <Play
    cases={SCALES.map((s) => s[0])}
    pick="Read it in"
    label="Mercury pushed up a glass tube by the air. The height never changes, only the unit it is read in"
    ms={1200}
    box="0 0 360 158"
    draw={(t, i) => {
      const y = lerp(122, 30, i === 0 ? part(t, 0, 0.8) : 1);
      return (
        <>
          <path className="wm-merc" d={`M52 122 H168 V146 H52 Z M104 ${y} H116 V124 H104 Z`} />
          <path className="wm-glass" d="M46 108 V148 H174 V108 M102 136 V20 Q102 12 110 12 Q118 12 118 20 V136" />
          {[66, 154].map((x) => <path key={x} className="wm-push" d={`M${x} 84 V108 M${x - 5} 102 L${x} 109 L${x + 5} 102`} />)}
          <Txt x={66} y={76} s={12.5} c="is-soft">air</Txt><Txt x={154} y={76} s={12.5} c="is-soft">air</Txt>
          <path className="wm-dash" d={`M122 ${y} H206`} />
          <g opacity={part(t, 0.3, 0.8)}><Txt x={214} y={48} a="start" s={23} c="is-key">{SCALES[i][1]}</Txt><Txt x={214} y={70} a="start" s={15}>{SCALES[i][0]}</Txt></g>
        </>
      );
    }}
    says={SCALES.map(([u, v]) => `The same air, the same mercury. In ${u} you read it as ${v}.`)}
  />
);

const DiluteGrid = () => (
  <Dial
    name="Molality" min={1} max={5} start={1} show={(v) => `${v} m`}
    label="Fifty-five and a half moles of water drawn as dots, with a few solute dots beside them"
    box="0 0 360 132"
    draw={(v) => (
      <>
        {Array.from({ length: 56 }, (_, i) => {
          const [x, y] = [14 + (i % 14) * 18.5, 18 + Math.floor(i / 14) * 22];
          return i === 55 ? <path key={i} className="wm-dot" d={`M${x} ${y - 6.5} A6.5 6.5 0 0 0 ${x} ${y + 6.5} Z`} /> : <circle key={i} className="wm-dot" cx={x} cy={y} r="6.5" />;
        })}
        {Array.from({ length: v }, (_, i) => <circle key={i} className="wm-dot is-b wm-pop" cx={302 + (i % 2) * 24} cy={18 + Math.floor(i / 2) * 22} r="6.5" />)}
        <Txt x={134} y={118} s={14}>55.55 mol of water in 1 kg</Txt><Txt x={314} y={118} s={14} c="is-hot">{`${v} mol`}</Txt>
      </>
    )}
    says={(v) => `$x_2 = \\frac{${v}}{${v} + 55.55} = ${(v / (v + 55.55)).toFixed(4)}$. Each dot is one mole.`}
  />
);

const SameRatio = () => (
  <Dial
    name="Molality" min={0.5} max={3} step={0.5} start={1} show={(v) => `${v} m`}
    label="Two bars for the freezing and boiling changes, growing together"
    box="0 0 360 116"
    draw={(v) => (
      <>
        {[['ΔT_f', 1.86, 14, ''], ['ΔT_b', 0.52, 64, 'is-b']].map(([n, k, y, c]) => (
          <g key={n}>
            <Txt x={10} y={y + 21} a="start" s={15}>{n[0] + n[1]}<tspan dy="4" fontSize="11">{n[3]}</tspan></Txt>
            <rect className={`wm-bar ${c}`} x="52" y={y} width={k * v * 42} height="30" rx="5" />
            <Txt x={60 + k * v * 42} y={y + 21} a="start" s={15} c={c ? 'is-hot' : 'is-key'}>{`${(k * v).toFixed(2)} K`}</Txt>
          </g>
        ))}
      </>
    )}
    says={(v) => `${(1.86 * v).toFixed(2)} ÷ ${(0.52 * v).toFixed(2)} is always 3.58, the same as $\\frac{K_f}{K_b}$ for water. Molality cancels out.`}
  />
);

export default [
  [/^R \(atm\)/, WhichR],
  [/^Water/, WaterPoints],
  [/^Kelvin/, Kelvin],
  [/^1000 Factor/, PerKilo],
  [/^Solvent-Only/, SolventOnly],
  [/Molar Masses/, MassCards, 'instead'],
  [/powers-of-10/, PointHop],
  [/^Pressure conversion/, Barometer],
  [/^Dilute aqueous/, DiluteGrid],
  [/^Same-solution/, SameRatio],
];
