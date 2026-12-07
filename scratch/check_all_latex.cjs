const fs = require('fs');
const path = require('path');
const katex = require('katex');

const dir = path.join(__dirname, '../src/data/Boards/Physics/Derivations');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));

let totalLatexFields = 0;
let errors = [];

for (const file of files) {
  const filePath = path.join(dir, file);
  const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));

  function scan(obj, pathStr) {
    if (!obj) return;
    if (typeof obj === 'string') {
      const isMathField = pathStr.includes('latex') || pathStr.includes('mathematical_line') || pathStr.includes('progression');
      
      if (isMathField) {
        totalLatexFields++;
        // KaTeX render test
        try {
          katex.renderToString(obj, { throwOnError: true, displayMode: true });
        } catch (e) {
          errors.push({ file, path: pathStr, type: 'KATEX_FAIL', val: obj, err: e.message });
        }

        // Check for unbraced subscripts like _net, _rms, _eff, _avg, _max, _min, _eq, _axial, _in, _out, _rel, _total, _perp, _parallel, _half, _ba, _ext
        // Regex: _ followed by 2 or more letters without {
        const unbracedSub = obj.match(/_([a-zA-Z]{2,})/g);
        if (unbracedSub) {
          errors.push({ file, path: pathStr, type: 'UNBRACED_SUB', val: obj, details: unbracedSub });
        }

        // Check for form feeds or bad chars
        if (obj.includes('\u000c') || obj.includes('\f')) {
          errors.push({ file, path: pathStr, type: 'FORM_FEED', val: obj });
        }
      } else {
        // Text fields: check for broken formulas or unbraced subscripts in inline math like $E_net$ or E_net
        // Or form feeds
        if (obj.includes('\u000c') || obj.includes('\f')) {
          errors.push({ file, path: pathStr, type: 'FORM_FEED_IN_TEXT', val: obj });
        }

        // Check $...$ blocks in text
        const dollarMatches = obj.match(/\$([^$]+)\$/g);
        if (dollarMatches) {
          dollarMatches.forEach(m => {
            const inner = m.slice(1, -1);
            try {
              katex.renderToString(inner, { throwOnError: true });
            } catch (e) {
              errors.push({ file, path: pathStr, type: 'DOLLAR_KATEX_FAIL', val: m, err: e.message });
            }
            const unbracedSub = inner.match(/_([a-zA-Z]{2,})/g);
            if (unbracedSub) {
              errors.push({ file, path: pathStr, type: 'DOLLAR_UNBRACED_SUB', val: m, details: unbracedSub });
            }
          });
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

console.log('Total math fields tested:', totalLatexFields);
console.log('Total issues found:', errors.length);

const grouped = {};
for (const err of errors) {
  grouped[err.type] = (grouped[err.type] || 0) + 1;
}
console.log('Breakdown by type:', grouped);

console.log('\n--- Details of issues ---');
errors.forEach(e => {
  console.log(`[${e.type}] ${e.file} -> ${e.path}`);
  console.log(`  Val: ${JSON.stringify(e.val)}`);
  if (e.err) console.log(`  Err: ${e.err}`);
  if (e.details) console.log(`  Details: ${JSON.stringify(e.details)}`);
});
