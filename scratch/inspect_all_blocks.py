import json

data = json.load(open('src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json', encoding='utf-8'))

all_blocks = []
for batch in data:
    all_blocks.extend(batch.get('blocks', []))

print(f"Total blocks collected: {len(all_blocks)}")

blocks_with_reactions = [b for b in all_blocks if b.get('reaction_table')]
blocks_with_mech = [b for b in all_blocks if b.get('mechanism_sketch')]
blocks_with_exam_trigger = [b for b in all_blocks if b.get('exam_trigger')]
blocks_with_traps = [b for b in all_blocks if b.get('trap')]

print(f"Blocks with reaction_table: {len(blocks_with_reactions)}")
print(f"Blocks with mechanism_sketch: {len(blocks_with_mech)}")
print(f"Blocks with exam_trigger: {len(blocks_with_exam_trigger)}")
print(f"Blocks with trap: {len(blocks_with_traps)}")

# Let's check block_type breakdown
types = {}
for b in all_blocks:
    t = b.get('block_type')
    types[t] = types.get(t, 0) + 1
print(f"Block types: {types}")

# Let's check source_part breakdown
parts = {}
for b in all_blocks:
    p = b.get('source_part')
    parts[p] = parts.get(p, 0) + 1
print(f"Parts: {parts}")
