const fs = require('fs');
const path = require('path');
const katex = require('katex');

const dir = path.join(__dirname, '../src/data/Boards/Physics/Derivations');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));

let summary = [];

for (const file of files) {
  const filePath = path.join(dir, file);
  const rawText = fs.readFileSync(filePath, 'utf8');
  let data;
  try {
    data = JSON.parse(rawText);
  } catch (e) {
    summary.push({ file, jsonError: e.message });
    continue;
  }

  const fileReport = {
    file,
    rawSize: rawText.length,
    formFeeds: [],
    brokenLatexInMathFields: [],
    unbracedSubscriptsInMathFields: [],
    starBraceCount: 0
  };

  // Check *{
  const stars = rawText.match(/[^\s"'\\]+\*\{[^{}"]+\}/g);
  if (stars) fileReport.starBraceCount = stars.length;

  function scan(obj, pathStr) {
    if (!obj) return;
    if (typeof obj === 'string') {
      const isMath = pathStr.includes('latex') || pathStr.includes('mathematical_line') || pathStr.includes('progression');
      if (isMath) {
        try {
          katex.renderToString(obj, { throwOnError: true, displayMode: true });
        } catch (e) {
          fileReport.brokenLatexInMathFields.push({ path: pathStr, val: obj, err: e.message });
        }
        const unbraced = obj.match(/_([a-zA-Z]{2,})/g);
        if (unbraced) {
          fileReport.unbracedSubscriptsInMathFields.push({ path: pathStr, val: obj, unbraced });
        }
      }
    } else if (Array.isArray(obj)) {
      obj.forEach((item, idx) => scan(item, `${pathStr}[${idx}]`));
    } else if (typeof obj === 'object') {
      for (const k of Object.keys(obj)) scan(obj[k], `${pathStr}.${k}`);
    }
  }

  scan(data, file);
  summary.push(fileReport);
}

console.log('=== DERIVATION JSON SCAN REPORT ===');
for (const rep of summary) {
  if (rep.jsonError) {
    console.error(`ERROR in ${rep.file}: ${rep.jsonError}`);
    continue;
  }
  console.log(`\nFile: ${rep.file} (${rep.rawSize} bytes)`);
  console.log(`  Star brace *{ count: ${rep.starBraceCount}`);
  console.log(`  Broken KaTeX math: ${rep.brokenLatexInMathFields.length}`);
  if (rep.brokenLatexInMathFields.length > 0) {
    console.log('    Broken items:', rep.brokenLatexInMathFields);
  }
  console.log(`  Unbraced subscripts in math: ${rep.unbracedSubscriptsInMathFields.length}`);
}
