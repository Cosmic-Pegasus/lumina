import React, { useState } from 'react';
import { StageBar, lerp, part, useStages } from '../../../maths/visuals/Stages';
import { Body, Still } from './Figure';
import { ILLS, POSES } from './poses';
import { blend, box, joints } from './rig';

const W = 520;
const FLOOR = 272;
const BREATH = { in: 'Breathe in', out: 'Breathe out', hold: 'Hold', normal: 'Breathe normally' };
const FULL = { in: 1, hold: 1, out: 0.55, normal: 0.76 };

/** A lung-sized circle: it fills while you breathe in and empties while you breathe out. */
export function Breath({ kind, k = 1, from = 'normal' }) {
  const size = lerp(FULL[from], FULL[kind], k);
  return <p className={`yg-breath is-${kind}`}><span aria-hidden="true"><i style={{ transform: `scale(${size.toFixed(3)})` }} /></span>{BREATH[kind]}</p>;
}

export const Ills = ({ codes, on }) => (
  <ul className="yg-ills" aria-label="Listed for">
    {Object.entries(ILLS).map(([c, name]) => <li key={c} className={`${codes.includes(c) ? 'is-yes' : ''} ${on === c ? 'is-now' : ''}`}>{name}<span className="sr-only">{codes.includes(c) ? ', yes' : ', no'}</span></li>)}
  </ul>
);

/** Degree marks around the hip, for the poses that are told apart by an angle. */
function Arc({ marks, hip, now, upto }) {
  const r = 122;
  const p = (a, d = r) => [hip[0] + Math.cos((a * Math.PI) / 180) * d, -hip[1] - Math.sin((a * Math.PI) / 180) * d];
  const top = marks[marks.length - 1];
  return (
    <g className="yg-arc">
      <path d={`M${p(0)}A${r} ${r} 0 0 0 ${p(top)}`} />
      <path className="is-now" d={`M${p(0)}A${r} ${r} 0 0 0 ${p(Math.max(0.1, Math.min(now, top)))}`} />
      {marks.map((m) => <g key={m} className={now >= m - 1 ? 'is-on' : ''}><path d={`M${p(m, r - 6)}L${p(m, r + 6)}`} /><text x={p(m, r + 21)[0]} y={p(m, r + 21)[1] + 5} textAnchor="middle" className={m === upto ? 'is-top' : ''}>{m}°</text></g>)}
    </g>
  );
}

/** The pose in motion. One stage per step of the procedure. */
export function PosePlayer({ id, bare = false }) {
  const pose = POSES[id];
  const { frames, solved } = pose;
  const { ref, s, stage, go } = useStages(frames.length, 1500);
  const i = Math.min(Math.max(0, Math.ceil(s) - 1), frames.length - 1); // a finished step stays on its own frame
  const k = part(s, i, i + 0.82);
  const n = blend(solved[Math.max(0, i - 1)], solved[i], k);
  const j = joints(n);
  const [joint, x] = pose.at || [];
  const shown = box(joints(solved[pose.show]));
  // poses with no fixed joint are centred on their best-known frame
  const [x0, x1, y0, y1] = box(j);
  const dx = joint ? x / pose.z - j[joint][0] : W / 2 / pose.z - (shown[0] + shown[1]) / 2;
  const slide = pose.above ? 0 : Math.min(0, (W - 14) / pose.z - (x1 + dx)) + Math.max(0, 14 / pose.z - (x0 + dx));
  const lift = pose.above ? (y0 + y1) / 2 - FLOOR / 2 / pose.z - 6 : 0;
  const tips = (pose.tip || []).filter(([f]) => f === i || (f === i - 1 && f === frames.length - 1));
  const mat = pose.above ? [shown[0] - 8, -shown[3] - 8, shown[1] - shown[0] + 16, shown[3] - shown[2] + 16] : null;
  const legNow = ((n.legN[0][0] % 360) + 360) % 360;
  return (
    <figure ref={ref} className="mx-fig pe-fig yg-fig">
      <div className="yg-stage">
        <Breath kind={frames[i].breath} from={frames[Math.max(0, i - 1)].breath} k={k} />
        <svg className="pe-scene yg-scene" viewBox={`0 0 ${W} 300`} role="img" aria-label={`${pose.name}. ${frames[i].say}`}>
          {!pose.above && <rect className="yg-mat" x="22" y={FLOOR} width={W - 44} height="9" rx="4.5" />}
          <g transform={`translate(0 ${FLOOR}) scale(${pose.z}) translate(${(dx + slide).toFixed(2)} ${lift.toFixed(2)})`}>
            {mat && <rect className="yg-mat" x={mat[0]} y={mat[1]} width={mat[2]} height={mat[3]} rx="12" />}
            {pose.arc && <Arc marks={pose.arc} hip={j.hip} now={legNow > 200 ? 0 : legNow} upto={pose.arc[pose.arc.length - 1]} />}
            <Body n={n} j={j} />
          </g>
          {tips.map(([, on, words, tx, ty]) => {
            const px = (j[on][0] + dx + slide) * pose.z;
            const py = FLOOR + (lift - j[on][1]) * pose.z;
            const half = words.length * 4.5 + 11;
            const fit = (x) => Math.min(W - half - 6, Math.max(half + 6, x));
            const ly = Math.min(280, Math.max(20, py + ty));
            const [hx, hy, hr] = [(j.head[0] + dx + slide) * pose.z, FLOOR + (lift - j.head[1]) * pose.z, 21 * pose.z];
            const face = Math.abs(ly - hy) < hr + 15 && Math.abs(fit(px + tx) - hx) < hr + half;
            const lx = fit(face ? hx + (tx < 0 ? -1 : 1) * (hr + half + 6) : px + tx); // never over the face
            return (
              <g key={words} className="yg-tip" style={{ opacity: part(s, i + 0.7, i + 0.98) }}>
                <path d={`M${px} ${py}L${lx} ${ly}`} />
                <circle cx={px} cy={py} r="5" />
                <rect x={lx - half} y={ly - 15} width={half * 2} height="30" rx="8" />
                <text x={lx} y={ly + 5.5} textAnchor="middle">{words}</text>
              </g>
            );
          })}
        </svg>
      </div>
      <StageBar captions={frames.map((f) => f.say)} stage={stage} go={go} />
      {!bare && <Ills codes={pose.ills} />}
    </figure>
  );
}

/** What a pose is written for, what it does and who should not do it: the three things asked about any pose. */
export const PoseFacts = ({ id, className }) => {
  const { ills, good, avoid } = POSES[id];
  const list = (items) => <ul className="gd-points">{items.map((x) => <li key={x}>{x}</li>)}</ul>;
  return (
    <dl className={className}>
      <div><dt>Write it for</dt><dd><Ills codes={ills} /></dd></div>
      <div><dt>Benefits</dt><dd>{list(good)}</dd></div>
      <div><dt>Contraindications</dt><dd>{list(avoid)}</dd></div>
    </dl>
  );
};

/** A row of pose pictures to choose from, and the chosen one moving under it. */
export function PoseGroup({ ids }) {
  const [at, setAt] = useState(ids[0]);
  const pose = POSES[at];
  return (
    <div className="yg-group">
      <div className="yg-picks" role="group" aria-label="Choose a pose" style={{ '--n': ids.length }}>
        {ids.map((id) => <button key={id} type="button" aria-pressed={id === at} onClick={() => setAt(id)}><Still pose={POSES[id]} /><span>{POSES[id].name}</span></button>)}
      </div>
      <p className="yg-name"><b>{pose.name}</b> {pose.en}</p>
      <PosePlayer key={at} id={at} bare />
      <PoseFacts id={at} className="yg-facts" />
    </div>
  );
}

/** Two or three look-alikes, side by side. */
export const Twins = ({ ids, names = true }) => (
  <div className="yg-twins" style={{ '--n': ids.length }}>
    {ids.map((id) => <figure key={id}><Still pose={POSES[id]} label={names ? POSES[id].name : 'A yoga pose'} />{names && <figcaption><b>{POSES[id].name}</b><Ills codes={POSES[id].ills} /></figcaption>}</figure>)}
  </div>
);

const WORDS = [['tadasana', 'Tada', 'palm tree'], ['katichakrasana', 'Kati', 'waist'], ['bhujangasana', 'Bhujanga', 'cobra'], ['dhanurasana', 'Dhanura', 'bow'], ['makarasana', 'Makar', 'crocodile'], ['halasana', 'Hala', 'plough'], ['matsyasana', 'Matsya', 'fish'], ['shavasana', 'Shava', 'corpse'], ['ushtrasana', 'Ushtra', 'camel'], ['mandukasana', 'Manduk', 'frog']];

/** Ten Sanskrit words, each beside the shape it names. */
export const Names = () => (
  <ul className="yg-words">
    {WORDS.map(([id, word, means]) => <li key={id}><Still pose={POSES[id]} /><p><b>{word}</b> {means}</p></li>)}
  </ul>
);

/* ── The stick figure for the answer sheet ────────────────────────────── */

export const SKETCH = {
  bhujangasana: ['Floor line first. Then a flat line for the legs.', 'Curve the body up from the navel, not from the hips.', 'Add the head, looking up.', 'Drop the arms straight to the floor beside the chest.', 'Two labels and the name underneath. That is the mark.'],
  tadasana: ['Floor line first. Then two straight legs, standing on the toes.', 'One straight line for the spine.', 'Add the head.', 'Take both arms up until the palms meet.', 'Two labels and the name underneath. That is the mark.'],
  ushtrasana: ['Floor line first. Then the shins flat and the thighs straight up.', 'Curve the body backward from the hips.', 'Add the head, dropped back.', 'Bring the arms down to the heels.', 'Two labels and the name underneath. That is the mark.'],
  gomukhasana: ['Floor line first. Then two bent legs, one knee stacked over the other.', 'One straight line for the spine. You are looking from behind.', 'Add the head.', 'One elbow points up, the other points down. The hands meet behind the back.', 'Two labels and the name underneath. That is the mark.'],
};
const LABELS = {
  bhujangasana: [['hip', 'navel on the floor', -60, -70], ['haN', 'palms beside shoulders', 66, -150]],
  tadasana: [['haN', 'palms upward', 120, 2], ['toN', 'heels lifted', 110, -22]],
  ushtrasana: [['knN', 'thighs vertical', 104, -50], ['haN', 'palms on heels', -96, -40]],
  gomukhasana: [['haN', 'hands clasped behind the back', 126, 2], ['knN', 'knees stacked', 96, -34]],
};

export function SketchPlayer({ id }) {
  const pose = POSES[id];
  const { ref, s, stage, go } = useStages(5, 1100);
  const z = pose.z * 0.88;
  const j = joints(pose.solved[id === 'bhujangasana' ? 3 : pose.show]);
  const [x0, x1] = box(j);
  const P = (k) => [W / 2 + (j[k][0] - (x0 + x1) / 2) * z, 236 - j[k][1] * z];
  const path = (...ks) => `M${ks.map((k) => P(k).join(' ')).join('L')}`;
  const [hip, mid, sh, head] = ['hip', 'mid', 'sh', 'head'].map(P);
  const c = [2 * mid[0] - (hip[0] + sh[0]) / 2, 2 * mid[1] - (hip[1] + sh[1]) / 2];
  const side = !['tadasana', 'gomukhasana'].includes(id); // from the side the far limbs hide behind the near ones
  const gap = Math.hypot(head[0] - sh[0], head[1] - sh[1]);
  const r = 15 * z;
  const chin = [0, 1].map((a) => head[a] - ((head[a] - sh[a]) / gap) * r);
  const ink = (d, a, b, key) => <path key={key} pathLength="1" d={d} strokeDasharray="1" strokeDashoffset={1 - part(s, a, b)} opacity={s > a ? 1 : 0} />;
  return (
    <figure ref={ref} className="mx-fig pe-fig yg-fig">
      <svg className="pe-scene yg-sketch" viewBox={`0 0 ${W} 300`} role="img" aria-label={`Stick diagram of ${pose.name}, drawn in five strokes`}>
        {ink(`M60 240H${W - 60}`, 0, 0.4, 'floor')}
        {!side && ink(path('hip', 'knF', 'anF', 'toF'), 0.35, 0.8, 'lf')}
        {ink(path('hip', 'knN', 'anN', 'toN'), 0.45, 0.95, 'ln')}
        {ink(`M${hip}Q${c} ${sh}L${chin}`, 1, 1.7, 'spine')}
        <circle cx={head[0]} cy={head[1]} r={r * part(s, 2, 2.5)} opacity={s > 2 ? 1 : 0} />
        {!side && ink(path('sh', 'elF', 'haF'), 3, 3.6, 'af')}
        {ink(side ? path('sh', 'haN') : path('sh', 'elN', 'haN'), 3.2, 3.85, 'an')}
        <g className="yg-labels" opacity={part(s, 4, 4.6)}>
          {LABELS[id].map(([on, words, lx, ly]) => <g key={words}><path d={`M${P(on)}L${P(on)[0] + lx} ${P(on)[1] + ly}`} /><text x={P(on)[0] + lx} y={P(on)[1] + ly - 7} textAnchor="middle">{words}</text></g>)}
          <text className="is-name" x={W / 2} y="280" textAnchor="middle">{pose.name}</text>
        </g>
      </svg>
      <StageBar captions={SKETCH[id]} stage={stage} go={go} />
    </figure>
  );
}

export function Sketch({ n = 'bhujangasana' }) {
  const [id, setId] = useState(n);
  return (
    <div className="yg-group">
      <div className="sc-switch pe-switch" role="group" aria-label="Pose to draw">
        {Object.keys(SKETCH).map((x) => <button key={x} type="button" aria-pressed={x === id} onClick={() => setId(x)}>{POSES[x].name}</button>)}
      </div>
      <SketchPlayer key={id} id={id} />
    </div>
  );
}
