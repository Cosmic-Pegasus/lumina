import json

file_path = r'c:\StudentAssist-main\src\data\Boards\Chemistry\organic\aldehyde-ketone-carboxlylic-acid.json'

with open(file_path, 'r', encoding='utf-8') as f:
    batches = json.load(f)

all_cards = []
for b in batches:
    all_cards.extend(b.get('cards', []))

print(f"Total cards: {len(all_cards)}")

cards_with_structure = [c for c in all_cards if 'structure_data' in c]
print(f"Cards with structure_data: {[c['card_number'] for c in cards_with_structure]}")

cards_with_mechanism = [c for c in all_cards if 'mechanism_steps' in c or 'electron_movement' in c]
print(f"Cards with mechanism_steps/electron_movement: {[c['card_number'] for c in cards_with_mechanism]}")

cards_with_reactions = [c for c in all_cards if 'reagents_conditions' in c or c.get('card_type') == 'preparation_reaction']
print(f"Cards with reactions: {[c['card_number'] for c in cards_with_reactions]}")

cards_with_traps = [c for c in all_cards if c.get('card_type') == 'trap_entry' or 'trap_description' in c]
print(f"Cards with traps: {[c['card_number'] for c in cards_with_traps]}")

cards_with_worked_examples = [c for c in all_cards if 'worked_example' in c]
print(f"Cards with worked_example: {len(cards_with_worked_examples)}")

cards_with_quick_check = [c for c in all_cards if 'quick_check' in c]
print(f"Cards with quick_check: {len(cards_with_quick_check)}")

cards_with_scoring_tips = [c for c in all_cards if 'scoring_vocabulary_tip' in c]
print(f"Cards with scoring_vocabulary_tip: {len(cards_with_scoring_tips)}")
