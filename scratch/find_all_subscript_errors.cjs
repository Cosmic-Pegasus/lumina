const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '../src/data/Boards/Physics/Derivations');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));

for (const file of files) {
  const filePath = path.join(dir, file);
  const rawText = fs.readFileSync(filePath, 'utf8');

  // Let's find any pattern with * followed by {
  const starBrace = rawText.match(/[^\s"'\\]+\*\{[^{}"]+\}/g) || [];
  
  // Any unescaped form feed
  const formFeed = (rawText.match(/\u000c/g) || []).length;

  // Let's find any _[a-zA-Z]{2,} in mathematical contexts or strings
  // e.g. "latex": "...", "mathematical_line": "...", etc.
  const data = JSON.parse(rawText);
  let unbracedInMath = [];
  let unbracedInText = [];

  function scan(obj, pathStr) {
    if (!obj) return;
    if (typeof obj === 'string') {
      const isMath = pathStr.includes('latex') || pathStr.includes('mathematical_line') || pathStr.includes('progression');
      // Match unbraced multi-char subscripts: e.g. I_rms, V_net, E_axial, C_eq
      const m = obj.match(/(?<=[a-zA-Z0-9\}\)])_([a-zA-Z]{2,})(?![a-zA-Z0-9]*\})/g);
      if (m) {
        if (isMath) {
          unbracedInMath.push({ path: pathStr, matches: m, val: obj });
        } else {
          // In text, filter out json key-like strings (e.g. SETUP_AND_DIAGRAM, etc)
          const textMatches = m.filter(x => !['AND', 'DIAGRAM', 'FORMULATION', 'SIMPLIFICATION', 'EVALUATION', 'SUBSTITUTION'].some(k => x.includes(k)));
          if (textMatches.length > 0) {
            unbracedInText.push({ path: pathStr, matches: textMatches, val: obj });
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

  console.log(`\n========================================`);
  console.log(`FILE: ${file}`);
  console.log(`  starBrace count: ${starBrace.length}`);
  if (starBrace.length > 0) console.log('    sample:', starBrace.slice(0, 5));
  console.log(`  formFeed count: ${formFeed}`);
  console.log(`  unbracedInMath count: ${unbracedInMath.length}`);
  if (unbracedInMath.length > 0) console.log('    sample:', unbracedInMath.slice(0, 5));
  console.log(`  unbracedInText count: ${unbracedInText.length}`);
  if (unbracedInText.length > 0) console.log('    sample:', unbracedInText.slice(0, 5));
}
