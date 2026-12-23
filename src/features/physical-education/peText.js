/** Turns the short-hand of the chapter file into words and proper maths. */

const CODE = '(?:KW|VIS|MB|CK|WN|F|H)\\d{2}';
const SWAPS = [
  // codes that only the file needs
  [/\bApply F01 and odd-team split F02\b/g, 'Total matches first, then the odd-team split'],
  [/\bFollow H\d+:\s*/g, ''],
  [/\bexact KW\d+-KW\d+ buzzwords\b/g, 'the exact key words'],
  [new RegExp(`\\s*\\((?:${CODE})(?:\\s*[-,&]\\s*${CODE})*(?:\\s*(if [^)]*))?\\)`, 'g'), (_, tail) => (tail ? ` (${tail})` : '')],
  [new RegExp(`;\\s*${CODE}\\b`, 'g'), ''],
  [new RegExp(`\\s*\\b${CODE}\\b`, 'g'), ''],
  [/\bUH\/LH = (\d+)\/(\d+)/g, 'upper half $1, lower half $2'],
  [/\bUH_B\/LH_B = (\d+)\/(\d+)/g, 'upper byes $1, lower byes $2'],
  [/\bN=(\d+)\/(\d+)/g, 'N = $1 or $2'],
  [/\bN=(?=\d)/g, 'N = '],
  [/\b3M and 5M\b/g, '3-mark and 5-mark'],
  [/\bL-U-L-U\b/g, 'lower, upper, lower, upper'],
  [/\bT(\d+)-T(\d+)\b/g, 'T$1 to T$2'],
  [/\b(W?\d+)v(W?\d+)\b/g, '$1 v $2'],
  [/\b([\d.]+)M to ([\d.]+)M\b/g, (_, a, b) => `${a.replace(/^0\.5$/, 'half').replace('.5', '½')} to ${b === '1' ? '1 mark' : `${b} marks`}`],
  [/\bUH_B\/LH_B\b/g, 'upper/lower byes'],
  [/\bUH\/LH\b/g, 'upper/lower half'],
  [/\bUH_B\b/g, 'upper-half byes'],
  [/\bLH_B\b/g, 'lower-half byes'],
  [/\bUH = LH\b/g, 'Both halves'],
  [/\bUH\b/g, 'upper half'],
  [/\bLH\b/g, 'lower half'],
  [/\bSQP\b/g, 'Sample paper'],
  [/\bPOSDC\b|\bP-O-S-D-C\b/g, 'POSDC'],
  // signs
  [/\s*->\s*/g, ' → '],
  [/\s*!=\s*/g, ' ≠ '],
  [/\s*>=\s*/g, ' ≥ '],
  [/(\d)\s*x\s*(?=\d)/g, '$1 × '],
  [/\)\s*x\s*(?=\d|\()/g, ') × '],
  [/\)x\(/g, ') × ('],
  [/\[(\(N(?:_B)?[+-]1\)\/2)\]/g, ', $1'],
  [/\b0\.5M\b/g, 'half a mark'],
  [/\b1\.5M\b/g, '1½ marks'],
  [/\b1M\b/g, '1 mark'],
  [/\b(\d)-(\d)M\b/g, '$1 to $2 marks'],
  [/\b(\d)M\b/g, '$1 marks'],
  [/ {2,}/g, ' '],
  [/ ([,.;])/g, '$1'],
];

const sym = (s) => s
  .replace(/N_B/g, 'N_{B}')
  .replace(/\^(\d+|k)/g, '^{$1}')
  .replace(/\s*×\s*/g, ' \\times ')
  .replace(/\s*≥\s*/g, ' \\ge ')
  .replace(/%/g, '\\%');
const words = (s) => (/[A-Za-z]{2}/.test(s.replace(/N_B/g, '')) ? `\\text{${s.trim()}}` : sym(s.trim()));
const bare = (s) => s.replace(/^\((.*)\)$/, '$1');

const PAREN = '\\([^()$]*\\)';
const ATOM = '(?:N_B|N|\\d+)';
const MATHS = [
  // (points obtained / points possible) × 100
  [/\(([^()/$|]+?)\s*\/\s*([^()/$|]+?)\)\s*×\s*100/g, (_, a, b) => `\\frac{${words(a)}}{${words(b)}} \\times 100`],
  // N(N-1)/2, 6(5)/2, (7 × 6)/2, (N - N_B) / 2, (N+1)/2
  [new RegExp(`(${ATOM}?${PAREN})\\s*/\\s*(\\d+)`, 'g'), (_, a, b) => `\\frac{${sym(bare(a))}}{${b}}`],
  [/\b(N_B|N)\/2\b/g, (_, a) => `\\frac{${sym(a)}}{2}`],
  [/(?<== )(\d+)\/(\d+)\b/g, (_, a, b) => `\\frac{${a}}{${b}}`],
  // powers
  [new RegExp(`(${PAREN}|\\b\\d+)\\^(\\d+|k)(\\s*-\\s*N\\b)?`, 'g'), (_, a, p, t = '') => `${sym(a)}^{${p}}${t.replace(/\s/g, '')}`],
  [/\bN\((N ?[+-] ?1)\)/g, (_, a) => `N(${a.replace(/ /g, '')})`],
  [/\((N) ?([+-]) ?(\d)\)(?: × \(N ?[+-] ?\d\))?/g, (m) => sym(m)],
  [/\b(N_B|N) ?([+-]) ?(N_B|\d+)(?![\w-])/g, (_, a, o, b) => `${sym(a)} ${o} ${sym(b)}`],
  [/\bN_B\b/g, () => 'N_{B}'],
  [/(?<![\w-])(N|k)(?![\w-])/g, (_, a) => a],
];

const outside = (s, re, fn) => s.split(/(\$[^$]+\$)/).map((p, i) => (i % 2 ? p : p.replace(re, (...a) => `$${fn(...a)}$`))).join('');

export function fmt(raw) {
  if (typeof raw !== 'string') return raw;
  let s = raw;
  SWAPS.forEach(([re, to]) => { s = s.replace(re, to); });
  MATHS.forEach(([re, fn]) => { s = outside(s, re, fn); });
  s = s.trim();
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const KEEP = /(^|_)(id|ref|refs|component|part|type|mode|variant|exam_use|schema_version|spec|terms?)$/;
/** Every sentence in the file, cleaned once. Pictures keep their raw spec. */
export function fmtDeep(x, key = '') {
  if (KEEP.test(key)) return x;
  if (Array.isArray(x)) return x.map((v) => fmtDeep(v, key));
  if (x && typeof x === 'object') return Object.fromEntries(Object.entries(x).map(([k, v]) => [k, fmtDeep(v, k)]));
  return fmt(x);
}

/** One written line per idea: "a | b" and long arrows become rows. */
export const rows = (s) => String(s || '').split(/\s+\|\s+/).map((r) => r.trim()).filter(Boolean).map((r) => r.charAt(0).toUpperCase() + r.slice(1));

/** "1.5M to 2M" was already turned to words by fmt; "0.5M" on its own is a number of marks. */
export const marksIn = (s) => (typeof s === 'number' ? s : parseFloat(String(s).replace(/half a mark/i, '0.5').replace(/(\d)½/, '$1.5')) || 0);

export const plain = (s) => String(s || '')
  .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '$1/$2').replace(/\\times/g, '×').replace(/\\ge/g, '≥').replace(/\\text\{([^}]*)\}/g, '$1').replace(/[${}\\]/g, '');
