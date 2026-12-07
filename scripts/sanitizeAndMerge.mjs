import fs from 'fs';
import path from 'path';

const rawPath = path.resolve('src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json');
let rawContent = fs.readFileSync(rawPath, 'utf8');

console.log('Original content length:', rawContent.length);

// 1. Fix typo: "commonName: Acetone" -> "commonName": "Acetone"
rawContent = rawContent.replace(/"commonName:\s*Acetone"/g, '"commonName": "Acetone"');
rawContent = rawContent.replace(/"commonName:\s*([^"]+)"/g, '"commonName": "$1"');

// Fix raw JSON string escaping: escape single LaTeX backslashes (\xrightarrow, \rightleftharpoons, \Delta, \text, \downarrow) to double backslashes \\
rawContent = rawContent.replace(/(?<!\\)\\(xrightarrow|rightleftharpoons|Delta|text|downarrow)/g, '\\\\$1');

// Fix markdown link artifacts on nitro group if present in raw string
rawContent = rawContent.replace(/\[N\+\]\(https[^\)]+\)\[O\-\]/g, '[N+](=O)[O-]');

// Parse raw batches
let batches;
try {
  batches = JSON.parse(rawContent);
  console.log('Successfully parsed raw JSON! Number of batches:', batches.length);
} catch (err) {
  console.error('Error parsing JSON:', err);
  process.exit(1);
}

// 2. Fixes Nitro SMILES syntax: replace all occurrences of `N+[O-]` inside `smiles` and `representativeSmiles` fields with valid SMILES `[N+](=O)[O-]`
function fixAllSmiles(obj) {
  if (!obj || typeof obj !== 'object') return;
  for (const key of Object.keys(obj)) {
    if (typeof obj[key] === 'string') {
      if (key.toLowerCase().includes('smiles')) {
        let s = obj[key];
        if (s.includes('N+[O-]')) {
          s = s.replaceAll('N+[O-]', '[N+](=O)[O-]');
        }
        if (s.includes('[N+](https')) {
          s = s.replace(/\[N\+\]\(https[^\)]+\)\[O\-\]/g, '[N+](=O)[O-]');
        }
        obj[key] = s;
      }
    } else if (typeof obj[key] === 'object') {
      fixAllSmiles(obj[key]);
    }
  }
}

fixAllSmiles(batches);

// 3. Merges all sub-batches into a single unified object with these top-level keys
const unified = {
  chapterMeta: {},
  structureVault: [],
  namedReactions: [],
  chemoselectivityBattleCards: [],
  reagentMatrix: [],
  giveReasonBank: [],
  decoderRingClues: [],
  conversionCheatCodes: {},
  boardMechanisms: []
};

for (const batch of batches) {
  const p = batch.payload || {};
  if (p.chapterMeta) {
    unified.chapterMeta = { ...unified.chapterMeta, ...p.chapterMeta };
  }
  if (p.structureVault) {
    unified.structureVault.push(...p.structureVault);
  }
  if (p.namedReactions) {
    unified.namedReactions.push(...p.namedReactions);
  }
  if (p.chemoselectivityBattleCards) {
    unified.chemoselectivityBattleCards.push(...p.chemoselectivityBattleCards);
  }
  if (p.reagentMatrix) {
    unified.reagentMatrix.push(...p.reagentMatrix);
  }
  if (p.giveReasonBank) {
    unified.giveReasonBank.push(...p.giveReasonBank);
  }
  if (p.decoderRingClues) {
    unified.decoderRingClues.push(...p.decoderRingClues);
  }
  if (p.conversionCheatCodes) {
    unified.conversionCheatCodes = { ...unified.conversionCheatCodes, ...p.conversionCheatCodes };
  }
  if (p.boardMechanisms) {
    unified.boardMechanisms.push(...p.boardMechanisms);
  }
}

// Verification checks as specified in STEP 1:
console.log('--- Verification Counts ---');
console.log('chapterMeta:', unified.chapterMeta);
console.log('structureVault count (expected 24):', unified.structureVault.length);
console.log('namedReactions count (expected 9):', unified.namedReactions.length);
console.log('chemoselectivityBattleCards count (expected 3):', unified.chemoselectivityBattleCards.length);
console.log('reagentMatrix count (expected 24):', unified.reagentMatrix.length);
console.log('giveReasonBank count (expected 18):', unified.giveReasonBank.length);
console.log('decoderRingClues count (expected 7):', unified.decoderRingClues.length);
console.log('conversionCheatCodes categories:', Object.keys(unified.conversionCheatCodes));
console.log('boardMechanisms count:', unified.boardMechanisms.length);

const outPath = path.resolve('src/data/Boards/Chemistry/organic/aldehydesKetonesAcidsData.json');
fs.writeFileSync(outPath, JSON.stringify(unified, null, 2), 'utf8');
console.log('Successfully written clean unified data to:', outPath);
