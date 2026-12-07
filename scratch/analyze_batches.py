import json

data = json.load(open('src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json', encoding='utf-8'))
print(f"Total batches: {len(data)}")

for b_idx, batch in enumerate(data):
    meta = batch.get('chapter_meta') or {}
    structs = meta.get('structure_library', [])
    gaps = meta.get('gap_list', [])
    print(f"\n--- Batch {batch.get('batch_number')} (is_final: {batch.get('is_final_batch')}) ---")
    if structs:
        print(f"  Structure library items: {len(structs)} -> {[s.get('iupac_name') for s in structs]}")
    if gaps:
        print(f"  Gaps: {gaps}")
    blocks = batch.get('blocks', [])
    print(f"  Blocks count: {len(blocks)}")
    for blk in blocks:
        print(f"    [{blk.get('block_number')}] {blk.get('block_type')} | {blk.get('priority')} | {blk.get('block_title')}")
