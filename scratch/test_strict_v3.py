import re
import json

with open('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', 'r', encoding='utf-8') as f:
    catalogue = json.load(f)

STRUCTURES_BY_ID = {item['structure_id']: item for item in catalogue}

EXACT_NAMES = {}
for item in catalogue:
    EXACT_NAMES[item['common_name'].strip().lower()] = item
    EXACT_NAMES[item['iupac_name'].strip().lower()] = item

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

DERIVATIVE_OR_CLASS_PATTERNS = [
    r'cyanohydrin',
    r'bisulfite',
    r'hydrazone',
    r'2,4-dnp',
    r'oxime',
    r'semicarbazone',
    r'adduct',
    r'hemiacetal',
    r'\bacetals?\b',
    r'\bacetates?\b',
    r'\bbenzoates?\b',
    r'\bsalts?\b',
    r'\bcarboxyl',
    r'mirror',
    r'\bppt\b',
    r'effervescence',
    r'\bketones\b',
    r'\baldehydes\b',
    r'\bacids\b',
    r'\balcohols\b',
    r'\balkenes\b',
    r'\balkynes\b',
    r'\baliphatic\b',
    r'\baromatic\b',
    r'\bprimary\b',
    r'\bsecondary\b',
    r'\btertiary\b',
    r'\b1\s*[\^°]\b',
    r'\b2\s*[\^°]\b',
    r'\b3\s*[\^°]\b',
    r'\bvapors?\b',
    r'\bcondensation\b'
]

def strict_match_v3(text):
    if not text or not isinstance(text, str):
        return None
    clean = re.sub(r'[\$\\]', '', text).strip()
    clean_lower = clean.lower()
    
    # Check for Étard complex exception
    is_etard = 'etard complex' in clean_lower or 'étard complex' in clean_lower
    if is_etard:
        return STRUCTURES_BY_ID['MOL-AKCA-095']

    # If it contains derivative indicators, salts, class descriptors, or generic terms
    is_excluded = any(re.search(pat, clean_lower) for pat in DERIVATIVE_OR_CLASS_PATTERNS)
    if is_excluded:
        # Check if there is an explicit molecular formula for a specific parent compound
        # BUT only if it is not a salt/derivative
        # (e.g. "CH_3CHO (Ethanal) + HCN" -> Substrate contains Ethanal as a reactant!)
        # Wait! For a substrate like "CH_3CHO (Ethanal) + HCN", Ethanal IS one of the reactants!
        # But for product "CH_3CH(OH)CN (Ethanal cyanohydrin)", it's a cyanohydrin!
        if re.search(r'cyanohydrin|bisulfite|hydrazone|oxime|semicarbazone|adduct|hemiacetal|\bacetals?\b|\bsalts?\b|acetate|benzoate|mirror|ppt|effervescence', clean_lower):
            # It's a derivative/product salt, so do NOT match the parent carbonyl!
            return None
        
        # If it's a class term like "Methyl Ketones & Ethanal", return None
        if re.search(r'\bketones\b|\baldehydes\b|\bacids\b|\balcohols\b|\balkenes\b|\balkynes\b|1\s*[\^°]|2\s*[\^°]|vapor', clean_lower):
            return None

    # 1. Structure ID direct lookup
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

from test_negatives import negative_tests

print("=== RUNNING NEGATIVE TESTS ON v3 ===")
failures = []
for t in negative_tests:
    res = strict_match_v3(t)
    if res is not None:
        failures.append((t, res['common_name'], res['structure_id']))
        print(f"FAILED: '{t}' incorrectly matched '{res['common_name']}' ({res['structure_id']})")
    else:
        print(f"PASSED (None): '{t}'")

print(f"\nResult: {len(negative_tests) - len(failures)}/{len(negative_tests)} passed.")
assert len(failures) == 0, "Some tests failed!"
print("ALL 41 NEGATIVE TESTS PASSED WITH 100% ACCURACY!")
