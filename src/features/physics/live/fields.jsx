/** Moving pictures about fields, flux and dipoles. */
import React, { useMemo, useRef, useState } from 'react';
import { Arrow, Ball, C, Dash, Flow, Pick, Say, Scene, Slider, clamp, sci, useClock, useDial } from './kit';

const rad = (d) => (d * Math.PI) / 180;

/* ── Field lines ──────────────────────────────────────────────────────── */

const KINDS = {
  plus: [[180, 110, 1]],
  minus: [[180, 110, -1]],
  dipole: [[120, 110, -1], [240, 110, 1]],
  two: [[120, 110, 1], [240, 110, 1]],
};
const SAYS = {
  plus: 'Lines leave a positive charge.',
  minus: 'Lines end on a negative charge.',
  dipole: 'Lines start on + and end on −. They never cross.',
  two: 'Lines push apart. In the middle the field is zero.',
};
/** Follow the field from every positive charge; a lone negative charge is the same picture run backwards. */
function trace(kind) {
  const qs = KINDS[kind];
  const back = !qs.some((q) => q[2] > 0);
  const out = [];
  qs.filter((q) => back || q[2] > 0).forEach(([cx, cy]) => {
    for (let k = 0; k < 14; k += 1) {
      const a = ((k + 0.5) / 14) * 2 * Math.PI;
      let [x, y] = [cx + 13 * Math.cos(a), cy + 13 * Math.sin(a)];
      const pts = [[x, y]];
      for (let i = 0; i < 260; i += 1) {
        let [ex, ey] = [0, 0];
        for (const [qx, qy, q] of qs) {
          const r3 = Math.hypot(x - qx, y - qy) ** 3;
          ex += (q * (x - qx)) / r3;
          ey += (q * (y - qy)) / r3;
        }
        const m = Math.hypot(ex, ey) || 1;
        const s = (back ? -3 : 3) / m;
        x += ex * s;
        y += ey * s;
        if (x < 6 || x > 354 || y < 6 || y > 214) break;
        pts.push([x, y]);
        if (!back && qs.some((q) => q[2] < 0 && Math.hypot(x - q[0], y - q[1]) < 13)) break;
      }
      if (pts.length > 3) out.push(back ? pts.reverse() : pts);
    }
  });
  return out.map((p) => ({ d: `M${p.filter((_, i) => i % 3 === 0 || i === p.length - 1).map((q) => q.map((v) => v.toFixed(1)).join(',')).join('L')}`, len: p.length * 3 }));
}

export function Lines({ kind: start = 'plus' }) {
  const ref = useRef(null);
  const first = start === 'dipole' ? 'dipole' : 'plus';
  const [kind, set] = useState(first);
  const lines = useMemo(() => trace(kind), [kind]);
  return (
    <Scene
      ref={ref} h={220} label={SAYS[kind]}
      controls={<Pick label="Charges" value={kind} options={[['plus', '+'], ['minus', '−'], ['dipole', '− and +'], ['two', '+ and +']]} onChange={set} />}
      note={SAYS[kind]}
    >
      <g key={kind} className="pl-in">{lines.map((l, i) => <Flow key={i} d={l.d} len={l.len} i={i} />)}</g>
      {KINDS[kind].map(([x, y, q], i) => <Ball key={i} x={x} y={y} s={q} r={14} />)}
      {kind === 'dipole' && <><Arrow x={146} y={110} dx={68} dy={0} c={C.ink} w={3} /><Say x={180} y={100} math size={16} c={C.ink}>p</Say></>}
    </Scene>
  );
}

/* ── The dipole's own field ───────────────────────────────────────────── */

export function Dipole({ kind = 'axial' }) {
  const ref = useRef(null);
  const side = kind === 'equator';
  const [r, set] = useDial(ref, 3, side ? [1, 5] : [1.6, 6]);
  const near = side ? 1 / (r * r + 1) : 1 / (r - 1) ** 2;
  const far = side ? near : 1 / (r + 1) ** 2;
  const net = side ? 2 / (r * r + 1) ** 1.5 : near - far;
  const short = 4 / r ** 3;
  const low = Math.round((1 - short / net) * 100);
  const slider = <Slider label={side ? 'Distance r above O' : 'Distance r from O'} value={r} min={side ? 1 : 1.6} max={side ? 5 : 6} step={0.1} show={`${r.toFixed(1)} a`} onChange={set} />;
  if (side) {
    const [ox, oy, u] = [180, 196, 30];
    const py = oy - r * u;
    const h = Math.hypot(1, r);
    const [vx, vy] = [(-1 / h) * 56, (-r / h) * 56];
    return (
      <Scene
        ref={ref} h={236} label={`On the equator at ${r.toFixed(1)} a the net field points opposite to p`} controls={slider}
        read={[`\\fld{E}_{+q}=\\fld{E}_{-q}=${sci(near)}\\,\\frac{kq}{a^2}`, `\\fld{E}_{\\text{eq}}=${sci(net)}\\,\\frac{kq}{a^2}\\ \\ \\text{opposite to}\\ \\vec{p}`]}
        note="The upright parts cancel. The sideways parts add."
      >
        <Dash d={`M${ox - u},${oy}L${ox},${py}L${ox + u},${oy}M${ox},${oy}V${py}`} />
        <Arrow x={ox} y={py} dx={vx} dy={vy} w={2} o={0.6} />
        <Arrow x={ox} y={py} dx={vx} dy={-vy} w={2} o={0.6} />
        <Arrow x={ox} y={py} dx={vx * 2} dy={0} w={4} />
        <circle cx={ox} cy={py} r={4} fill={C.ink} />
        <Say x={ox + 14} y={py + 5} math size={16} c={C.ink}>P</Say>
        <Say x={ox + 2 * vx - 16} y={py + 5} math size={16} c={C.field}>E</Say>
        <Ball x={ox - u} y={oy} s={-1} />
        <Ball x={ox + u} y={oy} s={1} />
        <Arrow x={ox - 22} y={oy + 24} dx={44} dy={0} c={C.ink} />
        <Say x={ox + 34} y={oy + 30} math size={16} c={C.ink}>p</Say>
      </Scene>
    );
  }
  const [ox, y, u] = [48, 92, 30];
  const px = ox + r * u;
  const L = 64;
  return (
    <Scene
      ref={ref} h={176} label={`On the axis at ${r.toFixed(1)} a the net field points along p`} controls={slider}
      read={kind === 'short'
        ? [`\\text{exact}\\ \\frac{2kpr}{(r^2-a^2)^2}=${sci(net, 3)}\\,\\frac{kq}{a^2}`, `\\text{short}\\ \\frac{2kp}{r^3}=${sci(short, 3)}\\,\\frac{kq}{a^2}`, `\\text{short formula is}\\ ${low}\\%\\ \\text{too small}`]
        : [`\\fld{E}_{+q}=${sci(near)}\\quad\\fld{E}_{-q}=${sci(far)}\\quad\\left(\\times\\frac{kq}{a^2}\\right)`, `\\fld{E}_{\\text{axial}}=${sci(near)}-${sci(far)}=${sci(net)}\\,\\frac{kq}{a^2}\\ \\ \\text{along}\\ \\vec{p}`]}
      note={kind === 'short' ? (low > 7 ? 'Too close. Use the exact formula.' : 'Far enough that the short formula nearly works.') : 'The near charge always wins. Arrows are zoomed so you can compare them.'}
    >
      <Dash d={`M${ox},${y}H352`} />
      <Arrow x={px} y={y} dx={L} dy={0} w={2.4} o={0.7} />
      <Arrow x={px} y={y} dx={-(far / near) * L} dy={0} w={2.4} o={0.7} />
      <Arrow x={px} y={y - 34} dx={(net / near) * L} dy={0} w={4} />
      <Say x={px + (net / near) * L + 12} y={y - 29} math size={16} c={C.field}>E</Say>
      <circle cx={px} cy={y} r={4} fill={C.ink} />
      <Say x={px} y={y + 24} math size={16} c={C.ink}>P</Say>
      <Ball x={ox - u} y={y} s={-1} />
      <Ball x={ox + u} y={y} s={1} />
      <Arrow x={ox - 22} y={y - 30} dx={44} dy={0} c={C.ink} />
      <Say x={ox} y={y - 40} math size={16} c={C.ink}>p</Say>
      <Dash d={`M${ox},${y + 42}H${px}`} />
      <Say x={(ox + px) / 2} y={y + 62} math size={15}>{`r = ${r.toFixed(1)} a`}</Say>
    </Scene>
  );
}

/* ── Torque: turn the dipole and watch the curve ──────────────────────── */

export function Torque() {
  const ref = useRef(null);
  const [deg, set] = useDial(ref, 30, [90, 180, 0]);
  const th = rad(deg);
  const [cx, cy, L] = [104, 100, 50];
  const [dx, dy] = [L * Math.cos(th), -L * Math.sin(th)];
  const gx = (d) => 226 + (d / 180) * 118;
  const gy = (v) => 150 - v * 92;
  const curve = Array.from({ length: 61 }, (_, i) => `${gx(i * 3).toFixed(1)},${gy(Math.sin(rad(i * 3))).toFixed(1)}`).join('L');
  return (
    <Scene
      ref={ref} h={184} label={`Dipole at ${Math.round(deg)} degrees to the field, torque ${Math.sin(th).toFixed(2)} pE`}
      controls={<Slider label="Angle θ" value={deg} min={0} max={180} step={1} show={`${Math.round(deg)}°`} onChange={set} />}
      read={[`\\tau=p\\fld{E}\\sin${Math.round(deg)}^\\circ=${Math.sin(rad(Math.round(deg))).toFixed(2)}\\,p\\fld{E}`, '\\frc{\\vec{F}}_{\\text{net}}=q\\fld{\\vec{E}}-q\\fld{\\vec{E}}=0']}
      note={deg < 2 ? 'Along the field: no torque, and it stays there.' : deg > 178 ? 'Against the field: no torque, but a nudge flips it.' : Math.abs(deg - 90) < 3 ? 'At 90° the torque is largest.' : 'Two equal forces, different lines. It turns towards E.'}
    >
      {[34, 78, 122, 166].map((y) => <Arrow key={y} x={12} y={y} dx={184} dy={0} w={1.2} o={0.4} />)}
      <Say x={190} y={26} math size={16} c={C.field}>E</Say>
      <path d={`M${cx - dx},${cy - dy}L${cx + dx},${cy + dy}`} stroke={C.ink} strokeWidth={3} />
      <Arrow x={cx + dx} y={cy + dy} dx={42} dy={0} c={C.force} w={3.2} />
      <Arrow x={cx - dx} y={cy - dy} dx={-42} dy={0} c={C.force} w={3.2} />
      <Ball x={cx + dx} y={cy + dy} s={1} />
      <Ball x={cx - dx} y={cy - dy} s={-1} />
      {deg > 8 && <><path d={`M${cx + 22},${cy}A22,22 0 0 0 ${cx + 22 * Math.cos(th)},${cy - 22 * Math.sin(th)}`} fill="none" stroke={C.soft} strokeWidth={1.4} /><Say x={cx + 33 * Math.cos(th / 2)} y={cy - 33 * Math.sin(th / 2) + 5} math size={15}>θ</Say></>}
      <path d={`M226,48V150H352`} fill="none" stroke={C.soft} strokeWidth={1.2} />
      <path d={`M${curve}`} fill="none" stroke={C.soft} strokeWidth={2} />
      <Dash d={`M${gx(deg)},150V${gy(Math.sin(th))}`} />
      <circle cx={gx(deg)} cy={gy(Math.sin(th))} r={6} fill={C.force} />
      <Say x={226} y={40} math size={16} c={C.ink}>τ</Say>
      {[0, 90, 180].map((d) => <Say key={d} x={gx(d)} y={168} size={12}>{`${d}°`}</Say>)}
    </Scene>
  );
}

/* ── Flux ─────────────────────────────────────────────────────────────── */

export function Flux() {
  const ref = useRef(null);
  const [deg, set] = useDial(ref, 60, [0, 90]);
  const th = rad(deg);
  const [cx, cy, H] = [190, 100, 66];
  const [nx, ny] = [Math.cos(th), -Math.sin(th)];
  const [sx, sy] = [-ny * H, nx * H];
  const phi = Math.cos(rad(Math.round(deg)));
  const rows = Array.from({ length: 9 }, (_, i) => cy - 72 + i * 18);
  const hit = rows.filter((y) => Math.abs(y - cy) < Math.abs(sy) - 0.5).length;
  return (
    <Scene
      ref={ref} h={204} label={`A sheet whose normal is at ${Math.round(deg)} degrees to the field, ${hit} lines pass through it`}
      controls={<Slider label="Angle of the normal, θ" value={deg} min={0} max={180} step={1} show={`${Math.round(deg)}°`} onChange={set} />}
      read={[`\\phi=\\fld{E}S\\cos${Math.round(deg)}^\\circ=${phi.toFixed(2).replace('-0.00', '0.00')}\\,\\fld{E}S`]}
      note={deg < 3 ? 'Facing the field: the most lines get through.' : Math.abs(deg - 90) < 3 ? 'Edge-on: no line gets through.' : deg > 90 ? 'The normal points backwards, so the flux is negative.' : `The sheet itself is at ${90 - Math.round(deg)}° to the field. The normal is at ${Math.round(deg)}°.`}
    >
      {rows.map((y, i) => {
        const through = Math.abs(y - cy) < Math.abs(sy) - 0.5;
        return <g key={y}><Arrow x={14} y={y} dx={332} dy={0} w={through ? 2.4 : 1.2} o={through ? 1 : 0.3} />{through && <circle cx={cx + (sx / (sy || 1)) * (y - cy)} cy={y} r={3.4} fill={C.ink} />}{i === 0 && <Say x={338} y={y - 8} math size={16} c={C.field}>E</Say>}</g>;
      })}
      <path d={`M${cx - sx},${cy - sy}L${cx + sx},${cy + sy}`} stroke={C.ink} strokeWidth={5} strokeLinecap="round" />
      <Arrow x={cx} y={cy} dx={nx * 62} dy={ny * 62} c={C.pos} w={3.2} />
      <Say x={cx + nx * 76} y={cy + ny * 76 + 5} math size={17} c={C.pos}>n</Say>
      <path d={`M${cx + nx * 76 - 4},${cy + ny * 76 - 6}l4,-4l4,4`} fill="none" stroke={C.pos} strokeWidth={1.3} />
    </Scene>
  );
}

/** Slide a charge out of a closed surface and count the lines. */
export function Gauss() {
  const ref = useRef(null);
  const [x, set] = useDial(ref, 158, [320]);
  const [cx, cy, R] = [130, 110, 72];
  const inside = Math.abs(x - cx) < R;
  const N = 16;
  let [ins, outs] = [0, 0];
  const marks = [];
  const rays = Array.from({ length: N }, (_, i) => {
    const a = ((i + 0.5) / N) * 2 * Math.PI;
    const [ux, uy] = [Math.cos(a), Math.sin(a)];
    const b = ux * (x - cx);
    const c = (x - cx) ** 2 - R * R;
    const D = b * b - c;
    if (D > 1) {
      [-b - Math.sqrt(D), -b + Math.sqrt(D)].forEach((s, k) => {
        if (s <= 0) return;
        if (k) outs += 1; else ins += 1;
        marks.push([x + ux * s, cy + uy * s, k]);
      });
    }
    return [ux, uy];
  });
  return (
    <Scene
      ref={ref} h={220} label={`${outs} lines leave the surface and ${ins} enter it`}
      controls={<Slider label="Move the charge" value={x} min={130} max={330} step={1} show={inside ? 'Inside' : 'Outside'} onChange={set} />}
      read={[`\\text{lines out}-\\text{lines in}=${outs}-${ins}=${outs - ins}`, inside ? '\\phi=\\frac{q}{\\epsilon_0}' : '\\phi=0']}
      note={inside ? 'Every line has to leave. Where the charge sits inside does not matter.' : 'Each line that enters also leaves. But the field on the surface is not zero.'}
    >
      <clipPath id="pl-gauss"><rect x={2} y={2} width={356} height={216} /></clipPath>
      <g clipPath="url(#pl-gauss)">{rays.map(([ux, uy], i) => <path key={i} d={`M${x + ux * 14},${cy + uy * 14}l${ux * 420},${uy * 420}`} stroke={C.field} strokeWidth={1.4} opacity={0.6} />)}</g>
      <circle cx={cx} cy={cy} r={R} fill={C.ink} fillOpacity={0.05} stroke={C.ink} strokeWidth={2} strokeDasharray="6 5" />
      {marks.map(([mx, my, out], i) => <circle key={i} cx={mx} cy={my} r={5} fill={out ? C.force : C.neg} />)}
      <Ball x={x} y={cy} s={1} r={14} />
      <circle cx={18} cy={18} r={5} fill={C.force} /><Say x={28} y={23} at="start" size={13}>out</Say>
      <circle cx={18} cy={38} r={5} fill={C.neg} /><Say x={28} y={43} at="start" size={13}>in</Say>
    </Scene>
  );
}

const iso = ([x, y, z], [ox, oy, u]) => [ox + (x - z * 0.55) * u, oy - (y - z * 0.42) * u];
function Cube({ at, base, c = C.soft, w = 1.2, o = 1, fill }) {
  const p = (dx, dy, dz) => iso([at[0] + dx, at[1] + dy, at[2] + dz], base).map((v) => v.toFixed(1)).join(',');
  return (
    <g opacity={o} stroke={c} strokeWidth={w} fill="none" strokeLinejoin="round">
      {fill && <path d={`M${p(0, 0, 1)}L${p(1, 0, 1)}L${p(1, 0, 0)}L${p(1, 1, 0)}L${p(0, 1, 0)}L${p(0, 1, 1)}Z`} fill={fill} fillOpacity={0.16} stroke="none" />}
      <path d={`M${p(0, 0, 1)}L${p(1, 0, 1)}L${p(1, 1, 1)}L${p(0, 1, 1)}ZM${p(0, 1, 1)}L${p(0, 1, 0)}L${p(1, 1, 0)}L${p(1, 1, 1)}M${p(1, 1, 0)}L${p(1, 0, 0)}L${p(1, 0, 1)}`} />
      <path d={`M${p(0, 0, 1)}L${p(0, 0, 0)}L${p(1, 0, 0)}M${p(0, 0, 0)}L${p(0, 1, 0)}`} strokeDasharray="3 4" opacity={0.6} />
    </g>
  );
}
const SPOT = {
  centre: { at: [0.5, 0.5, 0.5], share: 1, more: [], say: 'All of it stays in this cube. Each of the 6 faces gets one sixth.' },
  face: { at: [1, 0.5, 0.5], share: 2, more: [[1, 0, 0]], say: 'Two cubes share it, so each gets half.' },
  edge: { at: [1, 1, 0.5], share: 4, more: [[1, 0, 0], [0, 1, 0], [1, 1, 0]], say: 'Four cubes meet along an edge.' },
  corner: { at: [1, 1, 1], share: 8, more: [[1, 0, 0], [0, 1, 0], [1, 1, 0], [0, 0, 1], [1, 0, 1], [0, 1, 1], [1, 1, 1]], say: 'Eight cubes meet at a corner.' },
};
export function Cubes({ kind }) {
  const ref = useRef(null);
  const [k, set] = useState(SPOT[kind] ? kind : 'centre');
  const s = SPOT[k];
  const base = [130, 190, 78];
  const [x, y] = iso(s.at, base);
  return (
    <Scene
      ref={ref} h={236} label={`A charge at the ${k} of a cube, shared by ${s.share} cubes`}
      controls={<Pick label="Charge at" value={k} options={Object.keys(SPOT).map((n) => [n, n[0].toUpperCase() + n.slice(1)])} onChange={set} />}
      read={[`\\phi_{\\text{cube}}=${s.share > 1 ? `\\frac{q}{${s.share}\\epsilon_0}` : '\\frac{q}{\\epsilon_0}'}`, k === 'centre' ? '\\phi_{\\text{face}}=\\frac{q}{6\\epsilon_0}' : k === 'corner' ? '\\phi_{\\text{far face}}=\\frac{1}{3}\\cdot\\frac{q}{8\\epsilon_0}=\\frac{q}{24\\epsilon_0}' : null]}
      note={s.say}
    >
      <g key={k}>{s.more.map((m, i) => <g key={i} className="pl-in" style={{ animationDelay: `${0.15 + i * 0.12}s` }}><Cube at={m} base={base} o={0.45} /></g>)}</g>
      <Cube at={[0, 0, 0]} base={base} c={C.field} w={2.2} fill={C.field} />
      <g className="pl-move" style={{ transform: `translate(${x}px, ${y}px)` }}><Ball x={0} y={0} s={1} r={11} /></g>
    </Scene>
  );
}

/* ── Walk away from a wire, a sheet, a shell or an atom ───────────────── */

const PROBE = {
  wire: { from: 0.4, home: 1, tour: [0.4, 3], f: (r) => 1 / r, top: 2.5, read: (r) => [`\\fld{E}=\\frac{2k\\lambda}{r}=${sci(1 / r)}\\,\\fld{E_0}`], say: () => 'Twice as far, half the field.' },
  sheet: { from: 0.1, home: 1, tour: [0.1, 3], f: () => 1, top: 1.6, read: () => ['\\fld{E}=\\frac{\\sigma}{2\\epsilon_0}\\quad\\text{at every distance}'], say: () => 'Move as far as you like. The field stays the same.' },
  shell: { from: 0, home: 1.5, tour: [0.2, 3], f: (r) => (r < 1 ? 0 : 1 / (r * r)), top: 1.15, read: (r) => (r < 1 ? ['q_{\\text{enc}}=0\\ \\Rightarrow\\ \\fld{E}=0'] : [`q_{\\text{enc}}=q\\ \\Rightarrow\\ \\fld{E}=\\frac{kq}{r^2}=${sci(1 / (r * r))}\\,\\frac{\\sigma}{\\epsilon_0}`]), say: (r) => (r < 1 ? 'Inside: your sphere holds no charge.' : 'Outside: like a point charge at the centre.') },
  atom: { from: 0.35, home: 0.5, tour: [0.35, 1.6], f: (r) => (r < 1 ? 1 / (r * r) - r : 0), top: 8, read: (r) => (r < 1 ? [`q_{\\text{enc}}=Ze\\left(1-\\frac{r^3}{R^3}\\right)=${sci(1 - r ** 3)}\\,Ze`, `\\fld{E}=${sci(1 / (r * r) - r)}\\,\\frac{kZe}{R^2}\\ \\ \\text{outward}`] : ['q_{\\text{enc}}=Ze-Ze=0', '\\fld{E}=0']), say: (r) => (r < 1 ? 'The further out you go, the more cloud cancels the nucleus.' : 'The whole atom is neutral. Nothing is left outside.') },
};
export function Probe({ kind = 'wire' }) {
  const ref = useRef(null);
  const k = PROBE[kind];
  const [r, set] = useDial(ref, k.home, k.tour);
  const [x0, u, y, g0] = [44, 98, 66, 226];
  const px = x0 + r * u;
  const e = k.f(r);
  const gh = 76;
  const gy = (v) => g0 - (clamp(v, 0, k.top) / k.top) * gh;
  const path = [];
  let up = false;
  for (let i = 0; i <= 150; i += 1) {
    const q = 0.02 + (i / 150) * 3;
    const v = k.f(q);
    if (v > k.top) { up = false; continue; }
    path.push(`${up ? 'L' : 'M'}${(x0 + q * u).toFixed(1)},${gy(v).toFixed(1)}`);
    up = true;
  }
  const inR = kind === 'atom' || kind === 'shell';
  return (
    <Scene
      ref={ref} h={256} label={`Field at distance ${r.toFixed(1)} from a ${kind}`}
      controls={<Slider label={kind === 'sheet' ? 'Distance from the sheet' : kind === 'wire' ? 'Distance from the wire' : 'Distance from the centre'} value={r} min={k.from} max={3} step={0.01} show={`${r.toFixed(2)} ${inR ? 'R' : 'r₀'}`} onChange={set} />}
      read={k.read(r)} note={k.say(r)}
    >
      <clipPath id={`pl-p-${kind}`}><rect x={0} y={0} width={360} height={134} /></clipPath>
      <g clipPath={`url(#pl-p-${kind})`}>
        {kind === 'wire' && <><rect x={x0 - 4} y={0} width={8} height={134} fill={C.pos} />{[16, 48, 84, 118].map((v) => <path key={v} d={`M${x0 - 3},${v}h6m-3,-3v6`} stroke={C.bg} strokeWidth={1.5} />)}</>}
        {kind === 'sheet' && <><path d={`M${x0 - 10},0h20l-6,134h-20z`} fill={C.pos} fillOpacity={0.4} stroke={C.pos} strokeWidth={1.5} /></>}
        {kind === 'shell' && <circle cx={x0} cy={y} r={u} fill={C.pos} fillOpacity={0.05} stroke={C.pos} strokeWidth={5} />}
        {kind === 'atom' && <><circle cx={x0} cy={y} r={u} fill={C.neg} fillOpacity={0.2} stroke={C.neg} strokeWidth={1.4} /><Ball x={x0} y={y} s={1} r={11} /></>}
        {kind === 'sheet' ? <rect x={x0 - r * u} y={y - 22} width={2 * r * u} height={44} fill="none" stroke={C.soft} strokeDasharray="5 4" strokeWidth={1.5} /> : kind === 'wire' ? <rect x={x0 - r * u} y={22} width={2 * r * u} height={88} rx={3} fill="none" stroke={C.soft} strokeDasharray="5 4" strokeWidth={1.5} /> : <circle cx={x0} cy={y} r={Math.max(1, r * u)} fill="none" stroke={C.soft} strokeDasharray="5 4" strokeWidth={1.5} />}
      </g>
      <Arrow x={px} y={y} dx={Math.min(330 - px + 24, 12 + 46 * Math.min(1.6, (e / k.top) * 1.6)) * (e > 0 ? 1 : 0)} dy={0} w={3.6} />
      <circle cx={px} cy={y} r={5} fill={C.ink} />
      <Dash d={`M${px},${y + 8}V${gy(e)}`} />
      <path d={`M${x0},${g0 - gh - 8}V${g0}H352`} fill="none" stroke={C.soft} strokeWidth={1.3} />
      <path d={path.join('')} fill="none" stroke={C.field} strokeWidth={2.6} strokeLinejoin="round" />
      <circle cx={px} cy={gy(e)} r={6} fill={C.field} stroke={C.bg} strokeWidth={2} />
      <Say x={26} y={g0 - gh + 2} math size={16} c={C.field}>E</Say>
      <Say x={346} y={g0 + 19} math size={16} c={C.ink}>r</Say>
      {inR && <><Dash d={`M${x0 + u},${g0 - gh}V${g0}`} o={0.7} /><Say x={x0 + u} y={g0 + 19} math size={15}>R</Say></>}
    </Scene>
  );
}

/** Two charged sheets: the field of each, and what they make together. */
export function Sheets() {
  const ref = useRef(null);
  const [a, setA] = useState(1);
  const [b, setB] = useState(-1);
  const opts = [[1, '+σ'], [-1, '−σ']];
  const zones = [[62, -1, -1], [180, 1, -1], [298, 1, 1]];
  const net = zones.map(([, p, q]) => (a * p + b * q) / 2);
  const show = (v) => (v ? '\\frac{\\sigma}{\\epsilon_0}' : '0');
  return (
    <Scene
      ref={ref} h={196} label="Fields of two charged sheets in three regions"
      controls={<><Pick label="Sheet 1" value={a} options={opts} onChange={setA} /><Pick label="Sheet 2" value={b} options={opts} onChange={setB} /></>}
      read={[`\\fld{E}_{\\text{between}}=${show(net[1])}\\quad\\fld{E}_{\\text{outside}}=${show(net[0])}`]}
      note={a === b ? 'Same signs cancel in the middle.' : 'Opposite signs cancel outside.'}
    >
      {[[120, a], [240, b]].map(([x, s], i) => (
        <g key={i}>
          <rect x={x - 6} y={26} width={12} height={154} rx={2} fill={s > 0 ? C.pos : C.neg} />
          {[46, 78, 110, 142, 166].map((y) => <path key={y} d={`M${x - 4},${y}h8${s > 0 ? 'm-4,-4v8' : ''}`} stroke={C.bg} strokeWidth={1.8} />)}
          <Say x={x} y={18} c={C.ink}>{i + 1}</Say>
        </g>
      ))}
      {zones.map(([x, p, q], i) => (
        <g key={i}>
          <Arrow x={x - a * p * 19} y={62} dx={a * p * 38} dy={0} w={2} o={0.65} />
          <Arrow x={x - b * q * 19} y={90} dx={b * q * 38} dy={0} w={2} o={0.65} />
          {net[i] ? <Arrow x={x - net[i] * 38} y={138} dx={net[i] * 76} dy={0} w={4.4} /> : <Say x={x} y={144} size={18} c={C.ink}>0</Say>}
        </g>
      ))}
      <Say x={14} y={66} at="start" size={12}>1</Say><Say x={14} y={94} at="start" size={12}>2</Say><Say x={6} y={143} at="start" size={12} c={C.ink}>net</Say>
    </Scene>
  );
}

/** A medium lines up against the charges and weakens the force K times. */
export function Medium({ kind }) {
  const ref = useRef(null);
  const [K, set] = useDial(ref, Number(kind) || 2, [1, 6]);
  const L = 16 + 58 / K;
  const lean = 1 - 1 / K;
  return (
    <Scene
      ref={ref} h={176} label={`Force divided by ${K.toFixed(1)}`}
      controls={<Slider label="Dielectric constant K" value={K} min={1} max={10} step={0.1} show={K < 1.05 ? '1.0 (air)' : K.toFixed(1)} onChange={set} />}
      read={[`\\frc{F_m}=\\frac{F_0}{K}=\\frac{F_0}{${K.toFixed(1)}}=${sci(1 / K)}\\,F_0`]}
      note={K < 1.05 ? 'In air nothing gets in the way.' : 'Molecules turn and block part of the pull. Water has K = 80.'}
    >
      <rect x={4} y={4} width={352} height={168} rx={10} fill={C.neg} fillOpacity={0.05 + 0.12 * lean} />
      {Array.from({ length: 28 }, (_, i) => {
        const [x, y] = [32 + (i % 7) * 49, 26 + Math.floor(i / 7) * 42];
        if (Math.abs(y - 89) < 34 && (Math.abs(x - 100) < 28 || Math.abs(x - 260) < 28)) return null;
        const a = ((i * 137) % 360) * (1 - lean);
        return <g key={i} transform={`rotate(${a} ${x} ${y})`} opacity={0.35 + 0.55 * lean}><circle cx={x - 4} cy={y} r={4} fill={C.neg} /><circle cx={x + 4} cy={y} r={4} fill={C.pos} /></g>;
      })}
      <Arrow x={100} y={89} dx={L} dy={0} c={C.force} w={4} />
      <Arrow x={260} y={89} dx={-L} dy={0} c={C.force} w={4} />
      <Ball x={100} y={89} s={1} r={15} />
      <Ball x={260} y={89} s={-1} r={15} />
    </Scene>
  );
}

/** Three particles thrown between charged plates. */
export function Tracks() {
  const ref = useRef(null);
  const t = useClock(ref, 1.1);
  const [s, set] = useState(-1);
  const [x0, x1, y0] = [56, 286, 96];
  const at = (k) => {
    const x = 14 + k * 340;
    const inside = clamp((x - x0) / (x1 - x0), 0, 1);
    return [x, y0 + s * 48 * inside * inside + s * (x > x1 ? ((x - x1) / (x1 - x0)) * 96 : 0)];
  };
  const [x, y] = at(((t / 2.6) % 1));
  const path = Array.from({ length: 61 }, (_, i) => at(i / 60).map((v) => v.toFixed(1)).join(',')).join('L');
  return (
    <Scene
      ref={ref} h={196} label="A particle crosses the gap between two charged plates"
      controls={<Pick label="Send in" value={s} options={[[-1, 'Electron'], [1, 'Proton'], [0, 'Neutron']]} onChange={set} />}
      read={s ? ['a=\\frac{\\lvert q\\rvert\\fld{E}}{m}\\quad t=\\frac{L}{v_x}\\quad y=\\frac{1}{2}at^2'] : ['q=0\\ \\Rightarrow\\ \\frc{F}=0\\ \\Rightarrow\\ y=0']}
      note={s < 0 ? 'The electron bends towards the positive plate.' : s > 0 ? 'The proton bends the other way. Its bend is drawn much larger than it really is.' : 'No charge, so no bend.'}
    >
      <rect x={x0} y={18} width={x1 - x0} height={12} rx={2} fill={C.pos} />
      <rect x={x0} y={162} width={x1 - x0} height={12} rx={2} fill={C.neg} />
      {[78, 124, 171, 218, 264].map((v) => <g key={v}><path d={`M${v - 4},24h8m-4,-4v8M${v - 4},168h8`} stroke={C.bg} strokeWidth={1.7} /><Arrow x={v} y={38} dx={0} dy={116} w={1.2} o={0.45} /></g>)}
      <Say x={302} y={60} math size={16} c={C.field}>E</Say>
      <path d={`M${path}`} fill="none" stroke={C.ink} strokeWidth={2} strokeDasharray="1 5" strokeLinecap="round" />
      {s !== 0 && x > x0 && x < x1 && <Arrow x={x} y={y} dx={0} dy={s * 34} c={C.force} w={3} />}
      <Ball x={x} y={y} s={s} r={10} />
    </Scene>
  );
}

/** Why a comb of either sign picks up neutral paper. */
export function Uneven() {
  const ref = useRef(null);
  const t = useClock(ref, 0.8);
  const [s, set] = useState(-1);
  const k = clamp(((t % 3.4) - 0.8) / 1.6, 0, 1);
  const x = 246 - 98 * k * k;
  const pull = (d) => 9000 / (d * d) + 14;
  const [near, far] = [x - 30, x + 30];
  return (
    <Scene
      ref={ref} h={176} label="A neutral piece of paper is pulled towards a charged comb"
      controls={<Pick label="The comb is" value={s} options={[[-1, 'Negative'], [1, 'Positive']]} onChange={set} />}
      read={['\\fld{E}_{\\text{near}}>\\fld{E}_{\\text{far}}\\ \\Rightarrow\\ \\frc{F}_{\\text{pull}}>\\frc{F}_{\\text{push}}']}
      note="The opposite charge always ends up nearer, so the pull always wins."
    >
      <rect x={18} y={26} width={30} height={124} rx={6} fill={s > 0 ? C.pos : C.neg} />
      {[44, 66, 88, 110, 132].map((y) => <path key={y} d={`M28,${y}h10${s > 0 ? 'm-5,-5v10' : ''}`} stroke={C.bg} strokeWidth={2} />)}
      <Say x={33} y={168}>Comb</Say>
      <rect x={near - 14} y={70} width={88} height={36} rx={5} fill={C.metal} stroke={C.soft} strokeWidth={1.4} />
      <Arrow x={near} y={88} dx={-Math.min(near - 58, pull(near - 40) * 1.5)} dy={0} c={C.force} w={4} />
      <Arrow x={far} y={88} dx={pull(far - 40)} dy={0} c={C.force} w={2.4} />
      <Ball x={near} y={88} s={-s} r={9} />
      <Ball x={far} y={88} s={s} r={9} />
      <Say x={x} y={128}>Paper</Say>
    </Scene>
  );
}

/** A negative charge at the centre of a positive ring. */
export function Ring() {
  const ref = useRef(null);
  const t = useClock(ref, 0.4);
  const [axis, set] = useState(true);
  const T = t % 2.6;
  const x = axis ? 74 * Math.cos(t * 2.2) : 0;
  const y = axis ? 0 : -Math.min(56, 5 * Math.exp(T * 1.35));
  return (
    <Scene
      ref={ref} h={200} label={axis ? 'The charge swings back and forth through the ring' : 'The charge is pulled to the rim'}
      controls={<Pick label="Nudge it" value={axis} options={[[true, 'Along the axis'], [false, 'Towards the rim']]} onChange={set} />}
      read={[axis ? '\\frc{F}=-\\frac{kQq_0}{R^3}\\,x\\ \\Rightarrow\\ \\text{SHM}' : '\\frc{F}\\ \\text{points to the rim}']}
      note={axis ? 'Pulled back every time: stable along the axis.' : 'The nearest part of the ring wins: unstable sideways.'}
    >
      <Dash d="M40,100H320" />
      <path d="M180,28A30,72 0 0 0 180,172" fill="none" stroke={C.pos} strokeWidth={6} opacity={0.55} />
      {axis ? <Arrow x={180 + x} y={100} dx={-x * 0.7} dy={0} c={C.force} w={3.4} /> : <Arrow x={180} y={100 + y} dx={0} dy={-Math.min(34, 8 - y * 0.5)} c={C.force} w={3.4} />}
      <Ball x={180 + x} y={100 + y} s={-1} r={12} />
      <path d="M180,28A30,72 0 0 1 180,172" fill="none" stroke={C.pos} strokeWidth={6} />
      <Say x={226} y={44} math size={16} c={C.pos}>+Q</Say>
      <Say x={318} y={118} size={13}>axis</Say>
    </Scene>
  );
}
