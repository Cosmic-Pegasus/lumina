import json, sys
sys.stdout.reconfigure(encoding='utf-8')

data = json.load(open('src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json', encoding='utf-8'))
for b in [b for batch in data for b in batch.get('blocks', [])]:
    rxns = b.get('reaction_table', [])
    if rxns:
        print(f"=== {b['block_id']}: {b['block_title']} ({len(rxns)} rxns) ===")
        for r in rxns:
            print(f"  {r.get('substrate_id_or_formula')}  +  [{r.get('reagents_conditions')}]  -->  {r.get('product_id_or_formula')}")
            if r.get('note'):
                print(f"    NOTE: {r.get('note')}")
