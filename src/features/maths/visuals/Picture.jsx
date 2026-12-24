import React, { useMemo, useState } from 'react';
import { Label, T } from '../MathBits';
import LimitMap from './LimitMap';
import Plot, { Legend } from './Plot';
import { SCENES, fallback, readGraph } from './scenes';
import SignChart from './SignChart';
import { Ladder, ResultGrid, Rewrite } from './Boards';
import { Arrows, Figure, Tree } from './Shapes';
import { StageBar, useStages } from './Stages';

const plain = (t) => String(t || '').replace(/[$\\{}\uE000-\uE003]/g, '');

export function Dial({ dial, v, set, show }) {
  return (
    <label className="mx-dial">
      <span><T>{dial.name}</T></span>
      <input type="range" min={dial.min} max={dial.max} step={dial.step} value={v} onChange={(e) => set(Number(e.target.value))} aria-valuetext={plain(show)} />
      <output><T>{show}</T></output>
    </label>
  );
}

function Graph({ visual }) {
  const { params: p, build_up_stages: captions } = visual;
  const scene = SCENES[visual.id] || fallback;
  const n = captions.length;
  const graphs = useMemo(() => (p.panels || [p]).map((g) => ({ ...readGraph(g), title: g.title })), [p]);
  const { ref, s, stage, go } = useStages(n, 1500);
  const { dial } = scene;
  const [v, setV] = useState(dial?.start ?? 0);
  const live = dial && s >= dial.from + 0.9 && (dial.until === undefined || stage < dial.until);
  const tones = scene.tones || {};

  return (
    <figure ref={ref} className="mx-fig">
      <div className={graphs.length > 1 ? 'mx-panels' : ''}>
        {graphs.map((g, i) => {
          const layers = scene.draw(g, s, v, n, i);
          const done = s >= n - 0.15;
          const rows = scene.legend === false ? [] : [
            ...g.curves.map((c, k) => ({ label: c.label, tone: tones[k] || c.tone, dash: c.dash && !scene.tones, on: s > 0.6 })),
            ...g.regions.map((r, k) => ({ label: r.label, kind: 'area', tone: (Array.isArray(scene.areas?.[i]) ? scene.areas[i][k] : scene.areas?.[k]) || (g.regions.length > 1 ? 'abc'[k % 3] : 'a'), on: done })),
          ].filter((r) => r.label);
          return (
            <div key={i} className="mx-panel">
              {graphs.length > 1 && <Label><T>{g.title}</T></Label>}
              <Plot view={{ ...g.view, equal: scene.equal }} layers={layers} label={plain(g.title || visual.title)} small={graphs.length > 1}>
                <Legend rows={rows} />
              </Plot>
            </div>
          );
        })}
      </div>
      {dial && <div className={`mx-dialbox ${live ? 'is-live' : ''}`} inert={live ? undefined : ''}><Dial dial={dial} v={v} set={setV} show={dial.show(v, graphs[0])} /></div>}
      <StageBar captions={captions} stage={stage} go={go} />
    </figure>
  );
}

const KIND = { mafs_plot: Graph, sign_chart: SignChart, mapping_diagram: LimitMap, rewrite: Rewrite, ladder: Ladder, result_grid: ResultGrid, tree: Tree, arrow_diagram: Arrows, figure: Figure };

export default function Picture({ visual, titled = false }) {
  const View = KIND[visual?.component];
  if (!View) return null;
  return (
    <div className="mx-picture">
      {titled && <h3 className="mx-h3"><T>{visual.title}</T></h3>}
      <View key={visual.id} visual={visual} />
    </div>
  );
}
