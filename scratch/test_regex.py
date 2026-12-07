import re

def to_subscript(match):
    subs = {'0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉'}
    return "".join(subs[c] for c in match.group(0))

tests = [
    "CH3-CH2-CHO",
    "R-C(=O)-OH",
    "HC\\equiv CH",
    "CH3COOH",
    "C6H5CH3",
    "1. O3 2. Zn/H2O",
    "R-CH(OH)-R'",
    "dil. H2SO4",
    "Cu catalyst, 573 K"
]

for t in tests:
    # Handle latex equiv
    t_mod = t.replace(r"\equiv", "≡")
    # Subscripts: digits following a letter or closing bracket
    t_mod = re.sub(r'(?<=[a-zA-Z\)])\d+', to_subscript, t_mod)
    # Bonds: hyphen between chemical-looking things, let's just make it a nice bond character (em-dash or figure dash)
    # Look for hyphen bordered by letters, numbers, or brackets
    t_mod = re.sub(r'(?<=[a-zA-Z0-9\)\]])-(?=[a-zA-Z0-9\(\[])', '—', t_mod)
    print(f"{t} -> {t_mod}")
