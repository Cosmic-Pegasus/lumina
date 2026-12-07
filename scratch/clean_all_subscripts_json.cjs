const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '../src/data/Boards/Physics/Derivations');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));

const replacements = [
  [/\bI_rms\b/g, 'I_{\\\\text{rms}}'],
  [/\bV_rms\b/g, 'V_{\\\\text{rms}}'],
  [/\bE_eq\b/g, 'E_{\\\\text{eq}}'],
  [/\br_eq\b/g, 'r_{\\\\text{eq}}'],
  [/\bR_eq\b/g, 'R_{\\\\text{eq}}'],
  [/\bT_half\b/g, 'T_{1/2}'],
  [/\bt_half\b/g, 't_{1/2}'],
  [/\bdB_perp\b/g, 'dB_{\\\\perp}'],
  [/\bB_perp\b/g, 'B_{\\\\perp}'],
  [/\bB_ba\b/g, 'B_{ba}'],
  [/\bF_ba\b/g, 'F_{ba}'],
  [/\bI_dc\b/g, 'I_{\\\\text{dc}}'],
  [/\bI_a\b/g, 'I_{a}'],
  [/\bI_b\b/g, 'I_{b}'],
  [/\bV_net\b/g, 'V_{\\\\text{net}}'],
  [/\bE_net\b/g, 'E_{\\\\text{net}}'],
  [/\bC_eq\b/g, 'C_{\\\\text{eq}}']
];

for (const file of files) {
  const filePath = path.join(dir, file);
  let text = fs.readFileSync(filePath, 'utf8');
  let original = text;

  for (const [pattern, repl] of replacements) {
    text = text.replace(pattern, repl);
  }

  if (text !== original) {
    try {
      JSON.parse(text);
      fs.writeFileSync(filePath, text, 'utf8');
      console.log(`Updated clean subscripts in ${file}`);
    } catch (e) {
      console.error(`Error parsing ${file} after replacements:`, e.message);
    }
  }
}
