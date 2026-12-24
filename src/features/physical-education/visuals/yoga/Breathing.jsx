import React, { useState } from 'react';
import { StageBar, part, useStages } from '../../../maths/visuals/Stages';
import { Breath, Ills } from './Pose';

/**
 * Air is a dotted line that moves. `in` and `out` name where it passes; the person faces us, so their right is on our left.
 * Steps follow the breathing card in the chapter file.
 */
export const KINDS = {
  surya: {
    tab: 'Surya Bhedhana', ills: 'O', key: 'Sun, so it heats. Right nostril in, left nostril out.', count: 'Repeat 3 to 5 times',
    steps: [['in', 'R', 'L', 'Close the left nostril. Breathe in through the right.'], ['hold', '', 'RL', 'Hold, with the chin lock and anal lock.'], ['out', 'L', 'R', 'Breathe out through the left. The next breath starts at the right again.']],
  },
  kapal: {
    tab: 'Kapalbhati', ills: 'DA', key: 'Short, forceful breaths out. The breath in happens by itself.', count: 'Cleans the airways', belly: true,
    steps: [['in', 'RL', '', 'Sit straight and let the belly fill on its own.'], ['out', 'RL', '', 'Pull the belly in sharply. Air is thrown out through the nose.'], ['in', 'RL', '', 'Let the belly go. Air comes back without effort.'], ['out', 'RL', '', 'Throw it out again, one quick stroke after another.']],
  },
  anulom: {
    tab: 'Anulom-Vilom', ills: 'AHB', key: 'The same breathing has two names. Write Anulom-Vilom for asthma, Nadi-Shodhana for hypertension and back pain.', count: '5 rounds, or 3 to 5 minutes',
    steps: [['in', 'L', 'R', 'Close the right nostril. Breathe in through the left for 5 counts.', 5], ['out', 'R', 'L', 'Change sides. Breathe out through the right for 10 counts.', 10], ['in', 'R', 'L', 'Breathe in through the same right nostril for 5 counts.', 5], ['out', 'L', 'R', 'Change sides. Breathe out through the left for 10 counts. That is one round.', 10]],
  },
  sheetali: {
    tab: 'Sheetali', ills: 'H', key: 'Cool air over a rolled tongue. It cools the body and lowers BP.', count: 'The cooling one', tongue: true,
    steps: [['normal', '', '', 'Roll the tongue into a tube.'], ['in', 'T', '', 'Breathe in slowly through the tube. The air arrives cool.'], ['out', 'RL', '', 'Close the mouth and breathe out slowly through the nose.']],
  },
};
const WAY = {
  R: 'M150 292C150 262 176 236 187 214C192 200 184 170 190 140',
  L: 'M250 292C250 262 224 236 213 214C208 200 216 170 210 140',
  T: 'M200 300V248',
};

function Air({ way, dir, k, on, cool }) {
  if (!on) return null;
  // the dots run up the line on the way in, and down it on the way out
  return <path className={`yg-air is-${dir} ${cool ? 'is-cool' : ''}`} d={WAY[way]} strokeDashoffset={(dir === 'in' ? -1 : 1) * k * 130} opacity={Math.min(1, k * 6) * (k > 0.97 ? 0.35 : 1)} />;
}

export function Breather({ id, bare = false }) {
  const p = KINDS[id];
  const { ref, s, stage, go } = useStages(p.steps.length, id === 'kapal' ? 1100 : id === 'anulom' ? 2600 : 2000);
  const i = Math.min(Math.max(0, Math.ceil(s) - 1), p.steps.length - 1); // a finished step stays on its own frame
  const [dir, open, shut, , count] = p.steps[i];
  const k = Math.min(1, s - i);
  const closed = (side) => (shut.includes(side) ? part(s, i, i + 0.15) : 0);
  const tongue = p.tongue ? (i === 0 ? part(s, 0.1, 0.8) : i === 1 ? 1 : 1 - part(s, 2, 2.25)) : 0;
  const belly = p.belly ? (dir === 'out' ? 1 - part(s, i, i + 0.35) : part(s, i, i + 0.8)) : null;
  return (
    <figure ref={ref} className="mx-fig pe-fig yg-fig">
      <div className="yg-stage">
        <Breath kind={dir} from={i ? p.steps[i - 1][0] : 'normal'} k={part(s, i, i + (dir === 'out' && p.belly ? 0.35 : 0.9))} />
        <svg className={`pe-scene yg-scene ${p.belly ? 'has-belly' : ''}`} viewBox={p.belly ? '0 0 520 310' : '-60 0 520 310'} role="img" aria-label={p.steps[i][3]}>
          <g className="yg-bust">
            <circle className="yg-hair" cx="200" cy="34" r="34" />
            <path className="yg-hair" d="M96 150C88 60 140 32 200 32S312 60 304 150C304 190 296 200 288 210H112C104 200 96 190 96 150Z" />
            <path className="yg-neckline" d="M168 236V300H232V236Z" />
            <path className="yg-face" d="M112 140C112 84 146 62 200 62S288 84 288 140C288 214 244 272 200 272S112 214 112 140Z" />
            <path className="yg-brow" d="M138 130q18-12 38-3M224 127q20-9 38 3" />
            <path className="yg-lash" d="M142 152q16 12 32 0M226 152q16 12 32 0" />
            <path className="yg-nose" d="M190 150C186 178 180 190 172 204Q176 216 190 212Q200 220 210 212Q224 216 228 204C220 190 214 178 210 150" />
            <ellipse className="yg-hole" cx="187" cy="209" rx="6.5" ry="4.2" />
            <ellipse className="yg-hole" cx="213" cy="209" rx="6.5" ry="4.2" />
            <path className="yg-mouth" d="M180 240Q200 250 220 240" opacity={1 - tongue} />
            <g opacity={tongue}><ellipse className="yg-hole" cx="200" cy="242" rx="17" ry="10" /><path className="yg-tongue" d="M187 242Q184 262 191 266Q200 258 209 266Q216 262 213 242Q200 252 187 242Z" /></g>
          </g>
          {['R', 'L', 'T'].map((w) => <Air key={w} way={w} dir={dir} k={k} on={open.includes(w)} cool={p.tongue && dir === 'in'} />)}
          {['R', 'L'].map((side) => <g key={side} className="yg-finger" transform={`translate(${(side === 'R' ? -1 : 1) * 60 * (1 - closed(side))} ${20 * (1 - closed(side))})`} opacity={closed(side)}><path d={side === 'R' ? 'M88 262L172 208' : 'M312 262L228 208'} /></g>)}
          {!p.belly && !p.tongue && <g className="yg-sides"><text x="54" y="196" textAnchor="middle" className={open.includes('R') ? 'is-on' : ''}>Right</text><text x="346" y="196" textAnchor="middle" className={open.includes('L') ? 'is-on' : ''}>Left</text></g>}
          {count && <g className="yg-count">{Array.from({ length: count }, (_, c) => <circle key={c} className={k * count > c + 0.2 ? 'is-on' : ''} cx={200 + (c - (count - 1) / 2) * 18} cy="16" r="6" />)}</g>}
          {p.belly && (
            <g className="yg-belly">
              <path className="yg-lap" d="M392 254H494" />
              <path className="yg-neckpiece" d="M412 58V84" />
              <path className="yg-torso" d={`M400 80C378 92 376 150 382 196C384 222 380 240 382 252Q412 262 440 252C${446 + 26 * belly} 236 ${448 + 36 * belly} 210 ${442 + 32 * belly} 184C${438 + 18 * belly} 160 452 140 446 112C442 92 432 82 420 80Z`} />
              <path className="yg-push" d={dir === 'out' ? 'M512 196H480m10-8l-10 8 10 8' : 'M484 196H514m-10-8l10 8-10 8'} opacity={k < 0.9 ? 1 : 0.3} />
              <text x="432" y="296" textAnchor="middle">belly</text>
            </g>
          )}
        </svg>
      </div>
      <StageBar captions={p.steps.map((x) => x[3])} stage={stage} go={go} />
      {!bare && <dl className="yg-facts"><div><dt>Remember</dt><dd>{p.key}</dd></div><div><dt>{p.count}</dt><dd><Ills codes={p.ills} /></dd></div></dl>}
    </figure>
  );
}

export function Breathing() {
  const [id, setId] = useState('surya');
  return (
    <div className="yg-group">
      <div className="mx-tabs" role="group" aria-label="Choose a pranayama">{Object.entries(KINDS).map(([x, p]) => <button key={x} type="button" aria-pressed={x === id} onClick={() => setId(x)}>{p.tab}</button>)}</div>
      <Breather key={id} id={id} />
    </div>
  );
}

/** Two breathing cards beside each other, for the look-alike questions. */
export const PranayamaFacts = ({ ids }) => <dl className="yg-facts">{ids.map((id) => <div key={id}><dt>{KINDS[id].tab}</dt><dd>{KINDS[id].key}</dd></div>)}</dl>;
