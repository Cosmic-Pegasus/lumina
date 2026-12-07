const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '../src/data/Boards/Physics/Derivations');

for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.json'))) {
  const filePath = path.join(dir, f);
  let text = fs.readFileSync(filePath, 'utf8');

  // Let's find any `*` followed by { with nested braces: *\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}
  // e.g. *{\text{axial}}
  const nestedStarBraces = text.match(/\*\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}/g);
  if (nestedStarBraces) {
    console.log(`[${f}] nestedStarBraces (${nestedStarBraces.length}):`, [...new Set(nestedStarBraces)]);
  }
}
