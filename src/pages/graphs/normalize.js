// Normalizes Physics Graph Lab JSON data into a unified editorial schema.
// Primary schema: src/data/Boards/Physics/Graphs/electrostaticpotentialandcapicitance.json
// Also supports legacy chapter_graph_bank schema (e.g. electricfieldandcharges.json).

const PRIORITY_MAP = {
  MUST_DO_PARETO: {
    key: 'must',
    label: 'Must Do · Pareto',
    shortLabel: 'Must Do',
    tone: 'gold',
  },
  HIGH: {
    key: 'high',
    label: 'High Yield',
    shortLabel: 'High Yield',
    tone: 'accent',
  },
  MEDIUM: {
    key: 'med',
    label: 'Medium Priority',
    shortLabel: 'Medium',
    tone: 'sky',
  },
  LOW: {
    key: 'low',
    label: 'Good to Know',
    shortLabel: 'Low',
    tone: 'muted',
  },
};

const VARIATION_TYPE_META = {
  axis_flip_linearization: {
    label: 'Axis Flip & Linearization',
    shortLabel: 'Linearization / Axis Flip',
    tone: 'accent',
    badge: 'AXIS & LINEARIZATION',
  },
  two_curve_comparison: {
    label: 'Multi-Curve Comparison',
    shortLabel: 'Two-Curve Comparison',
    tone: 'sky',
    badge: 'CURVE COMPARISON',
  },
  polarity_or_medium_mutation: {
    label: 'Polarity / Parameter Mutation',
    shortLabel: 'Polarity & Medium Shift',
    tone: 'gold',
    badge: 'PARAMETER MUTATION',
  },
};

function parseStudentTier(rawTier) {
  const str = String(rawTier || 'Tier 1: Weak');
  if (/tier\s*1/i.test(str)) {
    return { level: 1, label: 'Core Foundation', raw: str, hint: 'Essential for every board student' };
  }
  if (/tier\s*2/i.test(str)) {
    return { level: 2, label: 'Conceptual Bridge', raw: str, hint: 'High-scoring conceptual distinction' };
  }
  return { level: 3, label: 'Advanced Mastery', raw: str, hint: 'Topper-level analytical edge' };
}

function cleanNoneEquations(arr) {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((s) => String(s || '').trim())
    .filter((s) => s && !/^(\\text\{\s*none\s*\}|none|n\/a|-)$/i.test(s));
}

function matchDiagramForVariation(variation, diagrams) {
  if (!Array.isArray(diagrams) || diagrams.length === 0) return null;
  const cond = String(variation?.condition || '').toLowerCase();
  const type = String(variation?.type || '').toLowerCase();

  // Score each diagram based on caption & type overlap
  let bestId = null;
  let bestScore = -1;

  diagrams.forEach((d) => {
    const cap = String(d.caption || '').toLowerCase();
    let score = 0;

    if (type.includes('axis_flip') || type.includes('linear')) {
      if (cap.includes('linearized') || cap.includes('axis-flipped') || cap.includes('1/r')) score += 4;
      if (cond.includes('y-axis') && cap.includes('y-axis')) score += 5;
    }
    if (type.includes('two_curve')) {
      if (cap.includes('two ') || cap.includes('comparison') || cap.includes('q_1 > q_2')) score += 4;
    }
    if (type.includes('polarity') || type.includes('medium')) {
      if (cap.includes('opposite') || cap.includes('negative') || cap.includes('quadrant iv') || cap.includes('angular') || cap.includes('cos')) {
        score += 5;
      }
    }

    // Shared tokens check
    if (cond.includes('1/r²') && (cap.includes('1/r^2') || cap.includes('1/r²'))) score += 3;
    if (cond.includes('cos') && cap.includes('cos')) score += 3;
    if (cond.includes('quadrant iv') && cap.includes('quadrant iv')) score += 4;
    if (cond.includes('y-axis') && cap.includes('y-axis')) score += 4;

    if (score > bestScore) {
      bestScore = score;
      bestId = d.id;
    }
  });

  return bestScore > 0 ? bestId : diagrams[0]?.id || null;
}

// Fallback SVG generator for legacy Chapter 1 graphs that lack inline SVGs
function buildLegacyFallbackSvg(graphId, title) {
  const id = String(graphId || '').toUpperCase();
  if (id.includes('GR-01')) {
    return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 320' role='img' aria-label='${title}'><defs><marker id='arrL1' viewBox='0 0 10 10' refX='8' refY='5' markerWidth='6' markerHeight='6' orient='auto-start-reverse'><path d='M 0,1 L 9,5 L 0,9 z' fill='#111827'/></marker></defs><line x1='80' y1='160' x2='510' y2='160' stroke='#111827' stroke-width='2' marker-end='url(#arrL1)'/><line x1='80' y1='290' x2='80' y2='30' stroke='#111827' stroke-width='2' marker-end='url(#arrL1)'/><path d='M 110,45 Q 155,130 240,148 T 485,157' fill='none' stroke='#111827' stroke-width='2.5'/><path d='M 110,275 Q 155,190 240,172 T 485,163' fill='none' stroke='#2563eb' stroke-width='2.5' stroke-dasharray='6,4'/><text x='58' y='165' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>O</text><text x='498' y='182' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>r</text><text x='48' y='42' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>+F</text><text x='48' y='285' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>−F</text><text x='250' y='118' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>Repulsive (q₁q₂ &gt; 0)</text><text x='250' y='210' font-family='sans-serif' font-size='13' font-weight='600' fill='#2563eb'>Attractive (q₁q₂ &lt; 0)</text></svg>`;
  }
  if (id.includes('GR-02')) {
    return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 320' role='img' aria-label='${title}'><defs><marker id='arrL2' viewBox='0 0 10 10' refX='8' refY='5' markerWidth='6' markerHeight='6' orient='auto-start-reverse'><path d='M 0,1 L 9,5 L 0,9 z' fill='#111827'/></marker></defs><line x1='80' y1='260' x2='510' y2='260' stroke='#111827' stroke-width='2' marker-end='url(#arrL2)'/><line x1='80' y1='260' x2='80' y2='30' stroke='#111827' stroke-width='2' marker-end='url(#arrL2)'/><line x1='200' y1='140' x2='200' y2='260' stroke='#9ca3af' stroke-width='1.5' stroke-dasharray='5,4'/><path d='M 110,60 Q 150,120 200,140 T 480,235' fill='none' stroke='#2563eb' stroke-width='2.5' stroke-dasharray='6,4'/><path d='M 135,38 Q 170,115 200,140 Q 250,242 480,254' fill='none' stroke='#111827' stroke-width='2.5'/><circle cx='200' cy='140' r='3.5' fill='#111827'/><text x='62' y='276' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>O</text><text x='500' y='282' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>r</text><text x='56' y='42' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>E</text><text x='150' y='58' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>Dipole E ∝ 1/r³</text><text x='330' y='190' font-family='sans-serif' font-size='13' font-weight='600' fill='#2563eb'>Point Charge E ∝ 1/r²</text></svg>`;
  }
  if (id.includes('GR-03')) {
    return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 320' role='img' aria-label='${title}'><defs><marker id='arrL3' viewBox='0 0 10 10' refX='8' refY='5' markerWidth='6' markerHeight='6' orient='auto-start-reverse'><path d='M 0,1 L 9,5 L 0,9 z' fill='#111827'/></marker></defs><line x1='80' y1='260' x2='510' y2='260' stroke='#111827' stroke-width='2' marker-end='url(#arrL3)'/><line x1='80' y1='260' x2='80' y2='30' stroke='#111827' stroke-width='2' marker-end='url(#arrL3)'/><path d='M 110,50 Q 175,180 480,248' fill='none' stroke='#111827' stroke-width='2.5'/><text x='62' y='276' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>O</text><text x='500' y='282' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>r</text><text x='56' y='42' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>E</text><text x='230' y='135' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>E = λ / (2πε₀r) ∝ 1/r</text></svg>`;
  }
  if (id.includes('GR-04')) {
    return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 320' role='img' aria-label='${title}'><defs><marker id='arrL4' viewBox='0 0 10 10' refX='8' refY='5' markerWidth='6' markerHeight='6' orient='auto-start-reverse'><path d='M 0,1 L 9,5 L 0,9 z' fill='#111827'/></marker></defs><line x1='80' y1='260' x2='510' y2='260' stroke='#111827' stroke-width='2' marker-end='url(#arrL4)'/><line x1='80' y1='260' x2='80' y2='30' stroke='#111827' stroke-width='2' marker-end='url(#arrL4)'/><line x1='80' y1='120' x2='480' y2='120' stroke='#111827' stroke-width='2.5'/><text x='62' y='276' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>O</text><text x='500' y='282' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>r</text><text x='56' y='42' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>E</text><text x='32' y='125' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>σ/2ε₀</text><text x='240' y='105' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>E = σ / (2ε₀) (Constant)</text></svg>`;
  }
  return `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 560 320' role='img' aria-label='${title}'><defs><marker id='arrL5' viewBox='0 0 10 10' refX='8' refY='5' markerWidth='6' markerHeight='6' orient='auto-start-reverse'><path d='M 0,1 L 9,5 L 0,9 z' fill='#111827'/></marker></defs><line x1='80' y1='260' x2='510' y2='260' stroke='#111827' stroke-width='2' marker-end='url(#arrL5)'/><line x1='80' y1='260' x2='80' y2='30' stroke='#111827' stroke-width='2' marker-end='url(#arrL5)'/><line x1='80' y1='260' x2='220' y2='260' stroke='#111827' stroke-width='3.5'/><line x1='220' y1='70' x2='220' y2='260' stroke='#9ca3af' stroke-width='1.5' stroke-dasharray='5,4'/><path d='M 220,70 Q 275,195 480,248' fill='none' stroke='#111827' stroke-width='2.5'/><circle cx='220' cy='70' r='3.5' fill='#111827'/><text x='62' y='276' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>O</text><text x='500' y='282' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>r</text><text x='56' y='42' font-family='sans-serif' font-size='14' font-weight='600' fill='#111827'>E</text><text x='205' y='280' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>r = R</text><text x='115' y='245' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>E_in = 0</text><text x='285' y='145' font-family='sans-serif' font-size='13' font-weight='600' fill='#111827'>E_out ∝ 1/r²</text></svg>`;
}

function normalizeCanonicalGraph(g, idx, chapterMeta, batchMeta) {
  const priorityRaw = String(g.priority || 'HIGH').toUpperCase();
  const priorityMeta = PRIORITY_MAP[priorityRaw] || PRIORITY_MAP.HIGH;
  const tierMeta = parseStudentTier(g.student_tier);

  const markingScheme = Array.isArray(g.marking_scheme)
    ? g.marking_scheme.map((m, mIdx) => ({
        step: mIdx + 1,
        checkpoint: String(m.checkpoint || '').trim(),
        marks: Number(m.marks) || 0.5,
        atElements: Array.isArray(m.at_elements) ? m.at_elements : [],
      }))
    : [];

  const totalMarks =
    markingScheme.reduce((sum, item) => sum + (Number(item.marks) || 0), 0) || 2;

  const rawDiagrams = Array.isArray(g.diagrams) ? g.diagrams : [];
  let variationCounter = 0;
  const diagrams = rawDiagrams.map((d, dIdx) => {
    const isMain = d.type === 'main' || dIdx === 0;
    if (!isMain) variationCounter += 1;
    return {
      id: d.diagram_id || `DIAG_${idx + 1}_${dIdx + 1}`,
      type: isMain ? 'main' : 'variation',
      label: isMain ? 'Main Board Plot' : `Variation Plot ${variationCounter}`,
      shortLabel: isMain ? 'Main Plot' : `Var Plot ${variationCounter}`,
      caption: String(d.caption || '').trim(),
      svg: String(d.svg || '').trim(),
      requiredLabels: Array.isArray(d.required_labels_drawn)
        ? d.required_labels_drawn
        : [],
    };
  });

  const anatomyRaw = g.anatomy || {};
  const slopeEqs = cleanNoneEquations(anatomyRaw.slope?.equations);
  const areaEqs = cleanNoneEquations(anatomyRaw.area?.equations);

  const anatomy = {
    governingEquations: cleanNoneEquations(anatomyRaw.governing_equations),
    xAxis: {
      variable: String(anatomyRaw.x_axis?.variable || 'Independent variable').trim(),
      symbol: String(anatomyRaw.x_axis?.symbol || 'x').trim(),
      unit: String(anatomyRaw.x_axis?.unit || '').trim(),
      landmarks: Array.isArray(anatomyRaw.x_axis?.landmarks)
        ? anatomyRaw.x_axis.landmarks
        : [],
    },
    yAxis: {
      variable: String(anatomyRaw.y_axis?.variable || 'Dependent variable').trim(),
      symbol: String(anatomyRaw.y_axis?.symbol || 'y').trim(),
      unit: String(anatomyRaw.y_axis?.unit || '').trim(),
      landmarks: Array.isArray(anatomyRaw.y_axis?.landmarks)
        ? anatomyRaw.y_axis.landmarks
        : [],
    },
    quadrants: String(anatomyRaw.quadrants || '').trim(),
    curveShape: String(anatomyRaw.curve_shape || '').trim(),
    keyCoordinates: Array.isArray(anatomyRaw.key_coordinates)
      ? anatomyRaw.key_coordinates.map((c) => String(c || '').trim()).filter(Boolean)
      : [],
    slope: {
      equations: slopeEqs,
      meaning: String(anatomyRaw.slope?.meaning || '').trim(),
      hasEquation: slopeEqs.length > 0,
    },
    area: {
      equations: areaEqs,
      meaning: String(anatomyRaw.area?.meaning || '').trim(),
      hasEquation: areaEqs.length > 0,
    },
  };

  const boardVariations = Array.isArray(g.board_variations)
    ? g.board_variations.map((v, vIdx) => {
        const typeKey = String(v.type || '').trim();
        const meta = VARIATION_TYPE_META[typeKey] || {
          label: typeKey.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()) || `Variation ${vIdx + 1}`,
          shortLabel: `Variation ${vIdx + 1}`,
          tone: vIdx === 0 ? 'accent' : vIdx === 1 ? 'sky' : 'gold',
          badge: `VARIATION 0${vIdx + 1}`,
        };
        return {
          id: v.variation_id || `VAR_${vIdx + 1}`,
          index: vIdx + 1,
          type: typeKey,
          typeLabel: meta.label,
          shortTitle: meta.shortLabel,
          badge: meta.badge,
          tone: meta.tone,
          condition: String(v.condition || '').trim(),
          equations: cleanNoneEquations(v.equations),
          howToSolve: String(v.how_to_solve || '').trim(),
          linkedDiagramId: matchDiagramForVariation(v, diagrams),
        };
      })
    : [];

  const commonMistakes = Array.isArray(g.common_mistakes)
    ? g.common_mistakes.map((m) => ({
        mistake: String(m.mistake || '').trim(),
        marksLostAt: String(m.marks_lost_at || 'diagram').trim(),
        correctPractice: String(m.correct_practice || '').trim(),
      }))
    : [];

  const linkedQuestions = Array.isArray(g.exam_extras?.linked_questions)
    ? g.exam_extras.linked_questions.map((q, qIdx) => ({
        id: `LQ_${idx + 1}_${qIdx + 1}`,
        question: String(q.question || '').trim(),
        answer: String(q.answer || '').trim(),
      }))
    : [];

  const numericalTrap = g.exam_extras?.numerical_trap?.pattern
    ? {
        pattern: String(g.exam_extras.numerical_trap.pattern || '').trim(),
        keyStep: String(g.exam_extras.numerical_trap.key_step || '').trim(),
      }
    : null;

  return {
    id: g.graph_id || `GRAPH_0${idx + 1}`,
    number: idx + 1,
    chapterId: g.chapter_id || `CH_0${chapterMeta?.number || 2}`,
    chapterTitle: g.chapter || chapterMeta?.title || 'Physics',
    title: String(g.title || `Graph ${idx + 1}`).trim(),
    priority: priorityRaw,
    priorityMeta,
    studentTier: g.student_tier || 'Tier 1: Weak',
    tierMeta,
    marks: totalMarks,
    systemLinks: {
      topicIds: g.system_links?.topic_ids || [],
      formulaIds: g.system_links?.formula_ids || [],
      linkedDerivIds: g.system_links?.linked_deriv_ids || [],
      linkedArchQids: g.system_links?.linked_arch_qids || [],
      linkedQuestionIds: g.system_links?.linked_question_ids || [],
    },
    citations: Array.isArray(g.pyq_and_ncert_citations)
      ? g.pyq_and_ncert_citations
      : [],
    howAsked: Array.isArray(g.how_asked)
      ? g.how_asked.map((q) => ({
          question: String(q.question || '').trim(),
          type: String(q.type || 'plot').toLowerCase(),
          source: String(q.source || 'CBSE').toUpperCase(),
        }))
      : [],
    triggerKeywords: Array.isArray(g.trigger_keywords) ? g.trigger_keywords : [],
    markingScheme,
    anatomy,
    diagrams,
    boardVariations,
    commonMistakes,
    examExtras: {
      numericalTrap,
      linkedQuestions,
    },
    verification: g.verification || null,
    batch: batchMeta || null,
  };
}

// Normalizes legacy chapter_graph_bank items (e.g. electricfieldandcharges.json) into the canonical shape
function normalizeLegacyGraph(g, idx, chapterMeta) {
  const checkpoints = Array.isArray(g.non_negotiable_visual_checkpoints)
    ? g.non_negotiable_visual_checkpoints
    : [];

  const markingScheme = checkpoints.slice(0, 4).map((cp, cIdx) => ({
    step: cIdx + 1,
    checkpoint: String(cp).trim(),
    marks: 0.5,
    atElements: ['curve_shape', 'axes_labels'],
  }));

  const axisTransforms = Array.isArray(g.axis_transformations) ? g.axis_transformations : [];
  const mutations = Array.isArray(g.constraint_and_medium_mutations)
    ? g.constraint_and_medium_mutations
    : [];

  const boardVariations = [
    ...axisTransforms.map((t, tIdx) => ({
      id: `VAR_AXIS_${tIdx + 1}`,
      index: tIdx + 1,
      type: 'axis_flip_linearization',
      typeLabel: 'Axis Transformation & Linearization',
      shortTitle: t.new_axes || `Axis Transform ${tIdx + 1}`,
      badge: 'AXIS TRANSFORMATION',
      tone: 'accent',
      condition: `Plot ${t.new_axes || 'transformed axes'}: ${t.resulting_shape || ''}`,
      equations: t.slope_interpretation ? [t.slope_interpretation] : [],
      howToSolve: `${t.resulting_shape || ''} ${t.slope_interpretation || ''}`.trim(),
      linkedDiagramId: `${g.graph_id || `GRAPH_${idx + 1}`}_MAIN`,
    })),
    ...mutations.map((m, mIdx) => ({
      id: `VAR_MUT_${mIdx + 1}`,
      index: axisTransforms.length + mIdx + 1,
      type: 'polarity_or_medium_mutation',
      typeLabel: 'Parameter & Medium Mutation',
      shortTitle: `Mutation ${mIdx + 1}`,
      badge: 'MEDIUM / CONSTRAINT MUTATION',
      tone: 'gold',
      condition: String(m.mutation || '').trim(),
      equations: [],
      howToSolve: String(m.visual_shift || '').trim(),
      linkedDiagramId: `${g.graph_id || `GRAPH_${idx + 1}`}_MAIN`,
    })),
  ];

  const traps = Array.isArray(g.examiner_deduction_traps) ? g.examiner_deduction_traps : [];
  const commonMistakes = traps.map((trap) => ({
    mistake: String(trap).trim(),
    marksLostAt: 'diagram',
    correctPractice: g.topper_execution_logic || 'Verify axes labels, asymptotes, and transition boundaries carefully.',
  }));

  const mainDiagramId = `${g.graph_id || `GRAPH_${idx + 1}`}_MAIN`;
  const diagrams = [
    {
      id: mainDiagramId,
      type: 'main',
      label: 'Main Board Plot',
      shortLabel: 'Main Plot',
      caption: `${g.title} (${g.ncert_reference_section || 'NCERT Reference'})`,
      svg: buildLegacyFallbackSvg(g.graph_id, g.title),
      requiredLabels: ['O', 'r', 'Axis Labels', 'Curve Shape'],
    },
  ];

  return {
    id: g.graph_id || `GRAPH_0${idx + 1}`,
    number: idx + 1,
    chapterId: `CH_0${chapterMeta?.number || 1}`,
    chapterTitle: chapterMeta?.title || 'Electric Charges and Fields',
    title: String(g.title || `Graph ${idx + 1}`).trim(),
    priority: idx < 2 ? 'MUST_DO_PARETO' : 'HIGH',
    priorityMeta: idx < 2 ? PRIORITY_MAP.MUST_DO_PARETO : PRIORITY_MAP.HIGH,
    studentTier: idx < 2 ? 'Tier 1: Weak' : 'Tier 2: Moderate',
    tierMeta: parseStudentTier(idx < 2 ? 'Tier 1: Weak' : 'Tier 2: Moderate'),
    marks: markingScheme.reduce((s, m) => s + m.marks, 0) || 2,
    systemLinks: {
      topicIds: [],
      formulaIds: [],
      linkedDerivIds: [],
      linkedArchQids: [],
      linkedQuestionIds: [],
    },
    citations: g.ncert_reference_section ? [`NCERT ${g.ncert_reference_section}`] : [],
    howAsked: [
      {
        question: `Plot and analyze the graph for ${g.title}, highlighting key visual checkpoints and slope significance.`,
        type: 'plot',
        source: 'NCERT / CBSE',
      },
    ],
    triggerKeywords: [
      g.base_axis_definition?.x_axis,
      g.base_axis_definition?.y_axis,
      g.ncert_reference_section,
    ].filter(Boolean),
    markingScheme,
    anatomy: {
      governingEquations: Array.isArray(g.base_governing_equations)
        ? g.base_governing_equations
        : [],
      xAxis: {
        variable: g.base_axis_definition?.x_axis || 'Distance r',
        symbol: 'r',
        unit: '\\text{m}',
        landmarks: ['O'],
      },
      yAxis: {
        variable: g.base_axis_definition?.y_axis || 'Field / Force',
        symbol: 'E, F',
        unit: '\\text{N/C or N}',
        landmarks: [],
      },
      quadrants: checkpoints[0] || 'Plotted in Quadrant I for magnitude vs distance.',
      curveShape: checkpoints[1] || g.topper_execution_logic || '',
      keyCoordinates: checkpoints,
      slope: {
        equations: axisTransforms[0]?.slope_interpretation
          ? [axisTransforms[0].slope_interpretation]
          : [],
        meaning: axisTransforms[0]?.slope_interpretation || 'Slope encodes the physical proportionality constant.',
        hasEquation: Boolean(axisTransforms[0]?.slope_interpretation),
      },
      area: {
        equations: [],
        meaning: 'Area under this curve is not directly tested in standard board questions.',
        hasEquation: false,
      },
    },
    diagrams,
    boardVariations,
    commonMistakes,
    examExtras: {
      numericalTrap: g.topper_execution_logic
        ? {
            pattern: traps[0] || 'Examiners test whether you can distinguish between inverse-square and linearized plots.',
            keyStep: g.topper_execution_logic,
          }
        : null,
      linkedQuestions: [],
    },
    verification: null,
    batch: null,
  };
}

export function normalizeGraphsData(rawData, chapterMeta) {
  if (!rawData) return { graphs: [], batch: null };

  // 1. Canonical object { batch, graphs }
  if (!Array.isArray(rawData) && typeof rawData === 'object' && Array.isArray(rawData.graphs)) {
    const batch = rawData.batch
      ? {
          batchNumber: rawData.batch.batch_number,
          graphIds: rawData.batch.graph_ids || [],
          isFinalBatch: Boolean(rawData.batch.is_final_batch),
          nextGraphId: rawData.batch.next_graph_id || null,
        }
      : null;
    const graphs = rawData.graphs.map((g, idx) =>
      normalizeCanonicalGraph(g, idx, chapterMeta, batch)
    );
    return { graphs, batch };
  }

  // 2. Array of batch objects [ { batch, graphs }, ... ]
  if (Array.isArray(rawData) && rawData.length > 0) {
    if (rawData.some((item) => Array.isArray(item?.graphs))) {
      const allRawGraphs = [];
      let lastBatch = null;
      rawData.forEach((item) => {
        if (item?.batch) {
          lastBatch = {
            batchNumber: item.batch.batch_number,
            graphIds: item.batch.graph_ids || [],
            isFinalBatch: Boolean(item.batch.is_final_batch),
            nextGraphId: item.batch.next_graph_id || null,
          };
        }
        if (Array.isArray(item?.graphs)) {
          allRawGraphs.push(...item.graphs);
        }
      });
      const graphs = allRawGraphs.map((g, idx) =>
        normalizeCanonicalGraph(g, idx, chapterMeta, lastBatch)
      );
      return { graphs, batch: lastBatch };
    }

    // 3. Array of direct canonical graph objects [ { graph_id, anatomy, diagrams, ... } ]
    if (rawData[0]?.graph_id && rawData[0]?.anatomy) {
      const graphs = rawData.map((g, idx) =>
        normalizeCanonicalGraph(g, idx, chapterMeta, null)
      );
      return { graphs, batch: null };
    }

    // 4. Legacy chapter_graph_bank format [ { chapter_graph_bank: { graphs: [...] } } ]
    const bankItem = rawData.find((item) => Array.isArray(item?.chapter_graph_bank?.graphs));
    if (bankItem) {
      const legacyGraphs = bankItem.chapter_graph_bank.graphs;
      const graphs = legacyGraphs.map((g, idx) =>
        normalizeLegacyGraph(g, idx, chapterMeta)
      );
      return { graphs, batch: null };
    }
  }

  return { graphs: [], batch: null };
}
