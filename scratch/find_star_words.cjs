const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '../src/data/Boards/Physics/Derivations');
for (const f of fs.readdirSync(dir).filter(x => x.endsWith('.json'))) {
  const text = fs.readFileSync(path.join(dir, f), 'utf8');
  const matches = text.match(/(\\vec\{\w+\}|\w+)\s*\*\s*\\text\{[^{}]+\}/g) || [];
  const otherStarWords = text.match(/(\\vec\{\w+\}|\w+)\s*\*\s*([a-zA-Z]+)/g) || [];
  if (matches.length > 0 || otherStarWords.length > 0) {
    console.log(`[${f}] matches:`, matches, 'otherStarWords:', otherStarWords);
  }
}
