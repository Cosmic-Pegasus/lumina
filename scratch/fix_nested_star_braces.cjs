const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '../src/data/Boards/Physics/Derivations');

for (const f of ['electricfieldandcharges.json', 'electrostaticpotentialandcapicitance.json']) {
  const filePath = path.join(dir, f);
  let text = fs.readFileSync(filePath, 'utf8');

  // Replace *{...} where {...} can have nested braces:
  // Regex: \*(\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\}) -> _$1
  text = text.replace(/\*(\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\})/g, '_$1');
  // Run a second pass in case of nested like *{\theta*{0}}
  text = text.replace(/\*(\{[^{}]*(?:\{[^{}]*\}[^{}]*)*\})/g, '_$1');

  // Validate JSON
  try {
    JSON.parse(text);
    fs.writeFileSync(filePath, text, 'utf8');
    console.log(`Successfully fixed nested star braces in ${f}`);
  } catch (e) {
    console.error(`JSON Parse error in ${f}:`, e.message);
  }
}
