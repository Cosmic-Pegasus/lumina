import re

# 1. Update ChemFormula.jsx
with open('src/components/Chemistry/ChemFormula.jsx', 'r', encoding='utf-8') as f:
    cf = f.read()

# Update ChemStructureInline showName and showFormula
old_cs_inline = '''                {showName && (
                    <span className="text-[11px] font-semibold text-stone-200 mt-1 text-center truncate max-w-[130px]">
                        {struct.common_name}
                    </span>
                )}
                {showFormula && struct.molecular_formula && (
                    <span className="text-[9px] font-mono text-teal-400/80 mt-0.5 tracking-tight text-center">
                        {struct.molecular_formula}
                    </span>
                )}'''

new_cs_inline = '''                {showName && (
                    <span className="text-[11px] font-semibold text-stone-200 mt-1 text-center truncate max-w-[130px]">
                        <ChemFormula text={struct.common_name} />
                    </span>
                )}
                {showFormula && struct.molecular_formula && (
                    <span className="text-[9px] font-mono text-teal-400/80 mt-0.5 tracking-tight text-center">
                        <ChemFormula text={struct.molecular_formula} />
                    </span>
                )}'''

assert old_cs_inline in cf, "old_cs_inline not found in ChemFormula.jsx"
cf = cf.replace(old_cs_inline, new_cs_inline)

# Update formatPlainChem
old_format = '''/**
 * Format plain chemical text with proper subscripts/superscripts
 */
const formatPlainChem = (text) => {
    if (!text) return text;
    let formatted = text;

    formatted = formatted.replace(/->/g, '→').replace(/\\\\equiv/g, '≡');

    // Convert numbers following letters or closing brackets to subscripts
    formatted = formatted.replace(/([a-zA-Z\\)])(\\d+)/g, (match, p1, p2) => {
        const subs = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
        return p1 + p2.split('').map(c => subs[c] || c).join('');
    });

    // Convert hyphens and equals to proper bond lines when between chemical groups
    const leftChar = "a-zA-Z0-9\\\\)\\\\]'₀-₉";
    const rightChar = "a-zA-Z0-9\\\\(\\\\[";
    
    const singleBondRegex = new RegExp(`([${leftChar}])-(?=[${rightChar}])`, 'g');
    formatted = formatted.replace(singleBondRegex, '$1—');
    
    const doubleBondRegex = new RegExp(`([${leftChar}])=(?=[${rightChar}])`, 'g');
    formatted = formatted.replace(doubleBondRegex, '$1═');

    return formatted;
};'''

new_format = '''const SUBS = {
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
    s = s.replace(/\\\\alpha\\b/gi, 'α')
         .replace(/\\\\beta\\b/gi, 'β')
         .replace(/\\\\gamma\\b/gi, 'γ')
         .replace(/\\\\delta\\b/gi, 'δ')
         .replace(/\\\\Delta\\b/g, 'Δ')
         .replace(/\\\\equiv\\b/gi, '≡')
         .replace(/\\\\circ\\b/gi, '°')
         .replace(/\\^\\\\circ\\b/gi, '°')
         .replace(/\\^°/g, '°')
         .replace(/\\\\uparrow\\b/gi, '↑')
         .replace(/\\\\downarrow\\b/gi, '↓')
         .replace(/\\\\prime\\b/gi, '′')
         .replace(/-->|->/g, '→')
         .replace(/<=>|<->/g, '⇄');

    // 2. Superscript charges like ^2+, ^{2+}, ^-, ^+, etc.
    s = s.replace(/\\^\\{([0-9\\+\\-]+)\\}/g, (_, p1) => {
        return p1.split('').map(c => SUPS[c] || c).join('');
    });
    s = s.replace(/\\^(\\d+[\\+\\-]|[\\+\\-])/g, (_, p1) => {
        return p1.split('').map(c => SUPS[c] || c).join('');
    });

    // 3. Underscore subscripts like C_6H_5 -> C₆H₅, _{2} -> ₂
    s = s.replace(/_\\{(\\d+)\\}/g, (_, p1) => {
        return p1.split('').map(c => SUBS[c] || c).join('');
    });
    s = s.replace(/_(\\d+)/g, (_, p1) => {
        return p1.split('').map(c => SUBS[c] || c).join('');
    });

    // 4. Formula subscripts: numbers directly following a chemical symbol letter or closing bracket
    s = s.replace(/([a-zA-Z\\)\\]])(\\d+)/g, (match, p1, p2) => {
        return p1 + p2.split('').map(c => SUBS[c] || c).join('');
    });

    // 5. Convert = between chemical groups to double bond line ═
    s = s.replace(/([a-zA-Z₀-₉\\)])=([a-zA-Z₀-₉\\(])/g, '$1═$2');

    // 6. Convert hyphens between chemical formula chunks to bond line —
    s = s.replace(/([A-Z][a-z0-9₀-₉\\)]*)-([A-Z\\(][a-z0-9₀-₉\\)]*)/g, '$1—$2');
    s = s.replace(/(\\))([0-9₀-₉]*)-([A-Z])/g, '$1$2—$3');

    return s;
};'''

assert old_format in cf, "old_format not found in ChemFormula.jsx"
cf = cf.replace(old_format, new_format)

# Update ReactionBox subCompound and prodCompound badges
old_rxn_sub = '''                    {subCompound?.common_name && (
                        <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2">
                            <span className="text-[10px] sm:text-xs text-teal-400 font-semibold uppercase tracking-wider bg-teal-500/10 px-2 py-0.5 rounded">
                                {subCompound.common_name}
                            </span>
                            {subCompound.molecular_formula && (
                                <span className="text-[10px] font-mono text-stone-400 font-medium">
                                    {subCompound.molecular_formula}
                                </span>
                            )}
                        </div>
                    )}'''

new_rxn_sub = '''                    {subCompound?.common_name && (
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
                    )}'''

assert old_rxn_sub in cf, "old_rxn_sub not found in ChemFormula.jsx"
cf = cf.replace(old_rxn_sub, new_rxn_sub)

old_rxn_prod = '''                    {prodCompound?.common_name && (
                        <div className="flex flex-wrap items-center justify-center gap-1.5 mt-2">
                            <span className="text-[10px] sm:text-xs text-sky-400 font-semibold uppercase tracking-wider bg-sky-500/10 px-2 py-0.5 rounded">
                                {prodCompound.common_name}
                            </span>
                            {prodCompound.molecular_formula && (
                                <span className="text-[10px] font-mono text-stone-400 font-medium">
                                    {prodCompound.molecular_formula}
                                </span>
                            )}
                        </div>
                    )}'''

new_rxn_prod = '''                    {prodCompound?.common_name && (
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
                    )}'''

assert old_rxn_prod in cf, "old_rxn_prod not found in ChemFormula.jsx"
cf = cf.replace(old_rxn_prod, new_rxn_prod)

with open('src/components/Chemistry/ChemFormula.jsx', 'w', encoding='utf-8') as f:
    f.write(cf)

print("Updated ChemFormula.jsx successfully!")

# 2. Update OrganicChapterExplorer.jsx
with open('src/components/Chemistry/OrganicChapterExplorer.jsx', 'r', encoding='utf-8') as f:
    oce = f.read()

# Update study card featured compounds
old_feat = '''                                    <div className="mt-2 w-full">
                                        <div className="text-xs font-semibold text-white truncate max-w-full group-hover/struct:text-teal-300 transition-colors">
                                            {struct.common_name}
                                        </div>
                                        <div className="text-[10px] text-stone-400 truncate max-w-full italic">
                                            {struct.iupac_name}
                                        </div>
                                        <div className="mt-1.5 inline-block px-2 py-0.5 rounded bg-teal-500/10 border border-teal-500/20 text-[10px] font-mono text-teal-300 font-medium">
                                            {struct.molecular_formula}
                                        </div>
                                    </div>'''

new_feat = '''                                    <div className="mt-2 w-full">
                                        <div className="text-xs font-semibold text-white truncate max-w-full group-hover/struct:text-teal-300 transition-colors">
                                            <ChemFormula text={struct.common_name} />
                                        </div>
                                        <div className="text-[10px] text-stone-400 truncate max-w-full italic">
                                            <ChemFormula text={struct.iupac_name} />
                                        </div>
                                        <div className="mt-1.5 inline-block px-2 py-0.5 rounded bg-teal-500/10 border border-teal-500/20 text-[10px] font-mono text-teal-300 font-medium">
                                            <ChemFormula text={struct.molecular_formula} />
                                        </div>
                                    </div>'''

assert old_feat in oce, "old_feat not found in OrganicChapterExplorer.jsx"
oce = oce.replace(old_feat, new_feat)

# Update Filter by Compound carousel
old_carousel = '''                                <span>{comp.common_name}</span>
                                <span className="text-[10px] font-mono text-stone-500">{comp.molecular_formula}</span>'''

new_carousel = '''                                <span><ChemFormula text={comp.common_name} /></span>
                                <span className="text-[10px] font-mono text-stone-500"><ChemFormula text={comp.molecular_formula} /></span>'''

assert old_carousel in oce, "old_carousel not found in OrganicChapterExplorer.jsx"
oce = oce.replace(old_carousel, new_carousel)

# Update Reaction Compounds badge row
old_matrix_badges = '''                                            <span>{subCompound.common_name}</span>
                                            <span className="font-mono text-stone-400">({subCompound.molecular_formula})</span>
                                        </button>
                                    )}
                                    {prodCompound?.svg_raw && prodCompound.structure_id !== subCompound?.structure_id && (
                                        <button
                                            onClick={() => onSelectStructure && onSelectStructure(prodCompound.structure_id)}
                                            className="px-2.5 py-1 rounded-md bg-white/[0.03] hover:bg-white/[0.08] text-sky-300 text-[11px] font-medium transition-colors cursor-pointer flex items-center gap-1.5"
                                        >
                                            <span className="w-3.5 h-3.5 inline-block [&_svg]:w-full [&_svg]:h-full"
                                                dangerouslySetInnerHTML={{ __html: prodCompound.svg_raw.replace(/#0F172A/gi, '#E2E8F0') }}
                                            />
                                            <span>{prodCompound.common_name}</span>
                                            <span className="font-mono text-stone-400">({prodCompound.molecular_formula})</span>'''

new_matrix_badges = '''                                            <span><ChemFormula text={subCompound.common_name} /></span>
                                            <span className="font-mono text-stone-400">(<ChemFormula text={subCompound.molecular_formula} />)</span>
                                        </button>
                                    )}
                                    {prodCompound?.svg_raw && prodCompound.structure_id !== subCompound?.structure_id && (
                                        <button
                                            onClick={() => onSelectStructure && onSelectStructure(prodCompound.structure_id)}
                                            className="px-2.5 py-1 rounded-md bg-white/[0.03] hover:bg-white/[0.08] text-sky-300 text-[11px] font-medium transition-colors cursor-pointer flex items-center gap-1.5"
                                        >
                                            <span className="w-3.5 h-3.5 inline-block [&_svg]:w-full [&_svg]:h-full"
                                                dangerouslySetInnerHTML={{ __html: prodCompound.svg_raw.replace(/#0F172A/gi, '#E2E8F0') }}
                                            />
                                            <span><ChemFormula text={prodCompound.common_name} /></span>
                                            <span className="font-mono text-stone-400">(<ChemFormula text={prodCompound.molecular_formula} />)</span>'''

assert old_matrix_badges in oce, "old_matrix_badges not found in OrganicChapterExplorer.jsx"
oce = oce.replace(old_matrix_badges, new_matrix_badges)

# Update MoleculesLab active
old_ml_active = '''                                    <h3 className="text-2xl font-bold text-white mt-2 mb-1">{active.common_name}</h3>
                                    <p className="text-sm text-stone-400 italic">{active.iupac_name}</p>
                                </div>
                                <div className="text-right">
                                    <span className="text-xs text-stone-500 font-mono block">{active.structure_id}</span>
                                    <code className="text-sm font-mono text-teal-300 font-bold mt-1 inline-block px-2.5 py-1 rounded bg-white/[0.03] border border-white/[0.06]">
                                        {active.molecular_formula}
                                    </code>'''

new_ml_active = '''                                    <h3 className="text-2xl font-bold text-white mt-2 mb-1"><ChemFormula text={active.common_name} /></h3>
                                    <p className="text-sm text-stone-400 italic"><ChemFormula text={active.iupac_name} /></p>
                                </div>
                                <div className="text-right">
                                    <span className="text-xs text-stone-500 font-mono block">{active.structure_id}</span>
                                    <code className="text-sm font-mono text-teal-300 font-bold mt-1 inline-block px-2.5 py-1 rounded bg-white/[0.03] border border-white/[0.06]">
                                        <ChemFormula text={active.molecular_formula} />
                                    </code>'''

assert old_ml_active in oce, "old_ml_active not found in OrganicChapterExplorer.jsx"
oce = oce.replace(old_ml_active, new_ml_active)

# Update MoleculesLab grid items
old_ml_grid = '''                                    <div className="mt-2 text-center w-full">
                                        <div className={`text-xs font-semibold truncate ${isSelected ? 'text-teal-300' : 'text-stone-200'}`}>
                                            {s.common_name}
                                        </div>
                                        <div className="text-[10px] font-mono text-stone-400 truncate mt-0.5">
                                            {s.molecular_formula}
                                        </div>
                                    </div>'''

new_ml_grid = '''                                    <div className="mt-2 text-center w-full">
                                        <div className={`text-xs font-semibold truncate ${isSelected ? 'text-teal-300' : 'text-stone-200'}`}>
                                            <ChemFormula text={s.common_name} />
                                        </div>
                                        <div className="text-[10px] font-mono text-stone-400 truncate mt-0.5">
                                            <ChemFormula text={s.molecular_formula} />
                                        </div>
                                    </div>'''

assert old_ml_grid in oce, "old_ml_grid not found in OrganicChapterExplorer.jsx"
oce = oce.replace(old_ml_grid, new_ml_grid)

# Update StructureModal
old_modal = '''                    <h3 className="text-2xl font-bold text-white mt-2">{structure.common_name}</h3>
                    <p className="text-sm text-stone-400 italic">{structure.iupac_name}</p>
                </div>

                {/* 2D Vector Structure */}
                <div className="w-full h-64 rounded-xl bg-slate-900/60 border border-white/[0.06] p-6 flex items-center justify-center shadow-inner">
                    {structure?.svg_raw ? (
                        <div 
                            className="w-full h-full flex items-center justify-center [&_svg]:max-w-full [&_svg]:max-h-full"
                            dangerouslySetInnerHTML={{ __html: structure.svg_raw.replace(/#0F172A/gi, '#E2E8F0') }}
                        />
                    ) : null}
                </div>

                {/* Molecular Formula & Details */}
                <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                    <div>
                        <div className="text-[10px] uppercase font-semibold text-stone-500">Molecular Formula</div>
                        <code className="text-base font-mono text-teal-300 font-bold">{structure.molecular_formula}</code>'''

new_modal = '''                    <h3 className="text-2xl font-bold text-white mt-2"><ChemFormula text={structure.common_name} /></h3>
                    <p className="text-sm text-stone-400 italic"><ChemFormula text={structure.iupac_name} /></p>
                </div>

                {/* 2D Vector Structure */}
                <div className="w-full h-64 rounded-xl bg-slate-900/60 border border-white/[0.06] p-6 flex items-center justify-center shadow-inner">
                    {structure?.svg_raw ? (
                        <div 
                            className="w-full h-full flex items-center justify-center [&_svg]:max-w-full [&_svg]:max-h-full"
                            dangerouslySetInnerHTML={{ __html: structure.svg_raw.replace(/#0F172A/gi, '#E2E8F0') }}
                        />
                    ) : null}
                </div>

                {/* Molecular Formula & Details */}
                <div className="flex items-center justify-between p-4 rounded-xl bg-white/[0.02] border border-white/[0.05]">
                    <div>
                        <div className="text-[10px] uppercase font-semibold text-stone-500">Molecular Formula</div>
                        <code className="text-base font-mono text-teal-300 font-bold"><ChemFormula text={structure.molecular_formula} /></code>'''

assert old_modal in oce, "old_modal not found in OrganicChapterExplorer.jsx"
oce = oce.replace(old_modal, new_modal)

with open('src/components/Chemistry/OrganicChapterExplorer.jsx', 'w', encoding='utf-8') as f:
    f.write(oce)

print("Updated OrganicChapterExplorer.jsx successfully!")
