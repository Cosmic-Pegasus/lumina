import re
import sys
import json
import xml.etree.ElementTree as ET

sys.stdout.reconfigure(encoding='utf-8')

sub_map = {'0':'₀','1':'₁','2':'₂','3':'₃','4':'₄','5':'₅','6':'₆','7':'₇','8':'₈','9':'₉'}

def format_chem_formula(s):
    def sub_repl(match):
        prefix = match.group(1)
        digits = match.group(2)
        return prefix + ''.join(sub_map.get(d, d) for d in digits)
    
    result = re.sub(r'([a-zA-Z\)])(\d+)', sub_repl, s)
    result = result.replace('HOOC-COOH', 'HOOC—COOH')
    result = result.replace('HOOC-CH₂-COOH', 'HOOC—CH₂—COOH')
    result = result.replace('HOOC-(CH₂)₂-COOH', 'HOOC—(CH₂)₂—COOH')
    result = result.replace('HOOC-(CH₂)₄-COOH', 'HOOC—(CH₂)₄—COOH')
    return result

def repair_svg(raw_svg):
    s = raw_svg.strip()
    if s.startswith('"') and s.endswith('"'):
        s = s[1:-1]
    
    # 1. Fix xmlns markdown link
    s = re.sub(r'xmlns="\[.*?\]\((.*?)\)"', r'xmlns="\1"', s)
    s = re.sub(r'xmlns="\[http://www\.w3\.org/2000/svg\]\(http://www\.w3\.org/2000/svg\)"', 'xmlns="http://www.w3.org/2000/svg"', s)
    
    # Unescape \" to "
    s = s.replace('\\"', '"')

    # 2. Fix unclosed first <g stroke=...> if immediately followed by <g font-family=...>
    s = re.sub(r'(/>|fill="none")\s*(<g font-family)', r'\1</g>\2', s)
    
    # 3. Fix unclosed tspan tags
    s = re.sub(r'(<tspan[^>]*>[^<]*?)(<tspan)', r'\1</tspan>\2', s)
    s = re.sub(r'(<tspan[^>]*>[^<]*?)(<text)', r'\1</tspan>\2', s)
    
    # 4. Fix unclosed text tags
    s = re.sub(r'(<text[^>]*>.*?)(?=<text)', lambda m: m.group(1) if m.group(1).endswith('</text>') else (
        (m.group(1) + '</tspan></text>') if m.group(1).count('<tspan') > m.group(1).count('</tspan') else (m.group(1) + '</text>')
    ), s)
    
    # 5. Fix the end: close any open tspan, text, g, and svg
    open_tspans = s.count('<tspan') - s.count('</tspan')
    s += '</tspan>' * open_tspans
    
    open_texts = s.count('<text') - s.count('</text')
    s += '</text>' * open_texts
    
    open_gs = s.count('<g') - s.count('</g')
    s += '</g>' * open_gs
    
    if not s.endswith('</svg>'):
        s += '</svg>'
        
    return s

with open('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', 'r', encoding='utf-8') as f:
    text = f.read()

pattern = re.compile(r'\{\s*"structure_id":\s*"([^"]+)",\s*"common_name":\s*"([^"]+)",\s*"iupac_name":\s*"([^"]+)",\s*"molecular_formula":\s*"([^"]+)",\s*"viewBox":\s*"([^"]+)",\s*"svg_raw":\s*(.*?)\n\s*\}', re.DOTALL)
matches = pattern.findall(text)

final_data = []

for sid, cname, iname, formula, vb, raw in matches:
    fmt_formula = format_chem_formula(formula)
    fixed_svg = repair_svg(raw)
    
    # Validate XML
    ET.fromstring(fixed_svg)
    
    final_data.append({
        "structure_id": sid,
        "common_name": cname,
        "iupac_name": iname,
        "molecular_formula": fmt_formula,
        "viewBox": vb,
        "svg_raw": fixed_svg
    })

print(f"Validated all {len(final_data)} items!")

target_file = 'src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json'
with open(target_file, 'w', encoding='utf-8') as f:
    json.dump(final_data, f, indent=2, ensure_ascii=False)

print(f"Successfully saved to {target_file}")
