const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '../src/data/Boards/Physics/Derivations');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));

for (const file of files) {
  const content = fs.readFileSync(path.join(dir, file), 'utf8');
  // Find single \ followed by b, t, r, n, f, followed by letters
  // e.g. \beta, \theta, \times, \text, \tau, \rho, \right, \nu, \frac, \phi
  const suspicious = content.match(/(?<!\\)\\(b|t|r|n|f)[a-zA-Z]+/g);
  if (suspicious) {
    console.log(`\n${file} suspicious escapes:`, [...new Set(suspicious)]);
  }
}
