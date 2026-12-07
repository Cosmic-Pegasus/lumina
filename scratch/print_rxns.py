import json, sys
sys.stdout.reconfigure(encoding='utf-8')

data = json.load(open('src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json', encoding='utf-8'))
rxn_count = 0
for b in [b for batch in data for b in batch.get('blocks', [])]:
    for r in b.get('reaction_table', []):
        rxn_count += 1
        sub = r.get('substrate_id_or_formula')
        reag = r.get('reagents_conditions')
        prod = r.get('product_id_or_formula')
        print(f"#{rxn_count} ({b['block_id']}) SUB: '{sub}' --> PROD: '{prod}'")
