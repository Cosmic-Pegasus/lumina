const fs = require('fs');
const path = require('path');
const katex = require('katex');

const dir = path.join(__dirname, '../src/data/Boards/Physics/Derivations');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));

let parseErrors = [];
let sampleSubscripts = [];

for (const file of files) {
  const filePath = path.join(dir, file);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  function scan(obj, pathStr) {
    if (!obj) return;
    if (typeof obj === 'string') {
      // Check form feed \u000c
      if (obj.includes('\u000c') || obj.includes('\f')) {
        parseErrors.push({ file, path: pathStr, type: 'form_feed', text: obj.slice(0, 100) });
      }

      // Check math expressions in $...$
      const dollarMatches = obj.match(/\$([^$]+)\$/g);
      if (dollarMatches) {
        dollarMatches.forEach(m => {
          const inner = m.slice(1, -1);
          try {
            katex.renderToString(inner, { throwOnError: true });
          } catch (e) {
            parseErrors.push({ file, path: pathStr, type: 'katex_dollar_fail', expr: inner, err: e.message });
          }
        });
      }

      // Check for raw LaTeX commands in text without $...$
      if (obj.includes('\\') && !obj.includes('$')) {
        // e.g. text containing \vec{E} or \frac or \theta
        sampleSubscripts.push({ file, path: pathStr, text: obj });
      }

      // Check for subscripts like _1, _net, _{net}, etc. in plain text
      if (obj.match(/[a-zA-Z]_[a-zA-Z0-9]/) && !obj.includes('$')) {
        sampleSubscripts.push({ file, path: pathStr, text: obj });
      }

    } else if (Array.isArray(obj)) {
      obj.forEach((item, idx) => scan(item, `${pathStr}[${idx}]`));
    } else if (typeof obj === 'object') {
      for (const k of Object.keys(obj)) {
        scan(obj[k], `${pathStr}.${k}`);
      }
    }
  }

  scan(data, file);
}

console.log('Total parse errors:', parseErrors.length);
parseErrors.forEach(e => console.log(JSON.stringify(e, null, 2)));

console.log('\nSample raw text with formulas/subscripts without $: ', sampleSubscripts.length);
sampleSubscripts.slice(0, 20).forEach(s => {
  console.log(`[${s.file}] (${s.path}):\n  ${s.text.slice(0, 120)}\n`);
});
