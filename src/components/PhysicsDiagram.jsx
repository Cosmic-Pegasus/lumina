import React, { useState } from 'react';
import { Sun, Moon, CheckCircle2, Maximize2, Compass } from 'lucide-react';

const PhysicsDiagram = ({
    diagramId,
    imagePath,
    instruction,
    svg,
    caption,
    requiredLabels = []
}) => {
    // Theme for inline SVG: 'light' (clean white board paper) or 'dark' (blueprint inverted)
    const [theme, setTheme] = useState('light');

    // Define colors for the dark neon technical blueprint look (legacy diagrams)
    const colors = {
        bg: '#060810',
        axis: 'rgba(255, 255, 255, 0.16)',
        posCharge: '#ef4444', // Red
        negCharge: '#3b82f6', // Blue
        text: '#94a3b8',      // Slate-400
        pVector: '#10b981',   // Emerald (dipole moment)
        ePlus: '#38bdf8',     // Sky blue vector
        eMinus: '#f97316',    // Orange vector
    };

    // 1. Direct SVG rendering (from the new derivation JSON structure)
    if (svg) {
        return (
            <div className="w-full rounded-2xl bg-[#070A12] border border-white/[0.08] overflow-hidden shadow-2xl space-y-0">
                {/* Schematic Bar */}
                <div className="px-4 py-2.5 bg-white/[0.03] border-b border-white/[0.06] flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-2 text-slate-300 font-semibold tracking-wide">
                        <Compass className="w-4 h-4 text-cyan-400" />
                        <span>Board Exam Vector Schematic</span>
                        {diagramId && (
                            <span className="px-2 py-0.5 rounded bg-white/[0.05] text-[10px] font-mono text-slate-400">
                                {diagramId}
                            </span>
                        )}
                    </div>

                    <div className="flex items-center gap-2">
                        {/* Light / Dark Canvas Toggle */}
                        <button
                            onClick={() => setTheme(prev => prev === 'light' ? 'dark' : 'light')}
                            className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.06] hover:bg-white/[0.1] text-[11px] font-medium text-slate-300 transition-colors"
                            title="Toggle between Crisp White Paper and Dark Blueprint view"
                        >
                            {theme === 'light' ? (
                                <>
                                    <Moon className="w-3.5 h-3.5 text-cyan-300" />
                                    <span>Dark Blueprint</span>
                                </>
                            ) : (
                                <>
                                    <Sun className="w-3.5 h-3.5 text-amber-300" />
                                    <span>Board Paper</span>
                                </>
                            )}
                        </button>
                    </div>
                </div>

                {/* SVG Canvas Container */}
                <div className={`w-full p-4 sm:p-6 flex flex-col items-center justify-center transition-colors duration-300 overflow-x-auto ${
                    theme === 'light'
                        ? 'bg-gradient-to-b from-white to-slate-50 text-slate-900'
                        : 'bg-[#04060C] text-white'
                }`}>
                    <div
                        className={`w-full max-w-2xl flex items-center justify-center [&_svg]:w-full [&_svg]:max-w-xl [&_svg]:h-auto [&_svg]:mx-auto [&_svg]:block ${
                            theme === 'dark' ? '[&_svg]:filter [&_svg]:invert-[0.92] [&_svg]:hue-rotate-180' : ''
                        }`}
                        dangerouslySetInnerHTML={{
                            __html: svg
                                .replace(/&#8407;/g, '&#8594;')
                                .replace(/&apos;/g, "'")
                        }}
                    />

                    {caption && (
                        <p className={`mt-3 text-xs font-medium text-center max-w-md ${
                            theme === 'light' ? 'text-slate-600' : 'text-slate-400'
                        }`}>
                            Figure: {caption}
                        </p>
                    )}
                </div>

                {/* CBSE Required Labels Checklist */}
                {requiredLabels && requiredLabels.length > 0 && (
                    <div className="px-5 py-3.5 bg-[#090D18] border-t border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                            <span>Mandatory CBSE Labels (1.0 Mark):</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                            {requiredLabels.map((lbl, idx) => (
                                <span
                                    key={idx}
                                    className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.08] text-[11px] font-mono font-medium text-slate-300 flex items-center gap-1"
                                >
                                    <span className="text-emerald-400 text-[10px]">✓</span>
                                    {lbl}
                                </span>
                            ))}
                        </div>
                    </div>
                )}
            </div>
        );
    }

    // 2. If an actual image exists, render it cleanly
    if (imagePath) {
        return (
            <div className="w-full bg-[#070A12] border border-white/[0.06] rounded-2xl p-4 flex flex-col items-center justify-center overflow-hidden shadow-2xl">
                <img
                    src={imagePath}
                    alt={instruction || "Derivation diagram"}
                    className="max-h-[380px] w-auto object-contain rounded-lg filter drop-shadow-md"
                    onError={(e) => {
                        e.target.style.display = 'none';
                    }}
                />
                {instruction && (
                    <p className="mt-3 text-xs text-slate-400 text-center max-w-lg leading-relaxed">
                        {instruction}
                    </p>
                )}
            </div>
        );
    }

    if (diagramId === 'DIAG_CH01_AXIAL') {
        return (
            <div className="w-full bg-[#070A12] border border-white/[0.06] rounded-2xl p-6 flex flex-col items-center justify-center overflow-x-auto shadow-2xl">
                <svg viewBox="0 0 800 300" className="w-full max-w-3xl min-w-[580px] h-auto drop-shadow-2xl">
                    <defs>
                        <marker id="arrow-green" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                            <path d="M 0 0 L 10 5 L 0 10 z" fill={colors.pVector} />
                        </marker>
                        <marker id="arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                            <path d="M 0 0 L 10 5 L 0 10 z" fill={colors.ePlus} />
                        </marker>
                        <marker id="arrow-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                            <path d="M 0 0 L 10 5 L 0 10 z" fill={colors.eMinus} />
                        </marker>
                        <marker id="arrow-white" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
                            <path d="M 0 0 L 10 5 L 0 10 z" fill="#ffffff" opacity="0.3" />
                        </marker>
                    </defs>

                    {/* Background Grid */}
                    <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.025)" strokeWidth="1"/>
                    </pattern>
                    <rect width="800" height="300" fill="url(#grid)" />

                    {/* Main Axis */}
                    <line x1="50" y1="200" x2="750" y2="200" stroke={colors.axis} strokeWidth="2" strokeDasharray="5,5" />

                    {/* Dipole Moment Vector (p) */}
                    <line x1="150" y1="120" x2="350" y2="120" stroke={colors.pVector} strokeWidth="3" markerEnd="url(#arrow-green)" />
                    <text x="250" y="110" fill={colors.pVector} fontSize="18" fontWeight="bold" textAnchor="middle" fontStyle="italic">p</text>

                    {/* Distances (a, a, r) */}
                    <line x1="150" y1="250" x2="250" y2="250" stroke="#fff" strokeOpacity="0.3" strokeWidth="1.5" />
                    <line x1="250" y1="250" x2="350" y2="250" stroke="#fff" strokeOpacity="0.3" strokeWidth="1.5" />
                    <line x1="150" y1="240" x2="150" y2="260" stroke="#fff" strokeOpacity="0.3" strokeWidth="1.5" />
                    <line x1="250" y1="240" x2="250" y2="260" stroke="#fff" strokeOpacity="0.3" strokeWidth="1.5" />
                    <line x1="350" y1="240" x2="350" y2="260" stroke="#fff" strokeOpacity="0.3" strokeWidth="1.5" />
                    <text x="200" y="275" fill={colors.text} fontSize="16" textAnchor="middle" fontStyle="italic">a</text>
                    <text x="300" y="275" fill={colors.text} fontSize="16" textAnchor="middle" fontStyle="italic">a</text>
                    
                    {/* r Distance */}
                    <line x1="250" y1="285" x2="650" y2="285" stroke="#fff" strokeOpacity="0.3" strokeWidth="1.5" markerEnd="url(#arrow-white)" />
                    <line x1="250" y1="275" x2="250" y2="295" stroke="#fff" strokeOpacity="0.3" strokeWidth="1.5" />
                    <line x1="650" y1="275" x2="650" y2="295" stroke="#fff" strokeOpacity="0.3" strokeWidth="1.5" />
                    <text x="450" y="310" fill={colors.text} fontSize="16" textAnchor="middle" fontStyle="italic">r</text>

                    {/* Center O */}
                    <circle cx="250" cy="200" r="4" fill="#ffffff" opacity="0.8" />
                    <text x="250" y="180" fill={colors.text} fontSize="16" textAnchor="middle">O</text>

                    {/* Negative Charge -q */}
                    <circle cx="150" cy="200" r="14" fill={colors.bg} stroke={colors.negCharge} strokeWidth="3" />
                    <text x="150" y="206" fill={colors.negCharge} fontSize="18" fontWeight="bold" textAnchor="middle">-q</text>

                    {/* Positive Charge +q */}
                    <circle cx="350" cy="200" r="14" fill={colors.bg} stroke={colors.posCharge} strokeWidth="3" />
                    <text x="350" y="206" fill={colors.posCharge} fontSize="18" fontWeight="bold" textAnchor="middle">+q</text>

                    {/* Observation Point P */}
                    <circle cx="650" cy="200" r="4" fill="#ffffff" />
                    <text x="650" y="180" fill="#ffffff" fontSize="18" textAnchor="middle" fontWeight="bold">P</text>

                    {/* Electric Field Vectors at P */}
                    <line x1="650" y1="200" x2="780" y2="200" stroke={colors.ePlus} strokeWidth="4" markerEnd="url(#arrow-blue)" />
                    <text x="715" y="190" fill={colors.ePlus} fontSize="18" fontWeight="bold" textAnchor="middle">E<tspan dy="5" fontSize="12">+</tspan></text>
                    
                    <line x1="650" y1="200" x2="560" y2="200" stroke={colors.eMinus} strokeWidth="4" markerEnd="url(#arrow-orange)" />
                    <text x="605" y="190" fill={colors.eMinus} fontSize="18" fontWeight="bold" textAnchor="middle">E<tspan dy="5" fontSize="12">-</tspan></text>
                </svg>
                <div className="mt-4 flex flex-wrap items-center justify-center gap-6 text-[11px] font-medium text-slate-400">
                    <div className="flex items-center gap-2"><span className="w-3 h-0.5 bg-sky-400 rounded"></span> E+ (from +q, repulsive)</div>
                    <div className="flex items-center gap-2"><span className="w-3 h-0.5 bg-orange-500 rounded"></span> E- (from -q, attractive)</div>
                    <div className="flex items-center gap-2"><span className="w-3 h-0.5 bg-emerald-500 rounded"></span> Dipole Moment p (-q to +q)</div>
                </div>
            </div>
        );
    }

    if (diagramId === 'DIAG_CH01_EQUATORIAL') {
        return (
            <div className="w-full bg-[#070A12] border border-white/[0.06] rounded-2xl p-6 flex flex-col items-center justify-center overflow-x-auto shadow-2xl">
                 <svg viewBox="0 0 600 400" className="w-full max-w-2xl min-w-[500px] h-auto drop-shadow-2xl">
                    <defs>
                        <marker id="arrow-blue" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                            <path d="M 0 0 L 10 5 L 0 10 z" fill={colors.ePlus} />
                        </marker>
                        <marker id="arrow-orange" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                            <path d="M 0 0 L 10 5 L 0 10 z" fill={colors.eMinus} />
                        </marker>
                        <marker id="arrow-net" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
                            <path d="M 0 0 L 10 5 L 0 10 z" fill="#ffffff" />
                        </marker>
                    </defs>

                    {/* Background Grid */}
                    <pattern id="grid2" width="40" height="40" patternUnits="userSpaceOnUse">
                        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(255,255,255,0.025)" strokeWidth="1"/>
                    </pattern>
                    <rect width="600" height="400" fill="url(#grid2)" />

                    {/* Axes */}
                    <line x1="100" y1="300" x2="500" y2="300" stroke={colors.axis} strokeWidth="2" strokeDasharray="5,5" />
                    <line x1="300" y1="50" x2="300" y2="350" stroke={colors.axis} strokeWidth="2" strokeDasharray="5,5" />

                    {/* Hypotenuse lines */}
                    <line x1="200" y1="300" x2="300" y2="100" stroke="#fff" strokeOpacity="0.2" strokeWidth="1" strokeDasharray="4,4" />
                    <line x1="400" y1="300" x2="300" y2="100" stroke="#fff" strokeOpacity="0.2" strokeWidth="1" strokeDasharray="4,4" />

                    {/* Distances */}
                    <text x="250" y="320" fill={colors.text} fontSize="14" fontStyle="italic" textAnchor="middle">a</text>
                    <text x="350" y="320" fill={colors.text} fontSize="14" fontStyle="italic" textAnchor="middle">a</text>
                    <text x="285" y="200" fill={colors.text} fontSize="14" fontStyle="italic" textAnchor="middle">r</text>

                    {/* Center O */}
                    <circle cx="300" cy="300" r="3" fill="#ffffff" opacity="0.8" />
                    
                    {/* Charges */}
                    <circle cx="200" cy="300" r="14" fill={colors.bg} stroke={colors.negCharge} strokeWidth="3" />
                    <text x="200" y="306" fill={colors.negCharge} fontSize="18" fontWeight="bold" textAnchor="middle">-q</text>

                    <circle cx="400" cy="300" r="14" fill={colors.bg} stroke={colors.posCharge} strokeWidth="3" />
                    <text x="400" y="306" fill={colors.posCharge} fontSize="18" fontWeight="bold" textAnchor="middle">+q</text>

                    {/* Point P */}
                    <circle cx="300" cy="100" r="4" fill="#ffffff" />
                    <text x="280" y="90" fill="#ffffff" fontSize="16" textAnchor="middle" fontWeight="bold">P</text>

                    {/* Vectors at P */}
                    <line x1="300" y1="100" x2="220" y2="40" stroke={colors.ePlus} strokeWidth="3" markerEnd="url(#arrow-blue)" />
                    <text x="200" y="35" fill={colors.ePlus} fontSize="16" fontWeight="bold" textAnchor="middle">E<tspan dy="5" fontSize="10">+</tspan></text>
                    
                    <line x1="300" y1="100" x2="220" y2="160" stroke={colors.eMinus} strokeWidth="3" markerEnd="url(#arrow-orange)" />
                    <text x="200" y="175" fill={colors.eMinus} fontSize="16" fontWeight="bold" textAnchor="middle">E<tspan dy="5" fontSize="10">-</tspan></text>

                    {/* E Net (Horizontal left) */}
                    <line x1="300" y1="100" x2="150" y2="100" stroke="#ffffff" strokeWidth="4" markerEnd="url(#arrow-net)" />
                    <text x="130" y="105" fill="#ffffff" fontSize="16" fontWeight="bold" textAnchor="middle">E<tspan dy="5" fontSize="10">net</tspan></text>
                 </svg>
                 <div className="mt-4 flex flex-wrap items-center justify-center gap-6 text-[11px] font-medium text-slate-400">
                    <div className="flex items-center gap-2"><span className="w-3 h-0.5 bg-sky-400 rounded"></span> E+ Component</div>
                    <div className="flex items-center gap-2"><span className="w-3 h-0.5 bg-orange-500 rounded"></span> E- Component</div>
                    <div className="flex items-center gap-2"><span className="w-3 h-0.5 bg-white rounded"></span> Net Field (2 E+ cos θ)</div>
                </div>
            </div>
        );
    }

    // If an instruction note exists (board diagram requirement instruction)
    if (instruction) {
        return (
            <div className="w-full bg-[#070A12] border border-cyan-500/15 rounded-2xl p-4 flex items-start gap-3 shadow-lg">
                <span className="text-cyan-400 text-base mt-0.5">📐</span>
                <div className="space-y-1">
                    <span className="text-[10px] font-bold tracking-wider text-cyan-400 uppercase">
                        Board Diagram Requirement (1 Mark)
                    </span>
                    <p className="text-xs text-slate-300 leading-relaxed">
                        {instruction}
                    </p>
                </div>
            </div>
        );
    }

    return null;
};

export default PhysicsDiagram;
