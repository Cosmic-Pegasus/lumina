import json
import sys
sys.path.append(r'c:\StudentAssist-main\scratch')
from test_json_fix import fully_escaped

data = json.loads(fully_escaped)

cards = []
for b in data:
    for c in b.get('cards', []):
        cards.append(c)

print(f"Total cards: {len(cards)}")
parts = {}
for c in cards:
    p = c.get('source_part', 'Unknown')
    if p not in parts:
        parts[p] = []
    parts[p].append(c)

for p, p_cards in sorted(parts.items()):
    print(f"\nPart {p}: {len(p_cards)} cards")
    for c in p_cards:
        print(f"  #{c.get('card_number')}: [{c.get('card_type')}] {c.get('title')}")
