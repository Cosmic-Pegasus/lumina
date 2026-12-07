import re

DERIVATIVE_PATTERNS = [
    r'cyanohydrin',
    r'bisulfite',
    r'hydrazone',
    r'oxime',
    r'semicarbazone',
    r'adduct',
    r'hemiacetal',
    r'\bacetals?\b',
    r'\bacetates?\b',
    r'\bbenzoates?\b',
    r'\bsalts?\b',
    r'\bcarboxylates?\b',
    r'mirror',
    r'\bppt\b',
    r'effervescence'
]

test_strings = [
    ("Acetone 2,4-dinitrophenylhydrazone", True),
    ("CH_3CHO (Ethanal)", False),
    ("Acetaldehyde", False),
    ("Acetamide", False),
    ("Ethanal cyanohydrin", True),
    ("Acetone sodium bisulfite crystalline adduct", True),
    ("CH_3CH=N-OH (Acetaldoxime)", True),
    ("CH_3COONa (Sodium acetate)", True),
    ("Silver mirror + Carboxylate", True),
    ("Cu_2O red ppt", True),
    ("C_6H_5CHO (Benzaldehyde)", False),
    ("C_6H_5COCl (Benzoyl chloride)", False),
    ("CH_3COCH_3 (Acetone)", False),
    ("1,2-C_6H_4(COOH)_2 (Phthalic acid)", False),
    ("C_6H_4(CO)_2NH (Phthalimide)", False),
    ("C_6H_5CH(OCrOHCl_2)_2 (Étard Complex)", False),
]

for s, expected_derivative in test_strings:
    is_deriv = False
    lower = s.lower()
    if 'etard' not in lower and 'étard' not in lower:
        is_deriv = any(re.search(pat, lower) for pat in DERIVATIVE_PATTERNS)
    assert is_deriv == expected_derivative, f"Failed for '{s}': got {is_deriv}, expected {expected_derivative}"

print("All derivative detection tests passed!")
