import { write } from './journey/letters';

/**
 * The first letter of the name. It stands on the line: the pen goes up each arm of the V and comes back the same way.
 * Its mark is the evening star, which sets between the arms as it does in the logo.
 */
const V = [1.34, [[0, 0], [0.5, 0], [0.5, 0], [0.24, 1.05], [0, 2.1], [0, 2.1], [0.24, 1.05], [0.5, 0], [0.5, 0], [0.8, 1.05], [1.16, 2.1], [1.16, 2.1], [0.8, 1.05], [0.5, 0], [0.5, 0], [0.9, 0], [1.34, 0.16]], [0.545, 1.72]];

/** The name of the site, written on the line at `y`, `w` wide from `x`. */
export const writeName = (x, y, w, fine = 8) => write([V, ...'esper'], x, y, w, w / 7, fine);
export const draw = (pts) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`).join('');
