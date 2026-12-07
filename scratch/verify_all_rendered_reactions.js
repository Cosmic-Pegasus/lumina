import fs from 'fs';

// Load catalogue and chapter data
const catalogue = JSON.parse(
    fs.readFileSync('src/data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json', 'utf-8')
);
const batches = JSON.parse(
    fs.readFileSync('src/data/Boards/Chemistry/organic/aldehyde-ketone-carboxlylic-acid.json', 'utf-8')
);

// Setup matching as in ChemFormula.jsx
const STRUCTURES_BY_ID = {};
catalogue.forEach(item => {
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
catalogue.forEach(item => {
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

    if (cleanLower.includes('etard complex') || cleanLower.includes('étard complex')) {
        return STRUCTURES_BY_ID['MOL-AKCA-095'] || null;
    }

    const isExcluded = DERIVATIVE_OR_CLASS_PATTERNS.some(pat => pat.test(cleanLower));
    if (isExcluded) {
        if (/cyanohydrin|bisulfite|hydrazone|oxime|semicarbazone|adduct|hemiacetal|\bacetals?\b|\bsalts?\b|acetate|benzoate|mirror|ppt|effervescence/i.test(cleanLower)) {
            return null;
        }
        if (/\bketones\b|\baldehydes\b|\bacids\b|\balcohols\b|\balkenes\b|\balkynes\b|1\s*[\^°]|2\s*[\^°]|vapor/i.test(cleanLower)) {
            return null;
        }
    }

    const idMatch = clean.match(/\b(MOL-AKCA-\d{3})\b/i);
    if (idMatch && STRUCTURES_BY_ID[idMatch[1].toUpperCase()]) {
        return STRUCTURES_BY_ID[idMatch[1].toUpperCase()];
    }

    for (const [regex, sid] of FORMULA_REGEXES) {
        if (regex.test(clean)) {
            return STRUCTURES_BY_ID[sid] || null;
        }
    }

    for (const [name, struct] of SORTED_EXACT_NAMES) {
        const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const pattern = new RegExp(`(?:^|[\\s(\\[{,+\\u2014\\-])${escaped}(?:$|[\\s)\\]},+\\u2014\\-])`, 'i');
        if (pattern.test(cleanLower)) {
            return struct;
        }
    }

    return null;
}

console.log("=== VERIFYING ALL 52 REACTIONS FROM UPDATED JSON ===");
let rxnCounter = 0;
let falsePositives = 0;

batches.forEach(b => {
    b.blocks.forEach(block => {
        if (block.reaction_table) {
            block.reaction_table.forEach(r => {
                rxnCounter++;
                const sub = r.substrate_id_or_formula;
                const prd = r.product_id_or_formula;
                const subM = getCompoundStructure(sub);
                const prdM = getCompoundStructure(prd);

                const subDesc = subM ? `[SVG: ${subM.common_name} (${subM.structure_id})]` : "[NO SVG]";
                const prdDesc = prdM ? `[SVG: ${prdM.common_name} (${prdM.structure_id})]` : "[NO SVG]";

                console.log(`#${rxnCounter.toString().padStart(2, '0')} [Block ${block.block_number}]:`);
                console.log(`   SUB: "${sub}" => ${subDesc}`);
                console.log(`   PRD: "${prd}" => ${prdDesc}`);

                // Check for obvious false positives:
                // If SUB is ethanol / toluene / benzene, it must NOT show an SVG
                if (sub.includes('Ethanol') || sub.includes('Toluene') || sub.includes('Benzene') || sub.includes('Methane') || sub.includes('Ethyne')) {
                    if (subM) {
                        console.error(`   ERROR: False positive on SUB: "${sub}" matched ${subM.common_name}`);
                        falsePositives++;
                    }
                }
                if (prd.includes('Ethanol') || prd.includes('Methane') || prd.includes('Methylamine') || prd.includes('Silver mirror') || prd.includes('Red ppt')) {
                    if (prdM) {
                        console.error(`   ERROR: False positive on PRD: "${prd}" matched ${prdM.common_name}`);
                        falsePositives++;
                    }
                }
            });
        }
    });
});

console.log(`\nVerified ${rxnCounter} reactions. False positives: ${falsePositives}`);
if (falsePositives > 0) process.exit(1);
