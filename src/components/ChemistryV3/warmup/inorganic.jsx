import React from 'react';
import { Beak, Bubbles, Dial, F, lerp, part, Play, Txt } from './kit';

/* ── Electrons in boxes ───────────────────────────────────────────────── */

const Up = ({ x, y, down, o = 1, c = '' }) => <path className={`wm-spin ${c}`} opacity={o} d={down ? `M${x} ${y - 9} V${y + 9} M${x - 4} ${y + 4} L${x} ${y + 9} L${x + 4} ${y + 4}` : `M${x} ${y + 9} V${y - 9} M${x - 4} ${y - 4} L${x} ${y - 9} L${x + 4} ${y - 4}`} />;
const Box = ({ x, y, n = 1, lit = [], s = 34 }) => Array.from({ length: n }, (_, i) => <rect key={i} className={`wm-box ${lit.includes(i) ? 'is-lit' : ''}`} x={x + i * s} y={y} width={s} height={s} />);
/** Where each of n electrons sits in five boxes: singles first, then pairs. */
const seats = (n, x = 20, y = 54, s = 34) => Array.from({ length: n }, (_, i) => {
  const b = i % 5;
  const pair = n > 5 + b;
  return { x: x + b * s + (i > 4 ? s * 0.67 : pair ? s * 0.33 : s / 2), y: y + s / 2, down: i > 4 };
});
const Rooms = ({ empty }) => (
  <>
    <Box x={20} y={54} n={5} /><Box x={214} y={54} lit={empty ? [0] : []} />
    <Txt x={105} y={108} s={13} c="is-soft">3d</Txt><Txt x={231} y={108} s={13} c="is-soft">4s</Txt>
  </>
);

const IRON = ['Fe', 'Fe^2+', 'Fe^3+'];
const FourSFirst = () => (
  <Play
    cases={['Fe', 'Fe²⁺', 'Fe³⁺']}
    pick="Iron"
    first={1}
    label="Electron boxes for iron. The two 4s electrons leave first, then one 3d electron"
    box="0 0 360 122"
    draw={(t, i) => {
      const go = part(t, 0.1, 0.8);
      const d6 = seats(6);
      const d5 = seats(5);
      const s = [{ x: 225, y: 71 }, { x: 237, y: 71, down: true }];
      const s2 = i === 0 ? 0 : i === 1 ? go : 1;
      const d1 = i === 2 ? go : 0;
      return (
        <>
          <F x={20} y={30} a="start" s={18} c="is-key">{IRON[i]}</F>
          <F x={340} y={30} a="end" s={15}>{['3d⁶ 4s²', '3d⁶', '3d⁵'][i]}</F>
          <Rooms empty={s2 > 0.9} />
          {d6.slice(0, 5).map((e, k) => <Up key={k} x={k ? e.x : lerp(e.x, d5[0].x, d1)} y={e.y} />)}
          <Up x={lerp(d6[5].x, 318, d1)} y={71 - Math.sin(d1 * Math.PI) * 44} down c={d1 ? 'is-hot' : ''} />
          {(i < 2) && s.map((e, k) => <Up key={k} x={lerp(e.x, 300 + k * 16, s2)} y={e.y} down={e.down} c={i ? 'is-hot' : ''} />)}
          {i > 0 && <Txt x={310} y={108} s={13} c="is-hot">{i === 1 ? '2 leave' : '1 more leaves'}</Txt>}
        </>
      );
    }}
    says={['Iron has six 3d electrons and two 4s electrons.', 'The two 4s electrons leave first. All six 3d electrons stay, so it is 3d⁶.', 'Now 4s is empty, so the next one comes from the 3d pair. One electron in each box: 3d⁵.']}
  />
);

const HOPPERS = [{ n: 'Cr', a: 4, end: '3d⁵ 4s¹', wrong: '3d⁴ 4s²' }, { n: 'Cu', a: 9, end: '3d¹⁰ 4s¹', wrong: '3d⁹ 4s²' }];
const HalfFull = () => (
  <Play
    cases={['Chromium', 'Copper']}
    pick="Element"
    label="One electron hops from 4s into the gap in 3d"
    ms={2200}
    box="0 0 360 122"
    draw={(t, i) => {
      const h = HOPPERS[i];
      const k = part(t, 0.3, 0.85);
      const now = seats(h.a);
      const end = seats(h.a + 1);
      const to = end[h.a];
      return (
        <>
          <Txt x={20} y={30} a="start" s={18} c="is-key">{h.n}</Txt>
          <Txt x={340} y={30} a="end" s={15} o={1 - part(k, 0, 0.45)}>{`expected ${h.wrong}`}</Txt><Txt x={340} y={30} a="end" s={15} c="is-key" o={part(k, 0.55, 1)}>{`real ${h.end}`}</Txt>
          <Rooms />
          {now.map((e, j) => <Up key={j} x={lerp(e.x, end[j].x, k)} y={e.y} down={e.down} />)}
          <Up x={lerp(225, 231, k)} y={71} />
          <Up x={lerp(237, to.x, k)} y={71 - Math.sin(k * Math.PI) * 26} down={i === 1 || k < 0.5} c="is-hot" />
          <Txt x={300} y={76} s={13.5} c="is-key" o={part(t, 0.8, 1)}>{i ? 'full' : 'half full'}</Txt>
        </>
      );
    }}
    says={['One 4s electron moves over, so every 3d box has exactly one. Half full is extra stable.', 'One 4s electron moves over and fills the last gap. Completely full is extra stable.']}
  />
);

const TESTED = [['Cu', 'Cu^2+', 9], ['Ag', 'Ag^2+', 9], ['Zn', 'Zn^2+', 10], ['Cd', 'Cd^2+', 10], ['Hg', 'Hg^2+', 10]];
const GapTest = () => (
  <Play
    cases={TESTED.map((x) => x[0])}
    pick="Test an element"
    label="Five d boxes. A gap means a transition element"
    ms={1500}
    box="0 0 360 112"
    draw={(t, i) => {
      const [, ion, n] = TESTED[i];
      const list = seats(n, 92, 42);
      const on = part(t, 0.75, 1);
      return (
        <>
          <F x={20} y={66} a="start" s={20} c="is-key">{ion}</F>
          <Box x={92} y={42} n={5} lit={n === 9 && on > 0.5 ? [4] : []} />
          {list.map((e, k) => <Up key={k} {...e} o={part(t, k * 0.065, k * 0.065 + 0.1)} />)}
          <g opacity={on}><Txt x={276} y={57} a="start" s={15} c={n === 9 ? 'is-good' : 'is-hot'}>{n === 9 ? 'Has a gap' : 'No gap'}</Txt><Txt x={276} y={76} a="start" s={14} c="is-soft">{n === 9 ? 'passes' : 'fails'}</Txt></g>
          <F x={177} y={98} s={13} c="is-soft">{`d electrons: ${n}`}</F>
        </>
      );
    }}
    says={['Cu²⁺ has nine d electrons. One box is not full, so copper is a transition element.', 'Ag²⁺ also has nine, so silver passes too.', 'Zn²⁺ has ten, and so does the atom. Never a gap, so zinc fails.', 'Cadmium has ten d electrons in both atom and ion. It fails.', 'Mercury has ten d electrons in both atom and ion. It fails.']}
  />
);

const WET = [
  ['Sc^3+', 'clear', 'colourless'], ['Ti^3+', 'titanium', 'purple'], ['V^3+', 'vanadium', 'green'], ['Cr^3+', 'violet', 'violet'], ['Mn^3+', 'violet', 'violet'], ['Mn^2+', 'pink', 'pink'],
  ['Fe^2+', 'nickel', 'green'], ['Co^2+', 'cobalt', 'pink'], ['Ni^2+', 'nickel', 'green'], ['Cu^2+', 'blue', 'blue'], ['Zn^2+', 'clear', 'colourless'],
];
const alone = (n) => (n <= 5 ? n : 10 - n);
const word = (n) => ['no', 'one', 'two', 'three', 'four', 'five'][n];

const ColourMagnet = () => (
  <Dial
    name="d electrons" min={0} max={10} start={9} show={(v) => `d${[...String(v)].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]).join('')}`}
    label="A test tube hung beside a magnet. It swings towards the magnet when the ion has single electrons"
    box="0 0 360 158"
    draw={(v) => {
      const [ion, hue] = WET[v];
      const n = alone(v);
      return (
        <>
          <path className="wm-mark" d="M70 10 H150" />
          <g className="wm-swing" style={{ transform: `rotate(${-n * 4.4}deg)`, transformOrigin: '110px 10px' }}>
            <path className="wm-glass" d="M110 10 V34" />
            <path className={`wm-hue hue-${hue}`} d="M95 62 H125 V113 A15 15 0 0 1 95 113 Z" />
            <path className="wm-glass" d="M91 34 H129 M95 34 V113 A15 15 0 0 0 125 113 V34" />
          </g>
          <path className="wm-magnet" d="M232 74 H210 V54 H232 A35 35 0 0 1 232 124 H210 V104 H232 A15 15 0 0 0 232 74 Z" />
          <path className="wm-pole" d="M210 54 H222 V74 H210 Z M210 104 H222 V124 H210 Z" />
          {n > 0 && [0, 1, 2].slice(0, Math.ceil(n / 2)).map((k) => <path key={k} className="wm-dash" d={`M200 ${64 + k * 25} H${176 - k * 0}`} />)}
          <F x={318} y={70} s={20} c="is-key">{ion}</F>
          <Txt x={318} y={92} s={13} c="is-soft">{`${n} single`}</Txt>
          <Txt x={110} y={152} s={13} c="is-soft">{WET[v][2]}</Txt>
        </>
      );
    }}
    says={(v) => (alone(v) ? `With ${word(alone(v))} single electron${alone(v) > 1 ? 's' : ''} the ion is coloured in water, and the magnet pulls it.` : `${v ? 'Every electron is paired' : 'There are no d electrons'}, so there is no colour and no pull.`)}
  />
);

/* ── Numbers to know ──────────────────────────────────────────────────── */

const MU = [0, 1.73, 2.84, 3.87, 4.9, 5.92];
const Moment = () => (
  <Dial
    name="Single electrons" min={1} max={5} start={3} show={(v) => String(v)}
    label="Electron boxes and a needle showing the magnetic moment"
    box="0 0 360 132"
    draw={(v) => {
      const a = -90 + (MU[v] / 6) * 180;
      return (
        <>
          <Box x={14} y={46} n={5} s={30} />
          {Array.from({ length: v }, (_, i) => <g key={i} className="wm-pop"><Up x={29 + i * 30} y={61} /></g>)}
          <path className="wm-guide" d="M196 108 A74 74 0 0 1 344 108" />
          {[0, 1, 2, 3, 4, 5, 6].map((m) => { const r = ((m / 6) * 180 * Math.PI) / 180; return <Txt key={m} x={270 - Math.cos(r) * 60} y={112 - Math.sin(r) * 60} s={11.5} c="is-soft">{m}</Txt>; })}
          <path className="wm-needle" style={{ transform: `rotate(${a}deg)`, transformOrigin: '270px 108px' }} d="M266 108 L270 62 L274 108 Z" />
          <circle className="wm-hub" cx="270" cy="108" r="5" />
          <Txt x={89} y={110} s={20} c="is-key">{`${MU[v].toFixed(2)} BM`}</Txt>
        </>
      );
    }}
    says={(v) => `$\\sqrt{${v} \\times ${v + 2}} = ${MU[v].toFixed(2)}$. It is always a little more than the number of single electrons, so ${v} gives “${v} point something”.`}
  />
);

const AcidTest = () => (
  <Play
    label="Zinc and copper dropped into dilute acid. Zinc fizzes, copper does nothing"
    ms={3600}
    box="0 0 360 158"
    draw={(t) => {
      const drop = part(t, 0, 0.2);
      const f = Math.max(0, (t - 0.2) / 0.8);
      return [['Zn', '−0.76 V', 34, 1], ['Cu', '+0.34 V', 206, 0]].map(([m, e, x, fizz]) => (
        <g key={m}>
          <Beak x={x} y={26} w={120} h={100} top={54}>
            <rect className={fizz ? 'wm-zinc' : 'wm-copper'} x={x + 46} y={lerp(-30, 60, drop)} width="28" height="54" rx="3" />
            {fizz ? <Bubbles t={f} x={x + 34} w={52} from={112} to={58} n={14} /> : null}
          </Beak>
          <Txt x={x + 60} y={lerp(-4, 92, drop)} s={14} c="is-dark">{m}</Txt>
          <Txt x={x + 60} y={146} s={14} c={fizz ? '' : 'is-key'}>{`E° = ${e}`}</Txt>
          <Txt x={x + 60} y={18} s={13} c={fizz ? 'is-good' : 'is-hot'} o={part(t, 0.35, 0.55)}>{fizz ? 'H₂ bubbles off' : 'nothing happens'}</Txt>
        </g>
      ));
    }}
    says={['A negative E° pushes H₂ out of acid. Copper is the only 3d metal here with a positive E°, so dilute acid leaves it alone.']}
  />
);

const HEAT = [['Sc', 326], ['Ti', 473], ['V', 515], ['Cr', 397], ['Mn', 281], ['Fe', 416], ['Co', 425], ['Ni', 430], ['Cu', 339], ['Zn', 126]];
const WHICH = [2, 4, 9];
const AtomBars = () => (
  <Play
    cases={['Highest', 'Dip', 'Lowest']}
    pick="Find it"
    label="Bars for the atomisation enthalpy of the ten 3d metals"
    ms={1500}
    box="0 0 360 152"
    draw={(t, i) => HEAT.map(([m, h], k) => {
      const g = i === 0 ? part(t, k * 0.05, 0.45 + k * 0.05) : 1;
      const on = k === WHICH[i];
      const x = 10 + k * 34.5;
      return (
        <g key={m}>
          <rect className={`wm-bar ${on && t > 0.5 ? '' : 'is-dim'}`} x={x} y={126 - h * 0.2 * g} width="27" height={h * 0.2 * g} rx="4" />
          <Txt x={x + 13.5} y={144} s={13} c={on ? '' : 'is-soft'}>{m}</Txt>
          {on && <Txt x={x + 13.5} y={118 - h * 0.2} s={14} c="is-key" o={part(t, 0.6, 0.95)}>{h}</Txt>}
        </g>
      );
    })}
    says={['Vanadium is highest, 515 kJ mol⁻¹. Many single electrons make strong metal bonds.', 'Manganese dips to 281. Its half-full 3d⁵ holds its electrons back from bonding.', 'Zinc is lowest, 126. Its d electrons are all paired, so they bond least.']}
  />
);

const TwinAtoms = () => (
  <Play
    label="A zirconium atom and a hafnium atom slide together and turn out to be the same size"
    ms={2200}
    box="0 0 360 150"
    draw={(t) => {
      const k = part(t, 0.25, 0.8);
      return (
        <>
          <circle className="wm-atom" cx={lerp(100, 180, k)} cy="66" r="56" />
          <circle className="wm-atom is-b" cx={lerp(260, 180, k)} cy="66" r="55.6" />
          <Txt x={lerp(100, 158, k)} y={72} s={19}>Zr</Txt><Txt x={lerp(260, 202, k)} y={72} s={19}>Hf</Txt>
          <Txt x={lerp(100, 66, k)} y={143} s={14}>Zr, 160 pm</Txt><Txt x={lerp(260, 294, k)} y={143} s={14}>Hf, 159 pm</Txt>
        </>
      );
    }}
    says={['Hf has one more shell, so it should be bigger. The poorly shielding 4f electrons let the nucleus pull everything in, and the two end up almost equal.']}
  />
);

/* ── Medium, colour, oxides ───────────────────────────────────────────── */

const flask = (x) => `M${x + 34} 26 V56 L${x + 6} 118 Q${x} 134 ${x + 16} 134 H${x + 84} Q${x + 100} 134 ${x + 94} 118 L${x + 66} 56 V26`;
const PhSwitch = () => (
  <Play
    cases={['Add acid', 'Add alkali']}
    label="A flask of chromate turns orange with acid and yellow with alkali"
    ms={2400}
    box="0 0 360 150"
    draw={(t, i) => {
      const k = part(t, 0.45, 0.95);
      const y = lerp(12, 74, part(t, 0, 0.45));
      const L = (hue, o) => <path className={`wm-hue hue-${hue}`} opacity={o} d="M148.500 80 L133 118 Q127 134 143 134 H211 Q227 134 221 118 L205.500 80 Z" />;
      return (
        <>
          {L(i ? 'dichromate' : 'chromate', 1)}{L(i ? 'chromate' : 'dichromate', k)}
          <path className="wm-glass" d={flask(127)} />
          {t < 0.46 && <path className="wm-drop" d={`M177 ${y - 9} Q184 ${y + 2} 177 ${y + 5} Q170 ${y + 2} 177 ${y - 9} Z`} />}
          <F x={98} y={22} a="end" s={16} c="is-hot">{i ? 'OH^−' : 'H^+'}</F><path className="wm-flow" d="M106 17 H162" />
          <F x={60} y={92} s={17} o={i ? k : 1 - k * 0.65}>CrO_4^2−</F><Txt x={60} y={112} s={13} c="is-soft">yellow</Txt>
          <F x={298} y={92} s={17} o={i ? 1 - k * 0.65 : k * 0.65 + 0.35}>Cr_2O_7^2−</F><Txt x={298} y={112} s={13} c="is-soft">orange</Txt>
        </>
      );
    }}
    says={['H⁺ joins two yellow chromates into one orange dichromate. Chromium stays +6.', 'OH⁻ takes the H⁺ away, and orange splits back to yellow. Chromium is still +6.']}
  />
);

const Router = () => (
  <Play
    cases={['In acid', 'Neutral or faintly alkaline']}
    label="Purple permanganate takes in electrons. In acid it goes colourless, in neutral solution a brown solid forms"
    ms={2600}
    box="0 0 360 158"
    draw={(t, i) => {
      const n = i ? 3 : 5;
      const k = part(t, 0.5, 0.95);
      return (
        <>
          <Beak x={120} y={20} w={120} h={106} top={42} hue="clear">
            <path className="wm-hue hue-permanganate" opacity={1 - k} d="M120 42 H240 V116 Q240 126 230 126 H130 Q120 126 120 116 Z" />
            {i === 1 && <path className="wm-hue hue-brown" opacity={k} d="M121 112 Q140 100 160 108 T200 106 T239 112 V116 Q239 125 230 125 H130 Q121 125 121 116 Z" />}
            {i === 1 && [0, 1, 2, 3, 4, 5, 6].map((j) => <circle key={j} className="wm-hue hue-brown" opacity={k * (1 - part(t, 0.85, 1))} cx={134 + j * 15} cy={lerp(50 + (j % 3) * 10, 106, part(t, 0.5, 0.9))} r="3.5" />)}
          </Beak>
          {Array.from({ length: n }, (_, j) => {
            const q = part(t, j * 0.08, j * 0.08 + 0.35);
            return <g key={j} opacity={1 - part(t, j * 0.08 + 0.3, j * 0.08 + 0.4)} transform={`translate(${lerp(22 + (j % 3) * 24, 160 + j * 8, q)} ${lerp(52 + Math.floor(j / 3) * 24, 78, q)})`}><circle className="wm-e" r="9" /><path className="wm-minus" d="M-4 0 H4" /></g>;
          })}
          <Txt x={48} y={28} s={14} c="is-hot">{`takes ${n} e⁻`}</Txt>
          <F x={300} y={62} s={16} o={1 - k * 0.6}>MnO_4^−</F><path className="wm-flow" d="M300 72 V90 M295 85 L300 91 L305 85" /><F x={300} y={112} s={17} c="is-key" o={k}>{i ? 'MnO_2' : 'Mn^2+'}</F>
          <Txt x={180} y={148} s={14} o={k}>{i ? 'brown solid' : 'colourless'}</Txt>
        </>
      );
    }}
    says={['Mn falls from +7 to +2. The purple fades to colourless, and I⁻ becomes I₂.', 'Mn falls from +7 only to +4. A brown solid settles, and I⁻ becomes IO₃⁻.']}
  />
);

const WrongAcid = () => (
  <Play
    cases={['With dilute H₂SO₄', 'With HCl']}
    label="Permanganate in sulphuric acid stays quiet. In hydrochloric acid it gives off green chlorine gas"
    ms={3400}
    box="0 0 360 150"
    draw={(t, i) => {
      const fade = i ? part(t, 0.15, 1) * 0.75 : 0;
      return (
        <>
          <Beak x={120} y={34} w={120} h={100} top={62} hue="clear">
            <path className="wm-hue hue-permanganate" opacity={1 - fade} d="M120 62 H240 V124 Q240 134 230 134 H130 Q120 134 120 124 Z" />
            {i === 1 && <Bubbles t={t} x={132} w={96} from={126} to={8} n={16} c="is-chlorine" />}
          </Beak>
          {i === 1 && <F x={278} y={36} s={17} c="is-chlorine-t" o={part(t, 0.2, 0.5)}>Cl_2 gas</F>}
          <Txt x={58} y={88} s={14} c={i ? 'is-hot' : 'is-good'}>{i ? 'Purple used up' : 'Purple is saved'}</Txt>
          <Txt x={58} y={106} s={13} c="is-soft">{i ? 'on the acid' : 'for the sample'}</Txt>
        </>
      );
    }}
    says={['Dilute H₂SO₄ does not react with KMnO₄, so every drop of purple goes to the sample.', 'KMnO₄ attacks HCl and makes Cl₂. Extra KMnO₄ is used up, so your reading is wrong.']}
  />
);

const OXIDES = [['MnO', '+2', 0.08, 'basic'], ['Cr_2O_3', '+3', 0.44, 'amphoteric'], ['V_2O_5', '+5', 0.6, 'amphoteric'], ['Mn_2O_7', '+7', 0.92, 'acidic']];
const OxideSlide = () => (
  <Play
    cases={['MnO', 'Cr₂O₃', 'V₂O₅', 'Mn₂O₇']}
    pick="Oxide"
    label="A strip from basic to acidic. The marker moves right as the metal's charge rises"
    ms={1100}
    box="0 0 360 124"
    draw={(t, i) => {
      const x = 24 + 312 * lerp(i ? OXIDES[i - 1][2] : 0.08, OXIDES[i][2], part(t, 0, 0.8));
      return (
        <>
          <defs><linearGradient id="wm-litmus"><stop offset="0" stopColor="#4d7fd0" /><stop offset="0.5" stopColor="#8a6bb0" /><stop offset="1" stopColor="#d8504f" /></linearGradient></defs>
          <rect x="24" y="72" width="312" height="16" rx="8" fill="url(#wm-litmus)" />
          <Txt x={24} y={110} a="start" s={13} c="is-soft">basic</Txt><Txt x={180} y={110} s={13} c="is-soft">amphoteric</Txt><Txt x={336} y={110} a="end" s={13} c="is-soft">acidic</Txt>
          <path className="wm-pin" d={`M${x} 70 L${x - 7} 58 H${x + 7} Z`} />
          <F x={Math.min(306, Math.max(54, x))} y={28} s={19} c="is-key">{OXIDES[i][0]}</F><Txt x={Math.min(306, Math.max(54, x))} y={49} s={14}>{`metal ${OXIDES[i][1]}`}</Txt>
        </>
      );
    }}
    says={['Mn is only +2. The oxide is ionic and basic.', 'Cr is +3. It reacts with both acids and bases, so it is amphoteric.', 'V is +5. Still amphoteric, and closer to the acidic side.', 'Mn is +7. The oxide is covalent, a green oil, and clearly acidic.']}
  />
);

export default [
  [/kick out/, FourSFirst],
  [/break the normal filling/, HalfFull],
  [/^Transition metal rule/, GapTest],
  [/^Colour and magnet/, ColourMagnet],
  [/^Spin-only/, Moment],
  [/^Only positive/, AcidTest],
  [/^Atomisation/, AtomBars],
  [/^Lanthanoid contraction/, TwinAtoms],
  [/^Chromate/, PhSwitch],
  [/medium router/, Router],
  [/^Never acidify/, WrongAcid],
  [/^Oxide acid-base/, OxideSlide],
];
