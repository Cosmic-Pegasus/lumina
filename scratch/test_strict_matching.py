import json, re

struct_data = json.load(open('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', encoding='utf-8'))
subs_to_ascii = str.maketrans('₀₁₂₃₄₅₆₇₈₉—═≡', '0123456789---')

def norm(s):
    if not s: return ''
    return re.sub(r'[^a-z0-9]', '', s.translate(subs_to_ascii).lower())

# Build explicit structures map
structures_by_id = {s['structure_id']: s for s in struct_data}

# Known specific named compounds
SPECIFIC_PATTERNS = [
    # Aromatic / Benzene derivatives
    (r'\b(benzaldehyde|benzenecarbaldehyde)\b', 'MOL-AKCA-021'),
    (r'\b(benzoic\s*acid|benzenecarboxylic\s*acid)\b', 'MOL-AKCA-086'),
    (r'\b(acetophenone|1-phenylethan-1-one)\b', 'MOL-AKCA-057'),
    (r'\b(benzophenone|diphenylmethanone)\b', 'MOL-AKCA-059'),
    (r'\b(benzoyl\s*chloride)\b', 'MOL-AKCA-091'),
    (r'\b(cinnamaldehyde)\b', 'MOL-AKCA-024'),
    (r'\b(salicylaldehyde)\b', 'MOL-AKCA-023'),
    (r'\b(vanillin)\b', 'MOL-AKCA-022'),
    (r'\b(phthalic\s*acid)\b', 'MOL-AKCA-088'),
    (r'\b(phthalimide)\b', 'MOL-AKCA-094'),
    (r'\b([eé]tard\s*complex)\b', 'MOL-AKCA-095'),
    (r'\b(toluene|methylbenzene)\b', 'toluene'),
    (r'\b(benzene)\b(?!\s*ring)', 'benzene'),

    # Aliphatic Aldehydes
    (r'\b(formaldehyde|methanal)\b', 'MOL-AKCA-001'),
    (r'\b(acetaldehyde|ethanal)\b', 'MOL-AKCA-002'),
    (r'\b(propionaldehyde|propanal)\b', 'MOL-AKCA-003'),
    (r'\b(butyraldehyde|butanal)\b', 'MOL-AKCA-004'),
    (r'\b(valeraldehyde|pentanal)\b', 'MOL-AKCA-005'),
    (r'\b(isobutyraldehyde|2-methylpropanal)\b', 'MOL-AKCA-011'),
    (r'\b(acrolein|prop-?2-?enal)\b', 'MOL-AKCA-007'),
    (r'\b(crotonaldehyde|but-?2-?enal)\b', 'MOL-AKCA-008'),
    (r'\b(3-hydroxybutanal)\b', 'MOL-AKCA-019'),

    # Ketones
    (r'\b(acetone|propan-?2-?one|propanone)\b', 'MOL-AKCA-038'),
    (r'\b(pinacolone|3,3-dimethylbutan-?2-?one)\b', 'MOL-AKCA-046'),
    (r'\b(mesityl\s*oxide)\b', 'MOL-AKCA-047'),
    (r'\b(diacetone\s*alcohol)\b', 'MOL-AKCA-048'),
    (r'\b(acetylacetone|pentane-?2,4-?dione)\b', 'MOL-AKCA-049'),
    (r'\b(cyclohexanone)\b', 'MOL-AKCA-052'),
    (r'\b(cyclopentanone)\b', 'MOL-AKCA-051'),
    (r'\b(camphor)\b', 'MOL-AKCA-056'),

    # Carboxylic acids & derivatives
    (r'\b(formic\s*acid|methanoic\s*acid)\b', 'MOL-AKCA-066'),
    (r'\b(acetic\s*acid|ethanoic\s*acid)\b', 'MOL-AKCA-067'),
    (r'\b(propionic\s*acid|propanoic\s*acid)\b', 'MOL-AKCA-068'),
    (r'\b(butyric\s*acid|butanoic\s*acid)\b', 'MOL-AKCA-069'),
    (r'\b(isobutyric\s*acid)\b', 'MOL-AKCA-070'),
    (r'\b(oxalic\s*acid|ethanedioic\s*acid)\b', 'MOL-AKCA-072'),
    (r'\b(malonic\s*acid|propanedioic\s*acid)\b', 'MOL-AKCA-073'),
    (r'\b(succinic\s*acid|butanedioic\s*acid)\b', 'MOL-AKCA-074'),
    (r'\b(adipic\s*acid|hexanedioic\s*acid)\b', 'MOL-AKCA-075'),
    (r'\b(chloroacetic\s*acid)\b', 'MOL-AKCA-080'),
    (r'\b(dichloroacetic\s*acid)\b', 'MOL-AKCA-081'),
    (r'\b(trichloroacetic\s*acid)\b', 'MOL-AKCA-082'),
    (r'\b(trifluoroacetic\s*acid)\b', 'MOL-AKCA-083'),
    (r'\b(fluoroacetic\s*acid)\b', 'MOL-AKCA-079'),
    (r'\b(acetic\s*anhydride)\b', 'MOL-AKCA-092'),
    (r'\b(acetamide|ethanamide)\b', 'MOL-AKCA-093'),
]

# Strict formulas
FORMULA_PATTERNS = [
    (r'\bc_?6h_?5cho\b|c₆h₅cho', 'MOL-AKCA-021'),
    (r'\bc_?6h_?5cooh\b|c₆h₅cooh', 'MOL-AKCA-086'),
    (r'\bc_?6h_?5cocl\b|c₆h₅cocl', 'MOL-AKCA-091'),
    (r'\bc_?6h_?5ch_?3\b|c₆h₅ch₃', 'toluene'),
    (r'\bc_?6h_?6\b|c₆h₆', 'benzene'),
    (r'\bch_?3cho\b|ch₃cho', 'MOL-AKCA-002'),
    (r'\bch_?3coch_?3\b|ch₃coch₃', 'MOL-AKCA-038'),
    (r'\bch_?3cooh\b|ch₃cooh', 'MOL-AKCA-067'),
    (r'\bhcho\b', 'MOL-AKCA-001'),
    (r'\bhcooh\b', 'MOL-AKCA-066'),
    (r'\bhooc-cooh\b|hooc—cooh', 'MOL-AKCA-072'),
    (r'\bc_?6h_?5coch_?3\b|c₆h₅coch₃', 'MOL-AKCA-057'),
    (r'\(ch_?3co\)_?2o|\(ch₃co\)₂o', 'MOL-AKCA-092'),
    (r'\bch_?3conh_?2\b|ch₃conh₂', 'MOL-AKCA-093'),
]

def strict_match(text):
    if not text or not isinstance(text, str): return None
    # Strip LaTeX $...$
    clean = re.sub(r'[\$\\]', '', text).strip()
    lower = clean.lower()

    # Do not match generic patterns
    # If text is purely generic like R-CHO, R-COOH, 1° Alcohol, Alkene, etc.
    if re.search(r'\b(1\s*alcohol|2\s*alcohol|alcohol\s*vapors|alkene|terminal\s*alkyne|acyl\s*chloride|nitrile|cyanohydrin|bisulfite|hemiacetal|acetal|alkane|silver\s*mirror|carboxylate|red\s*ppt|yellow\s*ppt|aldol|ester|amide|r-cho|r-cooh|rcooh|r-co-r|r-conh2|r-mgx|r2cd)\b', lower) and not any(re.search(p[0], lower) for p in SPECIFIC_PATTERNS[:20]):
        # Check if a specific formula or name is present inside parentheses, e.g. "Toluene ($C_6H_5CH_3$)"
        pass

    # Check specific patterns
    for pat, target in SPECIFIC_PATTERNS:
        if re.search(pat, lower):
            return target

    # Check formula patterns
    for pat, target in FORMULA_PATTERNS:
        if re.search(pat, lower):
            return target

    return None

test_cases = [
    # Should match:
    ('ethanal', 'MOL-AKCA-002'),
    ('benzaldehyde', 'MOL-AKCA-021'),
    ('Toluene ($C_6H_5CH_3$)', 'toluene'),
    ('Benzene ($C_6H_6$)', 'benzene'),
    ('benzoic acid', 'MOL-AKCA-086'),
    ('Acetaldehyde ($CH_3CHO$)', 'MOL-AKCA-002'),
    ('Acetone ($CH_3COCH_3$)', 'MOL-AKCA-038'),
    ('Benzoyl chloride ($C_6H_5COCl$)', 'MOL-AKCA-091'),
    ('Crotonaldehyde', 'MOL-AKCA-008'),
    ('Phthalimide', 'MOL-AKCA-094'),

    # MUST NOT MATCH (should be None):
    ('R-CH_2OH ($1^{\\circ}$ Alcohol)', None),
    ('R-CHO (Aldehyde)', None),
    ("R-CH(OH)-R' ($2^{\\circ}$ Alcohol)", None),
    ('Alkene', None),
    ('R-COCl (Acyl chloride)', None),
    ('R-CN (Nitrile)', None),
    ('Aldehyde or unhindered Ketone', None),
    ('Cyanohydrin ($>C(OH)CN$)', None),
    ('Alcohol ($>C(OH)R$)', None),
    ('Silver mirror + Carboxylate', None),
    ('$Cu_2O$ red ppt + Carboxylate', None),
    ('R-COOH', None),
    ('2x RCOOH', None),
    ('$R_2Cd + 2Mg(X)Cl$', None),
    ('$R-CH_2-COOH$', None),
]

passed = 0
for text, expected in test_cases:
    res = strict_match(text)
    if res == expected:
        passed += 1
    else:
        print(f"FAILED for '{text}': got {res}, expected {expected}")

print(f"Test result: {passed}/{len(test_cases)} passed!")
