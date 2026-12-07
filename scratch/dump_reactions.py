import json

with open('src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json', 'r', encoding='utf-8') as f:
    batches = json.load(f)

all_rxns = []
for batch in batches:
    blocks = batch.get('blocks', [])
    for b in blocks:
        bnum = b.get('block_number')
        btitle = b.get('title')
        rxns = b.get('reaction_table', [])
        for r in rxns:
            all_rxns.append({
                'blockNum': bnum,
                'blockTitle': btitle,
                'sub': r.get('substrate_id_or_formula'),
                'reagents': r.get('reagents_conditions'),
                'prod': r.get('product_id_or_formula'),
                'note': r.get('note', '')
            })

with open('scratch/all_reactions.txt', 'w', encoding='utf-8') as out:
    for idx, r in enumerate(all_rxns):
        out.write(f"#{idx+1} [Block {r['blockNum']}: {r['blockTitle']}]\n")
        out.write(f"   SUB: {r['sub']}\n")
        out.write(f"   RGN: {r['reagents']}\n")
        out.write(f"   PRD: {r['prod']}\n")
        out.write(f"   NTE: {r['note']}\n\n")

print(f"Total reactions found: {len(all_rxns)}")
