import React, { useMemo, useState } from 'react';
import { Label, T, Tex } from '../MathBits';
import { tryCompile } from './expr';
import { StageBar, useStages } from './Stages';

const W = 420;
const L = 40;
const R = W - 40;
const TOP = 46;
const LOW = 168;

const bare = (t) => String(t).replace(/\$/g, '').replace(/−/g, '-');
const amount = (node) => {
  const v = bare(node).split('=')[1]?.replace(/\(.*$/, '').replace(/\\pi/g, 'pi').trim();
  return tryCompile(v)?.(0) ?? 0;
};
const note = (node) => /\(([a-z]+)\)/.exec(node)?.[1] || '';

/** x walks along the top line; t answers on the line below. You see whether the limits keep their order or swap. */
function Map({ map, s }) {
  const rule = /t = ([^)]+\)?.*?)\)?\$?\)?$/.exec(bare(map.title))?.[1].replace(/\\(cos|sin)\s*/g, '$1 ') || 'x';
  const f = useMemo(() => tryCompile(rule.replace(/\)+$/, '')) || ((x) => x), [rule]);
  const [a, b] = map.domain_nodes.map(amount);
  const ts = map.codomain_nodes.map(amount);
  const [lo, hi] = [Math.min(...ts), Math.max(...ts)];
  const [k, setK] = useState(0);
  const x = a + (b - a) * k;
  const t = f(x);
  const X = (v) => L + ((v - a) / (b - a)) * (R - L);
  const U = (v) => L + ((v - lo) / (hi - lo)) * (R - L);
  const down = f(b) < f(a);
  const show = (v) => (Math.abs(v - Math.PI) < 0.01 ? 'π' : (Math.round(v * 100) / 100).toString().replace('-', '−'));
  return (
    <div className={`mx-map ${s ? 'is-on' : ''}`}>
      <Label><T>{map.heading || map.title.replace(/^Map [A-Z]: /, '').replace(/\((\$t[^)]*\$)\)|\$\(t = (.*)\)\$/, (_, p, q) => (p ? p : `$t = ${q}$`))}</T></Label>
      <svg viewBox={`0 0 ${W} 214`} role="img" aria-label={`${down ? 'The limits swap order' : 'The limits keep their order'}`}>
        <text className="mx-map-n" x="4" y={TOP + 5}>x</text>
        <text className="mx-map-n" x="4" y={LOW + 5}>t</text>
        <line className="mx-axis" x1={L} x2={R} y1={TOP} y2={TOP} />
        <line className="mx-axis" x1={L} x2={R} y1={LOW} y2={LOW} />
        {[a, b].map((v, i) => <line key={i} className="mx-map-tie" x1={X(v)} y1={TOP + 8} x2={U(f(v))} y2={LOW - 8} />)}
        <line className="mx-map-live" x1={X(x)} y1={TOP} x2={U(t)} y2={LOW} />
        {[a, b].map((v, i) => (
          <g key={i}>
            <circle className="mx-map-end" cx={X(v)} cy={TOP} r="4" />
            <text className="mx-map-t" x={X(v)} y={TOP - 16} textAnchor="middle">{show(v)}</text>
            <circle className="mx-map-end" cx={U(f(v))} cy={LOW} r="4" />
            <text className="mx-map-t" x={U(f(v))} y={LOW + 28} textAnchor="middle">{show(f(v))}</text>
          </g>
        ))}
        <circle className="mx-map-dot tone-a" cx={X(x)} cy={TOP} r="8" />
        <circle className="mx-map-dot tone-b" cx={U(t)} cy={LOW} r="8" />
      </svg>
      <label className="mx-dial">
        <span>Walk <Tex>x</Tex></span>
        <input type="range" min="0" max="1" step="0.01" value={k} onChange={(e) => setK(Number(e.target.value))} aria-valuetext={`x is ${show(x)}, t is ${show(t)}`} />
        <output><Tex>{`t = ${t.toFixed(2)}`}</Tex></output>
      </label>
      <p className={`mx-map-verdict ${down ? 'is-swap' : ''}`}><T>{map.verdict_badges.join('. ')}</T>.</p>
      <span className="ev2-sr-only">{map.domain_nodes.map(note).join(', ')}</span>
    </div>
  );
}

export default function LimitMap({ visual }) {
  const { ref, s, stage, go } = useStages(visual.build_up_stages.length, 900);
  return (
    <figure ref={ref} className="mx-fig">
      <div className="mx-panels">{visual.params.maps.map((m, i) => <Map key={m.map_id} map={m} s={s > i + 0.3 || stage === 0} />)}</div>
      <StageBar captions={visual.build_up_stages} stage={stage} go={go} />
    </figure>
  );
}
