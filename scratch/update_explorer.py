with open('src/components/Chemistry/OrganicChapterExplorer.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

# 1. Update filter logic lines 739-744
old_filter_sub_prod = '''                        // Check reaction index fallback
                        const sub = getCompoundStructure(r.substrate_id_or_formula, r.blockNum, 'sub');
                        const prod = getCompoundStructure(r.product_id_or_formula, r.blockNum, 'prod');
                        if (sub?.structure_id !== selectedCompoundFilter && prod?.structure_id !== selectedCompoundFilter) {
                            return false;
                        }'''

new_filter_sub_prod = '''                        // Check strict compound structure match
                        const sub = getCompoundStructure(r.substrate_id_or_formula);
                        const prod = getCompoundStructure(r.product_id_or_formula);
                        if (sub?.structure_id !== selectedCompoundFilter && prod?.structure_id !== selectedCompoundFilter) {
                            return false;
                        }'''

# 2. Update ReactionMatrix subCompound and prodCompound calls
old_matrix_sub_prod = '''                    const subCompound = getCompoundStructure(rxn.substrate_id_or_formula, rxn.blockNum, 'sub');
                    const prodCompound = getCompoundStructure(rxn.product_id_or_formula, rxn.blockNum, 'prod');'''

new_matrix_sub_prod = '''                    const subCompound = getCompoundStructure(rxn.substrate_id_or_formula);
                    const prodCompound = getCompoundStructure(rxn.product_id_or_formula);'''

# 3. Update Detected Compound Badges condition
old_badge_cond = '{(subCompound || prodCompound) && ('
new_badge_cond = '{(subCompound?.svg_raw || prodCompound?.svg_raw) && ('

assert old_filter_sub_prod in content, "old_filter_sub_prod not found!"
assert old_matrix_sub_prod in content, "old_matrix_sub_prod not found!"
assert old_badge_cond in content, "old_badge_cond not found!"

content = content.replace(old_filter_sub_prod, new_filter_sub_prod)
content = content.replace(old_matrix_sub_prod, new_matrix_sub_prod)
content = content.replace(old_badge_cond, new_badge_cond)

with open('src/components/Chemistry/OrganicChapterExplorer.jsx', 'w', encoding='utf-8') as f:
    f.write(content)

print("SUCCESS: src/components/Chemistry/OrganicChapterExplorer.jsx updated cleanly!")
