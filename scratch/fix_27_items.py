import re
import sys
import xml.etree.ElementTree as ET

sys.stdout.reconfigure(encoding='utf-8')

with open('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', 'r', encoding='utf-8') as f:
    text = f.read()

pattern = re.compile(r'\{\s*"structure_id":\s*"([^"]+)",\s*"common_name":\s*"([^"]+)",\s*"iupac_name":\s*"([^"]+)",\s*"molecular_formula":\s*"([^"]+)",\s*"viewBox":\s*"([^"]+)",\s*"svg_raw":\s*(.*?)\n\s*\}', re.DOTALL)
matches = pattern.findall(text)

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

all_valid = True
for sid, cname, iname, formula, vb, raw in matches:
    repaired = repair_svg(raw)
    try:
        ET.fromstring(repaired)
    except Exception as e:
        print(f"FAILED {sid} ({cname}): {e}")
        all_valid = False

if all_valid:
    print(f"ALL {len(matches)} / {len(matches)} SVGs ARE 100% VALID XML!")
