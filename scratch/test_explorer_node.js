import fs from 'fs';

const content = JSON.parse(fs.readFileSync('src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json', 'utf-8'));

console.log('Is array:', Array.isArray(content));
console.log('Length:', content.length);

let blocksList = [];
let structs = [];

if (Array.isArray(content)) {
    content.forEach(batch => {
        if (batch && Array.isArray(batch.blocks)) {
            blocksList.push(...batch.blocks);
        } else if (batch && Array.isArray(batch.cards)) {
            blocksList.push(...batch.cards);
        } else if (batch && (batch.block_number || batch.card_number)) {
            blocksList.push(batch);
        }

        if (batch?.chapter_meta?.structure_library) {
            structs.push(...batch.chapter_meta.structure_library);
        }
    });
}

console.log('Blocks count:', blocksList.length);
console.log('Structs count:', structs.length);

// Normalize blocks
const normalized = blocksList.map((b, idx) => ({
    id: b.block_id || b.id || `AKCA-${String(b.block_number || b.card_number || idx + 1).padStart(3, '0')}`,
    block_number: b.block_number || b.card_number || idx + 1,
    source_part: b.source_part || '1',
    block_title: b.block_title || b.title || 'Organic Chemistry Block',
    block_type: b.block_type || b.card_type || 'concept',
    priority: b.priority || 'core',
    must_remember: b.must_remember || (b.explanation ? [b.explanation] : []),
    reaction_table: b.reaction_table || [],
    mechanism_sketch: b.mechanism_sketch || null,
    trap: b.trap || b.trap_warning || '',
    exam_trigger: b.exam_trigger || [],
    cross_ref: b.cross_ref || []
}));

console.log('Normalized blocks:', normalized.length);
console.log('First block:', normalized[0]);
