import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Tex } from '../MathBits';
import { Dial } from './Picture';
import Plot, { Legend } from './Plot';
import { StageBar, lerp, part, useStages } from './Stages';
import { useCalm } from '../../../utils/motion';

const { sin, cos, PI } = Math;

/** What each picture says, part by part. */
const SAYS = {
  P1: [
      'This is $\\sin x$. Integrating it is easy.',
      'Square it. The dips flip up, and no formula fits $\\sin^2 x$ directly.',
      'Look again: it is a plain cosine wave sitting on the line $\\frac12$. That is why $\\sin^2 x = \\frac12 - \\frac12\\cos 2x$.',
    ],
  P2: ['Multiply two waves, $2\\sin 3x\\cos x$. The result looks uneven, and you cannot integrate a product directly.', 'It was two plain waves added together all along: $\\sin 4x + \\sin 2x$. Each one integrates in a single step.'],
  P3: ['A power of $e$ with a log inside. It looks frightening and is not.', 'The number in front of the log hops up and becomes the power of $x$.', 'Now $e$ and $\\log$ undo each other. Only $x^3$ is left, and the power rule finishes it.'],
  P4: [
    'A square of side $x$, and the $x$ term drawn as two equal strips. Each strip is half of $b$ wide.',
    'Turn one strip and place it below. It is almost a bigger square. One corner is missing.',
    'The missing corner is half of $b$, squared. Add it to complete the square, then take it away again.',
  ],
  P5: ['The top of $\\frac{x^2 + 1}{x - 1}$ has the bigger power, so the curve keeps climbing.', 'Divide and you get the line $x + 1$. The curve hugs it.', 'The gap is the leftover, $\\frac{2}{x - 1}$. Now both parts are easy to integrate.'],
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

const Squares = () => (
  <Wave
    label="The square of sine is a cosine wave lifted to one half"
    view={{ x: [0, 2 * PI], y: [-1.1, 1.3], pi: true }}
    captions={SAYS.P1}
    draw={(s) => {
      const k = part(s, 1.05, 1.9);
      return [
        { k: 'curve', f: () => 0.5, dom: [0, 2 * PI], tone: 'b', dash: true, p: part(s, 2, 2.5), read: false },
        { k: 'area', f: (x) => sin(x) ** 2, g: () => 0.5, dom: [0, 2 * PI], tone: 'b', p: part(s, 2.3, 3) },
        { k: 'curve', f: sin, dom: [0, 2 * PI], tone: 'q', dash: true, read: false, o: k },
        { k: 'curve', f: (x) => lerp(sin(x), sin(x) ** 2, k), dom: [0, 2 * PI], tone: 'a', p: part(s, 0, 0.9), bold: true },
      ];
    }}
    legend={(s) => [{ label: '$\\sin x$', tone: s > 1.5 ? 'q' : 'a', dash: s > 1.5 }, { label: '$\\sin^2 x$', tone: 'a', on: s > 1.5 }, { label: 'The middle line, $\\frac12$', tone: 'b', dash: true, on: s > 2.3 }]}
  />
);

const TwoWaves = () => (
  <Wave
    label="One product of waves splits into two plain waves"
    view={{ x: [0, 2 * PI], y: [-2.2, 2.2], pi: true }}
    captions={SAYS.P2}
    draw={(s) => {
      const f = (x) => 2 * sin(3 * x) * cos(x);
      const k = part(s, 1.05, 1.95);
      return [
        { k: 'curve', f, dom: [0, 2 * PI], tone: k ? 'q' : 'a', dash: k > 0, bold: !k, p: part(s, 0, 0.95), read: !k },
        { k: 'curve', f: (x) => lerp(f(x), sin(4 * x), k), dom: [0, 2 * PI], tone: 'a', o: k ? 1 : 0 },
        { k: 'curve', f: (x) => lerp(f(x), sin(2 * x), k), dom: [0, 2 * PI], tone: 'b', o: k ? 1 : 0, bold: true },
      ];
    }}
    legend={(s) => [{ label: '$2\\sin 3x\\cos x$', tone: s > 1 ? 'q' : 'a', dash: s > 1 }, { label: '$\\sin 4x$', tone: 'a', on: s > 1.7 }, { label: '$\\sin 2x$', tone: 'b', on: s > 1.7 }]}
  />
);

const HOPS = ['e^{\\,3\\log x}', 'e^{\\,\\log x^{3}}', 'x^{3}'];

function Hop() {
  const reduce = useCalm();
  const captions = SAYS.P3;
  const { ref, stage, go } = useStages(3, 500);
  return (
    <figure ref={ref} className="mx-fig">
      <div className="mx-hopbox">
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={stage} initial={reduce ? false : { opacity: 0, y: 24, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={reduce ? { opacity: 0 } : { opacity: 0, y: -18, scale: 1.04 }} transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}>
            <Tex>{HOPS[stage]}</Tex>
          </motion.span>
        </AnimatePresence>
      </div>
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

const Divide = () => {
  const f = (x) => (x * x + 1) / (x - 1);
  return (
    <Wave
      label="A top-heavy fraction is a straight line plus a small leftover"
      view={{ x: [0, 8], y: [0, 14] }}
      captions={SAYS.P5}
      draw={(s) => [
        { k: 'area', f, g: (x) => x + 1, dom: [1.2, 8], tone: 'c', p: part(s, 2, 2.8) },
        { k: 'curve', f: (x) => x + 1, dom: [0, 8], tone: 'b', p: part(s, 1, 1.8) },
        { k: 'curve', f, dom: [1.12, 8], tone: 'a', p: part(s, 0, 0.9), bold: true },
      ]}
      legend={(s) => [{ label: '$\\frac{x^2+1}{x-1}$', tone: 'a' }, { label: 'Quotient, $x + 1$', tone: 'b', on: s > 1.5 }, { label: 'Leftover, $\\frac{2}{x-1}$', tone: 'c', kind: 'area', on: s > 2.5 }]}
    />
  );
};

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

const PICTURES = { 'MATH12-CH07': { P1: Squares, P2: TwoWaves, P3: Hop, P4: Tiles, P5: Divide, P6: Flip } };

/** The words of a warm-up's picture, or nothing when it has none. */
export const warmWords = (chapter, id) => (PICTURES[chapter]?.[id] ? SAYS[id] : null);

export default function WarmPicture({ chapter = 'MATH12-CH07', id }) {
  const View = PICTURES[chapter]?.[id];
  return View ? <View /> : null;
}
