import json
import re

file_path = 'src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json'

with open(file_path, 'r', encoding='utf-8') as f:
    data = json.load(f)

# Inspect sample cites
samples = []
def find_samples(obj):
    if isinstance(obj, str):
        if re.search(r'\[cite:\s*\d+\]', obj):
            samples.append(obj)
    elif isinstance(obj, list):
        for x in obj: find_samples(x)
    elif isinstance(obj, dict):
        for k, v in obj.items(): find_samples(v)

find_samples(data)
print(f"Sample strings with cite: {len(samples)}")
for s in samples[:10]:
    print("  ->", repr(s))
