import json
import re
import os

file_path = r'c:\StudentAssist-main\src\data\Boards\Chemistry\organic\aldehyde-ketone-carboxlylic-acid.json'

with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

print(f"Reading {len(lines)} lines from {file_path}")

def fix_line_quotes(line):
    raw_stripped = line.rstrip('\r\n')
    trailing = line[len(raw_stripped):]
    
    # Key-value string: "key": "value", or "key": "value"
    kv_match = re.match(r'^(\s*"[a-zA-Z0-9_]+":\s*")(.*)("(?:\s*,)?\s*)$', raw_stripped)
    if kv_match:
        prefix = kv_match.group(1)
        inner = kv_match.group(2)
        suffix = kv_match.group(3)
        escaped_inner = []
        n = len(inner)
        for i in range(n):
            if inner[i] == '"':
                num_bs = 0
                j = i - 1
                while j >= 0 and inner[j] == '\\':
                    num_bs += 1
                    j -= 1
                if num_bs % 2 == 0:
                    escaped_inner.append('\\"')
                else:
                    escaped_inner.append('"')
            else:
                escaped_inner.append(inner[i])
        return prefix + ''.join(escaped_inner) + suffix + trailing
        
    # Array string element: "item", or "item"
    arr_match = re.match(r'^(\s*")(.*)("(?:\s*,)?\s*)$', raw_stripped)
    if arr_match and not raw_stripped.strip().startswith('//'):
        prefix = arr_match.group(1)
        inner = arr_match.group(2)
        suffix = arr_match.group(3)
        escaped_inner = []
        n = len(inner)
        for i in range(n):
            if inner[i] == '"':
                num_bs = 0
                j = i - 1
                while j >= 0 and inner[j] == '\\':
                    num_bs += 1
                    j -= 1
                if num_bs % 2 == 0:
                    escaped_inner.append('\\"')
                else:
                    escaped_inner.append('"')
            else:
                escaped_inner.append(inner[i])
        return prefix + ''.join(escaped_inner) + suffix + trailing

    return line

fixed_lines = [fix_line_quotes(l) for l in lines]
fixed_text = ''.join(fixed_lines)

# Escape lone backslashes for valid JSON parsing
def escape_lone_backslashes(text):
    result = []
    in_string = False
    i = 0
    n = len(text)
    
    while i < n:
        ch = text[i]
        
        if ch == '"':
            num_bs = 0
            j = i - 1
            while j >= 0 and text[j] == '\\':
                num_bs += 1
                j -= 1
            if num_bs % 2 == 0:
                in_string = not in_string
            result.append(ch)
            i += 1
            continue
            
        if in_string and ch == '\\':
            if i + 1 < n:
                next_ch = text[i + 1]
                if next_ch in ['"', '\\']:
                    result.append(ch)
                    result.append(next_ch)
                    i += 2
                    continue
                elif next_ch in ['/', 'b', 'f', 'n', 'r', 't']:
                    is_latex = False
                    if i + 2 < n and text[i+2].isalpha():
                        is_latex = True
                    if is_latex:
                        result.append('\\\\')
                        i += 1
                        continue
                    else:
                        result.append(ch)
                        result.append(next_ch)
                        i += 2
                        continue
                elif next_ch == 'u' and i + 5 < n and all(c in '0123456789abcdefABCDEF' for c in text[i+2:i+6]):
                    result.append(text[i:i+6])
                    i += 6
                    continue
                else:
                    result.append('\\\\')
                    i += 1
                    continue
            else:
                result.append('\\\\')
                i += 1
                continue
                
        result.append(ch)
        i += 1
        
    return ''.join(result)

escaped_text = escape_lone_backslashes(fixed_text)

try:
    data = json.loads(escaped_text)
    print("Parsed JSON data successfully!")
except json.JSONDecodeError as e:
    print(f"Failed at {e.pos}: {e}")
    start = max(0, e.pos - 80)
    end = min(len(escaped_text), e.pos + 80)
    print(f"Context: {repr(escaped_text[start:end])}")
    exit(1)

# Now in Python memory:
# In data, all strings are clean Unicode strings.
# Let's inspect and clean any LaTeX anomalies inside strings.
latex_fix_count = 0

def clean_latex_and_text(s):
    global latex_fix_count
    if not isinstance(s, str):
        return s
    orig = s
    
    # 1. Remove citations like [cite: 14]
    s = re.sub(r'\[cite:\s*[\d,\s]+\]', '', s)
    
    # 2. Collapse double backslashes before LaTeX commands in memory
    # In python string: "\\text" has 2 backslashes. When dumped to JSON, it becomes "\\\\text" (4 backslashes in JSON file).
    # KaTeX in React needs \text (1 backslash in memory), which is dumped as "\\text" (2 backslashes in JSON file).
    s = re.sub(r'\\{2,}([a-zA-Z])', r'\\\1', s)
    s = re.sub(r'\\{2,}([{}()\[\]%&_^~#+<>\-])', r'\\\1', s)
    
    # 3. Clean trailing / multiple whitespace
    s = re.sub(r'[ \t]+', ' ', s)
    s = s.strip()
    
    if s != orig:
        latex_fix_count += 1
    return s

def recursive_clean(obj):
    if isinstance(obj, dict):
        for k, v in obj.items():
            if isinstance(v, str):
                obj[k] = clean_latex_and_text(v)
            else:
                recursive_clean(v)
    elif isinstance(obj, list):
        for i in range(len(obj)):
            if isinstance(obj[i], str):
                obj[i] = clean_latex_and_text(obj[i])
            else:
                recursive_clean(obj[i])

recursive_clean(data)
print(f"Cleaned {latex_fix_count} strings for citations and LaTeX escaping.")

# Backup original file just in case
backup_path = file_path + '.backup'
if not os.path.exists(backup_path):
    with open(backup_path, 'w', encoding='utf-8') as f:
        f.write(fixed_text)
    print(f"Backed up to {backup_path}")

# Write properly formatted JSON back to file_path
with open(file_path, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print(f"Wrote cleaned JSON to {file_path} successfully!")

# Validate that standard json.load parses the file cleanly:
with open(file_path, 'r', encoding='utf-8') as f:
    validated = json.load(f)
    print(f"VALIDATION PASSED! File loaded directly with {len(validated)} top-level batches.")
