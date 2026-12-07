import re

file_path = 'src/components/Chemistry/OrganicDiagramEngine.jsx'

with open(file_path, 'r', encoding='utf-8') as f:
    code = f.read()

additional_structures = '''    if (id === 'acetophenone') {
        return (
            <div className={`w-full overflow-hidden rounded-2xl border border-sky-500/20 bg-[#0d1117] p-4 ${className}`}>
                <svg viewBox="0 0 460 170" className="w-full h-auto">
                    <SharedDefs />
                    {/* Benzene Ring */}
                    <polygon points="100,50 140,25 180,50 180,100 140,125 100,100" fill="rgba(56,189,248,0.06)" stroke="#38bdf8" strokeWidth="2" />
                    <circle cx="140" cy="75" r="22" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4,4" />
                    <text x="140" y="80" fill="#7dd3fc" fontSize="11" fontWeight="bold" textAnchor="middle">C₆H₅</text>

                    {/* Bond to Carbonyl Carbon */}
                    <line x1="180" y1="75" x2="250" y2="75" stroke="#94a3b8" strokeWidth="3" />
                    <circle cx="270" cy="75" r="20" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
                    <text x="270" y="81" fill="#ffffff" fontSize="14" fontWeight="bold" textAnchor="middle">C</text>
                    <text x="270" y="112" fill="#38bdf8" fontSize="9" fontWeight="bold" textAnchor="middle">sp² (δ+)</text>

                    {/* Double bond to O */}
                    <line x1="265" y1="55" x2="265" y2="18" stroke="#f43f5e" strokeWidth="2.5" />
                    <line x1="275" y1="55" x2="275" y2="18" stroke="#38bdf8" strokeWidth="2.5" />
                    <circle cx="270" cy="12" r="16" fill="#0f172a" stroke="#f43f5e" strokeWidth="2" />
                    <text x="270" y="17" fill="#f43f5e" fontSize="13" fontWeight="bold" textAnchor="middle">O</text>

                    {/* Single bond to CH3 */}
                    <line x1="290" y1="75" x2="350" y2="75" stroke="#94a3b8" strokeWidth="3" />
                    <circle cx="375" cy="75" r="20" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
                    <text x="375" y="80" fill="#ffffff" fontSize="12" fontWeight="bold" textAnchor="middle">CH₃</text>
                    <text x="375" y="112" fill="#7dd3fc" fontSize="9" fontWeight="bold" textAnchor="middle">sp³ (Iodoform +)</text>
                </svg>
            </div>
        );
    }

    if (id === 'benzophenone') {
        return (
            <div className={`w-full overflow-hidden rounded-2xl border border-sky-500/20 bg-[#0d1117] p-4 ${className}`}>
                <svg viewBox="0 0 500 170" className="w-full h-auto">
                    <SharedDefs />
                    {/* Left Benzene Ring */}
                    <polygon points="70,50 110,25 150,50 150,100 110,125 70,100" fill="rgba(56,189,248,0.06)" stroke="#38bdf8" strokeWidth="2" />
                    <circle cx="110" cy="75" r="22" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4,4" />
                    <text x="110" y="80" fill="#7dd3fc" fontSize="10.5" fontWeight="bold" textAnchor="middle">C₆H₅ (1)</text>

                    {/* Bond to Central Carbonyl Carbon */}
                    <line x1="150" y1="75" x2="225" y2="75" stroke="#94a3b8" strokeWidth="3" />
                    <circle cx="245" cy="75" r="20" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
                    <text x="245" y="81" fill="#ffffff" fontSize="14" fontWeight="bold" textAnchor="middle">C</text>

                    {/* Double bond to O */}
                    <line x1="240" y1="55" x2="240" y2="18" stroke="#f43f5e" strokeWidth="2.5" />
                    <line x1="250" y1="55" x2="250" y2="18" stroke="#38bdf8" strokeWidth="2.5" />
                    <circle cx="245" cy="12" r="16" fill="#0f172a" stroke="#f43f5e" strokeWidth="2" />
                    <text x="245" y="17" fill="#f43f5e" fontSize="13" fontWeight="bold" textAnchor="middle">O</text>

                    {/* Bond to Right Benzene Ring */}
                    <line x1="265" y1="75" x2="340" y2="75" stroke="#94a3b8" strokeWidth="3" />
                    <polygon points="340,50 380,25 420,50 420,100 380,125 340,100" fill="rgba(56,189,248,0.06)" stroke="#38bdf8" strokeWidth="2" />
                    <circle cx="380" cy="75" r="22" fill="none" stroke="#38bdf8" strokeWidth="1.5" strokeDasharray="4,4" />
                    <text x="380" y="80" fill="#7dd3fc" fontSize="10.5" fontWeight="bold" textAnchor="middle">C₆H₅ (2)</text>

                    <rect x="80" y="138" width="340" height="24" rx="6" fill="rgba(255,255,255,0.03)" stroke="rgba(255,255,255,0.06)" />
                    <text x="250" y="154" fill="#94a3b8" fontSize="9" fontWeight="bold" textAnchor="middle">
                        Steric Hindrance from 2 Bulky Phenyl Rings prevents addition of NaHSO₃
                    </text>
                </svg>
            </div>
        );
    }

    if (id === 'acrolein') {
        return (
            <div className={`w-full overflow-hidden rounded-2xl border border-sky-500/20 bg-[#0d1117] p-4 ${className}`}>
                <svg viewBox="0 0 460 170" className="w-full h-auto">
                    <SharedDefs />
                    {/* C3 (CH2) */}
                    <circle cx="100" cy="90" r="20" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
                    <text x="100" y="96" fill="#ffffff" fontSize="13" fontWeight="bold" textAnchor="middle">C₃ (CH₂)</text>
                    <text x="100" y="125" fill="#7dd3fc" fontSize="9" fontWeight="bold" textAnchor="middle">sp²</text>

                    {/* Double bond C3=C2 */}
                    <line x1="120" y1="84" x2="190" y2="84" stroke="#38bdf8" strokeWidth="2.5" />
                    <line x1="120" y1="94" x2="190" y2="94" stroke="#2dd4bf" strokeWidth="2.5" />
                    <text x="155" y="74" fill="#38bdf8" fontSize="8.5" textAnchor="middle">C=C Double Bond</text>

                    {/* C2 (CH) */}
                    <circle cx="210" cy="90" r="20" fill="#0f172a" stroke="#38bdf8" strokeWidth="2" />
                    <text x="210" y="96" fill="#ffffff" fontSize="13" fontWeight="bold" textAnchor="middle">C₂ (CH)</text>
                    <text x="210" y="125" fill="#7dd3fc" fontSize="9" fontWeight="bold" textAnchor="middle">sp² (α)</text>

                    {/* Single bond C2-C1 */}
                    <line x1="230" y1="90" x2="300" y2="90" stroke="#94a3b8" strokeWidth="3" />
                    <text x="265" y="82" fill="#94a3b8" fontSize="8.5" textAnchor="middle">sp²-sp² σ</text>

                    {/* C1 (CHO) */}
                    <circle cx="320" cy="90" r="20" fill="#0f172a" stroke="#38bdf8" strokeWidth="2.5" />
                    <text x="320" y="96" fill="#ffffff" fontSize="14" fontWeight="bold" textAnchor="middle">C₁</text>
                    <text x="320" y="125" fill="#38bdf8" fontSize="9" fontWeight="bold" textAnchor="middle">sp² (C=O)</text>

                    {/* Double bond to O */}
                    <line x1="332" y1="78" x2="385" y2="40" stroke="#f43f5e" strokeWidth="2.5" />
                    <line x1="338" y1="88" x2="391" y2="50" stroke="#38bdf8" strokeWidth="2.5" />
                    <circle cx="400" cy="35" r="18" fill="#0f172a" stroke="#f43f5e" strokeWidth="2" />
                    <text x="400" y="41" fill="#f43f5e" fontSize="14" fontWeight="bold" textAnchor="middle">O</text>

                    {/* Single bond to H */}
                    <line x1="332" y1="102" x2="385" y2="135" stroke="#94a3b8" strokeWidth="2" />
                    <circle cx="395" cy="142" r="15" fill="#0f172a" stroke="#94a3b8" strokeWidth="1.5" />
                    <text x="395" y="147" fill="#cbd5e1" fontSize="11" fontWeight="bold" textAnchor="middle">H</text>
                </svg>
            </div>
        );
    }
'''

code = code.replace("    // Universal compound fallback", additional_structures + "\n    // Universal compound fallback")

with open(file_path, 'w', encoding='utf-8') as f:
    f.write(code)

print("Added all 7 molecular structures to OrganicDiagramEngine.jsx successfully!")
