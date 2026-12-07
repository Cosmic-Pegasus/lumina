import React from 'react';
import { InlineMath } from 'react-katex';
import structuresCatalogue from '../../data/Boards/Chemistry/organic/structures/aldehyde-ketone-carboxylic-acid.json';

/* ─────────────────────────────────────────
   CHEM FORMULA — Board-exam-style chemical formula renderer
   Renders inline SVG structures for all 95 carbonyl compounds
   and properly formats chemical subscripts/superscripts
   ───────────────────────────────────────── */

// Subscript normalization dictionary
const SUBS_TO_ASCII = {
    '₀': '0', '₁': '1', '₂': '2', '₃': '3', '₄': '4',
    '₅': '5', '₆': '6', '₇': '7', '₈': '8', '₉': '9',
    '—': '-', '═': '=', '≡': '-'
};

const normalizeKey = (str) => {
    if (!str || typeof str !== 'string') return '';
    return str
        .split('')
        .map(ch => SUBS_TO_ASCII[ch] || ch)
        .join('')
        .toLowerCase()
        .replace(/[^a-z0-9]/g, '');
};

// Build high-performance lookup indexes for all 95 structures
export const STRUCTURES_BY_ID = {};
export const STRUCTURES_LOOKUP = {};

if (Array.isArray(structuresCatalogue)) {
    structuresCatalogue.forEach(item => {
        if (!item?.structure_id) return;
        STRUCTURES_BY_ID[item.structure_id] = item;
        STRUCTURES_BY_ID[item.structure_id.toLowerCase()] = item;

        const keys = [
            item.structure_id,
            item.common_name,
            item.iupac_name,
            item.molecular_formula
        ];

        keys.forEach(k => {
            if (k) {
                const lower = k.toLowerCase();
                const norm = normalizeKey(k);
                STRUCTURES_LOOKUP[lower] = item;
                if (norm) STRUCTURES_LOOKUP[norm] = item;
            }
        });
    });
}

// Common chemical aliases mapping to 95 structures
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
};

export const ChemStructureInline = ({ 
    name, 
    structureId, 
    structure, 
    showName = true, 
    showFormula = true, 
    size = 'md', // 'sm' | 'md' | 'lg'
    className = '' 
}) => {
    const struct = structure || (structureId && getStructureById(structureId)) || (name && getCompoundStructure(name));

    if (struct?.svg_raw) {
        // Theme-adapted SVG: replace dark slate #0F172A with crisp off-white #E2E8F0
        const adaptedSvg = struct.svg_raw.replace(/#0F172A/gi, '#E2E8F0');

        const sizeStyles = {
            sm: 'w-14 h-14 sm:w-16 sm:h-16',
            md: 'w-20 h-20 sm:w-24 sm:h-24',
            lg: 'w-28 h-28 sm:w-32 sm:h-32'
        }[size] || 'w-20 h-20 sm:w-24 sm:h-24';

        return (
            <div className={`inline-flex flex-col items-center justify-center p-2 rounded-xl bg-white/[0.02] border border-white/[0.06] hover:border-teal-500/30 transition-all ${className}`}>
                <div 
                    className={`${sizeStyles} flex items-center justify-center [&_svg]:max-w-full [&_svg]:max-h-full`} 
                    dangerouslySetInnerHTML={{ __html: adaptedSvg }} 
                />
                {showName && (
                    <span className="text-[11px] font-semibold text-stone-200 mt-1 text-center truncate max-w-[130px]">
                        <ChemFormula text={struct.common_name} />
                    </span>
                )}
                {showFormula && struct.molecular_formula && (
                    <span className="text-[9px] font-mono text-teal-400/80 mt-0.5 tracking-tight text-center">
                        <ChemFormula text={struct.molecular_formula} />
                    </span>
                )}
            </div>
        );
    }

    // Fallback to legacy SVG if exists
    const legacyKey = name?.toLowerCase().replace(/[\s()-]/g, '').replace(/\$/g, '');
    const LegacyComp = LEGACY_SVG_MAP[legacyKey];
    if (LegacyComp) {
        return (
            <span className={`inline-flex flex-col items-center gap-0.5 mx-1 ${className}`}>
                <span className="text-stone-200"><LegacyComp /></span>
                {showName && (
                    <span className="text-[9px] text-stone-400 font-medium leading-none">{name}</span>
                )}
            </span>
        );
    }

    return null;
};

/**
 * ChemFormula — Chemical formula renderer with unicode subscripts and KaTeX support
 */
export const ChemFormula = ({ text, className = '' }) => {
    if (!text || typeof text !== 'string') return null;

    // Check for LaTeX $...$ delimiters
    if (/\$[^$]+\$/.test(text)) {
        const parts = text.split(/(\$[^$]+\$)/g);
        return (
            <span className={`chem-formula ${className}`}>
                {parts.map((part, i) => {
                    if (part.startsWith('$') && part.endsWith('$')) {
                        const math = part.slice(1, -1);
                        return (
                            <span key={i} className="inline-block mx-0.5">
                                <InlineMath
                                    math={math}
                                    renderError={() => <span>{math}</span>}
                                />
                            </span>
                        );
                    }
                    return <span key={i}>{formatPlainChem(part)}</span>;
                })}
            </span>
        );
    }

    return <span className={`chem-formula ${className}`}>{formatPlainChem(text)}</span>;
};

const SUBS = {
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
    '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉'
};

const SUPS = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
    '+': '⁺', '-': '⁻'
};

/**
 * Format plain chemical text with proper subscripts/superscripts, bond lines, and Greek symbols
 */
const formatPlainChem = (text) => {
    if (!text || typeof text !== 'string') return text;
    let s = text;

    // 1. Greek letters & LaTeX symbol conversions
    s = s.replace(/\\alpha\b/gi, 'α')
         .replace(/\\beta\b/gi, 'β')
         .replace(/\\gamma\b/gi, 'γ')
         .replace(/\\delta\b/gi, 'δ')
         .replace(/\\Delta\b/g, 'Δ')
         .replace(/\\equiv\b/gi, '≡')
         .replace(/\\circ\b/gi, '°')
         .replace(/\^\\circ\b/gi, '°')
         .replace(/\^°/g, '°')
         .replace(/\\uparrow\b/gi, '↑')
         .replace(/\\downarrow\b/gi, '↓')
         .replace(/\\prime\b/gi, '′')
         .replace(/-->|->/g, '→')
         .replace(/<=>|<->/g, '⇄');

    // 2. Superscript charges like ^2+, ^{2+}, ^-, ^+, etc.
    s = s.replace(/\^\{([0-9\+\-]+)\}/g, (_, p1) => {
        return p1.split('').map(c => SUPS[c] || c).join('');
    });
    s = s.replace(/\^(\d+[\+\-]|[\+\-])/g, (_, p1) => {
        return p1.split('').map(c => SUPS[c] || c).join('');
    });

    // 3. Underscore subscripts like C_6H_5 -> C₆H₅, _{2} -> ₂
    s = s.replace(/_\{(\d+)\}/g, (_, p1) => {
        return p1.split('').map(c => SUBS[c] || c).join('');
    });
    s = s.replace(/_(\d+)/g, (_, p1) => {
        return p1.split('').map(c => SUBS[c] || c).join('');
    });

    // 4. Formula subscripts: numbers directly following a chemical symbol letter or closing bracket
    s = s.replace(/([a-zA-Z\)\]])(\d+)/g, (match, p1, p2) => {
        return p1 + p2.split('').map(c => SUBS[c] || c).join('');
    });

    // 5. Convert = between chemical groups to double bond line ═
    s = s.replace(/([a-zA-Z₀-₉\)])=([a-zA-Z₀-₉\(])/g, '$1═$2');

    // 6. Convert hyphens between chemical formula chunks to bond line —
    s = s.replace(/([A-Z][a-z0-9₀-₉\)]*)-([A-Z\(][a-z0-9₀-₉\)]*)/g, '$1—$2');
    s = s.replace(/(\))([0-9₀-₉]*)-([A-Z])/g, '$1$2—$3');

    return s;
};

/**
 * ReactionBox — Board-exam-style chemical reaction card
 * Displays substrate & product structures with generous spacing and crisp vector styling
 */
export const ReactionBox = ({ rxn, index, onCopy, isCopied }) => {
    const subCompound = getCompoundStructure(rxn.substrate_id_or_formula);
    const prodCompound = getCompoundStructure(rxn.product_id_or_formula);

    return (
        <div className="reaction-box relative w-full py-2">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-12">
                {/* Substrate Column */}
                <div className="flex flex-col items-center group flex-1 w-full md:w-auto">
                    {subCompound?.svg_raw ? (
                        <div className="w-20 h-20 sm:w-24 sm:h-24 p-2 rounded-xl bg-white/[0.02] border border-white/[0.06] flex items-center justify-center mb-3 group-hover:scale-105 group-hover:border-teal-500/30 transition-all shadow-sm">
                            <div 
                                className="w-full h-full flex items-center justify-center [&_svg]:max-w-full [&_svg]:max-h-full"
                                dangerouslySetInnerHTML={{ __html: subCompound.svg_raw.replace(/#0F172A/gi, '#E2E8F0') }}
                            />
                        </div>
                    ) : subCompound?.svg ? (
                        <ChemStructureInline name={subCompound.common_name || subCompound} showName={false} className="mb-3 transform group-hover:scale-105 transition-transform" />
                    ) : null}

                    <div className="text-base sm:text-lg text-stone-100 font-semibold tracking-wide text-center">
                        <ChemFormula text={rxn.substrate_id_or_formula} />
                    </div>

                    {subCompound?.common_name && (
                        <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2">
                            <span className="text-[10px] sm:text-xs text-teal-400 font-semibold uppercase tracking-wider bg-teal-500/10 px-2 py-0.5 rounded">
                                <ChemFormula text={subCompound.common_name} />
                            </span>
                            {subCompound.molecular_formula && (
                                <span className="text-[10px] font-mono text-stone-400 font-medium">
                                    <ChemFormula text={subCompound.molecular_formula} />
                                </span>
                            )}
                        </div>
                    )}
                </div>

                {/* Arrow & Reagents Column */}
                <div className="flex flex-col items-center justify-center min-w-[150px] shrink-0 my-2 md:my-0">
                    <div className="text-[11px] sm:text-xs font-semibold text-amber-300 mb-2 text-center max-w-[220px] leading-relaxed">
                        <ChemFormula text={rxn.reagents_conditions} />
                    </div>
                    
                    {/* Balanced Chemical Arrow */}
                    <div className="text-stone-400 drop-shadow-sm py-1">
                        <svg width="120" height="18" viewBox="0 0 120 18" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-28 sm:w-36">
                            <path d="M0 9H116M116 9L108 3M116 9L108 15" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                    </div>
                </div>

                {/* Product Column */}
                <div className="flex flex-col items-center group flex-1 w-full md:w-auto">
                    {prodCompound?.svg_raw ? (
                        <div className="w-20 h-20 sm:w-24 sm:h-24 p-2 rounded-xl bg-white/[0.02] border border-white/[0.06] flex items-center justify-center mb-3 group-hover:scale-105 group-hover:border-teal-500/30 transition-all shadow-sm">
                            <div 
                                className="w-full h-full flex items-center justify-center [&_svg]:max-w-full [&_svg]:max-h-full"
                                dangerouslySetInnerHTML={{ __html: prodCompound.svg_raw.replace(/#0F172A/gi, '#E2E8F0') }}
                            />
                        </div>
                    ) : prodCompound?.svg ? (
                        <ChemStructureInline name={prodCompound.common_name || prodCompound} showName={false} className="mb-3 transform group-hover:scale-105 transition-transform" />
                    ) : null}

                    <div className="text-base sm:text-lg text-stone-100 font-semibold tracking-wide text-center">
                        <ChemFormula text={rxn.product_id_or_formula} />
                    </div>

                    {prodCompound?.common_name && (
                        <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2">
                            <span className="text-[10px] sm:text-xs text-sky-400 font-semibold uppercase tracking-wider bg-sky-500/10 px-2 py-0.5 rounded">
                                <ChemFormula text={prodCompound.common_name} />
                            </span>
                            {prodCompound.molecular_formula && (
                                <span className="text-[10px] font-mono text-stone-400 font-medium">
                                    <ChemFormula text={prodCompound.molecular_formula} />
                                </span>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* Note & Copy Footer */}
            {(rxn.note || onCopy) && (
                <div className="mt-6 pt-3 border-t border-white/[0.05] flex items-center justify-between gap-4">
                    <div className="text-xs sm:text-sm text-stone-400 flex-1 italic">
                        {rxn.note && <ChemFormula text={rxn.note} />}
                    </div>
                    {onCopy && (
                        <button onClick={() => onCopy(rxn, index)}
                            className="text-[10px] uppercase font-bold tracking-wider text-stone-500 hover:text-stone-300 transition-colors shrink-0 flex items-center gap-1.5 cursor-pointer px-2 py-1 rounded bg-white/[0.02] border border-white/[0.04]">
                            {isCopied ? <span className="text-emerald-400">Copied</span> : 'Copy'}
                        </button>
                    )}
                </div>
            )}
        </div>
    );
};

export default ChemFormula;
