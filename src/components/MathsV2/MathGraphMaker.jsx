import React from 'react';

const MathGraphMaker = ({ diagramSpec }) => {
    if (!diagramSpec || !diagramSpec.elements || diagramSpec.elements.length === 0) return null;
    
    // Determine if it's an ITF graph
    const element = diagramSpec.elements[0].toLowerCase();
    
    let isITF = false;
    let graphType = null;
    if (element.includes('arcsin')) {
        graphType = 'arcsin';
        isITF = true;
    } else if (element.includes('arccos')) {
        graphType = 'arccos';
        isITF = true;
    } else if (element.includes('arctan')) {
        graphType = 'arctan';
        isITF = true;
    } else if (element.includes('\\pi/2 bounded') || element.includes('line y = \\pi/2') || (element.includes('arcsin') && element.includes('arccos'))) {
        graphType = 'line_pi_over_2';
        isITF = true;
    }
    
    if (!isITF) return null;

    const width = 600;
    const height = 400;
    
    let xMin = -1.5, xMax = 1.5;
    let yMin = -2, yMax = 2;
    
    if (graphType === 'arctan') {
        xMin = -5;
        xMax = 5;
    }
    if (graphType === 'arccos') {
        yMin = -1;
        yMax = 4;
    }

    const mapX = (x) => ((x - xMin) / (xMax - xMin)) * width;
    const mapY = (y) => height - ((y - yMin) / (yMax - yMin)) * height;

    const points = [];
    if (graphType === 'arcsin') {
        for (let x = -1; x <= 1.001; x += 0.02) {
            points.push(`${mapX(Math.min(x, 1))},${mapY(Math.asin(Math.min(x, 1)))}`);
        }
    } else if (graphType === 'arccos') {
        for (let x = -1; x <= 1.001; x += 0.02) {
            points.push(`${mapX(Math.min(x, 1))},${mapY(Math.acos(Math.min(x, 1)))}`);
        }
    } else if (graphType === 'arctan') {
        for (let x = xMin; x <= xMax; x += 0.1) {
            points.push(`${mapX(x)},${mapY(Math.atan(x))}`);
        }
    } else if (graphType === 'line_pi_over_2') {
        points.push(`${mapX(-1)},${mapY(Math.PI / 2)}`);
        points.push(`${mapX(1)},${mapY(Math.PI / 2)}`);
    }

    const pathD = points.length > 0 ? `M ${points.join(' L ')}` : '';

    return (
        <div className="w-full mt-8 bg-[#0B0815]/80 rounded-2xl border border-violet-500/10 p-8 flex flex-col items-center shadow-xl shadow-black/40">
            <h4 className="text-violet-300/80 text-xs uppercase tracking-widest font-semibold mb-6 flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-violet-500 animate-pulse"></span>
                Visual Graph Maker
            </h4>
            <svg viewBox={`0 0 ${width} ${height}`} className="w-full max-w-lg h-auto">
                <defs>
                    <linearGradient id="curveGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#8b5cf6" />
                        <stop offset="100%" stopColor="#d946ef" />
                    </linearGradient>
                </defs>

                {/* Grid */}
                <g className="text-white/[0.05]" strokeWidth="1.5" stroke="currentColor">
                    {[...Array(11)].map((_, i) => {
                        const x = mapX(xMin + (i * (xMax - xMin)) / 10);
                        return <line key={`v${i}`} x1={x} y1={0} x2={x} y2={height} />;
                    })}
                    {[...Array(11)].map((_, i) => {
                        const y = mapY(yMin + (i * (yMax - yMin)) / 10);
                        return <line key={`h${i}`} x1={0} y1={y} x2={width} y2={y} />;
                    })}
                </g>

                {/* Axes */}
                <g stroke="#475569" strokeWidth="2">
                    <line x1={0} y1={mapY(0)} x2={width} y2={mapY(0)} />
                    <line x1={mapX(0)} y1={0} x2={mapX(0)} y2={height} />
                </g>
                
                {/* Asymptotes */}
                {(graphType === 'arctan') && (
                    <g stroke="#f43f5e" strokeWidth="2" strokeDasharray="6 6" opacity="0.6">
                        <line x1={0} y1={mapY(Math.PI/2)} x2={width} y2={mapY(Math.PI/2)} />
                        <line x1={0} y1={mapY(-Math.PI/2)} x2={width} y2={mapY(-Math.PI/2)} />
                    </g>
                )}

                {/* Curve */}
                <path d={pathD} fill="none" stroke="url(#curveGradient)" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" 
                      style={{ filter: 'drop-shadow(0 0 10px rgba(139, 92, 246, 0.4))' }} />
                
                {/* Points & Labels */}
                <g fill="#cbd5e1" fontSize="13" fontFamily="Inter, sans-serif" fontWeight="500">
                    <circle cx={mapX(0)} cy={mapY(0)} r="4" fill="#64748b" />
                    <text x={mapX(0) + 10} y={mapY(0) + 15} fill="#64748b">O</text>
                    
                    {graphType === 'arcsin' && (
                        <>
                            {/* Guide Lines */}
                            <line x1={mapX(1)} y1={mapY(0)} x2={mapX(1)} y2={mapY(Math.PI/2)} stroke="#d946ef" strokeDasharray="4 4" strokeWidth="1.5" opacity="0.6" />
                            <line x1={mapX(0)} y1={mapY(Math.PI/2)} x2={mapX(1)} y2={mapY(Math.PI/2)} stroke="#d946ef" strokeDasharray="4 4" strokeWidth="1.5" opacity="0.6" />
                            <line x1={mapX(-1)} y1={mapY(0)} x2={mapX(-1)} y2={mapY(-Math.PI/2)} stroke="#8b5cf6" strokeDasharray="4 4" strokeWidth="1.5" opacity="0.6" />
                            <line x1={mapX(0)} y1={mapY(-Math.PI/2)} x2={mapX(-1)} y2={mapY(-Math.PI/2)} stroke="#8b5cf6" strokeDasharray="4 4" strokeWidth="1.5" opacity="0.6" />
                            
                            <text x={mapX(1) + 12} y={mapY(Math.PI/2) + 5} fill="#d946ef">(1, π/2)</text>
                            <text x={mapX(-1) - 65} y={mapY(-Math.PI/2) + 5} fill="#8b5cf6">(-1, -π/2)</text>
                            <circle cx={mapX(1)} cy={mapY(Math.PI/2)} r="6" fill="#d946ef" className="drop-shadow-lg" />
                            <circle cx={mapX(-1)} cy={mapY(-Math.PI/2)} r="6" fill="#8b5cf6" className="drop-shadow-lg" />
                        </>
                    )}
                    {graphType === 'arccos' && (
                        <>
                            {/* Guide Lines */}
                            <line x1={mapX(-1)} y1={mapY(0)} x2={mapX(-1)} y2={mapY(Math.PI)} stroke="#8b5cf6" strokeDasharray="4 4" strokeWidth="1.5" opacity="0.6" />
                            <line x1={mapX(0)} y1={mapY(Math.PI)} x2={mapX(-1)} y2={mapY(Math.PI)} stroke="#8b5cf6" strokeDasharray="4 4" strokeWidth="1.5" opacity="0.6" />
                            
                            <text x={mapX(1) + 12} y={mapY(0) + 5} fill="#d946ef">(1, 0)</text>
                            <text x={mapX(-1) - 55} y={mapY(Math.PI) + 5} fill="#8b5cf6">(-1, π)</text>
                            <text x={mapX(0) + 12} y={mapY(Math.PI/2) + 5} fill="#a855f7">(0, π/2)</text>
                            <circle cx={mapX(1)} cy={mapY(0)} r="6" fill="#d946ef" />
                            <circle cx={mapX(-1)} cy={mapY(Math.PI)} r="6" fill="#8b5cf6" />
                            <circle cx={mapX(0)} cy={mapY(Math.PI/2)} r="6" fill="#a855f7" />
                        </>
                    )}
                    {graphType === 'arctan' && (
                        <>
                            <text x={mapX(0) + 15} y={mapY(Math.PI/2) - 10} fill="#f43f5e" fontWeight="600">y = π/2</text>
                            <text x={mapX(0) + 15} y={mapY(-Math.PI/2) + 20} fill="#f43f5e" fontWeight="600">y = -π/2</text>
                        </>
                    )}
                    {graphType === 'line_pi_over_2' && (
                        <>
                            <text x={mapX(0) - 25} y={mapY(Math.PI/2) - 15} fill="#d946ef">y = π/2</text>
                            <circle cx={mapX(-1)} cy={mapY(Math.PI/2)} r="5" fill="#8b5cf6" />
                            <circle cx={mapX(1)} cy={mapY(Math.PI/2)} r="5" fill="#d946ef" />
                        </>
                    )}
                </g>
            </svg>
        </div>
    );
};

export default MathGraphMaker;
