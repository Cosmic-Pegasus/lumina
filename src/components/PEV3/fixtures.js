/**
 * Every fixture in the PE course is computed here, so a picture can never disagree with a formula.
 * Conventions follow the CBSE textbook: teams run 1…N down the page, the first half is the upper half,
 * and byes go lower-last, upper-first, lower-first, upper-last, then one place inward.
 */

export const isPower = (n) => n > 0 && (n & (n - 1)) === 0;

/** All the numbers written above a knock-out bracket. */
export function knockout(n) {
  const rounds = Math.ceil(Math.log2(n));
  const size = 2 ** rounds;
  const byes = size - n;
  const upper = Math.ceil(n / 2);
  const upperByes = Math.floor(byes / 2);
  return {
    n, size, rounds, byes, upper, lower: n - upper, upperByes, lowerByes: byes - upperByes,
    matches: n - 1, playing: n - byes, first: (n - byes) / 2,
  };
}

/** Teams in the order they receive byes (or the slots seeds take). */
export function byeOrder(n, count = knockout(n).byes) {
  const { upper } = knockout(n);
  const out = [];
  for (let i = 0; out.length < count; i += 1) {
    const deep = Math.floor(i / 4);
    out.push([n - deep, 1 + deep, upper + 1 + deep, upper - deep][i % 4]);
  }
  return out;
}

export const BYE_PLACE = ['Bottom of the lower half', 'Top of the upper half', 'Top of the lower half', 'Bottom of the upper half'];

/**
 * The bracket as columns. Column 0 is the list of teams. Each later entry knows the two it came from,
 * or the one it came from when a bye carries a team straight across.
 */
export function bracket(n) {
  const k = knockout(n);
  const bye = byeOrder(n);
  const teams = Array.from({ length: n }, (_, i) => ({ id: `t${i + 1}`, team: i + 1, bye: bye.indexOf(i + 1) + 1 }));
  const cols = [teams];
  let no = 0;
  const second = [];
  for (let i = 0; i < n; i += 1) {
    if (teams[i].bye) second.push({ id: `b${teams[i].team}`, team: teams[i].team, from: [teams[i].id], through: true });
    else {
      no += 1;
      second.push({ id: `m${no}`, no, round: 1, from: [teams[i].id, teams[i + 1].id] });
      i += 1;
    }
  }
  cols.push(second);
  for (let r = 2; r <= k.rounds; r += 1) {
    const prev = cols[r - 1];
    cols.push(Array.from({ length: prev.length / 2 }, (_, i) => ({ id: `m${no += 1}`, no, round: r, from: [prev[i * 2].id, prev[i * 2 + 1].id] })));
  }
  return { ...k, cols };
}

export const roundName = (r, rounds) => (r === rounds ? 'Final' : r === rounds - 1 ? 'Semi-final' : r === rounds - 2 && rounds > 3 ? 'Quarter-final' : `Round ${r}`);

/** All the numbers written above a league fixture. */
export const league = (n) => ({
  n, single: (n * (n - 1)) / 2, double: n * (n - 1), rounds: n % 2 ? n : n - 1, perRound: Math.floor(n / 2), odd: n % 2 === 1,
  grid: (n % 2 ? n + 2 : n + 1),
});

/** Round r (from 0) of the cyclic method, as rows of [left, right]. 'Bye' or team 1 stays top right. */
export function cyclic(n, r) {
  const pin = n % 2 ? 'Bye' : 1;
  const rows = Math.ceil(n / 2);
  // clockwise from the top left, stepping over the pinned corner
  const ring = n % 2 ? [n, ...Array.from({ length: n - 1 }, (_, i) => i + 1)] : [n, ...Array.from({ length: n - 2 }, (_, i) => i + 2)];
  const size = ring.length;
  const at = (slot) => ring[(((slot - r) % size) + size) % size];
  return Array.from({ length: rows }, (_, i) => [at(i ? size - i : 0), i ? at(i) : pin]);
}

export const staircase = (n) => Array.from({ length: n - 1 }, (_, i) => Array.from({ length: n - 1 - i }, (_, j) => [i + 1, i + 2 + j]));

/** Round number for each cell above the diagonal. An odd league borrows the next even one and calls its last team Bye. */
export function tabular(n) {
  const even = n + (n % 2);
  const m = even - 1;
  const names = Array.from({ length: even }, (_, i) => (n % 2 && i === even - 1 ? 'Bye' : String.fromCharCode(65 + i)));
  const round = (i, j) => ((((j === even - 1 ? 2 * i : i + j) - 1) % m) + m) % m + 1;
  const cells = [];
  for (let i = 0; i < even; i += 1) for (let j = i + 1; j < even; j += 1) cells.push({ i, j, round: round(i, j) });
  return { names, rounds: m, size: even + 1, cells };
}
