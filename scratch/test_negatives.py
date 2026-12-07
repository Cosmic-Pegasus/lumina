from test_strict_v2 import strict_match_v2

negative_tests = [
    "Toluene ($C_6H_5CH_3$)",
    "Benzene ($C_6H_6$)",
    "CH_3CH_2OH (Ethanol)",
    "CH_3CH(OH)CH_3 (Propan-2-ol)",
    "CH_3NH_2 (Methylamine)",
    "CH_4 (Methane)",
    "R-CH_2OH ($1^{\\circ}$ Alcohol)",
    "R-CH(OH)-R' ($2^{\\circ}$ Alcohol)",
    "Alkene",
    "Terminal Alkyne",
    "R-CHO (Aldehyde)",
    "R-CO-R' (Ketone)",
    "R-COOH",
    "R-COCl (Acyl chloride)",
    "R-CONH_2 (Amide)",
    "R-NH_2",
    "Silver mirror + Carboxylate",
    "Cu_2O red ppt + Carboxylate",
    "CHI_3 yellow ppt + Carboxylate",
    "Cyanohydrin ($>C(OH)CN$)",
    "Bisulfite addition compound",
    "Hemiacetal ($>C(OH)OR$)",
    "Acetal ($>C(OR)_2$)",
    "Alcohol ($>C(OH)R$)",
    "Alkane ($>CH_2$)",
    "All Aldehydes (Aliphatic & Aromatic)",
    "Aliphatic Aldehydes ONLY",
    "Methyl Ketones & Ethanal", # Class description
    "2x Aldehyde/Ketone (with \\alpha-H)",
    "2x Aldehyde (NO \\alpha-H)",
    "1^{\\circ}$ Alcohol or Aldehyde",
    "Alkylbenzene (with benzylic H)",
    "R-MgX",
    "R_2Cd",
    "Acetone sodium bisulfite crystalline adduct",
    "Ethanal cyanohydrin",
    "Acetone 2,4-dinitrophenylhydrazone",
    "CH_3CH=N-OH (Acetaldoxime)",
    "CH_3COONa (Sodium acetate)",
    "C_6H_5COOK (Potassium benzoate)",
    "CH_3COONH_4 (Ammonium acetate)"
]

print("=== RUNNING NEGATIVE TESTS (MUST ALL RETURN NONE) ===")
failures = []
for t in negative_tests:
    res = strict_match_v2(t)
    if res is not None:
        failures.append((t, res['common_name'], res['structure_id']))
        print(f"FAILED: '{t}' incorrectly matched '{res['common_name']}' ({res['structure_id']})")
    else:
        print(f"PASSED (None): '{t}'")

print(f"\nResult: {len(negative_tests) - len(failures)}/{len(negative_tests)} passed.")
if failures:
    print("Failures detected!")
else:
    print("ALL NEGATIVE TESTS PASSED PERFECTLY!")
