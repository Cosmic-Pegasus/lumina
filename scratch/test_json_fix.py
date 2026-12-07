import json
import re

file_path = r'c:\StudentAssist-main\src\data\Boards\Chemistry\organic\aldehyde-ketone-carboxlylic-acid.json'

with open(file_path, 'r', encoding='utf-8') as f:
    lines = f.readlines()

print(f"Total lines: {len(lines)}")

def fix_line_quotes(line):
    raw_stripped = line.rstrip('\r\n')
    trailing = line[len(raw_stripped):]
    
    # Check if line matches key-value string:
    # e.g.:   "key": "value", or "key": "value"
    kv_match = re.match(r'^(\s*"[a-zA-Z0-9_]+":\s*")(.*)("(?:\s*,)?\s*)$', raw_stripped)
    if kv_match:
        prefix = kv_match.group(1)
        inner = kv_match.group(2)
        suffix = kv_match.group(3)
        # Escape any unescaped double quotes inside inner
        # To do this safely: replace unescaped quotes with escaped quotes
        # We can do this by regex or custom loop
        escaped_inner = []
        n = len(inner)
        for i in range(n):
            if inner[i] == '"':
                # Check if preceded by odd number of backslashes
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
        
    # Check if line matches array string element:
    # e.g.:   "item", or "item"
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

# Now escape lone backslashes for LaTeX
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

fully_escaped = escape_lone_backslashes(fixed_text)

try:
    parsed = json.loads(fully_escaped)
    print("SUCCESS! JSON parsed completely!")
    print(f"Top-level array items: {len(parsed)}")
    total_cards = sum(len(b.get('cards', [])) for b in parsed if isinstance(b, dict))
    print(f"Total cards found across batches: {total_cards}")
except json.JSONDecodeError as e:
    print(f"Still failed at pos {e.pos}: {e}")
    start = max(0, e.pos - 120)
    end = min(len(fully_escaped), e.pos + 120)
    print(f"Context: {repr(fully_escaped[start:end])}")
