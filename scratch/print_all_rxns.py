import json
import sys

sys.stdout.reconfigure(encoding='utf-8')

batches = json.load(open('src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json', encoding='utf-8'))
blocks = [b for batch in batches for b in batch.get('blocks', [])]

for i, b in enumerate(blocks):
    rxns = b.get('reaction_table', [])
    for r in rxns:
        print(f"[{b.get('block_id')}] {r.get('substrate_id_or_formula')}  -->  {r.get('product_id_or_formula')}")
