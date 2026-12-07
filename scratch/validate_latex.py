import json
import re

file_path = r'c:\StudentAssist-main\src\data\Boards\Chemistry\organic\aldehyde-ketone-carboxlylic-acid.json'

with open(file_path, 'r', encoding='utf-8') as f:
    data = json.load(f)

math_expressions = []

def extract_math(s):
    if not isinstance(s, str):
        return
    # Find all $...$ or $$...$$
    matches = re.findall(r'\$(.+?)\$', s)
    for m in matches:
        math_expressions.append(m)

def traverse(obj):
    if isinstance(obj, dict):
        for v in obj.values():
            traverse(v)
    elif isinstance(obj, list):
        for v in obj:
            traverse(v)
    elif isinstance(obj, str):
        extract_math(obj)

traverse(data)
print(f"Total math expressions extracted: {len(math_expressions)}")
# Check for obvious unescaped or broken LaTeX
broken = []
for m in math_expressions:
    # Check for unmatched braces
    if m.count('{') != m.count('}'):
        broken.append(('unmatched_braces', m))
    if m.count('(') != m.count(')'):
        broken.append(('unmatched_parens', m))

print(f"Broken expressions found: {len(broken)}")
for b_type, expr in broken[:20]:
    print(f"  [{b_type}] {expr}")

# Sample some math expressions
print("\nSample math expressions:")
for expr in math_expressions[:15]:
    print(" ", expr)
