const d = require('../src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json');
console.log('Chapter:', d.chapterName, 'Marks:', d.weightageMarks);

console.log('\n--- 1. namedReactions (' + d.namedReactions.length + ') ---');
d.namedReactions.forEach((nr, i) => console.log((i+1) + '. [' + nr.tier + '] ' + nr.name + ' (' + nr.reactant + ' -> ' + nr.product + ')'));

console.log('\n--- 2. reagentMatrix (' + d.reagentMatrix.length + ') ---');
d.reagentMatrix.forEach((rm, i) => console.log((i+1) + '. [' + rm.tier + '] ' + rm.transformation + ' | ' + rm.exactReagent));

console.log('\n--- 3. giveReasonBank (' + d.giveReasonBank.length + ') ---');
d.giveReasonBank.forEach((gr, i) => console.log((i+1) + '. [' + gr.tier + '] ' + gr.question.slice(0, 60) + '...'));

console.log('\n--- 4. decoderRingClues (' + d.decoderRingClues.length + ') ---');
d.decoderRingClues.forEach((dc, i) => console.log((i+1) + '. ' + dc.examPhrase.slice(0, 50) + '... -> ' + dc.structuralDeduction.slice(0, 40)));

console.log('\n--- 5. conversionCheatCodes ---');
console.log('   stepUp:', d.conversionCheatCodes.stepUp.length);
d.conversionCheatCodes.stepUp.forEach((s, i) => console.log('     ' + (i+1) + '. ' + s.title));
console.log('   stepDown:', d.conversionCheatCodes.stepDown.length);
d.conversionCheatCodes.stepDown.forEach((s, i) => console.log('     ' + (i+1) + '. ' + s.title));
console.log('   resetButtons:', d.conversionCheatCodes.resetButtons.length);
d.conversionCheatCodes.resetButtons.forEach((s, i) => console.log('     ' + (i+1) + '. ' + s.title));

console.log('\n--- 6. boardMechanisms (' + d.boardMechanisms.length + ') ---');
d.boardMechanisms.forEach((bm, i) => console.log((i+1) + '. ' + bm.name + ' (' + bm.steps.length + ' steps, freq: ' + bm.pyqFrequency + ')'));
