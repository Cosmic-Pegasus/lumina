import json
import re

# Load 95 structures
with open('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', 'r', encoding='utf-8') as f:
    catalogue = json.load(f)

STRUCTURES_BY_ID = {item['structure_id']: item for item in catalogue}

SUBS_MAP = {
    '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
    '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
    '—': '-', '═': '=', '≡': '-'
}

def normalize_chem(s):
    if not s: return ''
    out = [SUBS_MAP.get(ch, ch) for ch in s]
    return re.sub(r'[^a-z0-9]', '', ''.join(out).lower())

EXACT_NAMES = {}
for item in catalogue:
    cname = item['common_name'].strip().lower()
    iname = item['iupac_name'].strip().lower()
    EXACT_NAMES[cname] = item
    EXACT_NAMES[iname] = item

COMMON_ALIASES = {
    'acetone': 'MOL-AKCA-038',
    'propanone': 'MOL-AKCA-038',
    'acetaldehyde': 'MOL-AKCA-002',
    'ethanal': 'MOL-AKCA-002',
    'formaldehyde': 'MOL-AKCA-001',
    'methanal': 'MOL-AKCA-001',
    'benzaldehyde': 'MOL-AKCA-021',
    'benzoic acid': 'MOL-AKCA-086',
    'acetic acid': 'MOL-AKCA-067',
    'ethanoic acid': 'MOL-AKCA-067',
    'formic acid': 'MOL-AKCA-066',
    'methanoic acid': 'MOL-AKCA-066',
    'oxalic acid': 'MOL-AKCA-072',
    'malonic acid': 'MOL-AKCA-073',
    'succinic acid': 'MOL-AKCA-074',
    'adipic acid': 'MOL-AKCA-075',
    'phthalic acid': 'MOL-AKCA-088',
    'acetophenone': 'MOL-AKCA-057',
    'propiophenone': 'MOL-AKCA-058',
    'benzophenone': 'MOL-AKCA-059',
    'acrolein': 'MOL-AKCA-007',
    'crotonaldehyde': 'MOL-AKCA-008',
    'cinnamaldehyde': 'MOL-AKCA-024',
    'vanillin': 'MOL-AKCA-022',
    'salicylaldehyde': 'MOL-AKCA-023',
    'pinacolone': 'MOL-AKCA-046',
    'mesityl oxide': 'MOL-AKCA-047',
    'diacetone alcohol': 'MOL-AKCA-048',
    'acetylacetone': 'MOL-AKCA-049',
    'chloroacetic acid': 'MOL-AKCA-080',
    'dichloroacetic acid': 'MOL-AKCA-081',
    'trichloroacetic acid': 'MOL-AKCA-082',
    'trifluoroacetic acid': 'MOL-AKCA-083',
    'fluoroacetic acid': 'MOL-AKCA-079',
    'benzoyl chloride': 'MOL-AKCA-091',
    'acetic anhydride': 'MOL-AKCA-092',
    'ethanoic anhydride': 'MOL-AKCA-092',
    'acetamide': 'MOL-AKCA-093',
    'ethanamide': 'MOL-AKCA-093',
    'phthalimide': 'MOL-AKCA-094',
    'etard complex': 'MOL-AKCA-095',
    'étard complex': 'MOL-AKCA-095',
    'cyclohexanone': 'MOL-AKCA-052',
    'cyclopentanone': 'MOL-AKCA-051',
    'camphor': 'MOL-AKCA-056',
    'ethyl methyl ketone': 'MOL-AKCA-039',
    'butan-2-one': 'MOL-AKCA-039',
    'butanone': 'MOL-AKCA-039',
    'propionaldehyde': 'MOL-AKCA-003',
    'propanal': 'MOL-AKCA-003',
    'butyraldehyde': 'MOL-AKCA-004',
    'butanal': 'MOL-AKCA-004',
    'valeraldehyde': 'MOL-AKCA-005',
    'pentanal': 'MOL-AKCA-005',
    'isobutyraldehyde': 'MOL-AKCA-011',
    'isovaleraldehyde': 'MOL-AKCA-012',
    '3-hydroxybutanal': 'MOL-AKCA-019',
    'chalcone': 'MOL-AKCA-060',
    'propionic acid': 'MOL-AKCA-068',
    'propanoic acid': 'MOL-AKCA-068',
    'butyric acid': 'MOL-AKCA-069',
    'butanoic acid': 'MOL-AKCA-069',
    'isobutyric acid': 'MOL-AKCA-070',
    'crotonic acid': 'MOL-AKCA-077'
}

for k, sid in COMMON_ALIASES.items():
    if sid in STRUCTURES_BY_ID:
        EXACT_NAMES[k] = STRUCTURES_BY_ID[sid]

FORMULA_REGEXES = [
    (r'\bHCHO\b', 'MOL-AKCA-001'),
    (r'\bCH[3₃]CHO\b', 'MOL-AKCA-002'),
    (r'\bCH[3₃]CH[2₂]CHO\b', 'MOL-AKCA-003'),
    (r'\bCH[3₃]\(CH[2₂]\)[2₂]CHO\b', 'MOL-AKCA-004'),
    (r'\bCH[2₂]=CHCHO\b', 'MOL-AKCA-007'),
    (r'\bCH[3₃]CH=CHCHO\b', 'MOL-AKCA-008'),
    (r'\bCH[3₃]CH\(OH\)CH[2₂]CHO\b', 'MOL-AKCA-019'),
    (r'\bC[6₆]H[5₅]CHO\b', 'MOL-AKCA-021'),
    (r'\bPhCHO\b', 'MOL-AKCA-021'),
    (r'\bCH[3₃]COCH[3₃]\b', 'MOL-AKCA-038'),
    (r'\bCH[3₃]COCH[2₂]CH[3₃]\b', 'MOL-AKCA-039'),
    (r'\bC[6₆]H[5₅]COCH[3₃]\b', 'MOL-AKCA-057'),
    (r'\bPhCOCH[3₃]\b', 'MOL-AKCA-057'),
    (r'\bC[6₆]H[5₅]COCH[2₂]CH[3₃]\b', 'MOL-AKCA-058'),
    (r'\bC[6₆]H[5₅]COC[6₆]H[5₅]\b', 'MOL-AKCA-059'),
    (r'\bHCOOH\b', 'MOL-AKCA-066'),
    (r'\bCH[3₃]COOH\b', 'MOL-AKCA-067'),
    (r'\bCH[3₃]CH[2₂]COOH\b', 'MOL-AKCA-068'),
    (r'\bHOOC[-—]COOH\b', 'MOL-AKCA-072'),
    (r'\bC[6₆]H[5₅]COOH\b', 'MOL-AKCA-086'),
    (r'\bPhCOOH\b', 'MOL-AKCA-086'),
    (r'\bC[6₆]H[5₅]COCl\b', 'MOL-AKCA-091'),
    (r'\b\(CH[3₃]CO\)[2₂]O\b', 'MOL-AKCA-092'),
    (r'\bCH[3₃]CONH[2₂]\b', 'MOL-AKCA-093'),
    (r'\bClCH[2₂]COOH\b', 'MOL-AKCA-080'),
    (r'\bCHCl[2₂]COOH\b', 'MOL-AKCA-081'),
    (r'\bCCl[3₃]COOH\b', 'MOL-AKCA-082'),
    (r'\bCF[3₃]COOH\b', 'MOL-AKCA-083'),
    (r'\bFCH[2₂]COOH\b', 'MOL-AKCA-079'),
    (r'1,2-C[6₆]H[4₄]\(COOH\)[2₂]', 'MOL-AKCA-088'),
    (r'C[6₆]H[4₄]\(CO\)[2₂]NH', 'MOL-AKCA-094')
]

def strict_match(text):
    if not text or not isinstance(text, str):
        return None
    clean = re.sub(r'[\$\\]', '', text).strip()
    
    # 1. Structure ID
    for sid, item in STRUCTURES_BY_ID.items():
        if re.search(r'\b' + re.escape(sid) + r'\b', clean, re.IGNORECASE):
            return item
            
    # 2. Formula regex
    for pat, sid in FORMULA_REGEXES:
        if re.search(pat, clean):
            return STRUCTURES_BY_ID[sid]
            
    # 3. Exact compound name (boundary matched)
    clean_lower = clean.lower()
    for name, item in sorted(EXACT_NAMES.items(), key=lambda x: len(x[0]), reverse=True):
        pattern = r'(?:^|[\s\(\[\{,\+—\-])' + re.escape(name) + r'(?:$|[\s\)\]\},\+—\-])'
        if re.search(pattern, clean_lower):
            return item
            
    return None

# Proposed NCERT board-exam concrete reactions
PROPOSED_REACTIONS = [
    # 1. Alcohol oxidation
    ("CH_3CH_2OH (Ethanol)", "PCC or Anhydrous $CrO_3$", "CH_3CHO (Ethanal)", "Halts cleanly at aldehyde stage without over-oxidation."),
    # 2. 2° Alcohol oxidation
    ("CH_3CH(OH)CH_3 (Propan-2-ol)", "$K_2Cr_2O_7 / H^+$", "CH_3COCH_3 (Acetone)", "Oxidation of secondary alcohol to propan-2-one."),
    # 3. Catalytic dehydrogenation
    ("CH_3CH_2OH vapors", "Cu catalyst, 573 K", "CH_3CHO (Ethanal) + H_2", "Dehydrogenation of primary alcohol over heated copper."),
    # 4. Ozonolysis
    ("CH_3-CH=CH-CH_3 (But-2-ene)", "1. $O_3$ \n 2. $Zn / H_2O$", "2 CH_3CHO (Ethanal)", "Reductive ozonolysis prevents oxidation to carboxylic acids."),
    # 5. Ethyne hydration
    ("HC\\equiv CH (Ethyne)", "$dil. H_2SO_4, HgSO_4$, 333 K", "CH_3CHO (Ethanal)", "Hydration of ethyne produces vinyl alcohol which tautomerizes to ethanal."),
    # 6. Propyne hydration
    ("CH_3-C\\equiv CH (Propyne)", "$dil. H_2SO_4, HgSO_4$, 333 K", "CH_3COCH_3 (Acetone)", "Markovnikov addition of water to terminal alkyne yielding propan-2-one."),
    # 7. Rosenmund reduction
    ("C_6H_5COCl (Benzoyl chloride)", "H_2 gas, $Pd / BaSO_4$", "C_6H_5CHO (Benzaldehyde) + HCl", "Rosenmund reduction poisoned with barium sulphate to halt at aldehyde."),
    # 8. Stephen reaction
    ("CH_3CN (Acetonitrile)", "1. $SnCl_2, HCl$ \n 2. $H_3O^+$", "CH_3CHO (Ethanal) + NH_4Cl", "Stephen reduction of nitrile via aldimine intermediate to ethanal."),
    # 9. DIBAL-H reduction
    ("CH_3(CH_2)_3COOCH_3 (Methyl pentanoate)", "1. DIBAL-H \n 2. $H_2O$", "CH_3(CH_2)_3CHO (Pentanal) + CH_3OH", "Diisobutylaluminium hydride selectively reduces esters to aldehydes at -78°C."),
    # 10. Étard reaction
    ("Toluene ($C_6H_5CH_3$)", "1. $CrO_2Cl_2, CS_2$ \n 2. $H_3O^+$", "C_6H_5CHO (Benzaldehyde)", "Étard reaction oxidizes methyl group via chromium complex to benzaldehyde."),
    # 11. Gattermann-Koch reaction
    ("Benzene ($C_6H_6$)", "CO + HCl, $anhyd. AlCl_3 / CuCl$", "C_6H_5CHO (Benzaldehyde)", "Formylation of benzene ring with CO and HCl to produce benzaldehyde."),
    # 12. Cyanohydrin formation
    ("CH_3CHO (Ethanal) + HCN", "Base catalyst ($OH^-$)", "CH_3CH(OH)CN (Ethanal cyanohydrin)", "Nucleophilic addition of cyanide ion to carbonyl group."),
    # 13. Bisulfite addition
    ("CH_3COCH_3 (Acetone) + NaHSO_3", "Saturated aqueous $NaHSO_3$", "Acetone sodium bisulfite crystalline adduct", "Reversible addition used for purification and separation of carbonyls."),
    # 14. Grignard to Formaldehyde
    ("HCHO (Formaldehyde) + CH_3MgBr", "1. Dry ether \n 2. $H_3O^+$", "CH_3CH_2OH (Ethanol)", "Addition of Grignard reagent to formaldehyde yields a 1° alcohol."),
    # 15. Hemiacetal formation
    ("CH_3CHO (Ethanal) + C_2H_5OH", "Dry HCl gas (1 eq)", "CH_3CH(OH)OC_2H_5 (Hemiacetal)", "Reversible addition of 1 equivalent of alcohol to aldehyde."),
    # 16. Acetal formation
    ("CH_3CHO (Ethanal) + 2 C_2H_5OH", "Dry HCl gas (excess)", "CH_3CH(OC_2H_5)_2 (Acetal) + H_2O", "Addition of excess alcohol produces stable gem-dialkoxy acetal."),
    # 17. NaBH4 reduction
    ("CH_3COCH_3 (Acetone)", "$NaBH_4$, ethanol/water", "CH_3CH(OH)CH_3 (Propan-2-ol)", "Sodium borohydride mildly reduces ketones to secondary alcohols."),
    # 18. LiAlH4 reduction
    ("CH_3COOH (Acetic acid)", "1. $LiAlH_4$ / dry ether \n 2. $H_3O^+$", "CH_3CH_2OH (Ethanol)", "Strong hydride reduction of carboxylic acids to 1° alcohols."),
    # 19. Catalytic hydrogenation
    ("CH_3CHO (Ethanal) + H_2", "Ni or Pt catalyst, heat", "CH_3CH_2OH (Ethanol)", "Catalytic reduction of aldehyde carbonyl to 1° alcohol."),
    # 20. Clemmensen reduction
    ("C_6H_5COCH_3 (Acetophenone)", "Zn(Hg) and conc. HCl", "C_6H_5CH_2CH_3 (Ethylbenzene)", "Clemmensen reduction converts carbonyl C=O directly to methylene -CH2-."),
    # 21. Wolff-Kishner reduction
    ("C_6H_5COCH_2CH_3 (Propiophenone)", "1. $NH_2NH_2$ \n 2. KOH, ethylene glycol, $\\Delta$", "C_6H_5CH_2CH_2CH_3 (Propylbenzene) + N_2", "Wolff-Kishner basic reduction of carbonyl to hydrocarbon."),
    # 22. Tollens' test
    ("CH_3CHO (Ethanal)", "Ammoniacal $AgNO_3$ (Tollens' reagent)", "CH_3COO^- + 2 Ag\\downarrow (Silver mirror)", "Aldehydes reduce Tollens' reagent forming a bright silver mirror."),
    # 23. Fehling's test
    ("CH_3CHO (Ethanal)", "Alkaline $CuSO_4$ + Tartrate (Fehling's)", "CH_3COO^- + Cu_2O\\downarrow (Red ppt)", "Aliphatic aldehydes reduce blue Fehling solution to red cuprous oxide."),
    # 24. Iodoform test
    ("CH_3COCH_3 (Acetone)", "I_2 / NaOH ($NaOI$)", "CHI_3\\downarrow (Yellow ppt) + CH_3COONa", "Yellow iodoform precipitate diagnostic for methyl ketones and ethanal."),
    # 25. Aldol addition
    ("2 CH_3CHO (Ethanal)", "Dilute NaOH (10%)", "CH_3CH(OH)CH_2CHO (3-Hydroxybutanal)", "Enolate nucleophile attacks another ethanal molecule forming an aldol."),
    # 26. Aldol dehydration
    ("CH_3CH(OH)CH_2CHO (3-Hydroxybutanal)", "Heat ($\\Delta$)", "CH_3CH=CHCHO (Crotonaldehyde) + H_2O", "Thermal dehydration of aldol yields conjugated alpha,beta-unsaturated aldehyde."),
    # 27. Cannizzaro reaction
    ("2 C_6H_5CHO (Benzaldehyde)", "Conc. KOH (50%), $\\Delta$", "C_6H_5CH_2OH + C_6H_5COOK (Potassium benzoate)", "Self oxidation-reduction of non-enolizable aldehyde to alcohol and carboxylate."),
    # 28. Primary oxidation
    ("CH_3CH_2OH (Ethanol)", "1. Alkaline $KMnO_4, \\Delta$ \n 2. $H_3O^+$", "CH_3COOH (Acetic acid)", "Vigorous oxidation of primary alcohol directly to ethanoic acid."),
    # 29. Jones oxidation
    ("CH_3(CH_2)_2CH_2OH (Butan-1-ol)", "$CrO_3, H_2SO_4$ (Jones reagent)", "CH_3(CH_2)_2COOH (Butyric acid)", "Jones oxidation converts primary alcohols to carboxylic acids efficiently."),
    # 30. Alkylbenzene oxidation
    ("Toluene ($C_6H_5CH_3$)", "1. $KMnO_4, KOH, \\Delta$ \n 2. $H_3O^+$", "C_6H_5COOH (Benzoic acid)", "Oxidation of alkyl side-chain with benzylic hydrogen to benzoic acid."),
    # 31. Nitrile hydrolysis
    ("CH_3CN (Acetonitrile)", "H^+ or $OH^-, H_2O, \\Delta$", "CH_3COOH (Acetic acid) + NH_3", "Complete acid/base catalyzed hydrolysis of nitrile to carboxylic acid."),
    # 32. Amide hydrolysis
    ("CH_3CONH_2 (Acetamide)", "H_3O^+, $\\Delta$", "CH_3COOH (Acetic acid) + NH_4^+", "Acid hydrolysis of primary aliphatic amide yields acetic acid."),
    # 33. Ester hydrolysis
    ("CH_3COOCH_2CH_3 (Ethyl acetate)", "1. NaOH (aq), $\\Delta$ \n 2. $H_3O^+$", "CH_3COOH (Acetic acid) + CH_3CH_2OH", "Saponification followed by acidification yields acetic acid and ethanol."),
    # 34. Grignard carbonation
    ("C_6H_5MgBr (Phenylmagnesium bromide)", "1. Solid $CO_2$ (dry ice), ether \n 2. $H_3O^+$", "C_6H_5COOH (Benzoic acid)", "Nucleophilic addition of Grignard reagent to carbon dioxide yields benzoic acid."),
    # 35. Fischer esterification
    ("CH_3COOH (Acetic acid) + C_2H_5OH", "Conc. $H_2SO_4$, heat", "CH_3COOC_2H_5 (Ethyl acetate) + H_2O", "Reversible acid-catalyzed condensation forming pleasant-smelling ester."),
    # 36. Thionyl chloride
    ("C_6H_5COOH (Benzoic acid)", "SOCl_2, heat", "C_6H_5COCl (Benzoyl chloride) + SO_2 + HCl", "Best method for acid chlorides because SO2 and HCl are gaseous coproducts."),
    # 37. Acid anhydride formation
    ("2 CH_3COOH (Acetic acid)", "$P_2O_5$ or conc. $H_2SO_4, \\Delta$", "(CH_3CO)_2O (Acetic anhydride) + H_2O", "Intermolecular dehydration of two carboxylic acid molecules to anhydride."),
    # 38. Mixed anhydride prep
    ("CH_3COCl (Acetyl chloride) + C_6H_5COONa", "Heat", "CH_3CO-O-COC_6H_5 (Acetic benzoic anhydride) + NaCl", "Nucleophilic acyl substitution by carboxylate on acyl chloride."),
    # 39. Ammonium salt formation
    ("CH_3COOH (Acetic acid) + NH_3", "Room temperature", "CH_3COONH_4 (Ammonium acetate)", "Acid-base neutralization forming ammonium carboxylate salt."),
    # 40. Thermal amidation
    ("1,2-C_6H_4(COOH)_2 (Phthalic acid) + NH_3", "Strong Heat ($\\Delta$)", "C_6H_4(CO)_2NH (Phthalimide) + 2 H_2O", "High-temperature dehydration of ammonium phthalate yields cyclic phthalimide."),
    # 41. LiAlH4 acid reduction
    ("C_6H_5COOH (Benzoic acid)", "1. $LiAlH_4$ / dry ether \n 2. $H_3O^+$", "C_6H_5CH_2OH (Benzyl alcohol)", "Reduction of aromatic carboxylic acid directly to primary aromatic alcohol."),
    # 42. Diborane reduction
    ("CH_3COOH (Acetic acid)", "B_2H_6 / THF", "CH_3CH_2OH (Ethanol)", "Diborane selectively reduces carboxylic acids without affecting esters or halides."),
    # 43. Decarboxylation
    ("CH_3COONa (Sodium acetate)", "Soda lime (NaOH + CaO), $\\Delta$", "CH_4 (Methane) + Na_2CO_3", "Soda lime removes carboxyl group shortening the carbon chain by one carbon."),
    # 44. Dialkylcadmium prep
    ("2 CH_3MgBr + CdCl_2", "Dry ether", "(CH_3)_2Cd + 2 Mg(Br)Cl", "Organocadmium reagent is less reactive than Grignard, ideal for ketone synthesis."),
    # 45. Cadmium acylation
    ("(CH_3)_2Cd + 2 C_6H_5COCl", "Dry ether", "2 C_6H_5COCH_3 (Acetophenone) + CdCl_2", "Reaction of dialkylcadmium with acid chloride stops cleanly at ketone."),
    # 46. Friedel-Crafts acylation
    ("Benzene ($C_6H_6$) + CH_3COCl", "Anhydrous $AlCl_3$", "C_6H_5COCH_3 (Acetophenone) + HCl", "Electrophilic aromatic acylation yielding methyl phenyl ketone."),
    # 47. Ammonia derivative condensation
    ("CH_3CHO (Ethanal) + NH_2OH (Hydroxylamine)", "Weak acid, pH ~3.5", "CH_3CH=N-OH (Acetaldoxime) + H_2O", "Nucleophilic addition of nitrogen nucleophile followed by loss of water."),
    # 48. 2,4-DNP test
    ("CH_3COCH_3 (Acetone) + 2,4-DNP", "Acid catalyst, pH ~3.5", "Acetone 2,4-dinitrophenylhydrazone + H_2O", "Formation of yellow/orange crystalline derivative identifying carbonyl group."),
    # 49. HVZ halogenation
    ("CH_3COOH (Acetic acid)", "1. $Cl_2$ / Red P \n 2. $H_2O$", "ClCH_2COOH (Chloroacetic acid) + HCl", "Hell-Volhard-Zelinsky selective halogenation at alpha-carbon of carboxylic acid."),
    # 50. Sodium bicarbonate test
    ("CH_3COOH (Acetic acid) + NaHCO_3", "Room temperature", "CH_3COONa + CO_2\\uparrow + H_2O", "Brisk effervescence of CO2 gas distinguishes carboxylic acids from phenols."),
    # 51. Direct amidation
    ("CH_3COOH (Acetic acid) + NH_3", "Strong Heat ($\\Delta$)", "CH_3CONH_2 (Acetamide) + H_2O", "Direct thermal dehydration of ammonium acetate yields ethanamide."),
    # 52. Hoffmann bromamide degradation
    ("CH_3CONH_2 (Acetamide) + Br_2 + 4 NaOH", "Heat ($\\Delta$)", "CH_3NH_2 (Methylamine) + Na_2CO_3 + 2 NaBr + 2 H_2O", "Hoffmann degradation shortens carbon chain by one carbon yielding 1° amine.")
]

print("=== VERIFYING PROPOSED 52 REACTIONS WITH STRICT MATCHER ===")
results = []
for idx, (sub, rgn, prd, note) in enumerate(PROPOSED_REACTIONS, 1):
    sub_m = strict_match(sub)
    prd_m = strict_match(prd)
    sub_txt = f"{sub_m['common_name']} [{sub_m['structure_id']}]" if sub_m else "None"
    prd_txt = f"{prd_m['common_name']} [{prd_m['structure_id']}]" if prd_m else "None"
    results.append((idx, sub, sub_txt, prd, prd_txt))
    print(f"#{idx:02d}: SUB '{sub[:28]}' -> {sub_txt:<30} | PRD '{prd[:28]}' -> {prd_txt}")

matched_sub = sum(1 for r in results if r[2] != "None")
matched_prd = sum(1 for r in results if r[4] != "None")
print(f"\nTotal: 52 reactions. Substrates with exact 2D structures: {matched_sub}. Products with exact 2D structures: {matched_prd}.")
