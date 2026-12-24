import React, { useState } from 'react';
import { Dial } from './Picture';
import Plot, { Legend } from './Plot';
import { StageBar, lerp, part, useStages } from './Stages';

const { sin, cos, PI } = Math;

/** What each picture says, part by part. Other warm-ups name a picture of the chapter file. */
const SAYS = {
  P4: [
    'A square of side $x$, and the $x$ term drawn as two equal strips. Each strip is half of $b$ wide.',
    'Turn one strip and place it below. It is almost a bigger square. One corner is missing.',
    'The missing corner is half of $b$, squared. Add it to complete the square, then take it away again.',
  ],
  P6: ['Take $u = \\sin x - \\cos x$. It is below zero until $\\frac{\\pi}{4}$, then above.', 'A square root is never negative, so $\\sqrt{u^2}$ cannot be this dip.', 'Flip only the dip. That is $|u|$: write $-u$ before $\\frac{\\pi}{4}$ and $u$ after it.'],
};

/** Curves drawn for one warm-up idea. */
function Wave({ captions, view, draw, legend, label }) {
  const { ref, s, stage, go } = useStages(captions.length, 1500);
  return (
    <figure ref={ref} className="mx-fig">
      <Plot view={view} layers={draw(s)} label={label}><Legend rows={legend(s)} /></Plot>
      <StageBar captions={captions} stage={stage} go={go} />
    </figure>
  );
}

function Tiles() {
  const [b, setB] = useState(6);
  const { ref, s, stage, go } = useStages(3, 1100);
  const u = 17;
  const x = 118;
  const h = (b / 2) * u;
  const [ox, oy] = [46, 34];
  const move = part(s, 1.05, 1.8);
  const fill = part(s, 2.05, 2.7);
  const half = b / 2;
  return (
    <figure ref={ref} className="mx-fig">
      <svg className="mx-tiles" viewBox="0 0 340 226" role="img" aria-label="Two strips and a corner complete the square">
        <rect className="tone-a" x={ox} y={oy} width={x} height={x} opacity={part(s, 0, 0.4)} />
        <rect className="tone-b" x={ox + x} y={oy} width={h} height={x} opacity={part(s, 0.3, 0.7)} />
        <g transform={`translate(${lerp(ox + x + h, ox, move)} ${lerp(oy, oy + x, move)}) rotate(${90 * move}) translate(0 ${-x * move})`}>
          <rect className="tone-b" width={h} height={x} opacity={part(s, 0.5, 0.9)} />
        </g>
        <rect className="tone-c" x={ox + x} y={oy + x} width={h} height={h} opacity={0.12 + 0.88 * fill} strokeDasharray={fill ? undefined : '4 4'} style={{ visibility: s > 1.8 ? 'visible' : 'hidden' }} />
        <text x={ox + x / 2} y={oy + x / 2 + 6} textAnchor="middle">x²</text>
        <text x={ox + x / 2} y={oy - 11} textAnchor="middle">x</text>
        <text x={ox - 16} y={oy + x / 2 + 6} textAnchor="middle">x</text>
        <text className="is-b" x={ox + x + h / 2} y={oy - 11} textAnchor="middle">{half}</text>
        {move < 0.05 && <text className="is-b" x={ox + x + h * 1.5} y={oy - 11} textAnchor="middle">{half}</text>}
        {move > 0.95 && <text className="is-b" x={ox - 16} y={oy + x + h / 2 + 6} textAnchor="middle">{half}</text>}
        {fill > 0.9 && <text className="is-c" x={ox + x + h / 2} y={oy + x + h / 2 + 6} textAnchor="middle">{half * half}</text>}
      </svg>
      <div className="mx-dialbox is-live"><Dial dial={{ name: 'Change $b$', min: 4, max: 8, step: 2 }} v={b} set={setB} show={`$x^2 + ${b}x$`} /></div>
      <StageBar
        captions={[
          `A square of side $x$, and $${b}x$ drawn as two equal strips of width $${half}$.`,
          'Turn one strip and place it below. It is almost a bigger square. One corner is missing.',
          `The missing corner is $${half} \\times ${half} = ${half * half}$. So $x^2 + ${b}x = (x + ${half})^2 - ${half * half}$.`,
        ]}
        stage={stage} go={go}
      />
    </figure>
  );
}

const Flip = () => {
  const u = (x) => sin(x) - cos(x);
  const z = PI / 4;
  return (
    <Wave
      label="Modulus flips the part below the axis upward"
      view={{ x: [0, PI], y: [-1.3, 1.6], pi: true }}
      captions={SAYS.P6}
      draw={(s) => {
        const k = 1 - 2 * part(s, 2.05, 2.8);
        return [
          { k: 'area', f: (x) => u(x) * k, dom: [0, z], tone: k > 0 ? 'neg' : 'b', p: part(s, 1, 1.6) },
          { k: 'v', x: z, tone: 'q', p: part(s, 0.6, 1) },
          { k: 'curve', f: u, dom: [0, PI], tone: 'q', dash: true, o: part(s, 2, 2.3), read: false },
          { k: 'curve', f: (x) => (x < z ? u(x) * k : u(x)), dom: [0, PI], tone: 'a', p: part(s, 0, 0.9), bold: true },
        ];
      }}
      legend={(s) => [{ label: '$u = \\sin x - \\cos x$', tone: s > 2 ? 'q' : 'a', dash: s > 2 }, { label: '$|u|$', tone: 'a', on: s > 2.6 }]}
    />
  );
};

const PICTURES = { 'MATH12-CH07': { P4: Tiles, P6: Flip } };

/** The words of a warm-up's picture, or nothing when it has none. */
export const warmWords = (chapter, id) => (PICTURES[chapter]?.[id] ? SAYS[id] : null);

export default function WarmPicture({ chapter = 'MATH12-CH07', id }) {
  const View = PICTURES[chapter]?.[id];
  return View ? <View /> : null;
}
