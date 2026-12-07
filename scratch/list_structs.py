import json

with open('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', 'r', encoding='utf-8') as f:
    data = json.load(f)

with open('scratch/structures_list.txt', 'w', encoding='utf-8') as out:
    for d in data:
        sid = d.get('structure_id', '')
        cname = d.get('common_name', '')
        iname = d.get('iupac_name', '')
        mf = d.get('molecular_formula', '')
        has_svg = 'svg_raw' in d
        out.write(f"{sid} | {cname} | {iname} | {mf} | svg:{has_svg}\n")

print(f"Total structures in catalogue: {len(data)}")
