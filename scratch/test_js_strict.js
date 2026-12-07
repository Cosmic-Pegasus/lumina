import fs from 'fs';

const structuresCatalogue = JSON.parse(
    fs.readFileSync('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', 'utf-8')
);

const STRUCTURES_BY_ID = {};
structuresCatalogue.forEach(item => {
    if (item?.structure_id) {
        STRUCTURES_BY_ID[item.structure_id] = item;
        STRUCTURES_BY_ID[item.structure_id.toLowerCase()] = item;
    }
});

const COMMON_ALIASES = {
    'acetone': 'MOL-AKCA-038',
    'propanone': 'MOL-AKCA-038',
    'propan-2-one': 'MOL-AKCA-038',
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
};

const EXACT_NAMES_MAP = {};
structuresCatalogue.forEach(item => {
    if (item.common_name) EXACT_NAMES_MAP[item.common_name.toLowerCase()] = item;
    if (item.iupac_name) EXACT_NAMES_MAP[item.iupac_name.toLowerCase()] = item;
});

Object.entries(COMMON_ALIASES).forEach(([alias, targetId]) => {
    const target = STRUCTURES_BY_ID[targetId];
    if (target) EXACT_NAMES_MAP[alias.toLowerCase()] = target;
});

const SORTED_EXACT_NAMES = Object.entries(EXACT_NAMES_MAP)
    .sort((a, b) => b[0].length - a[0].length);

const FORMULA_REGEXES = [
    [/\bHCHO\b/, 'MOL-AKCA-001'],
    [/\bCH[3₃]CHO\b/, 'MOL-AKCA-002'],
    [/\bCH[3₃]CH[2₂]CHO\b/, 'MOL-AKCA-003'],
    [/\bCH[3₃]\(CH[2₂]\)[2₂]CHO\b/, 'MOL-AKCA-004'],
    [/\bCH[3₃]\(CH[2₂]\)[3₃]CHO\b/, 'MOL-AKCA-005'],
    [/\bCH[2₂]=CHCHO\b/, 'MOL-AKCA-007'],
    [/\bCH[3₃]CH=CHCHO\b/, 'MOL-AKCA-008'],
    [/\bCH[3₃]CH\(OH\)CH[2₂]CHO\b/, 'MOL-AKCA-019'],
    [/\bC[6₆]H[5₅]CHO\b/, 'MOL-AKCA-021'],
    [/\bPhCHO\b/, 'MOL-AKCA-021'],
    [/\bCH[3₃]COCH[3₃]\b/, 'MOL-AKCA-038'],
    [/\bCH[3₃]COCH[2₂]CH[3₃]\b/, 'MOL-AKCA-039'],
    [/\bC[6₆]H[5₅]COCH[3₃]\b/, 'MOL-AKCA-057'],
    [/\bPhCOCH[3₃]\b/, 'MOL-AKCA-057'],
    [/\bC[6₆]H[5₅]COCH[2₂]CH[3₃]\b/, 'MOL-AKCA-058'],
    [/\bC[6₆]H[5₅]COC[6₆]H[5₅]\b/, 'MOL-AKCA-059'],
    [/\bHCOOH\b/, 'MOL-AKCA-066'],
    [/\bCH[3₃]COOH\b/, 'MOL-AKCA-067'],
    [/\bCH[3₃]CH[2₂]COOH\b/, 'MOL-AKCA-068'],
    [/\bCH[3₃]\(CH[2₂]\)[2₂]COOH\b/, 'MOL-AKCA-069'],
    [/\bHOOC[-—]COOH\b/, 'MOL-AKCA-072'],
    [/\bC[6₆]H[5₅]COOH\b/, 'MOL-AKCA-086'],
    [/\bPhCOOH\b/, 'MOL-AKCA-086'],
    [/\bC[6₆]H[5₅]COCl\b/, 'MOL-AKCA-091'],
    [/\b\(CH[3₃]CO\)[2₂]O\b/, 'MOL-AKCA-092'],
    [/\bCH[3₃]CONH[2₂]\b/, 'MOL-AKCA-093'],
    [/\bClCH[2₂]COOH\b/, 'MOL-AKCA-080'],
    [/\bCHCl[2₂]COOH\b/, 'MOL-AKCA-081'],
    [/\bCCl[3₃]COOH\b/, 'MOL-AKCA-082'],
    [/\bCF[3₃]COOH\b/, 'MOL-AKCA-083'],
    [/\bFCH[2₂]COOH\b/, 'MOL-AKCA-079'],
    [/1,2-C[6₆]H[4₄]\(COOH\)[2₂]/, 'MOL-AKCA-088'],
    [/C[6₆]H[4₄]\(CO\)[2₂]NH/, 'MOL-AKCA-094'],
];

const DERIVATIVE_OR_CLASS_PATTERNS = [
    /cyanohydrin/i,
    /bisulfite/i,
    /hydrazone/i,
    /2,4-dnp/i,
    /oxime/i,
    /semicarbazone/i,
    /adduct/i,
    /hemiacetal/i,
    /\bacetals?\b/i,
    /\bacetates?\b/i,
    /\bbenzoates?\b/i,
    /\bsalts?\b/i,
    /\bcarboxyl/i,
    /mirror/i,
    /\bppt\b/i,
    /effervescence/i,
    /\bketones\b/i,
    /\baldehydes\b/i,
    /\bacids\b/i,
    /\balcohols\b/i,
    /\balkenes\b/i,
    /\balkynes\b/i,
    /\baliphatic\b/i,
    /\baromatic\b/i,
    /\bprimary\b/i,
    /\bsecondary\b/i,
    /\btertiary\b/i,
    /\b1\s*[\^°]/i,
    /\b2\s*[\^°]/i,
    /\b3\s*[\^°]/i,
    /\bvapors?\b/i,
    /\bcondensation\b/i,
];

function getCompoundStructure(text) {
    if (!text || typeof text !== 'string') return null;

    const clean = text.replace(/[\$\\]/g, '').trim();
    const cleanLower = clean.toLowerCase();

    // Check Étard complex exception
    if (cleanLower.includes('etard complex') || cleanLower.includes('étard complex')) {
        return STRUCTURES_BY_ID['MOL-AKCA-095'] || null;
    }

    // Exclude derivatives, salts, class descriptors, or generic terms
    const isExcluded = DERIVATIVE_OR_CLASS_PATTERNS.some(pat => pat.test(cleanLower));
    if (isExcluded) {
        if (/cyanohydrin|bisulfite|hydrazone|oxime|semicarbazone|adduct|hemiacetal|\bacetals?\b|\bsalts?\b|acetate|benzoate|mirror|ppt|effervescence/i.test(cleanLower)) {
            return null;
        }
        if (/\bketones\b|\baldehydes\b|\bacids\b|\balcohols\b|\balkenes\b|\balkynes\b|1\s*[\^°]|2\s*[\^°]|vapor/i.test(cleanLower)) {
            return null;
        }
    }

    // 1. Structure ID direct lookup
    const idMatch = clean.match(/\b(MOL-AKCA-\d{3})\b/i);
    if (idMatch && STRUCTURES_BY_ID[idMatch[1].toUpperCase()]) {
        return STRUCTURES_BY_ID[idMatch[1].toUpperCase()];
    }

    // 2. Specific molecular formula regexes
    for (const [regex, sid] of FORMULA_REGEXES) {
        if (regex.test(clean)) {
            return STRUCTURES_BY_ID[sid] || null;
        }
    }

    // 3. Exact compound name lookup with boundary checks
    for (const [name, struct] of SORTED_EXACT_NAMES) {
        const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const pattern = new RegExp(`(?:^|[\\s(\\[{,+\\u2014\\-])${escaped}(?:$|[\\s)\\]},+\\u2014\\-])`, 'i');
        if (pattern.test(cleanLower)) {
            return struct;
        }
    }

    return null;
}

// Test cases
const tests = [
    { input: "CH_3CHO (Ethanal)", expect: "MOL-AKCA-002" },
    { input: "C_6H_5CHO (Benzaldehyde)", expect: "MOL-AKCA-021" },
    { input: "Toluene ($C_6H_5CH_3$)", expect: null },
    { input: "Benzene ($C_6H_6$)", expect: null },
    { input: "CH_3CH_2OH (Ethanol)", expect: null },
    { input: "CH_3COCH_3 (Acetone)", expect: "MOL-AKCA-038" },
    { input: "C_6H_5COCl (Benzoyl chloride)", expect: "MOL-AKCA-091" },
    { input: "CH_3COOH (Acetic acid)", expect: "MOL-AKCA-067" },
    { input: "C_6H_5COOH (Benzoic acid)", expect: "MOL-AKCA-086" },
    { input: "ClCH_2COOH (Chloroacetic acid)", expect: "MOL-AKCA-080" },
    { input: "1,2-C_6H_4(COOH)_2 (Phthalic acid)", expect: "MOL-AKCA-088" },
    { input: "C_6H_4(CO)_2NH (Phthalimide)", expect: "MOL-AKCA-094" },
    { input: "CH_3CH=CHCHO (Crotonaldehyde)", expect: "MOL-AKCA-008" },
    { input: "CH_3CH(OH)CH_2CHO (3-Hydroxybutanal)", expect: "MOL-AKCA-019" },
    { input: "CH_3CONH_2 (Acetamide)", expect: "MOL-AKCA-093" },
    { input: "R-CH_2OH ($1^{\\circ}$ Alcohol)", expect: null },
    { input: "Alkene", expect: null },
    { input: "R-CHO (Aldehyde)", expect: null },
    { input: "R-NH_2", expect: null },
    { input: "Silver mirror + Carboxylate", expect: null },
    { input: "Cu_2O red ppt", expect: null },
    { input: "Acetone 2,4-dinitrophenylhydrazone", expect: null },
    { input: "Ethanal cyanohydrin", expect: null },
    { input: "Acetone sodium bisulfite adduct", expect: null },
    { input: "CH_3COONa (Sodium acetate)", expect: null },
    { input: "Methyl Ketones & Ethanal", expect: null },
    { input: "All Aldehydes (Aliphatic & Aromatic)", expect: null },
    { input: "C_6H_5CH(OCrOHCl_2)_2 (Étard Complex)", expect: "MOL-AKCA-095" }
];

let failed = 0;
tests.forEach(({ input, expect }) => {
    const res = getCompoundStructure(input);
    const sid = res?.structure_id || null;
    if (sid !== expect) {
        console.error(`FAIL: "${input}" => got ${sid}, expected ${expect}`);
        failed++;
    } else {
        console.log(`PASS: "${input}" => ${sid}`);
    }
});

console.log(`\nResults: ${tests.length - failed}/${tests.length} tests passed.`);
if (failed > 0) process.exit(1);
