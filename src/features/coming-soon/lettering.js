/**
 * "coming soon" as one pen stroke. The line it stands on is y = 0 and small letters are 50 tall.
 * Every letter is [curves, where the pen is when it leaves], so one letter runs into the next.
 */
const LETTERS = {
  // c is drawn up to its tip and back over itself, or it would close into an e
  c: ['C6 0 8 -7 8 -20C8 -38 18 -52 30 -51C36 -50 39 -46 38 -40C39 -46 36 -50 30 -51C18 -52 8 -38 8 -20C8 -4 18 0 28 0C36 0 44 -6 50 -14', 50],
  // o leaves from its top, so the letters after it start high
  o: ['C6 -26 16 -46 31 -48C12 -53 4 -34 6 -18C8 3 38 4 43 -20C47 -40 37 -50 29 -48C30 -37 44 -35 58 -42', 58],
  // an o that follows another o
  O: ['C8 -44 18 -48 31 -48C12 -53 4 -34 6 -18C8 3 38 4 43 -20C47 -40 37 -50 29 -48C30 -37 44 -35 58 -42', 58],
  m: ['C4 -46 8 -50 13 -50C16 -40 13 -14 11 0C13 -20 21 -50 33 -50C43 -50 39 -20 37 0C39 -20 47 -50 59 -50C69 -50 65 -24 64 -12C63 1 72 1 83 -14', 83],
  i: ['C6 -22 13 -36 17 -50C15 -34 12 -20 12 -12C12 2 23 2 33 -14', 33],
  n: ['C4 -22 9 -40 13 -50C16 -40 13 -14 11 0C13 -20 21 -50 35 -50C47 -50 42 -24 41 -12C40 1 48 1 59 -14', 59],
  g: ['C8 -28 20 -46 38 -47C17 -54 4 -32 6 -16C8 4 34 2 41 -46C40 -20 40 10 35 30C30 50 10 50 10 36C10 20 42 6 58 -14', 58],
  ' ': ['C8 -6 18 0 34 0', 34],
  s: ['C10 -3 22 -30 27 -55C28 -40 42 -30 40 -14C38 3 17 4 9 -7C20 5 44 2 56 -14', 56],
  // the last letter comes down to the line and carries on along it
  N: ['C4 -46 9 -50 13 -50C16 -40 13 -14 11 0C13 -20 21 -50 35 -50C47 -50 42 -24 42 -12C42 -3 48 0 60 0', 60],
};

function write(word) {
  let x = 0;
  let path = 'M0 0';
  const dots = [];
  [...word].forEach((l) => {
    const [curves, width] = LETTERS[l];
    if (l === 'i') dots.push([x + 17, -72]);
    path += curves.replace(/(-?[\d.]+) (-?[\d.]+)/g, (_, a, b) => `${Number(a) + x} ${b}`);
    x += width;
  });
  return { path, dots, width: x };
}

export const LETTERING = write('coming soON');
