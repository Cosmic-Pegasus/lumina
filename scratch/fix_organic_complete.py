import json
import re
import os

file_path = r'c:\StudentAssist-main\src\data\Boards\Chemistry\organic\aldehyde-ketone-carboxlylic-acid.json'

with open(file_path, 'r', encoding='utf-8') as f:
    raw = f.read()

print(f"Original file length: {len(raw)} chars")

# Step 1: Fix the specific known bad trigger_wording lines with unescaped internal quotes
def fix_known_line_issues(text):
    # Fix trigger_wording lines that start with "" and end with ."" or similar
    def fix_tw(match):
        content = match.group(1)
        # Escape any unescaped double quotes inside content
        # But content has "" at start and "" at end
        # Let's clean it:
        inner = content.strip()
        if inner.startswith('""'):
            inner = inner[1:] # now starts with "
        if inner.endswith('""'):
            inner = inner[:-1] # now ends with "
        # Or better: inner is surrounded by single pair of quotes, interior quotes are escaped
        if inner.startswith('"') and inner.endswith('"'):
            middle = inner[1:-1]
            middle_escaped = middle.replace('\\"', '"').replace('"', '\\"')
            return f'"trigger_wording": "{middle_escaped}",'
        return match.group(0)

    # Regex for trigger_wording
    text = re.sub(r'"trigger_wording":\s*(".*"),', fix_tw, text)
    return text

raw_fixed_lines = fix_known_line_issues(raw)

# Step 2: Now do character-by-character scan to escape lone backslashes inside JSON strings
# (LaTeX commands like \circ, \delta, \sigma, \rightarrow, etc.)
def escape_lone_backslashes(text):
    result = []
    in_string = False
    i = 0
    n = len(text)
    
    while i < n:
        ch = text[i]
        
        if ch == '"':
            # Count preceding backslashes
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
                    # Could it be a LaTeX command?
                    # e.g. \beta, \frac, \nu, \rho, \theta, \tan, \rightarrow, \times
                    is_latex = False
                    if i + 2 < n and text[i+2].isalpha():
                        is_latex = True
                    if is_latex:
                        # Double the backslash so JSON parses it as literal backslash
                        result.append('\\\\')
                        i += 1
                        continue
                    else:
                        # Valid JSON escape (\n, \t, etc.)
                        result.append(ch)
                        result.append(next_ch)
                        i += 2
                        continue
                elif next_ch == 'u' and i + 5 < n and all(c in '0123456789abcdefABCDEF' for c in text[i+2:i+6]):
                    result.append(text[i:i+6])
                    i += 6
                    continue
                else:
                    # Lone backslash before a letter, symbol, etc. (\c, \s, \d, \a, \{, etc.)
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

processed_raw = escape_lone_backslashes(raw_fixed_lines)

try:
    data = json.loads(processed_raw)
    print(f"JSON parsed successfully! Top level items: {len(data)}")
except json.JSONDecodeError as e:
    print(f"JSON Decode Error: {e}")
    start = max(0, e.pos - 100)
    end = min(len(processed_raw), e.pos + 100)
    print(f"Context around error: {repr(processed_raw[start:end])}")
    exit(1)

# Step 3: Now traverse all objects and fix LaTeX formatting in memory
def clean_latex_string(s):
    if not isinstance(s, str):
        return s
    
    # Remove citations like [cite: 12] if present
    s = re.sub(r'\[cite:\s*[\d,\s]+\]', '', s)
    
    # Fix any triple or double backslashes before LaTeX symbols in memory
    # \\text -> \text
    s = re.sub(r'\\{2,}([a-zA-Z])', r'\\\1', s)
    s = re.sub(r'\\{2,}([{}()\[\]%&_^~#+<>\-])', r'\\\1', s)
    
    # Fix broken LaTeX common in chemistry notes:
    # \rightarrow or \to
    # Ensure spaces inside math $...$ don't break KaTeX
    # Ensure \ge is \ge, \le is \le
    # If $ has unmatched delimiters, check
    
    return s.strip()

count = 0
def traverse(obj):
    global count
    if isinstance(obj, dict):
        for k, v in obj.items():
            if isinstance(v, str):
                new_v = clean_latex_string(v)
                if new_v != v:
                    count += 1
                obj[k] = new_v
            else:
                traverse(v)
    elif isinstance(obj, list):
        for i in range(len(obj)):
            if isinstance(obj[i], str):
                new_v = clean_latex_string(obj[i])
                if new_v != obj[i]:
                    count += 1
                obj[i] = new_v
            else:
                traverse(obj[i])

traverse(data)
print(f"Cleaned {count} LaTeX strings in memory.")

# Write back to file formatted cleanly
with open(file_path, 'w', encoding='utf-8') as f:
    json.dump(data, f, indent=2, ensure_ascii=False)

print("Saved cleaned JSON back to file successfully!")

# Verify re-loading
with open(file_path, 'r', encoding='utf-8') as f:
    reloaded = json.load(f)
    print(f"Verification reloaded successfully: {len(reloaded)} items.")
