import json
from collections import Counter
import sys
sys.path.append(r'c:\StudentAssist-main\scratch')
from test_json_fix import fully_escaped

data = json.loads(fully_escaped)

print(f"Number of batches: {len(data)}")
for i, b in enumerate(data):
    print(f"\n--- Batch {b.get('batch_number', i+1)} ---")
    print(f"is_final_batch: {b.get('is_final_batch')}")
    cards = b.get('cards', [])
    print(f"Cards count: {len(cards)}")

card_types = Counter()
all_card_fields = set()
for b in data:
    for c in b.get('cards', []):
        card_types[c.get('card_type')] += 1
        all_card_fields.update(c.keys())

print(f"\nCard Types summary: {card_types}")
print(f"All card fields across cards: {sorted(all_card_fields)}")

# Sample one card of each type
print("\n--- Sample of each card type ---")
seen_types = set()
for b in data:
    for c in b.get('cards', []):
        ctype = c.get('card_type')
        if ctype not in seen_types:
            seen_types.add(ctype)
            print(f"\n[Type: {ctype}] Title: {c.get('title')}")
            print(f"Keys: {list(c.keys())}")
            for k in ['explanation', 'mechanism_steps', 'reaction_equations', 'structure_data', 'reagents_conditions', 'exceptions', 'worked_example', 'quick_check', 'trigger_wording']:
                if k in c:
                    val = str(c[k])
                    print(f"  {k}: {val[:120]}..." if len(val) > 120 else f"  {k}: {val}")
