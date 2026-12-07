import json

with open('src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json', 'r', encoding='utf-8') as f:
    batches = json.load(f)

# Proposed NCERT board-exam concrete reactions for all 52 entries in exact order:
# (substrate, reagents, product, note)
PROPOSED = [
    # Block 3: Alcohol Oxidation & Dehydrogenation
    ("CH_3CH_2OH (Ethanol)", "PCC or Anhydrous $CrO_3$", "CH_3CHO (Ethanal)", "Halts cleanly at aldehyde stage without over-oxidation."),
    ("CH_3CH(OH)CH_3 (Propan-2-ol)", "$K_2Cr_2O_7 / H^+$", "CH_3COCH_3 (Acetone)", "Oxidation of secondary alcohol to propan-2-one."),
    ("CH_3CH_2OH vapors", "Cu catalyst, 573 K", "CH_3CHO (Ethanal) + H_2", "Dehydrogenation of primary alcohol over heated copper."),

    # Block 4: Ozonolysis & Alkyne Hydration
    ("CH_3-CH=CH-CH_3 (But-2-ene)", "1. $O_3$ \n 2. $Zn / H_2O$", "2 CH_3CHO (Ethanal)", "Reductive ozonolysis prevents oxidation to carboxylic acids."),
    ("HC\\equiv CH (Ethyne)", "$dil. H_2SO_4, HgSO_4$, 333 K", "CH_3CHO (Ethanal)", "Hydration of ethyne produces vinyl alcohol which tautomerizes to ethanal."),
    ("CH_3-C\\equiv CH (Propyne)", "$dil. H_2SO_4, HgSO_4$, 333 K", "CH_3COCH_3 (Acetone)", "Markovnikov addition of water to terminal alkyne yielding propan-2-one."),

    # Block 5: Aldehyde-Specific Reductions
    ("C_6H_5COCl (Benzoyl chloride)", "H_2 gas, $Pd / BaSO_4$", "C_6H_5CHO (Benzaldehyde) + HCl", "Rosenmund reduction poisoned with barium sulphate to halt at aldehyde."),
    ("CH_3CN (Acetonitrile)", "1. $SnCl_2, HCl$ \n 2. $H_3O^+$", "CH_3CHO (Ethanal) + NH_4Cl", "Stephen reduction of nitrile via aldimine intermediate to ethanal."),
    ("CH_3(CH_2)_3COOCH_3 (Methyl pentanoate)", "1. DIBAL-H \n 2. $H_2O$", "CH_3(CH_2)_3CHO (Pentanal) + CH_3OH", "Diisobutylaluminium hydride selectively reduces esters to aldehydes at -78°C."),

    # Block 6: Aromatic Aldehyde Formylation
    ("Toluene ($C_6H_5CH_3$)", "1. $CrO_2Cl_2, CS_2$ \n 2. $H_3O^+$", "C_6H_5CHO (Benzaldehyde)", "Étard reaction oxidizes methyl group via chromium complex to benzaldehyde."),
    ("Benzene ($C_6H_6$)", "CO + HCl, $anhyd. AlCl_3 / CuCl$", "C_6H_5CHO (Benzaldehyde)", "Formylation of benzene ring with CO and HCl to produce benzaldehyde."),

    # Block 9: Addition of HCN (Cyanohydrins)
    ("CH_3CHO (Ethanal) + HCN", "Base catalyst ($OH^-$)", "CH_3CH(OH)CN (Ethanal cyanohydrin)", "Nucleophilic addition of cyanide ion to carbonyl carbon."),

    # Block 10: Sodium Bisulfite Addition
    ("CH_3COCH_3 (Acetone) + NaHSO_3", "Saturated aqueous $NaHSO_3$", "Acetone sodium bisulfite crystalline adduct", "Reversible addition used for purification and separation of carbonyls."),

    # Block 11: Addition of Grignard Reagents
    ("HCHO (Formaldehyde) + CH_3MgBr", "1. Dry ether \n 2. $H_3O^+$", "CH_3CH_2OH (Ethanol)", "Addition of Grignard reagent to formaldehyde yields a 1° alcohol."),

    # Block 12: Addition of Alcohols
    ("CH_3CHO (Ethanal) + C_2H_5OH", "Dry HCl gas (1 eq)", "CH_3CH(OH)OC_2H_5 (Hemiacetal)", "Reversible addition of 1 equivalent of alcohol to aldehyde."),
    ("CH_3CHO (Ethanal) + 2 C_2H_5OH", "Dry HCl gas (excess)", "CH_3CH(OC_2H_5)_2 (Acetal) + H_2O", "Addition of excess alcohol produces stable gem-dialkoxy acetal."),

    # Block 14: Reduction to Alcohols
    ("CH_3COCH_3 (Acetone)", "$NaBH_4$, ethanol/water", "CH_3CH(OH)CH_3 (Propan-2-ol)", "Sodium borohydride mildly reduces ketones to secondary alcohols."),
    ("CH_3COOH (Acetic acid)", "1. $LiAlH_4$ / dry ether \n 2. $H_3O^+$", "CH_3CH_2OH (Ethanol)", "Strong hydride reduction of carboxylic acids to 1° alcohols."),
    ("CH_3CHO (Ethanal) + H_2", "Ni or Pt catalyst, heat", "CH_3CH_2OH (Ethanol)", "Catalytic reduction of aldehyde carbonyl to 1° alcohol."),

    # Block 15: Reduction to Hydrocarbons
    ("C_6H_5COCH_3 (Acetophenone)", "Zn(Hg) and conc. HCl", "C_6H_5CH_2CH_3 (Ethylbenzene)", "Clemmensen reduction converts carbonyl C=O directly to methylene -CH2-."),
    ("C_6H_5COCH_2CH_3 (Propiophenone)", "1. $NH_2NH_2$ \n 2. KOH, ethylene glycol, $\\Delta$", "C_6H_5CH_2CH_2CH_3 (Propylbenzene) + N_2", "Wolff-Kishner basic reduction of carbonyl to hydrocarbon."),

    # Block 16: Distinguishing Oxidation Tests
    ("CH_3CHO (Ethanal)", "Ammoniacal $AgNO_3$ (Tollens' reagent)", "CH_3COO^- + 2 Ag\\downarrow (Silver mirror)", "Aldehydes reduce Tollens' reagent forming a bright silver mirror."),
    ("CH_3CHO (Ethanal)", "Alkaline $CuSO_4$ + Tartrate (Fehling's)", "CH_3COO^- + Cu_2O\\downarrow (Red ppt)", "Aliphatic aldehydes reduce blue Fehling solution to red cuprous oxide."),
    ("CH_3COCH_3 (Acetone)", "I_2 / NaOH ($NaOI$)", "CHI_3\\downarrow (Yellow ppt) + CH_3COONa", "Yellow iodoform precipitate diagnostic for methyl carbonyl compounds."),

    # Block 17: Aldol Condensation
    ("2 CH_3CHO (Ethanal)", "Dilute NaOH (10%)", "CH_3CH(OH)CH_2CHO (3-Hydroxybutanal)", "Enolate nucleophile attacks another ethanal molecule forming an aldol."),
    ("CH_3CH(OH)CH_2CHO (3-Hydroxybutanal)", "Heat ($\\Delta$)", "CH_3CH=CHCHO (Crotonaldehyde) + H_2O", "Thermal dehydration of aldol yields conjugated alpha,beta-unsaturated aldehyde."),

    # Block 18: Cannizzaro Reaction
    ("2 C_6H_5CHO (Benzaldehyde)", "Conc. KOH (50%), $\\Delta$", "C_6H_5CH_2OH + C_6H_5COOK (Potassium benzoate)", "Self oxidation-reduction of non-enolizable aldehyde to alcohol and carboxylate."),

    # Block 21: Oxidation of Alcohols and Aldehydes
    ("CH_3CH_2OH (Ethanol)", "1. Alkaline $KMnO_4, \\Delta$ \n 2. $H_3O^+$", "CH_3COOH (Acetic acid)", "Vigorous oxidation of primary alcohol directly to ethanoic acid."),
    ("CH_3(CH_2)_2CH_2OH (Butan-1-ol)", "$CrO_3, H_2SO_4$ (Jones reagent)", "CH_3(CH_2)_2COOH (Butyric acid)", "Jones oxidation converts primary alcohols to carboxylic acids efficiently."),

    # Block 22: Oxidation of Alkylbenzenes
    ("Toluene ($C_6H_5CH_3$)", "1. $KMnO_4, KOH, \\Delta$ \n 2. $H_3O^+$", "C_6H_5COOH (Benzoic acid)", "Oxidation of alkyl side-chain with benzylic hydrogen to benzoic acid."),

    # Block 23: Hydrolysis of Nitriles, Amides, Esters
    ("CH_3CN (Acetonitrile)", "H^+ or $OH^-, H_2O, \\Delta$", "CH_3COOH (Acetic acid) + NH_3", "Complete acid/base catalyzed hydrolysis of nitrile to carboxylic acid."),
    ("CH_3CONH_2 (Acetamide)", "H_3O^+, $\\Delta$", "CH_3COOH (Acetic acid) + NH_4^+", "Acid hydrolysis of primary aliphatic amide yields acetic acid."),
    ("CH_3COOCH_2CH_3 (Ethyl acetate)", "1. NaOH (aq), $\\Delta$ \n 2. $H_3O^+$", "CH_3COOH (Acetic acid) + CH_3CH_2OH", "Saponification followed by acidification yields acetic acid and ethanol."),

    # Block 24: Carbonation of Grignard Reagents
    ("C_6H_5MgBr (Phenylmagnesium bromide)", "1. Solid $CO_2$ (dry ice), ether \n 2. $H_3O^+$", "C_6H_5COOH (Benzoic acid)", "Nucleophilic addition of Grignard reagent to carbon dioxide yields benzoic acid."),

    # Block 26: Fischer Esterification Equilibrium
    ("CH_3COOH (Acetic acid) + C_2H_5OH", "Conc. $H_2SO_4$, heat", "CH_3COOC_2H_5 (Ethyl acetate) + H_2O", "Reversible acid-catalyzed condensation forming pleasant-smelling ester."),

    # Block 27: Acid Chlorides and Anhydrides
    ("C_6H_5COOH (Benzoic acid)", "SOCl_2, heat", "C_6H_5COCl (Benzoyl chloride) + SO_2 + HCl", "Best method for acid chlorides because SO2 and HCl are gaseous coproducts."),
    ("2 CH_3COOH (Acetic acid)", "$P_2O_5$ or conc. $H_2SO_4, \\Delta$", "(CH_3CO)_2O (Acetic anhydride) + H_2O", "Intermolecular dehydration of two carboxylic acid molecules to anhydride."),
    ("CH_3COCl (Acetyl chloride) + C_6H_5COONa", "Heat", "CH_3CO-O-COC_6H_5 (Acetic benzoic anhydride) + NaCl", "Nucleophilic acyl substitution by carboxylate on acyl chloride."),

    # Block 28: Amide Synthesis via Thermal Dehydration
    ("CH_3COOH (Acetic acid) + NH_3", "Room temperature", "CH_3COONH_4 (Ammonium acetate)", "Acid-base neutralization forming ammonium carboxylate salt."),
    ("1,2-C_6H_4(COOH)_2 (Phthalic acid) + NH_3", "Strong Heat ($\\Delta$)", "C_6H_4(CO)_2NH (Phthalimide) + 2 H_2O", "High-temperature dehydration of ammonium phthalate yields cyclic phthalimide."),

    # Block 29: Carboxylic Acid Reduction
    ("C_6H_5COOH (Benzoic acid)", "1. $LiAlH_4$ / dry ether \n 2. $H_3O^+$", "C_6H_5CH_2OH (Benzyl alcohol)", "Reduction of aromatic carboxylic acid directly to primary aromatic alcohol."),
    ("CH_3COOH (Acetic acid)", "B_2H_6 / THF", "CH_3CH_2OH (Ethanol)", "Diborane selectively reduces carboxylic acids without affecting esters or halides."),

    # Block 30: Decarboxylation Step-Down
    ("CH_3COONa (Sodium acetate)", "Soda lime (NaOH + CaO), $\\Delta$", "CH_4 (Methane) + Na_2CO_3", "Soda lime removes carboxyl group shortening the carbon chain by one carbon."),

    # Block 31: Ketone-Specific Preparations
    ("2 CH_3MgBr + CdCl_2", "Dry ether", "(CH_3)_2Cd + 2 Mg(Br)Cl", "Organocadmium reagent is less reactive than Grignard, ideal for ketone synthesis."),
    ("(CH_3)_2Cd + 2 C_6H_5COCl", "Dry ether", "2 C_6H_5COCH_3 (Acetophenone) + CdCl_2", "Reaction of dialkylcadmium with acid chloride stops cleanly at ketone."),
    ("Benzene ($C_6H_6$) + CH_3COCl", "Anhydrous $AlCl_3$", "C_6H_5COCH_3 (Acetophenone) + HCl", "Electrophilic aromatic acylation yielding methyl phenyl ketone."),

    # Block 33: Addition of Ammonia Derivatives
    ("CH_3CHO (Ethanal) + NH_2OH (Hydroxylamine)", "Weak acid, pH ~3.5", "CH_3CH=N-OH (Acetaldoxime) + H_2O", "Nucleophilic addition of nitrogen nucleophile followed by loss of water."),
    ("CH_3COCH_3 (Acetone) + 2,4-DNP", "Acid catalyst, pH ~3.5", "Acetone 2,4-dinitrophenylhydrazone + H_2O", "Formation of yellow/orange crystalline derivative identifying carbonyl group."),

    # Block 34: Hell-Volhard-Zelinsky (HVZ) Reaction
    ("CH_3COOH (Acetic acid)", "1. $Cl_2$ / Red P \n 2. $H_2O$", "ClCH_2COOH (Chloroacetic acid) + HCl", "Hell-Volhard-Zelinsky selective halogenation at alpha-carbon of carboxylic acid."),

    # Block 35: Carboxylic Acid Distinguishing Test
    ("CH_3COOH (Acetic acid) + NaHCO_3", "Room temperature", "CH_3COONa + CO_2\\uparrow + H_2O", "Brisk effervescence of CO2 gas distinguishes carboxylic acids from phenols."),

    # Block 36: Step-Down Conversions (Hoffmann)
    ("CH_3COOH (Acetic acid) + NH_3", "Strong Heat ($\\Delta$)", "CH_3CONH_2 (Acetamide) + H_2O", "Direct thermal dehydration of ammonium acetate yields ethanamide."),
    ("CH_3CONH_2 (Acetamide) + Br_2 + 4 NaOH", "Heat ($\\Delta$)", "CH_3NH_2 (Methylamine) + Na_2CO_3 + 2 NaBr + 2 H_2O", "Hoffmann degradation shortens carbon chain by one carbon yielding 1° amine.")
]

assert len(PROPOSED) == 52, f"Expected 52 reactions, got {len(PROPOSED)}"

# Apply to batches
curr_idx = 0
for b in batches:
    for block in b.get('blocks', []):
        if block.get('reaction_table'):
            for rxn in block['reaction_table']:
                sub, rgn, prd, nte = PROPOSED[curr_idx]
                rxn['substrate_id_or_formula'] = sub
                rxn['reagents_conditions'] = rgn
                rxn['product_id_or_formula'] = prd
                rxn['note'] = nte
                curr_idx += 1

assert curr_idx == 52, f"Expected to update 52 reactions, updated {curr_idx}"

with open('src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json', 'w', encoding='utf-8') as f:
    json.dump(batches, f, indent=2, ensure_ascii=False)

print(f"SUCCESS: Updated all {curr_idx} reactions in src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json!")
