const fs = require('fs');
const d = JSON.parse(fs.readFileSync('./src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json', 'utf8'));

console.log('Chapter ID:', d.chapterId);
console.log('Chapter Name:', d.chapterName);
console.log('Weightage Marks:', d.weightageMarks);
console.log('Top level keys:', Object.keys(d));

for (const key of Object.keys(d)) {
  const val = d[key];
  if (Array.isArray(val)) {
    console.log(`\n================== ${key} (Array, length ${val.length}) ==================`);
    if (val.length > 0) {
      console.log('Item keys:', Object.keys(val[0]));
      console.log('First item sample:\n', JSON.stringify(val[0], null, 2));
      if (val.length > 1) {
        console.log('Second item sample:\n', JSON.stringify(val[1], null, 2));
      }
    }
  } else if (typeof val === 'object' && val !== null) {
    console.log(`\n================== ${key} (Object) ==================`);
    console.log('Keys:', Object.keys(val));
    console.log('Sample:\n', JSON.stringify(val, null, 2));
  }
}
