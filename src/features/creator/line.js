import { curve } from '../drawings/draw';

/** A bezier curve as points. */
export const bend = (a, b, c, d, n = 30) =>
  curve(n, (u) => {
    const v = 1 - u;
    return [0, 1].map((i) => v ** 3 * a[i] + 3 * v * v * u * b[i] + 3 * v * u * u * c[i] + u ** 3 * d[i]);
  });

/** Where the line leaves the first screen: under the portrait, or at the right when the name stands below it. */
export const leavesAt = (slot, hero) => (hero.bottom - slot.bottom > 160 ? hero.left + hero.width * 0.87 : (slot.left + slot.right) / 2);
