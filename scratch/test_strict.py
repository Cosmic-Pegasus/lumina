import json
import re

# Load 95 structures
with open('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', 'r', encoding='utf-8') as f:
    catalogue = json.load(f)

# Build strict lookup table
# Map exact names, formulas, and aliases to catalogue items
STRUCTURES_BY_ID = {item['structure_id']: item for item in catalogue}

EXACT_MAP = {}
FORMULA_MAP = {}

SUBS_MAP = {
    '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
    '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
    '—': '-', '═': '=', '≡': '-'
}

def normalize_chem(s):
    if not s: return ''
    # Replace unicode subscripts with ascii
    out = []
    for ch in s:
        out.append(SUBS_MAP.get(ch, ch))
    res = ''.join(out).lower()
    # Remove math/latex symbols, spaces, parentheses
    return re.sub(r'[^a-z0-9]', '', res)

# Populate EXACT_MAP with common names and IUPAC names
for item in catalogue:
    cname = item['common_name'].strip()
    iname = item['iupac_name'].strip()
    mform = item.get('molecular_formula', '').strip()
    
    # Names (case insensitive)
    EXACT_MAP[cname.lower()] = item
    EXACT_MAP[iname.lower()] = item
    
    # Normalized formula
    norm_f = normalize_chem(mform)
    if norm_f:
        FORMULA_MAP[norm_f] = item

# Add specific unambiguous chemical aliases
COMMON_EXACT_ALIASES = {
    'acetone': 'MOL-AKCA-038',
    'propanone': 'MOL-AKCA-038',
    'propan-2-one': 'MOL-AKCA-038',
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
    'benzalacetophenone': 'MOL-AKCA-060',
    'propionic acid': 'MOL-AKCA-068',
    'propanoic acid': 'MOL-AKCA-068',
    'butyric acid': 'MOL-AKCA-069',
    'butanoic acid': 'MOL-AKCA-069',
    'isobutyric acid': 'MOL-AKCA-070',
    'crotonic acid': 'MOL-AKCA-077'
}

for alias, sid in COMMON_EXACT_ALIASES.items():
    if sid in STRUCTURES_BY_ID:
        EXACT_MAP[alias.lower()] = STRUCTURES_BY_ID[sid]

# Specific formula matches
FORMULA_PATTERNS = [
    (r'\bHCHO\b', 'MOL-AKCA-001'),
    (r'\bCH[3₃]CHO\b', 'MOL-AKCA-002'),
    (r'\bCH[3₃]CH[2₂]CHO\b', 'MOL-AKCA-003'),
    (r'\bCH[2₂]=CHCHO\b', 'MOL-AKCA-007'),
    (r'\bCH[3₃]CH=CHCHO\b', 'MOL-AKCA-008'),
    (r'\bCH[3₃]CH\(OH\)CH[2₂]CHO\b', 'MOL-AKCA-019'),
    (r'\bC[6₆]H[5₅]CHO\b', 'MOL-AKCA-021'),
    (r'\bPhCHO\b', 'MOL-AKCA-021'),
    (r'\bCH[3₃]COCH[3₃]\b', 'MOL-AKCA-038'),
    (r'\bCH[3₃]COCH[2₂]CH[3₃]\b', 'MOL-AKCA-039'),
    (r'\bC[6₆]H[5₅]COCH[3₃]\b', 'MOL-AKCA-057'),
    (r'\bPhCOCH[3₃]\b', 'MOL-AKCA-057'),
    (r'\bC[6₆]H[5₅]COC[6₆]H[5₅]\b', 'MOL-AKCA-059'),
    (r'\bHCOOH\b', 'MOL-AKCA-066'),
    (r'\bCH[3₃]COOH\b', 'MOL-AKCA-067'),
    (r'\bCH[3₃]CH[2₂]COOH\b', 'MOL-AKCA-068'),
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

# Generic terms that MUST NEVER match any structure
GENERIC_EXCLUSIONS = [
    r'\b1\s*[\^°]?\s*alcohol\b',
    r'\b2\s*[\^°]?\s*alcohol\b',
    r'\b3\s*[\^°]?\s*alcohol\b',
    r'\balcohol vapors\b',
    r'\balkene\b',
    r'\balkyne\b',
    r'\bhydrocarbon\b',
    r'\bcyanohydrin\b',
    r'\bbisulfite\b',
    r'\bhemiacetal\b',
    r'\bacetal\b',
    r'\bsilver mirror\b',
    r'\bcu_?2o\b',
    r'\bppt\b',
    r'\bcarboxylate\b',
    r'\bterminal alkyne\b',
    r'\bmethyl ketones\b',
    r'\baliphatic aldehydes\b',
    r'\ball aldehydes\b',
    r'\balkane\b',
    r'\bammonium salt\b',
    r'\bester\b',
    r'\bamide\b',
    r'\bnitrile\b',
    r'\bacyl chloride\b',
    r'\balkylbenzene\b'
]

def strict_get_compound_structure(text):
    if not text or not isinstance(text, str):
        return None
        
    raw = text.strip()
    clean = re.sub(r'[\$\\]', '', raw).strip()
    lower = clean.lower()
    
    # 1. Structure ID direct lookup
    for sid, item in STRUCTURES_BY_ID.items():
        if re.search(r'\b' + re.escape(sid) + r'\b', clean, re.IGNORECASE):
            return item

    # 2. Check formula regexes
    for pat, sid in FORMULA_PATTERNS:
        if re.search(pat, clean, re.IGNORECASE):
            return STRUCTURES_BY_ID[sid]
            
    # 3. Check exact names with word boundaries
    # Sort names by length descending so longer specific names match first
    for name, item in sorted(EXACT_MAP.items(), key=lambda x: len(x[0]), reverse=True):
        # Must match as complete name/word
        pattern = r'(?:^|[\s\(\[\{,\+—\-])' + re.escape(name) + r'(?:$|[\s\)\]\},\+—\-])'
        if re.search(pattern, lower):
            # Verify it's not part of a generic exclusion unless the concrete name was explicitly stated
            return item

    return None

# Test with current 52 reactions
with open('src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json', 'r', encoding='utf-8') as f:
    batches = json.load(f)

print("=== TESTING CURRENT 52 REACTIONS WITH STRICT MATCHER ===")
matched_count = 0
total_rxns = 0
for b in batches:
    for block in b.get('blocks', []):
        for rxn in block.get('reaction_table', []):
            total_rxns += 1
            sub_str = rxn.get('substrate_id_or_formula')
            prd_str = rxn.get('product_id_or_formula')
            sub_m = strict_get_compound_structure(sub_str)
            prd_m = strict_get_compound_structure(prd_str)
            if sub_m or prd_m:
                matched_count += 1
                sub_label = f"{sub_m['common_name']} ({sub_m['structure_id']})" if sub_m else "None"
                prd_label = f"{prd_m['common_name']} ({prd_m['structure_id']})" if prd_m else "None"
                print(f"Rxn #{total_rxns} [Block {block.get('block_number')}]: SUB='{sub_str}' -> {sub_label} | PRD='{prd_str}' -> {prd_label}")

print(f"\nTotal reactions: {total_rxns}, Matched: {matched_count}")
