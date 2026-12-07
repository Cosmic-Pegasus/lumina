import re
import json
import xml.etree.ElementTree as ET

input_path = 'src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json'

with open(input_path, 'r', encoding='utf-8') as f:
    content = f.read()

blocks = re.findall(r'\{\s*"structure_id":\s*"([^"]+)",\s*"common_name":\s*"([^"]+)",\s*"iupac_name":\s*"([^"]+)",\s*"molecular_formula":\s*"([^"]+)",\s*"viewBox":\s*"([^"]+)",\s*"svg_raw":\s*"<svg (.*?)"\s*\}', content, re.DOTALL)

fixed_structures = []

for b in blocks:
    sid, cname, iname, formula, vb, raw = b
    
    # 1. Clean markdown link syntax in xmlns
    raw_cleaned = re.sub(r'xmlns="\[.*?\]\((.*?)\)"', r'xmlns="\1"', raw)
    raw_cleaned = re.sub(r'xmlns="\[http://www\.w3\.org/2000/svg\]\(http://www\.w3\.org/2000/svg\)"', 'xmlns="http://www.w3.org/2000/svg"', raw_cleaned)
    
    # 2. Fix unclosed text and tspan tags
    if sid == 'MOL-AKCA-001':
        raw_cleaned = re.sub(r'>O<text', '>O</text><text', raw_cleaned)
        raw_cleaned = re.sub(r'>H<text', '>H</text><text', raw_cleaned)
        if raw_cleaned.endswith('>H'):
            raw_cleaned += '</text></svg>'
    elif sid == 'MOL-AKCA-002':
        raw_cleaned = raw_cleaned.replace('<tspan dy="3" font-size="10">3<tspan dy="-3">C<text', '<tspan dy="3" font-size="10">3</tspan><tspan dy="-3">C</tspan></text><text')
        raw_cleaned = re.sub(r'>O<text', '>O</text><text', raw_cleaned)
        if raw_cleaned.endswith('>H'):
            raw_cleaned += '</text></svg>'
    else:
        raw_cleaned = re.sub(r'>O<text', '>O</text><text', raw_cleaned)
        if raw_cleaned.endswith('>H'):
            raw_cleaned += '</text></svg>'
            
    full_svg = f'<svg {raw_cleaned}'
    
    # Validate with XML parser
    ET.fromstring(full_svg)
        
    fixed_structures.append({
        "structure_id": sid,
        "common_name": cname,
        "iupac_name": iname,
        "molecular_formula": formula,
        "viewBox": vb,
        "svg_raw": full_svg
    })

# Write to file
with open(input_path, 'w', encoding='utf-8') as f:
    json.dump(fixed_structures, f, indent=2, ensure_ascii=False)

print(f"SUCCESS: Successfully fixed and wrote {len(fixed_structures)} structures to {input_path}")
