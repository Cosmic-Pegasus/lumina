export const CHAPTER_1_SVGS: Record<string, string> = {
  SVG_TOPIC_01: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="100%" height="auto">
  <defs>
    <style>
      .ui { font-family: 'Inter', system-ui, -apple-system, sans-serif; }
      .math { font-family: 'Times New Roman', 'STIX Two Math', Georgia, serif; font-style: italic; }
      .math-rm { font-family: 'Times New Roman', 'STIX Two Math', Georgia, serif; font-style: normal; }
      .halo { paint-order: stroke; stroke: #111827; stroke-width: 5px; stroke-linecap: round; stroke-linejoin: round; }
    </style>

    <!-- Subtle Blueprint Grid -->
    <pattern id="grid-01" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1E293B" stroke-width="0.6" />
    </pattern>

    <!-- Gradients -->
    <radialGradient id="pos-glow-01" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#F43F5E" stop-opacity="0.35" />
      <stop offset="100%" stop-color="#F43F5E" stop-opacity="0" />
    </radialGradient>
    <linearGradient id="metal-rod-01" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#64748B" />
      <stop offset="50%" stop-color="#F8FAFC" />
      <stop offset="100%" stop-color="#475569" />
    </linearGradient>
    <linearGradient id="gold-leaf-01" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#FDE047" />
      <stop offset="100%" stop-color="#D97706" />
    </linearGradient>

    <!-- Calibrated Arrowheads -->
    <marker id="arr-force-01" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#10B981" />
    </marker>
    <marker id="arr-dim-01" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse">
      <path d="M 1 2 L 8 5 L 1 8 z" fill="#94A3B8" />
    </marker>
    <marker id="dot-leader-01" viewBox="0 0 6 6" refX="3" refY="3" markerWidth="4" markerHeight="4">
      <circle cx="3" cy="3" r="2.5" fill="#64748B" />
    </marker>
  </defs>

  <!-- Master Canvas -->
  <rect width="800" height="500" rx="14" fill="#090D16" />

  <!-- ================================================================= -->
  <!-- LEFT PANEL: GOLD-LEAF ELECTROSCOPE (NCERT Fig. 1.2)               -->
  <!-- ================================================================= -->
  <g>
    <rect x="18" y="18" width="312" height="374" rx="10" fill="#111827" stroke="#1E293B" stroke-width="1.5" />
    <rect x="18" y="18" width="312" height="374" rx="10" fill="url(#grid-01)" opacity="0.5" />

    <!-- Panel Header -->
    <rect x="18" y="18" width="312" height="36" rx="10" fill="#1E293B" />
    <text x="174" y="41" class="ui" fill="#F8FAFC" font-size="13" font-weight="700" text-anchor="middle">1. Gold-Leaf Electroscope (NCERT Fig. 1.2)</text>

    <!-- Positively Charged Glass Rod (Physically contacting the knob) -->
    <g transform="rotate(20 148 92)">
      <rect x="42" y="84" width="106" height="15" rx="7.5" fill="#F43F5E" fill-opacity="0.2" stroke="#F43F5E" stroke-width="2" />
      <text x="56" y="95" class="ui" fill="#FDA4AF" font-size="11" font-weight="800" letter-spacing="4">+ + + +</text>
    </g>
    <text x="78" y="68" class="ui halo" fill="#F43F5E" font-size="11" font-weight="700" text-anchor="middle">Charged Rod (+)</text>

    <!-- Charge Transfer Flow Arrow -->
    <path d="M 125 98 Q 140 108 152 102" fill="none" stroke="#F43F5E" stroke-width="1.5" stroke-dasharray="2,2" />

    <!-- Metal Knob -->
    <circle cx="160" cy="96" r="24" fill="url(#pos-glow-01)" />
    <circle cx="160" cy="96" r="14" fill="url(#metal-rod-01)" stroke="#E2E8F0" stroke-width="1.5" />
    <text x="160" y="100" class="ui" fill="#881337" font-size="11" font-weight="900" text-anchor="middle">++</text>

    <!-- Leader Line: Metal Knob -->
    <line x1="174" y1="96" x2="222" y2="96" stroke="#64748B" stroke-width="1.2" stroke-dasharray="2,2" marker-start="url(#dot-leader-01)" />
    <text x="228" y="100" class="ui" fill="#E2E8F0" font-size="11" font-weight="500">Metal Knob</text>

    <!-- Grounded Metal Case / Glass Chamber -->
    <rect x="82" y="142" width="156" height="202" rx="8" fill="#0B0F19" fill-opacity="0.85" stroke="#475569" stroke-width="2" />
    <!-- Glass Reflection Highlight -->
    <path d="M 92 155 L 92 325" stroke="#334155" stroke-width="1.5" stroke-linecap="round" opacity="0.5" />

    <!-- Vertical Metal Rod -->
    <rect x="157" y="110" width="6" height="128" fill="url(#metal-rod-01)" />

    <!-- Insulating Rubber Stopper (Properly seated in box neck) -->
    <rect x="142" y="132" width="36" height="20" rx="3" fill="#78350F" fill-opacity="0.85" stroke="#F59E0B" stroke-width="1.5" />
    <line x1="178" y1="142" x2="222" y2="142" stroke="#64748B" stroke-width="1.2" stroke-dasharray="2,2" marker-start="url(#dot-leader-01)" />
    <text x="228" y="146" class="ui" fill="#FBBF24" font-size="11" font-weight="500">Rubber Stopper</text>

    <!-- Leader Line: Metal Rod -->
    <line x1="160" y1="190" x2="222" y2="190" stroke="#64748B" stroke-width="1.2" stroke-dasharray="2,2" marker-start="url(#dot-leader-01)" />
    <text x="228" y="194" class="ui" fill="#CBD5E1" font-size="11" font-weight="500">Conducting Rod</text>

    <!-- Diverging Gold Leaves (Curved metallic foil paths) -->
    <path d="M 160 236 Q 145 272 122 304" fill="none" stroke="url(#gold-leaf-01)" stroke-width="4" stroke-linecap="round" />
    <path d="M 160 236 Q 175 272 198 304" fill="none" stroke="url(#gold-leaf-01)" stroke-width="4" stroke-linecap="round" />

    <!-- Repulsion Arrows on Leaves -->
    <line x1="132" y1="286" x2="112" y2="278" stroke="#10B981" stroke-width="1.8" marker-end="url(#arr-force-01)" />
    <line x1="188" y1="286" x2="208" y2="278" stroke="#10B981" stroke-width="1.8" marker-end="url(#arr-force-01)" />

    <!-- Divergence Angle Arc (theta) -->
    <path d="M 142 272 A 40 40 0 0 0 178 272" fill="none" stroke="#FBBF24" stroke-width="1.5" stroke-dasharray="3,2" />
    <text x="160" y="290" class="math halo" fill="#FBBF24" font-size="15" font-weight="700" text-anchor="middle">θ</text>

    <!-- Positive Charges Along Both Leaves -->
    <text x="128" y="264" class="ui halo" fill="#F43F5E" font-size="12" font-weight="800">+</text>
    <text x="115" y="298" class="ui halo" fill="#F43F5E" font-size="12" font-weight="800">+</text>
    <text x="184" y="264" class="ui halo" fill="#F43F5E" font-size="12" font-weight="800">+</text>
    <text x="197" y="298" class="ui halo" fill="#F43F5E" font-size="12" font-weight="800">+</text>

    <text x="160" y="330" class="ui" fill="#FDE047" font-size="11" font-weight="600" text-anchor="middle">Diverging Gold Leaves (+ +)</text>

    <!-- Grounding Connection on Metal Box -->
    <polyline points="238,295 276,295 276,315" fill="none" stroke="#10B981" stroke-width="2" />
    <line x1="264" y1="315" x2="288" y2="315" stroke="#10B981" stroke-width="2" />
    <line x1="268" y1="321" x2="284" y2="321" stroke="#10B981" stroke-width="2" />
    <line x1="272" y1="327" x2="280" y2="327" stroke="#10B981" stroke-width="2" />
    <text x="276" y="342" class="ui" fill="#10B981" font-size="10" font-weight="600" text-anchor="middle">Earth Ground</text>

    <!-- Bottom Caption inside Left Card -->
    <text x="174" y="374" class="ui" fill="#94A3B8" font-size="11" text-anchor="middle">
      <tspan fill="#FBBF24" font-weight="700">θ</tspan> ∝ Scalar magnitude of charge (<tspan class="math" fill="#E2E8F0">q</tspan>)
    </text>
  </g>

  <!-- ================================================================= -->
  <!-- RIGHT PANEL: CHARGE SHARING BY CONTACT (NCERT Fig. 1.4)           -->
  <!-- ================================================================= -->
  <g>
    <rect x="344" y="18" width="438" height="374" rx="10" fill="#111827" stroke="#1E293B" stroke-width="1.5" />
    <rect x="344" y="18" width="438" height="374" rx="10" fill="url(#grid-01)" opacity="0.5" />

    <!-- Panel Header -->
    <rect x="344" y="18" width="438" height="36" rx="10" fill="#1E293B" />
    <text x="563" y="41" class="ui" fill="#F8FAFC" font-size="13" font-weight="700" text-anchor="middle">2. Charge Redistribution & Coulomb Force (Fig. 1.4)</text>

    <!-- ================= STEP (a): Initial State ================= -->
    <rect x="358" y="66" width="76" height="22" rx="4" fill="#1E293B" />
    <text x="396" y="81" class="ui" fill="#CBD5E1" font-size="11" font-weight="700" text-anchor="middle">(a) Initial</text>

    <!-- Sphere A -->
    <circle cx="465" cy="92" r="20" fill="#1E1B4B" stroke="#F43F5E" stroke-width="2.2" />
    <text x="465" y="97" class="math" fill="#FDA4AF" font-size="14" font-weight="700" text-anchor="middle">q</text>
    <text x="465" y="65" class="ui" fill="#94A3B8" font-size="10" font-weight="700" text-anchor="middle">Sphere A</text>
    <rect x="462" y="112" width="6" height="18" fill="#D97706" />
    <line x1="452" y1="130" x2="478" y2="130" stroke="#94A3B8" stroke-width="2" />

    <!-- Separation Dimension r -->
    <line x1="492" y1="92" x2="668" y2="92" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="4,4" marker-start="url(#arr-dim-01)" marker-end="url(#arr-dim-01)" />
    <text x="580" y="84" class="math halo" fill="#FBBF24" font-size="15" font-weight="700" text-anchor="middle">r</text>
    <text x="580" y="112" class="ui halo" fill="#94A3B8" font-size="11" text-anchor="middle">
      Initial Force: <tspan class="math" fill="#E2E8F0">F = k q q′ / r</tspan><tspan class="math-rm" fill="#E2E8F0" dy="-5" font-size="9">2</tspan>
    </text>

    <!-- Sphere B -->
    <circle cx="695" cy="92" r="20" fill="#1E1B4B" stroke="#F43F5E" stroke-width="2.2" />
    <text x="695" y="97" class="math" fill="#FDA4AF" font-size="14" font-weight="700" text-anchor="middle">q′</text>
    <text x="695" y="65" class="ui" fill="#94A3B8" font-size="10" font-weight="700" text-anchor="middle">Sphere B</text>
    <rect x="692" y="112" width="6" height="18" fill="#D97706" />
    <line x1="682" y1="130" x2="708" y2="130" stroke="#94A3B8" stroke-width="2" />

    <!-- Divider -->
    <line x1="360" y1="142" x2="766" y2="142" stroke="#1E293B" stroke-width="1" />

    <!-- ================= STEP (b): Contact with Uncharged C & D ================= -->
    <rect x="358" y="154" width="76" height="22" rx="4" fill="#1E293B" />
    <text x="396" y="169" class="ui" fill="#CBD5E1" font-size="11" font-weight="700" text-anchor="middle">(b) Contact</text>

    <!-- Touching Pair A & C -->
    <circle cx="468" cy="186" r="20" fill="#1E1B4B" stroke="#F43F5E" stroke-width="2" />
    <circle cx="508" cy="186" r="20" fill="#0F172A" stroke="#38BDF8" stroke-width="2" />
    <text x="468" y="190" class="math" fill="#FDA4AF" font-size="12" font-weight="700" text-anchor="middle">q<tspan class="math-rm">/2</tspan></text>
    <text x="508" y="190" class="math" fill="#7DD3FC" font-size="12" font-weight="700" text-anchor="middle">q<tspan class="math-rm">/2</tspan></text>
    <text x="468" y="160" class="ui" fill="#FDA4AF" font-size="10" font-weight="700" text-anchor="middle">A</text>
    <text x="508" y="160" class="ui" fill="#7DD3FC" font-size="10" font-weight="700" text-anchor="middle">C (Identical)</text>
    <rect x="465" y="206" width="6" height="16" fill="#D97706" />
    <rect x="505" y="206" width="6" height="16" fill="#D97706" />
    <line x1="450" y1="222" x2="526" y2="222" stroke="#94A3B8" stroke-width="2" />

    <!-- Touching Pair B & D -->
    <circle cx="652" cy="186" r="20" fill="#1E1B4B" stroke="#F43F5E" stroke-width="2" />
    <circle cx="692" cy="186" r="20" fill="#0F172A" stroke="#38BDF8" stroke-width="2" />
    <text x="652" y="190" class="math" fill="#FDA4AF" font-size="12" font-weight="700" text-anchor="middle">q′<tspan class="math-rm">/2</tspan></text>
    <text x="692" y="190" class="math" fill="#7DD3FC" font-size="12" font-weight="700" text-anchor="middle">q′<tspan class="math-rm">/2</tspan></text>
    <text x="652" y="160" class="ui" fill="#FDA4AF" font-size="10" font-weight="700" text-anchor="middle">B</text>
    <text x="692" y="160" class="ui" fill="#7DD3FC" font-size="10" font-weight="700" text-anchor="middle">D (Identical)</text>
    <rect x="649" y="206" width="6" height="16" fill="#D97706" />
    <rect x="689" y="206" width="6" height="16" fill="#D97706" />
    <line x1="634" y1="222" x2="710" y2="222" stroke="#94A3B8" stroke-width="2" />

    <text x="580" y="238" class="ui" fill="#94A3B8" font-size="11" text-anchor="middle">
      Total charge splits equally between identical spheres (<tspan fill="#FBBF24">Insulating Stands</tspan>)
    </text>

    <!-- Divider -->
    <line x1="360" y1="248" x2="766" y2="248" stroke="#1E293B" stroke-width="1" />

    <!-- ================= STEP (c): Halved Separation r/2 ================= -->
    <rect x="358" y="260" width="76" height="22" rx="4" fill="#1E293B" />
    <text x="396" y="275" class="ui" fill="#CBD5E1" font-size="11" font-weight="700" text-anchor="middle">(c) At r / 2</text>

    <!-- Left Repulsive Force Vector F' -->
    <line x1="490" y1="292" x2="436" y2="292" stroke="#10B981" stroke-width="2.5" marker-end="url(#arr-force-01)" />
    <text x="458" y="280" class="math halo" fill="#10B981" font-size="13" font-weight="700" text-anchor="middle">F′ = F</text>

    <!-- Sphere A at r/2 -->
    <circle cx="512" cy="292" r="20" fill="#1E1B4B" stroke="#F43F5E" stroke-width="2.2" />
    <text x="512" y="296" class="math" fill="#FDA4AF" font-size="12" font-weight="700" text-anchor="middle">q<tspan class="math-rm">/2</tspan></text>
    <rect x="509" y="312" width="6" height="16" fill="#D97706" />
    <line x1="499" y1="328" x2="525" y2="328" stroke="#94A3B8" stroke-width="2" />

    <!-- Halved Distance Dimension r/2 -->
    <line x1="538" y1="292" x2="622" y2="292" stroke="#FBBF24" stroke-width="1.5" stroke-dasharray="3,3" marker-start="url(#arr-dim-01)" marker-end="url(#arr-dim-01)" />
    <text x="580" y="283" class="math halo" fill="#FBBF24" font-size="13" font-weight="700" text-anchor="middle">r<tspan class="math-rm"> / 2</tspan></text>

    <!-- Sphere B at r/2 -->
    <circle cx="648" cy="292" r="20" fill="#1E1B4B" stroke="#F43F5E" stroke-width="2.2" />
    <text x="648" y="296" class="math" fill="#FDA4AF" font-size="12" font-weight="700" text-anchor="middle">q′<tspan class="math-rm">/2</tspan></text>
    <rect x="645" y="312" width="6" height="16" fill="#D97706" />
    <line x1="635" y1="328" x2="661" y2="328" stroke="#94A3B8" stroke-width="2" />

    <!-- Right Repulsive Force Vector F' -->
    <line x1="670" y1="292" x2="724" y2="292" stroke="#10B981" stroke-width="2.5" marker-end="url(#arr-force-01)" />
    <text x="702" y="280" class="math halo" fill="#10B981" font-size="13" font-weight="700" text-anchor="middle">F′ = F</text>

    <!-- Clean Boxed Formula Proof -->
    <rect x="406" y="340" width="348" height="40" rx="6" fill="#0B0F19" stroke="#10B981" stroke-width="1.2" />
    <text x="580" y="365" class="math" fill="#E2E8F0" font-size="13" text-anchor="middle">
      F′ <tspan class="math-rm">=</tspan>
      <tspan class="math-rm">k(</tspan>q<tspan class="math-rm">/2)(</tspan>q′<tspan class="math-rm">/2) / (</tspan>r<tspan class="math-rm">/2)</tspan><tspan class="math-rm" dy="-5" font-size="9">2</tspan><tspan dy="5"> </tspan>
      <tspan class="math-rm">= (1/4) / (1/4) </tspan>F <tspan class="math-rm" fill="#10B981" font-weight="700">= F (Unchanged)</tspan>
    </text>
  </g>

  <!-- ================================================================= -->
  <!-- BOTTOM EXAM INTELLIGENCE BANNERS                                  -->
  <!-- ================================================================= -->
  <g>
    <rect x="18" y="406" width="374" height="76" rx="8" fill="#111827" stroke="#F59E0B" stroke-width="1.5" />
    <text x="34" y="427" class="ui" fill="#FBBF24" font-size="11" font-weight="800" letter-spacing="0.5">CONCEPT TRAP: SCALAR VS. VECTOR</text>
    <text x="34" y="446" class="ui" fill="#E2E8F0" font-size="11">Divergence angle <tspan class="math" fill="#FBBF24">θ</tspan> measures scalar charge magnitude via</text>
    <text x="34" y="464" class="ui" fill="#E2E8F0" font-size="11">Coulomb repulsion. Never place a vector arrow over charge <tspan class="math" fill="#FDA4AF">q</tspan>.</text>

    <rect x="408" y="406" width="374" height="76" rx="8" fill="#111827" stroke="#10B981" stroke-width="1.5" />
    <text x="424" y="427" class="ui" fill="#10B981" font-size="11" font-weight="800" letter-spacing="0.5">CBSE BOARD MARKING SCHEME TIP</text>
    <text x="424" y="446" class="ui" fill="#E2E8F0" font-size="11">1. Draw identical polarity signs (<tspan fill="#FDA4AF" font-weight="700">+ +</tspan>) on both gold leaves.</text>
    <text x="424" y="464" class="ui" fill="#E2E8F0" font-size="11">2. Explicitly label <tspan fill="#FBBF24" font-weight="600">Insulating Stands</tspan> so charge cannot leak to ground.</text>
  </g>
</svg>`,
  SVG_TOPIC_02: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" width="100%" height="auto">
  <defs>
    <style>
      .ui { font-family: 'Inter', system-ui, -apple-system, sans-serif; }
      .math { font-family: 'Times New Roman', 'STIX Two Math', Georgia, serif; font-style: italic; }
      .math-bold { font-family: 'Times New Roman', 'STIX Two Math', Georgia, serif; font-style: italic; font-weight: 700; }
      .math-rm { font-family: 'Times New Roman', 'STIX Two Math', Georgia, serif; font-style: normal; }
      .halo { paint-order: stroke; stroke: #111827; stroke-width: 5px; stroke-linecap: round; stroke-linejoin: round; }
    </style>

    <pattern id="grid-02" width="20" height="20" patternUnits="userSpaceOnUse">
      <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#1E293B" stroke-width="0.6" />
    </pattern>

    <!-- Reusable Miniature Overhead Vector Arrow -->
    <g id="vec-arrow">
      <line x1="-5" y1="0" x2="5" y2="0" stroke="currentColor" stroke-width="1.3" />
      <path d="M 2 -2.2 L 5.5 0 L 2 2.2" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round" />
    </g>

    <!-- Calibrated Arrowheads -->
    <marker id="arr-pos-02" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#94A3B8" />
    </marker>
    <marker id="arr-disp-02" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#FBBF24" />
    </marker>
    <marker id="arr-unit-02" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#2DD4BF" />
    </marker>
    <marker id="arr-comp-02" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#818CF8" />
    </marker>
    <marker id="arr-res-green-02" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 9.5 5 L 0 9 z" fill="#10B981" />
    </marker>
    <marker id="arr-res-amber-02" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
      <path d="M 0 1 L 9.5 5 L 0 9 z" fill="#FBBF24" />
    </marker>
    <marker id="arr-f12-02" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#F43F5E" />
    </marker>
  </defs>

  <!-- Master Canvas -->
  <rect width="800" height="500" rx="14" fill="#090D16" />

  <!-- ================================================================= -->
  <!-- LEFT PANEL: COULOMB'S LAW VECTOR FORM (NCERT Fig. 1.3)            -->
  <!-- ================================================================= -->
  <g>
    <rect x="18" y="18" width="374" height="374" rx="10" fill="#111827" stroke="#1E293B" stroke-width="1.5" />
    <rect x="18" y="18" width="374" height="374" rx="10" fill="url(#grid-02)" opacity="0.5" />

    <!-- Header -->
    <rect x="18" y="18" width="374" height="36" rx="10" fill="#1E293B" />
    <text x="205" y="41" class="ui" fill="#F8FAFC" font-size="13" font-weight="700" text-anchor="middle">1. Coulomb's Law in Vector Form (Fig. 1.3)</text>

    <!-- Coordinate Axes -->
    <line x1="56" y1="305" x2="56" y2="75" stroke="#475569" stroke-width="2" marker-end="url(#arr-pos-02)" />
    <line x1="56" y1="305" x2="355" y2="305" stroke="#475569" stroke-width="2" marker-end="url(#arr-pos-02)" />
    <text x="42" y="318" class="math-bold" fill="#F8FAFC" font-size="14">O</text>
    <text x="365" y="309" class="math" fill="#94A3B8" font-size="14">x</text>
    <text x="56" y="66" class="math" fill="#94A3B8" font-size="14" text-anchor="middle">y</text>

    <!-- Position Vector r1: (56,305) -> (126,192) -->
    <line x1="56" y1="305" x2="122" y2="198" stroke="#94A3B8" stroke-width="1.8" marker-end="url(#arr-pos-02)" />
    <g transform="translate(80, 242)" color="#CBD5E1">
      <use href="#vec-arrow" x="3" y="-11" />
      <text x="0" y="0" class="math-bold halo" fill="#CBD5E1" font-size="15">r<tspan class="math-rm" dy="4" font-size="10">1</tspan></text>
    </g>

    <!-- Position Vector r2: (56,305) -> (265,142) -->
    <line x1="56" y1="305" x2="253" y2="152" stroke="#94A3B8" stroke-width="1.8" marker-end="url(#arr-pos-02)" />
    <g transform="translate(172, 248)" color="#CBD5E1">
      <use href="#vec-arrow" x="3" y="-11" />
      <text x="0" y="0" class="math-bold halo" fill="#CBD5E1" font-size="15">r<tspan class="math-rm" dy="4" font-size="10">2</tspan></text>
    </g>

    <!-- Displacement Vector r21 = r2 - r1: (132,185) -> (250,147) -->
    <line x1="132" y1="185" x2="250" y2="147" stroke="#FBBF24" stroke-width="2.2" marker-end="url(#arr-disp-02)" />
    <!-- Collinear Unit Vector r21-hat overlaid along the start of r21 -->
    <line x1="132" y1="185" x2="188" y2="167" stroke="#2DD4BF" stroke-width="3.2" marker-end="url(#arr-unit-02)" />

    <!-- Label: Unit Vector r21-hat (with explicit SVG circumflex hat) -->
    <g transform="translate(162, 198)">
      <path d="M 0 -11 L 3.5 -15 L 7 -11" fill="none" stroke="#2DD4BF" stroke-width="1.4" stroke-linecap="round" />
      <text x="0" y="0" class="math-bold halo" fill="#2DD4BF" font-size="15">r<tspan class="math-rm" dy="4" font-size="10">21</tspan></text>
    </g>

    <!-- Label: Displacement Vector r21 = r2 - r1 -->
    <g transform="translate(152, 134)" color="#FBBF24">
      <use href="#vec-arrow" x="4" y="-11" />
      <use href="#vec-arrow" x="43" y="-11" />
      <use href="#vec-arrow" x="72" y="-11" />
      <text x="0" y="0" class="math-bold halo" fill="#FBBF24" font-size="14">
        r<tspan class="math-rm" dy="4" font-size="10">21</tspan><tspan dy="-4" class="math-rm"> = </tspan>r<tspan class="math-rm" dy="4" font-size="10">2</tspan><tspan dy="-4" class="math-rm"> − </tspan>r<tspan class="math-rm" dy="4" font-size="10">1</tspan>
      </text>
    </g>

    <!-- Force F12 (Repulsive on q1) -->
    <line x1="118" y1="190" x2="66" y2="207" stroke="#F43F5E" stroke-width="2.5" marker-end="url(#arr-f12-02)" />
    <g transform="translate(68, 184)" color="#F43F5E">
      <use href="#vec-arrow" x="5" y="-11" />
      <text x="0" y="0" class="math-bold halo" fill="#F43F5E" font-size="15">F<tspan class="math-rm" dy="4" font-size="10">12</tspan></text>
    </g>

    <!-- Force F21 (Repulsive on q2) -->
    <line x1="278" y1="138" x2="338" y2="118" stroke="#10B981" stroke-width="2.5" marker-end="url(#arr-res-green-02)" />
    <g transform="translate(278, 104)" color="#10B981">
      <use href="#vec-arrow" x="5" y="-11" />
      <use href="#vec-arrow" x="54" y="-11" />
      <text x="0" y="0" class="math-bold halo" fill="#10B981" font-size="14">
        F<tspan class="math-rm" dy="4" font-size="10">21</tspan><tspan dy="-4" class="math-rm"> = −</tspan>F<tspan class="math-rm" dy="4" font-size="10">12</tspan>
      </text>
    </g>

    <!-- Charge q1 Node -->
    <circle cx="132" cy="185" r="15" fill="#1E1B4B" stroke="#F43F5E" stroke-width="2.2" />
    <text x="132" y="189" class="math-bold" fill="#FDA4AF" font-size="13" text-anchor="middle">
      q<tspan class="math-rm" dy="3" font-size="9">1</tspan>
    </text>

    <!-- Charge q2 Node -->
    <circle cx="265" cy="142" r="15" fill="#1E1B4B" stroke="#F43F5E" stroke-width="2.2" />
    <text x="265" y="146" class="math-bold" fill="#FDA4AF" font-size="13" text-anchor="middle">
      q<tspan class="math-rm" dy="3" font-size="9">2</tspan>
    </text>

    <!-- Stacked 2D Textbook Formula Box -->
    <rect x="34" y="320" width="342" height="60" rx="6" fill="#0B0F19" stroke="#334155" stroke-width="1.2" />
    <g transform="translate(105, 355)" color="#F8FAFC">
      <!-- F_21 = -->
      <use href="#vec-arrow" x="5" y="-12" />
      <text x="0" y="0" class="math-bold" fill="#F8FAFC" font-size="15">
        F<tspan class="math-rm" dy="4" font-size="10">21</tspan><tspan dy="-4" class="math-rm"> =</tspan>
      </text>

      <!-- Fraction 1: 1 / 4πε0 -->
      <text x="58" y="-8" class="math-rm" fill="#E2E8F0" font-size="12" text-anchor="middle">1</text>
      <line x1="40" y1="-4" x2="76" y2="-4" stroke="#CBD5E1" stroke-width="1.2" />
      <text x="58" y="11" class="math" fill="#E2E8F0" font-size="13" text-anchor="middle">
        <tspan class="math-rm">4π</tspan>ε<tspan class="math-rm" dy="3" font-size="9">0</tspan>
      </text>

      <!-- Fraction 2: q1 q2 / r21^2 -->
      <text x="108" y="-8" class="math" fill="#FDA4AF" font-size="13" text-anchor="middle">
        q<tspan class="math-rm" dy="3" font-size="9">1</tspan><tspan dy="-3">q</tspan><tspan class="math-rm" dy="3" font-size="9">2</tspan>
      </text>
      <line x1="86" y1="-4" x2="130" y2="-4" stroke="#CBD5E1" stroke-width="1.2" />
      <text x="108" y="11" class="math" fill="#FBBF24" font-size="13" text-anchor="middle">
        r<tspan class="math-rm" dy="3" font-size="9">21</tspan><tspan class="math-rm" dy="-6" font-size="9">2</tspan>
      </text>

      <!-- Unit Vector r21-hat -->
      <path d="M 140 -11 L 143.5 -15 L 147 -11" fill="none" stroke="#2DD4BF" stroke-width="1.4" stroke-linecap="round" />
      <text x="140" y="0" class="math-bold" fill="#2DD4BF" font-size="15">
        r<tspan class="math-rm" dy="4" font-size="10">21</tspan>
      </text>
    </g>
  </g>

  <!-- ================================================================= -->
  <!-- RIGHT PANEL: TRIANGLE SUPERPOSITION (NCERT Example 1.7)           -->
  <!-- ================================================================= -->
  <g>
    <rect x="408" y="18" width="374" height="374" rx="10" fill="#111827" stroke="#1E293B" stroke-width="1.5" />
    <rect x="408" y="18" width="374" height="374" rx="10" fill="url(#grid-02)" opacity="0.5" />

    <!-- Header -->
    <rect x="408" y="18" width="374" height="36" rx="10" fill="#1E293B" />
    <text x="595" y="41" class="ui" fill="#F8FAFC" font-size="13" font-weight="700" text-anchor="middle">2. Superposition on Equilateral Triangle (Fig. 1.7)</text>

    <!-- Equilateral Triangle Base Geometry: A(600,115), B(496,295), C(704,295) -->
    <!-- Side length l = 208px, Height = 180px -->
    <polygon points="600,115 496,295 704,295" fill="#0F172A" fill-opacity="0.4" stroke="#475569" stroke-width="2" />

    <!-- ================= VERTEX A (-q): 60 deg Pull ================= -->
    <!-- Parallelogram Dashed Completion Lines at A -->
    <line x1="570" y1="167" x2="600" y2="219" stroke="#10B981" stroke-width="1.3" stroke-dasharray="3,3" opacity="0.8" />
    <line x1="630" y1="167" x2="600" y2="219" stroke="#10B981" stroke-width="1.3" stroke-dasharray="3,3" opacity="0.8" />

    <!-- 60 deg Angle Arc at A -->
    <path d="M 585 141 A 30 30 0 0 0 615 141" fill="none" stroke="#CBD5E1" stroke-width="1.2" />
    <text x="632" y="148" class="ui halo" fill="#CBD5E1" font-size="10" font-weight="700">60°</text>

    <!-- Component Forces at A (Magnitude F = 60px along AB and AC) -->
    <line x1="600" y1="115" x2="570" y2="167" stroke="#818CF8" stroke-width="2.5" marker-end="url(#arr-comp-02)" />
    <line x1="600" y1="115" x2="630" y2="167" stroke="#818CF8" stroke-width="2.5" marker-end="url(#arr-comp-02)" />
    <text x="556" y="160" class="math halo" fill="#818CF8" font-size="13" font-weight="700">F</text>
    <text x="640" y="160" class="math halo" fill="#818CF8" font-size="13" font-weight="700">F</text>

    <!-- Resultant Force F_A = sqrt(3) F (Length = 104px vertically down) -->
    <line x1="600" y1="115" x2="600" y2="215" stroke="#10B981" stroke-width="3" marker-end="url(#arr-res-green-02)" />
    <text x="600" y="238" class="math-bold halo" fill="#10B981" font-size="14" text-anchor="middle">
      F<tspan class="math-rm" dy="3" font-size="10">A</tspan><tspan dy="-3" class="math-rm"> = √3 </tspan>F
    </text>

    <!-- Vertex A Node (-q) -->
    <circle cx="600" cy="115" r="15" fill="#0F172A" stroke="#38BDF8" stroke-width="2.5" />
    <text x="600" y="119" class="math-bold" fill="#7DD3FC" font-size="13" text-anchor="middle">−q</text>
    <text x="600" y="92" class="ui" fill="#F8FAFC" font-size="11" font-weight="700" text-anchor="middle">A (60° Pull)</text>

    <!-- ================= VERTEX B (+q): 120 deg Forces ================= -->
    <!-- Component 1: Attraction toward A (-q), length 60px -> (526, 243) -->
    <!-- Component 2: Repulsion from C (+q), length 60px -> (436, 295) -->
    <!-- Resultant F_B: (496 + 30 - 60, 295 - 52) = (466, 243) -->

    <!-- Parallelogram Dashed Completion Lines at B -->
    <line x1="526" y1="243" x2="466" y2="243" stroke="#FBBF24" stroke-width="1.3" stroke-dasharray="3,3" opacity="0.8" />
    <line x1="436" y1="295" x2="466" y2="243" stroke="#FBBF24" stroke-width="1.3" stroke-dasharray="3,3" opacity="0.8" />

    <!-- 120 deg Angle Arc at B -->
    <path d="M 507 276 A 22 22 0 0 0 474 295" fill="none" stroke="#CBD5E1" stroke-width="1.2" />
    <text x="492" y="272" class="ui halo" fill="#CBD5E1" font-size="9" font-weight="700">120°</text>

    <!-- Component Forces at B -->
    <line x1="496" y1="295" x2="526" y2="243" stroke="#818CF8" stroke-width="2.5" marker-end="url(#arr-comp-02)" />
    <line x1="496" y1="295" x2="436" y2="295" stroke="#818CF8" stroke-width="2.5" marker-end="url(#arr-comp-02)" />
    <text x="536" y="250" class="math halo" fill="#818CF8" font-size="13" font-weight="700">F</text>
    <text x="424" y="299" class="math halo" fill="#818CF8" font-size="13" font-weight="700">F</text>

    <!-- Resultant Force F_B = F -->
    <line x1="496" y1="295" x2="466" y2="243" stroke="#FBBF24" stroke-width="3" marker-end="url(#arr-res-amber-02)" />
    <text x="455" y="232" class="math-bold halo" fill="#FBBF24" font-size="14" text-anchor="middle">
      F<tspan class="math-rm" dy="3" font-size="10">B</tspan><tspan dy="-3" class="math-rm"> = </tspan>F
    </text>

    <!-- Vertex B Node (+q) -->
    <circle cx="496" cy="295" r="15" fill="#1E1B4B" stroke="#F43F5E" stroke-width="2.5" />
    <text x="496" y="299" class="math-bold" fill="#FDA4AF" font-size="13" text-anchor="middle">+q</text>
    <text x="496" y="324" class="ui" fill="#CBD5E1" font-size="11" font-weight="700" text-anchor="middle">B (+q)</text>

    <!-- ================= VERTEX C (+q) ================= -->
    <circle cx="704" cy="295" r="15" fill="#1E1B4B" stroke="#F43F5E" stroke-width="2.5" />
    <text x="704" y="299" class="math-bold" fill="#FDA4AF" font-size="13" text-anchor="middle">+q</text>
    <text x="704" y="324" class="ui" fill="#CBD5E1" font-size="11" font-weight="700" text-anchor="middle">C (+q)</text>

    <!-- Side Length Label l -->
    <text x="600" y="312" class="math halo" fill="#94A3B8" font-size="14" text-anchor="middle">l</text>

    <!-- Summary Formula Footer inside Right Card -->
    <rect x="424" y="338" width="342" height="42" rx="6" fill="#0B0F19" stroke="#334155" stroke-width="1.2" />
    <text x="595" y="364" class="ui" fill="#E2E8F0" font-size="12" text-anchor="middle">
      Centroid Distance: <tspan class="math" fill="#FBBF24" font-weight="700">r = l / √3</tspan>
      <tspan fill="#475569">  |  </tspan>
      <tspan class="math-bold" fill="#10B981">∑F</tspan><tspan class="math-rm" dy="3" font-size="9" fill="#10B981">system</tspan><tspan dy="-3" class="math-rm" fill="#10B981"> = 0</tspan>
    </text>
  </g>

  <!-- ================================================================= -->
  <!-- BOTTOM EXAM INTELLIGENCE BANNERS                                  -->
  <!-- ================================================================= -->
  <g>
    <rect x="18" y="406" width="374" height="76" rx="8" fill="#111827" stroke="#F59E0B" stroke-width="1.5" />
    <text x="34" y="427" class="ui" fill="#FBBF24" font-size="11" font-weight="800" letter-spacing="0.5">FAST VECTOR RESULTANT SHORTCUT</text>
    <text x="34" y="446" class="ui" fill="#E2E8F0" font-size="11">For two equal forces <tspan class="math" fill="#818CF8">F</tspan>: at <tspan fill="#FBBF24" font-weight="700">60°</tspan> → <tspan class="math" fill="#10B981" font-weight="700">F</tspan><tspan class="ui" dy="3" font-size="8" fill="#10B981">net</tspan><tspan dy="-3" class="math" fill="#10B981" font-weight="700"> = √3 F</tspan>;</text>
    <text x="34" y="464" class="ui" fill="#E2E8F0" font-size="11">at <tspan fill="#FBBF24" font-weight="700">90°</tspan> → <tspan class="math">√2 F</tspan>; at <tspan fill="#FBBF24" font-weight="700">120°</tspan> → <tspan class="math" fill="#FBBF24" font-weight="700">F</tspan><tspan class="ui" dy="3" font-size="8" fill="#FBBF24">net</tspan><tspan dy="-3" class="math" fill="#FBBF24" font-weight="700"> = F</tspan> (bisecting the angle).</text>

    <rect x="408" y="406" width="374" height="76" rx="8" fill="#111827" stroke="#10B981" stroke-width="1.5" />
    <text x="424" y="427" class="ui" fill="#10B981" font-size="11" font-weight="800" letter-spacing="0.5">DON'T LOSE 0.5 MARKS IN DERIVATIONS</text>
    <text x="424" y="446" class="ui" fill="#E2E8F0" font-size="11">1. Always draw overhead arrows on <tspan class="math-bold" fill="#FBBF24">r</tspan><tspan class="ui" dy="3" font-size="8" fill="#FBBF24">21</tspan><tspan dy="-3"> and </tspan><tspan class="math-bold" fill="#10B981">F</tspan><tspan class="ui" dy="3" font-size="8" fill="#10B981">21</tspan><tspan dy="-3">.</tspan></text>
    <text x="424" y="464" class="ui" fill="#E2E8F0" font-size="11">2. Complete the <tspan fill="#10B981" font-weight="600">dashed parallelogram</tspan> when adding vectors.</text>
  </g>
</svg>`,
  SVG_TOPIC_03: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="100%" height="auto" font-family="system-ui, -apple-system, sans-serif">
  <defs>
    <marker id="arrow-cyan-03" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
    </marker>
    <marker id="arrow-red-03" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#F43F5E" />
    </marker>
    <marker id="arrow-green-03" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#10B981" />
    </marker>
    <marker id="arrow-amber-03" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#FBBF24" />
    </marker>
  </defs>

  <rect width="800" height="480" rx="12" fill="#0F172A" />
  <rect x="20" y="20" width="760" height="360" rx="10" fill="#1E293B" stroke="#334155" stroke-width="1.5" />
  <text x="400" y="46" fill="#F8FAFC" font-size="15" font-weight="700" text-anchor="middle">Parabolic Deflection of Electron (−e) in Uniform Electric Field E (CBSE 2026 Q24)</text>

  <!-- Upper Positive Plate (+ + +) -->
  <rect x="170" y="82" width="420" height="18" rx="4" fill="#38BDF8" fill-opacity="0.2" stroke="#38BDF8" stroke-width="2" />
  <text x="380" y="95" fill="#38BDF8" font-size="14" font-weight="800" text-anchor="middle">+   +   +   +   +   +   +   +   +   +   +   +</text>
  <text x="380" y="73" fill="#38BDF8" font-size="12" font-weight="700" text-anchor="middle">Upper Positive Plate (+σ)</text>

  <!-- Lower Negative Plate (- - -) -->
  <rect x="170" y="300" width="420" height="18" rx="4" fill="#F43F5E" fill-opacity="0.2" stroke="#F43F5E" stroke-width="2" />
  <text x="380" y="314" fill="#F43F5E" font-size="14" font-weight="800" text-anchor="middle">−   −   −   −   −   −   −   −   −   −   −   −</text>
  <text x="380" y="336" fill="#F43F5E" font-size="12" font-weight="700" text-anchor="middle">Lower Negative Plate (−σ)</text>

  <!-- Uniform Electric Field Lines E (Downward from + to -) -->
  <line x1="210" y1="108" x2="210" y2="290" stroke="#38BDF8" stroke-width="1.5" stroke-dasharray="5,5" marker-end="url(#arrow-cyan-03)" />
  <line x1="295" y1="108" x2="295" y2="290" stroke="#38BDF8" stroke-width="1.5" stroke-dasharray="5,5" marker-end="url(#arrow-cyan-03)" />
  <line x1="380" y1="108" x2="380" y2="290" stroke="#38BDF8" stroke-width="1.5" stroke-dasharray="5,5" marker-end="url(#arrow-cyan-03)" />
  <line x1="465" y1="108" x2="465" y2="290" stroke="#38BDF8" stroke-width="1.5" stroke-dasharray="5,5" marker-end="url(#arrow-cyan-03)" />
  <line x1="550" y1="108" x2="550" y2="290" stroke="#38BDF8" stroke-width="1.5" stroke-dasharray="5,5" marker-end="url(#arrow-cyan-03)" />
  <text x="238" y="275" fill="#38BDF8" font-size="13" font-weight="700">Uniform E ↓</text>

  <!-- Plate Separation d / L Callout on Left -->
  <line x1="135" y1="100" x2="135" y2="300" stroke="#94A3B8" stroke-width="1.5" marker-start="url(#arrow-cyan-03)" marker-end="url(#arrow-cyan-03)" />
  <text x="90" y="204" fill="#CBD5E1" font-size="12" font-weight="700" text-anchor="middle">Separation d</text>

  <!-- Plate Length x Callout at Bottom -->
  <line x1="170" y1="355" x2="590" y2="355" stroke="#FBBF24" stroke-width="2" marker-start="url(#arrow-amber-03)" marker-end="url(#arrow-amber-03)" />
  <text x="380" y="372" fill="#FBBF24" font-size="12" font-weight="700" text-anchor="middle">Horizontal Plate Length = x (Transit time t = x / uₓ)</text>

  <!-- Undeflected Horizontal Axis (x-axis) -->
  <line x1="70" y1="225" x2="720" y2="225" stroke="#64748B" stroke-width="1.5" stroke-dasharray="4,4" />
  <text x="735" y="229" fill="#94A3B8" font-size="12">+x</text>

  <!-- Electron Entering at x = 0 -->
  <circle cx="170" cy="225" r="12" fill="#F43F5E" stroke="#F8FAFC" stroke-width="2" />
  <text x="170" y="229" fill="#F8FAFC" font-size="11" font-weight="800" text-anchor="middle">−e</text>
  <line x1="95" y1="225" x2="152" y2="225" stroke="#10B981" stroke-width="2.5" marker-end="url(#arrow-green-03)" />
  <text x="115" y="212" fill="#10B981" font-size="12" font-weight="700">uₓ (const)</text>

  <!-- Upward Acceleration Vector on Electron -->
  <line x1="380" y1="198" x2="380" y2="142" stroke="#F43F5E" stroke-width="2.5" marker-end="url(#arrow-red-03)" />
  <text x="438" y="165" fill="#F43F5E" font-size="12" font-weight="700">F = −eE ↑ (a = eE/m)</text>

  <!-- Smooth Upward Parabolic Trajectory y = (1/2) a (x/ux)^2 -->
  <path d="M 170 225 Q 380 225 590 135" fill="none" stroke="#FBBF24" stroke-width="3.5" />
  <line x1="590" y1="135" x2="665" y2="103" stroke="#FBBF24" stroke-width="2.5" stroke-dasharray="4,4" marker-end="url(#arrow-amber-03)" />

  <!-- Vertical Deflection y at Exit x = L -->
  <line x1="590" y1="225" x2="590" y2="138" stroke="#10B981" stroke-width="2.5" marker-start="url(#arrow-green-03)" marker-end="url(#arrow-green-03)" />
  <rect x="602" y="152" width="166" height="58" rx="6" fill="#0F172A" stroke="#10B981" stroke-width="1.5" />
  <text x="685" y="172" fill="#10B981" font-size="12" font-weight="800" text-anchor="middle">Deflection y at Exit:</text>
  <text x="685" y="191" fill="#F8FAFC" font-size="12" font-weight="700" text-anchor="middle">y = ½ (eE / m)(x / uₓ)²</text>
  <text x="685" y="205" fill="#FBBF24" font-size="10" font-weight="600" text-anchor="middle">y ∝ |q / m|</text>

  <!-- Bottom Student Tip Banner -->
  <rect x="20" y="395" width="372" height="70" rx="8" fill="#1E293B" stroke="#FBBF24" stroke-width="1.5" />
  <text x="34" y="416" fill="#FBBF24" font-size="11" font-weight="800">WATCH THIS ANGLE / DIRECTION</text>
  <text x="34" y="435" fill="#E2E8F0" font-size="11">For electron (−e), acceleration a points opposite (180°)</text>
  <text x="34" y="451" fill="#E2E8F0" font-size="11">to E. Horizontal uₓ stays constant; vertical vᵧ = a·t grows.</text>

  <rect x="408" y="395" width="372" height="70" rx="8" fill="#1E293B" stroke="#10B981" stroke-width="1.5" />
  <text x="422" y="416" fill="#10B981" font-size="11" font-weight="800">DON'T LOSE 0.5 MARKS</text>
  <text x="422" y="435" fill="#E2E8F0" font-size="11">Curve −e toward the + plate (+q toward − plate) and</text>
  <text x="422" y="451" fill="#E2E8F0" font-size="11">always draw a smooth parabolic curve, never a straight line.</text>
</svg>`,
  SVG_TOPIC_04: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="100%" height="auto" font-family="system-ui, -apple-system, sans-serif">
  <defs>
    <marker id="arrow-cyan-04" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
    </marker>
    <marker id="arrow-green-04" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#10B981" />
    </marker>
  </defs>

  <rect width="800" height="480" rx="12" fill="#0F172A" />

  <!-- Left Panel: Canonical Field Line Patterns (Fig. 1.14) -->
  <rect x="20" y="20" width="370" height="360" rx="10" fill="#1E293B" stroke="#334155" stroke-width="1.5" />
  <text x="205" y="45" fill="#F8FAFC" font-size="14" font-weight="700" text-anchor="middle">1. Field Line Maps (NCERT Fig. 1.14)</text>

  <!-- Sub-diagram A: Dipole (+q and -q) -->
  <text x="205" y="72" fill="#94A3B8" font-size="12" font-weight="700" text-anchor="middle">(a) Dipole (+q to −q: Continuous, No Loops)</text>
  <!-- Curved field lines from +q (130,135) to -q (280,135) -->
  <path d="M 130 121 Q 205 65 276 121" fill="none" stroke="#38BDF8" stroke-width="2" marker-end="url(#arrow-cyan-04)" />
  <path d="M 130 149 Q 205 205 276 149" fill="none" stroke="#38BDF8" stroke-width="2" marker-end="url(#arrow-cyan-04)" />
  <path d="M 122 118 Q 205 35 288 118" fill="none" stroke="#38BDF8" stroke-width="1.5" marker-end="url(#arrow-cyan-04)" />
  <line x1="146" y1="135" x2="262" y2="135" stroke="#38BDF8" stroke-width="2.5" marker-end="url(#arrow-cyan-04)" />
  <line x1="114" y1="135" x2="65" y2="135" stroke="#38BDF8" stroke-width="2" marker-end="url(#arrow-cyan-04)" />
  <line x1="345" y1="135" x2="296" y2="135" stroke="#38BDF8" stroke-width="2" marker-end="url(#arrow-cyan-04)" />

  <circle cx="130" cy="135" r="15" fill="#0F172A" stroke="#38BDF8" stroke-width="2.5" />
  <text x="130" y="139" fill="#38BDF8" font-size="12" font-weight="800" text-anchor="middle">+q</text>
  <circle cx="280" cy="135" r="15" fill="#0F172A" stroke="#F43F5E" stroke-width="2.5" />
  <text x="280" y="139" fill="#F43F5E" font-size="12" font-weight="800" text-anchor="middle">−q</text>

  <!-- Divider -->
  <line x1="40" y1="205" x2="370" y2="205" stroke="#334155" stroke-width="1" />

  <!-- Sub-diagram B: Two Equal Positive Charges (+q, +q) -->
  <text x="205" y="228" fill="#94A3B8" font-size="12" font-weight="700" text-anchor="middle">(b) Like Charges (+q, +q: Lateral Repulsion)</text>
  <!-- Repelling curves near midpoint N (205,295) -->
  <path d="M 145 290 Q 190 290 192 238" fill="none" stroke="#38BDF8" stroke-width="2" marker-end="url(#arrow-cyan-04)" />
  <path d="M 145 300 Q 190 300 192 352" fill="none" stroke="#38BDF8" stroke-width="2" marker-end="url(#arrow-cyan-04)" />
  <path d="M 265 290 Q 220 290 218 238" fill="none" stroke="#38BDF8" stroke-width="2" marker-end="url(#arrow-cyan-04)" />
  <path d="M 265 300 Q 220 300 218 352" fill="none" stroke="#38BDF8" stroke-width="2" marker-end="url(#arrow-cyan-04)" />
  <line x1="114" y1="295" x2="65" y2="295" stroke="#38BDF8" stroke-width="2" marker-end="url(#arrow-cyan-04)" />
  <line x1="296" y1="295" x2="345" y2="295" stroke="#38BDF8" stroke-width="2" marker-end="url(#arrow-cyan-04)" />

  <circle cx="130" cy="295" r="15" fill="#0F172A" stroke="#38BDF8" stroke-width="2.5" />
  <text x="130" y="299" fill="#38BDF8" font-size="12" font-weight="800" text-anchor="middle">+q</text>
  <circle cx="280" cy="295" r="15" fill="#0F172A" stroke="#38BDF8" stroke-width="2.5" />
  <text x="280" y="299" fill="#38BDF8" font-size="12" font-weight="800" text-anchor="middle">+q</text>

  <!-- Neutral Point N -->
  <circle cx="205" cy="295" r="4" fill="#FBBF24" />
  <text x="205" y="368" fill="#FBBF24" font-size="11" font-weight="700" text-anchor="middle">Neutral Point N (E = 0, V ≠ 0)</text>

  <!-- Right Panel: Area Vector & Electric Flux (Fig. 1.15 & 1.16) -->
  <rect x="405" y="20" width="375" height="360" rx="10" fill="#1E293B" stroke="#334155" stroke-width="1.5" />
  <text x="592" y="45" fill="#F8FAFC" font-size="14" font-weight="700" text-anchor="middle">2. Area Vector ΔS & Flux Φ (Fig. 1.16)</text>

  <!-- Uniform Horizontal Electric Field Lines E -->
  <line x1="435" y1="120" x2="745" y2="120" stroke="#38BDF8" stroke-width="1.8" stroke-opacity="0.5" marker-end="url(#arrow-cyan-04)" />
  <line x1="435" y1="195" x2="755" y2="195" stroke="#38BDF8" stroke-width="3" marker-end="url(#arrow-cyan-04)" />
  <line x1="435" y1="270" x2="745" y2="270" stroke="#38BDF8" stroke-width="1.8" stroke-opacity="0.5" marker-end="url(#arrow-cyan-04)" />
  <text x="725" y="182" fill="#38BDF8" font-size="14" font-weight="800">E</text>

  <!-- Tilted Planar Surface Patch Delta S -->
  <polygon points="535,105 585,85 555,285 505,305" fill="#10B981" fill-opacity="0.2" stroke="#10B981" stroke-width="2.5" />
  <text x="488" y="102" fill="#10B981" font-size="13" font-weight="700">Surface ΔS</text>

  <!-- Outward Normal Unit Vector n-hat (tilted at theta = 35 deg to E) -->
  <line x1="545" y1="195" x2="685" y2="115" stroke="#10B981" stroke-width="3" marker-end="url(#arrow-green-04)" />
  <text x="692" y="108" fill="#10B981" font-size="13" font-weight="800">ΔS = ΔS n̂ (Normal)</text>

  <!-- Angle Theta Arc (Between E and Normal n-hat) -->
  <path d="M 615 195 A 70 70 0 0 0 605 161" fill="none" stroke="#FBBF24" stroke-width="2.5" />
  <text x="645" y="177" fill="#FBBF24" font-size="14" font-weight="800">θ (Use This!)</text>

  <!-- Angle Alpha Warning (Between Surface and E) -->
  <text x="592" y="332" fill="#F8FAFC" font-size="13" font-weight="700" text-anchor="middle">ΔΦ = E · ΔS = E ΔS cos θ</text>
  <text x="592" y="356" fill="#FBBF24" font-size="12" font-weight="700" text-anchor="middle">If surface makes angle α with E → Use θ = 90° − α</text>

  <!-- Bottom Student Tip Banner -->
  <rect x="20" y="395" width="372" height="70" rx="8" fill="#1E293B" stroke="#FBBF24" stroke-width="1.5" />
  <text x="34" y="416" fill="#FBBF24" font-size="11" font-weight="800">WATCH THIS ANGLE / DIRECTION</text>
  <text x="34" y="435" fill="#E2E8F0" font-size="11">In Φ = EA cos θ, θ is ALWAYS between E and normal n̂,</text>
  <text x="34" y="451" fill="#E2E8F0" font-size="11">NOT the angle α with the surface sheet (θ = 90° − α).</text>

  <rect x="408" y="395" width="372" height="70" rx="8" fill="#1E293B" stroke="#10B981" stroke-width="1.5" />
  <text x="422" y="416" fill="#10B981" font-size="11" font-weight="800">DON'T LOSE 0.5 MARKS</text>
  <text x="422" y="435" fill="#E2E8F0" font-size="11">Put arrowheads on all field lines, never cross two lines,</text>
  <text x="422" y="451" fill="#E2E8F0" font-size="11">and draw closed-surface dS pointing strictly outward.</text>
</svg>`,
  SVG_TOPIC_05: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="100%" height="auto" font-family="system-ui, -apple-system, sans-serif">
  <defs>
    <marker id="arrow-cyan-05" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
    </marker>
    <marker id="arrow-red-05" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#F43F5E" />
    </marker>
    <marker id="arrow-green-05" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#10B981" />
    </marker>
    <marker id="arrow-amber-05" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#FBBF24" />
    </marker>
  </defs>

  <rect width="800" height="480" rx="12" fill="#0F172A" />

  <!-- Left Panel: Axial Line Field (Fig. 1.17a) -->
  <rect x="20" y="20" width="370" height="360" rx="10" fill="#1E293B" stroke="#334155" stroke-width="1.5" />
  <text x="205" y="45" fill="#F8FAFC" font-size="14" font-weight="700" text-anchor="middle">1. Axial Line Field (E_axial ∥ p)</text>

  <!-- Dipole Axis Line -->
  <line x1="35" y1="190" x2="375" y2="190" stroke="#64748B" stroke-width="1.5" stroke-dasharray="4,4" />

  <!-- Charge -q, Midpoint O, Charge +q -->
  <circle cx="65" cy="190" r="14" fill="#0F172A" stroke="#F43F5E" stroke-width="2.5" />
  <text x="65" y="194" fill="#F43F5E" font-size="12" font-weight="800" text-anchor="middle">−q</text>

  <circle cx="120" cy="190" r="4" fill="#FBBF24" />
  <text x="120" y="212" fill="#FBBF24" font-size="12" font-weight="700" text-anchor="middle">O</text>

  <circle cx="175" cy="190" r="14" fill="#0F172A" stroke="#38BDF8" stroke-width="2.5" />
  <text x="175" y="194" fill="#38BDF8" font-size="12" font-weight="800" text-anchor="middle">+q</text>

  <!-- Dipole Moment Vector p (-q to +q) -->
  <line x1="85" y1="150" x2="155" y2="150" stroke="#10B981" stroke-width="3" marker-end="url(#arrow-green-05)" />
  <text x="120" y="140" fill="#10B981" font-size="12" font-weight="800" text-anchor="middle">p (−q → +q)</text>

  <!-- Distance 2a (a + a) and r -->
  <line x1="65" y1="230" x2="175" y2="230" stroke="#94A3B8" stroke-width="1.5" />
  <text x="120" y="246" fill="#CBD5E1" font-size="11" font-weight="700" text-anchor="middle">← a → ← a → (2a)</text>

  <line x1="120" y1="270" x2="280" y2="270" stroke="#FBBF24" stroke-width="1.5" marker-start="url(#arrow-amber-05)" marker-end="url(#arrow-amber-05)" />
  <text x="200" y="288" fill="#FBBF24" font-size="12" font-weight="700" text-anchor="middle">Distance r from O</text>

  <!-- Axial Point P (280, 190) -->
  <circle cx="280" cy="190" r="5" fill="#F8FAFC" />
  <text x="280" y="172" fill="#F8FAFC" font-size="13" font-weight="800" text-anchor="middle">P</text>

  <!-- Shorter inward E_-q and Longer outward E_+q -->
  <line x1="280" y1="190" x2="232" y2="190" stroke="#F43F5E" stroke-width="3" marker-end="url(#arrow-red-05)" />
  <text x="248" y="175" fill="#F43F5E" font-size="11" font-weight="700">E_−q</text>

  <line x1="280" y1="190" x2="368" y2="190" stroke="#38BDF8" stroke-width="3.5" marker-end="url(#arrow-cyan-05)" />
  <text x="335" y="175" fill="#38BDF8" font-size="11" font-weight="800">E_+q (Longer)</text>

  <text x="205" y="340" fill="#38BDF8" font-size="13" font-weight="800" text-anchor="middle">E_axial = +2p / (4πε₀ r³) (Along p, θ = 0°)</text>
  <text x="205" y="362" fill="#94A3B8" font-size="11" text-anchor="middle">|E_axial| = 2 |E_eq|</text>

  <!-- Right Panel: Equatorial Plane Field (Fig. 1.17b / CBSE 2026 Q31a) -->
  <rect x="405" y="20" width="375" height="360" rx="10" fill="#1E293B" stroke="#334155" stroke-width="1.5" />
  <text x="592" y="45" fill="#F8FAFC" font-size="14" font-weight="700" text-anchor="middle">2. Equatorial Plane (E_eq ∥ −p) [0.5M Diagram]</text>

  <!-- Base Charges +q (left: 485,305) and -q (right: 705,305) -->
  <line x1="485" y1="305" x2="705" y2="305" stroke="#94A3B8" stroke-width="2" />
  <circle cx="485" cy="305" r="14" fill="#0F172A" stroke="#38BDF8" stroke-width="2.5" />
  <text x="485" y="309" fill="#38BDF8" font-size="12" font-weight="800" text-anchor="middle">+q</text>

  <circle cx="595" cy="305" r="4" fill="#FBBF24" />
  <text x="595" y="325" fill="#FBBF24" font-size="12" font-weight="700" text-anchor="middle">O (a | a)</text>

  <circle cx="705" cy="305" r="14" fill="#0F172A" stroke="#F43F5E" stroke-width="2.5" />
  <text x="705" y="309" fill="#F43F5E" font-size="12" font-weight="800" text-anchor="middle">−q</text>

  <!-- Dipole Moment p pointing from -q (right) to +q (left) -->
  <line x1="665" y1="342" x2="525" y2="342" stroke="#10B981" stroke-width="2.5" marker-end="url(#arrow-green-05)" />
  <text x="595" y="360" fill="#10B981" font-size="12" font-weight="800" text-anchor="middle">← p (−q to +q)</text>

  <!-- Equatorial Triangle Sides & Height r to P (595, 145) -->
  <line x1="485" y1="305" x2="595" y2="145" stroke="#64748B" stroke-width="1.5" stroke-dasharray="4,4" />
  <line x1="705" y1="305" x2="595" y2="145" stroke="#64748B" stroke-width="1.5" stroke-dasharray="4,4" />
  <line x1="595" y1="305" x2="595" y2="145" stroke="#FBBF24" stroke-width="2" />
  <text x="608" y="245" fill="#FBBF24" font-size="12" font-weight="700">r</text>
  <text x="502" y="220" fill="#CBD5E1" font-size="11" transform="rotate(-55 502 220)">√(r² + a²)</text>
  <text x="518" y="298" fill="#FBBF24" font-size="12" font-weight="700">θ</text>
  <text x="670" y="298" fill="#FBBF24" font-size="12" font-weight="700">θ</text>

  <!-- Point P (595, 145) Vector Resolution -->
  <circle cx="595" cy="145" r="5" fill="#F8FAFC" />
  <!-- E_+q (up-right, away from +q) -->
  <line x1="595" y1="145" x2="642" y2="77" stroke="#38BDF8" stroke-width="2.5" marker-end="url(#arrow-cyan-05)" />
  <text x="662" y="82" fill="#38BDF8" font-size="11" font-weight="700">E_+q</text>
  <!-- E_-q (down-right, toward -q) -->
  <line x1="595" y1="145" x2="642" y2="213" stroke="#F43F5E" stroke-width="2.5" marker-end="url(#arrow-red-05)" />
  <text x="662" y="214" fill="#F43F5E" font-size="11" font-weight="700">E_−q</text>

  <!-- Vertical E sin theta components (Cancel) -->
  <line x1="595" y1="145" x2="595" y2="75" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="3,3" marker-end="url(#arrow-cyan-05)" />
  <text x="540" y="82" fill="#94A3B8" font-size="10">E sin θ (Cancels)</text>
  <line x1="595" y1="145" x2="595" y2="215" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="3,3" marker-end="url(#arrow-red-05)" />

  <!-- Resultant Horizontal E_eq = -2E cos theta p-hat -->
  <line x1="595" y1="145" x2="735" y2="145" stroke="#FBBF24" stroke-width="3.5" marker-end="url(#arrow-amber-05)" />
  <text x="705" y="132" fill="#FBBF24" font-size="12" font-weight="800" text-anchor="middle">E_eq = −p / (4πε₀ r³)</text>
  <text x="705" y="164" fill="#FBBF24" font-size="10" font-weight="700" text-anchor="middle">(2E cos θ, Opposite to p)</text>

  <!-- Bottom Student Tip Banner -->
  <rect x="20" y="395" width="372" height="70" rx="8" fill="#1E293B" stroke="#FBBF24" stroke-width="1.5" />
  <text x="34" y="416" fill="#FBBF24" font-size="11" font-weight="800">WATCH THIS ANGLE / DIRECTION</text>
  <text x="34" y="435" fill="#E2E8F0" font-size="11">p always points −q → +q. E_axial is along p (0°), while</text>
  <text x="34" y="451" fill="#E2E8F0" font-size="11">E_eq points in the opposite direction to p (180°, −p̂).</text>

  <rect x="408" y="395" width="372" height="70" rx="8" fill="#1E293B" stroke="#10B981" stroke-width="1.5" />
  <text x="422" y="416" fill="#10B981" font-size="11" font-weight="800">DON'T LOSE 0.5 MARKS</text>
  <text x="422" y="435" fill="#E2E8F0" font-size="11">CBSE 2026 reserves 0.5M for the labeled equatorial triangle</text>
  <text x="422" y="451" fill="#E2E8F0" font-size="11">showing 2a, r, θ and resolved vectors E_+q, E_−q & E_eq.</text>
</svg>`,
  SVG_TOPIC_06: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="100%" height="auto" font-family="system-ui, -apple-system, sans-serif">
  <defs>
    <marker id="arrow-cyan-06" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
    </marker>
    <marker id="arrow-red-06" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#F43F5E" />
    </marker>
    <marker id="arrow-green-06" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#10B981" />
    </marker>
    <marker id="arrow-amber-06" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#FBBF24" />
    </marker>
  </defs>

  <rect width="800" height="480" rx="12" fill="#0F172A" />

  <!-- Left Panel: Torque on Dipole in Uniform E (Fig. 1.19) -->
  <rect x="20" y="20" width="420" height="360" rx="10" fill="#1E293B" stroke="#334155" stroke-width="1.5" />
  <text x="230" y="45" fill="#F8FAFC" font-size="14" font-weight="700" text-anchor="middle">1. Uniform Field E: F_net = 0, Torque τ = p × E</text>

  <!-- Parallel Equidistant Uniform Field Lines E -->
  <line x1="45" y1="95" x2="415" y2="95" stroke="#38BDF8" stroke-width="1.5" stroke-opacity="0.45" marker-end="url(#arrow-cyan-06)" />
  <line x1="45" y1="165" x2="415" y2="165" stroke="#38BDF8" stroke-width="1.5" stroke-opacity="0.45" marker-end="url(#arrow-cyan-06)" />
  <line x1="45" y1="235" x2="415" y2="235" stroke="#38BDF8" stroke-width="1.5" stroke-opacity="0.45" marker-end="url(#arrow-cyan-06)" />
  <line x1="45" y1="305" x2="415" y2="305" stroke="#38BDF8" stroke-width="1.5" stroke-opacity="0.45" marker-end="url(#arrow-cyan-06)" />
  <text x="395" y="84" fill="#38BDF8" font-size="12" font-weight="700">Uniform E</text>

  <!-- Right-Triangle Lever Arm Construction -->
  <!-- -q at (130, 275), +q at (290, 125), Corner C at (290, 275) -->
  <line x1="130" y1="275" x2="290" y2="275" stroke="#94A3B8" stroke-width="1.5" stroke-dasharray="5,5" />
  <line x1="290" y1="125" x2="290" y2="275" stroke="#FBBF24" stroke-width="2.5" stroke-dasharray="5,5" />
  <rect x="278" y="263" width="12" height="12" fill="none" stroke="#FBBF24" stroke-width="1.5" />
  <text x="348" y="205" fill="#FBBF24" font-size="13" font-weight="800" text-anchor="middle">Arm = 2a sin θ</text>
  <text x="210" y="294" fill="#94A3B8" font-size="12" text-anchor="middle">2a cos θ</text>

  <!-- Dipole Rod (Length 2a) & Vector p -->
  <line x1="130" y1="275" x2="290" y2="125" stroke="#E2E8F0" stroke-width="4" />
  <line x1="175" y1="233" x2="245" y2="167" stroke="#10B981" stroke-width="3.5" marker-end="url(#arrow-green-06)" />
  <text x="182" y="185" fill="#10B981" font-size="13" font-weight="800">p (2a)</text>

  <!-- Angle Theta Arc -->
  <path d="M 185 275 A 55 55 0 0 0 170 237" fill="none" stroke="#FBBF24" stroke-width="2" />
  <text x="198" y="262" fill="#FBBF24" font-size="13" font-weight="800">θ</text>

  <!-- Charge -q & Force -qE -->
  <circle cx="130" cy="275" r="14" fill="#0F172A" stroke="#F43F5E" stroke-width="2.5" />
  <text x="130" y="279" fill="#F43F5E" font-size="12" font-weight="800" text-anchor="middle">−q</text>
  <line x1="116" y1="275" x2="52" y2="275" stroke="#F43F5E" stroke-width="3" marker-end="url(#arrow-red-06)" />
  <text x="78" y="262" fill="#F43F5E" font-size="12" font-weight="800">−qE</text>

  <!-- Charge +q & Force +qE -->
  <circle cx="290" cy="125" r="14" fill="#0F172A" stroke="#38BDF8" stroke-width="2.5" />
  <text x="290" y="129" fill="#38BDF8" font-size="12" font-weight="800" text-anchor="middle">+q</text>
  <line x1="304" y1="125" x2="372" y2="125" stroke="#38BDF8" stroke-width="3" marker-end="url(#arrow-cyan-06)" />
  <text x="342" y="112" fill="#38BDF8" font-size="12" font-weight="800">+qE</text>

  <text x="230" y="352" fill="#FBBF24" font-size="13" font-weight="800" text-anchor="middle">τ = (qE)(2a sin θ) = pE sin θ (Unit: N m)</text>

  <!-- Right Panel: Non-Uniform Field Net Force (Fig. 1.20) -->
  <rect x="455" y="20" width="325" height="360" rx="10" fill="#1E293B" stroke="#334155" stroke-width="1.5" />
  <text x="617" y="45" fill="#F8FAFC" font-size="14" font-weight="700" text-anchor="middle">2. Non-Uniform Field (F_net ≠ 0)</text>

  <!-- Case A: p parallel to increasing E (theta = 0) -->
  <rect x="472" y="65" width="290" height="140" rx="8" fill="#0F172A" stroke="#334155" stroke-width="1" />
  <text x="617" y="86" fill="#10B981" font-size="12" font-weight="700" text-anchor="middle">Case (a): p ∥ E (θ = 0°, Comb & Paper)</text>
  <text x="510" y="106" fill="#94A3B8" font-size="10">Weak E</text>
  <text x="715" y="106" fill="#38BDF8" font-size="10" font-weight="700">Strong E →</text>

  <circle cx="550" cy="138" r="12" fill="#0F172A" stroke="#F43F5E" stroke-width="2" />
  <text x="550" y="142" fill="#F43F5E" font-size="11" font-weight="700" text-anchor="middle">−q</text>
  <line x1="538" y1="138" x2="502" y2="138" stroke="#F43F5E" stroke-width="2" marker-end="url(#arrow-red-06)" />

  <line x1="562" y1="138" x2="658" y2="138" stroke="#10B981" stroke-width="3" marker-end="url(#arrow-green-06)" />
  <text x="610" y="128" fill="#10B981" font-size="11" font-weight="700" text-anchor="middle">p →</text>

  <circle cx="670" cy="138" r="12" fill="#0F172A" stroke="#38BDF8" stroke-width="2" />
  <text x="670" y="142" fill="#38BDF8" font-size="11" font-weight="700" text-anchor="middle">+q</text>
  <line x1="682" y1="138" x2="748" y2="138" stroke="#38BDF8" stroke-width="3.5" marker-end="url(#arrow-cyan-06)" />

  <text x="617" y="188" fill="#38BDF8" font-size="11" font-weight="700" text-anchor="middle">Net Force → Toward Increasing Field</text>

  <!-- Case B: p opposite to E (theta = 180) -->
  <rect x="472" y="220" width="290" height="140" rx="8" fill="#0F172A" stroke="#334155" stroke-width="1" />
  <text x="617" y="241" fill="#FBBF24" font-size="12" font-weight="700" text-anchor="middle">Case (b): p Opposite to E (θ = 180°)</text>

  <circle cx="550" cy="293" r="12" fill="#0F172A" stroke="#38BDF8" stroke-width="2" />
  <text x="550" y="297" fill="#38BDF8" font-size="11" font-weight="700" text-anchor="middle">+q</text>
  <line x1="562" y1="293" x2="595" y2="293" stroke="#38BDF8" stroke-width="2" marker-end="url(#arrow-cyan-06)" />

  <line x1="658" y1="293" x2="562" y2="293" stroke="#10B981" stroke-width="2.5" marker-end="url(#arrow-green-06)" />
  <text x="610" y="282" fill="#10B981" font-size="11" font-weight="700" text-anchor="middle">← p</text>

  <circle cx="670" cy="293" r="12" fill="#0F172A" stroke="#F43F5E" stroke-width="2" />
  <text x="670" y="297" fill="#F43F5E" font-size="11" font-weight="700" text-anchor="middle">−q</text>
  <line x1="658" y1="293" x2="590" y2="293" stroke="#F43F5E" stroke-width="3.5" marker-end="url(#arrow-red-06)" />

  <text x="617" y="343" fill="#F43F5E" font-size="11" font-weight="700" text-anchor="middle">← Net Force Toward Decreasing Field</text>

  <!-- Bottom Student Tip Banner -->
  <rect x="20" y="395" width="372" height="70" rx="8" fill="#1E293B" stroke="#FBBF24" stroke-width="1.5" />
  <text x="34" y="416" fill="#FBBF24" font-size="11" font-weight="800">WATCH THIS ANGLE / DIRECTION</text>
  <text x="34" y="435" fill="#E2E8F0" font-size="11">θ is between p and E. Write τ = p × E (never E × p!),</text>
  <text x="34" y="451" fill="#E2E8F0" font-size="11">which points perpendicular to the plane by right-hand rule.</text>

  <rect x="408" y="395" width="372" height="70" rx="8" fill="#1E293B" stroke="#10B981" stroke-width="1.5" />
  <text x="422" y="416" fill="#10B981" font-size="11" font-weight="800">DON'T LOSE 0.5 MARKS</text>
  <text x="422" y="435" fill="#E2E8F0" font-size="11">Always draw opposite force arrows +qE and −qE at the ends</text>
  <text x="422" y="451" fill="#E2E8F0" font-size="11">and label the perpendicular lever arm as 2a sin θ.</text>
</svg>`,
  SVG_TOPIC_07: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="100%" height="auto" font-family="system-ui, -apple-system, sans-serif">
  <defs>
    <marker id="arrow-cyan-07" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
    </marker>
    <marker id="arrow-red-07" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#F43F5E" />
    </marker>
    <marker id="arrow-green-07" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#10B981" />
    </marker>
  </defs>

  <rect width="800" height="480" rx="12" fill="#0F172A" />

  <!-- Left Panel: 3D Cube in E(x) i-hat (Fig. 1.24 / CBSE 2026 Q33b-ii) -->
  <rect x="20" y="20" width="380" height="360" rx="10" fill="#1E293B" stroke="#334155" stroke-width="1.5" />
  <text x="210" y="45" fill="#F8FAFC" font-size="14" font-weight="700" text-anchor="middle">1. Cube of Side L in E(x) = (Ax + B)î (Fig. 1.24)</text>

  <!-- Coordinate Axes -->
  <line x1="75" y1="285" x2="75" y2="85" stroke="#64748B" stroke-width="1.5" />
  <line x1="75" y1="285" x2="375" y2="285" stroke="#64748B" stroke-width="1.5" />
  <line x1="75" y1="285" x2="35" y2="325" stroke="#64748B" stroke-width="1.5" />
  <text x="72" y="76" fill="#94A3B8" font-size="11">y</text>
  <text x="380" y="289" fill="#94A3B8" font-size="11">x</text>
  <text x="24" y="335" fill="#94A3B8" font-size="11">z</text>

  <!-- Shaded Left Face at x = x_L (x = 0 or a) -->
  <polygon points="135,165 170,130 170,250 135,285" fill="#F43F5E" fill-opacity="0.22" stroke="#F43F5E" stroke-width="2" />
  <!-- Shaded Right Face at x = x_R (x = L or 2a) -->
  <polygon points="255,165 290,130 290,250 255,285" fill="#10B981" fill-opacity="0.22" stroke="#10B981" stroke-width="2" />

  <!-- Connecting Cube Edges -->
  <line x1="135" y1="165" x2="255" y2="165" stroke="#CBD5E1" stroke-width="1.8" />
  <line x1="170" y1="130" x2="290" y2="130" stroke="#CBD5E1" stroke-width="1.8" />
  <line x1="135" y1="285" x2="255" y2="285" stroke="#CBD5E1" stroke-width="1.8" />
  <line x1="170" y1="250" x2="290" y2="250" stroke="#CBD5E1" stroke-width="1.5" stroke-dasharray="4,4" />

  <!-- Outward Normals n_L = -i and n_R = +i -->
  <line x1="150" y1="210" x2="90" y2="210" stroke="#F43F5E" stroke-width="3" marker-end="url(#arrow-red-07)" />
  <text x="85" y="196" fill="#F43F5E" font-size="12" font-weight="800" text-anchor="middle">n̂_L = −î</text>
  <text x="85" y="232" fill="#F43F5E" font-size="11" font-weight="700" text-anchor="middle">(θ = 180°)</text>

  <line x1="272" y1="210" x2="342" y2="210" stroke="#10B981" stroke-width="3" marker-end="url(#arrow-green-07)" />
  <text x="335" y="196" fill="#10B981" font-size="12" font-weight="800" text-anchor="middle">n̂_R = +î</text>
  <text x="335" y="232" fill="#10B981" font-size="11" font-weight="700" text-anchor="middle">(θ = 0°)</text>

  <!-- Electric Field E(x) Arrow -->
  <line x1="165" y1="102" x2="275" y2="102" stroke="#38BDF8" stroke-width="3" marker-end="url(#arrow-cyan-07)" />
  <text x="220" y="92" fill="#38BDF8" font-size="12" font-weight="800" text-anchor="middle">E(x) along +î</text>

  <!-- Face x-coordinate labels -->
  <text x="142" y="308" fill="#FBBF24" font-size="11" font-weight="700" text-anchor="middle">x = x_L</text>
  <text x="262" y="308" fill="#FBBF24" font-size="11" font-weight="700" text-anchor="middle">x = x_R</text>

  <text x="210" y="342" fill="#F8FAFC" font-size="12" font-weight="700" text-anchor="middle">Φ_net = Φ_R + Φ_L = [E(x_R) − E(x_L)] L²</text>
  <text x="210" y="364" fill="#10B981" font-size="12" font-weight="700" text-anchor="middle">4 Side Faces: n̂ ⊥ E (θ = 90° → Φ_sides = 0)</text>

  <!-- Right Panel: Cylinder in Diverging Field E = +/- E0 i-hat (Fig. 1.25 / CBSE 2025 Q23) -->
  <rect x="415" y="20" width="365" height="360" rx="10" fill="#1E293B" stroke="#334155" stroke-width="1.5" />
  <text x="597" y="45" fill="#F8FAFC" font-size="14" font-weight="700" text-anchor="middle">2. Cylinder in Piecewise Field (Fig. 1.25)</text>

  <!-- Cylinder Body -->
  <line x1="505" y1="150" x2="690" y2="150" stroke="#CBD5E1" stroke-width="2" />
  <line x1="505" y1="250" x2="690" y2="250" stroke="#CBD5E1" stroke-width="2" />
  <ellipse cx="505" cy="200" rx="18" ry="50" fill="#10B981" fill-opacity="0.2" stroke="#10B981" stroke-width="2" />
  <ellipse cx="690" cy="200" rx="18" ry="50" fill="#10B981" fill-opacity="0.2" stroke="#10B981" stroke-width="2" />

  <!-- Center Origin Line x = 0 -->
  <line x1="597" y1="120" x2="597" y2="280" stroke="#FBBF24" stroke-width="1.5" stroke-dasharray="4,4" />
  <text x="597" y="112" fill="#FBBF24" font-size="11" font-weight="700" text-anchor="middle">x = 0</text>

  <!-- Left Cap: E_L and n_L both point Left (theta = 0!) -->
  <line x1="505" y1="188" x2="438" y2="188" stroke="#10B981" stroke-width="2.5" marker-end="url(#arrow-green-07)" />
  <text x="462" y="176" fill="#10B981" font-size="11" font-weight="800">n̂_L</text>
  <line x1="505" y1="212" x2="438" y2="212" stroke="#38BDF8" stroke-width="2.5" marker-end="url(#arrow-cyan-07)" />
  <text x="462" y="232" fill="#38BDF8" font-size="11" font-weight="800">E = −E₀î</text>

  <!-- Right Cap: E_R and n_R both point Right (theta = 0!) -->
  <line x1="690" y1="188" x2="757" y2="188" stroke="#10B981" stroke-width="2.5" marker-end="url(#arrow-green-07)" />
  <text x="730" y="176" fill="#10B981" font-size="11" font-weight="800">n̂_R</text>
  <line x1="690" y1="212" x2="757" y2="212" stroke="#38BDF8" stroke-width="2.5" marker-end="url(#arrow-cyan-07)" />
  <text x="730" y="232" fill="#38BDF8" font-size="11" font-weight="800">E = +E₀î</text>

  <!-- Curved Wall Normal -->
  <line x1="597" y1="150" x2="597" y2="95" stroke="#10B981" stroke-width="2" marker-end="url(#arrow-green-07)" />
  <text x="642" y="102" fill="#10B981" font-size="11" font-weight="700">n̂_curved (θ = 90°)</text>

  <text x="597" y="325" fill="#FBBF24" font-size="12" font-weight="700" text-anchor="middle">When E diverges outward on BOTH caps (θ = 0°):</text>
  <text x="597" y="348" fill="#F8FAFC" font-size="13" font-weight="800" text-anchor="middle">Φ_net = +E₀(πR²) + E₀(πR²) = 2πR²E₀</text>
  <text x="597" y="368" fill="#10B981" font-size="12" font-weight="700" text-anchor="middle">Enclosed Charge: q_in = ε₀ Φ_net</text>

  <!-- Bottom Student Tip Banner -->
  <rect x="20" y="395" width="372" height="70" rx="8" fill="#1E293B" stroke="#FBBF24" stroke-width="1.5" />
  <text x="34" y="416" fill="#FBBF24" font-size="11" font-weight="800">WATCH THIS ANGLE / DIRECTION</text>
  <text x="34" y="435" fill="#E2E8F0" font-size="11">For one-way E along +î: left face has θ = 180° (Φ_L = −E_L A)</text>
  <text x="34" y="451" fill="#E2E8F0" font-size="11">and right face has θ = 0° (Φ_R = +E_R A), so subtract them!</text>

  <rect x="408" y="395" width="372" height="70" rx="8" fill="#1E293B" stroke="#10B981" stroke-width="1.5" />
  <text x="422" y="416" fill="#10B981" font-size="11" font-weight="800">DON'T LOSE 0.5 MARKS</text>
  <text x="422" y="435" fill="#E2E8F0" font-size="11">Always draw outward normal arrows n̂_L and n̂_R pointing</text>
  <text x="422" y="451" fill="#E2E8F0" font-size="11">away from the inside of the cube or cylinder on both ends.</text>
</svg>`,
  SVG_TOPIC_08: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 480" width="100%" height="auto" font-family="system-ui, -apple-system, sans-serif">
  <defs>
    <marker id="arrow-cyan-08" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#38BDF8" />
    </marker>
    <marker id="arrow-green-08" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
      <path d="M 0 1 L 10 5 L 0 9 z" fill="#10B981" />
    </marker>
  </defs>

  <rect width="800" height="480" rx="12" fill="#0F172A" />

  <!-- Panel 1: Infinite Line Charge (Fig. 1.26b) -->
  <rect x="16" y="20" width="248" height="360" rx="10" fill="#1E293B" stroke="#334155" stroke-width="1.5" />
  <text x="140" y="44" fill="#F8FAFC" font-size="13" font-weight="700" text-anchor="middle">1. Infinite Wire (λ)</text>

  <!-- Vertical Charged Wire -->
  <line x1="140" y1="65" x2="140" y2="310" stroke="#38BDF8" stroke-width="3.5" />
  <text x="130" y="85" fill="#38BDF8" font-size="11" font-weight="800">+</text>
  <text x="130" y="140" fill="#38BDF8" font-size="11" font-weight="800">+</text>
  <text x="130" y="195" fill="#38BDF8" font-size="11" font-weight="800">+</text>
  <text x="130" y="250" fill="#38BDF8" font-size="11" font-weight="800">+</text>

  <!-- Coaxial Cylindrical Gaussian Surface -->
  <ellipse cx="140" cy="115" rx="52" ry="14" fill="#10B981" fill-opacity="0.12" stroke="#10B981" stroke-width="1.8" stroke-dasharray="5,5" />
  <ellipse cx="140" cy="265" rx="52" ry="14" fill="#10B981" fill-opacity="0.12" stroke="#10B981" stroke-width="1.8" stroke-dasharray="5,5" />
  <line x1="88" y1="115" x2="88" y2="265" stroke="#10B981" stroke-width="1.8" stroke-dasharray="5,5" />
  <line x1="192" y1="115" x2="192" y2="265" stroke="#10B981" stroke-width="1.8" stroke-dasharray="5,5" />

  <!-- Top Cap Normal (theta = 90 deg -> Flux = 0) -->
  <line x1="140" y1="115" x2="140" y2="75" stroke="#10B981" stroke-width="2" marker-end="url(#arrow-green-08)" />
  <text x="190" y="88" fill="#FBBF24" font-size="10" font-weight="700">Cap: θ=90° (Φ=0)</text>

  <!-- Curved Wall Radial E and dS (theta = 0 deg) -->
  <line x1="192" y1="185" x2="242" y2="185" stroke="#38BDF8" stroke-width="2.5" marker-end="url(#arrow-cyan-08)" />
  <line x1="192" y1="202" x2="235" y2="202" stroke="#10B981" stroke-width="2.5" marker-end="url(#arrow-green-08)" />
  <text x="225" y="175" fill="#38BDF8" font-size="11" font-weight="800">E ∥ dS</text>
  <text x="222" y="220" fill="#10B981" font-size="10" font-weight="700">(θ = 0°)</text>

  <!-- Radius r & Length l -->
  <line x1="140" y1="240" x2="192" y2="240" stroke="#FBBF24" stroke-width="1.5" />
  <text x="166" y="234" fill="#FBBF24" font-size="11" font-weight="700" text-anchor="middle">r</text>

  <text x="140" y="335" fill="#F8FAFC" font-size="12" font-weight="700" text-anchor="middle">E(2πrl) = λl / ε₀</text>
  <text x="140" y="358" fill="#38BDF8" font-size="13" font-weight="800" text-anchor="middle">E = (λ / 2πε₀r) n̂</text>

  <!-- Panel 2: Infinite Plane Sheet (Fig. 1.27 / CBSE 2026 Q22a) -->
  <rect x="276" y="20" width="248" height="360" rx="10" fill="#1E293B" stroke="#334155" stroke-width="1.5" />
  <text x="400" y="44" fill="#F8FAFC" font-size="13" font-weight="700" text-anchor="middle">2. Infinite Plane Sheet (σ)</text>

  <!-- Tilted Plane Sheet -->
  <polygon points="385,75 425,60 425,290 385,305" fill="#38BDF8" fill-opacity="0.18" stroke="#38BDF8" stroke-width="2" />
  <text x="405" y="102" fill="#38BDF8" font-size="12" font-weight="800" text-anchor="middle">+σ</text>
  <text x="405" y="275" fill="#38BDF8" font-size="12" font-weight="800" text-anchor="middle">+σ</text>

  <!-- Horizontal Pillbox / Rectangular Box Piercing Sheet -->
  <rect x="325" y="162" width="150" height="46" fill="#10B981" fill-opacity="0.15" stroke="#10B981" stroke-width="2" stroke-dasharray="5,5" />
  <text x="342" y="154" fill="#FBBF24" font-size="10" font-weight="700">Face 2 (A)</text>
  <text x="458" y="154" fill="#FBBF24" font-size="10" font-weight="700">Face 1 (A)</text>

  <!-- Left End Face 2: Outward E and dS -->
  <line x1="325" y1="176" x2="285" y2="176" stroke="#38BDF8" stroke-width="2.5" marker-end="url(#arrow-cyan-08)" />
  <line x1="325" y1="194" x2="285" y2="194" stroke="#10B981" stroke-width="2.5" marker-end="url(#arrow-green-08)" />
  <text x="305" y="222" fill="#38BDF8" font-size="10" font-weight="700" text-anchor="middle">E ∥ dS</text>

  <!-- Right End Face 1: Outward E and dS -->
  <line x1="475" y1="176" x2="515" y2="176" stroke="#38BDF8" stroke-width="2.5" marker-end="url(#arrow-cyan-08)" />
  <line x1="475" y1="194" x2="515" y2="194" stroke="#10B981" stroke-width="2.5" marker-end="url(#arrow-green-08)" />
  <text x="495" y="222" fill="#38BDF8" font-size="10" font-weight="700" text-anchor="middle">E ∥ dS</text>

  <text x="400" y="335" fill="#F8FAFC" font-size="12" font-weight="700" text-anchor="middle">EA + EA = 2EA = σA / ε₀</text>
  <text x="400" y="358" fill="#38BDF8" font-size="13" font-weight="800" text-anchor="middle">E = (σ / 2ε₀) n̂ (Const!)</text>

  <!-- Panel 3: Thin Spherical Shell (Fig. 1.28) -->
  <rect x="536" y="20" width="248" height="360" rx="10" fill="#1E293B" stroke="#334155" stroke-width="1.5" />
  <text x="660" y="44" fill="#F8FAFC" font-size="13" font-weight="700" text-anchor="middle">3. Thin Spherical Shell (R)</text>

  <!-- Outer Gaussian Sphere (r > R) -->
  <circle cx="660" cy="185" r="86" fill="none" stroke="#10B981" stroke-width="1.8" stroke-dasharray="5,5" />
  <text x="660" y="88" fill="#10B981" font-size="10" font-weight="700" text-anchor="middle">Outer Surface (r > R)</text>

  <!-- Charged Spherical Shell of Radius R -->
  <circle cx="660" cy="185" r="54" fill="#38BDF8" fill-opacity="0.12" stroke="#38BDF8" stroke-width="2.5" />
  <line x1="660" y1="185" x2="706" y2="157" stroke="#FBBF24" stroke-width="1.8" />
  <text x="688" y="166" fill="#FBBF24" font-size="11" font-weight="800">R</text>

  <!-- Inner Gaussian Sphere (r < R: E_in = 0) -->
  <circle cx="660" cy="185" r="28" fill="#F43F5E" fill-opacity="0.15" stroke="#F43F5E" stroke-width="1.5" stroke-dasharray="3,3" />
  <text x="660" y="189" fill="#F43F5E" font-size="10" font-weight="800" text-anchor="middle">E_in = 0</text>

  <!-- Outward E and dS on Outer Sphere -->
  <line x1="746" y1="185" x2="778" y2="185" stroke="#38BDF8" stroke-width="2.5" marker-end="url(#arrow-cyan-08)" />
  <line x1="742" y1="202" x2="774" y2="208" stroke="#10B981" stroke-width="2" marker-end="url(#arrow-green-08)" />
  <text x="760" y="175" fill="#38BDF8" font-size="10" font-weight="800">E ∥ dS</text>

  <text x="660" y="335" fill="#F8FAFC" font-size="12" font-weight="700" text-anchor="middle">Out (r ≥ R): E = q / (4πε₀r²)</text>
  <text x="660" y="358" fill="#F43F5E" font-size="13" font-weight="800" text-anchor="middle">Inside (r < R): q_in = 0 → E = 0</text>

  <!-- Bottom Student Tip Banner -->
  <rect x="20" y="395" width="372" height="70" rx="8" fill="#1E293B" stroke="#FBBF24" stroke-width="1.5" />
  <text x="34" y="416" fill="#FBBF24" font-size="11" font-weight="800">WATCH THIS ANGLE / DIRECTION</text>
  <text x="34" y="435" fill="#E2E8F0" font-size="11">Wire: Flat caps have θ = 90° (Φ = 0), curved wall has θ = 0°.</text>
  <text x="34" y="451" fill="#E2E8F0" font-size="11">Sheet: Flat caps have θ = 0° (Φ = 2EA), side walls have θ = 90°.</text>

  <rect x="408" y="395" width="372" height="70" rx="8" fill="#1E293B" stroke="#10B981" stroke-width="1.5" />
  <text x="422" y="416" fill="#10B981" font-size="11" font-weight="800">DON'T LOSE 0.5 MARKS</text>
  <text x="422" y="435" fill="#E2E8F0" font-size="11">In CBSE 2026 (Q22a), 0.5M is reserved for drawing the pillbox</text>
  <text x="422" y="451" fill="#E2E8F0" font-size="11">cutting the sheet with outward E arrows on both faces 1 & 2.</text>
</svg>`,
};