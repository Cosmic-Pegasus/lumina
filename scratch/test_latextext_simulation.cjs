const fs = require('fs');
const path = require('path');
const katex = require('katex');

const dir = path.join(__dirname, '../src/data/Boards/Physics/Derivations');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));

// Current LatexText regex
const inlineMathRegex = /(\$[^$]+\$|\\[a-zA-Z0-9{}_^*+\-\/()<>=\\:\approx\gg\ll\propto\pm\text,|]+|[a-zA-Z]+(?:_\{[^{}]*\}|\^\{[^{}]*\}|_[a-zA-Z0-9]+|\^[a-zA-Z0-9]+|')+|[+-][qQ]|\b[qQVECKrdtpxyzLSFWUT]\b(?:\s*[-+<>=/\\*]\s*[a-zA-Z0-9_{}\\]+)*)/g;

function simulateLatexText(text) {
  if (!text) return [];
  let cleanedText = text
    .replace(/\\{2,}/g, '\\')
    .replace(/\u000c/g, '\\f');

  const trimmed = cleanedText.trim();
  if ((trimmed.startsWith('\\') || trimmed.startsWith('-\\') || trimmed.startsWith('+\\')) && !trimmed.endsWith('$')) {
    cleanedText = `$${trimmed}$`;
  }

  const parts = cleanedText.split(inlineMathRegex);
  const mathItems = [];
  parts.forEach((part, index) => {
    if (part === undefined) return;
    if (index % 2 !== 0) {
      let mathExpr = part;
      if (mathExpr.startsWith('$') && mathExpr.endsWith('$')) {
        mathExpr = mathExpr.slice(1, -1);
      }
      mathItems.push(mathExpr);
    }
  });
  return mathItems;
}

let testedCount = 0;
let renderErrors = [];

for (const file of files) {
  const filePath = path.join(dir, file);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  function scan(obj, pathStr) {
    if (!obj) return;
    if (typeof obj === 'string') {
      // If it's a text field or notes or assumptions
      if (!pathStr.includes('latex') && !pathStr.includes('mathematical_line') && !pathStr.includes('progression')) {
        const mathExprs = simulateLatexText(obj);
        for (const expr of mathExprs) {
          testedCount++;
          try {
            katex.renderToString(expr, { throwOnError: true });
          } catch (e) {
            renderErrors.push({ file, path: pathStr, expr, err: e.message, fullText: obj });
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

console.log('Total extracted math expressions from text:', testedCount);
console.log('Total render errors in LatexText:', renderErrors.length);
renderErrors.forEach(e => {
  console.log(`\n[${e.file}] ${e.path}`);
  console.log(`  Math Expr: ${JSON.stringify(e.expr)}`);
  console.log(`  KaTeX Error: ${e.err}`);
  console.log(`  Full Text: ${JSON.stringify(e.fullText.slice(0, 150))}`);
});
