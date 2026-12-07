import sys

with open('src/components/Chemistry/ChemFormula.jsx', 'r', encoding='utf-8') as f:
    content = f.read()

start_marker = '// Common chemical aliases mapping to 95 structures'
end_marker = 'export const ChemStructureInline ='

start_idx = content.find(start_marker)
end_idx = content.find(end_marker)

if start_idx == -1 or end_idx == -1:
    print(f"Error: markers not found: start={start_idx}, end={end_idx}")
    sys.exit(1)

new_section = '''// Common chemical aliases mapping to 95 structures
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
if (Array.isArray(structuresCatalogue)) {
    structuresCatalogue.forEach(item => {
        if (item.common_name) EXACT_NAMES_MAP[item.common_name.toLowerCase()] = item;
        if (item.iupac_name) EXACT_NAMES_MAP[item.iupac_name.toLowerCase()] = item;
    });
}

Object.entries(COMMON_ALIASES).forEach(([alias, targetId]) => {
    const target = STRUCTURES_BY_ID[targetId];
    if (target) {
        STRUCTURES_LOOKUP[alias.toLowerCase()] = target;
        STRUCTURES_LOOKUP[normalizeKey(alias)] = target;
        EXACT_NAMES_MAP[alias.toLowerCase()] = target;
    }
});

const SORTED_EXACT_NAMES = Object.entries(EXACT_NAMES_MAP)
    .sort((a, b) => b[0].length - a[0].length);

// Unambiguous molecular formula regexes for strict matching
const FORMULA_REGEXES = [
    [/\\bHCHO\\b/, 'MOL-AKCA-001'],
    [/\\bCH[3₃]CHO\\b/, 'MOL-AKCA-002'],
    [/\\bCH[3₃]CH[2₂]CHO\\b/, 'MOL-AKCA-003'],
    [/\\bCH[3₃]\\(CH[2₂]\\)[2₂]CHO\\b/, 'MOL-AKCA-004'],
    [/\\bCH[3₃]\\(CH[2₂]\\)[3₃]CHO\\b/, 'MOL-AKCA-005'],
    [/\\bCH[2₂]=CHCHO\\b/, 'MOL-AKCA-007'],
    [/\\bCH[3₃]CH=CHCHO\\b/, 'MOL-AKCA-008'],
    [/\\bCH[3₃]CH\\(OH\\)CH[2₂]CHO\\b/, 'MOL-AKCA-019'],
    [/\\bC[6₆]H[5₅]CHO\\b/, 'MOL-AKCA-021'],
    [/\\bPhCHO\\b/, 'MOL-AKCA-021'],
    [/\\bCH[3₃]COCH[3₃]\\b/, 'MOL-AKCA-038'],
    [/\\bCH[3₃]COCH[2₂]CH[3₃]\\b/, 'MOL-AKCA-039'],
    [/\\bC[6₆]H[5₅]COCH[3₃]\\b/, 'MOL-AKCA-057'],
    [/\\bPhCOCH[3₃]\\b/, 'MOL-AKCA-057'],
    [/\\bC[6₆]H[5₅]COCH[2₂]CH[3₃]\\b/, 'MOL-AKCA-058'],
    [/\\bC[6₆]H[5₅]COC[6₆]H[5₅]\\b/, 'MOL-AKCA-059'],
    [/\\bHCOOH\\b/, 'MOL-AKCA-066'],
    [/\\bCH[3₃]COOH\\b/, 'MOL-AKCA-067'],
    [/\\bCH[3₃]CH[2₂]COOH\\b/, 'MOL-AKCA-068'],
    [/\\bCH[3₃]\\(CH[2₂]\\)[2₂]COOH\\b/, 'MOL-AKCA-069'],
    [/\\bHOOC[-—]COOH\\b/, 'MOL-AKCA-072'],
    [/\\bC[6₆]H[5₅]COOH\\b/, 'MOL-AKCA-086'],
    [/\\bPhCOOH\\b/, 'MOL-AKCA-086'],
    [/\\bC[6₆]H[5₅]COCl\\b/, 'MOL-AKCA-091'],
    [/\\b\\(CH[3₃]CO\\)[2₂]O\\b/, 'MOL-AKCA-092'],
    [/\\bCH[3₃]CONH[2₂]\\b/, 'MOL-AKCA-093'],
    [/\\bClCH[2₂]COOH\\b/, 'MOL-AKCA-080'],
    [/\\bCHCl[2₂]COOH\\b/, 'MOL-AKCA-081'],
    [/\\bCCl[3₃]COOH\\b/, 'MOL-AKCA-082'],
    [/\\bCF[3₃]COOH\\b/, 'MOL-AKCA-083'],
    [/\\bFCH[2₂]COOH\\b/, 'MOL-AKCA-079'],
    [/1,2-C[6₆]H[4₄]\\(COOH\\)[2₂]/, 'MOL-AKCA-088'],
    [/C[6₆]H[4₄]\\(CO\\)[2₂]NH/, 'MOL-AKCA-094'],
];

// Patterns indicating derivatives, salts, precipitates, or generic class descriptions that must NOT match
const DERIVATIVE_OR_CLASS_PATTERNS = [
    /cyanohydrin/i,
    /bisulfite/i,
    /hydrazone/i,
    /2,4-dnp/i,
    /oxime/i,
    /semicarbazone/i,
    /adduct/i,
    /hemiacetal/i,
    /\\bacetals?\\b/i,
    /\\bacetates?\\b/i,
    /\\bbenzoates?\\b/i,
    /\\bsalts?\\b/i,
    /\\bcarboxyl/i,
    /mirror/i,
    /\\bppt\\b/i,
    /effervescence/i,
    /\\bketones\\b/i,
    /\\baldehydes\\b/i,
    /\\bacids\\b/i,
    /\\balcohols\\b/i,
    /\\balkenes\\b/i,
    /\\balkynes\\b/i,
    /\\baliphatic\\b/i,
    /\\baromatic\\b/i,
    /\\bprimary\\b/i,
    /\\bsecondary\\b/i,
    /\\btertiary\\b/i,
    /\\b1\\s*[\\^°]/i,
    /\\b2\\s*[\\^°]/i,
    /\\b3\\s*[\\^°]/i,
    /\\bvapors?\\b/i,
    /\\bcondensation\\b/i,
];

/* Legacy SVG Benzene Ring */
const BenzeneRingSVG = ({ size = 28 }) => (
    <svg width={size} height={size} viewBox="0 0 32 32" className="inline-block align-middle">
        <polygon points="16,3 27,9 27,22 16,28 5,22 5,9"
            fill="none" stroke="#E2E8F0" strokeWidth="1.5" opacity="0.85" />
        <circle cx="16" cy="15.5" r="6" fill="none" stroke="#E2E8F0" strokeWidth="1" opacity="0.65" />
    </svg>
);

/* Legacy SVG Toluene */
const TolueneSVG = ({ size = 48 }) => (
    <svg width={size} height={size * 0.7} viewBox="0 0 52 36" className="inline-block align-middle">
        <polygon points="18,4 28,10 28,22 18,28 8,22 8,10"
            fill="none" stroke="#E2E8F0" strokeWidth="1.3" opacity="0.85" />
        <circle cx="18" cy="16" r="5.5" fill="none" stroke="#E2E8F0" strokeWidth="0.8" opacity="0.65" />
        <line x1="28" y1="16" x2="38" y2="16" stroke="#E2E8F0" strokeWidth="1.3" opacity="0.85" />
        <text x="42" y="19" fill="#E2E8F0" fontSize="8" fontFamily="system-ui" fontWeight="500">CH₃</text>
    </svg>
);

const LEGACY_SVG_MAP = {
    benzene: BenzeneRingSVG,
    benzene_ring: BenzeneRingSVG,
    toluene: TolueneSVG,
};

/**
 * Get structure from catalogue by ID, common name, or formula
 */
export const getStructureById = (id) => {
    if (!id) return null;
    return STRUCTURES_BY_ID[id] || STRUCTURES_BY_ID[id.toLowerCase()] || STRUCTURES_LOOKUP[id.toLowerCase()] || null;
};

/**
 * Detect and resolve a chemical entity strictly from a reaction formula string
 * Returns a structure IF AND ONLY IF that exact compound is specified
 */
export const getCompoundStructure = (text) => {
    if (!text || typeof text !== 'string') return null;

    const clean = text.replace(/[\\$\\\\]/g, '').trim();
    const cleanLower = clean.toLowerCase();

    // Check Étard complex exception
    if (cleanLower.includes('etard complex') || cleanLower.includes('étard complex')) {
        return STRUCTURES_BY_ID['MOL-AKCA-095'] || null;
    }

    // Exclude derivatives, salts, class descriptors, or generic terms
    const isExcluded = DERIVATIVE_OR_CLASS_PATTERNS.some(pat => pat.test(cleanLower));
    if (isExcluded) {
        if (/cyanohydrin|bisulfite|hydrazone|oxime|semicarbazone|adduct|hemiacetal|\\bacetals?\\b|\\bsalts?\\b|acetate|benzoate|mirror|ppt|effervescence/i.test(cleanLower)) {
            return null;
        }
        if (/\\bketones\\b|\\baldehydes\\b|\\bacids\\b|\\balcohols\\b|\\balkenes\\b|\\balkynes\\b|1\\s*[\\^°]|2\\s*[\\^°]|vapor/i.test(cleanLower)) {
            return null;
        }
    }

    // 1. Structure ID direct lookup
    const idMatch = clean.match(/\\b(MOL-AKCA-\\d{3})\\b/i);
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
        const escaped = name.replace(/[.*+?^${}()|[\\]\\\\]/g, '\\\\$&');
        const pattern = new RegExp(`(?:^|[\\\\s(\\\\[{,+\\\\u2014\\\\-])${escaped}(?:$|[\\\\s)\\\\]},+\\\\u2014\\\\-])`, 'i');
        if (pattern.test(cleanLower)) {
            return struct;
        }
    }

    return null;
};

'''

updated = content[:start_idx] + new_section + content[end_idx:]

# In ReactionBox: replace rxnIdx and getCompoundStructure calls
old_rxn_box_header = '''export const ReactionBox = ({ rxn, index, onCopy, isCopied }) => {
    const rxnIdx = rxn.blockNum || rxn.reaction_id || index;
    const subCompound = getCompoundStructure(rxn.substrate_id_or_formula, rxnIdx, 'sub');
    const prodCompound = getCompoundStructure(rxn.product_id_or_formula, rxnIdx, 'prod');'''

new_rxn_box_header = '''export const ReactionBox = ({ rxn, index, onCopy, isCopied }) => {
    const subCompound = getCompoundStructure(rxn.substrate_id_or_formula);
    const prodCompound = getCompoundStructure(rxn.product_id_or_formula);'''

if old_rxn_box_header in updated:
    updated = updated.replace(old_rxn_box_header, new_rxn_box_header)
else:
    print("Warning: old_rxn_box_header not found, checking with normalize...")
    old_rxn_box_header_crlf = old_rxn_box_header.replace('\n', '\r\n')
    if old_rxn_box_header_crlf in updated:
        updated = updated.replace(old_rxn_box_header_crlf, new_rxn_box_header)
    else:
        print("Error: Could not find ReactionBox header to replace!")
        sys.exit(1)

with open('src/components/Chemistry/ChemFormula.jsx', 'w', encoding='utf-8') as f:
    f.write(updated)

print("SUCCESS: src/components/Chemistry/ChemFormula.jsx updated cleanly!")
