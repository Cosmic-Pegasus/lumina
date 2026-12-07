import re
import sys
import xml.etree.ElementTree as ET

sys.stdout.reconfigure(encoding='utf-8')

with open('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', 'r', encoding='utf-8') as f:
    text = f.read()

# Let's extract items using regex on structure_id
# Each item starts with { and has "structure_id": "MOL-AKCA-XXX"
pattern = re.compile(r'\{\s*"structure_id":\s*"([^"]+)",\s*"common_name":\s*"([^"]+)",\s*"iupac_name":\s*"([^"]+)",\s*"molecular_formula":\s*"([^"]+)",\s*"viewBox":\s*"([^"]+)",\s*"svg_raw":\s*(.*?)\n\s*\}', re.DOTALL)

matches = pattern.findall(text)
print(f"Matched {len(matches)} / 95 items via primary pattern")

# For items that didn't match, let's find why
matched_sids = set(m[0] for m in matches)
all_sids = re.findall(r'"structure_id":\s*"([^"]+)"', text)
missing = [sid for sid in all_sids if sid not in matched_sids]
print(f"Missing items ({len(missing)}): {missing}")
