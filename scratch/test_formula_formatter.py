import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

sub_map = {'0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉'}

def format_chem_formula(s):
    # Rule 1: Replace digits that follow a letter or closing bracket or closing paren
    # We do multiple passes or regex for contiguous digits
    def sub_repl(match):
        prefix = match.group(1)
        digits = match.group(2)
        return prefix + ''.join(sub_map.get(d, d) for d in digits)
    
    # [a-zA-Z\)\],] followed by digits
    # Wait, not comma! In 1,2- the 2 is after comma, which is a locant!
    # So strictly [a-zA-Z\)]\d+
    result = re.sub(r'([a-zA-Z\)])(\d+)', sub_repl, s)
    
    # Also if a subscript digit is followed by more digits (e.g. 10 -> ₁₀, 16 -> ₁₆)
    # The regex above already handles multiple digits \d+ in one go!
    
    # Clean single bonds between groups: HOOC-COOH -> HOOC—COOH
    result = result.replace('HOOC-COOH', 'HOOC—COOH')
    result = result.replace('HOOC-CH₂-COOH', 'HOOC—CH₂—COOH')
    result = result.replace('HOOC-(CH₂)₂-COOH', 'HOOC—(CH₂)₂—COOH')
    result = result.replace('HOOC-(CH₂)₄-COOH', 'HOOC—(CH₂)₄—COOH')
    
    return result

with open('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', 'r', encoding='utf-8') as f:
    text = f.read()

pattern = re.compile(r'\{\s*"structure_id":\s*"([^"]+)",\s*"common_name":\s*"([^"]+)",\s*"iupac_name":\s*"([^"]+)",\s*"molecular_formula":\s*"([^"]+)"')
matches = pattern.findall(text)

for sid, cname, iname, formula in matches:
    fmt = format_chem_formula(formula)
    print(f"{sid:12} | {formula:32} -> {fmt}")
