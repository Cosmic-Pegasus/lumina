/** Small parts every organic scene is built from: a frame, panels side by side, bars, dipoles, water, test tubes. */
import React, { useState } from 'react';
import { Label, Prose, T } from '../ChemBits';
import { AtomLabel, BondLine, Drawing, drawingsOf, useChapter } from './Molecule';
import { Switch } from './Pictures';

/** `own`: the scene glides by itself, frame by frame (flow.js leaves it alone). */
export const Scene = ({ box, label, className = '', style, own, children }) => (
  <svg data-own={own ? '' : undefined} className={`om-scene ${className}`} style={style} viewBox={box} role="img" aria-label={label}>{children}</svg>
);

export const Pair = ({ items, tall }) => (
  <div className={`om-pairs ${tall ? 'is-tall' : ''}`}>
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
export function Bars({ rows, unit = 'K', label }) {
  const max = Math.max(...rows.map((r) => r.value));
  return (
    <div>
      {label && <Label>{label}</Label>}
      <ul className="om-bars">
        {rows.map((r) => (
          <li key={r.name} className={r.top ? 'is-top' : ''}>
            <span><T>{r.name}</T></span>
            <i style={{ width: `${(r.value / max) * 100}%` }} aria-hidden="true" />
            <strong>{r.text || r.value}{unit && ` ${unit}`}</strong>
          </li>
        ))}
      </ul>
    </div>
  );
}

export const Cross = ({ x, y }) => <path className="om-cross" d={`M${x - 7} ${y - 7} L${x + 7} ${y + 7} M${x + 7} ${y - 7} L${x - 7} ${y + 7}`} />;

/** A dipole the way the textbook draws it: crossed tail at the positive end, head at the negative end. */
export function Dipole({ from: [x1, y1], to: [x2, y2], back }) {
  const len = Math.hypot(x2 - x1, y2 - y1);
  const turn = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI;
  return <path className={`om-dip ${back ? 'is-back' : ''}`} transform={`translate(${x1} ${y1}) rotate(${turn})`} d={`M0 0 H${len} M${len - 7} -4.5 L${len} 0 L${len - 7} 4.5 M6 -5 V5`} />;
}

export const spin = (r, deg) => [r * Math.cos((deg * Math.PI) / 180), r * Math.sin((deg * Math.PI) / 180)];
export const atom = (x, y, t) => ({ x, y, el: t, t });
export const Touching = () => (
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

export const Water = ({ x, y }) => (
  <g>
    <circle className="om-h" cx={x - 11} cy={y + 9} r="6" />
    <circle className="om-h" cx={x + 11} cy={y + 9} r="6" />
    <circle className="om-ox" cx={x} cy={y} r="11" />
  </g>
);

export const tube = (x, top, w = 36, h = 118) => `M${x - w / 2} ${top} V${top + h - w / 2} A${w / 2} ${w / 2} 0 0 0 ${x + w / 2} ${top + h - w / 2} V${top}`;
export const fill = (x, from, bottom, w = 36) => `M${x - w / 2} ${from} V${bottom - w / 2} A${w / 2} ${w / 2} 0 0 0 ${x + w / 2} ${bottom - w / 2} V${from} Z`;

/* ── Test tubes that change ───────────────────────────────────────────── */

/** What one tube holds: `tint` colours the liquid, and `solid`, `cloud`, `gas`, `mirror`, `oil` and `smell` go on top. */
function Inside({ x, look }) {
  const { tint, solid, cloud, gas, mirror, oil, smell } = look;
  return (
    <>
      <path className="om-liquid" style={tint && { fill: tint }} d={fill(x, 62, 146, 44)} />
      {cloud && <path className="om-milk" d={fill(x, 62, 146, 44)} />}
      {oil && <path className="om-oil" d={`M${x - 22} 62 H${x + 22} V80 H${x - 22} Z`} />}
      {solid && <path className="om-solid" style={{ fill: solid }} d={`M${x - 22} 114 Q${x - 11} 106 ${x} 113 T${x + 22} 112 V124 A22 22 0 0 1 ${x - 22} 124 Z`} />}
      {solid && [[-12, 84], [6, 76], [13, 96], [-5, 100]].map(([dx, y]) => <circle key={y} style={{ fill: solid }} className="om-solid" cx={x + dx} cy={y} r="2.6" />)}
      {mirror && <path className="om-silver" d={`M${x - 18.5} 66 V124 A18.5 18.5 0 0 0 ${x + 18.5} 124 V66`} />}
      {gas && [[-11, 0], [4, 1], [12, 2], [-3, 3]].map(([dx, i]) => <circle key={i} className="om-bubble" style={{ '--i': i }} cx={x + dx} cy={132} r={3 + (i % 2)} />)}
      {smell && [-9, 0, 9].map((dx) => <path key={dx} className="om-smell" d={`M${x + dx} 50 q-5 -7 0 -13 t0 -13`} />)}
    </>
  );
}

/** Tubes side by side, and the stages of the test to step through. Each tube has one look for every stage. */
export function Tubes({ tubes, stages, ask = 'Stage of the test' }) {
  const [k, setK] = useState(0);
  const gap = tubes.length > 3 ? 96 : 116;
  const w = tubes.length * gap;
  return (
    <div className="ch-stack">
      <Switch options={stages.map((s) => s.name)} value={k} onChange={setK} label={ask} />
      <div className="om-panel">
        <Scene box={`0 0 ${w} 192`} style={{ maxWidth: Math.round(w * 1.25) }} label={tubes.map((t) => `${t.name}: ${t.looks[k].word}`).join('. ')}>
          {tubes.map(({ name, looks }, i) => {
            const x = gap / 2 + i * gap;
            return (
              <g key={name}>
                {looks.map((look, j) => <g key={j} className="om-stage-of" style={{ opacity: j === k ? 1 : 0 }}><Inside x={x} look={look} /></g>)}
                <path className="om-glass" d={tube(x, 28, 44)} />
                <path className="om-glass" d={`M${x - 26} 28 H${x + 26}`} />
                <g className="om-note">
                  <text x={x} y="16" className="is-mid">{name}</text>
                  <text x={x} y="170" className={`is-mid ${looks[k].key ? 'is-key' : 'is-soft'}`}>{looks[k].word}</text>
                  {looks[k].more && <text x={x} y="186" className="is-mid is-soft">{looks[k].more}</text>}
                </g>
              </g>
            );
          })}
        </Scene>
      </div>
      <Prose text={stages[k].say} />
    </div>
  );
}

/* ── Molecules holding on to their neighbours ─────────────────────────── */

/**
 * One atom with its arms: `t` is a group, or H. An H with `to` reaches a neighbour by a hydrogen bond;
 * `takes` lists angles where a water molecule offers its own H.
 */
export function Hub({ x, y, el, plus, arms, takes = [] }) {
  const at = (r, a) => { const [dx, dy] = spin(r, a); return [x + dx, y + dy]; };
  return (
    <g>
      {takes.map((a) => {
        const [hx, hy] = at(34, a);
        const [ox, oy] = at(50, a);
        const [p, q] = at(15, a);
        const [sx, sy] = [ox + (hx > ox ? 6 : hx < ox ? -6 : 13), oy + (hy > oy ? -13 : 13)];
        return <g key={a}><path className="om-hbond" d={`M${p} ${q} L${hx} ${hy}`} /><circle className="om-h" cx={sx} cy={sy} r="5" /><circle className="om-h" cx={hx} cy={hy} r="5" /><circle className="om-ox" cx={ox} cy={oy} r="10" /></g>;
      })}
      {arms.map(({ a, t, to }) => {
        const far = t === 'H' ? 21 : 29;
        const [tx, ty] = at(far, a);
        const [nx, ny] = at(48, a);
        return (
          <g key={a}>
            <path className="om-bond" d={`M${x} ${y} L${tx} ${ty}`} />
            {to && <path className="om-hbond" d={`M${tx} ${ty} L${nx} ${ny}`} />}
            {to === 'water' && <><circle className="om-h" cx={nx + (nx < x - 2 ? -9 : 9)} cy={ny - 6} r="5" /><circle className="om-h" cx={nx + (nx < x - 2 ? -4 : 4)} cy={ny + 11} r="5" /><circle className="om-ox" cx={nx} cy={ny} r="10" /></>}
            {to && to !== 'water' && <><circle className="om-ball" cx={nx} cy={ny} r="11" /><text className="om-inball is-low" x={nx} y={ny + 4}>{to}</text></>}
            {t === 'H' ? <circle className="om-h" cx={tx} cy={ty} r="6" /> : <><circle className="om-ball is-x" cx={tx} cy={ty} r="15" /><text className="om-inball is-low" x={tx} y={ty + 3.6}>{t}</text></>}
          </g>
        );
      })}
      <circle className="om-ball is-c" cx={x} cy={y} r="13" />
      <text className="om-inball" x={x} y={y + 4.5}>{el}</text>
      {plus && <text className="om-inball is-plus" x={x + 12} y={y - 9}>+</text>}
    </g>
  );
}

/* ── A carbon and the four things on it ───────────────────────────────── */

/** `lit` marks groups that matter: two that are alike, or the hydrogens that can go. */
export function FourOn({ groups, lit = [], label }) {
  const C = atom(90, 66, 'C');
  const spots = [[90, 18], [146, 66], [90, 114], [34, 66]];
  return (
    <Scene box="-2 -14 200 160" className="is-small" label={label || `A carbon holding ${groups.join(', ')}`}>
      {lit.map((i) => { const long = groups[i].length > 3; return <circle key={i} className="om-spot" cx={spots[i][0] + (i === 3 ? -7 : groups[i] === 'H' ? 0 : long ? 13 : 7)} cy={spots[i][1]} r={groups[i] === 'H' ? 14 : long ? 28 : 22} />; })}
      {groups.map((t, i) => {
        const el = /^[A-Z][a-z]?/.exec(t)[0];
        const a = { x: spots[i][0], y: spots[i][1], el, t, ...(i === 3 && { rev: 1, t: t === 'CH3' ? 'H3C' : t === 'C2H5' ? 'H5C2' : t }) };
        return <g key={i}><BondLine a={C} b={a} o={1} /><AtomLabel a={a} /></g>;
      })}
      <AtomLabel a={C} />
    </Scene>
  );
}

/* ── Marks put on a molecule of the chapter ───────────────────────────── */

/** A molecule with a circle on each atom of `on`, a cut across each bond of `cut`, and a box wide enough for both. */
export function Marked({ id, on = [], cut = [], held = [], scale = 1.25, label }) {
  const d = drawingsOf(useChapter().chapterId).molecules[id];
  if (!d) return null;
  const spot = (i, cls) => { const a = d.atoms[i]; return <circle key={`${cls}${i}`} className={`om-spot ${cls}`} cx={a.x + (a.t?.length > 1 ? (a.rev ? -7 : 7) : 0)} cy={a.y} r={a.t ? (a.t.length > 1 ? 21 : 14) : 12} />; };
  const b = d.box;
  return (
    <Drawing d={d} box={[b[0] - 12, b[1] - 12, b[2] + 12, b[3] + 12]} scale={scale} label={label}>
      {held.map((i) => spot(i, 'is-held'))}
      {on.map((i) => spot(i, ''))}
      {cut.map(([i, j]) => {
        const [p, q] = [d.atoms[i], d.atoms[j]];
        const [mx, my] = [(p.x + q.x) / 2, (p.y + q.y) / 2];
        const flat = Math.abs(p.x - q.x) > Math.abs(p.y - q.y);
        return <path key={`${i}${j}`} className="om-cut" d={flat ? `M${mx + 5} ${my - 15} L${mx - 5} ${my + 15}` : `M${mx - 15} ${my + 5} L${mx + 15} ${my - 5}`} />;
      })}
    </Drawing>
  );
}

/** A ring whose own electrons, or those of its neighbour, are shared or are not. */
export const Shared = ({ id, on = [], ring, label }) => {
  const d = drawingsOf(useChapter().chapterId).molecules[id];
  if (!d) return null;
  const c = d.bonds.find((b) => b.c)?.c;
  return (
    <Drawing d={d} box={[d.box[0] - 10, d.box[1] - 14, d.box[2] + 14, d.box[3] + 6]} scale={1.3} label={label}>
      {ring && c && <circle className="om-share" cx={c[0]} cy={c[1]} r="18" />}
      {on.map((i) => <circle key={i} className="om-spot" cx={d.atoms[i].x + (d.atoms[i].t?.length > 1 ? 7 : 0)} cy={d.atoms[i].y} r="20" />)}
    </Drawing>
  );
};

/** The catalyst AlCl₃ caught by a lone pair of the molecule, so none is left to do its job. */
export function CaughtCatalyst({ id, at, say }) {
  const d = drawingsOf(useChapter().chapterId).molecules[id];
  if (!d) return null;
  const a = d.atoms[at];
  const al = { x: a.x + (a.x > 20 ? 0 : 84), y: a.x > 20 ? a.y - 52 : a.y, el: 'Al', t: 'AlCl3' };
  return (
    <figure className="om-panel om-fig">
      <Drawing d={d} box={[Math.min(d.box[0], -60), Math.min(d.box[1], al.y - 26), Math.max(d.box[2], al.x + 62), d.box[3] + 4]} scale={1.3} label="AlCl₃ bonded to the molecule instead of helping the reaction">
        <circle className="om-spot" cx={al.x + 18} cy={al.y} r="31" />
        <BondLine a={a} b={al} o={1} className="is-hot" />
        <AtomLabel a={al} />
        <g className="om-note"><text x={a.x + 12} y={a.y - 15} className="is-bad">+</text><text x={al.x + 44} y={al.y - 15} className="is-bad">−</text></g>
      </Drawing>
      <Prose text={say} className="is-soft" />
    </figure>
  );
}
