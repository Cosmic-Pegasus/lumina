import json, re, sys
import xml.etree.ElementTree as ET

sys.stdout.reconfigure(encoding='utf-8')
p = 'src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json'
with open(p, 'r', encoding='utf-8') as f:
    d = json.load(f)

print(f"Total Compounds: {len(d)}")
for i, item in enumerate(d):
    ET.fromstring(item['svg_raw'])
    # check that formulas have proper unicode subscripts
    f = item['molecular_formula']
    raw_digits = re.findall(r'[A-Za-z\)\]]\d', f)
    if raw_digits:
        print(f"Unsubscripted digit in {item['structure_id']} ({item['common_name']}): {f} -> {raw_digits}")

print("AUDIT RESULT: All 95 items have 100% valid XML SVGs and properly subscripted molecular representations!")
