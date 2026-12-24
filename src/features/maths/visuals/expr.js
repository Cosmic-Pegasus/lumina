/**
 * "x**2 * sin(pi*x)" → a function of x, and the same thing as it is printed. A small reader, so nothing from a chapter
 * file or from the student is ever run as code. It also reads the way a student types: sin2x, tan^-1(x/2), log|x|, 2x², √x.
 */

const FNS = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, abs: Math.abs, exp: Math.exp, log: Math.log, ln: Math.log,
  asin: Math.asin, acos: Math.acos, atan: Math.atan, sec: (v) => 1 / Math.cos(v), csc: (v) => 1 / Math.sin(v), cot: (v) => 1 / Math.tan(v),
};
const SAME = { arcsin: 'asin', arccos: 'acos', arctan: 'atan', cosec: 'csc', Abs: 'abs' };
const INVERSE = { sin: 'asin', cos: 'acos', tan: 'atan' };
const PRINT = { asin: '\\sin^{-1}', acos: '\\cos^{-1}', atan: '\\tan^{-1}', ln: '\\log' };
const CONST = { pi: Math.PI, e: Math.E };
const TOKEN = /\*\*|\d+\.?\d*|\.\d+|arcsin|arccos|arctan|cosec|asin|acos|atan|sqrt|Abs|abs|exp|log|ln|sin|cos|tan|sec|csc|cot|pi|e|x|[A-Za-z]+|[-+*/^(),|]|[^\s]/g;
const POWERS = { '²': '^2', '³': '^3', '⁴': '^4', '⁻¹': '^-1' };

const typed = (s) => String(s)
  .replace(/Rational\(([^,()]+),([^()]+)\)/g, '(($1)/($2))')
  .replace(/⁻¹|[²³⁴]/g, (m) => POWERS[m])
  .replace(/−|–/g, '-').replace(/×|·/g, '*').replace(/π/g, 'pi').replace(/√/g, 'sqrt').replace(/÷/g, '/');

/** Every piece is { f, tex, k } where k says what it is, so brackets are printed only where they are needed. */
const wrap = (p) => (p.k === 'sum' || p.k === 'neg' ? `\\left(${p.tex}\\right)` : p.k === 'group' && p.of !== 'sum' && p.of !== 'neg' ? p.inner : p.tex);
const bare = (p) => p.inner || p.tex;

export function read(source) {
  const tokens = typed(source).match(TOKEN) || [];
  let i = 0;
  let bars = 0;
  const eat = (t) => (tokens[i] === t ? (i += 1) : 0);
  const fail = (t) => { throw new Error(`Cannot read "${t}" in "${source}"`); };

  const sum = () => {
    let a = product();
    for (;;) {
      if (eat('+')) { const [l, r] = [a, product()]; a = { f: (x) => l.f(x) + r.f(x), tex: `${l.tex} + ${r.tex}`, k: 'sum' }; }
      else if (eat('-')) { const [l, r] = [a, product()]; a = { f: (x) => l.f(x) - r.f(x), tex: `${l.tex} - ${wrap(r)}`, k: 'sum' }; }
      else return a;
    }
  };
  const times = (l, r) => {
    const [a, b] = [l.k === 'neg' ? l.tex : wrap(l), wrap(r)];
    return { f: (x) => l.f(x) * r.f(x), tex: `${a}${/^[\d.]/.test(b) ? ' \\times ' : /^(?:x|e|\\pi|\\left\()/.test(b) ? ' ' : '\\,'}${b}`, k: l.k === 'neg' ? 'neg' : 'prod' };
  };
  const opens = () => tokens[i] && (/^[\d.A-Za-z(]/.test(tokens[i]) || (tokens[i] === '|' && !bars));
  const product = () => {
    let a = unary();
    for (;;) {
      if (eat('*')) a = times(a, unary());
      else if (eat('/')) { const [l, r] = [a, unary()]; a = { f: (x) => l.f(x) / r.f(x), tex: `\\frac{${bare(l)}}{${bare(r)}}`, k: 'frac' }; }
      else if (opens()) a = times(a, power()); // 2x, x sin(x)
      else return a;
    }
  };
  const unary = () => {
    if (eat('-')) { const a = unary(); return { f: (x) => -a.f(x), tex: `-${wrap(a)}`, k: 'neg' }; }
    eat('+');
    return power();
  };
  const power = () => {
    const a = atom();
    if (eat('**') || eat('^')) {
      const b = unary();
      const base = /^(?:frac|fn|prod|sum|neg)$/.test(a.k) ? `\\left(${a.tex}\\right)` : a.tex;
      return { f: (x) => a.f(x) ** b.f(x), tex: `${base}^{${bare(b)}}`, k: 'pow' };
    }
    return a;
  };
  /** What stands behind "sin" when there is no bracket: 2x, or x, but never the next function. */
  const argument = () => {
    let a = power();
    while (tokens[i] && /^(?:\d|\.\d|x$|pi$|e$|\($)/.test(tokens[i]) && a.k !== 'group') a = times(a, power());
    return a;
  };
  const call = (raw) => {
    let name = SAME[raw] || raw;
    let up = null;
    if (tokens[i] === '^' || tokens[i] === '**') {
      i += 1;
      const minus = eat('-');
      const n = Number(tokens[i]);
      if (!Number.isFinite(n)) fail(tokens[i]);
      i += 1;
      if (minus && n === 1 && INVERSE[name]) name = INVERSE[name];
      else up = minus ? -n : n;
    }
    const a = tokens[i] === '(' ? atom() : argument();
    const g = FNS[name];
    const f = up === null ? (x) => g(a.f(x)) : (x) => g(a.f(x)) ** up;
    if (name === 'sqrt') return { f, tex: `\\sqrt{${bare(a)}}`, k: 'atom' };
    if (name === 'abs') return { f, tex: `\\left|${bare(a)}\\right|`, k: 'atom' };
    if (name === 'exp') return { f, tex: `e^{${bare(a)}}`, k: 'pow' };
    const word = `${PRINT[name] || `\\${name}`}${up === null ? '' : `^{${up}}`}`;
    const inside = bare(a);
    return { f, tex: /^(?:\d*\\?,?x|\\left\|.*\\right\|)$/.test(inside.replace(/\s/g, '')) || /^\d+$/.test(inside) ? `${word} ${inside}` : `${word}\\left(${inside}\\right)`, k: 'fn' };
  };
  const atom = () => {
    const t = tokens[i];
    i += 1;
    if (t === undefined) throw new Error(`Cannot read "${source}"`);
    if (t === '(') {
      const held = bars;
      bars = 0;
      const a = sum();
      if (!eat(')')) fail(tokens[i] ?? 'the missing )');
      bars = held;
      return { f: a.f, tex: `\\left(${a.tex}\\right)`, inner: a.tex, of: a.k, k: 'group' };
    }
    if (t === '|') { bars += 1; const a = sum(); if (!eat('|')) fail('|'); bars -= 1; return { f: (x) => Math.abs(a.f(x)), tex: `\\left|${a.tex}\\right|`, k: 'atom' }; }
    if (/^[\d.]/.test(t)) { const n = Number(t); return { f: () => n, tex: t, k: 'num' }; }
    if (Object.hasOwn(FNS, t) || Object.hasOwn(SAME, t)) return call(t);
    if (Object.hasOwn(CONST, t)) return { f: () => CONST[t], tex: t === 'pi' ? '\\pi' : 'e', k: 'atom' };
    if (t === 'x') return { f: (x) => x, tex: 'x', k: 'atom' };
    return fail(t);
  };

  const out = sum();
  if (i < tokens.length) fail(tokens[i]);
  return { f: out.f, tex: out.tex };
}

export const compile = (source) => read(source).f;

/** The same, but a mistake in a chapter file hides one curve instead of the page. */
export function tryRead(source) {
  try {
    return read(source);
  } catch {
    return null;
  }
}
export const tryCompile = (source) => tryRead(source)?.f || null;

/** Area under f from a to b (Simpson). */
export function area(f, a, b, n = 200) {
  if (a === b) return 0;
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let k = 1; k < n; k += 1) s += f(a + k * h) * (k % 2 ? 4 : 2);
  return (s * h) / 3;
}

const near = (a, b) => Math.abs(a - b) < 2e-3 * (1 + Math.abs(b));
const slope = (g, x) => (g(x + 1e-5) - g(x - 1e-5)) / 2e-5;
const show = (v) => String(Math.round(v * 100) / 100).replace('-', '−');
/** 0.5 → "1/2", 3 → "3". */
const asRatio = (k) => {
  const d = [1, 2, 3, 4, 5, 6, 8, 9, 10].find((n) => Math.abs(k * n - Math.round(k * n)) < 1e-3);
  return d ? `${show(Math.round(k * d))}${d > 1 ? `/${d}` : ''}` : show(k);
};

/**
 * Is `answer` an integral of `f`? Differentiating it has to give f back, whatever form it is written in.
 * Returns { ok, say }: what a teacher would say about the difference.
 */
export function checkAnswer(f, answer) {
  const seen = [];
  for (let x = -7.93; x < 8; x += 0.171) {
    const [want, got] = [f(x), slope(answer, x)];
    if (Number.isFinite(want) && Number.isFinite(got) && Math.abs(want) < 1e4) seen.push({ x, want, got });
  }
  if (seen.length < 4) return { ok: false, say: 'There is nowhere to compare the two. Check the brackets.' };
  if (seen.every((s) => near(s.got, s.want))) return { ok: true, say: 'Differentiate it and you get the question back, everywhere.' };
  const big = seen.filter((s) => Math.abs(s.want) > 1e-3);
  const k = big.length ? big[Math.floor(big.length / 2)].got / big[Math.floor(big.length / 2)].want : 0;
  if (k && big.every((s) => near(s.got, k * s.want))) {
    return { ok: false, say: near(k, -1) ? 'Very close: only the sign is wrong.' : `Very close: the slope of your answer is ${asRatio(k)} times the question. Look at the number in front.` };
  }
  const off = seen.filter((s) => !near(s.got, s.want)).sort((a, b) => Math.abs(a.x - 1) - Math.abs(b.x - 1))[0];
  return { ok: false, say: `Not yet. At x = ${show(off.x)} your answer has slope ${show(off.got)}, but the question is ${show(off.want)}.` };
}

/** Two expressions in x that agree wherever both can be worked out. */
export function isSame(f, g) {
  let met = 0;
  for (let x = -7.93; x < 8; x += 0.171) {
    const [a, b] = [f(x), g(x)];
    if (Number.isFinite(a) && Number.isFinite(b) && Math.abs(a) < 1e6) {
      if (Math.abs(a - b) > 1e-6 * (1 + Math.abs(a))) return false;
      met += 1;
    }
  }
  return met > 3;
}
