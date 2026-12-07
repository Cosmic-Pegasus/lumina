const SUBS = {
    '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄',
    '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉'
};

const SUPS = {
    '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴',
    '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
    '+': '⁺', '-': '⁻'
};

function formatPlainChem(text) {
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
    s.replace(/\^([0-9\+\-]+)/g, (_, p1) => {
        return p1.split('').map(c => SUPS[c] || c).join('');
    });
    // Common chemical charge shorthands: 2+ or 2- following ^
    s = s.replace(/\^(\d+[\+\-]|\+|\-)/g, (match, p1) => {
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
    // e.g. CH3CHO -> CH₃CHO, (COOH)2 -> (COOH)₂, C6H5 -> C₆H₅, H2O -> H₂O
    // But preserve locants: not when followed by hyphen and letter, e.g., 'Propan-2-one' or '1,2-'
    s = s.replace(/([a-zA-Z\)\]])(\d+)(?!-?[a-zA-Z])/g, (match, p1, p2) => {
        return p1 + p2.split('').map(c => SUBS[c] || c).join('');
    });
    // Also handle trailing numbers in groups like C6H5COCl or (CH3)2CO
    s = s.replace(/([a-zA-Z\)\]])(\d+)/g, (match, p1, p2) => {
        return p1 + p2.split('').map(c => SUBS[c] || c).join('');
    });

    // 5. Convert = between chemical groups to neat double bond line ═
    // e.g., CH2=CHCHO -> CH₂═CHCHO, (CH3)2C=CHCOCH3 -> (CH₃)₂C═CHCOCH₃
    s = s.replace(/([a-zA-Z₀-₉\)])=([a-zA-Z₀-₉\(])/g, '$1═$2');

    // 6. Convert hyphens between chemical formula chunks to bond line —
    // e.g., HOOC-CH2-COOH -> HOOC—CH₂—COOH
    // But do NOT touch IUPAC names like 'Propan-2-one', '2-Methylbut-2-enal', 'But-2-enal'
    s = s.replace(/([A-Z][a-z0-9₀-₉\)]*)-([A-Z][a-z0-9₀-₉\(]*)/g, '$1—$2');

    return s;
}

const testCases = [
    // Formulas with underscores
    "C_6H_5COCl (Benzoyl chloride)",
    "CH_3CHO (Ethanal)",
    "C_6H_5CHO (Benzaldehyde)",
    "Toluene ($C_6H_5CH_3$)",
    "CH_3COCH_3 (Acetone)",
    "CH_3COOH (Acetic acid)",
    "C_6H_5COOH (Benzoic acid)",
    "ClCH_2COOH (Chloroacetic acid)",
    "1,2-C_6H_4(COOH)_2 (Phthalic acid)",
    "C_6H_4(CO)_2NH (Phthalimide)",
    "CH_3CH=CHCHO (Crotonaldehyde)",
    "CH_3CH(OH)CH_2CHO (3-Hydroxybutanal)",
    "CH_3CONH_2 (Acetamide)",
    "(CH_3CO)_2O (Acetic anhydride)",
    "CH_3COO^- + 2 Ag\\downarrow (Silver mirror)",
    "CH_3COO^- + Cu_2O\\downarrow (Red ppt)",
    "CHI_3\\downarrow (Yellow ppt) + CH_3COONa",

    // Plain formulas without underscores
    "CH3CHO",
    "C6H5CHO",
    "CH3COCH3",
    "CH3(CH2)2CHO",
    "((CH3)2CH)2CO",
    "HOOC-CH2-COOH",
    "HOOC-(CH2)4-COOH",
    "CH2=CHCHO",
    "4-(OH)-3-(OCH3)C6H3CHO",

    // IUPAC names (must preserve locant numbers like 2-one or 2-enal)
    "Propan-2-one",
    "But-2-enal",
    "2-Methylbut-2-enal",
    "3-Hydroxybutanal",
    "4-Oxopentanal",
    "Pentane-2,4-dione",
    "1,7,7-Trimethylbicyclo[2.2.1]heptan-2-one",
    "1-Phenylethan-1-one",
    "Propane-1,2,3-tricarboxylic acid",
    "Benzene-1,2-dicarboxylic acid",

    // Common names with Greek letters or special symbols
    "β-Bromobutyraldehyde",
    "α-Methoxypropionaldehyde",
    "p,p'-Dihydroxybenzophenone",
    "Étard Complex"
];

console.log("=== TESTING FORMAT PLAIN CHEM ===");
testCases.forEach(tc => {
    console.log(`${tc} \n  => ${formatPlainChem(tc)}\n`);
});
