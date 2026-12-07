const katex = require('katex');
const d = require('../src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json');
const clean = s => typeof s === 'string' ? s.replace(/\[cite:\s*[\d,\s]+\]/g, '').trim() : s;

let errors = 0;
function testLatex(expr, label) {
  if (!expr) return;
  const c = clean(expr);
  try {
    katex.renderToString(c, { throwOnError: true });
    console.log('OK:', label);
  } catch(e) {
    console.log('FAIL:', label, e.message, '-->', c);
    errors++;
  }
}

console.log('--- Testing Named Reactions ---');
d.namedReactions.forEach((nr, i) => testLatex(nr.equationLatex, 'namedReaction ' + (i+1) + ': ' + nr.name));

console.log('\n--- Testing Give Reason Ranking Orders ---');
d.giveReasonBank.forEach((gr, i) => testLatex(gr.rankingOrderLatex, 'giveReason ' + (i+1)));

console.log('\n--- Testing Conversion Pathways ---');
['stepUp', 'stepDown', 'resetButtons'].forEach(cat => {
  d.conversionCheatCodes[cat].forEach((c, i) => testLatex(c.pathwayLatex, cat + ' ' + (i+1) + ': ' + c.title));
});

console.log('\n--- Testing Mechanisms ---');
d.boardMechanisms.forEach((bm, i) => {
  testLatex(bm.overallEquationLatex, 'mechanism overall ' + (i+1) + ': ' + bm.name);
  bm.steps.forEach((st, j) => testLatex(st.equationLatex, 'mechanism ' + (i+1) + ' step ' + (j+1) + ': ' + st.title));
});

console.log('\nTotal KaTeX errors:', errors);
