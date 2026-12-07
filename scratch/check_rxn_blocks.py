import json

with open('src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json', 'r', encoding='utf-8') as f:
    batches = json.load(f)

for b_idx, batch in enumerate(batches):
    blocks = batch.get('blocks', [])
    rxn_blocks = [b['block_number'] for b in blocks if b.get('reaction_table')]
    if rxn_blocks:
        print(f"Batch {b_idx} (batch_number {batch.get('batch_number')}): Blocks with reactions: {rxn_blocks}")
