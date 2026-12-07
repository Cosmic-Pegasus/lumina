const fs = require('fs');
const path = require('path');

for (const f of ['electricfieldandcharges.json', 'electrostaticpotentialandcapicitance.json']) {
  const filePath = path.join(__dirname, '../src/data/Boards/Physics/Derivations', f);
  const text = fs.readFileSync(filePath, 'utf8');
  
  // Find all * occurrences that look like subscripts: e.g. *{ or *[0-9a-zA-Z]
  const lines = text.split('\n');
  console.log(`\n================ ${f} ================`);
  lines.forEach((line, idx) => {
    if (line.includes('*{') || line.match(/[a-zA-Z0-9\\]\*[a-zA-Z0-9+_-]/)) {
      console.log(`Line ${idx+1}: ${line.trim()}`);
    }
  });
}
