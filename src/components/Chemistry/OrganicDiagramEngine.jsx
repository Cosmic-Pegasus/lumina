import React from 'react';

/* ─────────────────────────────────────────
   ORGANIC DIAGRAM ENGINE — Clean, Readable Chemistry Diagrams
   Textbook-quality SVG diagrams for CBSE Class 12
   ───────────────────────────────────────── */

/* Shared SVG definitions */
const Defs = () => (
    <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 2 L 8 5 L 0 8 z" fill="#64748b" />
        </marker>
        <marker id="arr-teal" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 2 L 8 5 L 0 8 z" fill="#2dd4bf" />
        </marker>
        <marker id="arr-rose" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 2 L 8 5 L 0 8 z" fill="#f43f5e" />
        </marker>
        <marker id="arr-sky" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 2 L 8 5 L 0 8 z" fill="#38bdf8" />
        </marker>
        <marker id="arr-amber" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 2 L 8 5 L 0 8 z" fill="#fbbf24" />
        </marker>
        <marker id="arr-purple" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M 0 2 L 8 5 L 0 8 z" fill="#a78bfa" />
        </marker>
        <linearGradient id="silver-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#e2e8f0" />
            <stop offset="100%" stopColor="#94a3b8" />
        </linearGradient>
        <linearGradient id="copper-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ef4444" />
            <stop offset="100%" stopColor="#991b1b" />
        </linearGradient>
        <linearGradient id="yellow-fill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fef08a" />
            <stop offset="100%" stopColor="#ca8a04" />
        </linearGradient>
    </defs>
);

/* Helper: Atom circle with label */
const AtomNode = ({ cx, cy, r = 18, label, color = '#94a3b8', textColor, sub, fontSize = 14 }) => (
    <g>
        <circle cx={cx} cy={cy} r={r} fill="rgba(255,255,255,0.03)" stroke={color} strokeWidth="1.5" />
        <text x={cx} y={cy + 5} fill={textColor || color} fontSize={fontSize} fontWeight="600" textAnchor="middle" fontFamily="system-ui">{label}</text>
        {sub && <text x={cx} y={cy + r + 13} fill="rgba(255,255,255,0.4)" fontSize="9" textAnchor="middle" fontFamily="system-ui">{sub}</text>}
    </g>
);

/* Helper: Bond line */
const Bond = ({ x1, y1, x2, y2, color = '#475569', width = 2, dashed = false }) => (
    <line x1={x1} y1={y1} x2={x2} y2={y2} stroke={color} strokeWidth={width} strokeLinecap="round"
        {...(dashed ? { strokeDasharray: '4,3' } : {})} />
);

/* ─────────────────────────────────────────
   DIAGRAM 1: Carbonyl Electronic Structure
   ───────────────────────────────────────── */
const CarbonylGeometry = () => (
    <svg viewBox="0 0 520 180" className="w-full h-auto">
        <Defs />
        {/* Angle guide */}
        <path d="M 180 40 L 240 90 L 180 140" fill="none" stroke="rgba(255,255,255,0.06)" strokeDasharray="4,3" strokeWidth="1" />
        <path d="M 215 75 A 20 20 0 0 0 215 105" fill="none" stroke="#38bdf8" strokeWidth="1" opacity="0.6" />
        <text x="202" y="93" fill="#38bdf8" fontSize="9" fontFamily="system-ui" opacity="0.7">120°</text>

        {/* R1 — C — R2 bonds */}
        <Bond x1={240} y1={90} x2={165} y2={40} />
        <Bond x1={240} y1={90} x2={165} y2={140} />
        <AtomNode cx={150} cy={35} r={16} label="R₁" color="#64748b" textColor="#94a3b8" fontSize={12} />
        <AtomNode cx={150} cy={145} r={16} label="R₂" color="#64748b" textColor="#94a3b8" fontSize={12} />

        {/* Central Carbon */}
        <AtomNode cx={240} cy={90} r={20} label="C" color="#38bdf8" textColor="#e0f2fe" sub="sp² • δ+" />

        {/* C=O Double bond (σ + π) */}
        <Bond x1={260} y1={85} x2={340} y2={85} color="#38bdf8" width={2} />
        <Bond x1={260} y1={95} x2={340} y2={95} color="#fb7185" width={1.5} />
        <text x={300} y={78} fill="rgba(255,255,255,0.35)" fontSize="8" textAnchor="middle" fontFamily="system-ui">σ</text>
        <text x={300} y={110} fill="rgba(251,113,133,0.5)" fontSize="8" textAnchor="middle" fontFamily="system-ui">π</text>

        {/* Oxygen */}
        <AtomNode cx={360} cy={90} r={20} label="O" color="#f43f5e" textColor="#fda4af" sub="sp² • δ−" />
        {/* Lone pairs */}
        <circle cx={378} cy={80} r="2" fill="#fb7185" opacity="0.5" />
        <circle cx={383} cy={86} r="2" fill="#fb7185" opacity="0.5" />
        <circle cx={378} cy={100} r="2" fill="#fb7185" opacity="0.5" />
        <circle cx={383} cy={94} r="2" fill="#fb7185" opacity="0.5" />

        {/* Dipole arrow */}
        <line x1={240} y1={145} x2={360} y2={145} stroke="#fbbf24" strokeWidth="1.5" markerEnd="url(#arr-amber)" opacity="0.7" />
        <line x1={240} y1={141} x2={240} y2={149} stroke="#fbbf24" strokeWidth="1.5" opacity="0.7" />
        <text x={300} y={165} fill="rgba(251,191,36,0.6)" fontSize="9" textAnchor="middle" fontFamily="system-ui">Net Dipole Moment</text>

        {/* Info */}
        <g transform="translate(410, 35)">
            <text x={0} y={0} fill="rgba(255,255,255,0.3)" fontSize="9" fontWeight="600" fontFamily="system-ui">Key Points</text>
            <text x={0} y={18} fill="rgba(255,255,255,0.25)" fontSize="8.5" fontFamily="system-ui">• Trigonal planar</text>
            <text x={0} y={33} fill="rgba(255,255,255,0.25)" fontSize="8.5" fontFamily="system-ui">• Bond angles 120°</text>
            <text x={0} y={48} fill="rgba(255,255,255,0.25)" fontSize="8.5" fontFamily="system-ui">• C is electrophilic</text>
            <text x={0} y={63} fill="rgba(255,255,255,0.25)" fontSize="8.5" fontFamily="system-ui">• Polar C=O bond</text>
        </g>
    </svg>
);

/* ─────────────────────────────────────────
   DIAGRAM 2: Nucleophilic Addition Mechanism
   ───────────────────────────────────────── */
const NucleophilicAddition = () => (
    <svg viewBox="0 0 560 170" className="w-full h-auto">
        <Defs />
        {/* Step 1 */}
        <g transform="translate(10,10)">
            <rect x={0} y={0} width={160} height={130} rx={12} fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
            <text x={12} y={20} fill="rgba(56,189,248,0.6)" fontSize="9" fontWeight="600" fontFamily="system-ui">Step 1: Nucleophilic Attack</text>

            <AtomNode cx={40} cy={55} r={14} label="Nu⁻" color="#34d399" textColor="#6ee7b7" fontSize={10} />
            <path d="M 56 60 Q 78 72 88 82" fill="none" stroke="#a78bfa" strokeWidth="1.5" markerEnd="url(#arr-purple)" />
            <text x={78} y={62} fill="rgba(167,139,250,0.6)" fontSize="8" fontFamily="system-ui">107°</text>

            <AtomNode cx={100} cy={88} r={14} label="C" color="#38bdf8" textColor="#e0f2fe" fontSize={12} />
            <text x={100} y={118} fill="rgba(255,255,255,0.3)" fontSize="8" textAnchor="middle" fontFamily="system-ui">sp² planar</text>

            <Bond x1={114} y1={82} x2={140} y2={82} color="#38bdf8" width={1.5} />
            <Bond x1={114} y1={92} x2={140} y2={92} color="#fb7185" width={1.5} />
            <AtomNode cx={148} cy={87} r={10} label="O" color="#f43f5e" textColor="#fda4af" fontSize={10} />
        </g>

        {/* Arrow 1→2 */}
        <line x1={178} y1={80} x2={198} y2={80} stroke="#475569" strokeWidth="1.5" markerEnd="url(#arr)" />
        <text x={188} y={70} fill="rgba(255,255,255,0.25)" fontSize="7.5" textAnchor="middle" fontFamily="system-ui">Slow</text>

        {/* Step 2 */}
        <g transform="translate(205,10)">
            <rect x={0} y={0} width={150} height={130} rx={12} fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.06)" strokeWidth="1" />
            <text x={12} y={20} fill="rgba(167,139,250,0.6)" fontSize="9" fontWeight="600" fontFamily="system-ui">Step 2: Tetrahedral</text>

            <AtomNode cx={75} cy={78} r={14} label="C" color="#38bdf8" textColor="#e0f2fe" fontSize={12} />
            <text x={75} y={118} fill="rgba(255,255,255,0.3)" fontSize="8" textAnchor="middle" fontFamily="system-ui">sp³ tetrahedral</text>

            <Bond x1={75} y1={64} x2={75} y2={42} color="#fb7185" />
            <AtomNode cx={75} cy={35} r={10} label="O⁻" color="#f43f5e" textColor="#fda4af" fontSize={9} />

            <Bond x1={61} y1={78} x2={35} y2={78} color="#34d399" />
            <AtomNode cx={27} cy={78} r={10} label="Nu" color="#34d399" textColor="#6ee7b7" fontSize={9} />

            <Bond x1={88} y1={72} x2={115} y2={58} />
            <Bond x1={88} y1={86} x2={115} y2={100} />
            <text x={122} y={61} fill="rgba(255,255,255,0.3)" fontSize="9" fontFamily="system-ui">R₁</text>
            <text x={122} y={103} fill="rgba(255,255,255,0.3)" fontSize="9" fontFamily="system-ui">R₂</text>
        </g>

        {/* Arrow 2→3 */}
        <line x1={362} y1={80} x2={382} y2={80} stroke="#475569" strokeWidth="1.5" markerEnd="url(#arr)" />
        <text x={372} y={68} fill="rgba(52,211,153,0.5)" fontSize="7.5" textAnchor="middle" fontFamily="system-ui">+H⁺</text>

        {/* Step 3 */}
        <g transform="translate(390,10)">
            <rect x={0} y={0} width={155} height={130} rx={12} fill="rgba(255,255,255,0.02)" stroke="rgba(52,211,153,0.15)" strokeWidth="1" />
            <text x={12} y={20} fill="rgba(52,211,153,0.6)" fontSize="9" fontWeight="600" fontFamily="system-ui">Product: Adduct</text>

            <AtomNode cx={70} cy={78} r={14} label="C" color="#34d399" textColor="#a7f3d0" fontSize={12} />
            <Bond x1={70} y1={64} x2={70} y2={42} color="#fb7185" />
            <AtomNode cx={70} cy={35} r={10} label="OH" color="#f43f5e" textColor="#fda4af" fontSize={9} />
            <Bond x1={56} y1={78} x2={32} y2={78} color="#34d399" />
            <text x={22} y={81} fill="rgba(52,211,153,0.6)" fontSize="9" fontFamily="system-ui">Nu</text>
            <text x={70} y={118} fill="rgba(52,211,153,0.4)" fontSize="8" textAnchor="middle" fontFamily="system-ui">Stable adduct</text>
        </g>
    </svg>
);

/* ─────────────────────────────────────────
   DIAGRAM 3: Aldol Condensation Pathway
   ───────────────────────────────────────── */
const AldolPathway = () => (
    <svg viewBox="0 0 560 155" className="w-full h-auto">
        <Defs />
        {/* Step 1 */}
        <g transform="translate(10,10)">
            <rect x={0} y={0} width={170} height={120} rx={12} fill="rgba(255,255,255,0.02)" stroke="rgba(251,191,36,0.12)" />
            <text x={12} y={20} fill="rgba(251,191,36,0.6)" fontSize="9" fontWeight="600" fontFamily="system-ui">1. Enolate Formation</text>
            <text x={12} y={45} fill="rgba(255,255,255,0.5)" fontSize="10" fontFamily="system-ui">OH⁻ + H—CH₂—CHO</text>
            <line x1={12} y1={58} x2={50} y2={58} stroke="#fbbf24" strokeWidth="1" markerEnd="url(#arr-amber)" opacity="0.6" />
            <text x={30} y={53} fill="rgba(251,191,36,0.5)" fontSize="7.5" fontFamily="system-ui">−H₂O</text>
            <rect x={12} y={68} width={146} height={38} rx={6} fill="rgba(251,191,36,0.04)" stroke="rgba(251,191,36,0.12)" />
            <text x={85} y={85} fill="rgba(255,255,255,0.6)" fontSize="10" textAnchor="middle" fontFamily="monospace">⁻CH₂CHO ↔ CH₂=CHO⁻</text>
            <text x={85} y={100} fill="rgba(251,191,36,0.4)" fontSize="8" textAnchor="middle" fontFamily="system-ui">Resonance-stabilized</text>
        </g>

        {/* Arrow */}
        <line x1={188} y1={75} x2={208} y2={75} stroke="#475569" strokeWidth="1.5" markerEnd="url(#arr)" />
        <text x={198} y={63} fill="rgba(255,255,255,0.25)" fontSize="7.5" textAnchor="middle" fontFamily="system-ui">+CH₃CHO</text>

        {/* Step 2 */}
        <g transform="translate(215,10)">
            <rect x={0} y={0} width={155} height={120} rx={12} fill="rgba(255,255,255,0.02)" stroke="rgba(56,189,248,0.12)" />
            <text x={12} y={20} fill="rgba(56,189,248,0.6)" fontSize="9" fontWeight="600" fontFamily="system-ui">2. β-Hydroxy Aldol</text>
            <text x={12} y={45} fill="rgba(56,189,248,0.5)" fontSize="9" fontFamily="system-ui">3-Hydroxybutanal</text>
            <rect x={12} y={55} width={130} height={30} rx={6} fill="rgba(56,189,248,0.04)" stroke="rgba(56,189,248,0.12)" />
            <text x={77} y={74} fill="rgba(255,255,255,0.6)" fontSize="10" textAnchor="middle" fontFamily="monospace">CH₃CH(OH)CH₂CHO</text>
            <text x={12} y={105} fill="rgba(255,255,255,0.25)" fontSize="8" fontFamily="system-ui">Contains —OH and —CHO</text>
        </g>

        {/* Arrow */}
        <line x1={378} y1={75} x2={398} y2={75} stroke="#475569" strokeWidth="1.5" markerEnd="url(#arr)" />
        <text x={388} y={63} fill="rgba(244,63,94,0.5)" fontSize="7.5" textAnchor="middle" fontFamily="system-ui">Δ, −H₂O</text>

        {/* Step 3 */}
        <g transform="translate(405,10)">
            <rect x={0} y={0} width={145} height={120} rx={12} fill="rgba(255,255,255,0.02)" stroke="rgba(52,211,153,0.12)" />
            <text x={12} y={20} fill="rgba(52,211,153,0.6)" fontSize="9" fontWeight="600" fontFamily="system-ui">3. α,β-Unsaturated</text>
            <text x={12} y={45} fill="rgba(52,211,153,0.5)" fontSize="9" fontFamily="system-ui">Crotonaldehyde</text>
            <rect x={12} y={55} width={120} height={30} rx={6} fill="rgba(52,211,153,0.04)" stroke="rgba(52,211,153,0.12)" />
            <text x={72} y={74} fill="rgba(52,211,153,0.7)" fontSize="10" textAnchor="middle" fontFamily="monospace">CH₃CH=CH—CHO</text>
            <text x={12} y={105} fill="rgba(255,255,255,0.25)" fontSize="8" fontFamily="system-ui">Conjugated C=C—C=O</text>
        </g>
    </svg>
);

/* ─────────────────────────────────────────
   DIAGRAM 4: Cannizzaro Reaction
   ───────────────────────────────────────── */
const CannizzaroReaction = () => (
    <svg viewBox="0 0 560 155" className="w-full h-auto">
        <Defs />
        {/* Substrate */}
        <g transform="translate(10,15)">
            <rect x={0} y={0} width={140} height={110} rx={12} fill="rgba(255,255,255,0.02)" stroke="rgba(244,63,94,0.12)" />
            <text x={12} y={20} fill="rgba(244,63,94,0.6)" fontSize="9" fontWeight="600" fontFamily="system-ui">No α-Hydrogen</text>
            <text x={12} y={48} fill="rgba(255,255,255,0.5)" fontSize="11" fontWeight="500" fontFamily="system-ui">2 HCHO or 2 PhCHO</text>
            <text x={12} y={65} fill="rgba(255,255,255,0.25)" fontSize="8.5" fontFamily="system-ui">Cannot enolize</text>
            <rect x={12} y={78} width={115} height={22} rx={5} fill="rgba(244,63,94,0.04)" stroke="rgba(244,63,94,0.12)" />
            <text x={70} y={93} fill="rgba(244,63,94,0.5)" fontSize="9" textAnchor="middle" fontFamily="system-ui">+ 50% NaOH (conc.)</text>
        </g>

        {/* Mechanism arrow */}
        <path d="M 155 70 Q 195 40 235 70" fill="none" stroke="#a78bfa" strokeWidth="1.5" markerEnd="url(#arr-purple)" opacity="0.6" />
        <text x={195} y={40} fill="rgba(167,139,250,0.5)" fontSize="8" textAnchor="middle" fontFamily="system-ui">H⁻ transfer</text>
        <text x={195} y={90} fill="rgba(167,139,250,0.35)" fontSize="8" textAnchor="middle" fontFamily="system-ui">Disproportionation</text>

        {/* Oxidation Product */}
        <g transform="translate(240,15)">
            <rect x={0} y={0} width={145} height={110} rx={12} fill="rgba(255,255,255,0.02)" stroke="rgba(56,189,248,0.12)" />
            <text x={12} y={20} fill="rgba(56,189,248,0.5)" fontSize="9" fontWeight="600" fontFamily="system-ui">Oxidized</text>
            <text x={12} y={48} fill="rgba(56,189,248,0.5)" fontSize="10" fontWeight="500" fontFamily="system-ui">Carboxylate Salt</text>
            <rect x={12} y={58} width={120} height={28} rx={5} fill="rgba(56,189,248,0.04)" stroke="rgba(56,189,248,0.12)" />
            <text x={72} y={76} fill="rgba(56,189,248,0.7)" fontSize="10" textAnchor="middle" fontFamily="monospace">HCOO⁻Na⁺</text>
            <text x={12} y={105} fill="rgba(255,255,255,0.25)" fontSize="8" fontFamily="system-ui">Carbonyl → acid salt</text>
        </g>

        {/* Reduction Product */}
        <g transform="translate(395,15)">
            <rect x={0} y={0} width={150} height={110} rx={12} fill="rgba(255,255,255,0.02)" stroke="rgba(52,211,153,0.12)" />
            <text x={12} y={20} fill="rgba(52,211,153,0.5)" fontSize="9" fontWeight="600" fontFamily="system-ui">Reduced</text>
            <text x={12} y={48} fill="rgba(52,211,153,0.5)" fontSize="10" fontWeight="500" fontFamily="system-ui">Primary Alcohol</text>
            <rect x={12} y={58} width={125} height={28} rx={5} fill="rgba(52,211,153,0.04)" stroke="rgba(52,211,153,0.12)" />
            <text x={74} y={76} fill="rgba(52,211,153,0.7)" fontSize="10" textAnchor="middle" fontFamily="monospace">CH₃OH / PhCH₂OH</text>
            <text x={12} y={105} fill="rgba(255,255,255,0.25)" fontSize="8" fontFamily="system-ui">Carbonyl → alcohol</text>
        </g>
    </svg>
);

/* ─────────────────────────────────────────
   DIAGRAM 5: Clemmensen vs Wolff-Kishner
   ───────────────────────────────────────── */
const DeoxygenationPaths = () => (
    <svg viewBox="0 0 520 150" className="w-full h-auto">
        <Defs />
        {/* Source */}
        <rect x={20} y={42} width={110} height={60} rx={10} fill="rgba(255,255,255,0.02)" stroke="rgba(56,189,248,0.15)" />
        <text x={75} y={65} fill="rgba(56,189,248,0.5)" fontSize="9" fontWeight="600" textAnchor="middle" fontFamily="system-ui">Carbonyl</text>
        <text x={75} y={85} fill="rgba(255,255,255,0.6)" fontSize="14" fontWeight="600" textAnchor="middle" fontFamily="monospace">{'>'}C=O</text>

        {/* Upper path: Clemmensen */}
        <path d="M 135 60 Q 210 20 295 30" fill="none" stroke="#f43f5e" strokeWidth="1.5" markerEnd="url(#arr-rose)" opacity="0.5" />
        <rect x={165} y={5} width={150} height={28} rx={6} fill="rgba(244,63,94,0.04)" stroke="rgba(244,63,94,0.12)" />
        <text x={240} y={18} fill="rgba(244,63,94,0.6)" fontSize="9" fontWeight="600" textAnchor="middle" fontFamily="system-ui">Clemmensen: Zn(Hg) / HCl</text>
        <text x={240} y={28} fill="rgba(255,255,255,0.25)" fontSize="7.5" textAnchor="middle" fontFamily="system-ui">Acidic — avoid acid-sensitive groups</text>

        {/* Lower path: Wolff-Kishner */}
        <path d="M 135 85 Q 210 125 295 115" fill="none" stroke="#38bdf8" strokeWidth="1.5" markerEnd="url(#arr-sky)" opacity="0.5" />
        <rect x={165} y={110} width={150} height={28} rx={6} fill="rgba(56,189,248,0.04)" stroke="rgba(56,189,248,0.12)" />
        <text x={240} y={123} fill="rgba(56,189,248,0.6)" fontSize="9" fontWeight="600" textAnchor="middle" fontFamily="system-ui">Wolff-Kishner: NH₂NH₂ / KOH</text>
        <text x={240} y={133} fill="rgba(255,255,255,0.25)" fontSize="7.5" textAnchor="middle" fontFamily="system-ui">Basic — avoid base-sensitive groups</text>

        {/* Target */}
        <rect x={340} y={42} width={155} height={60} rx={10} fill="rgba(52,211,153,0.04)" stroke="rgba(52,211,153,0.15)" />
        <text x={417} y={65} fill="rgba(52,211,153,0.5)" fontSize="9" fontWeight="600" textAnchor="middle" fontFamily="system-ui">Hydrocarbon</text>
        <text x={417} y={87} fill="rgba(52,211,153,0.7)" fontSize="14" fontWeight="600" textAnchor="middle" fontFamily="monospace">{'>'}CH₂</text>
    </svg>
);

/* ─────────────────────────────────────────
   DIAGRAM 6: Distinguishing Tests
   ───────────────────────────────────────── */
const TestTube = ({ x, title, titleColor, fillGrad, result, scope }) => (
    <g transform={`translate(${x}, 10)`}>
        <rect x={0} y={0} width={120} height={130} rx={10} fill="rgba(255,255,255,0.02)" stroke="rgba(255,255,255,0.06)" />
        <text x={60} y={18} fill={titleColor} fontSize="9.5" fontWeight="600" textAnchor="middle" fontFamily="system-ui">{title}</text>
        {/* Tube */}
        <path d={`M 48 28 L 48 90 A 12 12 0 0 0 72 90 L 72 28`} fill="none" stroke="rgba(255,255,255,0.15)" strokeWidth="1.5" />
        {/* Fill */}
        {fillGrad && <path d={`M 49 60 L 49 90 A 11 11 0 0 0 71 90 L 71 60 Z`} fill={`url(#${fillGrad})`} opacity="0.8" />}
        {/* Bubbles for NaHCO3 */}
        {title === 'NaHCO₃' && (
            <>
                <circle cx={56} cy={82} r={2.5} fill="#34d399" opacity="0.5" />
                <circle cx={64} cy={72} r={3} fill="#34d399" opacity="0.5" />
                <circle cx={58} cy={58} r={2} fill="#34d399" opacity="0.4" />
                <circle cx={65} cy={48} r={3.5} fill="#34d399" opacity="0.4" />
            </>
        )}
        <text x={60} y={112} fill="rgba(255,255,255,0.5)" fontSize="8" fontWeight="600" textAnchor="middle" fontFamily="system-ui">{result}</text>
        <text x={60} y={125} fill="rgba(255,255,255,0.3)" fontSize="7.5" textAnchor="middle" fontFamily="system-ui">{scope}</text>
    </g>
);

const DistinguishingTests = () => (
    <svg viewBox="0 0 540 150" className="w-full h-auto">
        <Defs />
        <TestTube x={15} title="Tollens'" titleColor="rgba(226,232,240,0.7)" fillGrad="silver-fill" result="Silver Mirror (Ag↓)" scope="All aldehydes (+)" />
        <TestTube x={145} title="Fehling's" titleColor="rgba(248,113,113,0.7)" fillGrad="copper-fill" result="Red Ppt (Cu₂O↓)" scope="PhCHO is NEGATIVE" />
        <TestTube x={275} title="Iodoform" titleColor="rgba(250,204,21,0.7)" fillGrad="yellow-fill" result="Yellow Ppt (CHI₃↓)" scope="CH₃CO— or CH₃CH(OH)—" />
        <TestTube x={405} title="NaHCO₃" titleColor="rgba(52,211,153,0.7)" result="Brisk CO₂ ↑" scope="R—COOH only" />
    </svg>
);

/* ─────────────────────────────────────────
   DIAGRAM 7: Carboxylate Resonance & Acidity
   ───────────────────────────────────────── */
const CarboxylicAcidity = () => (
    <svg viewBox="0 0 540 155" className="w-full h-auto">
        <Defs />
        {/* Resonance */}
        <g transform="translate(10,10)">
            <rect x={0} y={0} width={280} height={120} rx={12} fill="rgba(255,255,255,0.02)" stroke="rgba(52,211,153,0.1)" />
            <text x={140} y={20} fill="rgba(52,211,153,0.5)" fontSize="9" fontWeight="600" textAnchor="middle" fontFamily="system-ui">Carboxylate Anion Resonance</text>
            <text x={60} y={50} fill="rgba(255,255,255,0.5)" fontSize="10" fontFamily="monospace">R—C(=O)—O⁻</text>
            <text x={140} y={50} fill="rgba(52,211,153,0.5)" fontSize="13" fontWeight="600" textAnchor="middle">⟷</text>
            <text x={180} y={50} fill="rgba(255,255,255,0.5)" fontSize="10" fontFamily="monospace">R—C(—O⁻)=O</text>

            <rect x={25} y={65} width={230} height={40} rx={6} fill="rgba(52,211,153,0.03)" stroke="rgba(52,211,153,0.1)" strokeDasharray="4,3" />
            <text x={140} y={82} fill="rgba(52,211,153,0.6)" fontSize="10" fontWeight="600" textAnchor="middle" fontFamily="monospace">R—C(···O⁻½)₂</text>
            <text x={140} y={98} fill="rgba(255,255,255,0.25)" fontSize="8" textAnchor="middle" fontFamily="system-ui">Equal C—O bond lengths (1.27 Å)</text>
        </g>

        {/* Inductive Ladder */}
        <g transform="translate(305,10)">
            <rect x={0} y={0} width={220} height={120} rx={12} fill="rgba(255,255,255,0.02)" stroke="rgba(244,63,94,0.1)" />
            <text x={110} y={20} fill="rgba(244,63,94,0.5)" fontSize="9" fontWeight="600" textAnchor="middle" fontFamily="system-ui">Inductive Acidity Ranking</text>
            <text x={12} y={42} fill="rgba(251,191,36,0.5)" fontSize="8.5" fontWeight="600" fontFamily="system-ui">Acidity increases (Ka ↑, pKa ↓):</text>
            <text x={12} y={62} fill="rgba(255,255,255,0.45)" fontSize="9.5" fontFamily="monospace">—NO₂ {'>'} —CN {'>'} —F {'>'} —Cl {'>'} —Br</text>
            <text x={12} y={80} fill="rgba(255,255,255,0.3)" fontSize="9" fontFamily="monospace">{'>'} —Ph {'>'} —H {'>'} —CH₃ (+I weakens)</text>
            <rect x={12} y={92} width={195} height={20} rx={4} fill="rgba(244,63,94,0.03)" />
            <text x={110} y={106} fill="rgba(244,63,94,0.5)" fontSize="8" fontWeight="600" textAnchor="middle" fontFamily="monospace">CF₃COOH {'>'} CCl₃COOH {'>'} CH₃COOH</text>
        </g>
    </svg>
);

/* ─────────────────────────────────────────
   DIAGRAM 8: Generic Reaction Ribbon (Fallback)
   ───────────────────────────────────────── */
const ReactionRibbon = ({ block }) => {
    const rxn = block.reaction_table?.[0] || {};
    const substrate = rxn.substrate_id_or_formula || 'Substrate';
    const reagents = rxn.reagents_conditions || 'Reagents';
    const product = rxn.product_id_or_formula || 'Product';

    return (
        <svg viewBox="0 0 540 120" className="w-full h-auto">
            <Defs />
            {/* Substrate */}
            <rect x={20} y={20} width={140} height={55} rx={10} fill="rgba(255,255,255,0.02)" stroke="rgba(56,189,248,0.15)" />
            <text x={90} y={42} fill="rgba(56,189,248,0.4)" fontSize="8" fontWeight="600" textAnchor="middle" fontFamily="system-ui">SUBSTRATE</text>
            <text x={90} y={60} fill="rgba(255,255,255,0.6)" fontSize="11" fontWeight="500" textAnchor="middle" fontFamily="system-ui">
                {substrate.length > 22 ? substrate.slice(0, 20) + '…' : substrate}
            </text>

            {/* Arrow + Reagents */}
            <line x1={170} y1={48} x2={350} y2={48} stroke="#475569" strokeWidth="1.5" markerEnd="url(#arr)" />
            <rect x={210} y={28} width={110} height={18} rx={4} fill="rgba(45,212,191,0.04)" stroke="rgba(45,212,191,0.1)" />
            <text x={265} y={40} fill="rgba(45,212,191,0.6)" fontSize="8.5" fontWeight="500" textAnchor="middle" fontFamily="system-ui">
                {reagents.length > 20 ? reagents.slice(0, 18) + '…' : reagents}
            </text>

            {/* Product */}
            <rect x={365} y={20} width={150} height={55} rx={10} fill="rgba(52,211,153,0.03)" stroke="rgba(52,211,153,0.15)" />
            <text x={440} y={42} fill="rgba(52,211,153,0.4)" fontSize="8" fontWeight="600" textAnchor="middle" fontFamily="system-ui">PRODUCT</text>
            <text x={440} y={60} fill="rgba(52,211,153,0.7)" fontSize="11" fontWeight="500" textAnchor="middle" fontFamily="system-ui">
                {product.length > 22 ? product.slice(0, 20) + '…' : product}
            </text>

            {/* Note */}
            {rxn.note && (
                <text x={270} y={95} fill="rgba(255,255,255,0.2)" fontSize="8" textAnchor="middle" fontFamily="system-ui">
                    {rxn.note.length > 50 ? rxn.note.slice(0, 48) + '…' : rxn.note}
                </text>
            )}
        </svg>
    );
};

/* ─────────────────────────────────────────
   ROOT SELECTOR — Maps block to diagram
   ───────────────────────────────────────── */
const OrganicDiagramEngine = ({ block, card, className = '' }) => {
    const item = block || card;
    if (!item) return null;

    const id = item.block_id || item.id || '';
    const title = (item.block_title || item.title || '').toLowerCase();

    let Diagram = null;
    let label = '';

    if (id === 'AKCA-002' || id === 'AKCA-001' || id === 'AKCA-032' || title.includes('electronic structure')) {
        Diagram = <CarbonylGeometry />;
        label = 'Carbonyl Geometry & Polarization';
    } else if (['AKCA-008','AKCA-007','AKCA-009','AKCA-010','AKCA-011','AKCA-012','AKCA-033'].includes(id) || title.includes('nucleophilic addition')) {
        Diagram = <NucleophilicAddition />;
        label = 'Nucleophilic Addition Mechanism';
    } else if (id === 'AKCA-013' || id === 'AKCA-017' || title.includes('aldol')) {
        Diagram = <AldolPathway />;
        label = 'Aldol Condensation Pathway';
    } else if (id === 'AKCA-018' || title.includes('cannizzaro')) {
        Diagram = <CannizzaroReaction />;
        label = 'Cannizzaro Disproportionation';
    } else if (id === 'AKCA-015' || title.includes('reduction to hydrocarbons')) {
        Diagram = <DeoxygenationPaths />;
        label = 'Clemmensen vs Wolff-Kishner';
    } else if (id === 'AKCA-016' || id === 'AKCA-035' || title.includes('distinguishing') || title.includes('test')) {
        Diagram = <DistinguishingTests />;
        label = 'Chemical Distinguishing Tests';
    } else if (id === 'AKCA-019' || id === 'AKCA-020' || title.includes('acidity') || title.includes('inductive')) {
        Diagram = <CarboxylicAcidity />;
        label = 'Carboxylate Resonance & Acidity';
    } else {
        return null; // Don't render a generic fallback, TopicCard already renders reactions beautifully via ReactionBox
    }

    return (
        <div className={`rounded-xl border border-white/[0.06] bg-white/[0.015] overflow-hidden ${className}`}>
            <div className="px-4 py-2.5 border-b border-white/[0.04]">
                <p className="text-xs text-stone-500 font-medium">{label}</p>
            </div>
            <div className="p-3 sm:p-4">
                {Diagram}
            </div>
        </div>
    );
};

/* ─────────────────────────────────────────
   MOLECULAR STRUCTURE SVG — for Structure Lab
   ───────────────────────────────────────── */
export const MolecularStructureSVG = ({ structure, className = '' }) => {
    if (!structure) return null;
    const id = structure.structure_id;

    // If newly provided svg_raw exists, render it with theme-adapted styling
    if (structure.svg_raw) {
        return (
            <div className={`w-full rounded-2xl border border-white/[0.06] bg-slate-900/60 p-6 sm:p-8 flex flex-col items-center justify-center ${className}`}>
                <div 
                    className="w-full max-w-sm max-h-[280px] flex items-center justify-center [&_svg]:max-w-full [&_svg]:h-auto [&_line]:stroke-stone-200 [&_polyline]:stroke-stone-200 [&_text[fill='#0F172A']]:fill-stone-200"
                    dangerouslySetInnerHTML={{ __html: structure.svg_raw }} 
                />
            </div>
        );
    }

    const Wrap = ({ children, vb = "0 0 460 160" }) => (
        <div className={`w-full rounded-xl border border-white/[0.06] bg-white/[0.015] overflow-hidden p-4 ${className}`}>
            <svg viewBox={vb} className="w-full h-auto">{children}</svg>
        </div>
    );

    if (id === 'ethanal') return (
        <Wrap>
            <Defs />
            <AtomNode cx={120} cy={85} r={18} label="C₁" color="#64748b" textColor="#94a3b8" sub="sp³ methyl" />
            <Bond x1={138} y1={85} x2={218} y2={85} />
            <text x={178} y={78} fill="rgba(255,255,255,0.25)" fontSize="8" textAnchor="middle" fontFamily="system-ui">σ bond</text>
            <AtomNode cx={238} cy={85} r={20} label="C₂" color="#38bdf8" textColor="#e0f2fe" sub="sp² δ+" />
            <Bond x1={254} y1={73} x2={318} y2={35} color="#38bdf8" />
            <Bond x1={258} y1={82} x2={322} y2={44} color="#fb7185" width={1.5} />
            <AtomNode cx={335} cy={30} r={18} label="O" color="#f43f5e" textColor="#fda4af" sub="sp² δ−" />
            <Bond x1={252} y1={100} x2={318} y2={132} />
            <AtomNode cx={330} cy={138} r={14} label="H" color="#64748b" textColor="#94a3b8" fontSize={12} />
        </Wrap>
    );

    if (id === 'propanone') return (
        <Wrap>
            <Defs />
            <AtomNode cx={100} cy={110} r={18} label="CH₃" color="#64748b" textColor="#94a3b8" sub="sp³" fontSize={11} />
            <Bond x1={118} y1={105} x2={210} y2={85} />
            <AtomNode cx={230} cy={80} r={20} label="C" color="#38bdf8" textColor="#e0f2fe" sub="sp² δ+" />
            <Bond x1={225} y1={60} x2={225} y2={25} color="#38bdf8" />
            <Bond x1={235} y1={60} x2={235} y2={25} color="#fb7185" width={1.5} />
            <AtomNode cx={230} cy={18} r={15} label="O" color="#f43f5e" textColor="#fda4af" fontSize={12} />
            <Bond x1={248} y1={85} x2={340} y2={105} />
            <AtomNode cx={360} cy={110} r={18} label="CH₃" color="#64748b" textColor="#94a3b8" sub="sp³" fontSize={11} />
        </Wrap>
    );

    if (id === 'formaldehyde') return (
        <Wrap>
            <Defs />
            <AtomNode cx={230} cy={90} r={22} label="C" color="#38bdf8" textColor="#e0f2fe" sub="Extreme electrophile" />
            <Bond x1={225} y1={68} x2={225} y2={30} color="#38bdf8" />
            <Bond x1={235} y1={68} x2={235} y2={30} color="#fb7185" width={1.5} />
            <AtomNode cx={230} cy={22} r={16} label="O" color="#f43f5e" textColor="#fda4af" />
            <Bond x1={212} y1={102} x2={155} y2={132} />
            <AtomNode cx={142} cy={138} r={14} label="H" color="#64748b" textColor="#94a3b8" fontSize={12} />
            <Bond x1={248} y1={102} x2={305} y2={132} />
            <AtomNode cx={318} cy={138} r={14} label="H" color="#64748b" textColor="#94a3b8" fontSize={12} />
        </Wrap>
    );

    if (id === 'benzaldehyde') return (
        <Wrap>
            <Defs />
            <polygon points="120,45 160,20 200,45 200,95 160,120 120,95" fill="rgba(56,189,248,0.03)" stroke="rgba(56,189,248,0.2)" strokeWidth="1.5" />
            <circle cx={160} cy={70} r={20} fill="none" stroke="rgba(56,189,248,0.15)" strokeWidth="1" strokeDasharray="4,3" />
            <text x={160} y={74} fill="rgba(56,189,248,0.5)" fontSize="10" fontWeight="500" textAnchor="middle" fontFamily="system-ui">C₆H₅</text>
            <Bond x1={200} y1={70} x2={268} y2={70} />
            <AtomNode cx={288} cy={70} r={18} label="C" color="#38bdf8" textColor="#e0f2fe" />
            <Bond x1={302} y1={58} x2={348} y2={30} color="#38bdf8" />
            <Bond x1={306} y1={65} x2={352} y2={37} color="#fb7185" width={1.5} />
            <AtomNode cx={365} cy={25} r={16} label="O" color="#f43f5e" textColor="#fda4af" />
            <Bond x1={302} y1={83} x2={350} y2={112} />
            <AtomNode cx={362} cy={118} r={14} label="H" color="#64748b" textColor="#94a3b8" fontSize={12} />
        </Wrap>
    );

    if (id === 'acetophenone') return (
        <Wrap>
            <Defs />
            <polygon points="100,45 140,20 180,45 180,95 140,120 100,95" fill="rgba(56,189,248,0.03)" stroke="rgba(56,189,248,0.2)" strokeWidth="1.5" />
            <circle cx={140} cy={70} r={20} fill="none" stroke="rgba(56,189,248,0.15)" strokeWidth="1" strokeDasharray="4,3" />
            <text x={140} y={74} fill="rgba(56,189,248,0.5)" fontSize="10" fontWeight="500" textAnchor="middle" fontFamily="system-ui">C₆H₅</text>
            <Bond x1={180} y1={70} x2={248} y2={70} />
            <AtomNode cx={268} cy={70} r={18} label="C" color="#38bdf8" textColor="#e0f2fe" />
            <Bond x1={263} y1={52} x2={263} y2={18} color="#38bdf8" />
            <Bond x1={273} y1={52} x2={273} y2={18} color="#fb7185" width={1.5} />
            <AtomNode cx={268} cy={12} r={13} label="O" color="#f43f5e" textColor="#fda4af" fontSize={11} />
            <Bond x1={286} y1={70} x2={348} y2={70} />
            <AtomNode cx={370} cy={70} r={18} label="CH₃" color="#64748b" textColor="#94a3b8" fontSize={11} />
        </Wrap>
    );

    if (id === 'benzophenone') return (
        <Wrap vb="0 0 500 160">
            <Defs />
            <polygon points="70,45 110,20 150,45 150,95 110,120 70,95" fill="rgba(56,189,248,0.03)" stroke="rgba(56,189,248,0.2)" strokeWidth="1.5" />
            <circle cx={110} cy={70} r={20} fill="none" stroke="rgba(56,189,248,0.15)" strokeWidth="1" strokeDasharray="4,3" />
            <text x={110} y={74} fill="rgba(56,189,248,0.5)" fontSize="10" fontWeight="500" textAnchor="middle" fontFamily="system-ui">C₆H₅</text>
            <Bond x1={150} y1={70} x2={223} y2={70} />
            <AtomNode cx={243} cy={70} r={18} label="C" color="#38bdf8" textColor="#e0f2fe" />
            <Bond x1={238} y1={52} x2={238} y2={18} color="#38bdf8" />
            <Bond x1={248} y1={52} x2={248} y2={18} color="#fb7185" width={1.5} />
            <AtomNode cx={243} cy={12} r={13} label="O" color="#f43f5e" textColor="#fda4af" fontSize={11} />
            <Bond x1={261} y1={70} x2={335} y2={70} />
            <polygon points="335,45 375,20 415,45 415,95 375,120 335,95" fill="rgba(56,189,248,0.03)" stroke="rgba(56,189,248,0.2)" strokeWidth="1.5" />
            <circle cx={375} cy={70} r={20} fill="none" stroke="rgba(56,189,248,0.15)" strokeWidth="1" strokeDasharray="4,3" />
            <text x={375} y={74} fill="rgba(56,189,248,0.5)" fontSize="10" fontWeight="500" textAnchor="middle" fontFamily="system-ui">C₆H₅</text>
        </Wrap>
    );

    if (id === 'acrolein') return (
        <Wrap>
            <Defs />
            <AtomNode cx={100} cy={85} r={18} label="CH₂" color="#64748b" textColor="#94a3b8" sub="C₃" fontSize={11} />
            <Bond x1={118} y1={80} x2={188} y2={80} color="#38bdf8" />
            <Bond x1={118} y1={90} x2={188} y2={90} color="#2dd4bf" width={1.5} />
            <AtomNode cx={208} cy={85} r={18} label="CH" color="#64748b" textColor="#94a3b8" sub="C₂" fontSize={12} />
            <Bond x1={226} y1={85} x2={298} y2={85} />
            <AtomNode cx={318} cy={85} r={18} label="C₁" color="#38bdf8" textColor="#e0f2fe" />
            <Bond x1={330} y1={73} x2={382} y2={35} color="#38bdf8" />
            <Bond x1={335} y1={82} x2={387} y2={44} color="#fb7185" width={1.5} />
            <AtomNode cx={398} cy={30} r={16} label="O" color="#f43f5e" textColor="#fda4af" />
            <Bond x1={332} y1={98} x2={380} y2={130} />
            <AtomNode cx={392} cy={136} r={13} label="H" color="#64748b" textColor="#94a3b8" fontSize={11} />
        </Wrap>
    );

    // Fallback
    return (
        <div className={`w-full rounded-xl border border-white/[0.06] bg-white/[0.015] p-6 text-center ${className}`}>
            <code className="text-lg font-mono text-teal-300/70">{structure.smiles || structure.iupac_name}</code>
            <p className="text-xs text-stone-500 mt-2">{structure.significance}</p>
        </div>
    );
};

export default OrganicDiagramEngine;
