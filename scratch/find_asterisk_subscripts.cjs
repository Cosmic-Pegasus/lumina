const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '../src/data/Boards/Physics/Derivations');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));

let occurrences = [];

for (const file of files) {
  const filePath = path.join(dir, file);
  const rawText = fs.readFileSync(filePath, 'utf8');

  // Regex matching *{...} or letters followed by *{ or *[0-9]
  const matches = rawText.match(/(\w|\}|\)|\\vec\{\w+\})\*\{([^{}]+)\}/g);
  if (matches) {
    occurrences.push({ file, count: matches.length, matches: [...new Set(matches)] });
  }

  // Also match other weird asterisks like \epsilon*0 or E*0 or q*0
  const otherMatches = rawText.match(/[a-zA-Z0-9\\]+\*[0-9a-zA-Z+_-]+/g);
  if (otherMatches) {
    occurrences.push({ file, type: 'otherAsterisk', matches: [...new Set(otherMatches)] });
  }
}

console.log(JSON.stringify(occurrences, null, 2));
