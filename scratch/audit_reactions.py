import json

with open('src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json', 'r', encoding='utf-8') as f:
    batches = json.load(f)

with open('scratch/audit_out.txt', 'w', encoding='utf-8') as out:
    for b_idx, batch in enumerate(batches):
        for block in batch.get('blocks', []):
            if block.get('reaction_table'):
                bnum = block['block_number']
                btitle = block['block_title']
                out.write(f"=== Block {bnum}: {btitle} ===\n")
                for r_idx, rxn in enumerate(block['reaction_table']):
                    out.write(f"  [{r_idx+1}] SUB: {rxn.get('substrate_id_or_formula')}\n")
                    out.write(f"      RGN: {rxn.get('reagents_conditions')}\n")
                    out.write(f"      PRD: {rxn.get('product_id_or_formula')}\n")
                    out.write(f"      NTE: {rxn.get('note')}\n")

print("Done auditing to scratch/audit_out.txt")
