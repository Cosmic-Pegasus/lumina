import re

with open('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', 'r', encoding='utf-8') as f:
    text = f.read()

raw_items = re.split(r'\{\s*"structure_id":\s*"', text)

for idx, item in enumerate(raw_items[1:], 1):
    sid = item[:item.find('"')]
    m_cname = re.search(r'"common_name":\s*"([^"]+)"', item)
    cname = m_cname.group(1) if m_cname else "UNKNOWN"
    
    # check svg_raw
    # Find from "svg_raw": to the end of this block
    pos = item.find('"svg_raw":')
    if pos != -1:
        svg_val = item[pos + len('"svg_raw":'):].strip()
        # let's see how svg_val starts and ends
        # find if there is md link
        has_md = '[http' in svg_val[:100] or 'xmlns="[' in svg_val[:100]
        # check unescaped quotes
        # in valid json string, svg_val starts with " and ends with "} or ",
        has_closing = '</svg>' in svg_val
        is_properly_closed = svg_val.rstrip().rstrip(',').rstrip().endswith('</svg>"') or svg_val.rstrip().rstrip('}').rstrip().endswith('</svg>"')
        if has_md or not is_properly_closed or not has_closing:
            print(f"Item {idx} ({sid}, {cname}): has_md={has_md}, has_closing={has_closing}, is_properly_closed={is_properly_closed}")
            # print end of svg_val
            last_piece = svg_val.strip().splitlines()[-1]
            print(f"   End piece: {last_piece[-80:]}")
