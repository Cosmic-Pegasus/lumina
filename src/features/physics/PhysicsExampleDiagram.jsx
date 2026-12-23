import React from 'react';

/**
 * Custom vector diagrams for Worked Examples with visual_mode === "custom_svg"
 * (PHY12-CH01-EX06: Two Parallel Sheets Regions I/II/III, PHY12-CH01-EX08: Symmetry Cube Stacking).
 */
export default function PhysicsExampleDiagram({ spec }) {
  if (!spec?.svg_id) return null;

  if (spec.svg_id === 'PHY12-CH01-EX06') {
    return (
      <div className="pv2-graph-wrap">
        <div className="text-xs font-medium text-[var(--accent)] mb-2">{spec.title}</div>
        <svg viewBox="0 0 540 220" className="pv2-graph-svg" role="img" aria-label={spec.title}>
          <defs>
            <marker id="arr-gold" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,0 L7,3.5 L0,7 z" fill="#dfa44d" />
            </marker>
            <marker id="arr-mint" markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto">
              <path d="M0,0 L7,3.5 L0,7 z" fill="#5ec293" />
            </marker>
          </defs>

          {/* Region Band Labels */}
          <rect x="20" y="28" width="130" height="165" rx="8" fill="var(--surface)" fillOpacity="0.4" />
          <rect x="174" y="28" width="192" height="165" rx="8" fill="var(--accent-soft)" />
          <rect x="390" y="28" width="130" height="165" rx="8" fill="var(--surface)" fillOpacity="0.4" />

          <text x="85" y="48" textAnchor="middle" fill="var(--muted)" fontSize="11.5" fontWeight="600">
            Region I
          </text>
          <text x="270" y="48" textAnchor="middle" fill="var(--accent)" fontSize="11.5" fontWeight="600">
            Region II (Between)
          </text>
          <text x="455" y="48" textAnchor="middle" fill="var(--muted)" fontSize="11.5" fontWeight="600">
            Region III
          </text>

          {/* Sheet A (+sigma) & Sheet B (-sigma) */}
          <line x1="162" y1="30" x2="162" y2="190" stroke="#dfa44d" strokeWidth="4" strokeLinecap="round" />
          <text x="162" y="20" textAnchor="middle" fill="#dfa44d" fontSize="11" fontWeight="700">
            Sheet A (+σ)
          </text>

          <line x1="378" y1="30" x2="378" y2="190" stroke="#5ec293" strokeWidth="4" strokeLinecap="round" />
          <text x="378" y="20" textAnchor="middle" fill="#5ec293" fontSize="11" fontWeight="700">
            Sheet B (-σ)
          </text>

          {/* Charge signs */}
          {[58, 92, 126, 160].map((y) => (
            <g key={y}>
              <text x="150" y={y} fill="#dfa44d" fontSize="11" fontWeight="700">+</text>
              <text x="385" y={y} fill="#5ec293" fontSize="12" fontWeight="700">−</text>
            </g>
          ))}

          {/* Region I: E_A left, E_B right -> Cancel */}
          <line x1="110" y1="92" x2="55" y2="92" stroke="#dfa44d" strokeWidth="2" markerEnd="url(#arr-gold)" />
          <text x="82" y="84" textAnchor="middle" fill="#dfa44d" fontSize="10.5">E_A</text>
          <line x1="55" y1="122" x2="110" y2="122" stroke="#5ec293" strokeWidth="2" markerEnd="url(#arr-mint)" />
          <text x="82" y="138" textAnchor="middle" fill="#5ec293" fontSize="10.5">E_B</text>
          <text x="85" y="172" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="600">E_net = 0</text>

          {/* Region II: E_A right, E_B right -> Add */}
          <line x1="225" y1="92" x2="315" y2="92" stroke="#dfa44d" strokeWidth="2.2" markerEnd="url(#arr-gold)" />
          <text x="270" y="84" textAnchor="middle" fill="#dfa44d" fontSize="10.5">E_A (σ / 2ε₀ →)</text>
          <line x1="225" y1="126" x2="315" y2="126" stroke="#5ec293" strokeWidth="2.2" markerEnd="url(#arr-mint)" />
          <text x="270" y="143" textAnchor="middle" fill="#5ec293" fontSize="10.5">E_B (σ / 2ε₀ →)</text>
          <text x="270" y="172" textAnchor="middle" fill="var(--accent)" fontSize="11.5" fontWeight="700">
            E_net = σ / ε₀ →
          </text>

          {/* Region III: E_A right, E_B left -> Cancel */}
          <line x1="425" y1="92" x2="480" y2="92" stroke="#dfa44d" strokeWidth="2" markerEnd="url(#arr-gold)" />
          <text x="452" y="84" textAnchor="middle" fill="#dfa44d" fontSize="10.5">E_A</text>
          <line x1="480" y1="122" x2="425" y2="122" stroke="#5ec293" strokeWidth="2" markerEnd="url(#arr-mint)" />
          <text x="452" y="138" textAnchor="middle" fill="#5ec293" fontSize="10.5">E_B</text>
          <text x="455" y="172" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="600">E_net = 0</text>
        </svg>
      </div>
    );
  }

  if (spec.svg_id === 'PHY12-CH01-EX08') {
    return (
      <div className="pv2-graph-wrap">
        <div className="text-xs font-medium text-[var(--accent)] mb-2">{spec.title}</div>
        <svg viewBox="0 0 540 190" className="pv2-graph-svg" role="img" aria-label={spec.title}>
          {/* Panel (a): 2 Cubes */}
          <g transform="translate(15, 16)">
            <rect x="0" y="0" width="155" height="158" rx="10" fill="var(--surface)" stroke="var(--border)" />
            <text x="77" y="22" textAnchor="middle" fill="var(--accent)" fontSize="11" fontWeight="600">
              (a) Face Centre
            </text>
            <rect x="30" y="54" width="46" height="54" fill="var(--accent-soft)" stroke="#dfa44d" strokeWidth="1.8" />
            <rect
              x="76"
              y="54"
              width="46"
              height="54"
              fill="none"
              stroke="var(--muted)"
              strokeWidth="1.5"
              strokeDasharray="4 3"
            />
            <circle cx="76" cy="81" r="4.5" fill="#dfa44d" />
            <text x="83" y="75" fill="#dfa44d" fontSize="10.5" fontWeight="700">q</text>
            <text x="77" y="132" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="600">
              2 Cubes → Φ = q / 2ε₀
            </text>
          </g>

          {/* Panel (b): 4 Cubes Edge */}
          <g transform="translate(192, 16)">
            <rect x="0" y="0" width="155" height="158" rx="10" fill="var(--surface)" stroke="var(--border)" />
            <text x="77" y="22" textAnchor="middle" fill="var(--accent)" fontSize="11" fontWeight="600">
              (b) Edge Midpoint
            </text>
            <rect x="43" y="46" width="34" height="34" fill="var(--accent-soft)" stroke="#dfa44d" strokeWidth="1.8" />
            <rect x="77" y="46" width="34" height="34" fill="none" stroke="var(--muted)" strokeWidth="1.4" strokeDasharray="4 3" />
            <rect x="43" y="80" width="34" height="34" fill="none" stroke="var(--muted)" strokeWidth="1.4" strokeDasharray="4 3" />
            <rect x="77" y="80" width="34" height="34" fill="none" stroke="var(--muted)" strokeWidth="1.4" strokeDasharray="4 3" />
            <circle cx="77" cy="80" r="4.5" fill="#dfa44d" />
            <text x="84" y="75" fill="#dfa44d" fontSize="10.5" fontWeight="700">q</text>
            <text x="77" y="136" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="600">
              4 Cubes → Φ = q / 4ε₀
            </text>
          </g>

          {/* Panel (c): 8 Cubes Corner */}
          <g transform="translate(369, 16)">
            <rect x="0" y="0" width="155" height="158" rx="10" fill="var(--surface)" stroke="var(--border)" />
            <text x="77" y="22" textAnchor="middle" fill="var(--accent)" fontSize="11" fontWeight="600">
              (c) Corner Vertex
            </text>
            <rect x="48" y="44" width="32" height="32" fill="none" stroke="var(--faint)" strokeWidth="1.2" strokeDasharray="3 3" />
            <rect x="80" y="44" width="32" height="32" fill="none" stroke="var(--faint)" strokeWidth="1.2" strokeDasharray="3 3" />
            <rect x="38" y="54" width="32" height="32" fill="var(--accent-soft)" stroke="#dfa44d" strokeWidth="1.8" />
            <rect x="70" y="54" width="32" height="32" fill="none" stroke="var(--muted)" strokeWidth="1.3" strokeDasharray="4 3" />
            <rect x="38" y="86" width="32" height="32" fill="none" stroke="var(--muted)" strokeWidth="1.3" strokeDasharray="4 3" />
            <rect x="70" y="86" width="32" height="32" fill="none" stroke="var(--muted)" strokeWidth="1.3" strokeDasharray="4 3" />
            <circle cx="70" cy="86" r="4.5" fill="#dfa44d" />
            <text x="77" y="81" fill="#dfa44d" fontSize="10.5" fontWeight="700">q</text>
            <text x="77" y="138" textAnchor="middle" fill="var(--ink)" fontSize="11" fontWeight="600">
              8 Cubes → Φ = q / 8ε₀
            </text>
          </g>
        </svg>
      </div>
    );
  }

  return null;
}

