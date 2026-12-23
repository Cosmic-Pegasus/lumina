/** "x**2 * sin(pi*x)" → a function of x. A small reader, so nothing from a chapter file is ever run as code. */

const FNS = {
  sin: Math.sin, cos: Math.cos, tan: Math.tan, sqrt: Math.sqrt, abs: Math.abs, exp: Math.exp, log: Math.log, ln: Math.log,
  asin: Math.asin, acos: Math.acos, atan: Math.atan, sec: (v) => 1 / Math.cos(v), csc: (v) => 1 / Math.sin(v), cot: (v) => 1 / Math.tan(v),
};
const CONST = { pi: Math.PI, e: Math.E };

export function compile(source) {
  const tokens = String(source).match(/\*\*|\d+\.?\d*|\.\d+|[A-Za-z]+|[-+*/^(),|]/g) || [];
  let i = 0;
  const eat = (t) => (tokens[i] === t ? (i += 1) : 0);

  const sum = () => {
    let a = product();
    for (;;) {
      if (eat('+')) { const [l, r] = [a, product()]; a = (x) => l(x) + r(x); }
      else if (eat('-')) { const [l, r] = [a, product()]; a = (x) => l(x) - r(x); }
      else return a;
    }
  };
  const product = () => {
    let a = unary();
    for (;;) {
      if (eat('*')) { const [l, r] = [a, unary()]; a = (x) => l(x) * r(x); }
      else if (eat('/')) { const [l, r] = [a, unary()]; a = (x) => l(x) / r(x); }
      else if (tokens[i] && /^[\d.A-Za-z(]/.test(tokens[i])) { const [l, r] = [a, power()]; a = (x) => l(x) * r(x); } // 2x, x sin(x)
      else return a;
    }
  };
  const unary = () => {
    if (eat('-')) { const a = unary(); return (x) => -a(x); }
    eat('+');
    return power();
  };
  const power = () => {
    const a = atom();
    if (eat('**') || eat('^')) { const b = unary(); return (x) => a(x) ** b(x); }
    return a;
  };
  const atom = () => {
    const t = tokens[i];
    i += 1;
    if (t === undefined) throw new Error(`Cannot read "${source}"`);
    if (t === '(') { const a = sum(); eat(')'); return a; }
    if (t === '|') { const a = sum(); eat('|'); return (x) => Math.abs(a(x)); }
    if (/^[\d.]/.test(t)) { const n = Number(t); return () => n; }
    if (Object.hasOwn(FNS, t)) {
      const f = FNS[t];
      if (eat('(')) { const a = sum(); eat(')'); return (x) => f(a(x)); }
      const a = power(); // cos x
      return (x) => f(a(x));
    }
    if (Object.hasOwn(CONST, t)) return () => CONST[t];
    if (t === 'x') return (x) => x;
    throw new Error(`Cannot read "${t}" in "${source}"`);
  };

  const out = sum();
  if (i < tokens.length) throw new Error(`Cannot read "${source}"`);
  return out;
}

/** The same, but a mistake in a chapter file hides one curve instead of the page. */
export function tryCompile(source) {
  try {
    return compile(source);
  } catch {
    return null;
  }
}

/** Area under f from a to b (Simpson). */
export function area(f, a, b, n = 200) {
  if (a === b) return 0;
  const h = (b - a) / n;
  let s = f(a) + f(b);
  for (let k = 1; k < n; k += 1) s += f(a + k * h) * (k % 2 ? 4 : 2);
  return (s * h) / 3;
}
