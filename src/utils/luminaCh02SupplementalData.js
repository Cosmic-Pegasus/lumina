// Complete supplemental Chapter 2 (Electrostatic Potential & Capacitance) items
// Ensures 100% relational integrity across TOPIC_01..TOPIC_12, DERIV_01..DERIV_16,
// GRAPH_01..GRAPH_12, ARCH_Q01..ARCH_Q18, and Q_01..Q_75 when partial batch files are loaded.

export const SUPPLEMENTAL_TOPICS = [
  {
    topic_id: "TOPIC_09",
    topic_title: "Dielectrics and Electric Polarisation",
    ncert_section: "2.10",
    question_types_asked: [
      "1M/2M Conceptual difference between polar and non-polar dielectrics with molecular examples",
      "2M Explanation of electric polarisation P = chi_e E and reduction of internal field E_net = E_0 / K",
      "1M Assertion-Reason on dielectric strength vs dielectric constant K"
    ],
    board_exam_importance: "Medium",
    is_must_do_to_pass: false,
    level_1_pass_guarantee: {
      section_heading: "Level 1: Must-Know Basics & Board Answers",
      what_it_actually_means:
        "Unlike metallic conductors where free electrons drift all the way across the material to cancel the internal electric field to zero, dielectrics are insulators whose charges are tightly bound within molecules. When an external electric field E_0 is applied, positive and negative molecular charge centres stretch or align slightly to create induced surface charges (-sigma_p and +sigma_p) whose opposing field E_p weakens—but never completely cancels—the internal field to E = E_0 / K.",
      diagram_guides: [
        {
          diagram_id: "SVG_TOPIC_09_L1_A",
          diagram_title: "Non-Polar vs. Polar Molecules in Zero and External Electric Field",
          ncert_figure_reference: "NCERT Figs. 2.19 & 2.20",
          what_to_draw:
            "Left panel (E = 0): Show non-polar molecules with concentric +/- centres (p = 0) and polar molecules with permanent dipoles oriented randomly (net P = 0). Right panel (E > 0): Show induced stretching/alignment along E⃗ producing net dipole moment per unit volume P⃗.",
          angle_or_direction_mistake_to_avoid:
            "Never draw induced dipole moment p⃗ opposite to E⃗; individual molecular dipoles stretch with -q upstream and +q downstream along E⃗.",
          how_not_to_lose_half_mark:
            "Label E⃗ = 0 (random orientation, net P⃗ = 0) and E⃗ ≠ 0 (aligned dipoles along E⃗, P⃗ = χ_e E⃗).",
          svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 300' role='img' aria-label='Non-polar and polar dielectric molecules in zero and applied external electric field'><rect x='20' y='30' width='245' height='240' rx='10' fill='#f8fafc' stroke='#94a3b8' stroke-width='1.5'/><rect x='295' y='30' width='245' height='240' rx='10' fill='#f8fafc' stroke='#2563eb' stroke-width='1.5'/><text x='55' y='56' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>(a) E⃗ = 0 (Net P⃗ = 0)</text><text x='325' y='56' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>(b) E⃗ &gt; 0 (Aligned P⃗)</text><circle cx='85' cy='115' r='20' fill='#e2e8f0' stroke='#111827' stroke-width='2'/><text x='77' y='120' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>±</text><circle cx='185' cy='115' r='20' fill='#e2e8f0' stroke='#111827' stroke-width='2'/><text x='177' y='120' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>±</text><ellipse cx='90' cy='200' rx='26' ry='14' transform='rotate(-35 90 200)' fill='#dbeafe' stroke='#1d4ed8' stroke-width='2'/><text x='74' y='205' font-family='sans-serif' font-size='12' font-weight='600' fill='#111827'>−  +</text><ellipse cx='190' cy='200' rx='26' ry='14' transform='rotate(50 190 200)' fill='#dbeafe' stroke='#1d4ed8' stroke-width='2'/><text x='176' y='205' font-family='sans-serif' font-size='12' font-weight='600' fill='#111827'>+  −</text><ellipse cx='365' cy='125' rx='30' ry='15' fill='#fee2e2' stroke='#dc2626' stroke-width='2'/><text x='346' y='130' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>−    +</text><ellipse cx='465' cy='125' rx='30' ry='15' fill='#fee2e2' stroke='#dc2626' stroke-width='2'/><text x='446' y='130' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>−    +</text><ellipse cx='365' cy='195' rx='30' ry='15' fill='#dbeafe' stroke='#2563eb' stroke-width='2'/><text x='346' y='200' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>−    +</text><ellipse cx='465' cy='195' rx='30' ry='15' fill='#dbeafe' stroke='#2563eb' stroke-width='2'/><text x='446' y='200' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>−    +</text><line x1='320' y1='245' x2='505' y2='245' stroke='#2563eb' stroke-width='2.5'/><polygon points='505,240 517,245 505,250' fill='#2563eb'/><text x='385' y='236' font-family='sans-serif' font-size='13' font-weight='600' fill='#2563eb'>E⃗ and P⃗</text></svg>",
          required_labels_drawn: ["(a) E⃗ = 0 (Net P⃗ = 0)", "(b) E⃗ > 0 (Aligned P⃗)", "−    +", "E⃗ and P⃗"]
        },
        {
          diagram_id: "SVG_TOPIC_09_L1_B",
          diagram_title: "Polarised Dielectric Slab Showing Bound Surface Charges (±σ_p) and Reduced Internal Field",
          ncert_figure_reference: "NCERT Fig. 2.22",
          what_to_draw:
            "Draw a rectangular dielectric slab between external plates (+σ and -σ). Show internal molecular dipoles cancelling in the interior volume while leaving uncompensated bound surface charge -σ_p on the left face and +σ_p on the right face, so internal field E⃗ = E⃗₀ - E⃗_p = E⃗₀/K.",
          angle_or_direction_mistake_to_avoid:
            "Draw induced internal field E⃗_p pointing from +σ_p (right) to -σ_p (left), opposite to external field E⃗₀.",
          how_not_to_lose_half_mark:
            "Clearly mark free plate density ±σ, induced bound density ∓σ_p, external field E⃗₀, opposing field E⃗_p, and net field E⃗ = E⃗₀/K.",
          svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 300' role='img' aria-label='Polarised dielectric slab with bound surface charges and reduced internal field'><rect x='80' y='45' width='14' height='210' fill='#dc2626'/><rect x='466' y='45' width='14' height='210' fill='#0284c7'/><rect x='145' y='60' width='270' height='180' rx='6' fill='#f8fafc' stroke='#111827' stroke-width='2.5'/><text x='62' y='36' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>+σ</text><text x='460' y='36' font-family='sans-serif' font-size='14' font-weight='600' fill='#0284c7'>−σ</text><text x='155' y='95' font-family='sans-serif' font-size='14' font-weight='600' fill='#0284c7'>−σ_p</text><text x='372' y='95' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>+σ_p</text><line x1='175' y1='125' x2='385' y2='125' stroke='#111827' stroke-width='2.5'/><polygon points='385,120 397,125 385,130' fill='#111827'/><text x='255' y='115' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>E⃗₀ (External)</text><line x1='385' y1='165' x2='225' y2='165' stroke='#dc2626' stroke-width='2.2' stroke-dasharray='6,4'/><polygon points='225,160 213,165 225,170' fill='#dc2626'/><text x='255' y='156' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>E⃗_p (Induced)</text><line x1='175' y1='210' x2='325' y2='210' stroke='#2563eb' stroke-width='3'/><polygon points='325,204 339,210 325,216' fill='#2563eb'/><text x='215' y='232' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>E⃗ = E⃗₀ − E⃗_p = E⃗₀/K</text></svg>",
          required_labels_drawn: ["+σ", "−σ", "−σ_p", "+σ_p", "E⃗₀ (External)", "E⃗_p (Induced)", "E⃗ = E⃗₀ − E⃗_p = E⃗₀/K"]
        }
      ],
      ready_to_write_board_answers: [
        {
          question_topic: "Distinguish between polar and non-polar dielectrics. Give two examples of each.",
          total_marks: "2 Marks",
          board_paper_reference: "NCERT Section 2.10, CBSE 2023, 2025",
          answer_points_to_write: [
            {
              point_text:
                "**Non-Polar Dielectrics**: In a non-polar molecule, the centres of positive and negative charges **coincide**, so the molecule has **zero permanent dipole moment ($p = 0$)** in the absence of an external electric field. Examples: $\\text{O}_2, \\text{H}_2, \\text{CO}_2$.",
              marks_given: "[1.0 Mark]"
            },
            {
              point_text:
                "**Polar Dielectrics**: In a polar molecule, the centres of positive and negative charges are **separated even when no external field is present**, giving each molecule a **permanent electric dipole moment ($p \\neq 0$)**. Examples: $\\text{H}_2\\text{O}, \\text{HCl}, \\text{NH}_3$.",
              marks_given: "[1.0 Mark]"
            }
          ],
          answer_svg: null
        },
        {
          question_topic: "Define electric polarisation (P) and dielectric strength of a dielectric medium. State their SI units.",
          total_marks: "2 Marks",
          board_paper_reference: "CBSE 2024 Set 55/2/1",
          answer_points_to_write: [
            {
              point_text:
                "**Electric Polarisation ($\\vec{P}$)**: Defined as the **induced dipole moment per unit volume** of a dielectric slab placed in an external electric field ($\\vec{P} = \\epsilon_0 \\chi_e \\vec{E}$). Its SI unit is **coulomb per square metre ($\\text{C m}^{-2}$)**.",
              marks_given: "[1.0 Mark]"
            },
            {
              point_text:
                "**Dielectric Strength**: Defined as the **maximum electric field** that a dielectric medium can withstand **without suffering electrical breakdown** (ionisation/sparking). Its SI unit is **volt per metre ($\\text{V m}^{-1}$)** (for dry air, $\\approx 3 \\times 10^6\\text{ V m}^{-1}$).",
              marks_given: "[1.0 Mark]"
            }
          ],
          answer_svg: null
        }
      ],
      formulas_and_examples: [
        {
          formula_id: "FORM_09_01",
          formula_name: "Polarisation Vector, Reduced Internal Field & Induced Bound Charge Density",
          formula_latex:
            "\\vec{P} = \\epsilon_0 \\chi_e \\vec{E}, \\quad E = E_0 - E_p = \\dfrac{E_0}{K}, \\quad \\sigma_p = P = \\sigma\\left(1 - \\dfrac{1}{K}\\right), \\quad K = 1 + \\chi_e",
          variables: [
            {
              symbol: "\\vec{P}",
              meaning: "Polarisation vector (dipole moment per unit volume)",
              si_unit: "\\text{C m}^{-2}",
              sign_or_constant_note: "Numerically equal to induced bound surface charge density sigma_p"
            },
            {
              symbol: "\\chi_e",
              meaning: "Electric susceptibility of the linear isotropic dielectric",
              si_unit: "\\text{dimensionless}",
              sign_or_constant_note: "chi_e = K - 1 >= 0"
            },
            {
              symbol: "E_0, E",
              meaning: "External vacuum field E_0 = sigma/epsilon_0 and reduced internal field E = E_0/K",
              si_unit: "\\text{V m}^{-1}",
              sign_or_constant_note: "Internal field E is always reduced by factor K"
            },
            {
              symbol: "\\sigma_p",
              meaning: "Induced bound surface charge density on dielectric faces",
              si_unit: "\\text{C m}^{-2}",
              sign_or_constant_note: "Always smaller than free plate density sigma; approaches sigma as K -> infinity (metal)"
            }
          ],
          symbol_meanings_and_si_unit:
            "P: Polarisation (C m^-2); chi_e: Electric susceptibility; K: Dielectric constant; sigma_p: Bound surface charge density (C m^-2).",
          dimensional_formula: "P, \\sigma_p: [\\text{M}^0\\text{L}^{-2}\\text{T}^1\\text{A}^1]; \\quad K, \\chi_e: [\\text{M}^0\\text{L}^0\\text{T}^0]",
          scalar_or_vector_and_direction:
            "Polarisation \\vec{P} is a vector directed along the applied electric field \\vec{E}.",
          related_links: ["DERIV_11", "GRAPH_11", "ARCH_Q11"],
          quick_board_example: {
            real_board_question:
              "A dielectric slab of dielectric constant K = 4 is placed between parallel plates carrying free surface charge density sigma = 8.85 x 10^-6 C m^-2. Find (a) the electric field E_0 in air, (b) the reduced electric field E inside the dielectric, and (c) the induced bound surface charge density sigma_p.",
            asked_in_year: "CBSE 2024 Set 55/2/1 (3 Marks)",
            watch_out_for_this_trap:
              "Do not write sigma_p = sigma/K; the induced bound density is sigma_p = sigma(1 - 1/K), whereas sigma/K is the effective net charge density (sigma - sigma_p).",
            step_marked_solution: [
              "1. Field in air: $E_0 = \\dfrac{\\sigma}{\\epsilon_0} = \\dfrac{8.85 \\times 10^{-6}}{8.85 \\times 10^{-12}} = 1.0 \\times 10^6\\text{ V m}^{-1}$ [1.0 Mark]",
              "2. Reduced field inside dielectric ($K = 4$): $E = \\dfrac{E_0}{K} = \\dfrac{1.0 \\times 10^6}{4} = 2.5 \\times 10^5\\text{ V m}^{-1}$ [1.0 Mark]",
              "3. Induced bound surface charge density: $\\sigma_p = \\sigma\\left(1 - \\dfrac{1}{K}\\right) = 8.85 \\times 10^{-6}\\left(1 - \\dfrac{1}{4}\\right) = 6.64 \\times 10^{-6}\\text{ C m}^{-2}$ [1.0 Mark]"
            ],
            one_line_solution_latex:
              "E_0 = 10^6\\text{ V/m}, \\quad E = \\dfrac{E_0}{4} = 2.5 \\times 10^5\\text{ V/m}, \\quad \\sigma_p = \\dfrac{3}{4}\\sigma = 6.64 \\times 10^{-6}\\text{ C m}^{-2}",
            example_svg: null
          }
        }
      ]
    },
    level_2_score_booster: {
      section_heading: "Level 2: Numericals & 'Give Reason' Questions",
      what_happens_if_table: [
        {
          what_is_changed: "Temperature T of a polar dielectric in an external field E_0 is increased",
          what_stays_same: "Applied external electric field E_0 and permanent molecular dipole moment p",
          what_happens_to_answer:
            "Thermal agitation increases, disrupting dipole alignment and decreasing net polarisation P",
          simple_math_reason_latex:
            "\\text{Thermal energy } k_B T \\text{ opposes electric alignment torque } \\vec{p}\\times\\vec{E}"
        },
        {
          what_is_changed: "Dielectric slab (K) is replaced by a metallic slab (K -> infinity) of the same thickness",
          what_stays_same: "Free charge density sigma on the capacitor plates",
          what_happens_to_answer:
            "Induced surface charge density sigma_p equals free charge density sigma, and internal field E drops to zero",
          simple_math_reason_latex:
            "K \\to \\infty \\implies \\sigma_p = \\sigma\\left(1 - \\dfrac{1}{\\infty}\\right) = \\sigma \\implies E = \\dfrac{E_0}{\\infty} = 0"
        }
      ],
      what_happens_if_svg: null,
      numerical_clues: [
        {
          when_question_says_this: "...electric field inside a dielectric drops to 1/K of the external field E_0",
          asked_in_year: "CBSE 2023, 2025",
          what_it_means_and_formula_to_use_latex:
            "E = E_0 - E_p = \\dfrac{E_0}{K} \\implies E_p = E_0\\left(1 - \\dfrac{1}{K}\\right)"
        }
      ],
      ncert_give_reason_questions: [
        {
          exact_ncert_line:
            "In either case, whether polar or non-polar, a dielectric develops a net dipole moment in the presence of an external field.",
          ncert_page: "Page 66, Section 2.10",
          how_boards_ask_it:
            "Why does the net electric field inside a dielectric decrease when it is placed in an external uniform electric field?",
          answer_to_write_in_exam: [
            {
              point_text:
                "The external electric field $\\vec{E}_0$ **polarises the dielectric molecules**, inducing uncompensated bound charges $-\\sigma_p$ and $+\\sigma_p$ on its opposite faces.",
              marks_given: "[1.0 Mark]"
            },
            {
              point_text:
                "These induced surface charges set up an **internal field $\\vec{E}_p$ opposite to $\\vec{E}_0$**, reducing the net internal field to $E = E_0 - E_p = \\dfrac{E_0}{K}$.",
              marks_given: "[1.0 Mark]"
            }
          ]
        }
      ],
      common_silly_mistakes: [
        {
          mistake_name: "Confusing Dielectric Constant K with Dielectric Strength",
          what_students_do_wrong:
            "Writing that dielectric constant K is the maximum electric field a medium can withstand without breakdown.",
          what_to_do_instead:
            "Dielectric constant K = E_0/E is a dimensionless ratio (>= 1), whereas dielectric strength is the breakdown electric field in V m^-1."
        }
      ]
    },
    level_3_topper_zone: {
      section_heading: "Level 3: Tricky MCQs & Topper Traps",
      tricky_mcq_and_ar_traps: [
        {
          trap_number: 1,
          wrong_belief_the_trap:
            "A polar dielectric slab has a non-zero macroscopic polarisation vector P even when no external electric field is applied.",
          what_is_actually_true:
            "Although each individual polar molecule has a permanent dipole moment p != 0, random thermal motion causes their vectors to cancel out completely in the absence of an external field, so macroscopic P = 0 when E = 0.",
          source_reference: "NCERT Section 2.10 (Page 66)",
          where_this_law_stops_working:
            "Fails only in ferroelectric crystals below their Curie temperature, which exhibit spontaneous polarisation."
        }
      ],
      mixed_chapter_questions: []
    },
    topic_execution_loop: {
      stage_2_linked_derivations: [
        {
          deriv_id: "DERIV_11",
          title: "Capacitance of a Parallel Plate Capacitor Fully Filled with a Dielectric Medium",
          final_formula_latex: "C = \\dfrac{K\\epsilon_0 A}{d} = KC_0",
          usual_board_marks: "3 Marks",
          three_step_memory_anchor: [
            "Step 1: Polarisation induces bound surface density sigma_p, reducing internal field to E = (sigma - sigma_p)/epsilon_0 = E_0 / K.",
            "Step 2: Potential difference across gap d becomes V = E d = (sigma d) / (K epsilon_0) = Q d / (K epsilon_0 A).",
            "Step 3: Divide C = Q / V to obtain C = K epsilon_0 A / d = K C_0 (so K = C / C_0)."
          ],
          route_url: "/physics/chapter-2/derivations?id=DERIV_11"
        }
      ],
      stage_3_linked_graphs: [
        {
          graph_id: "GRAPH_11",
          title_and_axes:
            "Dielectric Parameter Variations: $C, Q, V, E, U$ vs. Dielectric Constant ($K$) (Const $V$ vs. Const $Q$)",
          what_the_graph_looks_like:
            "Linear rise of C = KC_0 and hyperbolic 1/K decay of internal electric field E = E_0/K when isolated.",
          route_url: "/physics/chapter-2/graphs?id=GRAPH_11"
        }
      ],
      stage_4_tiered_question_gates: {
        arch_qids: ["ARCH_Q11"],
        tier_1_weak_gate: {
          required_note_level: "level_1_pass_guarantee",
          required_deriv_ids: ["DERIV_11"],
          required_graph_ids: ["GRAPH_11"],
          required_question_ids: ["Q_30"],
          skill_locked_in:
            "Distinguishing polar vs non-polar molecules, defining polarisation vector P = chi_e E, and dielectric strength vs dielectric constant K.",
          unlocks_on_completion: "tier_2_moderate_gate"
        },
        tier_2_moderate_gate: {
          required_note_level: "level_2_score_booster",
          required_deriv_ids: ["DERIV_11"],
          required_graph_ids: ["GRAPH_11"],
          required_question_ids: ["Q_38", "Q_42"],
          skill_locked_in:
            "Computing reduced internal field E = E_0/K and induced bound surface charge density sigma_p = sigma(1 - 1/K).",
          unlocks_on_completion: "tier_3_strong_gate"
        },
        tier_3_strong_gate: {
          required_note_level: "level_3_topper_zone",
          required_deriv_ids: ["DERIV_11"],
          required_graph_ids: ["GRAPH_11"],
          required_question_ids: ["Q_49"],
          skill_locked_in:
            "Mastering CBSE Assertion-Reason traps on thermal depolarisation, dielectric breakdown limit, and conducting vs dielectric slab insertion.",
          unlocks_on_completion: "TOPIC_100_PERCENT_MASTERED"
        }
      }
    }
  },
  {
    topic_id: "TOPIC_10",
    topic_title: "Capacitors, Parallel Plate Capacitance & Dielectric Slab Effect",
    ncert_section: "2.11, 2.12, and 2.13",
    question_types_asked: [
      "3M Derivation of parallel plate capacitance in air C_0 = epsilon_0 A / d and with partial dielectric slab t < d",
      "3M/5M Perturbation numerical on inserting/removing a dielectric slab with battery connected (V = const) vs disconnected (Q = const)",
      "2M/3M Dual dielectric slab combinations (area-split parallel vs thickness-split series)"
    ],
    board_exam_importance: "Very High",
    is_must_do_to_pass: true,
    level_1_pass_guarantee: {
      section_heading: "Level 1: Must-Know Basics & Board Answers",
      what_it_actually_means:
        "Capacitance C = Q / V is a conductor's ability to store charge at a given potential—it depends purely on plate geometry (area A, separation d) and the insulating medium (dielectric constant K), never on Q or V. Inserting a dielectric slab of constant K polarises the medium, weakens the internal electric field E, lowers the voltage V needed to hold the same charge Q, and boosts capacitance to C = KC_0 (or C = epsilon_0 A / [d - t(1 - 1/K)] for a partial slab of thickness t < d).",
      diagram_guides: [
        {
          diagram_id: "SVG_TOPIC_10_L1_A",
          diagram_title: "Parallel Plate Capacitor in Vacuum/Air (Uniform Internal Field E₀ = σ/ε₀)",
          ncert_figure_reference: "NCERT Fig. 2.24",
          what_to_draw:
            "Draw two parallel conducting plates of area A separated by small distance d (d² << A), carrying +Q (+σ) and -Q (-σ). Show E = 0 in the outer regions I and III and a uniform field E₀ = σ/ε₀ = Q/(ε₀A) in the inner region II.",
          angle_or_direction_mistake_to_avoid:
            "Inside the gap, the two half-sheet fields σ/(2ε₀) + σ/(2ε₀) add up to σ/ε₀ (not σ/2ε₀), while outside the plates they cancel to zero.",
          how_not_to_lose_half_mark:
            "Label plate area A, separation d, surface densities +σ and -σ, outer regions E = 0, and inner uniform field E₀ = σ/ε₀.",
          svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 300' role='img' aria-label='Parallel plate capacitor showing uniform internal field sigma over epsilon0 and zero outer field'><rect x='145' y='45' width='16' height='200' fill='#dc2626'/><rect x='399' y='45' width='16' height='200' fill='#0284c7'/><line x1='168' y1='85' x2='390' y2='85' stroke='#2563eb' stroke-width='2.5'/><polygon points='390,80 400,85 390,90' fill='#2563eb'/><line x1='168' y1='145' x2='390' y2='145' stroke='#2563eb' stroke-width='2.5'/><polygon points='390,140 400,145 390,150' fill='#2563eb'/><line x1='168' y1='205' x2='390' y2='205' stroke='#2563eb' stroke-width='2.5'/><polygon points='390,200 400,205 390,210' fill='#2563eb'/><text x='125' y='35' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>+Q (+σ, Area A)</text><text x='365' y='35' font-family='sans-serif' font-size='14' font-weight='600' fill='#0284c7'>−Q (−σ, Area A)</text><text x='45' y='150' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>E_I = 0</text><text x='445' y='150' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>E_III = 0</text><text x='225' y='132' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>E₀ = σ/ε₀</text><line x1='153' y1='265' x2='407' y2='265' stroke='#111827' stroke-width='2'/><text x='275' y='285' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>d</text></svg>",
          required_labels_drawn: ["+Q (+σ, Area A)", "−Q (−σ, Area A)", "E_I = 0", "E_III = 0", "E₀ = σ/ε₀", "d"]
        },
        {
          diagram_id: "SVG_TOPIC_10_L1_B",
          diagram_title: "Parallel Plate Capacitor Partially Filled with Dielectric Slab of Thickness t < d",
          ncert_figure_reference: "CBSE 2025 Set 55/1/1 Q31a",
          what_to_draw:
            "Draw parallel plates separated by d containing a dielectric slab of thickness t (constant K) and remaining air gap (d - t). Label field E₀ in the air gap (d - t) and reduced field E = E₀/K inside the dielectric slab of thickness t.",
          angle_or_direction_mistake_to_avoid:
            "Never multiply E₀ by the full distance d when a slab of thickness t is present; integrate potential as V = E₀(d - t) + (E₀/K)t.",
          how_not_to_lose_half_mark:
            "Clearly label total plate gap d, dielectric slab thickness t (field E₀/K), and remaining air gap d - t (field E₀).",
          svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 300' role='img' aria-label='Parallel plate capacitor with partial dielectric slab of thickness t less than d'><rect x='110' y='45' width='14' height='195' fill='#dc2626'/><rect x='436' y='45' width='14' height='195' fill='#0284c7'/><rect x='210' y='52' width='140' height='180' rx='4' fill='#dbeafe' stroke='#2563eb' stroke-width='2'/><text x='100' y='35' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>+Q (+σ)</text><text x='415' y='35' font-family='sans-serif' font-size='14' font-weight='600' fill='#0284c7'>−Q (−σ)</text><text x='140' y='145' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>Air (E₀)</text><text x='232' y='135' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>Slab K</text><text x='230' y='160' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>E = E₀/K</text><text x='365' y='145' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>Air (E₀)</text><line x1='210' y1='252' x2='350' y2='252' stroke='#2563eb' stroke-width='2'/><text x='275' y='270' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>t</text><line x1='117' y1='280' x2='443' y2='280' stroke='#111827' stroke-width='2'/><text x='245' y='296' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>d (Air = d − t)</text></svg>",
          required_labels_drawn: ["+Q (+σ)", "−Q (−σ)", "Air (E₀)", "Slab K", "E = E₀/K", "t", "d (Air = d − t)"]
        }
      ],
      ready_to_write_board_answers: [
        {
          question_topic: "Define capacitance of a capacitor and state the three factors on which the capacitance of a parallel plate capacitor depends.",
          total_marks: "2 Marks",
          board_paper_reference: "NCERT Section 2.11-2.12, CBSE 2022, 2024",
          answer_points_to_write: [
            {
              point_text:
                "**Definition**: Capacitance ($C = \\dfrac{Q}{V}$) is the ratio of the magnitude of charge $Q$ on either conductor to the potential difference $V$ between them; its SI unit is **farad ($\\text{F} = \\text{C V}^{-1}$)** and it is **independent of $Q$ and $V$**.",
              marks_given: "[1.0 Mark]"
            },
            {
              point_text:
                "**Three Factors ($C = \\dfrac{K\\epsilon_0 A}{d}$)**: Capacitance is (i) directly proportional to **plate area ($C \\propto A$)**, (ii) inversely proportional to **plate separation ($C \\propto \\dfrac{1}{d}$)**, and (iii) directly proportional to the **dielectric constant ($C \\propto K$)** of the medium between the plates.",
              marks_given: "[1.0 Mark]"
            }
          ],
          answer_svg: null
        },
        {
          question_topic: "Define dielectric constant (K) of a medium in terms of capacitance and explain how inserting a dielectric slab increases capacitance.",
          total_marks: "2 Marks",
          board_paper_reference: "NCERT Section 2.13, CBSE 2024 Set 55/2/1 Q33",
          answer_points_to_write: [
            {
              point_text:
                "**Definition**: The **dielectric constant ($K$)** of a medium is the ratio of the capacitance of a capacitor **completely filled with that dielectric ($C$)** to its capacitance in **vacuum/air ($C_0$)**: $K = \\dfrac{C}{C_0} = \\dfrac{\\epsilon}{\\epsilon_0} > 1$.",
              marks_given: "[1.0 Mark]"
            },
            {
              point_text:
                "**Mechanism**: Polarisation of the dielectric creates an opposing internal field $E_p$, reducing the net field to $E = \\dfrac{E_0}{K}$ and potential difference to $V = \\dfrac{V_0}{K}$ (at constant $Q$), which **increases capacitance $K$-fold** ($C = \\dfrac{Q}{V_0/K} = KC_0$).",
              marks_given: "[1.0 Mark]"
            }
          ],
          answer_svg: null
        }
      ],
      formulas_and_examples: [
        {
          formula_id: "FORM_10_01",
          formula_name: "Capacitance of a Parallel Plate Capacitor in Air and Fully Filled with Dielectric",
          formula_latex:
            "C = \\dfrac{Q}{V}, \\quad C_0 = \\dfrac{\\epsilon_0 A}{d}, \\quad C_{\\text{med}} = \\dfrac{K\\epsilon_0 A}{d} = KC_0",
          variables: [
            {
              symbol: "C_0, C_{\\text{med}}",
              meaning: "Capacitance in vacuum/air (C_0) and when completely filled with dielectric K (C_med)",
              si_unit: "\\text{F}",
              sign_or_constant_note: "1 pF = 10^-12 F; 1 microF = 10^-6 F"
            },
            {
              symbol: "A",
              meaning: "Common overlapping surface area of each conducting plate",
              si_unit: "\\text{m}^2",
              sign_or_constant_note: "Convert cm^2 to m^2 by multiplying by 10^-4"
            },
            {
              symbol: "d",
              meaning: "Perpendicular separation between the parallel plates",
              si_unit: "\\text{m}",
              sign_or_constant_note: "Assumes d^2 << A so edge fringing of field lines is negligible"
            },
            {
              symbol: "K",
              meaning: "Dielectric constant (relative permittivity epsilon_r) of the insulating medium",
              si_unit: "\\text{dimensionless}",
              sign_or_constant_note: "K = 1 for vacuum/air, K > 1 for dielectrics, K -> infinity for metals"
            }
          ],
          symbol_meanings_and_si_unit:
            "C_0: Air capacitance (F); A: Plate area (m^2); d: Plate separation (m); K: Dielectric constant; epsilon_0 = 8.854 x 10^-12 F m^-1.",
          dimensional_formula: "[\\text{M}^{-1}\\text{L}^{-2}\\text{T}^4\\text{A}^2]",
          scalar_or_vector_and_direction: "Positive scalar quantity (depends strictly on geometry and medium).",
          related_links: ["DERIV_10", "DERIV_11", "GRAPH_09", "GRAPH_10", "ARCH_Q12"],
          quick_board_example: {
            real_board_question:
              "In a parallel plate capacitor with air between the plates, each plate has an area of 6 x 10^-3 m^2 and the distance between the plates is 3 mm. (a) Calculate the capacitance of the capacitor. (b) If this capacitor is connected to a 100 V supply, what is the charge on each plate? (c) What would happen to the charge if a 3 mm thick mica sheet (K = 6) were inserted while the voltage supply remains connected?",
            asked_in_year: "NCERT Exercises 2.8 & 2.9 (3 Marks) & CBSE 2024",
            watch_out_for_this_trap:
              "Convert 3 mm to 3 x 10^-3 m, and remember that when the 100 V supply remains connected (V = constant), inserting K = 6 increases both C and Q by 6 times.",
            step_marked_solution: [
              "1. (a) Air Capacitance: $C_0 = \\dfrac{\\epsilon_0 A}{d} = \\dfrac{8.85 \\times 10^{-12} \\times 6 \\times 10^{-3}}{3 \\times 10^{-3}} = 17.7 \\times 10^{-12}\\text{ F} \\approx 18\\text{ pF}$ [1.0 Mark]",
              "2. (b) Charge at $V = 100\\text{ V}$: $Q_0 = C_0 V = 1.77 \\times 10^{-11} \\times 100 = 1.77 \\times 10^{-9}\\text{ C}$ [1.0 Mark]",
              "3. (c) With $K = 6$ and battery connected ($V = 100\\text{ V}$ constant): $C' = KC_0 = 6 \\times 18\\text{ pF} = 108\\text{ pF}$ and $Q' = C'V = 6Q_0 = 1.06 \\times 10^{-8}\\text{ C}$ [1.0 Mark]"
            ],
            one_line_solution_latex:
              "C_0 = 18\\text{ pF}, \\quad Q_0 = 1.8\\text{ nC}, \\quad C' = 6C_0 = 108\\text{ pF}, \\quad Q' = 6Q_0 = 10.8\\text{ nC}",
            example_svg: null
          }
        },
        {
          formula_id: "FORM_10_02",
          formula_name: "Capacitance with a Partial Dielectric Slab (t < d) and Conducting Slab",
          formula_latex:
            "V = E_0(d - t) + \\dfrac{E_0}{K}t \\implies C = \\dfrac{\\epsilon_0 A}{d - t\\left(1 - \\dfrac{1}{K}\\right)}; \\qquad C_{\\text{metal}}(K\\to\\infty) = \\dfrac{\\epsilon_0 A}{d - t}",
          variables: [
            {
              symbol: "t",
              meaning: "Thickness of the inserted dielectric or conducting slab (t < d)",
              si_unit: "\\text{m}",
              sign_or_constant_note: "If t = d, denominator becomes d/K and C = K epsilon_0 A / d"
            },
            {
              symbol: "d - t",
              meaning: "Total remaining thickness of air gap where electric field is E_0",
              si_unit: "\\text{m}",
              sign_or_constant_note: "Independent of where the slab is positioned between the plates"
            },
            {
              symbol: "d_{\\text{eff}}",
              meaning: "Effective air-equivalent separation d - t(1 - 1/K)",
              si_unit: "\\text{m}",
              sign_or_constant_note: "Always smaller than d, so C > C_0"
            }
          ],
          symbol_meanings_and_si_unit:
            "C: Capacitance with partial slab (F); d: Plate separation (m); t: Slab thickness (m); K: Dielectric constant.",
          dimensional_formula: "[\\text{M}^{-1}\\text{L}^{-2}\\text{T}^4\\text{A}^2]",
          scalar_or_vector_and_direction:
            "Scalar quantity; independent of the position of the slab between the two plates.",
          related_links: ["DERIV_12", "GRAPH_10", "GRAPH_11", "ARCH_Q12"],
          quick_board_example: {
            real_board_question:
              "A slab of material of dielectric constant K has the same area as the plates of a parallel plate capacitor but has a thickness t = (3/4)d, where d is the separation of the plates. How is the capacitance changed when the slab is inserted between the plates?",
            asked_in_year: "NCERT Example 2.8 & CBSE 2025 Set 55/1/1 Q31a (3 Marks)",
            watch_out_for_this_trap:
              "Do not write C = (3/4)KC_0; substitute t = (3/4)d into the denominator d - t(1 - 1/K) = d/4 + 3d/(4K).",
            step_marked_solution: [
              "1. Potential Difference: $V = E_0\\left(d - \\dfrac{3}{4}d\\right) + \\dfrac{E_0}{K}\\left(\\dfrac{3}{4}d\\right) = E_0 d\\left(\\dfrac{1}{4} + \\dfrac{3}{4K}\\right) = V_0\\left(\\dfrac{K + 3}{4K}\\right)$ [1.5 Marks]",
              "2. New Capacitance: $C = \\dfrac{Q_0}{V} = \\left(\\dfrac{4K}{K + 3}\\right)\\dfrac{Q_0}{V_0} = \\left(\\dfrac{4K}{K + 3}\\right)C_0$ [1.5 Marks]"
            ],
            one_line_solution_latex:
              "C = \\dfrac{\\epsilon_0 A}{d - \\frac{3}{4}d\\left(1 - \\frac{1}{K}\\right)} = \\left(\\dfrac{4K}{K + 3}\\right)C_0",
            example_svg: null
          }
        },
        {
          formula_id: "FORM_10_03",
          formula_name: "Battery Connected (Const V) vs. Battery Disconnected (Const Q) Dielectric Invariants",
          formula_latex:
            "\\text{Const } V \\text{ (Battery Connected): } C'=KC_0, \\; Q'=KQ_0, \\; V'=V_0, \\; E'=E_0, \\; U'=KU_0; \\qquad \\text{Const } Q \\text{ (Disconnected): } C'=KC_0, \\; Q'=Q_0, \\; V'=\\dfrac{V_0}{K}, \\; E'=\\dfrac{E_0}{K}, \\; U'=\\dfrac{U_0}{K}",
          variables: [
            {
              symbol: "V_0, Q_0, E_0, U_0",
              meaning: "Initial voltage, charge, field, and stored energy in air before inserting dielectric K",
              si_unit: "\\text{V, C, V m}^{-1}\\text{, J}",
              sign_or_constant_note: "If dielectric K is REMOVED instead of inserted, replace K by 1/K"
            }
          ],
          symbol_meanings_and_si_unit:
            "Const V: Battery stays connected (V' = V_0, E' = E_0); Const Q: Battery is disconnected (Q' = Q_0).",
          dimensional_formula: "C: [\\text{M}^{-1}\\text{L}^{-2}\\text{T}^4\\text{A}^2]; \\quad U: [\\text{M}^1\\text{L}^2\\text{T}^{-2}]",
          scalar_or_vector_and_direction:
            "State the invariant (V = const or Q = const) on Line 1 of every board answer.",
          related_links: ["DERIV_16", "GRAPH_11", "ARCH_Q12"],
          quick_board_example: {
            real_board_question:
              "A parallel plate capacitor with a dielectric slab of constant K filling the space between its plates is charged to potential V and then disconnected from the battery. The dielectric slab is now slowly pulled out. Find how the (i) capacitance, (ii) potential difference, and (iii) stored energy change.",
            asked_in_year: "CBSE 2026 Set 55/1/1 Q23 (3 Marks)",
            watch_out_for_this_trap:
              "Here the slab is REMOVED (not inserted!) after disconnecting the battery (Q = constant), so C decreases by K while V and U INCREASE by a factor of K!",
            step_marked_solution: [
              "1. Invariant: Battery is disconnected, so charge $Q = Q_0$ remains constant; removing dielectric $K$ decreases capacitance from $C_i$ to $C_f = \\dfrac{C_i}{K}$ [1.0 Mark]",
              "2. Potential Difference: $V_f = \\dfrac{Q}{C_f} = \\dfrac{Q}{C_i / K} = K V_i$ (increases $K$ times) [1.0 Mark]",
              "3. Stored Energy: $U_f = \\dfrac{Q^2}{2C_f} = K\\left(\\dfrac{Q^2}{2C_i}\\right) = K U_i$ (increases $K$ times due to positive external mechanical work done in pulling the slab out) [1.0 Mark]"
            ],
            one_line_solution_latex:
              "Q = \\text{const}, \\; C_f = \\dfrac{C_i}{K} \\implies V_f = KV_i, \\quad U_f = KU_i",
            example_svg: null
          }
        }
      ]
    },
    level_2_score_booster: {
      section_heading: "Level 2: Numericals & 'Give Reason' Questions",
      what_happens_if_table: [
        {
          what_is_changed: "Dielectric slab (K) is inserted while the charging battery remains CONNECTED",
          what_stays_same: "Potential difference V = V_0 and electric field E = V_0 / d = E_0",
          what_happens_to_answer:
            "Capacitance C' = KC_0, charge Q' = KQ_0, and stored energy U' = (1/2)C'V_0^2 = KU_0 all increase K times",
          simple_math_reason_latex:
            "V = V_0 \\implies C'=KC_0, \\; Q'=C'V_0=KQ_0, \\; E'=\\dfrac{V_0}{d}=E_0, \\; U'=\\dfrac{1}{2}(KC_0)V_0^2=KU_0"
        },
        {
          what_is_changed: "Dielectric slab (K) is inserted after the charging battery is DISCONNECTED",
          what_stays_same: "Charge Q = Q_0 on the isolated plates",
          what_happens_to_answer:
            "Capacitance increases to KC_0, while voltage V' = V_0/K, field E' = E_0/K, and stored energy U' = U_0/K all decrease by factor K",
          simple_math_reason_latex:
            "Q = Q_0 \\implies C'=KC_0, \\; V'=\\dfrac{Q_0}{KC_0}=\\dfrac{V_0}{K}, \\; E'=\\dfrac{E_0}{K}, \\; U'=\\dfrac{Q_0^2}{2(KC_0)}=\\dfrac{U_0}{K}"
        },
        {
          what_is_changed: "Two dielectrics K_1 and K_2 split the plate area into two halves (A/2 each, length d) vs split the thickness into two halves (d/2 each, area A)",
          what_stays_same: "Overall plate dimensions A and d",
          what_happens_to_answer:
            "Area-split acts as TWO PARALLEL capacitors: C_p = epsilon_0 A(K_1 + K_2)/(2d); Thickness-split acts as TWO SERIES capacitors: C_s = 2 epsilon_0 A K_1 K_2 / [d(K_1 + K_2)]",
          simple_math_reason_latex:
            "C_{\\text{area}} = C_1 + C_2 = \\dfrac{\\epsilon_0 A(K_1+K_2)}{2d}; \\quad C_{\\text{thick}} = \\dfrac{C_1 C_2}{C_1+C_2} = \\dfrac{2\\epsilon_0 A K_1 K_2}{d(K_1+K_2)}"
        }
      ],
      what_happens_if_svg: {
        diagram_id: "SVG_TOPIC_10_L2_A",
        diagram_title: "Area-Split (Parallel) vs. Thickness-Split (Series) Dual Dielectric Slabs",
        ncert_figure_reference: "CBSE 2023 Set 55/5/1 & CBSE 2025 Set 55/4/1",
        what_to_draw:
          "Left panel: Show dielectric slabs K₁ and K₂ side-by-side each of area A/2 and thickness d (Parallel: V is same across both). Right panel: Show slabs K₁ and K₂ stacked one above the other each of area A and thickness d/2 (Series: D/Q is same through both).",
        angle_or_direction_mistake_to_avoid:
          "Never treat stacked thickness-split slabs as parallel; when electric field lines pass sequentially through K₁ and then K₂, they are in SERIES.",
        how_not_to_lose_half_mark:
          "Label A/2, d (Parallel: C_eq = C₁ + C₂) on the left and A, d/2 (Series: 1/C_eq = 1/C₁ + 1/C₂) on the right.",
        svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 300' role='img' aria-label='Area split parallel versus thickness split series dual dielectric capacitors'><rect x='20' y='25' width='245' height='250' rx='8' fill='none' stroke='#94a3b8' stroke-width='1.5'/><rect x='295' y='25' width='245' height='250' rx='8' fill='none' stroke='#94a3b8' stroke-width='1.5'/><line x1='55' y1='75' x2='230' y2='75' stroke='#111827' stroke-width='4'/><line x1='55' y1='205' x2='230' y2='205' stroke='#111827' stroke-width='4'/><rect x='60' y='78' width='82' height='124' fill='#dbeafe' stroke='#2563eb' stroke-width='2'/><rect x='143' y='78' width='82' height='124' fill='#fee2e2' stroke='#dc2626' stroke-width='2'/><text x='35' y='52' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>(a) Area-Split (Parallel)</text><text x='80' y='145' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>K₁ (A/2)</text><text x='160' y='145' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>K₂ (A/2)</text><text x='48' y='245' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>C_p = ε₀A(K₁+K₂)/(2d)</text><line x1='330' y1='75' x2='505' y2='75' stroke='#111827' stroke-width='4'/><line x1='330' y1='205' x2='505' y2='205' stroke='#111827' stroke-width='4'/><rect x='335' y='78' width='165' height='61' fill='#dbeafe' stroke='#2563eb' stroke-width='2'/><rect x='335' y='141' width='165' height='61' fill='#fee2e2' stroke='#dc2626' stroke-width='2'/><text x='312' y='52' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>(b) Thickness-Split (Series)</text><text x='385' y='115' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>K₁ (d/2)</text><text x='385' y='178' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>K₂ (d/2)</text><text x='315' y='245' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>C_s = 2ε₀AK₁K₂/[d(K₁+K₂)]</text></svg>",
        required_labels_drawn: [
          "(a) Area-Split (Parallel)",
          "K₁ (A/2)",
          "K₂ (A/2)",
          "C_p = ε₀A(K₁+K₂)/(2d)",
          "(b) Thickness-Split (Series)",
          "K₁ (d/2)",
          "K₂ (d/2)",
          "C_s = 2ε₀AK₁K₂/[d(K₁+K₂)]"
        ]
      },
      numerical_clues: [
        {
          when_question_says_this:
            "...capacitor is charged by a battery and the battery is then DISCONNECTED before inserting dielectric K",
          asked_in_year: "CBSE 2024, 2026 Set 55/1/1 Q23",
          what_it_means_and_formula_to_use_latex:
            "Q = Q_0 \\text{ (constant)} \\implies C' = KC_0, \\; V' = \\dfrac{V_0}{K}, \\; E' = \\dfrac{E_0}{K}, \\; U' = \\dfrac{U_0}{K}"
        },
        {
          when_question_says_this:
            "...dielectric slab K is inserted while the capacitor remains CONNECTED to the battery",
          asked_in_year: "NCERT Exercise 2.9 & CBSE 2024",
          what_it_means_and_formula_to_use_latex:
            "V = V_0 \\text{ (constant)} \\implies C' = KC_0, \\; Q' = KQ_0, \\; E' = E_0, \\; U' = KU_0"
        },
        {
          when_question_says_this:
            "...a conducting metal slab of thickness t < d is inserted between the plates",
          asked_in_year: "CBSE Exemplar & Board PYQ",
          what_it_means_and_formula_to_use_latex:
            "K_{\\text{metal}} = \\infty \\implies C = \\dfrac{\\epsilon_0 A}{d - t}"
        }
      ],
      ncert_give_reason_questions: [
        {
          exact_ncert_line:
            "The maximum electric field that a dielectric medium can withstand without breakdown (of its insulating property) is called its dielectric strength.",
          ncert_page: "Page 68, Section 2.11",
          how_boards_ask_it:
            "Why is there a limit to the maximum charge that can be stored on a conductor or capacitor in air?",
          answer_to_write_in_exam: [
            {
              point_text:
                "As charge $Q$ increases, the electric field $E = \\dfrac{\\sigma}{\\epsilon_0}$ near the conductor rises until it exceeds the **dielectric strength of air ($\\approx 3 \\times 10^6\\text{ V m}^{-1}$)**.",
              marks_given: "[1.0 Mark]"
            },
            {
              point_text:
                "Beyond this field, air molecules **ionise (dielectric breakdown)** and conduct charge away as sparks, Neutralising any further charge added to the conductor.",
              marks_given: "[1.0 Mark]"
            }
          ]
        }
      ],
      common_silly_mistakes: [
        {
          mistake_name: "Saying Capacitance C Increases When Charge Q Is Doubled",
          what_students_do_wrong:
            "Looking at C = Q/V and claiming that doubling Q doubles capacitance C.",
          what_to_do_instead:
            "Doubling Q also doubles potential difference V, so their ratio C = Q/V remains strictly constant (slope of Q-V graph)."
        },
        {
          mistake_name: "Using U = (1/2)CV^2 When Battery Is Disconnected",
          what_students_do_wrong:
            "Using U = (1/2)CV^2 for an isolated capacitor and falsely concluding U increases when C increases to KC_0.",
          what_to_do_instead:
            "When the battery is disconnected, Q is constant (V changes to V_0/K), so always use U = Q^2/(2C) to see directly that U' = U_0/K."
        }
      ]
    },
    level_3_topper_zone: {
      section_heading: "Level 3: Tricky MCQs & Topper Traps",
      tricky_mcq_and_ar_traps: [
        {
          trap_number: 1,
          wrong_belief_the_trap:
            "Shifting a partial dielectric slab (thickness t < d) closer to the positive plate increases the capacitance of the parallel plate capacitor.",
          what_is_actually_true:
            "Capacitance C = epsilon_0 A / [d - t(1 - 1/K)] depends only on the total dielectric thickness t and total air gap (d - t), not on where the slab sits between the plates.",
          source_reference: "CBSE 2025 Set 55/1/1 Q31a",
          where_this_law_stops_working:
            "Because the electric field in both air and the slab is uniform along the gap, the line integral V = E_0(d - t) + (E_0/K)t is invariant to translation."
        }
      ],
      mixed_chapter_questions: [
        {
          mixed_with_chapter_or_topic:
            "Battery Connected Capacitor Perturbation + Work Done by Battery W_batt = Delta Q * V vs Stored Energy Increase Delta U",
          asked_in_board_exam: ["CBSE 2024 Set 55/2/1 Q33 (5 Marks)", "CBSE 2026 Set 55/1/1 Q23"],
          how_to_solve_step_by_step_latex:
            "1.\\text{ Extra charge supplied by battery at constant } V: \\Delta Q = Q' - Q_0 = (K - 1)C_0 V \\; [1.0\\text{M}]. \\quad 2.\\text{ Work done by battery: } W_{\\text{batt}} = (\\Delta Q)V = (K - 1)C_0 V^2 \\; [1.0\\text{M}]. \\quad 3.\\text{ Increase in stored energy: } \\Delta U = \\dfrac{1}{2}(K - 1)C_0 V^2 = \\dfrac{1}{2}W_{\\text{batt}} \\text{ (remaining 50\\% dissipated as heat/mechanical work)} \\; [1.0\\text{M}].",
          coupling_svg: null
        }
      ]
    },
    topic_execution_loop: {
      stage_2_linked_derivations: [
        {
          deriv_id: "DERIV_10",
          title: "Capacitance of a Parallel Plate Capacitor in Vacuum/Air",
          final_formula_latex: "C_0 = \\dfrac{\\epsilon_0 A}{d}",
          usual_board_marks: "3 Marks",
          three_step_memory_anchor: [
            "Step 1: Two plates of area A and separation d carry +/-Q (+/-sigma); uniform field between plates is E_0 = sigma / epsilon_0 = Q / (epsilon_0 A).",
            "Step 2: Potential difference across uniform gap d is V_0 = E_0 d = Q d / (epsilon_0 A).",
            "Step 3: Substitute V_0 into C_0 = Q / V_0 to obtain C_0 = epsilon_0 A / d."
          ],
          route_url: "/physics/chapter-2/derivations?id=DERIV_10"
        },
        {
          deriv_id: "DERIV_11",
          title: "Capacitance of a Parallel Plate Capacitor Fully Filled with a Dielectric Medium",
          final_formula_latex: "C = \\dfrac{K\\epsilon_0 A}{d} = KC_0",
          usual_board_marks: "3 Marks",
          three_step_memory_anchor: [
            "Step 1: Polarisation reduces net internal field to E = (sigma - sigma_p)/epsilon_0 = E_0 / K = Q / (K epsilon_0 A).",
            "Step 2: Potential difference across gap d becomes V = E d = Q d / (K epsilon_0 A).",
            "Step 3: Divide C = Q / V to obtain C = K epsilon_0 A / d = K C_0."
          ],
          route_url: "/physics/chapter-2/derivations?id=DERIV_11"
        },
        {
          deriv_id: "DERIV_12",
          title: "Capacitance of a Parallel Plate Capacitor Partially Filled with a Dielectric Slab (t < d)",
          final_formula_latex: "C = \\dfrac{\\epsilon_0 A}{d - t\\left(1 - \\dfrac{1}{K}\\right)}",
          usual_board_marks: "3 Marks",
          three_step_memory_anchor: [
            "Step 1: Field in air gap (d - t) is E_0 = Q / (epsilon_0 A), and field inside slab (thickness t) is E = E_0 / K.",
            "Step 2: Total potential difference is V = E_0(d - t) + (E_0 / K)t = [Q / (epsilon_0 A)][d - t(1 - 1/K)].",
            "Step 3: Divide C = Q / V to obtain C = epsilon_0 A / [d - t(1 - 1/K)]."
          ],
          route_url: "/physics/chapter-2/derivations?id=DERIV_12"
        },
        {
          deriv_id: "DERIV_16",
          title: "Parameter Deduction Upon Dielectric Insertion or Removal (Battery Connected vs. Disconnected)",
          final_formula_latex:
            "\\text{Const } V: C'=KC_0, U'=KU_0; \\quad \\text{Const } Q: C'=KC_0, V'=V_0/K, U'=U_0/K",
          usual_board_marks: "3 Marks",
          three_step_memory_anchor: [
            "Step 1: Declare the invariant (V = V_0 when battery remains connected; Q = Q_0 when battery is disconnected).",
            "Step 2: Scale capacitance C' = K C_0 for dielectric insertion (or C' = C_0 / K for removal).",
            "Step 3: Compute Q', V', E', and U' using U = (1/2)CV^2 (Const V) or U = Q^2/(2C) (Const Q)."
          ],
          route_url: "/physics/chapter-2/derivations?id=DERIV_16"
        }
      ],
      stage_3_linked_graphs: [
        {
          graph_id: "GRAPH_09",
          title_and_axes:
            "Capacitor Charge ($Q$) vs. Potential Difference ($V$) for Single, Two-Capacitor, and Series/Parallel",
          what_the_graph_looks_like:
            "Straight lines through the origin where slope Q/V = C and shaded triangular area (1/2)QV equals stored energy U.",
          route_url: "/physics/chapter-2/graphs?id=GRAPH_09"
        },
        {
          graph_id: "GRAPH_10",
          title_and_axes:
            "Parallel Plate Capacitor Geometry & Field Profiles: $C$ vs. $d, 1/d, A$; $V$ vs. $d$ (Const $E$); and $E$ Along Line $MN$",
          what_the_graph_looks_like:
            "Hyperbolic decay of C vs d, linear rise of C vs 1/d and A, and top-hat step profile of E inside the plate gap.",
          route_url: "/physics/chapter-2/graphs?id=GRAPH_10"
        },
        {
          graph_id: "GRAPH_11",
          title_and_axes:
            "Dielectric Parameter Variations: $C, Q, V, E, U$ vs. Dielectric Constant ($K$) (Const $V$ vs. Const $Q$)",
          what_the_graph_looks_like:
            "Linearly rising lines for C = KC_0, Q_constV = KQ_0, U_constV = KU_0, contrasted with hyperbolic 1/K decay for V_constQ, E_constQ, and U_constQ.",
          route_url: "/physics/chapter-2/graphs?id=GRAPH_11"
        }
      ],
      stage_4_tiered_question_gates: {
        arch_qids: ["ARCH_Q12"],
        tier_1_weak_gate: {
          required_note_level: "level_1_pass_guarantee",
          required_deriv_ids: ["DERIV_10", "DERIV_11"],
          required_graph_ids: ["GRAPH_10", "GRAPH_11"],
          required_question_ids: ["Q_31", "Q_32", "Q_33"],
          skill_locked_in:
            "Computing air capacitance C_0 = epsilon_0 A / d, dielectric scaling C = KC_0, and geometric scaling when A and d change.",
          unlocks_on_completion: "tier_2_moderate_gate"
        },
        tier_2_moderate_gate: {
          required_note_level: "level_2_score_booster",
          required_deriv_ids: ["DERIV_10", "DERIV_11", "DERIV_12", "DERIV_16"],
          required_graph_ids: ["GRAPH_10", "GRAPH_11"],
          required_question_ids: ["Q_39", "Q_40", "Q_41", "Q_43"],
          skill_locked_in:
            "Solving partial dielectric slab problems (t = 3d/4, t = d/2) and battery-connected vs battery-disconnected parameter shifts (CBSE 2026 55/1/1 Q23).",
          unlocks_on_completion: "tier_3_strong_gate"
        },
        tier_3_strong_gate: {
          required_note_level: "level_3_topper_zone",
          required_deriv_ids: ["DERIV_10", "DERIV_11", "DERIV_12", "DERIV_16"],
          required_graph_ids: ["GRAPH_10", "GRAPH_11"],
          required_question_ids: ["Q_45", "Q_49", "Q_50"],
          skill_locked_in:
            "Mastering 5-mark Section E coupled dielectric slab + battery work problems and area-split vs thickness-split dual dielectric derivations.",
          unlocks_on_completion: "TOPIC_100_PERCENT_MASTERED"
        }
      }
    }
  }
];

export const SUPPLEMENTAL_DERIVATIONS = [
  {
    derivation_id: "DERIV_10",
    chapter_id: "CH_02",
    chapter: "Electrostatic Potential and Capacitance",
    title: "Capacitance of a Parallel Plate Capacitor in Vacuum/Air",
    total_marks: 3,
    priority: "MUST_DO_PARETO",
    student_tier: "Tier 1: Weak",
    section: "C",
    system_links: {
      topic_ids: ["TOPIC_10"],
      formula_ids: ["FORM_10_01"],
      linked_graph_ids: ["GRAPH_09", "GRAPH_10"],
      linked_arch_qids: ["ARCH_Q12"],
      linked_question_ids: ["Q_31", "Q_32", "Q_33"]
    },
    pyq_citations: ["CBSE 2024 (55/2/1 Q33)", "CBSE 2023 (55/1/1)", "CBSE 2022 (55/3/1)"],
    how_asked: [
      {
        question: "Obtain an expression for the capacitance of a parallel plate capacitor of plate area A and plate separation d with air/vacuum between the plates.",
        type: "obtain",
        source: "CBSE"
      },
      {
        question: "Define capacitance of a capacitor. Derive the expression for the capacitance of a parallel plate capacitor in terms of plate area A and distance d between the plates.",
        type: "derive",
        source: "CBSE"
      }
    ],
    trigger_keywords: ["Uniform Internal Field", "Surface Charge Density", "Zero Fringing", "Geometric Ratio"],
    memory_anchor: {
      start_with: "Two parallel plates of area A and separation d (d² << A) carry charges +Q (+σ) and -Q (-σ).",
      key_trick: "In the inner region, the two sheet fields add up to E₀ = σ/(2ε₀) + σ/(2ε₀) = σ/ε₀ = Q/(ε₀A), giving V₀ = E₀ d.",
      land_at: "Divide C₀ = Q / V₀ = Q / [Qd/(ε₀A)] to land at C₀ = ε₀A / d."
    },
    marking_scheme: [
      { checkpoint: "Labelled parallel-plate diagram and net internal electric field E₀ = σ/ε₀ = Q/(ε₀A)", marks: 1, at_steps: [1, 2] },
      { checkpoint: "Potential difference relation V₀ = E₀ d = Qd/(ε₀A) for uniform field", marks: 1, at_steps: [3] },
      { checkpoint: "Substituting into C₀ = Q/V₀ to obtain C₀ = ε₀A/d", marks: 1, at_steps: [4] }
    ],
    answer: {
      setup: [
        "Consider a parallel plate capacitor consisting of two large plane parallel conducting plates of area $A$ separated by a small distance $d$ ($d^2 \\ll A$) in vacuum/air.",
        "Let the two plates carry equal and opposite charges $+Q$ and $-Q$, corresponding to uniform Surface Charge Density $+\\sigma$ and $-\\sigma$ where $\\sigma = \\dfrac{Q}{A}$."
      ],
      diagrams: [
        {
          diagram_id: "DERIV_10_D1",
          placement: "start",
          caption: "Parallel plate capacitor of plate area A and separation d showing uniform internal field E₀ = σ/ε₀",
          svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 300' role='img' aria-label='Parallel plate capacitor derivation diagram'><rect x='145' y='45' width='16' height='195' fill='#dc2626'/><rect x='399' y='45' width='16' height='195' fill='#0284c7'/><line x1='168' y1='85' x2='390' y2='85' stroke='#2563eb' stroke-width='2.5'/><polygon points='390,80 400,85 390,90' fill='#2563eb'/><line x1='168' y1='140' x2='390' y2='140' stroke='#2563eb' stroke-width='2.5'/><polygon points='390,135 400,140 390,145' fill='#2563eb'/><line x1='168' y1='195' x2='390' y2='195' stroke='#2563eb' stroke-width='2.5'/><polygon points='390,190 400,195 390,200' fill='#2563eb'/><text x='115' y='35' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>+Q (+σ, Area A)</text><text x='355' y='35' font-family='sans-serif' font-size='14' font-weight='600' fill='#0284c7'>−Q (−σ, Area A)</text><text x='45' y='145' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>E_I = 0</text><text x='445' y='145' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>E_III = 0</text><text x='232' y='128' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>E₀ = σ/ε₀</text><line x1='153' y1='260' x2='407' y2='260' stroke='#111827' stroke-width='2'/><text x='275' y='282' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>d</text></svg>",
          required_labels_drawn: ["+Q (+σ, Area A)", "−Q (−σ, Area A)", "E_I = 0", "E_III = 0", "E₀ = σ/ε₀", "d"]
        }
      ],
      steps: [
        {
          step_no: 1,
          text: "In the outer regions I and III, the electric fields of the two oppositely charged sheets cancel out:",
          equations: ["E_{\\text{I}} = E_{\\text{III}} = \\dfrac{\\sigma}{2\\epsilon_0} - \\dfrac{\\sigma}{2\\epsilon_0} = 0"]
        },
        {
          step_no: 2,
          text: "In the inner region II between the plates, the fields add up to give a Uniform Internal Field $E_0$:",
          equations: [
            "E_0 = \\dfrac{\\sigma}{2\\epsilon_0} + \\dfrac{\\sigma}{2\\epsilon_0} = \\dfrac{\\sigma}{\\epsilon_0} = \\dfrac{Q}{\\epsilon_0 A}"
          ]
        },
        {
          step_no: 3,
          text: "For a uniform electric field across gap $d$, the potential difference $V_0$ between the plates is:",
          equations: ["V_0 = E_0 d = \\dfrac{Qd}{\\epsilon_0 A}"]
        },
        {
          step_no: 4,
          text: "Substituting $V_0$ into the definition of capacitance $C_0 = \\dfrac{Q}{V_0}$ yields:",
          equations: ["C_0 = \\dfrac{Q}{V_0} = \\dfrac{Q}{\\left(\\dfrac{Qd}{\\epsilon_0 A}\\right)} = \\dfrac{\\epsilon_0 A}{d}"]
        }
      ],
      final_result: {
        latex: "\\boxed{C_0 = \\dfrac{\\epsilon_0 A}{d}}",
        condition: "$d^2 \\ll A$ (negligible edge fringing)"
      }
    },
    accepted_alternate_methods: ["Using Gauss's law with a pillbox enclosing charge $+Q$ on the inner face of the positive plate to obtain $E_0 A = Q/\\epsilon_0$."],
    common_mistakes: [
      {
        mistake: "Writing $E_0 = \\sigma / (2\\epsilon_0)$ instead of $\\sigma / \\epsilon_0$ for the net field between the two plates.",
        marks_lost_at: "step 2",
        correct_practice: "Both the $+\\sigma$ plate and $-\\sigma$ plate contribute $\\sigma/(2\\epsilon_0)$ in the same direction, summing to $\\sigma/\\epsilon_0$."
      }
    ],
    exam_extras: {
      linked_questions: [
        {
          question: "Does the capacitance $C_0$ of a parallel plate capacitor depend on the charge $Q$ given to it or the potential $V$ across it?",
          answer: "No, capacitance $C_0 = \\dfrac{\\epsilon_0 A}{d}$ depends solely on plate geometry ($A, d$) and the permittivity of the medium, never on $Q$ or $V$."
        }
      ],
      numerical_trap: {
        pattern: "Finding the plate area A required for a 1 F air capacitor when plate separation is d = 1 cm.",
        key_step: "Compute $A = C_0 d / \\epsilon_0 = (1 \\times 0.01) / (8.85 \\times 10^{-12}) \\approx 1.13 \\times 10^9\\text{ m}^2$ (a square of side 33.6 km!)."
      }
    }
  },
  {
    derivation_id: "DERIV_11",
    chapter_id: "CH_02",
    chapter: "Electrostatic Potential and Capacitance",
    title: "Capacitance of a Parallel Plate Capacitor Fully Filled with a Dielectric Medium",
    total_marks: 3,
    priority: "HIGH",
    student_tier: "Tier 1: Weak",
    section: "C",
    system_links: {
      topic_ids: ["TOPIC_09", "TOPIC_10"],
      formula_ids: ["FORM_09_01", "FORM_10_01"],
      linked_graph_ids: ["GRAPH_11"],
      linked_arch_qids: ["ARCH_Q11", "ARCH_Q12"],
      linked_question_ids: ["Q_30", "Q_32", "Q_38", "Q_42"]
    },
    pyq_citations: ["CBSE 2024 (55/2/1 Q33)", "CBSE 2023 (55/1/1)"],
    how_asked: [
      {
        question: "Explain how a dielectric slab placed between the plates of a parallel plate capacitor modifies the net electric field, and hence derive the expression for its capacitance $C = K C_0$.",
        type: "derive",
        source: "CBSE"
      }
    ],
    trigger_keywords: ["Dielectric Polarisation", "Induced Bound Charge", "Reduced Internal Field", "Relative Permittivity"],
    memory_anchor: {
      start_with: "Dielectric polarisation induces bound surface density ±σ_p opposing free plate density ±σ.",
      key_trick: "Net internal field reduces to E = (σ - σ_p)/ε₀ = σ/(Kε₀) = Q/(Kε₀A), making V = Ed = Qd/(Kε₀A).",
      land_at: "Divide C = Q/V to land at C = Kε₀A/d = K C₀."
    },
    marking_scheme: [
      { checkpoint: "Polarised dielectric diagram and net internal field E = (σ - σ_p)/ε₀ = E₀/K", marks: 1, at_steps: [1, 2] },
      { checkpoint: "Potential difference across the dielectric-filled gap V = Ed = Qd/(Kε₀A)", marks: 1, at_steps: [3] },
      { checkpoint: "Final capacitance expression C = Kε₀A/d = KC₀ and definition K = C/C₀", marks: 1, at_steps: [4] }
    ],
    answer: {
      setup: [
        "Consider a parallel plate capacitor of plate area $A$ and separation $d$ carrying free charges $\\pm Q$ (free density $\\pm \\sigma$), with the entire region between the plates filled by a dielectric of dielectric constant $K$.",
        "Due to Dielectric Polarisation, bound surface charge densities $-\\sigma_p$ and $+\\sigma_p$ are induced on the dielectric faces adjacent to $+\\sigma$ and $-\\sigma$."
      ],
      diagrams: [
        {
          diagram_id: "DERIV_11_D1",
          placement: "start",
          caption: "Parallel plate capacitor fully filled with a dielectric medium of constant K showing induced bound charges ±σ_p",
          svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 300' role='img' aria-label='Parallel plate capacitor fully filled with dielectric K'><rect x='120' y='45' width='16' height='195' fill='#dc2626'/><rect x='424' y='45' width='16' height='195' fill='#0284c7'/><rect x='140' y='50' width='280' height='185' rx='4' fill='#dbeafe' stroke='#2563eb' stroke-width='2'/><text x='95' y='35' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>+Q (+σ)</text><text x='410' y='35' font-family='sans-serif' font-size='14' font-weight='600' fill='#0284c7'>−Q (−σ)</text><text x='150' y='85' font-family='sans-serif' font-size='14' font-weight='600' fill='#0284c7'>−σ_p</text><text x='375' y='85' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>+σ_p</text><line x1='180' y1='145' x2='375' y2='145' stroke='#2563eb' stroke-width='3'/><polygon points='375,139 389,145 375,151' fill='#2563eb'/><text x='210' y='130' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>E = (σ − σ_p)/ε₀ = E₀/K</text><text x='220' y='205' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>Dielectric Medium (K)</text><text x='265' y='275' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>d</text></svg>",
          required_labels_drawn: ["+Q (+σ)", "−Q (−σ)", "−σ_p", "+σ_p", "E = (σ − σ_p)/ε₀ = E₀/K", "Dielectric Medium (K)", "d"]
        }
      ],
      steps: [
        {
          step_no: 1,
          text: "The Induced Bound Charge density $\\pm\\sigma_p$ opposes the free charge density $\\pm\\sigma$, giving an effective surface density $\\sigma - \\sigma_p$:",
          equations: ["E = \\dfrac{\\sigma - \\sigma_p}{\\epsilon_0}"]
        },
        {
          step_no: 2,
          text: "For a linear dielectric of constant $K$, the Reduced Internal Field is $E = \\dfrac{E_0}{K}$:",
          equations: ["E = \\dfrac{E_0}{K} = \\dfrac{\\sigma}{K\\epsilon_0} = \\dfrac{Q}{K\\epsilon_0 A}"]
        },
        {
          step_no: 3,
          text: "Potential difference $V$ across the plate separation $d$ is:",
          equations: ["V = E d = \\dfrac{Qd}{K\\epsilon_0 A}"]
        },
        {
          step_no: 4,
          text: "Dividing charge $Q$ by potential difference $V$ yields the dielectric-filled capacitance $C$:",
          equations: [
            "C = \\dfrac{Q}{V} = \\dfrac{K\\epsilon_0 A}{d} = K C_0 \\implies K = \\dfrac{C}{C_0}"
          ]
        }
      ],
      final_result: {
        latex: "\\boxed{C = \\dfrac{K\\epsilon_0 A}{d} = K C_0}",
        condition: "$K = \\epsilon / \\epsilon_0 > 1$"
      }
    },
    accepted_alternate_methods: ["Replacing vacuum permittivity $\\epsilon_0$ by medium permittivity $\\epsilon = K\\epsilon_0$ in $C_0 = \\epsilon_0 A/d$."],
    common_mistakes: [
      {
        mistake: "Writing $E = K E_0$ instead of $E = E_0 / K$ inside the dielectric.",
        marks_lost_at: "step 2",
        correct_practice: "Polarisation always weakens the internal electric field by a factor of $K$, which lowers $V$ and increases $C = Q/V$."
      }
    ],
    exam_extras: {
      linked_questions: [
        {
          question: "What is the value of dielectric constant $K$ for a metallic conductor?",
          answer: "Infinity ($K = \\infty$), because the net electrostatic field inside a metal is zero ($E = E_0/K = 0$)."
        }
      ],
      numerical_trap: {
        pattern: "Finding induced bound charge Q_p when free plate charge is Q and dielectric constant is K.",
        key_step: "Use $Q_p = Q(1 - 1/K)$ directly."
      }
    }
  },
  {
    derivation_id: "DERIV_12",
    chapter_id: "CH_02",
    chapter: "Electrostatic Potential and Capacitance",
    title: "Capacitance of a Parallel Plate Capacitor Partially Filled with a Dielectric Slab (t < d)",
    total_marks: 3,
    priority: "MUST_DO_PARETO",
    student_tier: "Tier 2: Moderate",
    section: "C",
    system_links: {
      topic_ids: ["TOPIC_10"],
      formula_ids: ["FORM_10_02"],
      linked_graph_ids: ["GRAPH_10", "GRAPH_11"],
      linked_arch_qids: ["ARCH_Q12"],
      linked_question_ids: ["Q_39", "Q_40", "Q_45"]
    },
    pyq_citations: ["CBSE 2025 (55/1/1 Q31a)", "CBSE 2024 (55/2/1)", "CBSE 2023 (55/4/1)"],
    how_asked: [
      {
        question: "Derive an expression for the capacitance of a parallel plate capacitor when a dielectric slab of dielectric constant K and thickness t (t < d) but of the same area A as the plates is inserted between the capacitor plates.",
        type: "derive",
        source: "CBSE"
      }
    ],
    trigger_keywords: ["Partial Dielectric Slab", "Air Gap (d - t)", "Piecewise Potential Sum", "Effective Separation"],
    memory_anchor: {
      start_with: "Split plate separation d into air thickness (d - t) with field E₀ and dielectric thickness t with field E = E₀/K.",
      key_trick: "Sum the two potential drops: V = E₀(d - t) + (E₀/K)t = E₀[d - t(1 - 1/K)] with E₀ = Q/(ε₀A).",
      land_at: "Divide C = Q/V to land at C = ε₀A / [d - t(1 - 1/K)]."
    },
    marking_scheme: [
      { checkpoint: "Diagram showing slab of thickness t and air gap (d - t) with fields E₀ and E₀/K", marks: 1, at_steps: [1] },
      { checkpoint: "Piecewise potential difference V = E₀(d - t) + (E₀/K)t and substitution E₀ = Q/(ε₀A)", marks: 1, at_steps: [2, 3] },
      { checkpoint: "Final capacitance formula C = ε₀A / [d - t(1 - 1/K)]", marks: 1, at_steps: [4] }
    ],
    answer: {
      setup: [
        "Consider a parallel plate capacitor of plate area $A$ and separation $d$ carrying charge $\\pm Q$, into which a Partial Dielectric Slab of thickness $t$ ($t < d$) and dielectric constant $K$ is inserted.",
        "The space between the plates consists of an Air Gap $(d - t)$ with vacuum field $E_0 = \\dfrac{Q}{\\epsilon_0 A}$ and a dielectric region of thickness $t$ with reduced field $E = \\dfrac{E_0}{K}$."
      ],
      diagrams: [
        {
          diagram_id: "DERIV_12_D1",
          placement: "start",
          caption: "Parallel plate capacitor with partial dielectric slab of thickness t < d and air gap (d - t)",
          svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 300' role='img' aria-label='Parallel plate capacitor with partial dielectric slab t less than d'><rect x='110' y='45' width='14' height='195' fill='#dc2626'/><rect x='436' y='45' width='14' height='195' fill='#0284c7'/><rect x='210' y='52' width='140' height='180' rx='4' fill='#dbeafe' stroke='#2563eb' stroke-width='2'/><text x='100' y='35' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>+Q (+σ)</text><text x='415' y='35' font-family='sans-serif' font-size='14' font-weight='600' fill='#0284c7'>−Q (−σ)</text><text x='140' y='145' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>Air (E₀)</text><text x='232' y='135' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>Slab K</text><text x='230' y='160' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>E = E₀/K</text><text x='365' y='145' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>Air (E₀)</text><line x1='210' y1='252' x2='350' y2='252' stroke='#2563eb' stroke-width='2'/><text x='275' y='270' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>t</text><line x1='117' y1='280' x2='443' y2='280' stroke='#111827' stroke-width='2'/><text x='245' y='296' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>d (Air = d − t)</text></svg>",
          required_labels_drawn: ["+Q (+σ)", "−Q (−σ)", "Air (E₀)", "Slab K", "E = E₀/K", "t", "d (Air = d − t)"]
        }
      ],
      steps: [
        {
          step_no: 1,
          text: "Electric field in the free-space Air Gap $(d - t)$ and inside the dielectric slab of thickness $t$ are:",
          equations: ["E_0 = \\dfrac{\\sigma}{\\epsilon_0} = \\dfrac{Q}{\\epsilon_0 A}, \\quad E = \\dfrac{E_0}{K}"]
        },
        {
          step_no: 2,
          text: "By Piecewise Potential Sum across the air gap $(d - t)$ and dielectric thickness $t$, total potential difference $V$ is:",
          equations: [
            "V = E_0(d - t) + E t = E_0(d - t) + \\left(\\dfrac{E_0}{K}\\right)t",
            "V = E_0\\left(d - t + \\dfrac{t}{K}\\right) = E_0\\left[d - t\\left(1 - \\dfrac{1}{K}\\right)\\right]"
          ]
        },
        {
          step_no: 3,
          text: "Substituting $E_0 = \\dfrac{Q}{\\epsilon_0 A}$ into the potential expression gives:",
          equations: ["V = \\dfrac{Q}{\\epsilon_0 A}\\left[d - t\\left(1 - \\dfrac{1}{K}\\right)\\right]"]
        },
        {
          step_no: 4,
          text: "Dividing $C = \\dfrac{Q}{V}$ yields the capacitance in terms of Effective Separation $d - t\\left(1 - \\dfrac{1}{K}\\right)$:",
          equations: [
            "C = \\dfrac{Q}{V} = \\dfrac{\\epsilon_0 A}{d - t\\left(1 - \\dfrac{1}{K}\\right)} = \\dfrac{\\epsilon_0 A}{d - t + \\dfrac{t}{K}}"
          ]
        }
      ],
      final_result: {
        latex: "\\boxed{C = \\dfrac{\\epsilon_0 A}{d - t\\left(1 - \\dfrac{1}{K}\\right)}}",
        condition: "$t < d$"
      }
    },
    accepted_alternate_methods: ["Treating the air gap of thickness $(d - t)$ and dielectric slab of thickness $t$ as two capacitors in series."],
    common_mistakes: [
      {
        mistake: "Writing $d + t(1 - 1/K)$ instead of $d - t(1 - 1/K)$ in the denominator.",
        marks_lost_at: "step 2",
        correct_practice: "Inserting a dielectric ($K > 1$) always increases capacitance, so the effective denominator must decrease."
      }
    ],
    exam_extras: {
      linked_questions: [
        {
          question: "What becomes the capacitance if a conducting metal slab of thickness $t$ is inserted instead of a dielectric slab?",
          answer: "For a metal, $K = \\infty$ ($1/K = 0$), so $C = \\dfrac{\\epsilon_0 A}{d - t}$."
        }
      ],
      numerical_trap: {
        pattern: "Evaluating C when t = d/2 and K = 4.",
        key_step: "Compute $d_{\\text{eff}} = d - (d/2)(1 - 1/4) = d - 3d/8 = 5d/8 \\implies C = (8/5)C_0$."
      }
    }
  },
  {
    derivation_id: "DERIV_13",
    chapter_id: "CH_02",
    chapter: "Electrostatic Potential and Capacitance",
    title: "Equivalent Capacitance of Capacitors in Series and Parallel",
    total_marks: 3,
    priority: "HIGH",
    student_tier: "Tier 1: Weak",
    section: "C",
    system_links: {
      topic_ids: ["TOPIC_11"],
      formula_ids: ["FORM_11_01", "FORM_11_02", "FORM_11_03"],
      linked_graph_ids: ["GRAPH_09"],
      linked_arch_qids: ["ARCH_Q13", "ARCH_Q14"],
      linked_question_ids: ["Q_51", "Q_52", "Q_53", "Q_54", "Q_55", "Q_59", "Q_60"]
    },
    pyq_citations: ["CBSE 2024 (55/1/1 Q22)", "CBSE 2023 (55/4/1 Q31)", "CBSE 2026 (55/5/1 Q28b)"],
    how_asked: [
      {
        question: "Obtain the expressions for the equivalent capacitance of n capacitors connected in (i) series and (ii) parallel.",
        type: "obtain",
        source: "CBSE"
      }
    ],
    trigger_keywords: ["Series Charge Invariant", "Potential Division", "Parallel Voltage Invariant", "Charge Conservation"],
    memory_anchor: {
      start_with: "In series, charge Q is identical on every capacitor while voltages add (V = V₁ + V₂ + ...); in parallel, voltage V is identical while charges add (Q = Q₁ + Q₂ + ...).",
      key_trick: "Substitute V_i = Q/C_i in series (divide by Q) and Q_i = C_i V in parallel (divide by V).",
      land_at: "Land at 1/C_s = ∑(1/C_i) for series and C_p = ∑C_i for parallel."
    },
    marking_scheme: [
      { checkpoint: "Series circuit diagram, charge equality Q, and voltage sum V = V₁ + V₂ + ... + V_n", marks: 1.5, at_steps: [1, 2] },
      { checkpoint: "Parallel circuit diagram, voltage equality V, and charge sum Q = Q₁ + Q₂ + ... + Q_n giving C_p = ∑C_i", marks: 1.5, at_steps: [3, 4] }
    ],
    answer: {
      setup: [
        "For Series Combination: Consider capacitors $C_1, C_2, \\dots, C_n$ connected end-to-end across a battery of terminal voltage $V$, where electrostatic induction forces an identical Series Charge Invariant $\\pm Q$ on each capacitor.",
        "For Parallel Combination: Consider capacitors $C_1, C_2, \\dots, C_n$ connected across common terminals $A$ and $B$ at potential difference $V$."
      ],
      diagrams: [
        {
          diagram_id: "DERIV_13_D1",
          placement: "start",
          caption: "Capacitors in series (same charge Q, voltages add) and in parallel (same voltage V, charges add)",
          svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 300' role='img' aria-label='Series and parallel combinations of capacitors'><rect x='20' y='25' width='245' height='250' rx='8' fill='none' stroke='#94a3b8' stroke-width='1.5'/><rect x='295' y='25' width='245' height='250' rx='8' fill='none' stroke='#94a3b8' stroke-width='1.5'/><text x='45' y='52' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>(a) Series (Same Q)</text><line x1='45' y1='135' x2='105' y2='135' stroke='#111827' stroke-width='2'/><line x1='105' y1='105' x2='105' y2='165' stroke='#111827' stroke-width='3.5'/><line x1='125' y1='105' x2='125' y2='165' stroke='#111827' stroke-width='3.5'/><line x1='125' y1='135' x2='175' y2='135' stroke='#2563eb' stroke-width='2'/><line x1='175' y1='105' x2='175' y2='165' stroke='#111827' stroke-width='3.5'/><line x1='195' y1='105' x2='195' y2='165' stroke='#111827' stroke-width='3.5'/><line x1='195' y1='135' x2='240' y2='135' stroke='#111827' stroke-width='2'/><text x='95' y='95' font-family='sans-serif' font-size='13' font-weight='600' fill='#dc2626'>C₁ (V₁)</text><text x='165' y='95' font-family='sans-serif' font-size='13' font-weight='600' fill='#dc2626'>C₂ (V₂)</text><text x='65' y='230' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>1/C_s = 1/C₁ + 1/C₂</text><text x='320' y='52' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>(b) Parallel (Same V)</text><line x1='335' y1='105' x2='405' y2='105' stroke='#111827' stroke-width='2'/><line x1='425' y1='105' x2='495' y2='105' stroke='#111827' stroke-width='2'/><line x1='405' y1='80' x2='405' y2='130' stroke='#111827' stroke-width='3.5'/><line x1='425' y1='80' x2='425' y2='130' stroke='#111827' stroke-width='3.5'/><line x1='335' y1='175' x2='405' y2='175' stroke='#111827' stroke-width='2'/><line x1='425' y1='175' x2='495' y2='175' stroke='#111827' stroke-width='2'/><line x1='405' y1='150' x2='405' y2='200' stroke='#111827' stroke-width='3.5'/><line x1='425' y1='150' x2='425' y2='200' stroke='#111827' stroke-width='3.5'/><line x1='335' y1='105' x2='335' y2='175' stroke='#111827' stroke-width='2'/><line x1='495' y1='105' x2='495' y2='175' stroke='#111827' stroke-width='2'/><text x='350' y='95' font-family='sans-serif' font-size='13' font-weight='600' fill='#2563eb'>Q₁=C₁V</text><text x='350' y='165' font-family='sans-serif' font-size='13' font-weight='600' fill='#2563eb'>Q₂=C₂V</text><text x='355' y='230' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>C_p = C₁ + C₂</text></svg>",
          required_labels_drawn: ["(a) Series (Same Q)", "C₁ (V₁)", "C₂ (V₂)", "1/C_s = 1/C₁ + 1/C₂", "(b) Parallel (Same V)", "Q₁=C₁V", "Q₂=C₂V", "C_p = C₁ + C₂"]
        }
      ],
      steps: [
        {
          step_no: 1,
          text: "In Series, total potential difference $V$ is the sum of individual potential drops $V_i = \\dfrac{Q}{C_i}$:",
          equations: ["V = V_1 + V_2 + \\dots + V_n = \\dfrac{Q}{C_1} + \\dfrac{Q}{C_2} + \\dots + \\dfrac{Q}{C_n}"]
        },
        {
          step_no: 2,
          text: "Replacing the series chain by equivalent capacitance $C_s$ where $V = \\dfrac{Q}{C_s}$ and dividing by $Q$:",
          equations: ["\\dfrac{Q}{C_s} = Q\\left(\\dfrac{1}{C_1} + \\dfrac{1}{C_2} + \\dots + \\dfrac{1}{C_n}\\right) \\implies \\dfrac{1}{C_s} = \\sum_{i=1}^n \\dfrac{1}{C_i}"]
        },
        {
          step_no: 3,
          text: "In Parallel, each capacitor experiences the same potential difference $V$, and total charge $Q$ is the sum of branch charges:",
          equations: ["Q = Q_1 + Q_2 + \\dots + Q_n = C_1 V + C_2 V + \\dots + C_n V"]
        },
        {
          step_no: 4,
          text: "Substituting $Q = C_p V$ for the equivalent parallel capacitor and dividing by $V$:",
          equations: ["C_p V = (C_1 + C_2 + \\dots + C_n)V \\implies C_p = \\sum_{i=1}^n C_i"]
        }
      ],
      final_result: {
        latex: "\\boxed{\\dfrac{1}{C_s} = \\sum_{i=1}^n \\dfrac{1}{C_i}, \\qquad C_p = \\sum_{i=1}^n C_i}",
        condition: "$C_s < C_{\\min}$ and $C_p > C_{\\max}$"
      }
    },
    accepted_alternate_methods: ["Using conservation of electrostatic energy $U = \\sum U_i$ with constant $Q$ (series) and constant $V$ (parallel)."],
    common_mistakes: [
      {
        mistake: "Forgetting to take the reciprocal of $1/C_s$ at the end of a series calculation.",
        marks_lost_at: "step 2",
        correct_practice: "For two capacitors in series, always write $C_s = \\dfrac{C_1 C_2}{C_1 + C_2}$ directly."
      }
    ],
    exam_extras: {
      linked_questions: [
        {
          question: "What is the ratio of maximum to minimum capacitance obtainable with $n$ identical capacitors each of capacitance $C$?",
          answer: "$C_{\\max} = C_p = nC$ and $C_{\\min} = C_s = \\dfrac{C}{n}$, so $\\dfrac{C_{\\max}}{C_{\\min}} = n^2$."
        }
      ],
      numerical_trap: {
        pattern: "Dividing voltage V across two unequal series capacitors C_1 and C_2.",
        key_step: "Use inverse voltage division: $V_1 = V \\left(\\dfrac{C_2}{C_1 + C_2}\\right)$ and $V_2 = V \\left(\\dfrac{C_1}{C_1 + C_2}\\right)$."
      }
    }
  },
  {
    derivation_id: "DERIV_14",
    chapter_id: "CH_02",
    chapter: "Electrostatic Potential and Capacitance",
    title: "Electrostatic Energy Stored in a Capacitor and Electric Field Energy Density",
    total_marks: 3,
    priority: "HIGH",
    student_tier: "Tier 2: Moderate",
    section: "C",
    system_links: {
      topic_ids: ["TOPIC_12"],
      formula_ids: ["FORM_12_01", "FORM_12_02"],
      linked_graph_ids: ["GRAPH_12"],
      linked_arch_qids: ["ARCH_Q16"],
      linked_question_ids: ["Q_56", "Q_57", "Q_64", "Q_65", "Q_69"]
    },
    pyq_citations: ["CBSE 2023 (55/2/1 Q31b)", "CBSE 2025 (55/1/1)", "CBSE 2026 (55/6/1 Q29iii)"],
    how_asked: [
      {
        question: "Derive an expression for the electrostatic potential energy stored in a capacitor of capacitance C charged to potential difference V, and hence obtain the energy density u = (1/2)ε₀E² of the electric field.",
        type: "derive",
        source: "CBSE"
      }
    ],
    trigger_keywords: ["Incremental Charge Transfer", "Work-Energy Theorem", "Field Volume Ad", "Energy Density"],
    memory_anchor: {
      start_with: "At intermediate charge q', potential difference between plates is v' = q' / C.",
      key_trick: "Integrate incremental work dW = v' dq' = (q'/C) dq' from q' = 0 to Q to get U = Q²/(2C).",
      land_at: "Substitute Q = ε₀EA and C = ε₀A/d, then divide by volume (Ad) to land at u = (1/2)ε₀E²."
    },
    marking_scheme: [
      { checkpoint: "Intermediate charging state diagram and differential work dW = (q'/C) dq'", marks: 1, at_steps: [1] },
      { checkpoint: "Definite integral from 0 to Q yielding U = Q²/(2C) = (1/2)CV² = (1/2)QV", marks: 1, at_steps: [2] },
      { checkpoint: "Deduction of electrostatic field energy density u = U/(Ad) = (1/2)ε₀E²", marks: 1, at_steps: [3, 4] }
    ],
    answer: {
      setup: [
        "Consider a capacitor of capacitance $C$ being charged by transferring positive charge bit-by-bit from Plate 2 to Plate 1.",
        "At an intermediate stage when the plates carry charges $+q'$ and $-q'$, the instantaneous potential difference is $v' = \\dfrac{q'}{C}$."
      ],
      diagrams: [
        {
          diagram_id: "DERIV_14_D1",
          placement: "start",
          caption: "Incremental charge transfer dq' against potential v' = q'/C and stored field energy inside volume Ad",
          svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 300' role='img' aria-label='Capacitor charging work and energy density volume Ad'><rect x='110' y='55' width='16' height='180' fill='#dc2626'/><rect x='434' y='55' width='16' height='180' fill='#0284c7'/><path d='M 415 145 Q 280 75 145 145' fill='none' stroke='#dc2626' stroke-width='2.5' stroke-dasharray='6,4'/><polygon points='145,140 133,145 145,150' fill='#dc2626'/><text x='90' y='42' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>+q′ (Plate 1)</text><text x='400' y='42' font-family='sans-serif' font-size='14' font-weight='600' fill='#0284c7'>−q′ (Plate 2)</text><text x='245' y='98' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>+dq′ (dW = v′dq′)</text><text x='215' y='185' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>Volume = A × d, u = ½ε₀E²</text><text x='225' y='265' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>U = Q²/(2C) = ½CV² = ½QV</text></svg>",
          required_labels_drawn: ["+q′ (Plate 1)", "−q′ (Plate 2)", "+dq′ (dW = v′dq′)", "Volume = A × d, u = ½ε₀E²", "U = Q²/(2C) = ½CV² = ½QV"]
        }
      ],
      steps: [
        {
          step_no: 1,
          text: "External work $dW$ done in transferring an Incremental Charge Transfer $dq'$ against $v' = \\dfrac{q'}{C}$ is:",
          equations: ["dW = v'\\,dq' = \\dfrac{q'}{C}\\,dq'"]
        },
        {
          step_no: 2,
          text: "Integrating from $q' = 0$ to final charge $Q = CV$ gives the stored electrostatic potential energy $U$:",
          equations: [
            "U = \\int_0^Q \\dfrac{q'}{C}\\,dq' = \\dfrac{1}{C}\\left[\\dfrac{q'^2}{2}\\right]_0^Q = \\dfrac{Q^2}{2C}",
            "U = \\dfrac{Q^2}{2C} = \\dfrac{1}{2}CV^2 = \\dfrac{1}{2}QV"
          ]
        },
        {
          step_no: 3,
          text: "For a parallel plate capacitor with $C = \\dfrac{\\epsilon_0 A}{d}$ and $V = Ed$, substituting into $U = \\dfrac{1}{2}CV^2$ gives:",
          equations: ["U = \\dfrac{1}{2}\\left(\\dfrac{\\epsilon_0 A}{d}\\right)(Ed)^2 = \\dfrac{1}{2}\\epsilon_0 E^2 (Ad)"]
        },
        {
          step_no: 4,
          text: "Dividing stored energy $U$ by the Field Volume $Ad$ yields the electric field Energy Density $u$:",
          equations: ["u = \\dfrac{U}{Ad} = \\dfrac{1}{2}\\epsilon_0 E^2"]
        }
      ],
      final_result: {
        latex: "\\boxed{U = \\dfrac{Q^2}{2C} = \\dfrac{1}{2}CV^2 = \\dfrac{1}{2}QV, \\qquad u = \\dfrac{1}{2}\\epsilon_0 E^2}",
        condition: "In a dielectric medium of constant $K$, $u_m = \\dfrac{1}{2}K\\epsilon_0 E^2$"
      }
    },
    accepted_alternate_methods: ["Computing the triangular area under the linear $V'$ vs $q'$ charging graph: $U = \\dfrac{1}{2} \\times \\text{base } Q \\times \\text{height } V = \\dfrac{1}{2}QV$."],
    common_mistakes: [
      {
        mistake: "Writing $W = QV$ without the factor of $1/2$ by assuming potential difference is constant during charging.",
        marks_lost_at: "step 1",
        correct_practice: "Potential difference starts at 0 and rises linearly to $V$ (average potential $V/2$), giving $U = (1/2)QV$."
      }
    ],
    exam_extras: {
      linked_questions: [
        {
          question: "A battery supplies total energy $QV$ to charge a capacitor to potential $V$, but only $\\dfrac{1}{2}QV$ is stored in the capacitor. What happens to the other half?",
          answer: "The remaining $50\\%$ energy ($\\dfrac{1}{2}QV$) is dissipated as Joule heat in the connecting wires and radiated as electromagnetic waves during charging."
        }
      ],
      numerical_trap: {
        pattern: "Ratio of energy stored in series (U_s) to parallel (U_p) for n identical capacitors across the same voltage V.",
        key_step: "At constant $V$, $U = (1/2)CV^2 \\propto C \\implies U_s / U_p = (C/n) / (nC) = 1 / n^2$."
      }
    }
  },
  {
    derivation_id: "DERIV_15",
    chapter_id: "CH_02",
    chapter: "Electrostatic Potential and Capacitance",
    title: "Common Potential and Loss of Electrostatic Energy on Sharing Charges",
    total_marks: 3,
    priority: "HIGH",
    student_tier: "Tier 3: Strong",
    section: "C",
    system_links: {
      topic_ids: ["TOPIC_12"],
      formula_ids: ["FORM_12_03", "FORM_12_04"],
      linked_graph_ids: ["GRAPH_12"],
      linked_arch_qids: ["ARCH_Q17", "ARCH_Q18"],
      linked_question_ids: ["Q_58", "Q_66", "Q_68", "Q_71", "Q_75"]
    },
    pyq_citations: ["CBSE 2024 (55/3/1 Q32)", "CBSE 2023 (55/3/1)", "NCERT Example 2.10"],
    how_asked: [
      {
        question: "Two capacitors of capacitances C₁ and C₂ charged to potentials V₁ and V₂ respectively are disconnected from their batteries and connected in parallel to share charges. Derive expressions for (i) the common potential V' and (ii) the loss of electrostatic energy ΔU in the process.",
        type: "derive",
        source: "CBSE"
      }
    ],
    trigger_keywords: ["Charge Conservation", "Common Potential", "Parallel Redistribution", "Transient Heat Loss"],
    memory_anchor: {
      start_with: "Before connection, total charge is Q = C₁V₁ + C₂V₂ and initial energy is U_i = ½C₁V₁² + ½C₂V₂².",
      key_trick: "By charge conservation after parallel connection, (C₁ + C₂)V' = C₁V₁ + C₂V₂, giving V' = (C₁V₁ + C₂V₂)/(C₁ + C₂).",
      land_at: "Subtract U_f = ½(C₁ + C₂)V'² from U_i to land at ΔU = [C₁C₂(V₁ - V₂)²] / [2(C₁ + C₂)] > 0."
    },
    marking_scheme: [
      { checkpoint: "Initial charge Q_i and initial energy U_i = ½C₁V₁² + ½C₂V₂² before connection", marks: 1, at_steps: [1] },
      { checkpoint: "Applying charge conservation to deduce common potential V' = (C₁V₁ + C₂V₂)/(C₁ + C₂)", marks: 1, at_steps: [2] },
      { checkpoint: "Evaluating ΔU = U_i - U_f = C₁C₂(V₁ - V₂)² / [2(C₁ + C₂)] and stating heat/radiation loss", marks: 1, at_steps: [3, 4] }
    ],
    answer: {
      setup: [
        "Consider two isolated capacitors of capacitances $C_1$ and $C_2$ initially charged to potentials $V_1$ and $V_2$ with charges $Q_1 = C_1 V_1$ and $Q_2 = C_2 V_2$.",
        "They are then connected in parallel (positive plate to positive plate) so charge redistributes until both reach a Common Potential $V'$."
      ],
      diagrams: [
        {
          diagram_id: "DERIV_15_D1",
          placement: "start",
          caption: "Two charged capacitors C₁(V₁) and C₂(V₂) connected in parallel reaching common potential V'",
          svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 300' role='img' aria-label='Two capacitors connected in parallel sharing charge to common potential'><line x1='130' y1='90' x2='255' y2='90' stroke='#2563eb' stroke-width='2.5'/><line x1='285' y1='90' x2='410' y2='90' stroke='#2563eb' stroke-width='2.5'/><line x1='255' y1='55' x2='255' y2='125' stroke='#111827' stroke-width='3.5'/><line x1='285' y1='55' x2='285' y2='125' stroke='#111827' stroke-width='3.5'/><line x1='130' y1='200' x2='255' y2='200' stroke='#2563eb' stroke-width='2.5'/><line x1='285' y1='200' x2='410' y2='200' stroke='#2563eb' stroke-width='2.5'/><line x1='255' y1='165' x2='255' y2='235' stroke='#111827' stroke-width='3.5'/><line x1='285' y1='165' x2='285' y2='235' stroke='#111827' stroke-width='3.5'/><line x1='130' y1='90' x2='130' y2='200' stroke='#2563eb' stroke-width='2.5'/><line x1='410' y1='90' x2='410' y2='200' stroke='#2563eb' stroke-width='2.5'/><text x='215' y='45' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>C₁ (Q₁′ = C₁V′)</text><text x='215' y='155' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>C₂ (Q₂′ = C₂V′)</text><text x='65' y='150' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>+V′</text><text x='430' y='150' font-family='sans-serif' font-size='14' font-weight='600' fill='#0284c7'>0 V</text><text x='150' y='275' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>ΔU = C₁C₂(V₁ − V₂)² / [2(C₁ + C₂)]</text></svg>",
          required_labels_drawn: ["C₁ (Q₁′ = C₁V′)", "C₂ (Q₂′ = C₂V′)", "+V′", "0 V", "ΔU = C₁C₂(V₁ − V₂)² / [2(C₁ + C₂)]"]
        }
      ],
      steps: [
        {
          step_no: 1,
          text: "Before connection, total charge $Q_{\\text{total}}$ and total initial electrostatic energy $U_i$ are:",
          equations: [
            "Q_{\\text{total}} = C_1 V_1 + C_2 V_2",
            "U_i = \\dfrac{1}{2}C_1 V_1^2 + \\dfrac{1}{2}C_2 V_2^2"
          ]
        },
        {
          step_no: 2,
          text: "By Charge Conservation after Parallel Redistribution to Common Potential $V'$:",
          equations: [
            "(C_1 + C_2)V' = C_1 V_1 + C_2 V_2 \\implies V' = \\dfrac{C_1 V_1 + C_2 V_2}{C_1 + C_2}"
          ]
        },
        {
          step_no: 3,
          text: "Total final stored electrostatic energy $U_f$ of the parallel system at potential $V'$ is:",
          equations: [
            "U_f = \\dfrac{1}{2}(C_1 + C_2)(V')^2 = \\dfrac{(C_1 V_1 + C_2 V_2)^2}{2(C_1 + C_2)}"
          ]
        },
        {
          step_no: 4,
          text: "Subtracting $U_f$ from $U_i$ yields the positive Transient Heat Loss $\\Delta U = U_i - U_f$:",
          equations: [
            "\\Delta U = \\left(\\dfrac{1}{2}C_1 V_1^2 + \\dfrac{1}{2}C_2 V_2^2\\right) - \\dfrac{(C_1 V_1 + C_2 V_2)^2}{2(C_1 + C_2)}",
            "\\Delta U = \\dfrac{C_1 C_2(V_1 - V_2)^2}{2(C_1 + C_2)} > 0 \\quad (\\text{for } V_1 \\neq V_2)"
          ]
        }
      ],
      final_result: {
        latex: "\\boxed{V' = \\dfrac{C_1 V_1 + C_2 V_2}{C_1 + C_2}, \\qquad \\Delta U = \\dfrac{C_1 C_2(V_1 - V_2)^2}{2(C_1 + C_2)}}",
        condition: "If connected with opposite polarity ($+$ to $-$), $V' = \\dfrac{|C_1 V_1 - C_2 V_2|}{C_1 + C_2}$ and $\\Delta U = \\dfrac{C_1 C_2(V_1 + V_2)^2}{2(C_1 + C_2)}$"
      }
    },
    accepted_alternate_methods: ["Using $U_f = \\dfrac{Q_{\\text{total}}^2}{2(C_1 + C_2)}$ directly before subtracting from $U_i$."],
    common_mistakes: [
      {
        mistake: "Assuming $\\Delta U = 0$ because total charge is conserved.",
        marks_lost_at: "step 4",
        correct_practice: "Charge is conserved, but electrostatic energy is always lost as Joule heat and electromagnetic radiation whenever $V_1 \\neq V_2$."
      }
    ],
    exam_extras: {
      linked_questions: [
        {
          question: "When is there zero loss of electrostatic energy ($\\Delta U = 0$) on connecting two charged capacitors?",
          answer: "Only when both capacitors are initially at the exact same potential ($V_1 = V_2$), so no transient current flows between them."
        }
      ],
      numerical_trap: {
        pattern: "Connecting a charged capacitor (C, V) to an identical uncharged capacitor (C, 0).",
        key_step: "Common potential is $V' = V/2$, final total energy is $U_f = U_i / 2$, and exactly $50\\%$ of initial energy is lost as heat."
      }
    }
  },
  {
    derivation_id: "DERIV_16",
    chapter_id: "CH_02",
    chapter: "Electrostatic Potential and Capacitance",
    title: "Parameter Deduction Upon Dielectric Insertion or Removal (Battery Connected vs. Disconnected)",
    total_marks: 3,
    priority: "MUST_DO_PARETO",
    student_tier: "Tier 2: Moderate",
    section: "C",
    system_links: {
      topic_ids: ["TOPIC_10", "TOPIC_12"],
      formula_ids: ["FORM_10_03", "FORM_12_01"],
      linked_graph_ids: ["GRAPH_11"],
      linked_arch_qids: ["ARCH_Q12", "ARCH_Q16"],
      linked_question_ids: ["Q_33", "Q_41", "Q_43", "Q_50", "Q_69"]
    },
    pyq_citations: ["CBSE 2026 (55/1/1 Q23)", "CBSE 2024 (55/2/1 Q33)", "CBSE 2023 (55/1/1)"],
    how_asked: [
      {
        question: "A dielectric slab of dielectric constant K is inserted between the plates of a parallel plate capacitor. Deduce the effect on its capacitance C, charge Q, potential difference V, electric field E, and stored energy U when (a) the battery remains connected, and (b) the battery is disconnected before insertion.",
        type: "deduce",
        source: "CBSE"
      }
    ],
    trigger_keywords: ["Constant Voltage Invariant", "Constant Charge Invariant", "Dielectric Perturbation", "Mechanical Work"],
    memory_anchor: {
      start_with: "Always lock the invariant first: Battery Connected => V = V₀ (constant); Battery Disconnected => Q = Q₀ (constant).",
      key_trick: "In both cases C' = KC₀; use U = ½CV² for Constant V (giving U' = KU₀) and U = Q²/(2C) for Constant Q (giving U' = U₀/K).",
      land_at: "Compare all 5 parameters (C, Q, V, E, U) side-by-side for both boundary conditions."
    },
    marking_scheme: [
      { checkpoint: "Declaring the physical invariants (V = V₀ for connected vs Q = Q₀ for disconnected) and C' = KC₀", marks: 1, at_steps: [1] },
      { checkpoint: "Deducing Q', V', E', U' for Case I (Battery Connected: Q'=KQ₀, E'=E₀, U'=KU₀)", marks: 1, at_steps: [2] },
      { checkpoint: "Deducing Q', V', E', U' for Case II (Battery Disconnected: V'=V₀/K, E'=E₀/K, U'=U₀/K)", marks: 1, at_steps: [3] }
    ],
    answer: {
      setup: [
        "Let a parallel plate air capacitor have initial capacitance $C_0$, charge $Q_0 = C_0 V_0$, potential difference $V_0$, field $E_0 = \\dfrac{V_0}{d}$, and energy $U_0 = \\dfrac{1}{2}C_0 V_0^2 = \\dfrac{Q_0^2}{2C_0}$.",
        "A dielectric slab of constant $K > 1$ is now completely inserted between the plates under two distinct boundary conditions."
      ],
      diagrams: [
        {
          diagram_id: "DERIV_16_D1",
          placement: "start",
          caption: "Comparison of dielectric insertion under (a) Battery Connected (V = V₀) vs (b) Battery Disconnected (Q = Q₀)",
          svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 300' role='img' aria-label='Battery connected versus battery disconnected dielectric insertion'><rect x='20' y='25' width='245' height='250' rx='8' fill='#f8fafc' stroke='#2563eb' stroke-width='1.8'/><rect x='295' y='25' width='245' height='250' rx='8' fill='#f8fafc' stroke='#dc2626' stroke-width='1.8'/><text x='35' y='52' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>(a) Battery Connected (V=V₀)</text><text x='45' y='92' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>• C′ = K C₀ (Increases)</text><text x='45' y='125' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>• V′ = V₀ (Constant)</text><text x='45' y='158' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>• E′ = E₀ (Constant)</text><text x='45' y='191' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>• Q′ = K Q₀ (Increases)</text><text x='45' y='224' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>• U′ = K U₀ (Increases)</text><text x='310' y='52' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>(b) Disconnected (Q=Q₀)</text><text x='320' y='92' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>• C′ = K C₀ (Increases)</text><text x='320' y='125' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>• Q′ = Q₀ (Constant)</text><text x='320' y='158' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>• V′ = V₀ / K (Decreases)</text><text x='320' y='191' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>• E′ = E₀ / K (Decreases)</text><text x='320' y='224' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>• U′ = U₀ / K (Decreases)</text></svg>",
          required_labels_drawn: [
            "(a) Battery Connected (V=V₀)",
            "• C′ = K C₀ (Increases)",
            "• Q′ = K Q₀ (Increases)",
            "• U′ = K U₀ (Increases)",
            "(b) Disconnected (Q=Q₀)",
            "• V′ = V₀ / K (Decreases)",
            "• E′ = E₀ / K (Decreases)",
            "• U′ = U₀ / K (Decreases)"
          ]
        }
      ],
      steps: [
        {
          step_no: 1,
          text: "In both cases, inserting the dielectric slab of constant $K$ increases capacitance $K$ times:",
          equations: ["C' = \\dfrac{K\\epsilon_0 A}{d} = K C_0"]
        },
        {
          step_no: 2,
          text: "Case I — Battery Remains Connected (Constant Voltage Invariant $V' = V_0$):",
          equations: [
            "V' = V_0, \\quad E' = \\dfrac{V_0}{d} = E_0",
            "Q' = C' V_0 = (KC_0)V_0 = K Q_0",
            "U' = \\dfrac{1}{2}C' (V')^2 = \\dfrac{1}{2}(KC_0)V_0^2 = K U_0"
          ]
        },
        {
          step_no: 3,
          text: "Case II — Battery Is Disconnected Before Insertion (Constant Charge Invariant $Q' = Q_0$):",
          equations: [
            "Q' = Q_0, \\quad V' = \\dfrac{Q_0}{C'} = \\dfrac{Q_0}{KC_0} = \\dfrac{V_0}{K}, \\quad E' = \\dfrac{V'}{d} = \\dfrac{E_0}{K}",
            "U' = \\dfrac{(Q')^2}{2C'} = \\dfrac{Q_0^2}{2(KC_0)} = \\dfrac{U_0}{K}"
          ]
        }
      ],
      final_result: {
        latex:
          "\\boxed{\\text{Connected } (V=V_0): Q'=KQ_0,\\; E'=E_0,\\; U'=KU_0 \\quad ; \\quad \\text{Disconnected } (Q=Q_0): V'=\\dfrac{V_0}{K},\\; E'=\\dfrac{E_0}{K},\\; U'=\\dfrac{U_0}{K}}",
        condition: "If dielectric is REMOVED instead of inserted, replace $K$ with $1/K$"
      }
    },
    accepted_alternate_methods: ["Using $U' = \\dfrac{1}{2}Q'V'$ in both cases to verify $U' = KU_0$ (Connected) and $U' = U_0/K$ (Disconnected)."],
    common_mistakes: [
      {
        mistake: "Applying insertion formulas ($C'=KC_0, U'=U_0/K$) when the question states the dielectric slab is PULLED OUT / REMOVED.",
        marks_lost_at: "step 3",
        correct_practice: "When a dielectric slab is removed from an isolated capacitor ($Q=\\text{const}$), $C$ drops to $C_0/K$ and stored energy INCREASES to $KU_0$."
      }
    ],
    exam_extras: {
      linked_questions: [
        {
          question: "Why does the stored energy of an isolated charged capacitor decrease from $U_0$ to $U_0/K$ when a dielectric slab is inserted?",
          answer: "The fringing electric field of the plates exerts an attractive inward force that pulls the polarised dielectric slab in; the capacitor does positive mechanical work on the slab at the expense of its stored electrostatic energy."
        }
      ],
      numerical_trap: {
        pattern: "Two identical capacitors C₁ (battery disconnected) and C₂ (battery connected) both have slabs K inserted; find U₁' / U₂'.",
        key_step: "$U_1' = U_0 / K$ and $U_2' = K U_0 \\implies U_1' / U_2' = 1 / K^2$."
      }
    }
  }
];

export const SUPPLEMENTAL_GRAPHS = [
  {
    graph_id: "GRAPH_04",
    chapter_id: "CH_02",
    chapter: "Electrostatic Potential and Capacitance",
    title: "Uniformly Charged Thin Spherical Shell: Potential V(r) and Field |E(r)| vs Distance r",
    priority: "HIGH",
    student_tier: "Tier 1: Weak",
    system_links: {
      topic_ids: ["TOPIC_04", "TOPIC_08"],
      formula_ids: ["FORM_04_02", "FORM_08_01", "FORM_08_02"],
      linked_deriv_ids: ["DERIV_03", "DERIV_09"],
      linked_arch_qids: ["ARCH_Q04", "ARCH_Q09", "ARCH_Q10"],
      linked_question_ids: ["Q_06", "Q_14", "Q_21", "Q_23", "Q_25"]
    },
    pyq_and_ncert_citations: ["CBSE 2022 Set 55/4/1 Q34a", "CBSE 2024 Set 55/S/2 Q3", "NCERT Sec 2.5"],
    how_asked: [
      {
        question: "Plot a graph showing the variation of (i) electrostatic potential V(r) and (ii) electric field E(r) with radial distance r from the centre of a uniformly charged thin spherical shell of radius R.",
        type: "plot",
        source: "CBSE"
      }
    ],
    trigger_keywords: ["spherical shell V and E vs r", "flat interior potential plateau", "discontinuous field at r = R"],
    marking_scheme: [
      { checkpoint: "Draw horizontal flat plateau V = q/(4πε₀R) for 0 ≤ r ≤ R and smooth 1/r decay for r > R.", marks: 1.0, at_elements: ["V_plateau", "V_decay"] },
      { checkpoint: "Draw E = 0 for 0 ≤ r < R, discontinuous jump at r = R, and 1/r² decay for r > R.", marks: 1.0, at_elements: ["E_zero", "E_decay"] }
    ],
    anatomy: {
      governing_equations: [
        "V_{\\text{in}} = V_{\\text{surface}} = \\dfrac{1}{4\\pi\\epsilon_0}\\dfrac{q}{R} \\; (r \\le R), \\quad V_{\\text{out}}(r) = \\dfrac{1}{4\\pi\\epsilon_0}\\dfrac{q}{r} \\; (r > R)",
        "E_{\\text{in}} = 0 \\; (r < R), \\quad E_{\\text{out}}(r) = \\dfrac{1}{4\\pi\\epsilon_0}\\dfrac{q}{r^2} \\; (r \\ge R)"
      ],
      x_axis: { variable: "Radial distance from centre of shell", symbol: "r", unit: "\\text{m}", landmarks: ["r = 0", "r = R", "r \\to \\infty"] },
      y_axis: { variable: "Potential V(r) and Electric Field E(r)", symbol: "V, E", unit: "\\text{V}, \\text{V m}^{-1}", landmarks: ["V_0 = \\dfrac{q}{4\\pi\\epsilon_0 R}", "E_{\\max} = \\dfrac{q}{4\\pi\\epsilon_0 R^2}"] },
      quadrants: "Quadrant I for positive shell charge q > 0 (V reflects to Quadrant IV if q < 0).",
      curve_shape: "V(r) is continuous with a flat horizontal plateau from r = 0 to r = R followed by 1/r decay; E(r) is zero inside (r < R), jumps discontinuously at r = R, and decays as 1/r².",
      key_coordinates: [
        "For 0 \\le r \\le R, V(r) = \\dfrac{q}{4\\pi\\epsilon_0 R} is constant while E(r) = 0 for r < R.",
        "At r = R, V(r) has a corner (continuous) while E(r) jumps from 0 to \\dfrac{q}{4\\pi\\epsilon_0 R^2}."
      ],
      slope: {
        equations: ["\\dfrac{dV}{dr} = -E(r) = 0 \\; (r < R), \\quad \\dfrac{dV}{dr} = -\\dfrac{q}{4\\pi\\epsilon_0 r^2} \\; (r > R)"],
        meaning: "Zero slope of V(r) inside the shell confirms E_in = 0 everywhere inside."
      },
      area: {
        equations: ["V(R) = \\int_R^\\infty E(r)\\,dr = \\dfrac{q}{4\\pi\\epsilon_0 R}"],
        meaning: "Area under the exterior E(r) curve from r = R to infinity equals the constant interior potential V(R)."
      }
    },
    diagrams: [
      {
        diagram_id: "GRAPH_04_MAIN",
        type: "main",
        caption: "Potential $V(r)$ (flat plateau for $r \\le R$) and field $E(r)$ (zero for $r < R$) vs distance $r$ for a charged spherical shell.",
        svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 320' role='img' aria-label='Spherical shell V and E versus r'><line x1='80' y1='260' x2='510' y2='260' stroke='#111827' stroke-width='2'/><line x1='80' y1='260' x2='80' y2='30' stroke='#111827' stroke-width='2'/><line x1='220' y1='65' x2='220' y2='260' stroke='#9ca3af' stroke-width='1.5' stroke-dasharray='5,4'/><line x1='80' y1='105' x2='220' y2='105' stroke='#2563eb' stroke-width='3'/><path d='M 220,105 Q 290,195 485,238' fill='none' stroke='#2563eb' stroke-width='3'/><line x1='80' y1='258' x2='220' y2='258' stroke='#dc2626' stroke-width='3.5'/><path d='M 220,65 Q 270,210 485,252' fill='none' stroke='#dc2626' stroke-width='2.5' stroke-dasharray='6,4'/><circle cx='220' cy='105' r='4' fill='#2563eb'/><circle cx='220' cy='65' r='4' fill='#dc2626'/><text x='62' y='276' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>O</text><text x='500' y='282' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>r</text><text x='42' y='42' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>V, E</text><text x='205' y='282' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>r = R</text><text x='105' y='92' font-family='sans-serif' font-size='13' font-weight='600' fill='#2563eb'>V_in = kq/R</text><text x='345' y='182' font-family='sans-serif' font-size='13' font-weight='600' fill='#2563eb'>V_out ∝ 1/r</text><text x='120' y='245' font-family='sans-serif' font-size='13' font-weight='600' fill='#dc2626'>E_in = 0</text><text x='255' y='135' font-family='sans-serif' font-size='13' font-weight='600' fill='#dc2626'>E_out ∝ 1/r²</text></svg>",
        required_labels_drawn: ["O", "r", "V, E", "r = R", "V_in = kq/R", "V_out ∝ 1/r", "E_in = 0", "E_out ∝ 1/r²"]
      },
      {
        diagram_id: "GRAPH_04_VAR1",
        type: "variation",
        caption: "Potential $V(r)$ vs $r$ for a negatively charged spherical shell ($-q$) in Quadrant IV.",
        svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 320' role='img' aria-label='Negative spherical shell potential V versus r'><line x1='80' y1='80' x2='510' y2='80' stroke='#111827' stroke-width='2'/><line x1='80' y1='290' x2='80' y2='30' stroke='#111827' stroke-width='2'/><line x1='220' y1='80' x2='220' y2='230' stroke='#9ca3af' stroke-width='1.5' stroke-dasharray='5,4'/><line x1='80' y1='230' x2='220' y2='230' stroke='#0284c7' stroke-width='3'/><path d='M 220,230 Q 290,135 485,95' fill='none' stroke='#0284c7' stroke-width='3'/><text x='60' y='85' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>O</text><text x='500' y='102' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>r</text><text x='205' y='68' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>r = R</text><text x='98' y='252' font-family='sans-serif' font-size='14' font-weight='600' fill='#0284c7'>V = −kq/R (const)</text><text x='335' y='155' font-family='sans-serif' font-size='14' font-weight='600' fill='#0284c7'>V ∝ −1/r</text></svg>",
        required_labels_drawn: ["O", "r", "r = R", "V = −kq/R (const)", "V ∝ −1/r"]
      }
    ],
    board_variations: [
      {
        variation_id: "VAR_1",
        type: "axis_flip_linearization",
        condition: "Plotting shell potential V against 1/r for r ≥ R.",
        equations: ["V = \\left(\\dfrac{q}{4\\pi\\epsilon_0}\\right)\\dfrac{1}{r} \\text{ for } \\dfrac{1}{r} \\le \\dfrac{1}{R}"],
        how_to_solve: "Draw a linear ramp from origin (1/r = 0) up to 1/r = 1/R, followed by a flat horizontal line for 1/r > 1/R (interior of shell)."
      },
      {
        variation_id: "VAR_2",
        type: "two_curve_comparison",
        condition: "Comparing V(r) and E(r) of a spherical shell on the same r-axis.",
        equations: ["V_{\\text{in}} = \\dfrac{q}{4\\pi\\epsilon_0 R} \\neq 0, \\quad E_{\\text{in}} = 0"],
        how_to_solve: "Keep V(r) flat and non-zero for r ≤ R while keeping E(r) = 0 on the horizontal axis for r < R."
      },
      {
        variation_id: "VAR_3",
        type: "polarity_or_medium_mutation",
        condition: "Two concentric shells of radii R₁ and R₂ carrying charges q₁ and q₂.",
        equations: ["V(r \\le R_1) = \\dfrac{1}{4\\pi\\epsilon_0}\\left(\\dfrac{q_1}{R_1} + \\dfrac{q_2}{R_2}\\right)"],
        how_to_solve: "Plot a higher flat plateau for 0 ≤ r ≤ R₁, a 1/r drop between R₁ and R₂, and combined (q₁+q₂)/r decay for r > R₂."
      }
    ],
    common_mistakes: [
      {
        mistake: "Drawing V(r) = 0 inside the spherical shell (r < R) by confusing potential V with electric field E.",
        marks_lost_at: "diagram",
        correct_practice: "Inside the shell E = 0, so V is constant and equal to its surface value kq/R."
      }
    ],
    exam_extras: {
      linked_questions: [
        {
          question: "Why is V(r) flat from r = 0 to r = R inside a hollow conducting sphere?",
          answer: "Because $\\vec{E}_{\\text{in}} = 0$, no work is required to move a test charge inside the shell, so $\\Delta V = 0$ and $V(r) = V(R)$."
        }
      ],
      numerical_trap: {
        pattern: "Asking for potential at r = R/2 when surface potential at r = R is 60 V.",
        key_step: "Potential inside equals surface potential: $V(R/2) = 60\\text{ V}$ (do not multiply by 2!)."
      }
    }
  },
  {
    graph_id: "GRAPH_05",
    chapter_id: "CH_02",
    chapter: "Electrostatic Potential and Capacitance",
    title: "Spatial Potential V(x) and Field E(x) Along the Line Joining Two Point Charges",
    priority: "MEDIUM",
    student_tier: "Tier 2: Moderate",
    system_links: {
      topic_ids: ["TOPIC_04"],
      formula_ids: ["FORM_04_01"],
      linked_deriv_ids: ["DERIV_04"],
      linked_arch_qids: ["ARCH_Q04"],
      linked_question_ids: ["Q_13"]
    },
    pyq_and_ncert_citations: ["NCERT Example 2.2", "CBSE SQP 2024-25"],
    how_asked: [
      {
        question: "Sketch the variation of electrostatic potential V(x) along the line joining (i) two equal positive charges (+q, +q) and (ii) two opposite charges (+q, -q).",
        type: "plot",
        source: "CBSE"
      }
    ],
    trigger_keywords: ["two-charge potential profile", "midpoint local minimum", "zero-potential null point crossing"],
    marking_scheme: [
      { checkpoint: "For (+q, +q), draw a U-shaped curve between the charges with a positive local minimum (zero slope) at midpoint.", marks: 1.0, at_elements: ["like_charges_curve"] },
      { checkpoint: "For (+q, -q), draw an S-shaped curve crossing V = 0 with non-zero slope at the null point.", marks: 1.0, at_elements: ["unlike_charges_curve"] }
    ],
    anatomy: {
      governing_equations: [
        "V(x) = \\dfrac{1}{4\\pi\\epsilon_0}\\left(\\dfrac{q_1}{|x - x_1|} + \\dfrac{q_2}{|x - x_2|}\\right)"
      ],
      x_axis: { variable: "Position x along the line joining the two charges", symbol: "x", unit: "\\text{m}", landmarks: ["x = 0", "x = d/2", "x = d"] },
      y_axis: { variable: "Net Electrostatic Potential V(x)", symbol: "V(x)", unit: "\\text{V}", landmarks: ["V_{\\min} = \\dfrac{4q}{4\\pi\\epsilon_0 d}", "V = 0"] },
      quadrants: "Quadrants I and IV depending on charge signs.",
      curve_shape: "Vertical asymptotes at charge locations x = 0 and x = d; U-shaped positive valley for (+q, +q) and zero-crossing inflexion curve for (+q, -q).",
      key_coordinates: [
        "At midpoint x = d/2 for (+q, +q): V = \\dfrac{4q}{4\\pi\\epsilon_0 d} > 0 and slope -dV/dx = E_x = 0.",
        "At midpoint x = d/2 for (+q, -q): V = 0, but slope -dV/dx = E_x \\neq 0."
      ],
      slope: {
        equations: ["E_x = -\\dfrac{dV}{dx}"],
        meaning: "Horizontal tangent (dV/dx = 0) at the midpoint of (+q, +q) indicates an electric field null point (E_x = 0)."
      },
      area: {
        equations: [],
        meaning: "Area under V(x) has no direct board exam meaning."
      }
    },
    diagrams: [
      {
        diagram_id: "GRAPH_05_MAIN",
        type: "main",
        caption: "Potential $V(x)$ between two like charges $(+q, +q)$ (U-shaped valley, $E=0$ at midpoint) vs opposite charges $(+q, -q)$ ($V=0$ crossing).",
        svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 320' role='img' aria-label='Spatial potential V(x) between like and unlike charges'><line x1='40' y1='175' x2='520' y2='175' stroke='#111827' stroke-width='2'/><line x1='120' y1='30' x2='120' y2='300' stroke='#9ca3af' stroke-width='1.5' stroke-dasharray='5,4'/><line x1='420' y1='30' x2='420' y2='300' stroke='#9ca3af' stroke-width='1.5' stroke-dasharray='5,4'/><path d='M 135,40 Q 270,155 405,40' fill='none' stroke='#2563eb' stroke-width='2.5'/><path d='M 135,45 Q 210,165 270,175 Q 330,185 405,295' fill='none' stroke='#dc2626' stroke-width='2.5' stroke-dasharray='6,4'/><circle cx='270' cy='98' r='4' fill='#2563eb'/><circle cx='270' cy='175' r='4' fill='#dc2626'/><text x='102' y='25' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>x=0 (+q)</text><text x='395' y='25' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>x=d (±q)</text><text x='220' y='85' font-family='sans-serif' font-size='13' font-weight='600' fill='#2563eb'>(+q, +q): E=0, V&gt;0</text><text x='282' y='168' font-family='sans-serif' font-size='13' font-weight='600' fill='#dc2626'>(+q, −q): V=0, E≠0</text></svg>",
        required_labels_drawn: ["x=0 (+q)", "x=d (±q)", "(+q, +q): E=0, V>0", "(+q, −q): V=0, E≠0"]
      }
    ],
    board_variations: [
      {
        variation_id: "VAR_1",
        type: "two_curve_comparison",
        condition: "Comparing midpoint slope of V(x) for (+q, +q) vs (+q, -q).",
        equations: ["\\left.\\dfrac{dV}{dx}\\right|_{d/2}^{(+q,+q)} = 0, \\quad \\left.\\dfrac{dV}{dx}\\right|_{d/2}^{(+q,-q)} \\neq 0"],
        how_to_solve: "Zero slope means E = 0 (like charges); zero height with steep slope means V = 0, E ≠ 0 (opposite charges)."
      }
    ],
    common_mistakes: [
      {
        mistake: "Drawing V(x) touching zero at the midpoint between two positive charges (+q, +q).",
        marks_lost_at: "diagram",
        correct_practice: "Scalar potentials of two positive charges add up to 4kq/d > 0 at the midpoint; only the slope dV/dx is zero."
      }
    ],
    exam_extras: {
      linked_questions: [
        {
          question: "At the midpoint between two equal positive charges, what is the slope of the V-x graph?",
          answer: "Zero, because $-\\dfrac{dV}{dx} = E_x = 0$ at the midpoint."
        }
      ],
      numerical_trap: null
    }
  },
  {
    graph_id: "GRAPH_06",
    chapter_id: "CH_02",
    chapter: "Electrostatic Potential and Capacitance",
    title: "Piecewise Potential V(x) vs Position x and Negative Potential Gradient Field Ex(x) = -dV/dx",
    priority: "MUST_DO_PARETO",
    student_tier: "Tier 1: Weak",
    system_links: {
      topic_ids: ["TOPIC_05"],
      formula_ids: ["FORM_05_01", "FORM_05_02"],
      linked_deriv_ids: ["DERIV_05"],
      linked_arch_qids: ["ARCH_Q05"],
      linked_question_ids: ["Q_16", "Q_23", "Q_24"]
    },
    pyq_and_ncert_citations: ["CBSE 2023 Set 55/3/2 Q29", "NCERT Exemplar Ch 2"],
    how_asked: [
      {
        question: "The electrostatic potential V(x) in a region varies piecewise linearly with x (rising from 0 to 10 V over 0 to 1 m, constant at 10 V from 1 m to 2 m, and falling to -10 V from 2 m to 3 m). Plot the corresponding electric field Ex(x) vs x.",
        type: "plot",
        source: "CBSE"
      }
    ],
    trigger_keywords: ["piecewise V(x) to Ex(x) graph", "negative slope -dV/dx", "step-function electric field"],
    marking_scheme: [
      { checkpoint: "Convert rising potential ramp (+slope) into a negative horizontal step Ex = -ΔV/Δx.", marks: 1.0, at_elements: ["negative_step"] },
      { checkpoint: "Convert flat potential plateau into Ex = 0 and falling ramp (-slope) into a positive step Ex > 0.", marks: 1.0, at_elements: ["zero_step", "positive_step"] }
    ],
    anatomy: {
      governing_equations: [
        "E_x(x) = -\\dfrac{dV}{dx} = -\\dfrac{V_2 - V_1}{x_2 - x_1}",
        "V(x_2) - V(x_1) = -\\int_{x_1}^{x_2} E_x(x)\\,dx"
      ],
      x_axis: { variable: "Position coordinate x", symbol: "x", unit: "\\text{m}", landmarks: ["x = 1\\text{ m}", "x = 2\\text{ m}", "x = 3\\text{ m}"] },
      y_axis: { variable: "Potential V(x) or Electric Field Ex(x)", symbol: "V(x), E_x(x)", unit: "\\text{V}, \\text{V m}^{-1}", landmarks: ["+10\\text{ V}", "-10\\text{ V/m}", "+20\\text{ V/m}"] },
      quadrants: "Quadrants I and IV.",
      curve_shape: "Trapezoidal piecewise linear segments on V(x) map to discontinuous horizontal step plateaus on Ex(x).",
      key_coordinates: [
        "0 to 1 m: Slope = +10 V/m => Ex = -10 V/m.",
        "1 to 2 m: Slope = 0 => Ex = 0 V/m.",
        "2 to 3 m: Slope = -20 V/m => Ex = +20 V/m."
      ],
      slope: {
        equations: ["E_x = -\\text{Slope of } V(x)\\text{-}x \\text{ graph}"],
        meaning: "The negative of the slope of each linear segment on V(x) gives the constant electric field step Ex."
      },
      area: {
        equations: ["\\Delta V = V_B - V_A = -\\text{Signed Area under } E_x(x)\\text{-}x \\text{ graph}"],
        meaning: "The negative of the rectangular area under Ex(x) between x₁ and x₂ equals the potential change V(x₂) - V(x₁)."
      }
    },
    diagrams: [
      {
        diagram_id: "GRAPH_06_MAIN",
        type: "main",
        caption: "Piecewise trapezoidal potential $V(x)$ (top) and its negative-gradient step-function electric field $E_x(x) = -dV/dx$ (bottom).",
        svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 320' role='img' aria-label='Piecewise V(x) and step-function Ex(x) graphs'><line x1='90' y1='20' x2='90' y2='140' stroke='#111827' stroke-width='2'/><line x1='90' y1='90' x2='480' y2='90' stroke='#111827' stroke-width='2'/><polyline points='90,90 200,35 310,35 420,130' fill='none' stroke='#2563eb' stroke-width='3'/><line x1='90' y1='170' x2='90' y2='290' stroke='#111827' stroke-width='2'/><line x1='90' y1='230' x2='480' y2='230' stroke='#111827' stroke-width='2'/><line x1='90' y1='265' x2='200' y2='265' stroke='#dc2626' stroke-width='3'/><line x1='200' y1='230' x2='310' y2='230' stroke='#dc2626' stroke-width='3'/><line x1='310' y1='180' x2='420' y2='180' stroke='#dc2626' stroke-width='3'/><line x1='200' y1='35' x2='200' y2='270' stroke='#9ca3af' stroke-width='1.5' stroke-dasharray='4,4'/><line x1='310' y1='35' x2='310' y2='270' stroke='#9ca3af' stroke-width='1.5' stroke-dasharray='4,4'/><line x1='420' y1='90' x2='420' y2='270' stroke='#9ca3af' stroke-width='1.5' stroke-dasharray='4,4'/><text x='35' y='42' font-family='sans-serif' font-size='13' font-weight='600' fill='#2563eb'>+10V</text><text x='35' y='134' font-family='sans-serif' font-size='13' font-weight='600' fill='#2563eb'>−10V</text><text x='35' y='185' font-family='sans-serif' font-size='13' font-weight='600' fill='#dc2626'>+20</text><text x='35' y='270' font-family='sans-serif' font-size='13' font-weight='600' fill='#dc2626'>−10</text><text x='188' y='110' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>1m</text><text x='298' y='110' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>2m</text><text x='428' y='110' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>3m</text><text x='485' y='95' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>V(x)</text><text x='485' y='235' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>Ex(x)</text></svg>",
        required_labels_drawn: ["+10V", "−10V", "+20", "−10", "1m", "2m", "3m", "V(x)", "Ex(x)"]
      }
    ],
    board_variations: [
      {
        variation_id: "VAR_1",
        type: "axis_flip_linearization",
        condition: "Given step-function Ex(x), reconstruct V(x) given V(0) = 0.",
        equations: ["V(x) = V(0) - \\int_0^x E_x\\,dx"],
        how_to_solve: "Integrate each constant field step into a linear potential ramp with slope = -Ex."
      }
    ],
    common_mistakes: [
      {
        mistake: "Forgetting the minus sign in Ex = -dV/dx and drawing +10 V/m where V rises from 0 to 10 V.",
        marks_lost_at: "slope",
        correct_practice: "Always invert the sign of the slope: rising V(x) gives negative Ex; falling V(x) gives positive Ex."
      }
    ],
    exam_extras: {
      linked_questions: [
        {
          question: "In which region of a piecewise V-x graph does a test charge experience maximum electrostatic force?",
          answer: "In the region where the magnitude of the slope $|dV/dx|$ is steepest, since $|F| = |q||E_x| = |q||dV/dx|$."
        }
      ],
      numerical_trap: null
    }
  },
  {
    graph_id: "GRAPH_07",
    chapter_id: "CH_02",
    chapter: "Electrostatic Potential and Capacitance",
    title: "Electrostatic Potential Energy U(r) of a Two-Charge System vs Separation r and 1/r",
    priority: "MEDIUM",
    student_tier: "Tier 1: Weak",
    system_links: {
      topic_ids: ["TOPIC_06"],
      formula_ids: ["FORM_06_01"],
      linked_deriv_ids: ["DERIV_06"],
      linked_arch_qids: ["ARCH_Q06"],
      linked_question_ids: ["Q_09", "Q_18", "Q_19", "Q_25"]
    },
    pyq_and_ncert_citations: ["NCERT Sec 2.7", "CBSE 2024 Set 55(B)/S"],
    how_asked: [
      {
        question: "Plot the variation of electrostatic potential energy U(r) of a pair of point charges q₁ and q₂ with separation r when (i) q₁q₂ > 0 (like charges) and (ii) q₁q₂ < 0 (unlike charges).",
        type: "plot",
        source: "CBSE"
      }
    ],
    trigger_keywords: ["potential energy U vs r", "repulsive barrier q1q2 > 0", "attractive bound well q1q2 < 0"],
    marking_scheme: [
      { checkpoint: "Plot Quadrant I hyperbola (U > 0) for like charges q₁q₂ > 0.", marks: 1.0, at_elements: ["repulsive_curve"] },
      { checkpoint: "Plot Quadrant IV mirror hyperbola (U < 0) for unlike charges q₁q₂ < 0.", marks: 1.0, at_elements: ["attractive_curve"] }
    ],
    anatomy: {
      governing_equations: ["U(r) = \\dfrac{1}{4\\pi\\epsilon_0}\\dfrac{q_1 q_2}{r}"],
      x_axis: { variable: "Separation r (or inverse separation 1/r)", symbol: "r", unit: "\\text{m}", landmarks: ["r \\to 0^+", "r \\to \\infty"] },
      y_axis: { variable: "Electrostatic Potential Energy U", symbol: "U", unit: "\\text{J}", landmarks: ["U > 0", "U = 0", "U < 0"] },
      quadrants: "Quadrant I for repulsive like charges (q₁q₂ > 0); Quadrant IV for attractive unlike charges (q₁q₂ < 0).",
      curve_shape: "Symmetric rectangular hyperbolas in Quadrants I and IV asymptotic to the r-axis as r → ∞.",
      key_coordinates: ["As r \\to \\infty, U(r) \\to 0\\text{ J} (reference zero).", "For q_1 q_2 > 0, U > 0; for q_1 q_2 < 0, U < 0."],
      slope: {
        equations: ["F_r = -\\dfrac{dU}{dr} = \\dfrac{1}{4\\pi\\epsilon_0}\\dfrac{q_1 q_2}{r^2}"],
        meaning: "The negative slope -dU/dr of the U-r curve equals the radial Coulomb force F_r between the two charges."
      },
      area: { equations: [], meaning: "Area under U(r) vs r is not tested." }
    },
    diagrams: [
      {
        diagram_id: "GRAPH_07_MAIN",
        type: "main",
        caption: "Potential energy $U(r) \\propto 1/r$ showing repulsive barrier ($q_1q_2 > 0$, Quadrant I) and attractive well ($q_1q_2 < 0$, Quadrant IV).",
        svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 320' role='img' aria-label='Two-charge potential energy U versus r'><line x1='80' y1='160' x2='510' y2='160' stroke='#111827' stroke-width='2'/><line x1='80' y1='290' x2='80' y2='30' stroke='#111827' stroke-width='2'/><path d='M 115,45 Q 170,135 480,152' fill='none' stroke='#dc2626' stroke-width='2.5'/><path d='M 115,275 Q 170,185 480,168' fill='none' stroke='#2563eb' stroke-width='2.5'/><text x='60' y='165' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>O</text><text x='500' y='182' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>r</text><text x='38' y='45' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>+U</text><text x='38' y='285' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>−U</text><text x='210' y='95' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>q₁q₂ &gt; 0 (Repulsive)</text><text x='210' y='235' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>q₁q₂ &lt; 0 (Attractive Bound)</text></svg>",
        required_labels_drawn: ["O", "r", "+U", "−U", "q₁q₂ > 0 (Repulsive)", "q₁q₂ < 0 (Attractive Bound)"]
      }
    ],
    board_variations: [
      {
        variation_id: "VAR_1",
        type: "axis_flip_linearization",
        condition: "Plotting U against inverse separation 1/r.",
        equations: ["U = \\left(\\dfrac{q_1 q_2}{4\\pi\\epsilon_0}\\right)\\dfrac{1}{r}"],
        how_to_solve: "Plot a straight line through the origin in Quadrant I for q₁q₂ > 0 and in Quadrant IV for q₁q₂ < 0."
      }
    ],
    common_mistakes: [
      {
        mistake: "Plotting attractive unlike charges (q₁q₂ < 0) in Quadrant I.",
        marks_lost_at: "diagram",
        correct_practice: "Attractive bound systems always have negative potential energy (Quadrant IV)."
      }
    ],
    exam_extras: {
      linked_questions: [
        {
          question: "What does a negative value of electrostatic potential energy ($U < 0$) signify?",
          answer: "It signifies an attractive bound state where positive external work ($W = -U > 0$) must be supplied to separate the charges to infinity."
        }
      ],
      numerical_trap: null
    }
  },
  {
    graph_id: "GRAPH_08",
    chapter_id: "CH_02",
    chapter: "Electrostatic Potential and Capacitance",
    title: "Dipole Potential Energy U(θ) and Torque |τ(θ)| vs Angle θ in a Uniform Electric Field",
    priority: "MUST_DO_PARETO",
    student_tier: "Tier 1: Weak",
    system_links: {
      topic_ids: ["TOPIC_07"],
      formula_ids: ["FORM_07_02"],
      linked_deriv_ids: ["DERIV_08"],
      linked_arch_qids: ["ARCH_Q08"],
      linked_question_ids: ["Q_26", "Q_35", "Q_36", "Q_44", "Q_50"]
    },
    pyq_and_ncert_citations: ["CBSE 2023 Set 55/1/1 Q31", "CBSE 2025 Set 55/1/1 Q18", "NCERT Sec 2.8.3"],
    how_asked: [
      {
        question: "Plot a graph showing the variation of potential energy U(θ) = -pE cos θ of an electric dipole with orientation angle θ (0° ≤ θ ≤ 180°) in a uniform electric field E, marking stable and unstable equilibrium positions.",
        type: "plot",
        source: "CBSE"
      }
    ],
    trigger_keywords: ["dipole U(theta) = -pE cos theta", "stable equilibrium minimum -pE", "unstable equilibrium maximum +pE"],
    marking_scheme: [
      { checkpoint: "Plot inverted cosine curve starting at U_min = -pE at θ = 0° (stable equilibrium).", marks: 1.0, at_elements: ["stable_min"] },
      { checkpoint: "Show zero crossing U = 0 at θ = 90° and peak U_max = +pE at θ = 180° (unstable equilibrium).", marks: 1.0, at_elements: ["zero_90", "unstable_max"] }
    ],
    anatomy: {
      governing_equations: [
        "U(\\theta) = -\\vec{p}\\cdot\\vec{E} = -pE\\cos\\theta",
        "|\\vec{\\tau}(\\theta)| = pE\\sin\\theta = \\dfrac{dU}{d\\theta}"
      ],
      x_axis: { variable: "Orientation angle θ between p and E", symbol: "\\theta", unit: "\\text{deg or rad}", landmarks: ["0^\\circ", "90^\\circ", "180^\\circ"] },
      y_axis: { variable: "Dipole Potential Energy U(θ) and Torque τ(θ)", symbol: "U(\\theta), \\tau(\\theta)", unit: "\\text{J}, \\text{N m}", landmarks: ["-pE", "0", "+pE"] },
      quadrants: "Quadrants I and IV.",
      curve_shape: "Negative cosine wave for U(θ) rising from -pE (0°) through 0 (90°) to +pE (180°); sine arch for |τ(θ)| peaking at 90°.",
      key_coordinates: [
        "At \\theta = 0^\\circ (Stable Equilibrium): U_{\\min} = -pE and \\tau = 0.",
        "At \\theta = 90^\\circ (Zero-Energy Reference): U = 0 and \\tau_{\\max} = pE.",
        "At \\theta = 180^\\circ (Unstable Equilibrium): U_{\\max} = +pE and \\tau = 0."
      ],
      slope: {
        equations: ["\\dfrac{dU}{d\\theta} = pE\\sin\\theta = \\tau(\\theta)"],
        meaning: "The angular slope dU/dθ equals the magnitude of restoring torque τ(θ); horizontal tangents at 0° and 180° correspond to zero torque."
      },
      area: {
        equations: ["\\int_{\\theta_0}^{\\theta_1} \\tau(\\theta)\\,d\\theta = U(\\theta_1) - U(\\theta_0) = pE(\\cos\\theta_0 - \\cos\\theta_1)"],
        meaning: "Area under the torque-angle curve τ(θ) between θ₀ and θ₁ equals the rotational work done W_ext = ΔU."
      }
    },
    diagrams: [
      {
        diagram_id: "GRAPH_08_MAIN",
        type: "main",
        caption: "Dipole potential energy $U(\\theta) = -pE\\cos\\theta$ and torque $\\tau(\\theta) = pE\\sin\\theta$ vs orientation angle $\\theta$.",
        svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 320' role='img' aria-label='Dipole potential energy U and torque tau versus angle theta'><line x1='80' y1='160' x2='510' y2='160' stroke='#111827' stroke-width='2'/><line x1='80' y1='290' x2='80' y2='30' stroke='#111827' stroke-width='2'/><path d='M 80,260 C 155,260 205,210 270,160 C 335,110 385,60 460,60' fill='none' stroke='#2563eb' stroke-width='3'/><path d='M 80,160 Q 270,-40 460,160' fill='none' stroke='#dc2626' stroke-width='2.5' stroke-dasharray='6,4'/><circle cx='80' cy='260' r='4.5' fill='#2563eb'/><circle cx='270' cy='160' r='4.5' fill='#111827'/><circle cx='460' cy='60' r='4.5' fill='#2563eb'/><text x='32' y='65' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>+pE</text><text x='55' y='165' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>0</text><text x='32' y='265' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>−pE</text><text x='88' y='282' font-family='sans-serif' font-size='13' font-weight='600' fill='#2563eb'>0° (Stable)</text><text x='255' y='182' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>90°</text><text x='395' y='45' font-family='sans-serif' font-size='13' font-weight='600' fill='#2563eb'>180° (Unstable)</text><text x='365' y='125' font-family='sans-serif' font-size='13' font-weight='600' fill='#2563eb'>U = −pE cos θ</text><text x='215' y='48' font-family='sans-serif' font-size='13' font-weight='600' fill='#dc2626'>τ = pE sin θ</text></svg>",
        required_labels_drawn: ["+pE", "0", "−pE", "0° (Stable)", "90°", "180° (Unstable)", "U = −pE cos θ", "τ = pE sin θ"]
      }
    ],
    board_variations: [
      {
        variation_id: "VAR_1",
        type: "axis_flip_linearization",
        condition: "Plotting U against cos θ on the horizontal axis.",
        equations: ["U = -(pE)\\cos\\theta"],
        how_to_solve: "Draw a straight line through the origin with negative slope -pE."
      }
    ],
    common_mistakes: [
      {
        mistake: "Starting U(θ) at +pE at θ = 0° by forgetting the negative sign in U = -pE cos θ.",
        marks_lost_at: "diagram",
        correct_practice: "At θ = 0° (stable equilibrium), U is at its minimum value -pE."
      }
    ],
    exam_extras: {
      linked_questions: [
        {
          question: "At what orientation is the torque on a dipole maximum while its potential energy is zero?",
          answer: "At $\\theta = 90^\\circ$ ($\\vec{p} \\perp \\vec{E}$), where $\\tau_{\\max} = pE$ and $U(90^\\circ) = 0$."
        }
      ],
      numerical_trap: null
    }
  },
  {
    graph_id: "GRAPH_09",
    chapter_id: "CH_02",
    chapter: "Electrostatic Potential and Capacitance",
    title: "Capacitor Charge Q vs Potential Difference V (Single, Two-Capacitor, and Series vs Parallel)",
    priority: "MUST_DO_PARETO",
    student_tier: "Tier 1: Weak",
    system_links: {
      topic_ids: ["TOPIC_08", "TOPIC_10", "TOPIC_11"],
      formula_ids: ["FORM_08_02", "FORM_10_01", "FORM_11_01", "FORM_11_02"],
      linked_deriv_ids: ["DERIV_09", "DERIV_13"],
      linked_arch_qids: ["ARCH_Q10", "ARCH_Q13"],
      linked_question_ids: ["Q_51", "Q_52", "Q_55", "Q_60"]
    },
    pyq_and_ncert_citations: ["CBSE 2024 Set 55/1/1 Q22", "CBSE 2022, 2025 Series/Parallel Graph Comparisons"],
    how_asked: [
      {
        question: "Two lines A and B on a Q vs V (or V vs Q) graph represent the series and parallel combinations of two given capacitors. Identify which line represents the parallel combination and which represents the series combination, and state what the area under the graph represents.",
        type: "identify",
        source: "CBSE"
      }
    ],
    trigger_keywords: ["Q vs V slope C", "V vs Q slope 1/C", "series vs parallel graph identification", "triangular area 1/2 QV"],
    marking_scheme: [
      { checkpoint: "Equate slope of Q-V line to C (or slope of V-Q line to 1/C).", marks: 1.0, at_elements: ["slope_C"] },
      { checkpoint: "Use C_p > C_s to identify the steeper Q-V line (or flatter V-Q line) as Parallel C_p, and shaded area as U = ½QV.", marks: 1.0, at_elements: ["Cp_Cs_lines", "shaded_area"] }
    ],
    anatomy: {
      governing_equations: [
        "Q = CV \\implies \\text{Slope of } Q\\text{-}V = \\dfrac{Q}{V} = C, \\quad \\text{Slope of } V\\text{-}Q = \\dfrac{V}{Q} = \\dfrac{1}{C}",
        "C_p = C_1 + C_2 > C_s = \\dfrac{C_1 C_2}{C_1 + C_2}"
      ],
      x_axis: { variable: "Potential Difference V (or Charge Q if axes swapped)", symbol: "V", unit: "\\text{V}", landmarks: ["V = 0", "V = V_0"] },
      y_axis: { variable: "Stored Charge Q", symbol: "Q", unit: "\\text{C}", landmarks: ["Q = 0", "Q = CV_0"] },
      quadrants: "Quadrant I.",
      curve_shape: "Straight rays passing through the origin (0, 0).",
      key_coordinates: ["Origin (0, 0): uncharged state.", "At V = V_0: Q_p = C_p V_0 > Q_s = C_s V_0."],
      slope: {
        equations: ["\\text{Slope}_{Q\\text{-}V} = C, \\quad \\text{Slope}_{V\\text{-}Q} = \\dfrac{1}{C}"],
        meaning: "On Q vs V, steeper ray = larger capacitance (Parallel C_p); on V vs Q, flatter ray = larger capacitance (Parallel C_p)."
      },
      area: {
        equations: ["\\text{Area} = \\int_0^Q V'\\,dQ' = \\dfrac{1}{2}QV = \\dfrac{1}{2}CV^2 = U"],
        meaning: "The triangular area bounded between the Q-V line and the axes equals the stored electrostatic potential energy U in Joules."
      }
    },
    diagrams: [
      {
        diagram_id: "GRAPH_09_MAIN",
        type: "main",
        caption: "Charge $Q$ vs voltage $V$ showing steeper line for Parallel ($C_p > C_s$) and shaded triangular area $U = \\frac{1}{2}QV$.",
        svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 320' role='img' aria-label='Capacitor Q versus V graph for parallel and series'><polygon points='80,260 420,260 420,135' fill='#dbeafe' fill-opacity='0.55'/><line x1='80' y1='260' x2='510' y2='260' stroke='#111827' stroke-width='2'/><line x1='80' y1='260' x2='80' y2='30' stroke='#111827' stroke-width='2'/><line x1='80' y1='260' x2='330' y2='45' stroke='#2563eb' stroke-width='3'/><line x1='80' y1='260' x2='420' y2='135' stroke='#111827' stroke-width='2.5'/><line x1='420' y1='135' x2='420' y2='260' stroke='#9ca3af' stroke-width='1.5' stroke-dasharray='5,4'/><text x='62' y='276' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>O</text><text x='500' y='282' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>V</text><text x='55' y='42' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>Q</text><text x='340' y='52' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>Parallel (C_p, Steeper)</text><text x='430' y='140' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>Series (C_s)</text><text x='275' y='225' font-family='sans-serif' font-size='13' font-weight='600' fill='#1d4ed8'>Area = ½QV = U</text></svg>",
        required_labels_drawn: ["O", "V", "Q", "Parallel (C_p, Steeper)", "Series (C_s)", "Area = ½QV = U"]
      },
      {
        diagram_id: "GRAPH_09_VAR1",
        type: "variation",
        caption: "Axis-flipped plot of $V$ on Y-axis vs $Q$ on X-axis where slope $= 1/C$, so the flatter line is Parallel ($C_p$).",
        svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 320' role='img' aria-label='Axis flipped V versus Q graph'><line x1='80' y1='260' x2='510' y2='260' stroke='#111827' stroke-width='2'/><line x1='80' y1='260' x2='80' y2='30' stroke='#111827' stroke-width='2'/><line x1='80' y1='260' x2='330' y2='45' stroke='#111827' stroke-width='2.5'/><line x1='80' y1='260' x2='450' y2='145' stroke='#2563eb' stroke-width='3'/><text x='62' y='276' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>O</text><text x='500' y='282' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>Q</text><text x='55' y='42' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>V</text><text x='340' y='52' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>Series (C_s, Slope=1/C_s)</text><text x='365' y='132' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>Parallel (C_p, Flatter)</text></svg>",
        required_labels_drawn: ["O", "Q", "V", "Series (C_s, Slope=1/C_s)", "Parallel (C_p, Flatter)"]
      }
    ],
    board_variations: [
      {
        variation_id: "VAR_1",
        type: "axis_flip_linearization",
        condition: "Swapping axes so V is on the Y-axis and Q is on the X-axis.",
        equations: ["\\text{Slope} = \\dfrac{\\Delta V}{\\Delta Q} = \\dfrac{1}{C}"],
        how_to_solve: "The ray closer to the Q-axis ALWAYS has the larger capacitance (Parallel C_p), regardless of which axis is vertical."
      }
    ],
    common_mistakes: [
      {
        mistake: "Always picking the steeper line as Parallel C_p without checking whether Q or V is on the Y-axis.",
        marks_lost_at: "slope",
        correct_practice: "Memorise: the line closer to the Charge (Q) axis always has the larger capacitance C."
      }
    ],
    exam_extras: {
      linked_questions: [
        {
          question: "What physical quantity is represented by the area under the V-Q graph of a capacitor?",
          answer: "Electrostatic potential energy stored in the capacitor, $U = \\dfrac{1}{2}QV$."
        }
      ],
      numerical_trap: null
    }
  },
  {
    graph_id: "GRAPH_10",
    chapter_id: "CH_02",
    chapter: "Electrostatic Potential and Capacitance",
    title: "Parallel Plate Capacitor Geometry & Field Profiles: C vs d, 1/d, A and Field E Profile",
    priority: "HIGH",
    student_tier: "Tier 1: Weak",
    system_links: {
      topic_ids: ["TOPIC_10"],
      formula_ids: ["FORM_10_01", "FORM_10_02"],
      linked_deriv_ids: ["DERIV_10", "DERIV_12"],
      linked_arch_qids: ["ARCH_Q12"],
      linked_question_ids: ["Q_31", "Q_32", "Q_39"]
    },
    pyq_and_ncert_citations: ["CBSE 2023, 2025 Parallel Plate Geometry MCQs"],
    how_asked: [
      {
        question: "Plot graphs showing the variation of capacitance C of a parallel plate capacitor with (i) plate separation d, (ii) 1/d, and (iii) plate area A.",
        type: "plot",
        source: "CBSE"
      }
    ],
    trigger_keywords: ["C vs d hyperbola", "C vs 1/d straight line", "top-hat field profile between plates"],
    marking_scheme: [
      { checkpoint: "Plot C vs d as a rectangular hyperbola in Quadrant I.", marks: 1.0, at_elements: ["C_vs_d"] },
      { checkpoint: "Plot C vs 1/d (slope = ε₀A) and C vs A (slope = ε₀/d) as straight lines through origin.", marks: 1.0, at_elements: ["C_vs_inv_d"] }
    ],
    anatomy: {
      governing_equations: ["C = \\dfrac{\\epsilon_0 A}{d} = (\\epsilon_0 A)\\left(\\dfrac{1}{d}\\right)"],
      x_axis: { variable: "Plate separation d, inverse separation 1/d, or Area A", symbol: "d, 1/d, A", unit: "\\text{m}, \\text{m}^{-1}, \\text{m}^2", landmarks: ["d", "1/d"] },
      y_axis: { variable: "Capacitance C", symbol: "C", unit: "\\text{F}", landmarks: ["C_0"] },
      quadrants: "Quadrant I.",
      curve_shape: "Hyperbolic decay against d; straight line through origin against 1/d or A.",
      key_coordinates: ["Doubling d halves C (C' = C₀/2).", "Doubling A and halving d quadruples C (C' = 4C₀)."],
      slope: {
        equations: ["\\dfrac{\\Delta C}{\\Delta(1/d)} = \\epsilon_0 A, \\quad \\dfrac{\\Delta C}{\\Delta A} = \\dfrac{\\epsilon_0}{d}"],
        meaning: "Slope of C vs 1/d divided by ε₀ gives plate area A."
      },
      area: { equations: [], meaning: "Area under C vs d is not tested." }
    },
    diagrams: [
      {
        diagram_id: "GRAPH_10_MAIN",
        type: "main",
        caption: "Hyperbolic decay of capacitance $C \\propto 1/d$ vs separation $d$ (left) and linearized ray $C$ vs $1/d$ with slope $\\epsilon_0 A$ (right).",
        svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 320' role='img' aria-label='Capacitance C versus d and versus 1/d'><line x1='50' y1='260' x2='255' y2='260' stroke='#111827' stroke-width='2'/><line x1='50' y1='260' x2='50' y2='40' stroke='#111827' stroke-width='2'/><path d='M 75,55 Q 115,205 240,245' fill='none' stroke='#dc2626' stroke-width='3'/><text x='245' y='282' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>d</text><text x='30' y='48' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>C</text><text x='125' y='135' font-family='sans-serif' font-size='14' font-weight='600' fill='#dc2626'>C ∝ 1/d</text><line x1='320' y1='260' x2='525' y2='260' stroke='#111827' stroke-width='2'/><line x1='320' y1='260' x2='320' y2='40' stroke='#111827' stroke-width='2'/><line x1='320' y1='260' x2='500' y2='65' stroke='#2563eb' stroke-width='3'/><text x='505' y='282' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>1/d</text><text x='300' y='48' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>C</text><text x='365' y='95' font-family='sans-serif' font-size='14' font-weight='600' fill='#2563eb'>Slope = ε₀A</text></svg>",
        required_labels_drawn: ["d", "C", "C ∝ 1/d", "1/d", "Slope = ε₀A"]
      }
    ],
    board_variations: [
      {
        variation_id: "VAR_1",
        type: "axis_flip_linearization",
        condition: "Plotting C against 1/d for two capacitors of plate areas A₁ > A₂.",
        equations: ["\\dfrac{A_1}{A_2} = \\dfrac{\\text{Slope}_1}{\\text{Slope}_2}"],
        how_to_solve: "The steeper line on C vs 1/d corresponds to the capacitor with larger plate area A."
      }
    ],
    common_mistakes: [
      {
        mistake: "Drawing a downward straight line with negative slope for C vs d.",
        marks_lost_at: "diagram",
        correct_practice: "C = ε₀A/d is inversely proportional to d, so it forms a curve (rectangular hyperbola), not a straight line."
      }
    ],
    exam_extras: {
      linked_questions: [
        {
          question: "How does the capacitance of a parallel plate capacitor change if plate area is doubled and separation is halved?",
          answer: "$C' = \\dfrac{\\epsilon_0(2A)}{d/2} = 4\\left(\\dfrac{\\epsilon_0 A}{d}\\right) = 4C_0$ (increases 4 times)."
        }
      ],
      numerical_trap: null
    }
  },
  {
    graph_id: "GRAPH_11",
    chapter_id: "CH_02",
    chapter: "Electrostatic Potential and Capacitance",
    title: "Dielectric Parameter Variations: C, Q, V, E, U vs Dielectric Constant K (Const V vs Const Q)",
    priority: "MUST_DO_PARETO",
    student_tier: "Tier 1: Weak",
    system_links: {
      topic_ids: ["TOPIC_09", "TOPIC_10", "TOPIC_12"],
      formula_ids: ["FORM_09_01", "FORM_10_01", "FORM_10_03", "FORM_12_01"],
      linked_deriv_ids: ["DERIV_11", "DERIV_16"],
      linked_arch_qids: ["ARCH_Q11", "ARCH_Q12", "ARCH_Q16"],
      linked_question_ids: ["Q_30", "Q_33", "Q_41", "Q_43", "Q_50", "Q_69"]
    },
    pyq_and_ncert_citations: ["CBSE 2026 Set 55/1/1 Q23", "CBSE 2024 Set 55/2/1 Q33"],
    how_asked: [
      {
        question: "Plot graphs showing the variation of (i) Capacitance C, (ii) Potential difference V, and (iii) Stored electrostatic energy U of a capacitor as a function of dielectric constant K when the dielectric is inserted with battery connected vs battery disconnected.",
        type: "plot",
        source: "CBSE"
      }
    ],
    trigger_keywords: ["U vs K battery connected vs disconnected", "C = KC0 linear rise", "1/K hyperbolic drop"],
    marking_scheme: [
      { checkpoint: "Start curves at K = 1 (vacuum value) and show linear rise for C = KC₀ and U_constV = KU₀.", marks: 1.0, at_elements: ["linear_K"] },
      { checkpoint: "Show hyperbolic 1/K decay for V_constQ = V₀/K, E_constQ = E₀/K, and U_constQ = U₀/K.", marks: 1.0, at_elements: ["hyperbolic_K"] }
    ],
    anatomy: {
      governing_equations: [
        "\\text{Const } V: C = KC_0, \\; Q = KQ_0, \\; U = KU_0, \\; V = V_0, \\; E = E_0",
        "\\text{Const } Q: C = KC_0, \\; Q = Q_0, \\; V = \\dfrac{V_0}{K}, \\; E = \\dfrac{E_0}{K}, \\; U = \\dfrac{U_0}{K}"
      ],
      x_axis: { variable: "Dielectric Constant K of the inserted medium", symbol: "K", unit: "\\text{dimensionless}", landmarks: ["K = 1\\text{ (Air)}", "K > 1"] },
      y_axis: { variable: "Capacitor parameters C, Q, V, E, U", symbol: "C, U, V, E", unit: "\\text{SI units}", landmarks: ["C_0, U_0, V_0"] },
      quadrants: "Quadrant I starting at K ≥ 1.",
      curve_shape: "Upward straight lines starting from (K=1, Y₀) for C, Q_constV, and U_constV; horizontal flat lines for V_constV, E_constV, and Q_constQ; downward 1/K hyperbolas for V_constQ, E_constQ, and U_constQ.",
      key_coordinates: ["At K = 1 (air): all curves start at their initial air values (C₀, Q₀, V₀, E₀, U₀)."],
      slope: {
        equations: ["\\dfrac{dC}{dK} = C_0, \\quad \\dfrac{dU_{\\text{const }V}}{dK} = U_0"],
        meaning: "Positive constant slope for connected energy U = KU₀, contrasted with negative slope for isolated energy U = U₀/K."
      },
      area: { equations: [], meaning: "Area under K-graphs is not tested." }
    },
    diagrams: [
      {
        diagram_id: "GRAPH_11_MAIN",
        type: "main",
        caption: "Variation of $C = KC_0$, $U_{\\text{const }V} = KU_0$ (linear rise), $V_{\\text{const }V} = V_0$ (flat), and $U_{\\text{const }Q} = U_0/K$ (hyperbolic decay) vs $K \\ge 1$.",
        svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 320' role='img' aria-label='Capacitor parameters versus dielectric constant K'><line x1='80' y1='260' x2='510' y2='260' stroke='#111827' stroke-width='2'/><line x1='80' y1='260' x2='80' y2='30' stroke='#111827' stroke-width='2'/><line x1='140' y1='35' x2='140' y2='260' stroke='#9ca3af' stroke-width='1.5' stroke-dasharray='5,4'/><line x1='140' y1='165' x2='440' y2='45' stroke='#2563eb' stroke-width='3'/><line x1='140' y1='165' x2='470' y2='165' stroke='#111827' stroke-width='2.5' stroke-dasharray='6,4'/><path d='M 140,165 Q 230,225 470,245' fill='none' stroke='#dc2626' stroke-width='3'/><circle cx='140' cy='165' r='4.5' fill='#111827'/><text x='122' y='282' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>K = 1</text><text x='500' y='282' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>K</text><text x='35' y='170' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>U₀, C₀</text><text x='310' y='65' font-family='sans-serif' font-size='13' font-weight='600' fill='#2563eb'>C = KC₀, U(Const V) = KU₀</text><text x='345' y='152' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>Q(Const Q), V(Const V)</text><text x='310' y='225' font-family='sans-serif' font-size='13' font-weight='600' fill='#dc2626'>U(Const Q) = U₀/K, V = V₀/K</text></svg>",
        required_labels_drawn: ["K = 1", "K", "U₀, C₀", "C = KC₀, U(Const V) = KU₀", "Q(Const Q), V(Const V)", "U(Const Q) = U₀/K, V = V₀/K"]
      }
    ],
    board_variations: [
      {
        variation_id: "VAR_1",
        type: "two_curve_comparison",
        condition: "Comparing stored energy U(K) when battery stays connected vs when battery is disconnected.",
        equations: ["U_{\\text{conn}}(K) = KU_0, \\quad U_{\\text{disc}}(K) = \\dfrac{U_0}{K}"],
        how_to_solve: "Both start at (K=1, U₀); connected energy rises linearly while disconnected energy drops hyperbolically."
      }
    ],
    common_mistakes: [
      {
        mistake: "Starting the K-axis curves at K = 0 instead of K = 1.",
        marks_lost_at: "axis",
        correct_practice: "Dielectric constant K is never less than 1 (vacuum has K = 1), so physical dielectric plots begin at K = 1."
      }
    ],
    exam_extras: {
      linked_questions: [
        {
          question: "Does capacitance C = KC₀ depend on whether the battery is connected or disconnected?",
          answer: "No! In both cases $C' = KC_0$ increases linearly with $K$."
        }
      ],
      numerical_trap: null
    }
  },
  {
    graph_id: "GRAPH_12",
    chapter_id: "CH_02",
    chapter: "Electrostatic Potential and Capacitance",
    title: "Stored Electrostatic Energy U vs V, Q, V², Q² and Energy Density u vs Electric Field E",
    priority: "HIGH",
    student_tier: "Tier 2: Moderate",
    system_links: {
      topic_ids: ["TOPIC_12"],
      formula_ids: ["FORM_12_01", "FORM_12_02"],
      linked_deriv_ids: ["DERIV_14", "DERIV_15"],
      linked_arch_qids: ["ARCH_Q16", "ARCH_Q17", "ARCH_Q18"],
      linked_question_ids: ["Q_56", "Q_57", "Q_58", "Q_64", "Q_65", "Q_66", "Q_69", "Q_71", "Q_75"]
    },
    pyq_and_ncert_citations: ["CBSE 2023, 2025 Capacitor Energy Numericals", "NCERT Sec 2.15"],
    how_asked: [
      {
        question: "Plot graphs showing the variation of electrostatic energy U stored in a capacitor with (i) potential difference V (and V²) at constant C, and (ii) electric field energy density u with electric field E.",
        type: "plot",
        source: "CBSE"
      }
    ],
    trigger_keywords: ["U vs V parabola", "U vs V^2 straight line", "energy density u vs E parabola"],
    marking_scheme: [
      { checkpoint: "Plot upward-opening parabola through the origin for U vs V, U vs Q, and u vs E.", marks: 1.0, at_elements: ["parabola_curve"] },
      { checkpoint: "Plot straight line through the origin for U vs V² (slope = C/2) and U vs Q² (slope = 1/(2C)).", marks: 1.0, at_elements: ["linearized_line"] }
    ],
    anatomy: {
      governing_equations: [
        "U = \\dfrac{1}{2}CV^2 = \\dfrac{Q^2}{2C}, \\qquad u = \\dfrac{1}{2}\\epsilon_0 E^2"
      ],
      x_axis: { variable: "Voltage V, Charge Q, Field E (or squared V², Q², E²)", symbol: "V, Q, E \\text{ or } V^2, Q^2", unit: "\\text{V, C, V/m}", landmarks: ["0", "V_0"] },
      y_axis: { variable: "Stored Energy U or Energy Density u", symbol: "U, u", unit: "\\text{J}, \\text{J m}^{-3}", landmarks: ["0", "U_0"] },
      quadrants: "Quadrant I.",
      curve_shape: "Upward-opening parabola with horizontal tangent at origin against V, Q, or E; straight ray through origin against V², Q², or E².",
      key_coordinates: ["Origin (0, 0).", "Doubling V quadruples stored energy U (U' = 4U₀)."],
      slope: {
        equations: ["\\dfrac{\\Delta U}{\\Delta(V^2)} = \\dfrac{1}{2}C, \\quad \\dfrac{\\Delta U}{\\Delta(Q^2)} = \\dfrac{1}{2C}"],
        meaning: "Slope of U vs V² equals C/2, whereas slope of U vs Q² equals 1/(2C)."
      },
      area: { equations: [], meaning: "Area under U vs V is not a board quantity." }
    },
    diagrams: [
      {
        diagram_id: "GRAPH_12_MAIN",
        type: "main",
        caption: "Parabolic rise of $U \\propto V^2$ ( and $u \\propto E^2$) vs $V, E$ (left) and linearized ray $U$ vs $V^2$ with slope $\\frac{1}{2}C$ (right).",
        svg: "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 320' role='img' aria-label='Stored energy U versus V and versus V squared'><line x1='50' y1='260' x2='255' y2='260' stroke='#111827' stroke-width='2'/><line x1='50' y1='260' x2='50' y2='40' stroke='#111827' stroke-width='2'/><path d='M 50,260 Q 155,258 235,50' fill='none' stroke='#dc2626' stroke-width='3'/><text x='240' y='282' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>V, Q, E</text><text x='25' y='48' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>U, u</text><text x='105' y='125' font-family='sans-serif' font-size='13' font-weight='600' fill='#dc2626'>U ∝ V², u ∝ E²</text><line x1='320' y1='260' x2='525' y2='260' stroke='#111827' stroke-width='2'/><line x1='320' y1='260' x2='320' y2='40' stroke='#111827' stroke-width='2'/><line x1='320' y1='260' x2='500' y2='65' stroke='#2563eb' stroke-width='3'/><text x='495' y='282' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>V² (or Q²)</text><text x='300' y='48' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>U</text><text x='355' y='95' font-family='sans-serif' font-size='13' font-weight='600' fill='#2563eb'>Slope = ½C (or 1/2C)</text></svg>",
        required_labels_drawn: ["V, Q, E", "U, u", "U ∝ V², u ∝ E²", "V² (or Q²)", "U", "Slope = ½C (or 1/2C)"]
      }
    ],
    board_variations: [
      {
        variation_id: "VAR_1",
        type: "axis_flip_linearization",
        condition: "Comparing U vs V² and U vs Q² for two capacitors C₁ > C₂.",
        equations: ["\\text{Slope}_{U\\text{-}V^2} = \\dfrac{C}{2}, \\quad \\text{Slope}_{U\\text{-}Q^2} = \\dfrac{1}{2C}"],
        how_to_solve: "On U vs V², steeper line = larger C; on U vs Q², flatter line = larger C."
      }
    ],
    common_mistakes: [
      {
        mistake: "Selecting a straight line when U is plotted against V (or u against E) instead of V² (or E²).",
        marks_lost_at: "diagram",
        correct_practice: "Check whether the X-axis is squared: U vs V is a parabola; U vs V² is a straight line."
      }
    ],
    exam_extras: {
      linked_questions: [
        {
          question: "If the potential difference across a capacitor is tripled, by what factor does the stored electrostatic energy change?",
          answer: "Since $U = \\dfrac{1}{2}CV^2 \\propto V^2$, tripling $V$ increases stored energy by $3^2 = 9$ times."
        }
      ],
      numerical_trap: null
    }
  }
];

// Helper to build rich, board-accurate supplemental question entries for Q_26..Q_75
function makeQ({
  id,
  topicId,
  archId,
  tier,
  priority = "MUST_DO_PARETO",
  format = "3M_SA2",
  marks = 3,
  citation = "CBSE Board Exam PYQ",
  title,
  formulaIds = [],
  derivIds = [],
  graphIds = [],
  text,
  options = [],
  subParts = [],
  cluePhrase,
  clueAction,
  setup = [],
  steps = [],
  finalLatex,
  condition = null,
  mistake = "Forgetting to state the physical invariant or SI unit conversion first.",
  correctPractice = "Always write the symbolic formula and physical invariant before substituting values.",
  twist1Q = "What happens if the primary parameter is doubled?",
  twist1A = "Apply direct or inverse proportionality from the governing equation.",
  twist1Eq = "",
  twist2Q = "What happens if a dielectric medium of constant K is introduced?",
  twist2A = "Scale capacitance by K and apply the constant-Q or constant-V boundary condition.",
  twist2Eq = ""
}) {
  return {
    question_id: id,
    chapter_id: "CH_02",
    chapter: "Electrostatic Potential and Capacitance",
    title,
    student_tier: tier,
    priority,
    exam_format: format,
    total_marks: marks,
    section: marks === 1 ? "A" : marks === 2 ? "B" : marks === 3 ? "C" : marks === 4 ? "D" : "E",
    source_citation: citation,
    system_links: {
      topic_id: topicId,
      arch_qid: archId,
      formula_ids: formulaIds,
      linked_deriv_ids: derivIds,
      linked_graph_ids: graphIds
    },
    question_statement: {
      text,
      options,
      sub_parts: subParts
    },
    trigger_clue: {
      phrase_in_question: cluePhrase,
      what_to_do_immediately: clueAction
    },
    trigger_keywords: [cluePhrase, archId, topicId],
    marking_scheme: steps.map((s, idx) => ({
      checkpoint: s.text,
      marks: +(marks / Math.max(1, steps.length)).toFixed(1),
      at_steps: [idx + 1]
    })),
    answer: {
      setup,
      diagrams: [],
      steps: steps.map((s, idx) => ({
        step_no: idx + 1,
        linked_deriv_id: idx === 0 && derivIds[0] ? derivIds[0] : null,
        text: s.text,
        equations: s.equations || []
      })),
      final_result: {
        latex: finalLatex,
        condition
      }
    },
    common_mistakes: [
      {
        mistake,
        marks_lost_at: "step 1",
        correct_practice: correctPractice
      }
    ],
    board_variations: [
      {
        twist_id: "TWIST_1",
        what_if_twist: twist1Q,
        simple_explanation: twist1A,
        equations: twist1Eq ? [twist1Eq] : []
      },
      {
        twist_id: "TWIST_2",
        what_if_twist: twist2Q,
        simple_explanation: twist2A,
        equations: twist2Eq ? [twist2Eq] : []
      }
    ]
  };
}

export const SUPPLEMENTAL_QUESTIONS = [
  makeQ({
    id: "Q_26",
    topicId: "TOPIC_07",
    archId: "ARCH_Q08",
    tier: "Tier 1: Weak",
    format: "2M_SA1",
    marks: 2,
    citation: "CBSE 2025 (55/4/3 Q18)",
    title: "Rotational Work Done Turning a Dipole From Stable to Unstable Equilibrium",
    formulaIds: ["FORM_07_02"],
    derivIds: ["DERIV_08"],
    graphIds: ["GRAPH_08"],
    text: "An electric dipole consisting of charges $+1\\text{ }\\mu\\text{C}$ and $-1\\text{ }\\mu\\text{C}$ separated by $10\\text{ cm}$ is placed in a uniform electric field of $100\\text{ N C}^{-1}$. Calculate the work done in rotating the dipole from stable equilibrium to unstable equilibrium.",
    cluePhrase: "from stable equilibrium to unstable equilibrium",
    clueAction: "Use $W = pE(\\cos 0^\\circ - \\cos 180^\\circ) = +2pE$ with $p = q(2a)$.",
    setup: ["Dipole moment $p = q(2a) = 10^{-6}\\text{ C} \\times 0.10\\text{ m} = 10^{-7}\\text{ C m}$", "Uniform field $E = 100\\text{ N C}^{-1}$"],
    steps: [
      { text: "Write the rotational work formula from stable ($\\theta_1 = 0^\\circ$) to unstable ($\\theta_2 = 180^\\circ$) equilibrium:", equations: ["W = pE(\\cos 0^\\circ - \\cos 180^\\circ) = 2pE"] },
      { text: "Substitute $p = 10^{-7}\\text{ C m}$ and $E = 100\\text{ N C}^{-1}$:", equations: ["W = 2 \\times 10^{-7} \\times 100 = 2 \\times 10^{-5}\\text{ J}"] }
    ],
    finalLatex: "\\boxed{W = 2 \\times 10^{-5}\\text{ J}}",
    condition: "At stable equilibrium U = -pE; at unstable equilibrium U = +pE",
    mistake: "Multiplying the given 10 cm separation by 2 again.",
    correctPractice: "Take 10 cm = 0.10 m directly as total dipole length 2a."
  }),
  makeQ({
    id: "Q_27",
    topicId: "TOPIC_08",
    archId: "ARCH_Q09",
    tier: "Tier 1: Weak",
    format: "1M_MCQ",
    marks: 1,
    citation: "NCERT Sec 2.9 & CBSE 2023",
    title: "Corona Discharge and Action of Sharp Points on a Charged Conductor",
    formulaIds: ["FORM_08_01", "FORM_08_02"],
    derivIds: ["DERIV_09"],
    graphIds: ["GRAPH_04"],
    text: "At a sharp pointed tip of a charged metallic conductor of very small radius of curvature $r$, the surface charge density $\\sigma$ and local surface electric field $E$ are:",
    options: [
      { key: "A", text: "Both $\\sigma$ and $E$ are minimum" },
      { key: "B", text: "Both $\\sigma$ and $E$ are maximum ($\\sigma \\propto 1/r$)" },
      { key: "C", text: "$\\sigma$ is uniform everywhere on any conductor" },
      { key: "D", text: "$E = 0$ just outside the sharp tip" }
    ],
    cluePhrase: "sharp pointed tip of a charged metallic conductor",
    clueAction: "Use $\\sigma \\propto 1/r$ at constant potential $V$, so sharp points have maximum $\\sigma$ and maximum $E = \\sigma/\\epsilon_0$.",
    setup: ["Conductor is an equipotential volume ($V = \\text{constant}$)"],
    steps: [
      { text: "Relate surface charge density to local radius of curvature:", equations: ["\\sigma \\propto \\dfrac{1}{r}, \\quad E = \\dfrac{\\sigma}{\\epsilon_0} \\implies \\text{Maximum at sharp tip (Option B)}"] }
    ],
    finalLatex: "\\boxed{\\text{(B) Both } \\sigma \\text{ and } E \\text{ are maximum } (\\sigma \\propto 1/r)}"
  }),
  makeQ({
    id: "Q_28",
    topicId: "TOPIC_08",
    archId: "ARCH_Q09",
    tier: "Tier 1: Weak",
    format: "2M_SA1",
    marks: 2,
    citation: "NCERT Example 2.7",
    title: "Electrostatic Shielding and Conductive Aircraft Tyres (NCERT Give Reason)",
    formulaIds: ["FORM_08_01"],
    derivIds: ["DERIV_09"],
    graphIds: ["GRAPH_04"],
    text: "Give reasons for the following: (a) Why is it safer to sit inside a closed metallic car than to stand under a tree during lightning? (b) Why are special rubber tyres of aircraft made slightly conducting?",
    cluePhrase: "safer to sit inside a closed metallic car",
    clueAction: "Invoke electrostatic shielding ($E_{\\text{cavity}} = 0$) for the car and static charge drainage to Earth for aircraft tyres.",
    setup: ["Inside any hollow metallic conductor, $\\vec{E}_{\\text{in}} = 0$"],
    steps: [
      { text: "(a) Electrostatic Shielding: The metallic body of the car acts as an electrostatic shield keeping the interior electric field zero:", equations: ["E_{\\text{interior}} = 0 \\text{ (all lightning charge stays on the outer metallic surface)}"] },
      { text: "(b) Aircraft Tyres: Slightly conducting rubber drains frictional static electricity safely to the ground upon landing, preventing sparks and fire.", equations: ["\\Delta q \\to \\text{Earth (prevents dielectric breakdown spark)}"] }
    ],
    finalLatex: "\\boxed{\\text{(a) Electrostatic shielding } (E_{\\text{in}}=0); \\quad \\text{(b) Bleeds frictional charge to ground}}"
  }),
  makeQ({
    id: "Q_29",
    topicId: "TOPIC_08",
    archId: "ARCH_Q10",
    tier: "Tier 1: Weak",
    format: "2M_SA1",
    marks: 2,
    citation: "CBSE 2022 Set 55/1/1",
    title: "Radius of an Isolated Spherical Conductor of Capacitance 1 Farad",
    formulaIds: ["FORM_08_02"],
    derivIds: ["DERIV_09"],
    graphIds: ["GRAPH_09"],
    text: "Calculate the radius of an isolated spherical conductor whose capacitance in air is $1\\text{ F}$. Why is a $1\\text{ F}$ spherical capacitor impractical in daily laboratory use?",
    cluePhrase: "isolated spherical conductor whose capacitance in air is 1 F",
    clueAction: "Use $C = 4\\pi\\epsilon_0 R \\implies R = 9 \\times 10^9 C$.",
    setup: ["Given capacitance $C = 1\\text{ F}$ and $\\dfrac{1}{4\\pi\\epsilon_0} = 9 \\times 10^9\\text{ N m}^2\\text{ C}^{-2}$"],
    steps: [
      { text: "Substitute $C = 1\\text{ F}$ into the spherical capacitance formula $C = 4\\pi\\epsilon_0 R$:", equations: ["R = \\dfrac{C}{4\\pi\\epsilon_0} = 1 \\times 9 \\times 10^9\\text{ m} = 9 \\times 10^6\\text{ km}"] },
      { text: "Compare with Earth's radius ($R_E \\approx 6400\\text{ km}$): $R$ is about 1400 times the radius of the Earth, making 1 F impractically large.", equations: ["R \\approx 1400\\,R_{\\text{Earth}}"] }
    ],
    finalLatex: "\\boxed{R = 9 \\times 10^9\\text{ m} = 9 \\times 10^6\\text{ km}}"
  }),
  makeQ({
    id: "Q_30",
    topicId: "TOPIC_09",
    archId: "ARCH_Q11",
    tier: "Tier 1: Weak",
    format: "2M_SA1",
    marks: 2,
    citation: "CBSE 2023 Set 55/1/1",
    title: "Polar vs Non-Polar Dielectrics and Electric Polarisation Vector",
    formulaIds: ["FORM_09_01"],
    derivIds: ["DERIV_11"],
    graphIds: ["GRAPH_11"],
    text: "Differentiate between polar and non-polar dielectrics with one example of each. Write the relation between electric polarisation $\\vec{P}$ and electric field $\\vec{E}$ for a linear isotropic dielectric.",
    cluePhrase: "polar and non-polar dielectrics",
    clueAction: "Contrast permanent dipole moment ($p \\neq 0$ in $\\text{H}_2\\text{O}$ vs $p = 0$ in $\\text{O}_2$) and write $\\vec{P} = \\epsilon_0 \\chi_e \\vec{E}$.",
    setup: ["Polar molecules have permanent dipole moments; non-polar molecules have coinciding charge centres."],
    steps: [
      { text: "Distinguish polar ($p \\neq 0$, e.g., $\\text{H}_2\\text{O}, \\text{HCl}$) and non-polar ($p = 0$, e.g., $\\text{O}_2, \\text{CO}_2$) dielectrics.", equations: ["p_{\\text{polar}} \\neq 0, \\quad p_{\\text{non-polar}} = 0 \\text{ (at } E=0\\text{)}"] },
      { text: "Write the linear polarisation relation in terms of electric susceptibility $\\chi_e$:", equations: ["\\vec{P} = \\epsilon_0 \\chi_e \\vec{E}"] }
    ],
    finalLatex: "\\boxed{\\vec{P} = \\epsilon_0 \\chi_e \\vec{E}}"
  }),
  makeQ({
    id: "Q_31",
    topicId: "TOPIC_10",
    archId: "ARCH_Q12",
    tier: "Tier 1: Weak",
    format: "2M_SA1",
    marks: 2,
    citation: "NCERT Exercise 2.8",
    title: "Capacitance and Plate Charge of a Parallel Plate Air Capacitor",
    formulaIds: ["FORM_10_01"],
    derivIds: ["DERIV_10"],
    graphIds: ["GRAPH_10"],
    text: "In a parallel plate capacitor with air between the plates, each plate has an area of $6 \\times 10^{-3}\\text{ m}^2$ and the distance between the plates is $3\\text{ mm}$. Calculate the capacitance of the capacitor and the charge on each plate if connected to a $100\\text{ V}$ supply.",
    cluePhrase: "area of 6 x 10^-3 m^2 and the distance between the plates is 3 mm",
    clueAction: "Use $C_0 = \\dfrac{\\epsilon_0 A}{d}$ and $Q_0 = C_0 V$.",
    setup: ["$A = 6 \\times 10^{-3}\\text{ m}^2$, $d = 3 \\times 10^{-3}\\text{ m}$, $V = 100\\text{ V}$"],
    steps: [
      { text: "Calculate the air capacitance $C_0$:", equations: ["C_0 = \\dfrac{\\epsilon_0 A}{d} = \\dfrac{8.85 \\times 10^{-12} \\times 6 \\times 10^{-3}}{3 \\times 10^{-3}} = 17.7\\text{ pF} \\approx 18\\text{ pF}"] },
      { text: "Calculate the charge $Q_0$ on each plate at $100\\text{ V}$:", equations: ["Q_0 = C_0 V = 1.77 \\times 10^{-11} \\times 100 = 1.77 \\times 10^{-9}\\text{ C}"] }
    ],
    finalLatex: "\\boxed{C_0 = 17.7\\text{ pF}, \\quad Q_0 = 1.77 \\times 10^{-9}\\text{ C}}"
  }),
  makeQ({
    id: "Q_32",
    topicId: "TOPIC_10",
    archId: "ARCH_Q12",
    tier: "Tier 1: Weak",
    format: "1M_MCQ",
    marks: 1,
    citation: "CBSE 2023 Set 55/1/1",
    title: "Geometric & Dielectric Scaling of Parallel Plate Capacitance",
    formulaIds: ["FORM_10_01"],
    derivIds: ["DERIV_10", "DERIV_11"],
    graphIds: ["GRAPH_10"],
    text: "A parallel plate air capacitor has capacitance $C_0$. If the distance between the plates is doubled and the space between them is completely filled with a dielectric of constant $K = 6$, the new capacitance becomes:",
    options: [
      { key: "A", text: "$12 C_0$" },
      { key: "B", text: "$3 C_0$" },
      { key: "C", text: "$\\dfrac{C_0}{3}$" },
      { key: "D", text: "$6 C_0$" }
    ],
    cluePhrase: "distance between the plates is doubled and... filled with a dielectric of constant K = 6",
    clueAction: "Use $C' = \\dfrac{K\\epsilon_0 A}{2d} = \\dfrac{K}{2}C_0$.",
    setup: ["Initial capacitance $C_0 = \\dfrac{\\epsilon_0 A}{d}$; new separation $d' = 2d$, dielectric $K = 6$"],
    steps: [
      { text: "Substitute $d' = 2d$ and $K = 6$:", equations: ["C' = \\dfrac{K\\epsilon_0 A}{2d} = \\dfrac{6}{2}C_0 = 3C_0 \\text{ (Option B)}"] }
    ],
    finalLatex: "\\boxed{\\text{(B) } 3C_0}"
  }),
  makeQ({
    id: "Q_33",
    topicId: "TOPIC_10",
    archId: "ARCH_Q12",
    tier: "Tier 1: Weak",
    format: "2M_SA1",
    marks: 2,
    citation: "NCERT Exercise 2.9",
    title: "Effect of Inserting a Mica Sheet (K = 6) With Battery Connected vs Disconnected",
    formulaIds: ["FORM_10_03"],
    derivIds: ["DERIV_16"],
    graphIds: ["GRAPH_11"],
    text: "In the $18\\text{ pF}$ capacitor charged to $100\\text{ V}$ ($Q_0 = 1.8 \\times 10^{-9}\\text{ C}$), a $3\\text{ mm}$ thick mica sheet ($K = 6$) is inserted between the plates. Find the new capacitance, charge, and voltage if the sheet is inserted (a) while the $100\\text{ V}$ supply remains connected, and (b) after the supply is disconnected.",
    cluePhrase: "while the 100 V supply remains connected, and (b) after the supply is disconnected",
    clueAction: "Lock $V = 100\\text{ V}$ in (a) so $Q' = KQ_0$; lock $Q = 1.8\\text{ nC}$ in (b) so $V' = V_0/K$.",
    setup: ["$C_0 = 18\\text{ pF}, V_0 = 100\\text{ V}, Q_0 = 1.8 \\times 10^{-9}\\text{ C}, K = 6$"],
    steps: [
      { text: "(a) Supply connected ($V' = 100\\text{ V}$ constant):", equations: ["C' = KC_0 = 108\\text{ pF}, \\quad Q' = KC_0 V_0 = 6Q_0 = 1.08 \\times 10^{-8}\\text{ C}"] },
      { text: "(b) Supply disconnected ($Q' = 1.8 \\times 10^{-9}\\text{ C}$ constant):", equations: ["C' = 108\\text{ pF}, \\quad V' = \\dfrac{V_0}{K} = \\dfrac{100}{6} = 16.6\\text{ V}"] }
    ],
    finalLatex: "\\boxed{\\text{(a) } C'=108\\text{ pF}, Q'=10.8\\text{ nC}, V'=100\\text{ V}; \\quad \\text{(b) } C'=108\\text{ pF}, Q'=1.8\\text{ nC}, V'=16.6\\text{ V}}"
  }),
  makeQ({
    id: "Q_34",
    topicId: "TOPIC_07",
    archId: "ARCH_Q07",
    tier: "Tier 2: Moderate",
    format: "3M_SA2",
    marks: 3,
    citation: "NCERT Example 2.5(c) & CBSE 2024 Set 55/S/1 Q23",
    title: "Two-Charge System Potential Energy in an External Electric Field E = A/r²",
    formulaIds: ["FORM_07_01"],
    derivIds: ["DERIV_07"],
    graphIds: ["GRAPH_07"],
    text: "Two charges $+7\\text{ }\\mu\\text{C}$ and $-2\\text{ }\\mu\\text{C}$ are placed at $(-9\\text{ cm}, 0, 0)$ and $(+9\\text{ cm}, 0, 0)$ respectively in an external electric field $E = \\dfrac{A}{r^2}$ where $A = 9 \\times 10^5\\text{ N C}^{-1}\\text{ m}^2$. Calculate the electrostatic potential energy of the configuration.",
    cluePhrase: "external electric field E = A/r^2",
    clueAction: "Use $V(r) = \\dfrac{A}{r}$ with positive $r_1 = r_2 = 0.09\\text{ m}$ and $r_{12} = 0.18\\text{ m}$ in $U = q_1 V(r_1) + q_2 V(r_2) + \\dfrac{kq_1 q_2}{r_{12}}$.",
    setup: ["$q_1 = +7 \\times 10^{-6}\\text{ C}, q_2 = -2 \\times 10^{-6}\\text{ C}, r_1 = r_2 = 0.09\\text{ m}, r_{12} = 0.18\\text{ m}$"],
    steps: [
      { text: "Compute the external field potential energy terms $q_1(A/r_1) + q_2(A/r_2)$:", equations: ["q_1 V(r_1) + q_2 V(r_2) = \\dfrac{9 \\times 10^5 \\times (7 - 2) \\times 10^{-6}}{0.09} = 70 - 20 = 50\\text{ J}"] },
      { text: "Add the mutual Coulomb interaction energy $kq_1 q_2 / r_{12}$:", equations: ["U_{12} = \\dfrac{9 \\times 10^9 \\times (7 \\times 10^{-6})(-2 \\times 10^{-6})}{0.18} = -0.7\\text{ J}", "U_{\\text{total}} = 50 - 0.7 = 49.3\\text{ J}"] }
    ],
    finalLatex: "\\boxed{U_{\\text{total}} = 49.3\\text{ J}}"
  }),
  makeQ({
    id: "Q_35",
    topicId: "TOPIC_07",
    archId: "ARCH_Q08",
    tier: "Tier 2: Moderate",
    format: "3M_SA2",
    marks: 3,
    citation: "CBSE 2023 Set 55/1/1 Q31",
    title: "Derivation of Dipole Potential Energy U = -p·E and Zero-Energy Reference Proof",
    formulaIds: ["FORM_07_02"],
    derivIds: ["DERIV_08"],
    graphIds: ["GRAPH_08"],
    text: "Derive the expression for the electrostatic potential energy of an electric dipole $\\vec{p}$ in a uniform electric field $\\vec{E}$. Explain why potential energy is taken as zero at $\\theta = 90^\\circ$.",
    cluePhrase: "potential energy of an electric dipole in a uniform electric field",
    clueAction: "Integrate $\\int_{\\theta_0}^{\\theta_1} pE\\sin\\theta\\,d\\theta = pE(\\cos\\theta_0 - \\cos\\theta_1)$ and set $\\theta_0 = 90^\\circ$.",
    setup: ["Restoring torque magnitude $\\tau = pE\\sin\\theta$"],
    steps: [
      { text: "Integrate rotational work from $\\theta_0$ to $\\theta_1$:", equations: ["W = \\int_{\\theta_0}^{\\theta_1} pE\\sin\\theta\\,d\\theta = pE(\\cos\\theta_0 - \\cos\\theta_1)"] },
      { text: "Set reference $\\theta_0 = 90^\\circ$ (where $+q$ and $-q$ lie on the same equipotential plane so assembly work is zero):", equations: ["U(\\theta) = -pE\\cos\\theta = -\\vec{p}\\cdot\\vec{E}"] }
    ],
    finalLatex: "\\boxed{U(\\theta) = -\\vec{p}\\cdot\\vec{E} = -pE\\cos\\theta}"
  }),
  makeQ({
    id: "Q_36",
    topicId: "TOPIC_07",
    archId: "ARCH_Q08",
    tier: "Tier 2: Moderate",
    format: "2M_SA1",
    marks: 2,
    citation: "NCERT Example 2.6",
    title: "Heat Released by 1 Mole of Polarised Dipoles When Field Shifts by 60°",
    formulaIds: ["FORM_07_02"],
    derivIds: ["DERIV_08"],
    graphIds: ["GRAPH_08"],
    text: "A substance has permanent dipole moment $10^{-29}\\text{ C m}$ per molecule. One mole ($6 \\times 10^{23}$ molecules) is 100% polarised by a field of $10^6\\text{ V m}^{-1}$. If the field direction suddenly changes by $60^\\circ$, find the heat released as the dipoles re-align.",
    cluePhrase: "One mole (6 x 10^23 molecules) is 100% polarised... changes by 60°",
    clueAction: "Compute total dipole moment $P = N_A p$ and $\\Delta U = U(0^\\circ) - U(60^\\circ) = -0.5 P E$.",
    setup: ["Total dipole moment $P = 6 \\times 10^{23} \\times 10^{-29} = 6 \\times 10^{-6}\\text{ C m}$"],
    steps: [
      { text: "Calculate initial energy at $\\theta_i = 60^\\circ$ and final energy at $\\theta_f = 0^\\circ$:", equations: ["U_i = -PE\\cos 60^\\circ = -3\\text{ J}, \\quad U_f = -PE\\cos 0^\\circ = -6\\text{ J}"] },
      { text: "Heat released equals the loss of potential energy:", equations: ["\\Delta H = U_i - U_f = -3 - (-6) = +3.0\\text{ J}"] }
    ],
    finalLatex: "\\boxed{\\Delta H = 3.0\\text{ J}}"
  }),
  makeQ({
    id: "Q_37",
    topicId: "TOPIC_08",
    archId: "ARCH_Q10",
    tier: "Tier 2: Moderate",
    format: "3M_SA2",
    marks: 3,
    citation: "NCERT Sec 2.9.5 & CBSE 2023",
    title: "Induced Cavity Wall Charge (-q) and Outer Surface Charge (Q + q) by Gauss's Law",
    formulaIds: ["FORM_08_01"],
    derivIds: ["DERIV_09"],
    graphIds: ["GRAPH_04"],
    text: "A metallic spherical shell has an inner radius $R_1$, outer radius $R_2$, and carries a net charge $Q$. A point charge $+q$ is placed at the centre of the cavity. Using Gauss's law, find the charge induced on the inner and outer surfaces of the shell, and the electric field inside the metal bulk ($R_1 < r < R_2$).",
    cluePhrase: "point charge +q is placed at the centre of the cavity",
    clueAction: "Draw a Gaussian surface inside the metal wall ($R_1 < r < R_2$) where $E = 0$, so $q_{\\text{enc}} = q + q_{\\text{inner}} = 0$.",
    setup: ["Inside the metal wall ($R_1 < r < R_2$), electrostatic field $E = 0$"],
    steps: [
      { text: "Apply Gauss's law to a spherical Gaussian surface inside the metal wall ($R_1 < r < R_2$):", equations: ["\\oint \\vec{E}\\cdot d\\vec{A} = 0 \\implies q_{\\text{enc}} = +q + q_{\\text{inner}} = 0 \\implies q_{\\text{inner}} = -q"] },
      { text: "Apply conservation of charge to the conducting shell (total charge $Q$):", equations: ["q_{\\text{inner}} + q_{\\text{outer}} = Q \\implies q_{\\text{outer}} = Q + q"] }
    ],
    finalLatex: "\\boxed{q_{\\text{inner}} = -q, \\quad q_{\\text{outer}} = Q + q, \\quad E_{\\text{metal}}(R_1 < r < R_2) = 0}"
  }),
  makeQ({
    id: "Q_38",
    topicId: "TOPIC_09",
    archId: "ARCH_Q11",
    tier: "Tier 2: Moderate",
    format: "2M_SA1",
    marks: 2,
    citation: "CBSE 2024 Set 55/2/1",
    title: "Reduced Internal Field and Induced Surface Charge Density in a Dielectric Slab",
    formulaIds: ["FORM_09_01"],
    derivIds: ["DERIV_11"],
    graphIds: ["GRAPH_11"],
    text: "A dielectric slab of dielectric constant $K = 5$ is placed between parallel plates having free surface charge density $\\sigma = 5.0 \\times 10^{-6}\\text{ C m}^{-2}$. Calculate the induced bound surface charge density $\\sigma_p$ on the slab.",
    cluePhrase: "induced bound surface charge density sigma_p",
    clueAction: "Use $\\sigma_p = \\sigma\\left(1 - \\dfrac{1}{K}\\right)$.",
    setup: ["Free density $\\sigma = 5.0 \\times 10^{-6}\\text{ C m}^{-2}$ and $K = 5$"],
    steps: [
      { text: "Substitute $\\sigma$ and $K$ into the bound charge density formula:", equations: ["\\sigma_p = \\sigma\\left(1 - \\dfrac{1}{K}\\right) = 5.0 \\times 10^{-6}\\left(1 - \\dfrac{1}{5}\\right) = 4.0 \\times 10^{-6}\\text{ C m}^{-2}"] }
    ],
    finalLatex: "\\boxed{\\sigma_p = 4.0 \\times 10^{-6}\\text{ C m}^{-2}}"
  }),
  makeQ({
    id: "Q_39",
    topicId: "TOPIC_10",
    archId: "ARCH_Q12",
    tier: "Tier 2: Moderate",
    format: "3M_SA2",
    marks: 3,
    citation: "NCERT Example 2.8 & CBSE 2025 Set 55/1/1 Q31a",
    title: "Capacitance With Partial Dielectric Slab of Thickness t = (3/4)d",
    formulaIds: ["FORM_10_02"],
    derivIds: ["DERIV_12"],
    graphIds: ["GRAPH_10"],
    text: "A slab of material of dielectric constant $K$ has the same area $A$ as the plates of a parallel plate capacitor of separation $d$, but has a thickness $t = \\dfrac{3}{4}d$. Derive the ratio of the new capacitance $C$ to the original air capacitance $C_0$.",
    cluePhrase: "thickness t = (3/4)d",
    clueAction: "Use $V = E_0(d - t) + (E_0/K)t$ with $t = 3d/4$ and divide $C = Q/V$.",
    setup: ["Air thickness $d - t = \\dfrac{d}{4}$ and dielectric thickness $t = \\dfrac{3d}{4}$"],
    steps: [
      { text: "Write the potential difference across the air gap and dielectric slab:", equations: ["V = E_0\\left(\\dfrac{d}{4}\\right) + \\dfrac{E_0}{K}\\left(\\dfrac{3d}{4}\\right) = V_0\\left(\\dfrac{K + 3}{4K}\\right)"] },
      { text: "Find the new capacitance $C = Q_0 / V$:", equations: ["C = \\dfrac{Q_0}{V_0(K+3)/(4K)} = \\left(\\dfrac{4K}{K + 3}\\right)C_0"] }
    ],
    finalLatex: "\\boxed{C = \\left(\\dfrac{4K}{K + 3}\\right)C_0}"
  }),
  makeQ({
    id: "Q_40",
    topicId: "TOPIC_10",
    archId: "ARCH_Q12",
    tier: "Tier 2: Moderate",
    format: "2M_SA1",
    marks: 2,
    citation: "CBSE 2024 Set 55/2/1",
    title: "Inserting a Conducting Metal Slab of Thickness t = d/2 vs Dielectric Slab",
    formulaIds: ["FORM_10_02"],
    derivIds: ["DERIV_12"],
    graphIds: ["GRAPH_10"],
    text: "A parallel plate air capacitor has capacitance $C_0$. Compare its new capacitance when (i) a thin conducting metal foil of negligible thickness ($t \\approx 0$) is placed midway between the plates, and (ii) a thick metal block of thickness $t = d/2$ is inserted.",
    cluePhrase: "thin conducting metal foil... vs thick metal block of thickness t = d/2",
    clueAction: "Use $C = \\dfrac{\\epsilon_0 A}{d - t}$ for a metal slab ($K = \\infty$).",
    setup: ["For any metal conductor, $K = \\infty \\implies C = \\dfrac{\\epsilon_0 A}{d - t}$"],
    steps: [
      { text: "(i) For a thin foil ($t \\to 0$): effective air gap remains $d$, so capacitance is unchanged:", equations: ["C_1 = \\dfrac{\\epsilon_0 A}{d - 0} = C_0"] },
      { text: "(ii) For a thick metal block ($t = d/2$): effective air gap halves to $d/2$, so capacitance doubles:", equations: ["C_2 = \\dfrac{\\epsilon_0 A}{d - d/2} = 2C_0"] }
    ],
    finalLatex: "\\boxed{\\text{(i) } C_1 = C_0; \\qquad \\text{(ii) } C_2 = 2C_0}"
  }),
  makeQ({
    id: "Q_41",
    topicId: "TOPIC_10",
    archId: "ARCH_Q12",
    tier: "Tier 2: Moderate",
    format: "3M_SA2",
    marks: 3,
    citation: "CBSE 2026 Set 55/1/1 Q23",
    title: "Pulling Out a Dielectric Slab From an Isolated Charged Capacitor (CBSE 2026)",
    formulaIds: ["FORM_10_03", "FORM_12_01"],
    derivIds: ["DERIV_16"],
    graphIds: ["GRAPH_11"],
    text: "A parallel plate capacitor filled with a dielectric of constant $K$ is charged to potential $V_i$ by a battery and then disconnected from it. The dielectric slab is now slowly pulled out. Find the ratio of final to initial (i) capacitance, (ii) potential difference, and (iii) electrostatic energy stored.",
    cluePhrase: "disconnected from it. The dielectric slab is now slowly pulled out",
    clueAction: "Lock $Q = \\text{constant}$ and note that REMOVING dielectric $K$ decreases $C$ by factor $K$ ($C_f = C_i/K$).",
    setup: ["Initial capacitance $C_i = KC_0$, final capacitance $C_f = C_0 = C_i/K$; charge $Q = \\text{constant}$"],
    steps: [
      { text: "(i) Ratio of capacitance on removing the dielectric:", equations: ["\\dfrac{C_f}{C_i} = \\dfrac{1}{K}"] },
      { text: "(ii) Ratio of potential difference at constant charge $Q$:", equations: ["\\dfrac{V_f}{V_i} = \\dfrac{Q/C_f}{Q/C_i} = \\dfrac{C_i}{C_f} = K"] },
      { text: "(iii) Ratio of stored electrostatic energy $U = Q^2/(2C)$:", equations: ["\\dfrac{U_f}{U_i} = \\dfrac{C_i}{C_f} = K \\quad (\\text{increases due to positive external work pulling the slab out})"] }
    ],
    finalLatex: "\\boxed{\\dfrac{C_f}{C_i} = \\dfrac{1}{K}, \\qquad \\dfrac{V_f}{V_i} = K, \\qquad \\dfrac{U_f}{U_i} = K}"
  }),
  makeQ({
    id: "Q_42",
    topicId: "TOPIC_09",
    archId: "ARCH_Q11",
    tier: "Tier 2: Moderate",
    format: "2M_SA1",
    marks: 2,
    citation: "CBSE 2025 Set 55/3/1",
    title: "Dielectric Breakdown Limit and Maximum Safe Charge on an Air Capacitor",
    formulaIds: ["FORM_09_01", "FORM_10_01"],
    derivIds: ["DERIV_10"],
    graphIds: ["GRAPH_10"],
    text: "The dielectric strength of air is $3 \\times 10^6\\text{ V m}^{-1}$. A parallel plate air capacitor has plate area $A = 2 \\times 10^{-2}\\text{ m}^2$ and plate separation $d = 1\\text{ mm}$. Find the maximum safe voltage $V_{\\max}$ (working at 10% of breakdown field) and maximum charge $Q_{\\max}$ it can store.",
    cluePhrase: "dielectric strength of air is 3 x 10^6 V m^-1",
    clueAction: "Compute $E_{\\text{safe}} = 0.1 E_{\\text{breakdown}}$, $V_{\\max} = E_{\\text{safe}} d$, and $Q_{\\max} = \\epsilon_0 E_{\\text{safe}} A$.",
    setup: ["Safe field $E_{\\text{safe}} = 3 \\times 10^5\\text{ V m}^{-1}$, $d = 10^{-3}\\text{ m}$, $A = 2 \\times 10^{-2}\\text{ m}^2$"],
    steps: [
      { text: "Calculate maximum safe voltage $V_{\\max} = E_{\\text{safe}} d$:", equations: ["V_{\\max} = (3 \\times 10^5\\text{ V m}^{-1})(10^{-3}\\text{ m}) = 300\\text{ V}"] },
      { text: "Calculate maximum stored charge $Q_{\\max} = \\epsilon_0 E_{\\text{safe}} A$:", equations: ["Q_{\\max} = 8.85 \\times 10^{-12} \\times 3 \\times 10^5 \\times 2 \\times 10^{-2} = 5.31 \\times 10^{-8}\\text{ C}"] }
    ],
    finalLatex: "\\boxed{V_{\\max} = 300\\text{ V}, \\qquad Q_{\\max} = 5.31 \\times 10^{-8}\\text{ C}}"
  }),
  makeQ({
    id: "Q_43",
    topicId: "TOPIC_10",
    archId: "ARCH_Q12",
    tier: "Tier 2: Moderate",
    format: "3M_SA2",
    marks: 3,
    citation: "CBSE 2024 Set 55/2/1 Q33",
    title: "Two Identical Capacitors X (Battery Disconnected) and Y (Battery Connected) With Dielectric K",
    formulaIds: ["FORM_10_03", "FORM_12_01"],
    derivIds: ["DERIV_16"],
    graphIds: ["GRAPH_11"],
    text: "Two identical parallel plate air capacitors $X$ and $Y$ of capacitance $C_0$ are charged to the same potential $V$. Capacitor $X$ is disconnected from the battery while $Y$ remains connected. A dielectric slab of constant $K$ is now inserted in both. Find the ratio of (i) charges $Q_X / Q_Y$, (ii) electric fields $E_X / E_Y$, and (iii) stored energies $U_X / U_Y$.",
    cluePhrase: "X is disconnected from the battery while Y remains connected",
    clueAction: "For $X$ ($Q=\\text{const}$): $Q_X=Q_0, E_X=E_0/K, U_X=U_0/K$; for $Y$ ($V=\\text{const}$): $Q_Y=KQ_0, E_Y=E_0, U_Y=KU_0$.",
    setup: ["$C_X = C_Y = KC_0$; $X$ has constant $Q_0$, $Y$ has constant $V_0$"],
    steps: [
      { text: "(i) Ratio of charges:", equations: ["\\dfrac{Q_X}{Q_Y} = \\dfrac{Q_0}{KQ_0} = \\dfrac{1}{K}"] },
      { text: "(ii) Ratio of electric fields:", equations: ["\\dfrac{E_X}{E_Y} = \\dfrac{E_0 / K}{E_0} = \\dfrac{1}{K}"] },
      { text: "(iii) Ratio of electrostatic energies stored:", equations: ["\\dfrac{U_X}{U_Y} = \\dfrac{U_0 / K}{K U_0} = \\dfrac{1}{K^2}"] }
    ],
    finalLatex: "\\boxed{\\dfrac{Q_X}{Q_Y} = \\dfrac{1}{K}, \\qquad \\dfrac{E_X}{E_Y} = \\dfrac{1}{K}, \\qquad \\dfrac{U_X}{U_Y} = \\dfrac{1}{K^2}}"
  }),
  makeQ({
    id: "Q_44",
    topicId: "TOPIC_07",
    archId: "ARCH_Q07",
    tier: "Tier 3: Strong",
    format: "1M_AR",
    marks: 1,
    citation: "NCERT Points to Ponder #4",
    title: "Assertion-Reason on Undamped Angular Oscillations of a Dipole in a Uniform Field",
    formulaIds: ["FORM_07_02"],
    derivIds: ["DERIV_08"],
    graphIds: ["GRAPH_08"],
    text: "Assertion (A): An electric dipole released from rest at an angle $\\theta_0$ in a uniform electric field in vacuum does not immediately come to rest aligned with $\\vec{E}$, but oscillates back and forth between $+\\theta_0$ and $-\\theta_0$.\nReason (R): In the absence of a damping mechanism, potential energy lost as the dipole rotates toward $\\theta = 0^\\circ$ is converted into rotational kinetic energy, causing it to overshoot.",
    options: [
      { key: "A", text: "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A)." },
      { key: "B", text: "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A)." },
      { key: "C", text: "Assertion (A) is true, but Reason (R) is false." },
      { key: "D", text: "Assertion (A) is false, but Reason (R) is true." }
    ],
    cluePhrase: "oscillates back and forth between +theta_0 and -theta_0",
    clueAction: "By mechanical energy conservation, $\\Delta U = pE(1 - \\cos\\theta_0)$ becomes $\\dfrac{1}{2}I\\omega^2$ at $\\theta = 0^\\circ$.",
    setup: ["Restoring torque $\\tau = -pE\\sin\\theta$ is conservative"],
    steps: [
      { text: "Verify energy conservation during rotation to $\\theta = 0^\\circ$:", equations: ["\\dfrac{1}{2}I\\omega_{\\max}^2 = pE(1 - \\cos\\theta_0) > 0 \\implies \\text{Option (A)}"] }
    ],
    finalLatex: "\\boxed{\\text{(A) Both (A) and (R) are true and (R) is the correct explanation}}"
  }),
  makeQ({
    id: "Q_45",
    topicId: "TOPIC_10",
    archId: "ARCH_Q12",
    tier: "Tier 3: Strong",
    format: "3M_SA2",
    marks: 3,
    citation: "CBSE 2025 Set 55/1/1 Q31a",
    title: "Adjusting Plate Separation After Inserting a Dielectric Slab to Restore Original Potential",
    formulaIds: ["FORM_10_02", "FORM_10_03"],
    derivIds: ["DERIV_12"],
    graphIds: ["GRAPH_10"],
    text: "A parallel plate air capacitor of plate separation $d = 5\\text{ mm}$ is charged to potential $V_0$ and isolated from the battery. A dielectric slab of thickness $t = 2\\text{ mm}$ and constant $K = 4$ is introduced between the plates. By what distance $\\Delta d$ must the plates be pulled farther apart so that the potential difference across the plates returns to its original value $V_0$?",
    cluePhrase: "potential difference across the plates returns to its original value V0",
    clueAction: "Since $Q$ is constant, returning to $V_0$ requires returning to original capacitance $C_0$, so $\\Delta d = t\\left(1 - \\dfrac{1}{K}\\right)$.",
    setup: ["Constant charge $Q$: $V' = V_0 \\iff C' = C_0 \\iff d' - t\\left(1 - \\dfrac{1}{K}\\right) = d$"],
    steps: [
      { text: "Equate the effective separation with the slab to the original air separation $d$:", equations: ["(d + \\Delta d) - t\\left(1 - \\dfrac{1}{K}\\right) = d \\implies \\Delta d = t\\left(1 - \\dfrac{1}{K}\\right)"] },
      { text: "Substitute $t = 2\\text{ mm}$ and $K = 4$:", equations: ["\\Delta d = 2\\text{ mm} \\times \\left(1 - \\dfrac{1}{4}\\right) = 1.5\\text{ mm}"] }
    ],
    finalLatex: "\\boxed{\\Delta d = t\\left(1 - \\dfrac{1}{K}\\right) = 1.5\\text{ mm}}"
  }),
  makeQ({
    id: "Q_46",
    topicId: "TOPIC_08",
    archId: "ARCH_Q09",
    tier: "Tier 3: Strong",
    format: "1M_AR",
    marks: 1,
    citation: "CBSE SQP 2025-26 Q1",
    title: "Hollow Aluminium Sphere vs Solid Copper Sphere at Equal Potential",
    formulaIds: ["FORM_08_02"],
    derivIds: ["DERIV_09"],
    graphIds: ["GRAPH_04"],
    text: "A hollow sphere of aluminium and a solid sphere of copper of equal outer radius $R$ are charged to the same electrostatic potential $V$. Which of the following is correct?",
    options: [
      { key: "A", text: "Solid copper sphere holds more charge" },
      { key: "B", text: "Hollow aluminium sphere holds more charge" },
      { key: "C", text: "Both spheres hold the exact same charge $Q = 4\\pi\\epsilon_0 R V$" },
      { key: "D", text: "Charge depends on the resistivity of the metal" }
    ],
    cluePhrase: "hollow sphere of aluminium and a solid sphere of copper of equal outer radius R",
    clueAction: "All excess charge on any conductor resides on its outer surface, so $C = 4\\pi\\epsilon_0 R$ is identical for both.",
    setup: ["Outer radius $R$ and potential $V$ are equal for both metallic spheres"],
    steps: [
      { text: "Use $Q = CV = (4\\pi\\epsilon_0 R)V$:", equations: ["Q_{\\text{hollow Al}} = Q_{\\text{solid Cu}} = 4\\pi\\epsilon_0 R V \\text{ (Option C)}"] }
    ],
    finalLatex: "\\boxed{\\text{(C) Both spheres hold the exact same charge } Q = 4\\pi\\epsilon_0 R V}"
  }),
  makeQ({
    id: "Q_47",
    topicId: "TOPIC_08",
    archId: "ARCH_Q09",
    tier: "Tier 3: Strong",
    format: "2M_SA1",
    marks: 2,
    citation: "NCERT Points to Ponder #7",
    title: "Unidirectional Nature of Electrostatic Shielding and Effect of Grounding",
    formulaIds: ["FORM_08_01"],
    derivIds: ["DERIV_09"],
    graphIds: ["GRAPH_04"],
    text: "Does a hollow ungrounded metallic shell shield the outside world from the electric field of a point charge $+q$ placed inside its cavity? What changes if the outer shell is earthed?",
    cluePhrase: "shield the outside world from the electric field of a point charge +q placed inside",
    clueAction: "State that ungrounded shell induces $+q$ on the outer wall ($E_{\\text{ext}} \\neq 0$), whereas earthing drains $+q$ to ground ($E_{\\text{ext}} = 0$).",
    setup: ["Cavity charge $+q$ induces $-q$ on inner wall and $+q$ on outer wall of an ungrounded neutral shell"],
    steps: [
      { text: "Ungrounded shell: Outer surface carries induced $+q$, producing an external field $E = kq/r^2 \\neq 0$ (no outward shielding).", equations: ["q_{\\text{outer}} = +q \\implies E_{\\text{ext}} \\neq 0"] },
      { text: "Grounded shell ($V_{\\text{shell}} = 0$): Outer charge drains to Earth ($q_{\\text{outer}} = 0$), shielding the outside world ($E_{\\text{ext}} = 0$).", equations: ["V_{\\text{shell}} = 0 \\implies q_{\\text{outer}} = 0 \\implies E_{\\text{ext}} = 0"] }
    ],
    finalLatex: "\\boxed{\\text{Ungrounded: } E_{\\text{ext}} \\neq 0; \\qquad \\text{Grounded: } q_{\\text{outer}} = 0, \\; E_{\\text{ext}} = 0}"
  }),
  makeQ({
    id: "Q_48",
    topicId: "TOPIC_08",
    archId: "ARCH_Q10",
    tier: "Tier 3: Strong",
    format: "3M_SA2",
    marks: 3,
    citation: "CBSE 2026 Set 55/5/1 Q28a",
    title: "Charge Redistribution and Surface Charge Density Ratio of Wire-Connected Spheres (CBSE 2026)",
    formulaIds: ["FORM_08_02"],
    derivIds: ["DERIV_09"],
    graphIds: ["GRAPH_09"],
    text: "Two small solid metal balls $A$ and $B$ of radii $R$ and $2R$ have initial surface charge densities $2\\sigma$ and $3\\sigma$ respectively. They are kept far apart and then connected by a thin conducting wire. Find the new surface charge densities $\\sigma_A'$ and $\\sigma_B'$ on $A$ and $B$.",
    cluePhrase: "radii R and 2R have initial surface charge densities 2sigma and 3sigma",
    clueAction: "Find total initial charge $Q_{\\text{total}} = 56\\pi R^2\\sigma$, split in ratio $1:2$ ($R:2R$), and divide by surface areas.",
    setup: ["$Q_{\\text{total}} = 4\\pi R^2(2\\sigma) + 4\\pi(2R)^2(3\\sigma) = 8\\pi R^2\\sigma + 48\\pi R^2\\sigma = 56\\pi R^2\\sigma$"],
    steps: [
      { text: "At common potential ($V_A' = V_B'$), charges divide in proportion to radii ($q_A' : q_B' = 1 : 2$):", equations: ["q_A' = \\dfrac{1}{3}(56\\pi R^2\\sigma), \\quad q_B' = \\dfrac{2}{3}(56\\pi R^2\\sigma) = \\dfrac{112}{3}\\pi R^2\\sigma"] },
      { text: "Divide by surface areas $4\\pi R^2$ and $16\\pi R^2$ to find final surface charge densities:", equations: ["\\sigma_A' = \\dfrac{q_A'}{4\\pi R^2} = \\dfrac{14}{3}\\sigma, \\quad \\sigma_B' = \\dfrac{q_B'}{16\\pi R^2} = \\dfrac{7}{3}\\sigma"] }
    ],
    finalLatex: "\\boxed{\\sigma_A' = \\dfrac{14}{3}\\sigma, \\qquad \\sigma_B' = \\dfrac{7}{3}\\sigma \\quad \\left(\\dfrac{\\sigma_A'}{\\sigma_B'} = \\dfrac{2}{1}\\right)}"
  }),
  makeQ({
    id: "Q_49",
    topicId: "TOPIC_09",
    archId: "ARCH_Q11",
    tier: "Tier 3: Strong",
    format: "1M_AR",
    marks: 1,
    citation: "CBSE 2025 Set 55/3/1",
    title: "Assertion-Reason on Dielectric Polarisation vs Electrostatic Shielding",
    formulaIds: ["FORM_09_01", "FORM_10_02"],
    derivIds: ["DERIV_11"],
    graphIds: ["GRAPH_11"],
    text: "Assertion (A): When a dielectric slab of constant $K$ is placed in an external electric field $E_0$, the net electric field inside the dielectric decreases to $E_0 / K$ but does not become zero.\nReason (R): In a dielectric, charges are bound to molecules so the induced surface charge density $\\sigma_p = \\sigma(1 - 1/K)$ is always less than the free charge density $\\sigma$.",
    options: [
      { key: "A", text: "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A)." },
      { key: "B", text: "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A)." },
      { key: "C", text: "Assertion (A) is true, but Reason (R) is false." },
      { key: "D", text: "Assertion (A) is false, but Reason (R) is true." }
    ],
    cluePhrase: "net electric field inside the dielectric decreases to E0 / K",
    clueAction: "Since $\\sigma_p < \\sigma$ for finite $K$, $E = (\\sigma - \\sigma_p)/\\epsilon_0 = E_0/K > 0$.",
    setup: ["Bound charge density $\\sigma_p = \\sigma(1 - 1/K) < \\sigma$"],
    steps: [
      { text: "Verify both statements and causal link:", equations: ["E = \\dfrac{\\sigma - \\sigma_p}{\\epsilon_0} = \\dfrac{E_0}{K} > 0 \\implies \\text{Option (A)}"] }
    ],
    finalLatex: "\\boxed{\\text{(A) Both (A) and (R) are true and (R) is the correct explanation}}"
  }),
  makeQ({
    id: "Q_50",
    topicId: "TOPIC_10",
    archId: "ARCH_Q12",
    tier: "Tier 3: Strong",
    format: "5M_LA",
    marks: 5,
    citation: "CBSE 2024 Set 55/2/1 Q33",
    title: "5-Mark Section E Synthesis: Dipole Rotational Energy & Parallel Plate Dielectric Work",
    formulaIds: ["FORM_07_02", "FORM_10_02", "FORM_10_03"],
    derivIds: ["DERIV_08", "DERIV_12", "DERIV_16"],
    graphIds: ["GRAPH_08", "GRAPH_11"],
    text: "(a) Derive the expression for the capacitance of a parallel plate capacitor with a partial dielectric slab of thickness $t < d$. (3M)\n(b) A capacitor of capacitance $C_0$ connected across a battery of voltage $V$ has a dielectric slab ($K$) completely inserted. Find the extra charge $\\Delta Q$ supplied by the battery, work done by the battery $W_{\\text{batt}}$, and increase in stored energy $\\Delta U$. (2M)",
    cluePhrase: "extra charge Delta Q supplied by the battery, work done by the battery",
    clueAction: "Use $\\Delta Q = (K-1)C_0 V$, $W_{\\text{batt}} = (\\Delta Q)V = (K-1)C_0 V^2$, and $\\Delta U = \\dfrac{1}{2}(K-1)C_0 V^2$.",
    setup: ["Battery remains connected ($V = \\text{constant}$)"],
    steps: [
      { text: "(a) Derive partial slab capacitance using $V = E_0(d-t) + (E_0/K)t$:", equations: ["C = \\dfrac{\\epsilon_0 A}{d - t\\left(1 - \\dfrac{1}{K}\\right)}"] },
      { text: "(b) Compute extra charge $\\Delta Q$, battery work $W_{\\text{batt}}$, and stored energy gain $\\Delta U$:", equations: ["\\Delta Q = (K - 1)C_0 V, \\quad W_{\\text{batt}} = (\\Delta Q)V = (K - 1)C_0 V^2", "\\Delta U = U_f - U_i = \\dfrac{1}{2}(K - 1)C_0 V^2 = \\dfrac{1}{2}W_{\\text{batt}}"] }
    ],
    finalLatex: "\\boxed{C = \\dfrac{\\epsilon_0 A}{d - t(1 - 1/K)}; \\quad W_{\\text{batt}} = (K-1)C_0 V^2, \\quad \\Delta U = \\dfrac{1}{2}(K-1)C_0 V^2}"
  }),
  makeQ({
    id: "Q_51",
    topicId: "TOPIC_11",
    archId: "ARCH_Q13",
    tier: "Tier 1: Weak",
    format: "2M_SA1",
    marks: 2,
    citation: "NCERT Exercise 2.6",
    title: "Three 9 pF Capacitors in Series Across a 120 V Supply",
    formulaIds: ["FORM_11_01"],
    derivIds: ["DERIV_13"],
    graphIds: ["GRAPH_09"],
    text: "Three capacitors each of capacitance $9\\text{ pF}$ are connected in series across a $120\\text{ V}$ supply. Find (a) the total capacitance of the combination and (b) the potential difference across each capacitor.",
    cluePhrase: "Three capacitors each of capacitance 9 pF are connected in series",
    clueAction: "Use $C_s = \\dfrac{C}{n} = \\dfrac{9}{3} = 3\\text{ pF}$ and equal voltage division $V_i = \\dfrac{120\\text{ V}}{3} = 40\\text{ V}$.",
    setup: ["$C_1 = C_2 = C_3 = 9\\text{ pF}$, $V = 120\\text{ V}$"],
    steps: [
      { text: "(a) Calculate equivalent series capacitance $C_s$:", equations: ["\\dfrac{1}{C_s} = \\dfrac{1}{9} + \\dfrac{1}{9} + \\dfrac{1}{9} = \\dfrac{1}{3}\\text{ pF}^{-1} \\implies C_s = 3\\text{ pF}"] },
      { text: "(b) Calculate potential difference across each identical capacitor:", equations: ["V_1 = V_2 = V_3 = \\dfrac{120\\text{ V}}{3} = 40\\text{ V}"] }
    ],
    finalLatex: "\\boxed{C_s = 3\\text{ pF}, \\qquad V_1 = V_2 = V_3 = 40\\text{ V}}"
  }),
  makeQ({
    id: "Q_52",
    topicId: "TOPIC_11",
    archId: "ARCH_Q13",
    tier: "Tier 1: Weak",
    format: "2M_SA1",
    marks: 2,
    citation: "NCERT Exercise 2.7",
    title: "Three Capacitors (2 pF, 3 pF, 4 pF) in Parallel Across a 100 V Supply",
    formulaIds: ["FORM_11_02"],
    derivIds: ["DERIV_13"],
    graphIds: ["GRAPH_09"],
    text: "Three capacitors of capacitances $2\\text{ pF}$, $3\\text{ pF}$, and $4\\text{ pF}$ are connected in parallel across a $100\\text{ V}$ supply. Find (a) the total capacitance and (b) the charge on each capacitor.",
    cluePhrase: "2 pF, 3 pF, and 4 pF are connected in parallel",
    clueAction: "Add capacitances directly ($C_p = 2 + 3 + 4 = 9\\text{ pF}$) and multiply each by $V = 100\\text{ V}$.",
    setup: ["In parallel, every capacitor receives the full $V = 100\\text{ V}$"],
    steps: [
      { text: "(a) Total parallel capacitance:", equations: ["C_p = 2 + 3 + 4 = 9\\text{ pF}"] },
      { text: "(b) Charge on each capacitor ($Q_i = C_i V$):", equations: ["Q_1 = 200\\text{ pC}, \\quad Q_2 = 300\\text{ pC}, \\quad Q_3 = 400\\text{ pC}"] }
    ],
    finalLatex: "\\boxed{C_p = 9\\text{ pF}; \\quad Q_1 = 2\\times 10^{-10}\\text{ C}, \\; Q_2 = 3\\times 10^{-10}\\text{ C}, \\; Q_3 = 4\\times 10^{-10}\\text{ C}}"
  }),
  makeQ({
    id: "Q_53",
    topicId: "TOPIC_11",
    archId: "ARCH_Q13",
    tier: "Tier 1: Weak",
    format: "2M_SA1",
    marks: 2,
    citation: "CBSE 2023 Set 55/2/1",
    title: "Synthesizing 6 μF From Three 4 μF Capacitors",
    formulaIds: ["FORM_11_01", "FORM_11_02"],
    derivIds: ["DERIV_13"],
    graphIds: ["GRAPH_09"],
    text: "How would you connect three capacitors, each of capacitance $4\\text{ }\\mu\\text{F}$, to obtain an effective capacitance of $6\\text{ }\\mu\\text{F}$?",
    cluePhrase: "three capacitors, each of capacitance 4 uF, to obtain... 6 uF",
    clueAction: "Connect two $4\\text{ }\\mu\\text{F}$ in series (giving $2\\text{ }\\mu\\text{F}$) and connect the third $4\\text{ }\\mu\\text{F}$ in parallel ($2 + 4 = 6\\text{ }\\mu\\text{F}$).",
    setup: ["Target $C_{\\text{eq}} = 6\\text{ }\\mu\\text{F}$ using three $4\\text{ }\\mu\\text{F}$ units"],
    steps: [
      { text: "Connect two $4\\text{ }\\mu\\text{F}$ capacitors in series:", equations: ["C_s = \\dfrac{4 \\times 4}{4 + 4} = 2\\text{ }\\mu\\text{F}"] },
      { text: "Connect the third $4\\text{ }\\mu\\text{F}$ capacitor in parallel with this series pair:", equations: ["C_{\\text{eq}} = C_s + 4 = 2 + 4 = 6\\text{ }\\mu\\text{F}"] }
    ],
    finalLatex: "\\boxed{\\text{Two } 4\\text{ }\\mu\\text{F in series, connected in parallel with the third } 4\\text{ }\\mu\\text{F}}"
  }),
  makeQ({
    id: "Q_54",
    topicId: "TOPIC_11",
    archId: "ARCH_Q14",
    tier: "Tier 1: Weak",
    format: "2M_SA1",
    marks: 2,
    citation: "CBSE 2024 Set 55/1/1 Q22",
    title: "Inverse Voltage Division Across Two Series Capacitors",
    formulaIds: ["FORM_11_03"],
    derivIds: ["DERIV_13"],
    graphIds: ["GRAPH_09"],
    text: "Two capacitors of capacitances $C_1 = 3\\text{ }\\mu\\text{F}$ and $C_2 = 6\\text{ }\\mu\\text{F}$ are connected in series across a $90\\text{ V}$ DC supply. Find the charge on each capacitor and the potential difference across $C_1$.",
    cluePhrase: "C1 = 3 uF and C2 = 6 uF are connected in series across a 90 V",
    clueAction: "Find $C_s = \\dfrac{3 \\times 6}{3 + 6} = 2\\text{ }\\mu\\text{F}$, $Q = C_s V = 180\\text{ }\\mu\\text{C}$, and $V_1 = \\dfrac{Q}{C_1} = 60\\text{ V}$.",
    setup: ["$C_1 = 3\\text{ }\\mu\\text{F}, C_2 = 6\\text{ }\\mu\\text{F}, V = 90\\text{ V}$"],
    steps: [
      { text: "Find equivalent series capacitance and common charge $Q$:", equations: ["C_s = \\dfrac{3 \\times 6}{3 + 6} = 2\\text{ }\\mu\\text{F} \\implies Q = C_s V = 2 \\times 90 = 180\\text{ }\\mu\\text{C}"] },
      { text: "Find potential drop across $C_1$:", equations: ["V_1 = \\dfrac{Q}{C_1} = \\dfrac{180\\text{ }\\mu\\text{C}}{3\\text{ }\\mu\\text{F}} = 60\\text{ V} \\quad (V_2 = 30\\text{ V})"] }
    ],
    finalLatex: "\\boxed{Q = 180\\text{ }\\mu\\text{C}, \\qquad V_1 = 60\\text{ V}}"
  }),
  makeQ({
    id: "Q_55",
    topicId: "TOPIC_11",
    archId: "ARCH_Q14",
    tier: "Tier 1: Weak",
    format: "1M_MCQ",
    marks: 1,
    citation: "CBSE 2024 Set 55/1/1",
    title: "Identifying Series and Parallel Combinations From a V vs Q Plot",
    formulaIds: ["FORM_11_01", "FORM_11_02"],
    derivIds: ["DERIV_13"],
    graphIds: ["GRAPH_09"],
    text: "In a graph with Potential $V$ on the vertical Y-axis and Charge $Q$ on the horizontal X-axis, two straight lines $A$ (steeper) and $B$ (flatter, closer to the $Q$-axis) represent the series and parallel combinations of two capacitors. Which line represents the parallel combination?",
    options: [
      { key: "A", text: "Line $A$, because $C_p > C_s$ and slope is $C$" },
      { key: "B", text: "Line $B$, because on a $V$-$Q$ graph slope $= 1/C$ and $C_p > C_s$" },
      { key: "C", text: "Both lines have equal capacitance" },
      { key: "D", text: "Cannot be determined without knowing individual values" }
    ],
    cluePhrase: "Potential V on the vertical Y-axis and Charge Q on the horizontal X-axis",
    clueAction: "On a $V$-$Q$ plot, $\\text{slope} = V/Q = 1/C$, so the flatter line $B$ (smaller slope) has the larger capacitance $C_p$.",
    setup: ["$C_p > C_s \\implies \\dfrac{1}{C_p} < \\dfrac{1}{C_s}$"],
    steps: [
      { text: "Compare slopes $\\Delta V / \\Delta Q = 1/C$:", equations: ["\\text{Slope}_B < \\text{Slope}_A \\implies C_B > C_A \\implies \\text{Line } B = C_p \\text{ (Option B)}"] }
    ],
    finalLatex: "\\boxed{\\text{(B) Line } B \\text{ represents Parallel combination } C_p}"
  }),
  makeQ({
    id: "Q_56",
    topicId: "TOPIC_12",
    archId: "ARCH_Q16",
    tier: "Tier 1: Weak",
    format: "2M_SA1",
    marks: 2,
    citation: "NCERT Exercise 2.10",
    title: "Electrostatic Energy Stored in a 12 pF Capacitor Connected to a 50 V Battery",
    formulaIds: ["FORM_12_01"],
    derivIds: ["DERIV_14"],
    graphIds: ["GRAPH_12"],
    text: "A $12\\text{ pF}$ capacitor is connected to a $50\\text{ V}$ battery. How much electrostatic energy is stored in the capacitor?",
    cluePhrase: "12 pF capacitor is connected to a 50 V battery",
    clueAction: "Use $U = \\dfrac{1}{2}CV^2$ with $C = 12 \\times 10^{-12}\\text{ F}$ and $V = 50\\text{ V}$.",
    setup: ["$C = 12 \\times 10^{-12}\\text{ F}, \\; V = 50\\text{ V}$"],
    steps: [
      { text: "Substitute $C$ and $V$ into $U = \\dfrac{1}{2}CV^2$:", equations: ["U = \\dfrac{1}{2} \\times 12 \\times 10^{-12} \\times (50)^2 = 6 \\times 10^{-12} \\times 2500 = 1.5 \\times 10^{-8}\\text{ J}"] }
    ],
    finalLatex: "\\boxed{U = 1.5 \\times 10^{-8}\\text{ J}}"
  }),
  makeQ({
    id: "Q_57",
    topicId: "TOPIC_12",
    archId: "ARCH_Q16",
    tier: "Tier 1: Weak",
    format: "1M_MCQ",
    marks: 1,
    citation: "CBSE 2024 Set 55/S/1 Q12",
    title: "Effect of Doubling Plate Separation of an Isolated Charged Capacitor on Stored Energy",
    formulaIds: ["FORM_12_01", "FORM_10_01"],
    derivIds: ["DERIV_14"],
    graphIds: ["GRAPH_12"],
    text: "A parallel plate air capacitor is charged and then disconnected from the battery. If the distance between its plates is now doubled, the electrostatic energy stored in the capacitor:",
    options: [
      { key: "A", text: "Becomes half" },
      { key: "B", text: "Doubles" },
      { key: "C", text: "Becomes four times" },
      { key: "D", text: "Remains unchanged" }
    ],
    cluePhrase: "disconnected from the battery. If the distance between its plates is now doubled",
    clueAction: "With $Q = \\text{constant}$, $C' = C_0/2$, so $U' = \\dfrac{Q^2}{2C'} = 2U_0$ (doubles).",
    setup: ["$Q = \\text{constant}, \\; C' = \\dfrac{\\epsilon_0 A}{2d} = \\dfrac{C_0}{2}$"],
    steps: [
      { text: "Use $U = Q^2 / (2C)$ at constant $Q$:", equations: ["U' = \\dfrac{Q^2}{2(C_0/2)} = 2\\left(\\dfrac{Q^2}{2C_0}\\right) = 2U_0 \\text{ (Option B)}"] }
    ],
    finalLatex: "\\boxed{\\text{(B) Doubles}}"
  }),
  makeQ({
    id: "Q_58",
    topicId: "TOPIC_12",
    archId: "ARCH_Q17",
    tier: "Tier 1: Weak",
    format: "2M_SA1",
    marks: 2,
    citation: "CBSE 2023 Set 55/3/1",
    title: "Ratio of Stored Energy in Series vs Parallel Combinations of n Identical Capacitors",
    formulaIds: ["FORM_12_01", "FORM_11_01", "FORM_11_02"],
    derivIds: ["DERIV_13", "DERIV_14"],
    graphIds: ["GRAPH_12"],
    text: "$n$ identical capacitors each of capacitance $C$ are connected first in series and then in parallel across the same battery of voltage $V$. Find the ratio of electrostatic energies stored in the two combinations ($U_s : U_p$).",
    cluePhrase: "connected first in series and then in parallel across the same battery of voltage V",
    clueAction: "At constant $V$, $U = \\dfrac{1}{2}C_{\\text{eq}}V^2 \\propto C_{\\text{eq}}$, so $U_s / U_p = (C/n) / (nC) = 1 / n^2$.",
    setup: ["$C_s = \\dfrac{C}{n}$ and $C_p = nC$ across the same voltage $V$"],
    steps: [
      { text: "Compare $U_s = \\dfrac{1}{2}C_s V^2$ and $U_p = \\dfrac{1}{2}C_p V^2$:", equations: ["\\dfrac{U_s}{U_p} = \\dfrac{C_s}{C_p} = \\dfrac{C/n}{nC} = \\dfrac{1}{n^2}"] }
    ],
    finalLatex: "\\boxed{U_s : U_p = 1 : n^2}"
  }),
  makeQ({
    id: "Q_59",
    topicId: "TOPIC_11",
    archId: "ARCH_Q13",
    tier: "Tier 2: Moderate",
    format: "3M_SA2",
    marks: 3,
    citation: "NCERT Example 2.9 & CBSE 2026 Set 55/5/2 Q2",
    title: "NCERT 4-Capacitor Square Box Network (Three in Series + Fourth in Parallel)",
    formulaIds: ["FORM_11_01", "FORM_11_02"],
    derivIds: ["DERIV_13"],
    graphIds: ["GRAPH_09"],
    text: "Four $10\\text{ }\\mu\\text{F}$ capacitors $C_1, C_2, C_3, C_4$ are arranged along the four sides of a square $ABCD$ with a $500\\text{ V}$ supply connected across $AD$ (so $C_1, C_2, C_3$ form a continuous series branch $A$-$B$-$C$-$D$ in parallel with $C_4$ across $AD$). Find (a) equivalent capacitance $C_{\\text{eq}}$ and (b) charge on each capacitor.",
    cluePhrase: "C1, C2, C3 form a continuous series branch A-B-C-D in parallel with C4 across AD",
    clueAction: "Combine $C_1, C_2, C_3$ in series ($10/3\\text{ }\\mu\\text{F}$) and add $C_4 = 10\\text{ }\\mu\\text{F}$ in parallel ($13.3\\text{ }\\mu\\text{F}$).",
    setup: ["$C_1 = C_2 = C_3 = C_4 = 10\\text{ }\\mu\\text{F}, \\; V = 500\\text{ V}$"],
    steps: [
      { text: "(a) Series equivalent of $C_1, C_2, C_3$ is $C' = 10/3\\text{ }\\mu\\text{F}$; in parallel with $C_4$:", equations: ["C_{\\text{eq}} = \\dfrac{10}{3} + 10 = \\dfrac{40}{3} = 13.3\\text{ }\\mu\\text{F}"] },
      { text: "(b) Charges on $C_1, C_2, C_3$ and on $C_4$:", equations: ["Q_1 = Q_2 = Q_3 = C'V = \\dfrac{10}{3} \\times 10^{-6} \\times 500 = 1.67 \\times 10^{-3}\\text{ C}", "Q_4 = C_4 V = 10 \\times 10^{-6} \\times 500 = 5.0 \\times 10^{-3}\\text{ C}"] }
    ],
    finalLatex: "\\boxed{C_{\\text{eq}} = 13.3\\text{ }\\mu\\text{F}; \\quad Q_{1,2,3} = 1.7 \\times 10^{-3}\\text{ C}, \\; Q_4 = 5.0 \\times 10^{-3}\\text{ C}}"
  }),
  makeQ({
    id: "Q_60",
    topicId: "TOPIC_11",
    archId: "ARCH_Q13",
    tier: "Tier 2: Moderate",
    format: "3M_SA2",
    marks: 3,
    citation: "CBSE 2023 Set 55/4/1 Q31",
    title: "Balanced 5-Capacitor Wheatstone Bridge Network Reduction",
    formulaIds: ["FORM_11_03"],
    derivIds: ["DERIV_13"],
    graphIds: ["GRAPH_09"],
    text: "Five identical capacitors, each of capacitance $C = 6\\text{ }\\mu\\text{F}$, are connected in a bridge network between terminals $A$ and $B$ ($C_1, C_2$ in upper arms, $C_3, C_4$ in lower arms, and $C_5$ across central nodes $P$ and $Q$). Find the equivalent capacitance between $A$ and $B$ and the charge on central capacitor $C_5$ when $10\\text{ V}$ is applied across $AB$.",
    cluePhrase: "Five identical capacitors... in a bridge network",
    clueAction: "Verify balance $C_1/C_2 = C_3/C_4 = 1$, remove $C_5$ ($Q_5 = 0$), and combine the two series branches in parallel.",
    setup: ["Bridge balance condition: $\\dfrac{C_1}{C_2} = \\dfrac{C_3}{C_4} = 1 \\implies V_P = V_Q$"],
    steps: [
      { text: "Since $V_P = V_Q$, central capacitor $C_5$ carries zero charge ($Q_5 = 0$) and is removed:", equations: ["Q_5 = C_5(V_P - V_Q) = 0\\text{ C}"] },
      { text: "Combine upper series branch ($C/2 = 3\\text{ }\\mu\\text{F}$) and lower series branch ($C/2 = 3\\text{ }\\mu\\text{F}$) in parallel:", equations: ["C_{\\text{eq}} = \\dfrac{C}{2} + \\dfrac{C}{2} = C = 6\\text{ }\\mu\\text{F}"] }
    ],
    finalLatex: "\\boxed{C_{\\text{eq}} = 6\\text{ }\\mu\\text{F}, \\qquad Q_5 = 0\\text{ C}}"
  }),
  makeQ({
    id: "Q_61",
    topicId: "TOPIC_11",
    archId: "ARCH_Q14",
    tier: "Tier 2: Moderate",
    format: "3M_SA2",
    marks: 3,
    citation: "CBSE 2026 Set 55/5/1 Q28b",
    title: "Mixed Series-Parallel Network Charge and Voltage Distribution (CBSE 2026)",
    formulaIds: ["FORM_11_01", "FORM_11_02"],
    derivIds: ["DERIV_13"],
    graphIds: ["GRAPH_09"],
    text: "Two capacitors $C_1 = 4\\text{ }\\mu\\text{F}$ and $C_2 = 8\\text{ }\\mu\\text{F}$ are connected in parallel, and this combination is connected in series with a third capacitor $C_3 = 6\\text{ }\\mu\\text{F}$ across a $120\\text{ V}$ battery. Find (i) equivalent capacitance, (ii) charge on $C_3$, and (iii) charge on $C_1$.",
    cluePhrase: "C1 = 4 uF and C2 = 8 uF are connected in parallel, and... in series with C3 = 6 uF",
    clueAction: "Combine $C_{12} = 4 + 8 = 12\\text{ }\\mu\\text{F}$, then series with $6\\text{ }\\mu\\text{F}$ gives $C_{\\text{eq}} = 4\\text{ }\\mu\\text{F}$.",
    setup: ["$C_{12} = C_1 + C_2 = 12\\text{ }\\mu\\text{F}$, $C_3 = 6\\text{ }\\mu\\text{F}$, $V = 120\\text{ V}$"],
    steps: [
      { text: "(i) Equivalent capacitance of $C_{12} = 12\\text{ }\\mu\\text{F}$ in series with $C_3 = 6\\text{ }\\mu\\text{F}$:", equations: ["C_{\\text{eq}} = \\dfrac{12 \\times 6}{12 + 6} = 4\\text{ }\\mu\\text{F}"] },
      { text: "(ii) Total series charge on $C_3$ and voltage across parallel block $C_{12}$:", equations: ["Q_{\\text{total}} = Q_3 = C_{\\text{eq}} V = 4 \\times 120 = 480\\text{ }\\mu\\text{C}, \\quad V_{12} = \\dfrac{480\\text{ }\\mu\\text{C}}{12\\text{ }\\mu\\text{F}} = 40\\text{ V}"] },
      { text: "(iii) Charge on $C_1$:", equations: ["Q_1 = C_1 V_{12} = 4\\text{ }\\mu\\text{F} \\times 40\\text{ V} = 160\\text{ }\\mu\\text{C}"] }
    ],
    finalLatex: "\\boxed{C_{\\text{eq}} = 4\\text{ }\\mu\\text{F}, \\quad Q_3 = 480\\text{ }\\mu\\text{C}, \\quad Q_1 = 160\\text{ }\\mu\\text{C}}"
  }),
  makeQ({
    id: "Q_62",
    topicId: "TOPIC_11",
    archId: "ARCH_Q14",
    tier: "Tier 2: Moderate",
    format: "2M_SA1",
    marks: 2,
    citation: "CBSE 2024 Set 55/3/1",
    title: "Node-Potential Reduction of a 3-Capacitor Double-Jumper Circuit",
    formulaIds: ["FORM_11_02"],
    derivIds: ["DERIV_13"],
    graphIds: ["GRAPH_09"],
    text: "Three identical capacitors of capacitance $C$ each are connected in a horizontal row between terminals $A$ and $B$, with a top jumper wire connecting node $A$ (before $C_1$) to the node between $C_2$ and $C_3$, and a bottom jumper wire connecting the node between $C_1$ and $C_2$ to terminal $B$. Find the equivalent capacitance between $A$ and $B$.",
    cluePhrase: "top jumper wire connecting node A... bottom jumper wire connecting... to terminal B",
    clueAction: "Label every node as $A$ or $B$: all three capacitors have one plate at $A$ and the other at $B$, so they are in parallel ($C_{\\text{eq}} = 3C$).",
    setup: ["Node 1 = Node 3 = $A$; Node 2 = Node 4 = $B$"],
    steps: [
      { text: "Check terminal nodes of each capacitor ($C_1$ is between $A$-$B$, $C_2$ is between $B$-$A$, $C_3$ is between $A$-$B$):", equations: ["C_{\\text{eq}} = C + C + C = 3C"] }
    ],
    finalLatex: "\\boxed{C_{\\text{eq}} = 3C}"
  }),
  makeQ({
    id: "Q_63",
    topicId: "TOPIC_11",
    archId: "ARCH_Q15",
    tier: "Tier 2: Moderate",
    format: "3M_SA2",
    marks: 3,
    citation: "CBSE 2023 Set 55/5/1",
    title: "Series Capacitors With Dielectric K = 4 Inserted in One Capacitor",
    formulaIds: ["FORM_11_03", "FORM_10_01"],
    derivIds: ["DERIV_11", "DERIV_13"],
    graphIds: ["GRAPH_09"],
    text: "Two identical air capacitors $X$ and $Y$ of capacitance $C$ each are connected in series across a battery of constant voltage $V$. A dielectric slab of constant $K = 4$ is now completely inserted into $Y$. Find the new potential differences $V_X'$ and $V_Y'$ across $X$ and $Y$.",
    cluePhrase: "connected in series across a battery of constant voltage V. A dielectric slab of constant K = 4 is now completely inserted into Y",
    clueAction: "Use $C_X' = C, C_Y' = 4C$ and inverse series voltage division $V_X' : V_Y' = C_Y' : C_X' = 4 : 1$.",
    setup: ["$C_X' = C$ and $C_Y' = 4C$ in series across total voltage $V$"],
    steps: [
      { text: "Apply the two-capacitor inverse voltage divider formula:", equations: ["V_X' = \\left(\\dfrac{C_Y'}{C_X' + C_Y'}\\right)V = \\left(\\dfrac{4C}{C + 4C}\\right)V = \\dfrac{4}{5}V"] },
      { text: "Find potential difference across $Y$:", equations: ["V_Y' = \\left(\\dfrac{C_X'}{C_X' + C_Y'}\\right)V = \\dfrac{1}{5}V"] }
    ],
    finalLatex: "\\boxed{V_X' = \\dfrac{4}{5}V, \\qquad V_Y' = \\dfrac{1}{5}V}"
  }),
  makeQ({
    id: "Q_64",
    topicId: "TOPIC_12",
    archId: "ARCH_Q16",
    tier: "Tier 2: Moderate",
    format: "2M_SA1",
    marks: 2,
    citation: "NCERT Section 2.15 Extension",
    title: "Mechanical Force of Attraction Between Parallel Capacitor Plates",
    formulaIds: ["FORM_12_01", "FORM_12_02"],
    derivIds: ["DERIV_14"],
    graphIds: ["GRAPH_12"],
    text: "Show that the magnitude of the electrostatic force of attraction between the two plates of a parallel plate capacitor carrying charge $\\pm Q$ is $F = \\dfrac{Q^2}{2\\epsilon_0 A} = \\dfrac{1}{2}\\epsilon_0 E^2 A$. Why is there a factor of $1/2$?",
    cluePhrase: "force of attraction between the two plates... Why is there a factor of 1/2?",
    clueAction: "A plate cannot exert force on itself; charge $Q$ on one plate experiences only the single-sheet field $E_1 = \\dfrac{\\sigma}{2\\epsilon_0}$ of the opposite plate.",
    setup: ["Field produced by one plate alone is $E_1 = \\dfrac{\\sigma}{2\\epsilon_0} = \\dfrac{Q}{2\\epsilon_0 A}$"],
    steps: [
      { text: "Multiply charge $Q$ on the second plate by the field $E_1$ of the first plate:", equations: ["F = Q E_1 = Q\\left(\\dfrac{Q}{2\\epsilon_0 A}\\right) = \\dfrac{Q^2}{2\\epsilon_0 A} = \\left(\\dfrac{1}{2}\\epsilon_0 E^2\\right)A"] }
    ],
    finalLatex: "\\boxed{F = \\dfrac{Q^2}{2\\epsilon_0 A} = \\dfrac{1}{2}\\epsilon_0 E^2 A}"
  }),
  makeQ({
    id: "Q_65",
    topicId: "TOPIC_12",
    archId: "ARCH_Q16",
    tier: "Tier 2: Moderate",
    format: "3M_SA2",
    marks: 3,
    citation: "NCERT Example 2.10",
    title: "900 pF Capacitor Charged to 100 V Connected to Another Uncharged 900 pF Capacitor",
    formulaIds: ["FORM_12_01", "FORM_12_03"],
    derivIds: ["DERIV_15"],
    graphIds: ["GRAPH_12"],
    text: "A $900\\text{ pF}$ capacitor is charged by a $100\\text{ V}$ battery. (a) How much electrostatic energy is stored by the capacitor? (b) The capacitor is disconnected from the battery and connected to another uncharged $900\\text{ pF}$ capacitor. What is the electrostatic energy stored by the system now?",
    cluePhrase: "900 pF capacitor is charged by a 100 V battery... connected to another uncharged 900 pF",
    clueAction: "Compute $U_i = \\dfrac{1}{2}C_1 V_1^2 = 4.5 \\times 10^{-6}\\text{ J}$, common potential $V' = 50\\text{ V}$, and $U_f = 2.25 \\times 10^{-6}\\text{ J}$.",
    setup: ["$C_1 = C_2 = 900 \\times 10^{-12}\\text{ F}$, $V_1 = 100\\text{ V}$, $V_2 = 0$"],
    steps: [
      { text: "(a) Initial stored electrostatic energy $U_i$:", equations: ["U_i = \\dfrac{1}{2}(900 \\times 10^{-12})(100)^2 = 4.5 \\times 10^{-6}\\text{ J}"] },
      { text: "(b) Common potential $V'$ and final stored energy $U_f$:", equations: ["V' = \\dfrac{C_1 V_1}{C_1 + C_2} = 50\\text{ V}, \\quad U_f = \\dfrac{1}{2}(1800 \\times 10^{-12})(50)^2 = 2.25 \\times 10^{-6}\\text{ J}"] }
    ],
    finalLatex: "\\boxed{U_i = 4.5 \\times 10^{-6}\\text{ J}, \\qquad U_f = 2.25 \\times 10^{-6}\\text{ J}}"
  }),
  makeQ({
    id: "Q_66",
    topicId: "TOPIC_12",
    archId: "ARCH_Q17",
    tier: "Tier 2: Moderate",
    format: "3M_SA2",
    marks: 3,
    citation: "NCERT Exercise 2.11 & CBSE 2024 Set 55/3/1 Q32",
    title: "Loss of Electrostatic Energy When a 600 pF (200 V) Capacitor Shares Charge With Another 600 pF Capacitor",
    formulaIds: ["FORM_12_03", "FORM_12_04"],
    derivIds: ["DERIV_15"],
    graphIds: ["GRAPH_12"],
    text: "A $600\\text{ pF}$ capacitor is charged by a $200\\text{ V}$ supply. It is then disconnected from the supply and connected to another uncharged $600\\text{ pF}$ capacitor. How much electrostatic energy is lost in the process?",
    cluePhrase: "600 pF capacitor is charged by a 200 V supply... How much electrostatic energy is lost",
    clueAction: "Use $\\Delta U = \\dfrac{C_1 C_2(V_1 - V_2)^2}{2(C_1 + C_2)} = \\dfrac{1}{4}CV_1^2 = 6.0 \\times 10^{-6}\\text{ J}$.",
    setup: ["$C_1 = C_2 = 600 \\times 10^{-12}\\text{ F}$, $V_1 = 200\\text{ V}$, $V_2 = 0$"],
    steps: [
      { text: "Calculate initial energy $U_i = \\dfrac{1}{2}C_1 V_1^2$:", equations: ["U_i = \\dfrac{1}{2}(600 \\times 10^{-12})(200)^2 = 12.0 \\times 10^{-6}\\text{ J}"] },
      { text: "Calculate energy lost $\\Delta U = U_i - U_f$:", equations: ["\\Delta U = \\dfrac{C_1 C_2(V_1 - 0)^2}{2(C_1 + C_2)} = 6.0 \\times 10^{-6}\\text{ J}"] }
    ],
    finalLatex: "\\boxed{\\Delta U = 6.0 \\times 10^{-6}\\text{ J}}"
  }),
  makeQ({
    id: "Q_67",
    topicId: "TOPIC_11",
    archId: "ARCH_Q15",
    tier: "Tier 2: Moderate",
    format: "3M_SA2",
    marks: 3,
    citation: "CBSE 2025 Set 55/4/1",
    title: "Area-Split (Parallel) vs Thickness-Split (Series) Dual Dielectric Slabs K₁ and K₂",
    formulaIds: ["FORM_11_01", "FORM_11_02", "FORM_10_01"],
    derivIds: ["DERIV_11", "DERIV_13"],
    graphIds: ["GRAPH_09"],
    text: "Two dielectric slabs of constants $K_1$ and $K_2$ fill a parallel plate capacitor of area $A$ and separation $d$ in two ways: (i) each slab occupies half the plate area ($A/2$) and full thickness $d$, and (ii) each slab occupies full area $A$ and half the thickness ($d/2$). Find the equivalent capacitance in both cases.",
    cluePhrase: "half the plate area (A/2)... vs half the thickness (d/2)",
    clueAction: "Treat area-split as parallel ($C_p = C_1 + C_2$) and thickness-split as series ($C_s = \\dfrac{C_1 C_2}{C_1 + C_2}$).",
    setup: ["Air capacitance $C_0 = \\dfrac{\\epsilon_0 A}{d}$"],
    steps: [
      { text: "(i) Area-split (two parallel capacitors of area $A/2$ and gap $d$):", equations: ["C_{\\text{area}} = \\dfrac{K_1\\epsilon_0(A/2)}{d} + \\dfrac{K_2\\epsilon_0(A/2)}{d} = C_0\\left(\\dfrac{K_1 + K_2}{2}\\right)"] },
      { text: "(ii) Thickness-split (two series capacitors of area $A$ and gap $d/2$):", equations: ["C_1 = \\dfrac{2K_1\\epsilon_0 A}{d}, \\; C_2 = \\dfrac{2K_2\\epsilon_0 A}{d} \\implies C_{\\text{thick}} = \\dfrac{C_1 C_2}{C_1 + C_2} = C_0\\left(\\dfrac{2K_1 K_2}{K_1 + K_2}\\right)"] }
    ],
    finalLatex: "\\boxed{C_{\\text{area}} = \\dfrac{\\epsilon_0 A(K_1 + K_2)}{2d}, \\qquad C_{\\text{thick}} = \\dfrac{2\\epsilon_0 A K_1 K_2}{d(K_1 + K_2)}}"
  }),
  makeQ({
    id: "Q_68",
    topicId: "TOPIC_12",
    archId: "ARCH_Q18",
    tier: "Tier 2: Moderate",
    format: "3M_SA2",
    marks: 3,
    citation: "NCERT Additional Exercise",
    title: "Capacitance of a Concentric Spherical Capacitor With Outer Shell Earthed",
    formulaIds: ["FORM_08_02", "FORM_10_01"],
    derivIds: ["DERIV_09"],
    graphIds: ["GRAPH_04"],
    text: "A spherical capacitor consists of two concentric spherical conducting shells of inner radius $a$ and outer radius $b$ ($b > a$). If the outer shell is earthed and the inner shell is given charge $+Q$, derive the expression for its capacitance $C$.",
    cluePhrase: "two concentric spherical conducting shells of inner radius a and outer radius b",
    clueAction: "Integrate $E(r) = \\dfrac{Q}{4\\pi\\epsilon_0 r^2}$ from $a$ to $b$ to get $V = \\dfrac{Q(b-a)}{4\\pi\\epsilon_0 ab}$, then divide $C = Q/V$.",
    setup: ["Radial electric field in region $a < r < b$ is $E(r) = \\dfrac{Q}{4\\pi\\epsilon_0 r^2}$"],
    steps: [
      { text: "Find the potential difference between the shells:", equations: ["V = \\int_a^b \\dfrac{Q}{4\\pi\\epsilon_0 r^2}\\,dr = \\dfrac{Q}{4\\pi\\epsilon_0}\\left(\\dfrac{1}{a} - \\dfrac{1}{b}\\right) = \\dfrac{Q(b - a)}{4\\pi\\epsilon_0 ab}"] },
      { text: "Divide $C = Q / V$:", equations: ["C = \\dfrac{Q}{V} = \\dfrac{4\\pi\\epsilon_0 ab}{b - a}"] }
    ],
    finalLatex: "\\boxed{C = \\dfrac{4\\pi\\epsilon_0 ab}{b - a}}"
  }),
  makeQ({
    id: "Q_69",
    topicId: "TOPIC_12",
    archId: "ARCH_Q16",
    tier: "Tier 3: Strong",
    format: "1M_AR",
    marks: 1,
    citation: "CBSE 2026 Set 55/1/1 Q23 Variant",
    title: "Assertion-Reason on Energy Density Change When Dielectric Is Inserted in an Isolated Capacitor",
    formulaIds: ["FORM_12_02", "FORM_10_03"],
    derivIds: ["DERIV_14", "DERIV_16"],
    graphIds: ["GRAPH_11", "GRAPH_12"],
    text: "Assertion (A): When a dielectric slab of constant $K > 1$ is inserted into an isolated charged capacitor, the electrostatic energy density $u$ between the plates decreases by a factor of $K$.\nReason (R): Although permittivity increases to $K\\epsilon_0$, the electric field inside an isolated capacitor drops to $E' = E_0/K$, so $u' = \\dfrac{1}{2}(K\\epsilon_0)(E_0/K)^2 = \\dfrac{u_0}{K}$.",
    options: [
      { key: "A", text: "Both Assertion (A) and Reason (R) are true and Reason (R) is the correct explanation of Assertion (A)." },
      { key: "B", text: "Both Assertion (A) and Reason (R) are true, but Reason (R) is not the correct explanation of Assertion (A)." },
      { key: "C", text: "Assertion (A) is true, but Reason (R) is false." },
      { key: "D", text: "Assertion (A) is false, but Reason (R) is true." }
    ],
    cluePhrase: "electrostatic energy density u between the plates decreases by a factor of K",
    clueAction: "Use $u' = \\dfrac{1}{2}K\\epsilon_0(E_0/K)^2 = \\dfrac{u_0}{K}$.",
    setup: ["Constant charge $Q \\implies E' = E_0/K$"],
    steps: [
      { text: "Evaluate $u' / u_0$:", equations: ["u' = \\dfrac{1}{2}(K\\epsilon_0)\\left(\\dfrac{E_0}{K}\\right)^2 = \\dfrac{u_0}{K} \\implies \\text{Option (A)}"] }
    ],
    finalLatex: "\\boxed{\\text{(A) Both (A) and (R) are true and (R) is the correct explanation}}"
  }),
  makeQ({
    id: "Q_70",
    topicId: "TOPIC_11",
    archId: "ARCH_Q14",
    tier: "Tier 3: Strong",
    format: "3M_SA2",
    marks: 3,
    citation: "CBSE Topper Archetype",
    title: "Maximum Safe Breakdown Voltage of Two Unequal Capacitors in Series",
    formulaIds: ["FORM_11_01", "FORM_11_03"],
    derivIds: ["DERIV_13"],
    graphIds: ["GRAPH_09"],
    text: "Two capacitors $C_1 = 2\\text{ }\\mu\\text{F}$ (breakdown rating $V_{\\max,1} = 4\\text{ kV}$) and $C_2 = 4\\text{ }\\mu\\text{F}$ (breakdown rating $V_{\\max,2} = 3\\text{ kV}$) are connected in series. Find the maximum safe total DC voltage $V_{\\text{safe}}$ that can be applied across the series combination without puncturing either capacitor.",
    cluePhrase: "breakdown rating Vmax,1 = 4 kV... connected in series",
    clueAction: "Find maximum safe charge on each ($Q_{\\max,1} = 8\\text{ mC}, Q_{\\max,2} = 12\\text{ mC}$), pick the smaller $Q_{\\text{safe}} = 8\\text{ mC}$, and divide by $C_s$.",
    setup: ["$Q_{\\max,1} = C_1 V_{\\max,1} = 2 \\times 4 = 8\\text{ mC}$; $Q_{\\max,2} = C_2 V_{\\max,2} = 4 \\times 3 = 12\\text{ mC}$"],
    steps: [
      { text: "Since series capacitors carry identical charge, maximum safe series charge is the minimum of the two ratings:", equations: ["Q_{\\text{safe}} = \\min(8\\text{ mC}, 12\\text{ mC}) = 8\\text{ mC}"] },
      { text: "Calculate maximum safe total voltage $V_{\\text{safe}} = \\dfrac{Q_{\\text{safe}}}{C_1} + \\dfrac{Q_{\\text{safe}}}{C_2}$:", equations: ["V_{\\text{safe}} = \\dfrac{8\\text{ mC}}{2\\text{ }\\mu\\text{F}} + \\dfrac{8\\text{ mC}}{4\\text{ }\\mu\\text{F}} = 4\\text{ kV} + 2\\text{ kV} = 6\\text{ kV}"] }
    ],
    finalLatex: "\\boxed{V_{\\text{safe}} = 6\\text{ kV} \\quad (Q_{\\text{safe}} = 8\\text{ mC})}"
  }),
  makeQ({
    id: "Q_71",
    topicId: "TOPIC_12",
    archId: "ARCH_Q17",
    tier: "Tier 3: Strong",
    format: "3M_SA2",
    marks: 3,
    citation: "CBSE 2024 Set 55/5/1",
    title: "Common Potential and Energy Loss When Two Charged Capacitors Are Connected With Opposite Polarity",
    formulaIds: ["FORM_12_03", "FORM_12_04"],
    derivIds: ["DERIV_15"],
    graphIds: ["GRAPH_12"],
    text: "Two capacitors $C_1 = 20\\text{ }\\mu\\text{F}$ (charged to $V_1 = 30\\text{ V}$) and $C_2 = 30\\text{ }\\mu\\text{F}$ (charged to $V_2 = 10\\text{ V}$) are disconnected from their batteries and connected in parallel with OPPOSITE polarity (positive plate of $C_1$ to negative plate of $C_2$). Find (i) the common potential $V'$ and (ii) the electrostatic energy lost $\\Delta U$.",
    cluePhrase: "connected in parallel with OPPOSITE polarity (positive plate of C1 to negative plate of C2)",
    clueAction: "Use $Q_{\\text{net}} = |C_1 V_1 - C_2 V_2|$ for $V'$, and $\\Delta U = \\dfrac{C_1 C_2(V_1 + V_2)^2}{2(C_1 + C_2)}$.",
    setup: ["$Q_1 = 600\\text{ }\\mu\\text{C}, \\; Q_2 = 300\\text{ }\\mu\\text{C} \\implies Q_{\\text{net}} = |600 - 300| = 300\\text{ }\\mu\\text{C}$"],
    steps: [
      { text: "(i) Common potential after charge neutralisation:", equations: ["V' = \\dfrac{|C_1 V_1 - C_2 V_2|}{C_1 + C_2} = \\dfrac{300\\text{ }\\mu\\text{C}}{50\\text{ }\\mu\\text{F}} = 6\\text{ V}"] },
      { text: "(ii) Electrostatic energy lost $\\Delta U = U_i - U_f$:", equations: ["\\Delta U = \\dfrac{C_1 C_2(V_1 + V_2)^2}{2(C_1 + C_2)} = \\dfrac{20 \\times 30 \\times 10^{-12} \\times (30 + 10)^2}{2 \\times 50 \\times 10^{-6}} = 9.6 \\times 10^{-3}\\text{ J}"] }
    ],
    finalLatex: "\\boxed{V' = 6\\text{ V}, \\qquad \\Delta U = 9.6 \\times 10^{-3}\\text{ J}}"
  }),
  makeQ({
    id: "Q_72",
    topicId: "TOPIC_11",
    archId: "ARCH_Q14",
    tier: "Tier 3: Strong",
    format: "3M_SA2",
    marks: 3,
    citation: "CBSE 2025 Set 55/2/1",
    title: "Switch Reconfiguration Between Series and Parallel Capacitor Branches",
    formulaIds: ["FORM_11_01", "FORM_11_02", "FORM_12_03"],
    derivIds: ["DERIV_13", "DERIV_15"],
    graphIds: ["GRAPH_09"],
    text: "A capacitor $C_1 = 4\\text{ }\\mu\\text{F}$ is charged by a $200\\text{ V}$ battery by closing switch $S_1$. Switch $S_1$ is then opened and switch $S_2$ is closed to connect $C_1$ across a series combination of two uncharged capacitors $C_2 = 3\\text{ }\\mu\\text{F}$ and $C_3 = 6\\text{ }\\mu\\text{F}$. Find the final charge on each capacitor.",
    cluePhrase: "connect C1 across a series combination of two uncharged capacitors C2 = 3 uF and C3 = 6 uF",
    clueAction: "Reduce $C_{23} = \\dfrac{3 \\times 6}{3+6} = 2\\text{ }\\mu\\text{F}$, find common voltage $V' = \\dfrac{C_1 V_1}{C_1 + C_{23}}$, and compute $Q_1'$ and $Q_{23}'$.",
    setup: ["Initial charge $Q_i = C_1 V_1 = 4 \\times 200 = 800\\text{ }\\mu\\text{C}$; series branch $C_{23} = 2\\text{ }\\mu\\text{F}$"],
    steps: [
      { text: "Find common potential $V'$ across $C_1 = 4\\text{ }\\mu\\text{F}$ and $C_{23} = 2\\text{ }\\mu\\text{F}$:", equations: ["V' = \\dfrac{800\\text{ }\\mu\\text{C}}{(4 + 2)\\text{ }\\mu\\text{F}} = \\dfrac{400}{3}\\text{ V} \\approx 133.3\\text{ V}"] },
      { text: "Find final charges on $C_1$ and on series capacitors $C_2, C_3$:", equations: ["Q_1' = C_1 V' = \\dfrac{1600}{3}\\text{ }\\mu\\text{C} \\approx 533.3\\text{ }\\mu\\text{C}, \\quad Q_2' = Q_3' = C_{23} V' = \\dfrac{800}{3}\\text{ }\\mu\\text{C} \\approx 266.7\\text{ }\\mu\\text{C}"] }
    ],
    finalLatex: "\\boxed{Q_1' = 533.3\\text{ }\\mu\\text{C}, \\qquad Q_2' = Q_3' = 266.7\\text{ }\\mu\\text{C}}"
  }),
  makeQ({
    id: "Q_73",
    topicId: "TOPIC_11",
    archId: "ARCH_Q15",
    tier: "Tier 3: Strong",
    format: "2M_SA1",
    marks: 2,
    citation: "CBSE Topper Archetype",
    title: "Effective Capacitance of N Interleaved Parallel Conducting Plates",
    formulaIds: ["FORM_11_02", "FORM_10_01"],
    derivIds: ["DERIV_10", "DERIV_13"],
    graphIds: ["GRAPH_10"],
    text: "$N$ identical flat metallic plates, each of surface area $A$, are arranged parallel to one another at equal separation $d$, with alternate plates connected together to terminals $P$ and $Q$. Show that the effective capacitance between $P$ and $Q$ is $C_{\\text{eq}} = \\dfrac{(N - 1)\\epsilon_0 A}{d}$.",
    cluePhrase: "N identical flat metallic plates... with alternate plates connected together",
    clueAction: "Count the dielectric gaps between the $N$ plates: $N$ plates enclose $(N - 1)$ parallel capacitors.",
    setup: ["Each adjacent pair of plates forms a capacitor $C_0 = \\dfrac{\\epsilon_0 A}{d}$ across voltage $V_{PQ}$"],
    steps: [
      { text: "$N$ parallel plates form $(N - 1)$ adjacent gaps, all connected in parallel across $P$ and $Q$:", equations: ["C_{\\text{eq}} = (N - 1)C_0 = \\dfrac{(N - 1)\\epsilon_0 A}{d}"] }
    ],
    finalLatex: "\\boxed{C_{\\text{eq}} = \\dfrac{(N - 1)\\epsilon_0 A}{d}}"
  }),
  makeQ({
    id: "Q_74",
    topicId: "TOPIC_11",
    archId: "ARCH_Q15",
    tier: "Tier 3: Strong",
    format: "3M_SA2",
    marks: 3,
    citation: "CBSE Topper Archetype",
    title: "Self-Similar Infinite Capacitor Ladder Network Reduction",
    formulaIds: ["FORM_11_01", "FORM_11_02"],
    derivIds: ["DERIV_13"],
    graphIds: ["GRAPH_09"],
    text: "An infinite ladder network is constructed from repeating L-sections of series capacitor $C_1 = 2\\text{ }\\mu\\text{F}$ and shunt (parallel) capacitor $C_2 = 1\\text{ }\\mu\\text{F}$. Find the equivalent capacitance $C_{\\text{eq}}$ of the infinite ladder.",
    cluePhrase: "infinite ladder network is constructed from repeating L-sections",
    clueAction: "Replace the infinite tail after the first section with $C_{\\text{eq}}$ in parallel with $C_2$, in series with $C_1$.",
    setup: ["Self-similarity equation: $C_{\\text{eq}} = \\dfrac{C_1(C_2 + C_{\\text{eq}})}{C_1 + C_2 + C_{\\text{eq}}}$"],
    steps: [
      { text: "Substitute $C_1 = 2\\text{ }\\mu\\text{F}$ and $C_2 = 1\\text{ }\\mu\\text{F}$ into the quadratic equation $C_{\\text{eq}}^2 + C_2 C_{\\text{eq}} - C_1 C_2 = 0$:", equations: ["C_{\\text{eq}}^2 + C_{\\text{eq}} - 2 = 0 \\implies (C_{\\text{eq}} + 2)(C_{\\text{eq}} - 1) = 0"] },
      { text: "Select the positive root:", equations: ["C_{\\text{eq}} = 1\\text{ }\\mu\\text{F}"] }
    ],
    finalLatex: "\\boxed{C_{\\text{eq}} = 1\\text{ }\\mu\\text{F}}"
  }),
  makeQ({
    id: "Q_75",
    topicId: "TOPIC_12",
    archId: "ARCH_Q18",
    tier: "Tier 3: Strong",
    format: "3M_SA2",
    marks: 3,
    citation: "CBSE 2025 Set 55/2/1",
    title: "Coalescence of N = 27 Identical Charged Spherical Mercury Drops (C, V, and U Scaling)",
    formulaIds: ["FORM_08_02", "FORM_12_01"],
    derivIds: ["DERIV_09", "DERIV_14"],
    graphIds: ["GRAPH_12"],
    text: "$27$ identical spherical drops of mercury, each of radius $r$, capacitance $c$, charge $q$, potential $v$, and electrostatic energy $u$, coalesce to form a single large spherical drop of radius $R$. Find the capacitance $C$, potential $V$, and stored electrostatic energy $U$ of the big drop in terms of $c, v, u$.",
    cluePhrase: "27 identical spherical drops of mercury... coalesce to form a single large spherical drop",
    clueAction: "Use volume conservation $R = N^{1/3}r = 3r$ and charge conservation $Q = 27q$ to scale $C = 3c, V = 9v, U = 243u$.",
    setup: ["Volume conservation: $\\dfrac{4}{3}\\pi R^3 = 27 \\times \\dfrac{4}{3}\\pi r^3 \\implies R = 27^{1/3}r = 3r$; Total charge $Q = 27q$"],
    steps: [
      { text: "1. Capacitance scales with radius ($C = 4\\pi\\epsilon_0 R \\propto R$):", equations: ["C = N^{1/3}c = 3c"] },
      { text: "2. Potential scales as $Q / C$:", equations: ["V = \\dfrac{Q}{C} = \\dfrac{27q}{3c} = 9\\left(\\dfrac{q}{c}\\right) = N^{2/3}v = 9v"] },
      { text: "3. Stored electrostatic energy scales as $\\dfrac{1}{2}QV$:", equations: ["U = \\dfrac{1}{2}QV = \\dfrac{1}{2}(27q)(9v) = 243\\left(\\dfrac{1}{2}qv\\right) = N^{5/3}u = 243u"] }
    ],
    finalLatex: "\\boxed{C = 3c, \\qquad V = 9v, \\qquad U = 243u \\quad (\\text{or } 9 \\times \\text{total initial energy } 27u)}"
  })
];
