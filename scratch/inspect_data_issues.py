import json
import re

file_path = 'src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json'

with open(file_path, 'r', encoding='utf-8') as f:
    data = json.load(f)

print(f"Loaded successfully! Batch count: {len(data)}")

cite_pattern = re.compile(r'\[cite:\s*\d+\]')
cites_found = 0
total_blocks = 0
block_types = {}
priorities = {}
source_parts = {}

def check_cites(obj, path=""):
    global cites_found
    if isinstance(obj, str):
        matches = cite_pattern.findall(obj)
        if matches:
            cites_found += len(matches)
            # print(f"Found in {path}: {matches}")
    elif isinstance(obj, list):
        for idx, item in enumerate(obj):
            check_cites(item, f"{path}[{idx}]")
    elif isinstance(obj, dict):
        for k, v in obj.items():
            check_cites(v, f"{path}.{k}")

check_cites(data)
print(f"Total [cite: X] markers found across all text: {cites_found}")

for batch in data:
    for blk in batch.get('blocks', []):
        total_blocks += 1
        b_type = blk.get('block_type')
        block_types[b_type] = block_types.get(b_type, 0) + 1
        prio = blk.get('priority')
        priorities[prio] = priorities.get(prio, 0) + 1
        sp = blk.get('source_part')
        source_parts[sp] = source_parts.get(sp, 0) + 1

print(f"Total blocks: {total_blocks}")
print(f"Block types: {block_types}")
print(f"Priorities: {priorities}")
print(f"Source parts: {source_parts}")
