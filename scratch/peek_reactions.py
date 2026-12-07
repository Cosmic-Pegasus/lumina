import json
data = json.load(open(r'c:\StudentAssist-main\src\data\Boards\Chemistry\organic\aldehyde-ketone-carboxlylic-acid.json','r',encoding='utf-8'))
blocks = []
for batch in data:
    blocks.extend(batch.get('blocks', []) or batch.get('cards', []) or [])
for b in blocks[:30]:
    rxns = b.get('reaction_table', []) or []
    for r in rxns:
        sub = r.get('substrate_id_or_formula', '')
        prod = r.get('product_id_or_formula', '')
        reag = r.get('reagents_conditions', '')
        print(f"SUB: {sub}")
        print(f"RGT: {reag}")
        print(f"PRD: {prod}")
        print("---")
