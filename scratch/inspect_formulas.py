import re
import sys

sys.stdout.reconfigure(encoding='utf-8')

with open('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', 'r', encoding='utf-8') as f:
    text = f.read()

pattern = re.compile(r'\{\s*"structure_id":\s*"([^"]+)",\s*"common_name":\s*"([^"]+)",\s*"iupac_name":\s*"([^"]+)",\s*"molecular_formula":\s*"([^"]+)"')
matches = pattern.findall(text)

print(f"Total matched: {len(matches)}")
for sid, cname, iname, formula in matches:
    print(f"{sid}: {cname:35} | {formula}")
