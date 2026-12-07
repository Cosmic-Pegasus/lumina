import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

with open('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', 'r', encoding='utf-8') as f:
    text = f.read()

pattern = re.compile(r'\{\s*"structure_id":\s*"([^"]+)",\s*"common_name":\s*"([^"]+)",\s*"iupac_name":\s*"([^"]+)",\s*"molecular_formula":\s*"([^"]+)",\s*"viewBox":\s*"([^"]+)",\s*"svg_raw":\s*(.*?)\n\s*\}', re.DOTALL)
matches = pattern.findall(text)

invalid_sids = set(['MOL-AKCA-%03d' % i for i in range(21, 48)])

for sid, cname, iname, formula, vb, raw in matches:
    if sid in invalid_sids:
        # inspect text tags
        text_section = raw[raw.find('<g font-family'):] if '<g font-family' in raw else raw[raw.find('<text'):]
        print(f"--- {sid} ({cname}) ---")
        print(text_section)
