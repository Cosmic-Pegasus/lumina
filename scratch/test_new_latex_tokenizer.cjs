const fs = require('fs');
const path = require('path');
const katex = require('katex');

const dir = path.join(__dirname, '../src/data/Boards/Physics/Derivations');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));

const plainSubstitutions = [
  [/\bI_rms\b/g, '$I_{\\text{rms}}$'],
  [/\bV_rms\b/g, '$V_{\\text{rms}}$'],
  [/\bE_eq\b/g, '$E_{\\text{eq}}$'],
  [/\br_eq\b/g, '$r_{\\text{eq}}$'],
  [/\bR_eq\b/g, '$R_{\\text{eq}}$'],
  [/\bT_half\b/g, '$T_{1/2}$'],
  [/\bt_half\b/g, '$t_{1/2}$'],
  [/\bB_perp\b/g, '$B_{\\perp}$'],
  [/\bdB_perp\b/g, '$dB_{\\perp}$'],
  [/\bB_ba\b/g, '$B_{ba}$'],
  [/\bF_ba\b/g, '$F_{ba}$'],
  [/\bI_dc\b/g, '$I_{\\text{dc}}$'],
  [/\bI_a\b/g, '$I_{a}$'],
  [/\bI_b\b/g, '$I_{b}$'],
  [/\bV_net\b/g, '$V_{\\text{net}}$'],
  [/\bE_net\b/g, '$E_{\\text{net}}$'],
  [/\bC_eq\b/g, '$C_{\\text{eq}}$']
];

function preprocessText(text) {
  if (!text) return '';
  let res = text;
  for (const [pattern, repl] of plainSubstitutions) {
    res = res.replace(pattern, repl);
  }
  return res;
}

// Nested brace pattern: matches { ... { ... } ... }
const BRACED = '\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}';

function tokenizeText(text) {
  const processed = preprocessText(text);
  
  // 1. Explicit math: $$...$$ or $...$
  // 2. Vector/hat commands: \(vec|hat|bar|dot|ddot){...}
  // 3. Greek / math symbols with optional sub/superscript: \(theta|lambda|...)(?:_{...}|^_{...})?
  // 4. Variables with sub/superscript: [a-zA-Z]+(?:_{...}|_{alnum}|...)+
  // 5. Degrees: \d+\^{\circ} or \d+^\circ
  // 6. Charges: [+-][qQ]
  const pattern = new RegExp(
    '(\\$\\$[\\s\\S]+?\\$\\$|\\$[^\\$]+?\\$|' +
    '\\\\(?:vec|hat|bar|dot|ddot)\\{[a-zA-Z0-9_+\\-]+\\}|' +
    '\\\\(?:theta|lambda|pi|alpha|beta|omega|phi|sigma|tau|mu|epsilon|Delta|oint|int|sum|approx|propto|infty|perp|circ)(?:_' + BRACED + '|_\\w+|\\^' + BRACED + '|\\^\\w+)?|' +
    '\\b[a-zA-Z]+(?:_' + BRACED + '|\\^' + BRACED + '|_[a-zA-Z0-9]+|\\^[a-zA-Z0-9]+)+|' +
    '[+-][qQ]\\b|' +
    '\\d+\\^\\{\\\\circ\\}|\\d+\\^\\\\circ)',
    'g'
  );

  const tokens = [];
  let lastIndex = 0;
  let match;

  while ((match = pattern.exec(processed)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ type: 'text', content: processed.slice(lastIndex, match.index) });
    }
    tokens.push({ type: 'math', content: match[0] });
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < processed.length) {
    tokens.push({ type: 'text', content: processed.slice(lastIndex) });
  }

  return tokens;
}

let testCount = 0;
let errors = [];

for (const file of files) {
  const filePath = path.join(dir, file);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  function scan(obj, pathStr) {
    if (!obj) return;
    if (typeof obj === 'string') {
      const tokens = tokenizeText(obj);
      for (const tok of tokens) {
        if (tok.type === 'math') {
          testCount++;
          let expr = tok.content;
          if (expr.startsWith('$$') && expr.endsWith('$$')) {
            expr = expr.slice(2, -2);
          } else if (expr.startsWith('$') && expr.endsWith('$')) {
            expr = expr.slice(1, -1);
          }
          try {
            katex.renderToString(expr, { throwOnError: true });
          } catch (e) {
            errors.push({ file, path: pathStr, expr, err: e.message, raw: tok.content });
          }
        }
      }
    } else if (Array.isArray(obj)) {
      obj.forEach((item, idx) => scan(item, `${pathStr}[${idx}]`));
    } else if (typeof obj === 'object') {
      for (const k of Object.keys(obj)) scan(obj[k], `${pathStr}.${k}`);
    }
  }

  scan(data, file);
}

console.log('Total math tokens extracted and tested across ALL JSONs:', testCount);
console.log('Total errors:', errors.length);
if (errors.length > 0) {
  errors.forEach(e => {
    console.log(`[${e.file}] ${e.path} -> ${e.expr}: ${e.err}`);
  });
}
