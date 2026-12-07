import re
import sys
import xml.etree.ElementTree as ET

sys.stdout.reconfigure(encoding='utf-8')

with open('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', 'r', encoding='utf-8') as f:
    text = f.read()

pattern = re.compile(r'\{\s*"structure_id":\s*"([^"]+)",\s*"common_name":\s*"([^"]+)",\s*"iupac_name":\s*"([^"]+)",\s*"molecular_formula":\s*"([^"]+)",\s*"viewBox":\s*"([^"]+)",\s*"svg_raw":\s*(.*?)\n\s*\}', re.DOTALL)

matches = pattern.findall(text)

invalid_svgs = []

for sid, cname, iname, formula, vb, raw_svg_val in matches:
    raw = raw_svg_val.strip()
    if raw.startswith('"') and raw.endswith('"'):
        raw = raw[1:-1]
        
    # Check if there are markdown links in xmlns
    # e.g. xmlns="[http://www.w3.org/2000/svg](http://www.w3.org/2000/svg)"
    # or xmlns="http://www.w3.org/2000/svg"
    # Unescape \" if escaped
    # Let's see if it parses as XML
    # First unescape \" to "
    svg_candidate = raw.replace('\\"', '"')
    
    # Try parsing
    try:
        ET.fromstring(svg_candidate)
    except Exception as e:
        invalid_svgs.append((sid, cname, str(e), raw[:80], raw[-80:]))

print(f"Total valid without fixes: {len(matches) - len(invalid_svgs)}")
print(f"Total invalid needing fixes: {len(invalid_svgs)}")

for sid, cname, err, start, end in invalid_svgs[:15]:
    print(f"\n{sid} ({cname}): {err}")
    print(f"  START: {start}")
    print(f"  END:   {end}")

if len(invalid_svgs) > 15:
    print(f"... and {len(invalid_svgs) - 15} more")
