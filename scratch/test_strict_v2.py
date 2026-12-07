import json
import re

with open('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', 'r', encoding='utf-8') as f:
    catalogue = json.load(f)

STRUCTURES_BY_ID = {item['structure_id']: item for item in catalogue}

SUBS_MAP = {
    '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
    '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
    '—': '-', '═': '=', '≡': '-'
}

EXACT_NAMES = {}
for item in catalogue:
    cname = item['common_name'].strip().lower()
    iname = item['iupac_name'].strip().lower()
    EXACT_NAMES[cname] = item
    EXACT_NAMES[iname] = item

COMMON_ALIASES = {
    'acetone': 'MOL-AKCA-038',
    'propanone': 'MOL-AKCA-038',
    'acetaldehyde': 'MOL-AKCA-002',
    'ethanal': 'MOL-AKCA-002',
    'formaldehyde': 'MOL-AKCA-001',
    'methanal': 'MOL-AKCA-001',
    'benzaldehyde': 'MOL-AKCA-021',
    'benzoic acid': 'MOL-AKCA-086',
    'acetic acid': 'MOL-AKCA-067',
    'ethanoic acid': 'MOL-AKCA-067',
    'formic acid': 'MOL-AKCA-066',
    'methanoic acid': 'MOL-AKCA-066',
    'oxalic acid': 'MOL-AKCA-072',
    'malonic acid': 'MOL-AKCA-073',
    'succinic acid': 'MOL-AKCA-074',
    'adipic acid': 'MOL-AKCA-075',
    'phthalic acid': 'MOL-AKCA-088',
    'acetophenone': 'MOL-AKCA-057',
    'propiophenone': 'MOL-AKCA-058',
    'benzophenone': 'MOL-AKCA-059',
    'acrolein': 'MOL-AKCA-007',
    'crotonaldehyde': 'MOL-AKCA-008',
    'cinnamaldehyde': 'MOL-AKCA-024',
    'vanillin': 'MOL-AKCA-022',
    'salicylaldehyde': 'MOL-AKCA-023',
    'pinacolone': 'MOL-AKCA-046',
    'mesityl oxide': 'MOL-AKCA-047',
    'diacetone alcohol': 'MOL-AKCA-048',
    'acetylacetone': 'MOL-AKCA-049',
    'chloroacetic acid': 'MOL-AKCA-080',
    'dichloroacetic acid': 'MOL-AKCA-081',
    'trichloroacetic acid': 'MOL-AKCA-082',
    'trifluoroacetic acid': 'MOL-AKCA-083',
    'fluoroacetic acid': 'MOL-AKCA-079',
    'benzoyl chloride': 'MOL-AKCA-091',
    'acetic anhydride': 'MOL-AKCA-092',
    'ethanoic anhydride': 'MOL-AKCA-092',
    'acetamide': 'MOL-AKCA-093',
    'ethanamide': 'MOL-AKCA-093',
    'phthalimide': 'MOL-AKCA-094',
    'etard complex': 'MOL-AKCA-095',
    'étard complex': 'MOL-AKCA-095',
    'cyclohexanone': 'MOL-AKCA-052',
    'cyclopentanone': 'MOL-AKCA-051',
    'camphor': 'MOL-AKCA-056',
    'ethyl methyl ketone': 'MOL-AKCA-039',
    'butan-2-one': 'MOL-AKCA-039',
    'butanone': 'MOL-AKCA-039',
    'propionaldehyde': 'MOL-AKCA-003',
    'propanal': 'MOL-AKCA-003',
    'butyraldehyde': 'MOL-AKCA-004',
    'butanal': 'MOL-AKCA-004',
    'valeraldehyde': 'MOL-AKCA-005',
    'pentanal': 'MOL-AKCA-005',
    'isobutyraldehyde': 'MOL-AKCA-011',
    'isovaleraldehyde': 'MOL-AKCA-012',
    '3-hydroxybutanal': 'MOL-AKCA-019',
    'chalcone': 'MOL-AKCA-060',
    'propionic acid': 'MOL-AKCA-068',
    'propanoic acid': 'MOL-AKCA-068',
    'butyric acid': 'MOL-AKCA-069',
    'butanoic acid': 'MOL-AKCA-069',
    'isobutyric acid': 'MOL-AKCA-070',
    'crotonic acid': 'MOL-AKCA-077'
}

for k, sid in COMMON_ALIASES.items():
    if sid in STRUCTURES_BY_ID:
        EXACT_NAMES[k] = STRUCTURES_BY_ID[sid]

FORMULA_REGEXES = [
    (r'\bHCHO\b', 'MOL-AKCA-001'),
    (r'\bCH[3₃]CHO\b', 'MOL-AKCA-002'),
    (r'\bCH[3₃]CH[2₂]CHO\b', 'MOL-AKCA-003'),
    (r'\bCH[3₃]\(CH[2₂]\)[2₂]CHO\b', 'MOL-AKCA-004'),
    (r'\bCH[3₃]\(CH[2₂]\)[3₃]CHO\b', 'MOL-AKCA-005'),
    (r'\bCH[2₂]=CHCHO\b', 'MOL-AKCA-007'),
    (r'\bCH[3₃]CH=CHCHO\b', 'MOL-AKCA-008'),
    (r'\bCH[3₃]CH\(OH\)CH[2₂]CHO\b', 'MOL-AKCA-019'),
    (r'\bC[6₆]H[5₅]CHO\b', 'MOL-AKCA-021'),
    (r'\bPhCHO\b', 'MOL-AKCA-021'),
    (r'\bCH[3₃]COCH[3₃]\b', 'MOL-AKCA-038'),
    (r'\bCH[3₃]COCH[2₂]CH[3₃]\b', 'MOL-AKCA-039'),
    (r'\bC[6₆]H[5₅]COCH[3₃]\b', 'MOL-AKCA-057'),
    (r'\bPhCOCH[3₃]\b', 'MOL-AKCA-057'),
    (r'\bC[6₆]H[5₅]COCH[2₂]CH[3₃]\b', 'MOL-AKCA-058'),
    (r'\bC[6₆]H[5₅]COC[6₆]H[5₅]\b', 'MOL-AKCA-059'),
    (r'\bHCOOH\b', 'MOL-AKCA-066'),
    (r'\bCH[3₃]COOH\b', 'MOL-AKCA-067'),
    (r'\bCH[3₃]CH[2₂]COOH\b', 'MOL-AKCA-068'),
    (r'\bCH[3₃]\(CH[2₂]\)[2₂]COOH\b', 'MOL-AKCA-069'),
    (r'\bHOOC[-—]COOH\b', 'MOL-AKCA-072'),
    (r'\bC[6₆]H[5₅]COOH\b', 'MOL-AKCA-086'),
    (r'\bPhCOOH\b', 'MOL-AKCA-086'),
    (r'\bC[6₆]H[5₅]COCl\b', 'MOL-AKCA-091'),
    (r'\b\(CH[3₃]CO\)[2₂]O\b', 'MOL-AKCA-092'),
    (r'\bCH[3₃]CONH[2₂]\b', 'MOL-AKCA-093'),
    (r'\bClCH[2₂]COOH\b', 'MOL-AKCA-080'),
    (r'\bCHCl[2₂]COOH\b', 'MOL-AKCA-081'),
    (r'\bCCl[3₃]COOH\b', 'MOL-AKCA-082'),
    (r'\bCF[3₃]COOH\b', 'MOL-AKCA-083'),
    (r'\bFCH[2₂]COOH\b', 'MOL-AKCA-079'),
    (r'1,2-C[6₆]H[4₄]\(COOH\)[2₂]', 'MOL-AKCA-088'),
    (r'C[6₆]H[4₄]\(CO\)[2₂]NH', 'MOL-AKCA-094')
]

# Modifiers indicating derivatives or salts that should NOT match parent carbonyl
DERIVATIVE_MODIFIERS = [
    r'cyanohydrin',
    r'bisulfite',
    r'hydrazone',
    r'oxime',
    r'semicarbazone',
    r'adduct',
    r'hemiacetal',
    r'acetal',
    r'acetate',
    r'benzoate',
    r'salt',
    r'carboxyl'
]

def strict_match_v2(text):
    if not text or not isinstance(text, str):
        return None
    clean = re.sub(r'[\$\\]', '', text).strip()
    clean_lower = clean.lower()
    
    # Check if this text describes a derivative (e.g. "Ethanal cyanohydrin", "Acetone sodium bisulfite")
    # Exception: "Étard complex" is in catalogue (MOL-AKCA-095)
    is_derivative = any(re.search(r'\b' + mod + r'\b', clean_lower) for mod in DERIVATIVE_MODIFIERS)
    if is_derivative and 'etard' not in clean_lower and 'étard' not in clean_lower:
        # Only match if there is an exact formula match or the item itself is that derivative
        # If the text is purely e.g. "CH_3CH(OH)CN (Ethanal cyanohydrin)", it shouldn't match Ethanal!
        # Check if the formula is a direct match
        for pat, sid in FORMULA_REGEXES:
            if re.search(pat, clean):
                return STRUCTURES_BY_ID[sid]
        return None
    
    # 1. Direct structure ID
    for sid, item in STRUCTURES_BY_ID.items():
        if re.search(r'\b' + re.escape(sid) + r'\b', clean, re.IGNORECASE):
            return item
            
    # 2. Formula regexes
    for pat, sid in FORMULA_REGEXES:
        if re.search(pat, clean):
            return STRUCTURES_BY_ID[sid]
            
    # 3. Exact compound name (boundary matched)
    for name, item in sorted(EXACT_NAMES.items(), key=lambda x: len(x[0]), reverse=True):
        pattern = r'(?:^|[\s\(\[\{,\+—\-])' + re.escape(name) + r'(?:$|[\s\)\]\},\+—\-])'
        if re.search(pattern, clean_lower):
            return item
            
    return None

from test_updated_reactions import PROPOSED_REACTIONS

print("=== VERIFYING REFINED STRICT MATCH (v2) ===")
results2 = []
for idx, (sub, rgn, prd, note) in enumerate(PROPOSED_REACTIONS, 1):
    sub_m = strict_match_v2(sub)
    prd_m = strict_match_v2(prd)
    sub_txt = f"{sub_m['common_name']} [{sub_m['structure_id']}]" if sub_m else "None"
    prd_txt = f"{prd_m['common_name']} [{prd_m['structure_id']}]" if prd_m else "None"
    results2.append((idx, sub, sub_txt, prd, prd_txt))
    print(f"#{idx:02d}: SUB '{sub[:28]}' -> {sub_txt:<30} | PRD '{prd[:28]}' -> {prd_txt}")

sub_c = sum(1 for r in results2 if r[2] != "None")
prd_c = sum(1 for r in results2 if r[4] != "None")
print(f"\nTotal: 52 reactions. Substrates with exact 2D structures: {sub_c}. Products with exact 2D structures: {prd_c}.")
