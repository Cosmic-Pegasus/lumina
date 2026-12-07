import re

file_path = 'src/components/Chemistry/OrganicDiagramEngine.jsx'

with open(file_path, 'r', encoding='utf-8') as f:
    code = f.read()

# 1. Update Aldol Condensation condition
code = code.replace(
    "if (cardNumber === 21 || title.includes('aldol condensation')) {",
    "if (cardNumber === 17 || cardNumber === 21 || title.includes('aldol condensation')) {"
)

# 2. Update Cannizzaro condition
code = code.replace(
    "if (cardNumber === 22 || title.includes('cannizzaro')) {",
    "if (cardNumber === 18 || cardNumber === 22 || title.includes('cannizzaro')) {"
)

# 3. Update Carboxylic acid acidity condition
code = code.replace(
    "if (cardNumber === 28 || title.includes('carboxyl structure and acidity')) {",
    "if (cardNumber === 19 || cardNumber === 20 || cardNumber === 28 || title.includes('carboxyl structure and acidity') || title.includes('acidity and inductive') || title.includes('carboxylic acid nomenclature & structure')) {"
)

# 4. Update Fischer esterification condition
code = code.replace(
    "if (cardNumber === 38 || title.includes('fischer esterification')) {",
    "if (cardNumber === 26 || cardNumber === 38 || title.includes('fischer esterification')) {"
)

# 5. Update HVZ condition
code = code.replace(
    "if (cardNumber === 43 || title.includes('hell-volhard-zelinsky') || title.includes('hvz')) {",
    "if (cardNumber === 34 || cardNumber === 43 || title.includes('hell-volhard-zelinsky') || title.includes('hvz')) {"
)

# 6. Update Clemmensen / Wolff-Kishner condition
code = code.replace(
    "if (cardNumber === 19 || title.includes('clemmensen') || title.includes('wolff-kishner')) {",
    "if (cardNumber === 15 || cardNumber === 19 || title.includes('clemmensen') || title.includes('wolff-kishner') || title.includes('reduction to hydrocarbons')) {"
)

# 7. Add Reaction Flow Diagram and Mechanism Flow Diagram before universal fallback
new_fallback_and_exports = '''    // ─────────────────────────────────────────────────────────────
    // DYNAMIC DIAGRAM: Reaction Table Flowchart (Substrate -> Reagents -> Product)
    // ─────────────────────────────────────────────────────────────
    if (reactionTable && reactionTable.length > 0) {
        const primaryRxn = reactionTable[0];
        return (
            <div className={`w-full overflow-hidden rounded-2xl border border-teal-500/20 bg-[#0d1117] p-4 ${className}`}>
                <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-white/[0.06]">
                    <span className="text-[10px] uppercase font-black tracking-wider text-teal-400 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
                        Chemical Transformation Pathway ({reactionTable.length} Reaction{reactionTable.length > 1 ? 's' : ''})
                    </span>
                    <span className="text-[10px] text-stone-400 font-mono">#{cardNumber} • {item.block_title || item.title}</span>
                </div>
                <svg viewBox="0 0 540 130" className="w-full h-auto max-h-[160px]">
                    <SharedDefs />
                    {/* Substrate Box */}
                    <g transform="translate(15, 25)">
                        <rect x="0" y="0" width="150" height="60" rx="10" fill="rgba(15,23,42,0.85)" stroke="#38bdf8" strokeWidth="1.5" />
                        <text x="12" y="20" fill="#7dd3fc" fontSize="9" fontWeight="bold" textAnchor="start">SUBSTRATE</text>
                        <text x="75" y="42" fill="#ffffff" fontSize="11" fontWeight="bold" textAnchor="middle">
                            {primaryRxn.substrate_id_or_formula?.slice(0, 22)}
                        </text>
                    </g>

                    {/* Reaction Arrow with Reagents */}
                    <g transform="translate(175, 45)">
                        <path d="M 0 10 L 160 10" fill="none" stroke="#2dd4bf" strokeWidth="2.5" markerEnd="url(#arrow-emerald)" />
                        <rect x="15" y="-22" width="130" height="22" rx="6" fill="rgba(13,148,136,0.2)" stroke="#2dd4bf" strokeWidth="1" />
                        <text x="80" y="-7" fill="#5eead4" fontSize="9.5" fontWeight="extrabold" textAnchor="middle">
                            {primaryRxn.reagents_conditions?.slice(0, 26)}
                        </text>
                        {primaryRxn.note && (
                            <text x="80" y="26" fill="#94a3b8" fontSize="8.5" textAnchor="middle">
                                {primaryRxn.note.slice(0, 32)}
                            </text>
                        )}
                    </g>

                    {/* Product Box */}
                    <g transform="translate(365, 25)">
                        <rect x="0" y="0" width="160" height="60" rx="10" fill="rgba(13,148,136,0.12)" stroke="#2dd4bf" strokeWidth="1.5" />
                        <text x="12" y="20" fill="#34d399" fontSize="9" fontWeight="bold" textAnchor="start">PRODUCT</text>
                        <text x="80" y="42" fill="#ffffff" fontSize="11" fontWeight="bold" textAnchor="middle">
                            {primaryRxn.product_id_or_formula?.slice(0, 24)}
                        </text>
                    </g>

                    {/* Footer condition pill */}
                    <rect x="15" y="95" width="510" height="24" rx="6" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.06)" />
                    <text x="25" y="111" fill="#94a3b8" fontSize="9" fontWeight="bold">
                        KEY MECHANISM: <tspan fill="#cbd5e1" fontWeight="normal">{primaryRxn.note || 'Regioselective chemical transformation under specified conditions.'}</tspan>
                    </text>
                </svg>
            </div>
        );
    }

    // ─────────────────────────────────────────────────────────────
    // DYNAMIC DIAGRAM: Mechanism Sketch Stepper Flow
    // ─────────────────────────────────────────────────────────────
    if (mechanismSketch && mechanismSketch.steps && mechanismSketch.steps.length > 0) {
        return (
            <div className={`w-full overflow-hidden rounded-2xl border border-sky-500/20 bg-[#0d1117] p-4 ${className}`}>
                <div className="flex items-center justify-between gap-2 mb-2 pb-2 border-b border-white/[0.06]">
                    <span className="text-[10px] uppercase font-black tracking-wider text-sky-400 flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
                        Curved-Arrow Reaction Mechanism ({mechanismSketch.steps.length} Step{mechanismSketch.steps.length > 1 ? 's' : ''})
                    </span>
                    <span className="text-[10px] text-stone-400 font-mono">#{cardNumber} • {item.block_title || item.title}</span>
                </div>
                <svg viewBox="0 0 540 130" className="w-full h-auto max-h-[160px]">
                    <SharedDefs />
                    {mechanismSketch.steps.slice(0, 2).map((step, idx) => {
                        const offsetX = idx * 265 + 10;
                        return (
                            <g key={idx} transform={`translate(${offsetX}, 20)`}>
                                <rect x="0" y="0" width="250" height="95" rx="10" fill="rgba(15,23,42,0.85)" stroke="rgba(56,189,248,0.3)" strokeWidth="1" />
                                <text x="12" y="20" fill="#38bdf8" fontSize="9.5" fontWeight="bold">STEP {step.step_index || idx + 1}</text>
                                <text x="12" y="38" fill="#e2e8f0" fontSize="10" fontWeight="bold">
                                    Source: <tspan fill="#c084fc">{step.source_atom?.slice(0, 22)}</tspan>
                                </text>
                                <text x="12" y="54" fill="#e2e8f0" fontSize="10" fontWeight="bold">
                                    Target: <tspan fill="#38bdf8">{step.target_atom?.slice(0, 22)}</tspan>
                                </text>
                                <text x="12" y="72" fill="#34d399" fontSize="9">
                                    + {step.bond_formed?.slice(0, 26)}
                                </text>
                                <text x="12" y="86" fill="#f43f5e" fontSize="9">
                                    - {step.bond_broken?.slice(0, 26)}
                                </text>
                            </g>
                        );
                    })}
                </svg>
            </div>
        );
    }

    // ─────────────────────────────────────────────────────────────
    // UNIVERSAL FALLBACK: Chemical Card Visual Representation
    // ─────────────────────────────────────────────────────────────
    return (
        <div className={`w-full rounded-2xl border border-white/10 bg-[#0d1117] p-3 text-stone-300 ${className}`}>
            <svg viewBox="0 0 540 100" className="w-full h-auto max-h-[120px]">
                <SharedDefs />
                <rect x="10" y="10" width="520" height="80" rx="12" fill="rgba(15,23,42,0.7)" stroke="rgba(255,255,255,0.06)" />
                <circle cx="50" cy="50" r="22" fill="rgba(56,189,248,0.15)" stroke="#38bdf8" strokeWidth="1.5" />
                <text x="50" y="55" fill="#38bdf8" fontSize="12" fontWeight="900" textAnchor="middle">#{cardNumber}</text>
                
                <text x="90" y="40" fill="#ffffff" fontSize="13" fontWeight="bold">{item.block_title || item.title}</text>
                <text x="90" y="62" fill="#94a3b8" fontSize="10">Part {item.source_part} • {(item.block_type || item.card_type || 'concept')?.replace(/_/g, ' ').toUpperCase()}</text>
                
                {item.priority && (
                    <g transform="translate(420, 28)">
                        <rect x="0" y="0" width="85" height="22" rx="6" fill="rgba(52,211,153,0.15)" stroke="#34d399" strokeWidth="1" />
                        <text x="42" y="15" fill="#34d399" fontSize="9" fontWeight="bold" textAnchor="middle">{item.priority.toUpperCase()}</text>
                    </g>
                )}
            </svg>
        </div>
    );
};

/* ─────────────────────────────────────────────────────────────
   MolecularStructureSVG
   Visualizes chemical structures from structure_library:
   Ethanal, Propanone, Formaldehyde, Benzaldehyde,
   Acetophenone, Benzophenone, Acrolein.
   ───────────────────────────────────────────────────────────── */
export const MolecularStructureSVG = ({ structure, className = '' }) => {
    if (!structure) return null;
    const id = structure.structure_id;

    if (id === 'ethanal') {
        return (
            <div className={`w-full overflow-hidden rounded-2xl border border-sky-500/20 bg-[#0d1117] p-4 ${className}`}>
                <svg viewBox="0 0 460 170" className="w-full h-auto">
                    <SharedDefs />
                    {/* C1 atom (sp3) */}
                    <circle cx="120" cy="90" r="20" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
                    <text x="120" y="96" fill="#ffffff" fontSize="14" fontWeight="bold" textAnchor="middle">C₁</text>
                    <text x="120" y="125" fill="#7dd3fc" fontSize="9" fontWeight="bold" textAnchor="middle">sp³ (Methyl)</text>

                    {/* Bond C1-C2 */}
                    <line x1="140" y1="90" x2="220" y2="90" stroke="#94a3b8" strokeWidth="3" />
                    <text x="180" y="82" fill="#94a3b8" fontSize="8.5" textAnchor="middle">sp³-sp² σ</text>

                    {/* C2 atom (sp2, delta+) */}
                    <circle cx="240" cy="90" r="22" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
                    <text x="240" y="96" fill="#ffffff" fontSize="15" fontWeight="bold" textAnchor="middle">C₂</text>
                    <text x="240" y="62" fill="#38bdf8" fontSize="10" fontWeight="extrabold" textAnchor="middle">δ+ (sp²)</text>

                    {/* Double bond to O1 */}
                    <line x1="256" y1="78" x2="320" y2="40" stroke="#f43f5e" strokeWidth="2.5" />
                    <line x1="262" y1="88" x2="326" y2="50" stroke="#38bdf8" strokeWidth="2.5" />

                    {/* O1 atom (sp2, delta-) */}
                    <circle cx="340" cy="35" r="20" fill="#0f172a" stroke="#f43f5e" strokeWidth="2" />
                    <text x="340" y="41" fill="#f43f5e" fontSize="15" fontWeight="bold" textAnchor="middle">O₁</text>
                    <text x="340" y="14" fill="#f43f5e" fontSize="9.5" fontWeight="extrabold" textAnchor="middle">δ- (sp²)</text>
                    {/* Lone pairs */}
                    <circle cx="355" cy="22" r="2.5" fill="#f43f5e" />
                    <circle cx="363" cy="28" r="2.5" fill="#f43f5e" />
                    <circle cx="355" cy="48" r="2.5" fill="#f43f5e" />
                    <circle cx="363" cy="42" r="2.5" fill="#f43f5e" />

                    {/* Single bond to H1 */}
                    <line x1="255" y1="105" x2="320" y2="135" stroke="#94a3b8" strokeWidth="2.5" />
                    <circle cx="335" cy="142" r="16" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
                    <text x="335" y="147" fill="#cbd5e1" fontSize="12" fontWeight="bold" textAnchor="middle">H₁</text>
                    <text x="335" y="166" fill="#94a3b8" fontSize="8" textAnchor="middle">s</text>
                </svg>
            </div>
        );
    }

    if (id === 'propanone') {
        return (
            <div className={`w-full overflow-hidden rounded-2xl border border-sky-500/20 bg-[#0d1117] p-4 ${className}`}>
                <svg viewBox="0 0 460 170" className="w-full h-auto">
                    <SharedDefs />
                    {/* C1 atom (sp3) */}
                    <circle cx="100" cy="115" r="20" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
                    <text x="100" y="121" fill="#ffffff" fontSize="13" fontWeight="bold" textAnchor="middle">C₁ (CH₃)</text>

                    {/* Bond C1-C2 */}
                    <line x1="120" y1="110" x2="210" y2="90" stroke="#94a3b8" strokeWidth="3" />

                    {/* C2 atom (sp2, delta+) */}
                    <circle cx="230" cy="85" r="22" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
                    <text x="230" y="91" fill="#ffffff" fontSize="15" fontWeight="bold" textAnchor="middle">C₂</text>
                    <text x="230" y="125" fill="#38bdf8" fontSize="10" fontWeight="extrabold" textAnchor="middle">δ+ (sp²)</text>

                    {/* Double bond to O1 */}
                    <line x1="225" y1="63" x2="225" y2="25" stroke="#f43f5e" strokeWidth="2.5" />
                    <line x1="235" y1="63" x2="235" y2="25" stroke="#38bdf8" strokeWidth="2.5" />
                    {/* O1 atom */}
                    <circle cx="230" cy="20" r="18" fill="#0f172a" stroke="#f43f5e" strokeWidth="2" />
                    <text x="230" y="25" fill="#f43f5e" fontSize="14" fontWeight="bold" textAnchor="middle">O</text>

                    {/* Bond C2-C3 */}
                    <line x1="250" y1="90" x2="340" y2="110" stroke="#94a3b8" strokeWidth="3" />

                    {/* C3 atom (sp3) */}
                    <circle cx="360" cy="115" r="20" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
                    <text x="360" y="121" fill="#ffffff" fontSize="13" fontWeight="bold" textAnchor="middle">C₃ (CH₃)</text>
                </svg>
            </div>
        );
    }

    if (id === 'formaldehyde') {
        return (
            <div className={`w-full overflow-hidden rounded-2xl border border-sky-500/20 bg-[#0d1117] p-4 ${className}`}>
                <svg viewBox="0 0 460 170" className="w-full h-auto">
                    <SharedDefs />
                    <circle cx="230" cy="95" r="22" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
                    <text x="230" y="101" fill="#ffffff" fontSize="15" fontWeight="bold" textAnchor="middle">C</text>
                    <text x="230" y="132" fill="#38bdf8" fontSize="9.5" fontWeight="extrabold" textAnchor="middle">sp² (Extreme Electrophile)</text>

                    {/* Double bond to O */}
                    <line x1="225" y1="73" x2="225" y2="35" stroke="#f43f5e" strokeWidth="2.5" />
                    <line x1="235" y1="73" x2="235" y2="35" stroke="#38bdf8" strokeWidth="2.5" />
                    <circle cx="230" cy="25" r="18" fill="#0f172a" stroke="#f43f5e" strokeWidth="2" />
                    <text x="230" y="30" fill="#f43f5e" fontSize="14" fontWeight="bold" textAnchor="middle">O</text>

                    {/* 2 H atoms */}
                    <line x1="212" y1="105" x2="150" y2="135" stroke="#94a3b8" strokeWidth="2.5" />
                    <circle cx="135" cy="142" r="16" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
                    <text x="135" y="147" fill="#cbd5e1" fontSize="12" fontWeight="bold" textAnchor="middle">H</text>

                    <line x1="248" y1="105" x2="310" y2="135" stroke="#94a3b8" strokeWidth="2.5" />
                    <circle cx="325" cy="142" r="16" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
                    <text x="325" y="147" fill="#cbd5e1" fontSize="12" fontWeight="bold" textAnchor="middle">H</text>
                </svg>
            </div>
        );
    }

    if (id === 'benzaldehyde') {
        return (
            <div className={`w-full overflow-hidden rounded-2xl border border-sky-500/20 bg-[#0d1117] p-4 ${className}`}>
                <svg viewBox="0 0 460 170" className="w-full h-auto">
                    <SharedDefs />
                    {/* Benzene Ring */}
                    <polygon points="120,50 160,25 200,50 200,100 160,125 120,100" fill="rgba(56,189,248,0.06)" stroke="#38bdf8" strokeWidth="2" />
                    <circle cx="160" cy="75" r="22" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4,4" />
                    <text x="160" y="80" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">C₆H₅</text>

                    {/* Bond to Carbonyl Carbon */}
                    <line x1="200" y1="75" x2="270" y2="75" stroke="#94a3b8" strokeWidth="3" />
                    <circle cx="290" cy="75" r="20" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
                    <text x="290" y="80" fill="#ffffff" fontSize="14" fontWeight="bold" textAnchor="middle">C</text>

                    {/* Double bond to O */}
                    <line x1="305" y1="62" x2="350" y2="35" stroke="#f43f5e" strokeWidth="2.5" />
                    <line x1="310" y1="70" x2="355" y2="43" stroke="#38bdf8" strokeWidth="2.5" />
                    <circle cx="370" cy="30" r="18" fill="#0f172a" stroke="#f43f5e" strokeWidth="2" />
                    <text x="370" y="35" fill="#f43f5e" fontSize="14" fontWeight="bold" textAnchor="middle">O</text>

                    {/* Single bond to H */}
                    <line x1="305" y1="88" x2="355" y2="115" stroke="#94a3b8" strokeWidth="2.5" />
                    <circle cx="370" cy="122" r="16" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
                    <text x="370" y="127" fill="#cbd5e1" fontSize="12" fontWeight="bold" textAnchor="middle">H</text>
                </svg>
            </div>
        );
    }

    // Universal compound fallback
    return (
        <div className={`w-full overflow-hidden rounded-2xl border border-teal-500/20 bg-[#0d1117] p-4 text-center ${className}`}>
            <div className="p-3 bg-white/[0.02] rounded-xl border border-white/5 inline-block mb-2">
                <span className="text-xl font-mono font-bold text-teal-300">{structure.smiles || structure.iupac_name}</span>
            </div>
            <p className="text-xs text-stone-400 max-w-md mx-auto">{structure.significance}</p>
        </div>
    );
};

export default OrganicDiagramEngine;
'''

# Replace from UNIVERSAL FALLBACK to end of file
pattern = re.compile(r'    // ──+[\s\S]*?export default OrganicDiagramEngine;[\s\S]*$', re.MULTILINE)
code = pattern.sub(new_fallback_and_exports, code)

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(code)

print("OrganicDiagramEngine.jsx successfully updated!")
