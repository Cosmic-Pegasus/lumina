import json
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

data = json.load(open('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', encoding='utf-8'))

lookup = {}
for item in data:
    sid = item['structure_id']
    cname = item['common_name']
    iname = item['iupac_name']
    formula = item['molecular_formula']
    
    keys = [
        cname.lower(),
        iname.lower(),
        formula.lower(),
        cname.lower().replace('-', ' ').replace(',', ' '),
        iname.lower().replace('-', ' ').replace(',', ' '),
        re.sub(r'[^a-z0-9]', '', cname.lower()),
        re.sub(r'[^a-z0-9]', '', iname.lower()),
        re.sub(r'[^a-z0-9]', '', formula.lower()),
    ]
    # ASCII un-subscripted formula
    unsub = formula.translate(str.maketrans('₀₁₂₃₄₅₆₇₈₉', '0123456789')).lower()
    keys.append(unsub)
    keys.append(re.sub(r'[^a-z0-9]', '', unsub))
    
    for k in set(keys):
        if k and len(k) > 1:
            lookup[k] = sid

print(f"Built lookup table with {len(lookup)} unique keys mapping to 95 structures!")

# Test some lookups:
test_queries = [
    'Formaldehyde', 'HCHO', 'acetaldehyde', 'ethanal', 'CH3CHO', 'CH₃CHO',
    'Benzaldehyde', 'C6H5CHO', 'Vanillin', 'Acetone', 'CH3COCH3',
    'Benzophenone', 'Acetophenone', 'Acetic acid', 'CH3COOH',
    'Benzoic acid', 'C6H5COOH', 'Oxalic acid', 'HOOC-COOH',
    'Phthalic acid', 'Adipic acid', 'Acrolein', 'Crotonaldehyde',
    'Camphor', 'Pinacolone', 'Salicylaldehyde', 'Formic acid', 'HCOOH'
]

for q in test_queries:
    norm = q.lower().strip()
    norm_clean = re.sub(r'[^a-z0-9]', '', norm)
    matched = lookup.get(norm) or lookup.get(norm_clean)
    print(f"'{q}' -> {matched}")
