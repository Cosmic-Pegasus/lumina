import re
import json
import xml.etree.ElementTree as ET

with open('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', 'r', encoding='utf-8') as f:
    content = f.read()

blocks = re.findall(r'\{\s*"structure_id":\s*"([^"]+)",\s*"common_name":\s*"([^"]+)",\s*"iupac_name":\s*"([^"]+)",\s*"molecular_formula":\s*"([^"]+)",\s*"viewBox":\s*"([^"]+)",\s*"svg_raw":\s*"<svg (.*?)"\s*\}', content, re.DOTALL)

fixed_structures = []

for b in blocks:
    sid, cname, iname, formula, vb, raw = b
    
    # 1. Fix xmlns markdown link
    raw_cleaned = re.sub(r'xmlns="\[.*?\]\((.*?)\)"', r'xmlns="\1"', raw)
    # in case it was just xmlns="..."
    raw_cleaned = re.sub(r'xmlns="\[http://www\.w3\.org/2000/svg\]\(http://www\.w3\.org/2000/svg\)"', 'xmlns="http://www.w3.org/2000/svg"', raw_cleaned)
    
    # 2. Fix text tags and tspan tags
    # For MOL-AKCA-001:
    if sid == 'MOL-AKCA-001':
        # Replace:
        # >O<text x="85" ... >H<text x="155" ... >H
        # with:
        # >O</text><text x="85" ... >H</text><text x="155" ... >H</text></svg>
        raw_cleaned = re.sub(r'>O<text', '>O</text><text', raw_cleaned)
        raw_cleaned = re.sub(r'>H<text', '>H</text><text', raw_cleaned)
        if raw_cleaned.endswith('>H'):
            raw_cleaned += '</text></svg>'
    elif sid == 'MOL-AKCA-002':
        # H<tspan dy="3" font-size="10">3<tspan dy="-3">C<text x="140" ... >O<text x="175" ... >H
        raw_cleaned = raw_cleaned.replace('<tspan dy="3" font-size="10">3<tspan dy="-3">C<text', '<tspan dy="3" font-size="10">3</tspan><tspan dy="-3">C</tspan></text><text')
        raw_cleaned = re.sub(r'>O<text', '>O</text><text', raw_cleaned)
        if raw_cleaned.endswith('>H'):
            raw_cleaned += '</text></svg>'
    else:
        # Standard: >O<text ... >H
        raw_cleaned = re.sub(r'>O<text', '>O</text><text', raw_cleaned)
        if raw_cleaned.endswith('>H'):
            raw_cleaned += '</text></svg>'
            
    full_svg = f'<svg {raw_cleaned}'
    
    # Validate XML
    try:
        root = ET.fromstring(full_svg)
        print(f"✅ {sid} XML Valid! Elements: {len(list(root.iter()))}")
    except Exception as e:
        print(f"❌ {sid} XML Invalid: {e}")
        print(f"   Snippet: {full_svg[-150:]}")
        
    fixed_structures.append({
        "structure_id": sid,
        "common_name": cname,
        "iupac_name": iname,
        "molecular_formula": formula,
        "viewBox": vb,
        "svg_raw": full_svg
    })

print(f"\nTotal fixed structures: {len(fixed_structures)}")

# Test JSON serialization
json_str = json.dumps(fixed_structures, indent=2)
print("✅ JSON Serialization successful! Byte size:", len(json_str))
