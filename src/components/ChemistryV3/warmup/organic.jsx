import React from 'react';
import { AtomLabel, BondLine, drawingsOf, useChapter } from '../organic/Molecule';
import { lerp, part, Play, Txt, F } from './kit';

/* Every structure here is drawn with the same bonds and labels as the rest of the chapter. */

const at = (x, y, t, more) => ({ x, y, t, el: /^H\d?O/.test(t) || /^OH/.test(t) ? 'O' : t === 'NC' || t === 'N' ? 'N' : t.match(/Cl|Br|Mg|Ag|Na|^F|^I|^H$|C/)?.[0] || 'C', ...more });
const Bond = ({ a, b, ...p }) => (p.opacity === 0 ? null : <BondLine a={a} b={b} o={1} {...p} />);
const Atom = ({ a, o }) => (o === 0 ? null : <AtomLabel a={a} opacity={o} />);
const away = (from, dx, dy, k) => ({ ...from, x: from.x + dx * k, y: from.y + dy * k });
const hexagon = (cx, cy, r, turn = 0) => Array.from({ length: 6 }, (_, i) => { const a = ((turn + i * 60) * Math.PI) / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });

/** A benzene ring with one corner pointing at 0° (right) or 180° (left). */
const Ring = ({ cx, cy, r = 27, lit = 0 }) => {
  const p = hexagon(cx, cy, r);
  const q = hexagon(cx, cy, r * 0.8);
  return (
    <g>
      {lit > 0 && <circle className="om-share" cx={cx} cy={cy} r={r * 0.6} opacity={lit} />}
      <path className="om-bond" d={`M${p.map((v) => v.map((n) => n.toFixed(1)).join(' ')).join('L')}Z ${[0, 2, 4].map((i) => { const [a, b] = [q[i], q[i + 1]]; return `M${lerp(a[0], b[0], 0.08).toFixed(1)} ${lerp(a[1], b[1], 0.08).toFixed(1)}L${lerp(a[0], b[0], 0.92).toFixed(1)} ${lerp(a[1], b[1], 0.92).toFixed(1)}`; }).join('')}`} />
    </g>
  );
};

/* ── Five rules ───────────────────────────────────────────────────────── */

const KohSplit = () => (
  <Play
    cases={['aq. KOH', 'alc. KOH']}
    pick="Which KOH"
    label="With aqueous KOH, OH replaces bromine. With alcoholic KOH, H and Br leave and a double bond forms"
    ms={2500}
    box="0 0 360 158"
    draw={(t, i) => {
      const go = part(t, 0.1, 0.5);
      const out = part(t, 0.35, 0.85);
      const C1 = at(112, 84, 'CH2');
      const C2 = at(184, 84, 'CH');
      const C3 = at(248, 84, 'CH3');
      const H = away(at(112, 36, 'H'), -42, -10, i ? out : 0);
      const Br = away(at(184, 36, 'Br'), 74, -16, out);
      const OH = i ? { x: lerp(18, 44, go) + 0, y: lerp(60, 26, go) } : { x: 184, y: lerp(176, 132, go) };
      return (
        <>
          <Bond a={C1} b={C2} opacity={i ? 1 - out : 1} /><Bond a={C1} b={C2} o={2} opacity={i ? out : 0} />
          <Bond a={C2} b={C3} />
          <Bond a={C1} b={H} opacity={i ? 1 - part(t, 0.4, 0.6) : 1} />
          <Bond a={C2} b={Br} opacity={1 - part(t, 0.4, 0.6)} />
          {!i && <Bond a={C2} b={at(OH.x, OH.y, 'OH')} opacity={part(t, 0.45, 0.65)} />}
          {i === 1 && <Bond a={at(OH.x - 14, OH.y, 'HO', { rev: 1, el: 'O' })} b={H} opacity={part(t, 0.75, 0.95)} />}
          {[C1, C2, C3, H].map((a, k) => <Atom key={k} a={i && out > 0.6 && k === 0 ? { ...a, t: 'CH2' } : a} />)}
          <Atom a={{ ...Br, ...(out > 0.7 && { q: -1 }) }} />
          <Atom a={i ? at(OH.x - 14, OH.y, 'HO', { rev: 1, el: 'O', ...(out < 0.3 && { q: -1 }) }) : at(OH.x, OH.y, 'OH', { el: 'O', ...(out < 0.3 && { q: -1 }) })} />
          <Txt x={318} y={78} s={14} c="is-key" o={part(t, 0.8, 1)}>{i ? 'alkene' : 'alcohol'}</Txt>
          <Txt x={318} y={96} s={13} c="is-soft" o={part(t, 0.8, 1)}>{i ? '+ water' : ''}</Txt>
        </>
      );
    }}
    says={['In water, OH⁻ goes for carbon and takes bromine’s place. Substitution.', 'In alcohol, the base pulls off the H next door. H and Br both leave, and a double bond is left. Elimination.']}
  />
);

const Cyanide = () => (
  <Play
    cases={['KCN', 'AgCN']}
    label="From KCN, carbon joins the chain. From AgCN, silver holds carbon, so nitrogen joins"
    ms={2500}
    box="0 0 360 142"
    draw={(t, i) => {
      const out = part(t, 0.15, 0.55);
      const come = part(t, 0.25, 0.8);
      const free = part(t, 0.7, 1);
      const CH3 = at(34, 84, 'CH3');
      const CH2 = at(96, 84, 'CH2');
      const Br = away(at(158, 84, 'Br'), i ? 159 : 34, -52, out);
      const x = lerp(236, 160, come);
      const first = at(x, 84, i ? 'N' : 'C', { el: i ? 'N' : 'C', ...(i && free > 0.6 && { q: 1 }) });
      const second = at(x + 46, 84, i ? 'C' : 'N', { el: i ? 'C' : 'N', ...(i && free > 0.6 && { q: -1 }) });
      const Ag = away(at(x + 92, 84, 'Ag'), 40, -52, free);
      return (
        <>
          <Bond a={CH3} b={CH2} /><Bond a={CH2} b={Br} opacity={1 - part(t, 0.2, 0.4)} />
          <Bond a={CH2} b={first} opacity={part(t, 0.65, 0.85)} /><Bond a={first} b={second} o={3} />
          {i === 1 && <><Bond a={second} b={Ag} opacity={1 - part(t, 0.7, 0.82)} /><Atom a={Ag} /></>}
          {i === 0 && <Atom a={at(318, 84, 'K', { el: 'K', q: 1 })} />}
          {[CH3, CH2, first, second].map((a, k) => <Atom key={k} a={a} />)}
          <Atom a={{ ...Br, ...(i === 0 && out > 0.7 && { q: -1 }) }} />
          <circle className="om-spot" cx={x} cy="84" r="15" opacity={0.35 + 0.65 * come} style={{ fill: 'none' }} />
          <Txt x={x + 23} y={122} s={14} c="is-key">{i ? 'N attacks' : 'C attacks'}</Txt>
        </>
      );
    }}
    says={['KCN is ionic, so CN⁻ is free. Carbon attacks and makes a cyanide, R–CN.', 'Silver grips carbon with a covalent bond. Only nitrogen is free, so you get an isocyanide, R–NC.']}
  />
);

const RATE = [[0.1, 0.4, 1], [1, 0.4, 0.06]];
const AROUND = [[[-15, 12]], [[-15, 12], [15, 12]], [[-15, 12], [15, 12], [0, -18]]];
const SpeedFlip = () => (
  <Play
    cases={['Sₙ1', 'Sₙ2'].map((s) => s.replace('ₙ', 'N'))}
    label="Speed bars for primary, secondary and tertiary halides. The order flips between SN1 and SN2"
    ms={1700}
    box="0 0 360 164"
    draw={(t, i) => (
      <>
        <Txt x={8} y={20} a="start" s={13} c="is-soft">Speed</Txt><path className="wm-guide" d="M8 104 H352" />
        {['1°', '2°', '3°'].map((n, k) => {
          const h = 88 * lerp(RATE[1 - i][k], RATE[i][k], part(t, 0.1, 0.8));
          const x = 80 + k * 110;
          return (
            <g key={n}>
              <rect className={`wm-bar ${h > 80 ? '' : 'is-dim'}`} x={x - 28} y={104 - h} width="56" height={h} rx="5" />
              {AROUND[k].map(([dx, dy], j) => <circle key={j} className="wm-ball is-b" cx={x - 20 + dx * 0.8} cy={136 + dy * 0.8} r="8" />)}
              <circle className="wm-ball" cx={x - 20} cy="136" r="9" />
              <Txt x={x + 22} y={142} s={17}>{n}</Txt>
            </g>
          );
        })}
      </>
    )}
    says={['A carbocation forms first. More carbon groups hold the plus charge better, so 3° wins.', 'OH⁻ must reach carbon from behind. More groups block the way, so 1° wins.']}
  />
);

const RACE = [['F', 139, 9, 3], ['Cl', 178, 0.42, 1.02], ['Br', 193, 0.24, 0.72], ['I', 214, 0.08, 0.45]];
const LeavingRace = () => (
  <Play
    label="Four carbon–halogen bonds. Iodide leaves first, then bromide, then chloride. Fluoride does not leave"
    ms={3200}
    box="0 0 360 158"
    draw={(t) => RACE.map(([X, pm, a, b], k) => {
      const y = 22 + k * 38;
      const go = X === 'F' ? 0 : part(t, a, b);
      const R = at(30, y, 'R', { el: 'R' });
      const x = 30 + pm * 0.36 + (300 - pm * 0.36) * go + (X === 'F' ? Math.sin(t * 40) * 2 * (1 - t) : 0);
      const h = at(x, y, X, go > 0.5 ? { q: -1 } : {});
      return (
        <g key={X}>
          <Bond a={R} b={{ ...h, x: Math.min(h.x, 30 + pm * 0.36 + 26) }} className={go > 0.02 ? 'is-partial' : ''} opacity={Math.max(0, 1 - go * 3)} />
          <Atom a={R} /><Atom a={h} />
          <Txt x={X === 'F' ? 128 : 180} y={y + 5} s={13} c="is-soft" o={X === 'F' ? part(t, 0.5, 0.8) : part(t, b - 0.08, b)}>{{ I: 'leaves first', Br: 'second', Cl: 'third', F: 'holds on' }[X]}</Txt>
        </g>
      );
    })}
    says={['The C–I bond is the longest and weakest, so I⁻ leaves first. This order is the same in $S_N1$ and $S_N2$.']}
  />
);

const Refuse = () => (
  <Play
    cases={['Chloroethane', 'Chlorobenzene']}
    pick="Send OH⁻ at"
    label="OH replaces chlorine on chloroethane but bounces off chlorobenzene"
    ms={2500}
    box="0 0 360 142"
    draw={(t, i) => {
      const go = part(t, 0.05, 0.45);
      const back = part(t, 0.45, 0.85);
      const out = i ? 0 : part(t, 0.4, 0.85);
      const C = at(186, 64, 'CH2');
      const Cl = at((i ? 230 : 258) + 66 * out, 64, 'Cl', out > 0.6 ? { q: -1 } : {});
      const ox = i ? lerp(28, 112, go) - 72 * back : lerp(28, 130, go);
      const OH = at(ox, i ? 64 - 24 * back : 64, 'HO', { el: 'O', rev: 1, ...((i || out < 0.3) && { q: -1 }) });
      return (
        <>
          {i ? <><Ring cx={164} cy={64} /><BondLine a={{ x: 191, y: 64 }} b={Cl} o={1} /><BondLine a={{ x: 194, y: 70 }} b={{ ...Cl, y: 70 }} o={1} className="is-partial is-hot" /></> : (
            <><Bond a={OH} b={C} opacity={part(t, 0.4, 0.6)} /><Bond a={C} b={Cl} opacity={1 - part(t, 0.4, 0.6)} /><Bond a={C} b={at(186, 116, 'CH3')} /><Atom a={C} /><Atom a={at(186, 116, 'CH3')} /></>
          )}
          <Atom a={OH} /><Atom a={Cl} />
          <Txt x={i ? 286 : 290} y={i ? 69 : 112} s={14} c={i ? 'is-hot' : 'is-key'} o={part(t, 0.75, 1)}>{i ? 'no change' : 'alcohol'}</Txt>
          {i === 1 && <Txt x={212} y={104} s={13} c="is-soft">partly double</Txt>}
        </>
      );
    }}
    says={['The halogen is on an sp³ carbon with a plain single bond. OH⁻ takes its place.', 'The C–Cl bond is partly double and the ring is rich in electrons. OH⁻ is turned away.']}
  />
);

/* ── Growing the chain ────────────────────────────────────────────────── */

const PlusOne = () => (
  <Play
    label="A two-carbon halide meets cyanide. The product has three carbons in a row"
    ms={2300}
    box="0 0 360 132"
    draw={(t) => {
      const out = part(t, 0.1, 0.5);
      const come = part(t, 0.25, 0.75);
      const done = part(t, 0.75, 1);
      const [a, b] = [at(40, 62, 'CH3'), at(104, 62, 'CH2')];
      const Br = away(at(168, 62, 'Br'), 150, 0, out);
      const C = at(lerp(248, 168, come), lerp(24, 62, come), 'C');
      const N = at(C.x + 46, C.y, 'N', come < 0.2 ? { q: -1 } : {});
      return (
        <>
          <Bond a={a} b={b} /><Bond a={b} b={Br} opacity={1 - part(t, 0.1, 0.3)} /><Bond a={b} b={C} opacity={part(t, 0.6, 0.8)} /><Bond a={C} b={N} o={3} />
          {[a, b, C, N].map((x, k) => <Atom key={k} a={x} />)}<Atom a={{ ...Br, y: 62 + out * 34, ...(out > 0.6 && { q: -1 }) }} />
          {[40, 104, 168].map((x, k) => <g key={x} opacity={k < 2 ? 1 : done}><circle className={`wm-count-dot ${k > 1 ? 'is-new' : ''}`} cx={x} cy="100" r="12" /><Txt x={x} y={105} s={13.5} c="on-dot">{k + 1}</Txt></g>)}
        </>
      );
    }}
    says={['Count the carbons: 2 before, 3 after. The new carbon comes from CN⁻.']}
  />
);

/** Two halides, two sodium atoms: sodium takes the halogens away and the two halves join. */
const JOINS = {
  wurtz: { l: 'et', r: 'et', X: ['Br', 'Br'], from: '2 + 2 carbons', to: 'butane, 4 carbons', say: 'Sodium takes both bromines away. The two halves join, so the chain doubles.' },
  mixed: { l: 'ph', r: 'me', X: ['Cl', 'Cl'], from: 'ring + 1 carbon', to: 'toluene', say: 'One half is a ring, the other a chain. Joined, they give an alkylbenzene.' },
  rings: { l: 'ph', r: 'ph', X: ['Cl', 'Cl'], from: 'ring + ring', to: 'biphenyl', say: 'Both halves are rings. Joined directly, they give biphenyl.' },
};
const Join = ({ kind }) => {
  const j = JOINS[kind];
  return (
    <Play
      label={`${j.from}, joined by sodium in dry ether, give ${j.to}`}
      ms={3000}
      box="0 0 360 150"
      draw={(t) => {
        const down = part(t, 0, 0.3);
        const up = part(t, 0.32, 0.6);
        const meet = part(t, 0.58, 0.88);
        const near = { et: 28, me: 22, ph: 18 };
        const A = { x: lerp(118, 180 - near[j.l], meet), y: 88, el: 'C', t: { et: 'CH2', me: 'CH3', ph: '' }[j.l] };
        const B = { x: lerp(242, 180 + near[j.r], meet), y: 88, el: 'C', t: { et: 'CH2', me: 'CH3', ph: '' }[j.r] };
        const y = 88 - 62 * up;
        const [x1, x2] = [lerp(160, 128, up), lerp(200, 222, up)];
        const [X1, X2] = [{ x: x1, y, el: j.X[0], t: j.X[0] }, { x: x2, y, el: j.X[1], t: j.X[1] }];
        const gone = 1 - part(t, 0.3, 0.42);
        const Na = [x1, x2].map((x, k) => (
          <g key={k} className="wm-na" transform={`translate(${x + lerp(0, k ? 27 : -27, Math.max(down * 0, up))} ${lerp(14, y - 24 * (1 - up), down)})`}><circle r="13" /><Txt x={0} y={5} s={13} c="on-dot">Na</Txt></g>
        ));
        return (
          <>
            {[[j.l, A, -1], [j.r, B, 1]].map(([k, p, s], n) => (
              <g key={n}>{k === 'ph' ? <Ring cx={p.x + 27 * s} cy={88} /> : <Atom a={p} />}{k === 'et' && <><Bond a={p} b={at(p.x + (s < 0 ? -62 : 66), 88, 'CH3')} /><Atom a={at(p.x + (s < 0 ? -62 : 66), 88, 'CH3')} /></>}</g>
            ))}
            <Bond a={A} b={X1} opacity={gone} /><Bond a={X2} b={B} opacity={gone} />
            <Bond a={A} b={B} opacity={part(t, 0.78, 0.95)} className="is-new" />
            <Atom a={X1} /><Atom a={X2} />{Na}
            <Txt x={180} y={142} s={14} c="is-soft" o={1 - part(t, 0.6, 0.8)}>{j.from}</Txt><Txt x={180} y={142} s={14.5} c="is-key" o={part(t, 0.8, 1)}>{j.to}</Txt>
            <Txt x={286} y={30} a="start" s={12.5} c="is-soft">dry ether</Txt>
          </>
        );
      }}
      says={[j.say]}
    />
  );
};
const Wurtz = () => <Join kind="wurtz" />;
const WurtzFittig = () => <Join kind="mixed" />;
const Fittig = () => <Join kind="rings" />;

/* ── Look before you react ────────────────────────────────────────────── */

const FOUR = [['MOL27', 'Allyl'], ['MOL28', 'Benzyl'], ['MOL29', 'Vinyl'], ['MOL30', 'Phenyl']];
const LetsGo = () => {
  const { molecules } = drawingsOf(useChapter().chapterId);
  return (
    <Play
      cases={FOUR.map((f) => f[1])}
      pick="Tug the chlorine on"
      label="Chlorine leaves allyl and benzyl chloride, but springs back on vinyl chloride and chlorobenzene"
      ms={2000}
      box="0 0 360 158"
      draw={(t, i) => {
        const d = molecules[FOUR[i][0]];
        if (!d) return null;
        const x = d.atoms.findIndex((a) => a.el === 'Cl');
        const link = d.bonds.find((b) => b.a === x || b.b === x);
        const c = link.a === x ? link.b : link.a;
        const [C, X] = [d.atoms[c], d.atoms[x]];
        const len = Math.hypot(X.x - C.x, X.y - C.y);
        const soft = i < 2;
        const pull = soft ? part(t, 0.15, 0.7) * 74 : Math.sin(part(t, 0.15, 0.75) * Math.PI * 3) * 9 * (1 - t);
        const up = i === 3;
        const Cl = { ...X, x: X.x + ((X.x - C.x) / len) * pull * (up ? 0.4 : 1), y: X.y + ((X.y - C.y) / len) * pull, ...(soft && t > 0.6 && { q: -1 }) };
        const atoms = d.atoms.map((a, k) => (k === x ? Cl : k === c && soft && t > 0.6 ? { ...a, q: 1 } : a));
        const [x0, y0, x1, y1] = d.box;
        const s = i % 2 ? 0.94 : 1.08;
        const tx = (soft ? 152 : 180) - ((x0 + x1) / 2) * s;
        const ty = (i % 2 ? 66 : 74) - ((y0 + y1) / 2) * s;
        return (
          <>
            <g transform={`translate(${tx} ${ty}) scale(${s})`}>
              <circle className={`om-spot ${soft ? '' : 'is-held'}`} cx={C.x + (C.t && C.t.length > 1 ? 7 : 0)} cy={C.y} r={C.t ? 21 : 13} />
              {d.bonds.map((b, k) => <BondLine key={k} {...b} a={atoms[b.a]} b={atoms[b.b]} opacity={b === link && soft ? 1 - part(t, 0.2, 0.55) : 1} />)}
              {atoms.map((a, k) => (a.t ? <AtomLabel key={k} a={a} /> : null))}
            </g>
            <Txt x={180} y={150} s={14.5} c={soft ? 'is-key' : 'is-hot'} o={part(t, 0.7, 0.95)}>{soft ? 'sp³ carbon: it leaves' : 'sp² carbon: it stays'}</Txt>
          </>
        );
      }}
      says={[
        'The double bond is one carbon away. Cl sits on an sp³ carbon and leaves easily.',
        'The ring is one carbon away. Cl sits on an sp³ carbon and leaves easily.',
        'Cl sits on the double-bonded carbon itself. The bond is partly double and holds.',
        'Cl sits on the ring carbon itself. The bond is partly double and holds.',
      ]}
    />
  );
};

const PhenolLock = () => (
  <Play
    cases={['Ethanol', 'Phenol']}
    pick="Add SOCl₂ to"
    label="Thionyl chloride swaps OH for Cl on ethanol. On phenol nothing changes"
    ms={2500}
    box="0 0 360 142"
    draw={(t, i) => {
      const go = part(t, 0.05, 0.45);
      const back = i ? part(t, 0.45, 0.85) : 0;
      const out = i ? 0 : part(t, 0.45, 0.85);
      const base = i ? { x: 130, y: 88 } : at(130, 88, 'CH2');
      const O = at(i ? 176 : 194, 88, 'OH', { el: 'O' });
      const Cl = at(194, lerp(40, 88, out), 'Cl');
      return (
        <>
          {i ? <Ring cx={103} cy={88} /> : <><Bond a={at(66, 88, 'CH3')} b={base} /><Atom a={at(66, 88, 'CH3')} /><Atom a={base} /></>}
          <Bond a={base} b={O} opacity={1 - out} />{i === 1 && <BondLine a={{ x: 134, y: 94 }} b={{ ...O, y: 94 }} o={1} className="is-partial is-hot" />}
          <Atom a={O} o={1 - out} />
          {!i && out > 0 && <><Bond a={base} b={Cl} opacity={part(t, 0.7, 0.9)} /><Atom a={Cl} o={part(t, 0.45, 0.6)} /></>}
          <g opacity={i ? 1 : 1 - part(t, 0.45, 0.6)} transform={`translate(${lerp(320, 236, go) + 70 * back} ${lerp(24, 48, go) - 20 * back})`}><F x={0} y={5} s={16} c="is-hot">SOCl_2</F></g>
          {!i && [['SO_2', 262], ['HCl', 316]].map(([g, x]) => <g key={g} opacity={part(t, 0.55, 0.75)}><F x={x} y={lerp(80, 34, out)} s={15}>{g}</F><path className="wm-flow" d={`M${x} ${lerp(104, 62, out)} V${lerp(90, 46, out)} M${x - 4} ${lerp(95, 51, out)} L${x} ${lerp(90, 45, out)} L${x + 4} ${lerp(95, 51, out)}`} /></g>)}
          {i === 1 && <Txt x={158} y={126} s={13} c="is-soft">partly double</Txt>}
          <Txt x={288} y={118} s={14} c={i ? 'is-hot' : 'is-key'} o={part(t, 0.8, 1)}>{i ? 'no change' : 'chloroethane'}</Txt>
        </>
      );
    }}
    says={['OH is on an sp³ carbon. SOCl₂ swaps it for Cl, and both side products float off as gases.', 'The C–O bond in phenol is partly double. SOCl₂ cannot break it.']}
  />
);

const KeepDry = () => (
  <Play
    label="One drop of water turns a Grignard reagent into ethane"
    ms={2700}
    box="0 0 360 142"
    draw={(t) => {
      const fall = part(t, 0, 0.35);
      const split = part(t, 0.42, 0.85);
      const [a, b] = [at(66, 88, 'CH3'), at(130, 88, split > 0.6 ? 'CH3' : 'CH2')];
      const Mg = at(196 + 62 * split, 88, 'MgBr', { el: 'Mg' });
      const y = lerp(-14, 56, fall);
      return (
        <>
          <Bond a={a} b={b} /><Bond a={b} b={Mg} opacity={1 - part(t, 0.4, 0.58)} />
          <Atom a={a} /><Atom a={b} /><Atom a={Mg} />
          <g opacity={1 - part(t, 0.36, 0.43)}><path className="wm-water" d={`M174 ${y - 20} Q192 ${y + 4} 174 ${y + 14} Q156 ${y + 4} 174 ${y - 20} Z`} /><F x={202} y={y + 4} a="start" s={15}>H_2O</F></g>
          <g opacity={part(t, 0.42, 0.55)}>
            <Atom a={at(lerp(166, 150, split), lerp(56, 84, split), 'H')} o={1 - part(t, 0.7, 0.85)} />
            <Atom a={at(lerp(190, 258, split), lerp(52, 50, split), 'OH', { el: 'O' })} /><Bond a={Mg} b={at(258, 50, 'OH', { el: 'O' })} opacity={part(t, 0.8, 0.95)} />
          </g>
          <Txt x={104} y={126} s={14.5} c="is-hot" o={part(t, 0.8, 1)}>just ethane</Txt>
        </>
      );
    }}
    says={['The carbon grabs an H from water at once. Your reagent is gone, so the flask and the ether must be dry.']}
  />
);

export default [
  [/^Water vs Alcohol/, KohSplit],
  [/ambident\) attacker/, Cyanide],
  [/^Speed flip/, SpeedFlip],
  [/^Leaving-group/, LeavingRace],
  [/^Aryl and vinyl/, Refuse],
  [/\+1\$ carbon/, PlusOne],
  [/^Double a symmetrical/, Wurtz],
  [/Wurtz-Fittig/, WurtzFittig],
  [/^Join two benzene/, Fittig],
  [/^Spot .*sp.*carbon/, LetsGo],
  [/^Never swap/, PhenolLock],
  [/^Keep every drop/, KeepDry],
];
