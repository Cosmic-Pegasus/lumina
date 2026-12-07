import json
import re

data = json.load(open('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', encoding='utf-8'))

for item in data:
    sid = item['structure_id']
    name = item['common_name']
    svg = item['svg_raw']
    nums_x = [float(x) for x in re.findall(r'(?:x1|x2|x)="([0-9.]+)"', svg)]
    nums_y = [float(y) for y in re.findall(r'(?:y1|y2|y)="([0-9.]+)"', svg)]
    points = re.findall(r'points="([^"]+)"', svg)
    for p in points:
        coords = p.split()
        for c in coords:
            parts = c.split(',')
            if len(parts) == 2:
                nums_x.append(float(parts[0]))
                nums_y.append(float(parts[1]))
    if nums_x and nums_y:
        min_x, max_x = min(nums_x), max(nums_x)
        min_y, max_y = min(nums_y), max(nums_y)
        print(f"{sid} ({name}): X=[{min_x}, {max_x}] (w={max_x-min_x:.1f}), Y=[{min_y}, {max_y}] (h={max_y-min_y:.1f})")
