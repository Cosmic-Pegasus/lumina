import json
import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

# Load the 95 structures
structures = json.load(open('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', encoding='utf-8'))

lookup = {}
for s in structures:
    sid = s['structure_id']
    cname = s['common_name'].lower()
    iname = s['iupac_name'].lower()
    formula = s['molecular_formula'].lower()
    unsub = formula.translate(str.maketrans('₀₁₂₃₄₅₆₇₈₉', '0123456789'))
    
    for k in [cname, iname, formula, unsub, re.sub(r'[^a-z0-9]', '', cname), re.sub(r'[^a-z0-9]', '', formula)]:
        if len(k) > 1:
            lookup[k] = s

# Load chapter blocks
batches = json.load(open('src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json', encoding='utf-8'))
blocks = [b for batch in batches for b in batch.get('blocks', [])]

print(f"Total blocks in chapter: {len(blocks)}")

def find_match(text):
    if not text:
        return None
    t = text.lower().strip()
    # Check direct
    if t in lookup:
        return lookup[t]
    clean = re.sub(r'[^a-z0-9]', '', t)
    if clean in lookup:
        return lookup[clean]
    # Check words / tokens
    # e.g., "2 CH3CHO", "C6H5CHO + ...", "Toluene + CrO2Cl2"
    for word in re.findall(r'[a-zA-Z0-9_\-₀-₉]+', t):
        if word in lookup:
            return lookup[word]
        wclean = re.sub(r'[^a-z0-9]', '', word)
        if len(wclean) > 2 and wclean in lookup:
            return lookup[wclean]
    # check substrings
    for k, s in lookup.items():
        if len(k) >= 4 and k in t:
            return s
    return None

matched_reactions = 0
total_reactions = 0

for b in blocks:
    for rxn in b.get('reaction_table', []):
        total_reactions += 1
        sub = rxn.get('substrate_id_or_formula', '')
        prod = rxn.get('product_id_or_formula', '')
        
        m_sub = find_match(sub)
        m_prod = find_match(prod)
        
        if m_sub or m_prod:
            matched_reactions += 1
            print(f"Block {b.get('block_id')} ({b.get('block_title')}):")
            if m_sub:
                print(f"  Substrate '{sub}' -> {m_sub['common_name']} ({m_sub['structure_id']})")
            if m_prod:
                print(f"  Product   '{prod}' -> {m_prod['common_name']} ({m_prod['structure_id']})")

print(f"\nMatched {matched_reactions} / {total_reactions} reactions with structures from the 95 catalogue!")
