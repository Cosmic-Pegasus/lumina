import re

with open('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', 'r', encoding='utf-8') as f:
    text = f.read()

lines = text.splitlines()
print(f"Total lines: {len(lines)}")

# Find which lines have "structure_id"
id_lines = [(i+1, line.strip()) for i, line in enumerate(lines) if '"structure_id"' in line]
print(f"Total structure_id lines: {len(id_lines)}")
for line_no, content in id_lines:
    if line_no < 100 or line_no > 750 or '021' in content or '038' in content:
        print(f"Line {line_no}: {content}")
