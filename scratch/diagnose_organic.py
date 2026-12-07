import json
import re

file_path = r'c:\StudentAssist-main\src\data\Boards\Chemistry\organic\aldehyde-ketone-carboxlylic-acid.json'

with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

print(f"Total lines: {len(lines)}")

# Let's search for lines with double quotes issues or syntax issues
for idx, line in enumerate(lines):
    # Check trigger_wording
    if 'trigger_wording' in line:
        print(f"Line {idx+1}: {line.strip()[:100]}")
    # Check for quotes like ": "" or "" at end
    if '""' in line:
        print(f"Double quote at line {idx+1}: {line.strip()[:100]}")
