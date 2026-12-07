import json, re

rxn_data = json.load(open('src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json', encoding='utf-8'))
struct_data = json.load(open('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', encoding='utf-8'))

subs_map = str.maketrans('₀₁₂₃₄₅₆₇₈₉—═≡', '0123456789---')
def norm(s):
    if not s: return ''
    s = s.translate(subs_map).lower()
    return re.sub(r'[^a-z0-9]', '', s)

lookup = {}
for item in struct_data:
    sid = item['structure_id']
    lookup[sid.lower()] = item
    lookup[norm(sid)] = item
    lookup[item['common_name'].lower()] = item
    lookup[norm(item['common_name'])] = item
    lookup[item['iupac_name'].lower()] = item
    lookup[norm(item['iupac_name'])] = item
    lookup[item['molecular_formula'].lower()] = item
    lookup[norm(item['molecular_formula'])] = item

# Add specific chemistry mappings
custom_synonyms = {
    'toluene': 'MOL-AKCA-021', # (or toluene)
    'c6h5ch3': 'MOL-AKCA-021',
    'ch3cho': 'MOL-AKCA-002',
    'ethanal': 'MOL-AKCA-002',
    'acetaldehyde': 'MOL-AKCA-002',
    'acetone': 'MOL-AKCA-038',
    'propan2one': 'MOL-AKCA-038',
    'propanone': 'MOL-AKCA-038',
    'ch3coch3': 'MOL-AKCA-038',
    'benzaldehyde': 'MOL-AKCA-021',
    'c6h5cho': 'MOL-AKCA-021',
    'benzoic acid': 'MOL-AKCA-086',
    'c6h5cooh': 'MOL-AKCA-086',
    'acetic acid': 'MOL-AKCA-067',
    'ethanoic acid': 'MOL-AKCA-067',
    'ch3cooh': 'MOL-AKCA-067',
    'formic acid': 'MOL-AKCA-066',
    'methanoic acid': 'MOL-AKCA-066',
    'hcho': 'MOL-AKCA-001',
    'formaldehyde': 'MOL-AKCA-001',
    'methanal': 'MOL-AKCA-001',
    'benzoyl chloride': 'MOL-AKCA-091',
    'c6h5cocl': 'MOL-AKCA-091',
    'acetic anhydride': 'MOL-AKCA-092',
    'acetamide': 'MOL-AKCA-093',
    'phthalic acid': 'MOL-AKCA-088',
    'phthalimide': 'MOL-AKCA-094',
    'acetophenone': 'MOL-AKCA-057',
    'c6h5coch3': 'MOL-AKCA-057',
    'propiophenone': 'MOL-AKCA-058',
    'benzophenone': 'MOL-AKCA-059',
    'c6h5coc6h5': 'MOL-AKCA-059',
    'acrolein': 'MOL-AKCA-007',
    'crotonaldehyde': 'MOL-AKCA-008',
    'cinnamaldehyde': 'MOL-AKCA-024',
    'oxalic acid': 'MOL-AKCA-072',
    'malonic acid': 'MOL-AKCA-073',
    'succinic acid': 'MOL-AKCA-074',
    'adipic acid': 'MOL-AKCA-075',
    'etard complex': 'MOL-AKCA-095',
    'pinacolone': 'MOL-AKCA-046',
    'mesityl oxide': 'MOL-AKCA-047',
    'diacetone alcohol': 'MOL-AKCA-048',
    'acetylacetone': 'MOL-AKCA-049',
    'chloroacetic acid': 'MOL-AKCA-080',
    'dichloroacetic acid': 'MOL-AKCA-081',
    'trichloroacetic acid': 'MOL-AKCA-082',
    'trifluoroacetic acid': 'MOL-AKCA-083',
    'fluoroacetic acid': 'MOL-AKCA-079',
}

for k, sid in custom_synonyms.items():
    lookup[k] = struct_data[int(sid.split('-')[-1]) - 1]
    lookup[norm(k)] = lookup[k]

def find_match(text):
    if not text: return None
    # Strip LaTeX $...$
    clean = re.sub(r'[\$\\]', '', text).strip()
    # Direct match
    if clean.lower() in lookup: return lookup[clean.lower()]
    if norm(clean) in lookup: return lookup[norm(clean)]
    # Look for known names in text
    for word in ['benzaldehyde', 'benzoic acid', 'toluene', 'acetaldehyde', 'acetone', 'formaldehyde', 'acetophenone', 'benzophenone', 'acetic acid', 'formic acid', 'benzoyl chloride', 'phthalic acid', 'oxalic acid', 'crotonaldehyde', 'cinnamaldehyde', 'pinacolone']:
        if word in clean.lower():
            return lookup.get(word)
    # Formula matching in text
    for pat, key in [
        (r'c_?6h_?5cho', 'benzaldehyde'),
        (r'c_?6h_?5cooh', 'benzoic acid'),
        (r'c_?6h_?5ch_?3', 'toluene'),
        (r'c_?6h_?5coch_?3', 'acetophenone'),
        (r'ch_?3cho', 'acetaldehyde'),
        (r'ch_?3coch_?3', 'acetone'),
        (r'ch_?3cooh', 'acetic acid'),
        (r'hcho', 'formaldehyde'),
        (r'hcooh', 'formic acid'),
    ]:
        if re.search(pat, clean.lower()):
            return lookup.get(key)
    return None

blocks = []
for batch in rxn_data:
    blocks.extend(batch.get('blocks', []))

all_rxns = []
for b in blocks:
    all_rxns.extend(b.get('reaction_table', []))

print(f'Checking {len(all_rxns)} reactions...')
sub_hits = 0
prod_hits = 0
for i, r in enumerate(all_rxns):
    sub = r.get('substrate_id_or_formula', '')
    prod = r.get('product_id_or_formula', '')
    sm = find_match(sub)
    pm = find_match(prod)
    if sm: sub_hits += 1
    if pm: prod_hits += 1
    print(f"Rxn #{i+1}: Sub: '{sub[:25]}' -> {sm['common_name'] if sm else '---'} | Prod: '{prod[:25]}' -> {pm['common_name'] if pm else '---'}")

print(f'Substrate matches: {sub_hits}/{len(all_rxns)}')
print(f'Product matches: {prod_hits}/{len(all_rxns)}')
