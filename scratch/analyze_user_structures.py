import re
import json

with open('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', 'r', encoding='utf-8') as f:
    text = f.read()

sids = re.findall(r'"structure_id":\s*"([^"]+)"', text)
print(f"Total structure_ids found: {len(sids)}")
print(f"First 10: {sids[:10]}")
print(f"Last 10: {sids[-10:]}")
