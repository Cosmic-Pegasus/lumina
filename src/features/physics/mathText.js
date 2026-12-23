/**
 * Physics text → readable maths.
 *
 * Content arrives in three shapes:
 *   1. proper LaTeX inside $…$ (keep it, render it big enough to read),
 *   2. plain-text maths typed by an AI or an author: "sigma/(2 e0)", "1.6 x 10^-19 C", "q_enc", "kq/r^2",
 *   3. long board-working lines in LaTeX that chain several equations on one line.
 *
 * This module turns all three into segments the UI can lay out: prose, inline maths, display maths
 * (one expression per line) and highlighted quantities. It is pure (no React) so it can be tested in node.
 */

/* ── Vocabulary ──────────────────────────────────────────────────────── */

const GREEK = {
  alpha: '\\alpha', beta: '\\beta', gamma: '\\gamma', delta: '\\delta', Delta: '\\Delta', epsilon: '\\epsilon',
  theta: '\\theta', lambda: '\\lambda', mu: '\\mu', pi: '\\pi', rho: '\\rho', sigma: '\\sigma', tau: '\\tau',
  phi: '\\phi', Phi: '\\Phi', omega: '\\omega', Omega: '\\Omega',
};
const UNI_SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '+' };
const EPS0 = new Set(['e0', 'eps0', 'epsilon0', 'ε0', 'ε₀']);
const FUNCS = { sin: '\\sin', cos: '\\cos', tan: '\\tan', ln: '\\ln', log: '\\log', exp: '\\exp' };
const UNICODE_GREEK = { 'σ': '\\sigma', 'λ': '\\lambda', 'ρ': '\\rho', 'θ': '\\theta', 'φ': '\\phi', 'π': '\\pi', 'τ': '\\tau', 'ε': '\\epsilon', 'μ': '\\mu', 'Δ': '\\Delta', 'Φ': '\\Phi', 'ω': '\\omega' };

/** Words of ≤3 letters that are English, not maths, unless glued to an operator ("a/2", "2a"). */
const STOP = new Set(
  ('a an and or the of to in on at is be by as it if per for not are its via vs all has was so do no up we he me my am us any ' +
    'can but out off two one new old set get use may see end top own how why who now yes let her him his our she say did got ' +
    'had put way few lot big low max min net sum tip key ask add cut fix run let i ie eg etc ok far near box cap law use rod ' +
    'too yet own also')
    .split(/\s+/)
    .filter(Boolean)
);

/** Units that may follow a number. Longest first so "mC" wins over "m". */
const UNIT_RE = /^(?:μC|uC|mC|nC|pC|kg|km|cm|mm|nm|Nm|eV|Hz|rad|deg|N|C|m|s|J|V|W|g)(?![A-Za-z0-9_])/;
const unitLatex = (u) => {
  if (u === 'uC' || u === 'μC') return '\\mu\\mathrm{C}';
  if (u === 'deg') return '^{\\circ}';
  return `\\mathrm{${u}}`;
};

const isDigit = (c) => c >= '0' && c <= '9';
const isLetter = (c) => /[A-Za-z]/.test(c || '');
const isAlnum = (c) => /[A-Za-z0-9]/.test(c || '');

/* ── Plain-text expression scanner ───────────────────────────────────── */

const OPS = {
  '=': '=', '+': '+', '-': '-', '−': '-', '*': '*', '·': '*', '×': 'x', '/': '/', '<': '<', '>': '>', '≤': '\\le',
  '≥': '\\ge', '≈': '\\approx', '∝': '\\propto', '±': '\\pm', '→': '\\to', '<=': '\\le', '>=': '\\ge', '!=': '\\ne',
};
const STRONG_OPS = new Set(['=', '*', 'x', '/', '\\le', '\\ge', '\\approx', '\\propto', '\\ne']);

function subLatex(sub) {
  const s = sub.replace(/^\{|\}$/g, '');
  if (/^[A-Za-z]{2,}$/.test(s)) return `_{\\text{${s}}}`;
  return `_{${s}}`;
}

/** Scan a run of letters/digits that starts with a letter: q1q2, kq, E0, sigma, epsilon, sqrt. */
function scanWord(s, i) {
  let j = i;
  while (j < s.length && isAlnum(s[j])) j += 1;
  return s.slice(i, j);
}

/**
 * Parse one factor at s[i]. Returns { end, latex, kind, strong } or null.
 * kind: 'num' | 'ident' | 'group' | 'qty'
 */
function scanFactor(s, i, ctx) {
  const c = s[i];
  if (c === undefined) return null;
  let latex = '';
  let kind = '';
  let strong = false;
  let j = i;

  if (isDigit(c) || (c === '.' && isDigit(s[i + 1]))) {
    const m = /^\d*\.?\d+/.exec(s.slice(i));
    latex = m[0];
    j = i + m[0].length;
    kind = 'num';
  } else if (c === '(') {
    const inner = scanExpr(s, i + 1, { ...ctx, inParen: true });
    if (!inner || s[inner.end] !== ')') return null;
    latex = `(${inner.latex})`;
    j = inner.end + 1;
    kind = 'group';
    strong = inner.strong;
    ctx.groupInner = inner;
  } else if (UNICODE_GREEK[c]) {
    latex = UNICODE_GREEK[c];
    j = i + 1;
    if (c === 'ε' && (s[j] === '0' || s[j] === '₀')) {
      latex = '\\epsilon_0';
      j += 1;
    }
    kind = 'ident';
    strong = true;
  } else if (isLetter(c)) {
    if (isLetter(s[i - 1])) return null; // never start inside a word (after a digit is fine: 2EA, 6ε0)
    if (isDigit(s[i - 1]) && /^(?:st|nd|rd|th|D)(?![A-Za-z0-9])/.test(s.slice(i))) return null; // 2nd, 3D
    const word = scanWord(s, i);
    j = i + word.length;
    const lower = word.toLowerCase();
    const before = s[i - 1] || ' ';
    const after = s[j] || ' ';
    const glued = /[/*^(·×]/.test(before) || isDigit(before) || /[/^_*·)]/.test(after);
    if (word === 'sqrt' && s[j] === '(') {
      const inner = scanExpr(s, j + 1, { ...ctx, inParen: true });
      if (!inner || s[inner.end] !== ')') return null;
      latex = `\\sqrt{${inner.latex}}`;
      j = inner.end + 1;
      strong = true;
    } else if (EPS0.has(word)) {
      latex = '\\epsilon_0';
      strong = true;
    } else if (GREEK[word] || GREEK[lower]) {
      latex = GREEK[word] || GREEK[lower];
      strong = true;
    } else if (FUNCS[lower] && (s[j] === '(' || s[j] === ' ')) {
      latex = FUNCS[lower];
      // the argument follows as its own factor
      kind = 'func';
    } else {
      // A short run of single-letter variables, each optionally followed by digits (q1q2, kq, E0, F12)
      const letters = word.replace(/\d/g, '');
      if (letters.length > 3) return null;
      if (STOP.has(lower) && !glued) return null;
      if (/^[A-Z][a-z]{1,2}$/.test(word) && !glued) return null; // "The", "Use", "Net" starting a sentence
      if (word.length > 1 && /^(?:cm|mm|nm|km|kg|Hz|eV|Nm|mC|nC|pC|uC|rad)$/.test(word)) {
        latex = word === 'uC' ? '\\mu\\mathrm{C}' : `\\mathrm{${word}}`;
        j = i + word.length;
        kind = 'ident';
        return finishFactor(s, j, latex, kind, true, ctx);
      }
      latex = word.replace(/([A-Za-z])(\d+)/g, (_, l, d) => {
        strong = true;
        return `${l}_{${d}}`;
      });
      if (letters.length > 1 && !glued && !/\d/.test(word)) return null; // "EA" alone is too ambiguous
    }
    kind = kind || 'ident';
  } else {
    return null;
  }

  return finishFactor(s, j, latex, kind, strong, ctx);
}

/** Postfixes (_sub, ^pow, prime) and a trailing unit. */
function finishFactor(s, j, latex, kind, strong, ctx) {
  for (;;) {
    if (s[j] === '_' && /_\{/.test(latex)) return null; // snake_case_words are not maths
    if (s[j] === '_' && (isAlnum(s[j + 1]) || s[j + 1] === '{')) {
      const m = /^_(\{[^{}]*\}|[A-Za-z0-9]+)/.exec(s.slice(j));
      if (!m) break;
      latex += subLatex(m[1]);
      j += m[0].length;
      strong = true;
      continue;
    }
    if (s[j] === '^') {
      const m = /^\^(\([^()]*\)|[-+−]?\d*\.?\d+|[-+−]?[A-Za-z]\d*)/.exec(s.slice(j));
      if (!m) break;
      const p = m[1].replace(/^\(|\)$/g, '').replace(/−/g, '-');
      latex = kind === 'group' || latex.length > 1 && !/^\\[a-zA-Z]+$/.test(latex) && !/_\{/.test(latex) && kind !== 'num' ? `{${latex}}^{${p}}` : `${latex}^{${p}}`;
      j += m[0].length;
      strong = true;
      continue;
    }
    const sup = /^[⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/.exec(s.slice(j, j + 6)); // r², (r² + a²)³
    if (sup) {
      const p = [...sup[0]].map((c) => UNI_SUP[c]).join('');
      latex = kind === 'group' ? `{${latex}}^{${p}}` : `${latex}^{${p}}`;
      j += sup[0].length;
      continue;
    }
    if (s[j] === "'" && kind === 'ident' && !isLetter(s[j + 1])) {
      latex += "'";
      j += 1;
      continue;
    }
    break;
  }

  // A number (or 10^n) may carry a unit: "12 cm", "1.6 x 10^-19 C", "5 N/C", "8.85 x 10^-12 C^2 N^-1 m^-2"
  if (kind === 'num' || ctx.lastWasTimes) {
    const unit = scanUnitChain(s, j);
    if (unit) {
      latex += unit.latex;
      j = unit.end;
      kind = 'qty';
      if (unit.strong) strong = true;
      const usup = /^[⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+/.exec(s.slice(j, j + 6)); // 5 m²
      if (usup) {
        latex += `^{${[...usup[0]].map((c) => UNI_SUP[c]).join('')}}`;
        j += usup[0].length;
      }
    }
  }
  if (kind === 'num' && (s[j] === '°')) {
    latex += '^{\\circ}';
    j += 1;
    kind = 'qty';
  }
  return { end: j, latex, kind, strong };
}

function scanUnitChain(s, i) {
  let j = i;
  const parts = [];
  let strong = false;
  for (;;) {
    const sep = /^(\s?\/\s?|\s|·)/.exec(s.slice(j));
    const k = j + (sep ? sep[0].length : 0);
    if (!sep && parts.length) break;
    if (parts.length === 0 && !(sep && /\s/.test(sep[0]))) {
      if (!UNIT_RE.test(s.slice(j))) break;
    }
    const start = parts.length === 0 && !(sep && /\s/.test(sep[0])) ? j : k;
    const m = UNIT_RE.exec(s.slice(start));
    if (!m) break;
    let tok = unitLatex(m[0]);
    let e = start + m[0].length;
    const p = /^\^\(?([-+−]?\d+)\)?/.exec(s.slice(e));
    if (p) {
      tok += `^{${p[1].replace('−', '-')}}`;
      e += p[0].length;
      strong = true;
    }
    if (s[e] === '_' || isLetter(s[e])) break;
    const joiner = m[0] === 'deg' ? '' : parts.length === 0 ? '\\,' : sep && sep[0].includes('/') ? '/' : '\\,';
    parts.push(joiner + tok);
    j = e;
  }
  if (!parts.length) return null;
  return { end: j, latex: parts.join(''), strong };
}

function scanOp(s, i) {
  const m = /^\s*(<=|>=|!=|[=+\-−*·×/<>≤≥≈∝±→]|x(?=\s*[\d(]))\s*/.exec(s.slice(i));
  if (!m) return null;
  const raw = m[1];
  // "x" is times only between a number/quantity and a number: "4 x 10^-3", "10 cm x 10 cm"
  if (raw === 'x' && !/\s/.test(m[0][0])) return null;
  return { end: i + m[0].length, op: OPS[raw] || raw, raw, spaced: /\s/.test(m[0]) };
}

/**
 * expr := factor (op factor | adjacent-factor)*
 * Returns { end, latex, strong, factors, ops } for the longest well-formed run.
 */
function scanExpr(s, i, ctx = {}) {
  const items = [];
  let j = i;
  let strong = false;
  let lastGood = null;
  const local = { inParen: ctx.inParen, lastWasTimes: false };

  // leading unary sign
  const sign = /^[-+−±]/.exec(s.slice(j));
  if (sign && (isDigit(s[j + 1]) || isLetter(s[j + 1]) || s[j + 1] === '(')) {
    items.push({ op: sign[0] === '±' ? '\\pm' : sign[0] === '+' ? '+' : '-', unary: true });
    j += 1;
  }

  for (;;) {
    const f = scanFactor(s, j, local);
    if (!f) break;
    if (f.kind === 'func') {
      // function name: the argument must follow
      const arg = s[f.end] === ' ' ? scanFactor(s, f.end + 1, local) : scanFactor(s, f.end, local);
      if (!arg) break;
      items.push({ latex: `${f.latex} ${arg.latex}`, kind: 'ident', strong: true });
      j = arg.end;
      strong = true;
    } else {
      items.push(f);
      j = f.end;
      if (f.strong) strong = true;
    }
    lastGood = { end: j, count: items.length };

    // implicit multiplication: "2EA", "(a)(b)", inside parens also "6 e0", and "0.25 E0"
    const nextCh = s[j];
    const numThenLetter = (f.kind === 'num') && isLetter(nextCh) && !/^(?:st|nd|rd|th|D)(?![A-Za-z0-9])/.test(s.slice(j));
    if (nextCh === '(' || (isAlnum(nextCh) && !isAlnum(s[j - 1])) || numThenLetter || UNICODE_GREEK[nextCh]) {
      local.lastWasTimes = false;
      continue;
    }
    if (nextCh === ' ' && (local.inParen || f.kind === 'num' || f.kind === 'qty')) {
      const g = scanFactor(s, j + 1, { ...local });
      if (g && g.kind !== 'func' && (local.inParen || g.strong || g.kind === 'group')) {
        j += 1;
        continue;
      }
    }
    // spaced product inside an equation: "F = k q1 q2 / r^2"
    if (nextCh === ' ' && items.some((x) => x.op === '=')) {
      const g = scanFactor(s, j + 1, { ...local });
      if (g && g.kind === 'ident' && (g.strong || /^[A-Za-z]$/.test(g.latex))) {
        j += 1;
        continue;
      }
    }
    const op = scanOp(s, j);
    if (!op) break;
    if (op.raw === 'x' && !(f.kind === 'num' || f.kind === 'qty' || f.kind === 'group')) break;
    items.push({ op: op.op });
    if (STRONG_OPS.has(op.op)) strong = true;
    local.lastWasTimes = op.op === 'x';
    j = op.end;
  }
  if (!lastGood) return null;
  const used = items.slice(0, lastGood.count);
  return { end: lastGood.end, latex: emit(used), strong, items: used };
}

/** Turn factors + ops into LaTeX, folding a/b into \frac{a}{b}. */
function emit(items) {
  // fold divisions: numerator = factors since the last additive/relational op, denominator = next factor
  const out = [];
  for (let k = 0; k < items.length; k += 1) {
    const it = items[k];
    if (it.op === '/' && out.length && items[k + 1] && !items[k + 1].op) {
      const numParts = [];
      while (out.length && !(out[out.length - 1].op && !['*', 'x', 'jux'].includes(out[out.length - 1].op))) {
        numParts.unshift(out.pop());
      }
      const den = items[k + 1];
      const strip = (x) => (x.kind === 'group' ? x.latex.replace(/^\(|\)$/g, '') : x.latex);
      const num = numParts.length === 1 ? strip(numParts[0]) : joinItems(numParts);
      const unitOnly = (x) => /^(?:\{?\\mu)?\\mathrm\{[^}]*\}\}?(?:\^\{[^}]*\})?$/.test(x);
      if (unitOnly(num) && unitOnly(strip(den))) {
        out.push({ latex: `${num}/${strip(den)}`, kind: 'ident' }); // "cm / mm" stays a unit pair
        k += 1;
        continue;
      }
      out.push({ latex: `\\frac{${num}}{${strip(den)}}`, kind: 'frac' });
      k += 1;
      continue;
    }
    out.push(it);
  }
  return joinItems(out);
}

function joinItems(items) {
  let str = '';
  items.forEach((it, idx) => {
    if (it.op) {
      if (it.unary) str += it.op === '\\pm' ? '\\pm ' : it.op;
      else if (it.op === '*') {
        // "4*pi*r^2" reads as 4πr², not 4·π·r²; keep × only between two numbers
        const next = items[idx + 1];
        str += /\d$/.test(str) && next && /^\d/.test(next.latex || '') ? ' \\times ' : ' ';
      }
      else if (it.op === 'x') str += ' \\times ';
      else str += ` ${it.op} `;
      return;
    }
    const prev = items[idx - 1];
    if (prev && !prev.op) {
      // implicit product: number·letter needs no space, letter·letter gets a thin space
      const needThin = /[A-Za-z}]$/.test(str) && /^[A-Za-z\\]/.test(it.latex) && !(prev.kind === 'num');
      str += needThin ? '\\,' : '';
    }
    str += it.latex;
  });
  return str.replace(/\s{2,}/g, ' ').trim();
}

/* ── Prose → segments ─────────────────────────────────────────────────── */

const QTY_LATEX = /^[-+−±]?\s*\d[\d.]*\s*(?:\\times\s*10\^\{?-?\d+\}?)?\s*(?:\\,|\\;|\\ |~)?\s*(?:\\mu)?\s*(?:\\(?:text|mathrm)\{[^}]*\}(?:\^\{?-?\d+\}?)?\s*(?:\\,|\/)?\s*)*(?:\^\{?\\circ\}?)?$/;

const ASSIGN_LHS_RE = /^(?:\\(?:vec|overrightarrow|hat)\{[A-Za-z0-9_]+\}|[A-Za-z\\][A-Za-z0-9_{}\\]*)\s*(?:=\s*(?:\\(?:vec|overrightarrow|hat)\{[A-Za-z0-9_]+\}|[A-Za-z0-9_{}\\]+)\s*)*=\s*/;
const VEC_UNIT_RHS_RE = /^[-+−±]?\s*[\d.]*[A-Za-z0-9()]*\s*(?:\\times\s*10\^\{?-?\d+\}?)?\s*(?:\\hat\{[ijk]\}|\\vec\{[A-Za-z]+\})?\s*(?:\\,|\\;|\\ |~)?\s*(?:\\mu)?\s*(?:\\(?:text|mathrm)\{[^}]*\}(?:\^\{?-?\d+\}?)?\s*(?:\\,|\/)?\s*)+$/;

/** Check if RHS (without relation) looks like a single number/zero/unit quantity. */
function isScalarQuantityRhs(rhs) {
  const s = String(rhs || '').trim();
  if (!s || s.length > 60) return false;
  if (/[=<>]|\\frac|\\Rightarrow|\\implies|\\oint|\\int|\\sum/.test(s)) return false;
  if (s === '0' || s === '0^\\circ' || s === '0^{\\circ}') return true;
  if (QTY_LATEX.test(s) && /\d/.test(s)) return true;
  if (VEC_UNIT_RHS_RE.test(s) && /\d/.test(s)) return true;
  const m = /^(?:\\pm|[-+−±])?\s*\d[\d.]*(?:\s*\\times\s*10\^\{?-?\d+\}?)?/.exec(s);
  if (!m) return false;
  const rest = s
    .slice(m[0].length)
    .replace(/\\(?:text|mathrm)\{([^}]*)\}/g, '$1')
    .replace(/\\hat\{[ijk]\}/g, '')
    .replace(/\\[,;: ]|~|\\mu|\\Omega|\\circ|[\s{}^/\-\d]/g, '');
  if (!rest) return /\\times/.test(m[0]) || /\\mu|\\circ|\\Omega|\\hat/.test(s);
  return /^(?:kg|cm|mm|nm|km|Nm|eV|Hz|rad|C|N|m|s|J|V|W|g)+$/.test(rest);
}

/**
 * Is this LaTeX an inline quantity or inline variable value
 * (e.g. "+4.8\,\mu\text{C}", "q = 1\,\mu\text{C}", "r_1 = 5\,\text{cm}", "\theta = 0^\circ")
 * that should stay inline and get the soft highlight pill rather than breaking prose?
 */
function isQuantityLatex(latex) {
  const s = String(latex || '').trim();
  if (!s || s.length > 72) return false;
  if (/[<>]|\\frac|\\Rightarrow|\\implies|\\oint|\\int|\\sum/.test(s)) return false;
  if (isScalarQuantityRhs(s)) return true;
  const assign = ASSIGN_LHS_RE.exec(s);
  if (assign) {
    const rhs = s.slice(assign[0].length).trim();
    return isScalarQuantityRhs(rhs);
  }
  return false;
}

/** Normalise the common ASCII shorthands before scanning. */
function preprocess(text) {
  return String(text)
    .replace(/\b(?:eps|epsilon)_?\{?0\}?(?![A-Za-z0-9])/g, 'ε0')
    .replace(/\b(?:eps|epsilon)_?\{?r\}?(?![A-Za-z0-9])/g, 'ε_r')
    .replace(/\bepsilon\b/g, 'ε')
    .replace(/(\d)e0\b/g, '$1ε0')
    .replace(/(\d)\s*[x×]\s*(?=10\^|10\s*\^|sqrt\(|\(\d)/g, '$1 × ')
    .replace(/(\d)\s+[x×]\s+(?=\d)/g, '$1 × ');
}

/** IDs such as PHY12-CH01-FIG10@2 stay as plain text. */
const ID_RE = /^[A-Z]{2,}\d*(?:[-_][A-Za-z0-9@]+)+/;

function convertPlain(text) {
  // returns [{type:'text'|'math', value, qty}]
  const out = [];
  let buf = '';
  let i = 0;
  const s = preprocess(text);
  while (i < s.length) {
    const c = s[i];
    const idm = !isAlnum(s[i - 1]) && ID_RE.exec(s.slice(i));
    if (idm) {
      buf += idm[0];
      i += idm[0].length;
      continue;
    }
    const startable =
      (isDigit(c) || isLetter(c) || c === '(' || UNICODE_GREEK[c] || ((c === '-' || c === '+' || c === '±' || c === '−') && (isDigit(s[i + 1]) || isLetter(s[i + 1])))) &&
      !isAlnum(s[i - 1]) &&
      s[i - 1] !== '_' &&
      s[i - 1] !== '\\';
    if (startable) {
      const r = scanExpr(s, i, {});
      if (r && r.end > i) {
        // 'C/m' in quotes: the closing quote is not a prime
        if (/['‘’]/.test(s[i - 1] || '') && s[r.end - 1] === "'") {
          r.end -= 1;
          r.latex = r.latex.replace(/'$/, '');
        }
        const raw = s.slice(i, r.end);
        const onlyNums = /^[\d\s./()+\-−]+$/.test(raw);
        const isQty = r.items.length === 1 && r.items[0].kind === 'qty';
        const isQtyExpr = r.items.every((x) => x.op === 'x' || x.op === '-' || x.op === '+' || x.kind === 'qty' || x.kind === 'num' || x.unary);
        const accept = (r.strong && !(onlyNums && !/[=]/.test(raw) && /\//.test(raw) && !/\(/.test(raw))) || isQty;
        if (accept && !/^\d+$/.test(raw)) {
          if (buf) out.push({ type: 'text', value: buf });
          buf = '';
          // a trailing "." or "," that ended the sentence stays in the text
          const isPlainQty = isQty || isQuantityLatex(r.latex) || (isQtyExpr && /\d/.test(raw) && !/=/.test(raw));
          out.push({ type: 'math', value: r.latex, qty: isPlainQty });
          i = r.end;
          continue;
        }
      }
      // not maths: copy the whole word so we never restart in the middle of it
      const w = /^[A-Za-z0-9]+/.exec(s.slice(i));
      const step = w ? w[0].length : 1;
      buf += s.slice(i, i + step);
      i += step;
      continue;
    }
    buf += c;
    i += 1;
  }
  if (buf) out.push({ type: 'text', value: buf });
  return out;
}

const MATH_SPLIT = /(\$\$[\s\S]+?\$\$|\$[^$]+?\$)/g;

/**
 * Text with optional $…$ maths and plain-text maths → [{type:'text'|'math', value, qty}].
 * `value` of a math segment is LaTeX without delimiters.
 */
export function toSegments(text) {
  if (text === null || text === undefined) return [];
  const parts = String(text).split(MATH_SPLIT);
  const out = [];
  parts.forEach((part, idx) => {
    if (!part) return;
    if (idx % 2 === 1) {
      const latex = part.replace(/^\$\$?|\$?\$$/g, '').trim();
      out.push({ type: 'math', value: latex, qty: isQuantityLatex(latex), authored: true });
      return;
    }
    let segs;
    try {
      segs = convertPlain(part);
    } catch {
      segs = [{ type: 'text', value: part }]; // never let a parsing edge case break a screen
    }
    segs.forEach((seg) => out.push(seg));
  });
  return out;
}

/* ── Equations: one expression per line ───────────────────────────────── */

const RELATION = /(^|[^\\a-zA-Z])(=|<|>)|\\(?:Rightarrow|implies|approx|propto|le|ge|leq|geq|neq|ne|equiv|therefore)(?![a-zA-Z])/;

/** Top-level split: never inside {…}, (…), \left…\right. */
function splitTop(latex, matcher) {
  const s = String(latex);
  const out = [];
  let depth = 0;
  let cur = '';
  for (let i = 0; i < s.length; i += 1) {
    const ch = s[i];
    if (ch === '{' || ch === '(' || ch === '[') depth += 1;
    if (ch === '}' || ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
    if (/^\\left(?![a-zA-Z])/.test(s.slice(i, i + 6))) depth += 1;
    if (/^\\right(?![a-zA-Z])/.test(s.slice(i, i + 7))) depth = Math.max(0, depth - 1);
    if (depth === 0) {
      const m = matcher(s, i);
      if (m) {
        out.push({ text: cur, sep: m.sep });
        cur = '';
        i += m.len - 1;
        continue;
      }
    }
    cur += ch;
  }
  out.push({ text: cur, sep: null });
  return out;
}

const trimLatex = (p) => p.replace(/^(?:\s|\\[ ,;:!]|\\q?quad(?![a-zA-Z]))+|(?:\s|\\[ ,;:!]|\\q?quad(?![a-zA-Z])|[,;])+$/g, '').trim();

/**
 * One LaTeX string → display lines. Splits at \quad / "; " / ",\ " (separate statements),
 * at ⇒ (each consequence on its own line, arrow kept), and stacks long "a = b = c" chains as aligned lines.
 */
export function splitDisplay(latex) {
  const s = String(latex || '').trim();
  if (!s) return [];
  // 1. separate statements
  const statements = splitTop(s, (str, i) => {
    if (str[i - 1] === '\\') return null; // ; and \, are spacing, not separators
    const q = /^\\qquad(?![a-zA-Z])|^\\quad(?![a-zA-Z])/.exec(str.slice(i));
    if (q) return { len: q[0].length, sep: 'quad' };
    const semi = /^;\s*(?:\\[ ;,]\s*)*/.exec(str.slice(i));
    if (semi) return { len: semi[0].length, sep: ';' };
    const comma = /^,\s*\\[ ;]\s*/.exec(str.slice(i));
    if (comma) return { len: comma[0].length, sep: ',' };
    return null;
  })
    .map((p) => trimLatex(p.text))
    .filter(Boolean);

  const lines = [];
  statements.forEach((st) => {
    // 2. consequences
    const conseq = splitTop(st, (str, i) => {
      const m = /^\\(?:Rightarrow|implies|therefore)(?![a-zA-Z])/.exec(str.slice(i));
      return m ? { len: m[0].length, sep: m[0] } : null;
    });
    conseq.forEach((c, ci) => {
      const body = trimLatex(c.text);
      if (!body) return;
      const lead = ci > 0 ? `${conseq[ci - 1].sep} ` : '';
      // 3. long equality chains → aligned
      const eqs = splitTop(body, (str, i) => (str[i] === '=' && str[i - 1] !== '\\' ? { len: 1, sep: '=' } : null)).map((p) => p.text.trim());
      const long = body.length > 34 || /\\frac.*\\frac/.test(body);
      if (eqs.length >= 3 && long) {
        const [first, ...rest] = eqs;
        const rows = [`${lead}${first} &= ${rest[0]}`, ...rest.slice(1).map((r) => `&= ${r}`)];
        // \\dfrac keeps fractions full size inside the aligned rows
        const body2 = rows.join(' \\\\[10pt] ').replace(/\\frac(?![a-zA-Z])/g, '\\dfrac');
        lines.push({ latex: `\\begin{aligned}${body2}\\end{aligned}`, aligned: true });
      } else {
        lines.push({ latex: `${lead}${body}`, aligned: false });
      }
    });
  });
  return lines;
}

/** Does this inline LaTeX deserve its own line (a heavy formula/derivation, not a short variable value)? */
function isDisplayWorthy(latex) {
  const raw = String(latex || '').replace(/\\[ ,;:!]/g, '').trim();
  if (!raw || isQuantityLatex(latex)) return false;
  const plainLen = latexToPlain(raw).length;
  if (plainLen < 5) return false;
  if (/\\(?:oint|int|sum)|\\begin\{aligned\}|\\(?:Rightarrow|implies)/.test(raw)) return true;
  const hasRel = RELATION.test(raw);
  if (hasRel && ((/\\frac/.test(raw) && plainLen >= 10) || plainLen >= 24)) return true;
  if (/\\frac/.test(raw) && plainLen >= 24) return true;
  return false;
}

/** A unit belongs to the number before it, so it is never treated as a word. */
const UNIT = '(?:[numkM]?(?:N|C|m|g|s|J|V|W|A|T|F|H|K|Pa|Hz|eV|Wb)|cm|rad)[²³]?';
const UNIT_WORDS = new RegExp(`^\\s*/?${UNIT}(?:(?:\\s|/|\\\\,)+${UNIT})*\\s*$`);

/**
 * A board-working LaTeX line (with \text{…} words) → blocks:
 *   { type: 'text', text }  prose with inline $…$
 *   { type: 'eq', latex, aligned }  one expression per line
 */
export function layoutLatex(latex) {
  const s = String(latex || '');
  const blocks = [];
  let prose = '';
  let math = '';
  const flushProse = () => {
    const t = prose.replace(/\s{2,}/g, ' ').trim();
    if (t && !/^[,;.:]+$/.test(t)) blocks.push({ type: 'text', text: t });
    prose = '';
  };
  const flushMath = () => {
    const m = trimLatex(math.replace(/^\s*(?:\\[ ,;:!]\s*)+|(?:\s*\\[ ,;:!])+\s*$/g, ''));
    math = '';
    if (!m) return;
    if (isDisplayWorthy(m)) {
      flushProse();
      splitDisplay(m).forEach((line) => blocks.push({ type: 'eq', ...line }));
    } else {
      prose += ` $${m}$ `;
    }
  };
  let i = 0;
  let depth = 0;
  let lr = 0; // inside \left( … \right) the words stay part of the maths
  while (i < s.length) {
    if (/^\\left(?![a-zA-Z])/.test(s.slice(i, i + 6))) lr += 1;
    if (/^\\right(?![a-zA-Z])/.test(s.slice(i, i + 7))) lr = Math.max(0, lr - 1);
    if (depth === 0 && lr === 0 && s.startsWith('\\text{', i)) {
      let j = i + 6;
      let d = 1;
      while (j < s.length && d > 0) {
        if (s[j] === '{') d += 1;
        else if (s[j] === '}') d -= 1;
        j += 1;
      }
      if (UNIT_WORDS.test(s.slice(i + 6, j - 1)) && /(?:\d|\\,|\\mu|\}|\/|\\Omega)\s*$/.test(math)) {
        math += s.slice(i, j);
        i = j;
        continue;
      }
      flushMath();
      prose += s.slice(i + 6, j - 1).replace(/\\,/g, ' ');
      i = j;
      continue;
    }
    const ch = s[i];
    if (ch === '{') depth += 1;
    if (ch === '}') depth = Math.max(0, depth - 1);
    math += ch;
    i += 1;
  }
  flushMath();
  flushProse();
  return blocks;
}

const CLAUSE_CONT_RE = /^\s*(?:[,;]\s*[a-z]|[a-z]{1,12}\b|\))/;

/** Track net unclosed parentheses in accumulated prose segments before a math segment. */
function hasOpenParen(segments) {
  let depth = 0;
  for (const seg of segments) {
    if (seg.type !== 'text') continue;
    for (const ch of seg.value) {
      if (ch === '(') depth += 1;
      else if (ch === ')' && depth > 0) depth -= 1;
    }
  }
  return depth > 0;
}

/**
 * Prose → blocks for a paragraph: only true standalone equations break onto their own line;
 * inline values, parenthetical expressions, and mid-sentence formulas stay highlighted inline.
 */
export function proseBlocks(text) {
  const segs = toSegments(text);
  const blocks = [];
  let cur = [];
  const flush = () => {
    const meaningful = cur.some((x) => x.type === 'math' || /\S/.test(x.value));
    if (meaningful) blocks.push({ type: 'para', segments: cur });
    cur = [];
  };
  segs.forEach((seg, idx) => {
    if (seg.type === 'math' && !seg.qty && isDisplayWorthy(seg.value)) {
      const nextSeg = segs[idx + 1];
      const nextText = nextSeg?.type === 'text' ? nextSeg.value : '';
      const insideParens = hasOpenParen(cur);
      const midClause = Boolean(nextText && CLAUSE_CONT_RE.test(nextText));
      const multiLine =
        /\\(?:Rightarrow|implies)|\\begin\{aligned\}|\\q?quad/.test(seg.value) ||
        splitDisplay(seg.value).length > 1;

      if ((insideParens || midClause) && !multiLine) {
        // Keep mid-sentence / parenthetical expressions inline with subtle highlight pill
        cur.push({ ...seg, qty: RELATION.test(seg.value) || seg.qty });
        return;
      }

      // keep a lead-in like "Use" / "Apply" with the paragraph before the equation
      flush();
      splitDisplay(seg.value).forEach((line) => blocks.push({ type: 'eq', ...line }));
      return;
    }
    cur.push(seg);
  });
  flush();
  // Tidy punctuation that got orphaned at the start of a paragraph after an equation
  blocks.forEach((b) => {
    if (b.type === 'para' && b.segments[0]?.type === 'text') {
      b.segments[0] = { ...b.segments[0], value: b.segments[0].value.replace(/^\s*[.,;:]\s*/, '') };
    }
  });
  return blocks.filter((b) => b.type === 'eq' || b.segments.some((x) => x.type === 'math' || /\S/.test(x.value)));
}

/** Inline LaTeX made comfortable to read: stacked fractions at full size. */
export function readableInline(latex) {
  const s = String(latex || '');
  return /\\frac/.test(s) ? `\\displaystyle ${s}` : s;
}

/* ── SVG labels (graphs): sub/superscripts as tspans ──────────────────── */

/** "0.25 E0" / "sigma/e0" / "1/r^2" → [{text, shift: 'sub'|'super'|null}] */
export function svgRuns(label) {
  let t = String(label ?? '');
  t = t.replace(/\b(e0|eps0|epsilon_0|epsilon0)\b/g, 'ε_0');
  t = t.replace(/\bsigma\b/g, 'σ').replace(/\blambda\b/g, 'λ').replace(/\btheta\b/g, 'θ').replace(/\brho\b/g, 'ρ').replace(/\bpi\b/g, 'π').replace(/\bphi\b/g, 'φ');
  t = t.replace(/\buC\b/g, 'μC').replace(/(\d)\s*deg\b/g, '$1°');
  t = t.replace(/\b([A-Za-z])(\d)\b/g, '$1_$2');
  const runs = [];
  const re = /([_^])(\{[^}]*\}|\([^)]*\)|[-+−]?[A-Za-z0-9.]+)/g;
  let last = 0;
  let m;
  while ((m = re.exec(t))) {
    if (m.index > last) runs.push({ text: t.slice(last, m.index), shift: null });
    runs.push({ text: m[2].replace(/^[{(]|[})]$/g, '').replace('-', '−'), shift: m[1] === '_' ? 'sub' : 'super' });
    last = m.index + m[0].length;
  }
  if (last < t.length) runs.push({ text: t.slice(last), shift: null });
  return runs.map((r) => (r.shift ? r : { ...r, text: r.text.replace(/\*/g, '·') }));
}

/* ── Short labels (menus, "Up next"): plain text with real symbols ──────── */

const SUPC = { 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹', '-': '⁻', '+': '⁺' };
const SUBC = { 0: '₀', 1: '₁', 2: '₂', 3: '₃', 4: '₄', 5: '₅', 6: '₆', 7: '₇', 8: '₈', 9: '₉' };
const GREEK_UNI = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', Delta: 'Δ', epsilon: 'ε', varepsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', Phi: 'Φ', omega: 'ω', Omega: 'Ω' };

function latexToPlain(m) {
  let t = String(m);
  for (let k = 0; k < 3; k += 1) {
    const wrap = (x) => {
      const pl = latexToPlain(x);
      return pl.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺₀₁₂₃₄₅₆₇₈₉]/g, '').length <= 1 ? pl : `(${pl})`;
    };
    t = t.replace(/\\[dt]?frac\{([^{}]*)\}\{([^{}]*)\}/g, (_, n, d) => `${wrap(n)}/${wrap(d)}`);
    t = t.replace(/\\(?:text|mathrm|mathbf|operatorname)\{([^{}]*)\}/g, '$1');
    t = t.replace(/\\(?:vec|overrightarrow)\{([^{}]*)\}/g, '$1');
    t = t.replace(/\\hat\{([^{}]*)\}/g, '$1̂');
    t = t.replace(/\\sqrt\{([^{}]*)\}/g, '√($1)');
  }
  t = t.replace(/\\([A-Za-z]+)/g, (all, name) => {
    if (GREEK_UNI[name]) return GREEK_UNI[name];
    return { times: '×', cdot: '·', pm: '±', le: '≤', leq: '≤', ge: '≥', geq: '≥', ne: '≠', neq: '≠', approx: '≈', propto: '∝', to: '→', rightarrow: '→', Rightarrow: '⇒', infty: '∞', circ: '°', perp: '⊥', parallel: '∥', oint: '∮', int: '∫', sin: 'sin', cos: 'cos', tan: 'tan', quad: ' ', qquad: ' ' }[name] ?? '';
  });
  t = t.replace(/\^\{?\\?circ\}?/g, '°');
  t = t.replace(/\^\{([-+]?\d+)\}|\^([-+]?\d)/g, (_, a, b) => String(a ?? b).split('').map((c) => SUPC[c] || c).join(''));
  t = t.replace(/_\{(\d+)\}|_(\d)/g, (_, a, b) => String(a ?? b).split('').map((c) => SUBC[c] || c).join(''));
  t = t.replace(/_\{([^{}]*)\}|_([A-Za-z])/g, '$1$2');
  t = t.replace(/\\[,;:! ]|~/g, ' ').replace(/[{}]/g, '');
  return t.replace(/\s+/g, ' ').trim();
}

/** "$E$ at $20\,\text{cm}$" → "E at 20 cm"; plain ASCII maths gets the same symbols. */
export function plainLabel(str) {
  const s = String(str ?? '');
  return s
    .split(MATH_SPLIT)
    .map((part, i) => (i % 2 === 1 ? latexToPlain(part.replace(/^\$\$?|\$?\$$/g, '')) : part))
    .join('')
    .replace(/\b(?:eps|epsilon)_?0\b/g, 'ε₀')
    .replace(/\bsigma\b/g, 'σ')
    .replace(/\blambda\b/g, 'λ')
    .replace(/\btheta\b/g, 'θ')
    .replace(/\brho\b/g, 'ρ')
    .replace(/\bphi\b/g, 'φ')
    .replace(/\s+/g, ' ')
    .trim();
}
