/**
 * Normalizes Physics Schema 3-level JSON ([level_1_weak, level_2_moderate, level_3_topper, quick_revision])
 * into calm, atomic guided modules where students see one crisp card at a time and never feel lost.
 */

export const PHYSICS_TIER_PROFILES = {
  weak: {
    id: 'weak',
    levelNum: 1,
    name: 'Level 1 · Foundation',
    shortName: 'Level 1',
    tagline: 'Safe 45/70 Board Floor',
    description:
      'Start stress-free with unit rescue tricks, plain-English concepts, core formulas one card at a time, 5 must-know derivations, and key graphs.',
    nextTier: 'moderate',
    nextLabel: 'Level 2 · Board-Ready',
  },
  moderate: {
    id: 'moderate',
    levelNum: 2,
    name: 'Level 2 · Board-Ready',
    shortName: 'Level 2',
    tagline: '60+/70 Exam Precision',
    description:
      'Stop losing half marks. Learn when to pick which formula, write crisp CBSE "Give Reason" value points, and tackle 4-mark case studies.',
    nextTier: 'topper',
    nextLabel: 'Level 3 · Topper Edge',
  },
  topper: {
    id: 'topper',
    levelNum: 3,
    name: 'Level 3 · Topper Edge',
    shortName: 'Level 3',
    tagline: '70/70 Mastery & Traps',
    description:
      'Master sign-convention landmines, NCERT hidden examiner lines, ratio/scaling twists, and multi-graph conversions.',
    nextTier: null,
    nextLabel: null,
  },
};

export function isPhysicsV2Data(content) {
  return (
    Array.isArray(content) &&
    content.some((b) => Boolean(b?.level_1_weak || b?.level_2_moderate || b?.level_3_topper))
  );
}

export function normalizePhysicsV2(rawContent, chapterId = 'electric-charges') {
  if (!isPhysicsV2Data(rawContent)) return null;

  let meta = {
    chapter_id: chapterId,
    chapter_title: 'Physics Chapter',
    syllabus_year: '2026-27',
  };
  let level1 = null;
  let level2 = null;
  let level3 = null;
  let quickRevision = null;

  for (const batch of rawContent) {
    if (batch?.meta?.chapter_title) meta = { ...meta, ...batch.meta };
    if (batch?.level_1_weak) level1 = batch.level_1_weak;
    if (batch?.level_2_moderate) level2 = batch.level_2_moderate;
    if (batch?.level_3_topper) level3 = batch.level_3_topper;
    if (batch?.quick_revision) quickRevision = batch.quick_revision;
  }

  // Global lookup registries so students can peek at any formula or diagram inline without leaving their step
  const formulaMap = {};
  const registerFormulas = (list, levelNum) => {
    (list || []).forEach((f) => {
      if (f?.id) formulaMap[f.id] = { ...f, levelNum };
    });
  };
  registerFormulas(level1?.survival_formula_card, 1);
  registerFormulas(level2?.formula_cards, 2);
  registerFormulas(level3?.formula_cards, 3);

  const diagramMap = {};
  const registerDiagrams = (list, levelNum) => {
    (list || []).forEach((d) => {
      if (d?.id) diagramMap[d.id] = { ...d, levelNum };
    });
  };
  registerDiagrams(level1?.diagram_refs, 1);
  registerDiagrams(level2?.diagram_refs, 2);
  registerDiagrams(level3?.diagram_refs, 3);

  const graphMap = {};
  const registerGraphs = (list, levelNum) => {
    (list || []).forEach((g) => {
      if (g?.id) graphMap[g.id] = { ...g, levelNum };
    });
  };
  registerGraphs(level1?.graphs, 1);
  registerGraphs(level2?.graphs, 2);
  registerGraphs(level3?.graphs, 3);

  const exampleMap = {};
  const registerExamples = (list, levelNum) => {
    (list || []).forEach((ex) => {
      const id = ex?.id || ex?.archetype_id;
      if (id) exampleMap[id] = { ...ex, id, levelNum };
    });
  };
  registerExamples(level1?.worked_examples, 1);
  registerExamples(level2?.worked_examples, 2);
  registerExamples(level3?.worked_examples, 3);

  return {
    chapterId,
    unitId: meta.chapter_id || chapterId,
    meta,
    level1,
    level2,
    level3,
    quickRevision,
    formulaMap,
    diagramMap,
    graphMap,
    exampleMap,
  };
}

/**
 * Builds bite-sized atomic steps for a chosen tier ('weak' | 'moderate' | 'topper').
 * Focus rule: Each step shows ONLY ONE concise unit (1 concept, 1 derivation, 1 graph, 1 worked example,
 * or 1 small interactive deck) so students never stare at a wall of 20 items.
 */
export function buildPhysicsModulesForTier(data, tierId = 'weak') {
  if (!data) return { modules: [], flatCards: [] };

  const modules = [];
  const flatCards = [];

  const pushModule = (mod) => {
    if (!mod.cards || mod.cards.length === 0) return;
    const startIdx = flatCards.length;
    const cardsWithIndex = mod.cards.map((card, localIdx) => {
      const enriched = {
        ...card,
        globalIndex: flatCards.length,
        moduleId: mod.id,
        moduleTitle: mod.title,
        moduleLevel: mod.levelNum,
        localIndex: localIdx,
        localTotal: mod.cards.length,
      };
      flatCards.push(enriched);
      return enriched;
    });
    modules.push({
      ...mod,
      startIdx,
      endIdx: flatCards.length - 1,
      cards: cardsWithIndex,
    });
  };

  if (tierId === 'weak' && data.level1) {
    const l1 = data.level1;

    // 1. Unit & Given Rescue (calm entry point)
    const rescueCards = [];
    if (l1.unit_math_survival_strip) {
      rescueCards.push({
        id: 'l1-unit-strip',
        kind: 'survival_strip',
        title: 'Unit & Constant Cheat Strip',
        subtitle: 'Quick 30-second check before touching formulas',
        strip: l1.unit_math_survival_strip,
      });
    }
    const decoderCues = l1.question_decoder || l1.step_0_given_finder || [];
    if (Array.isArray(decoderCues) && decoderCues.length > 0) {
      rescueCards.push({
        id: 'l1-given-finder',
        kind: 'given_finder',
        title: 'Question Decoder → First Move',
        subtitle: `Spot these ${decoderCues.length} cues in exam questions to know what to do instantly`,
        cues: decoderCues,
      });
    }
    pushModule({
      id: 'l1-rescue',
      levelNum: 1,
      title: 'Quick Math & Given Rescue',
      shortTitle: 'Math Rescue',
      cards: rescueCards,
    });

    // 2. Core Concepts (1 concept per card)
    pushModule({
      id: 'l1-concepts',
      levelNum: 1,
      title: 'Core Concepts',
      shortTitle: 'Concepts',
      cards: (l1.concepts || []).map((c, idx) => ({
        id: `l1-concept-${c.id || idx}`,
        kind: 'concept',
        title: c.heading,
        subtitle: `Concept ${idx + 1} of ${(l1.concepts || []).length}`,
        concept: c,
      })),
    });

    // 3. Survival Formula Deck (Interactive 1-card deck + compact browse toggle, never an overwhelming 18-row dump)
    if (Array.isArray(l1.survival_formula_card) && l1.survival_formula_card.length > 0) {
      pushModule({
        id: 'l1-formulas',
        levelNum: 1,
        title: 'Must-Pass Formula Deck',
        shortTitle: 'Formulas',
        cards: [
          {
            id: 'l1-formula-deck',
            kind: 'formula_deck',
            title: 'Essential Board Formulas',
            subtitle: `${l1.survival_formula_card.length} formulas · Flip one card at a time`,
            formulas: l1.survival_formula_card,
          },
        ],
      });
    }

    // 4. Derivations (1 derivation per card, step-by-step revealer)
    pushModule({
      id: 'l1-derivations',
      levelNum: 1,
      title: 'Core Derivations',
      shortTitle: 'Derivations',
      cards: (l1.derivations || []).map((d, idx) => ({
        id: `l1-deriv-${d.id || idx}`,
        kind: 'derivation',
        title: d.title,
        subtitle: `Derivation ${idx + 1} of ${(l1.derivations || []).length} · ${d.cbse_marks || 3} Marks`,
        derivation: d,
      })),
    });

    // 5. Key Graphs (1 graph per card)
    pushModule({
      id: 'l1-graphs',
      levelNum: 1,
      title: 'Graphs & Visuals',
      shortTitle: 'Graphs',
      cards: (l1.graphs || []).map((g, idx) => ({
        id: `l1-graph-${g.id || idx}`,
        kind: 'graph',
        title: g.title,
        subtitle: `Graph ${idx + 1} of ${(l1.graphs || []).length}`,
        graph: g,
      })),
    });

    if (Array.isArray(l1.diagram_refs) && l1.diagram_refs.length > 0) {
      pushModule({
        id: 'l1-diagrams',
        levelNum: 1,
        title: 'Diagram Reference Gallery',
        shortTitle: 'Diagrams',
        cards: [
          {
            id: 'l1-diagram-gallery',
            kind: 'diagram_gallery',
            title: 'CBSE Diagram Blueprint Gallery',
            subtitle: `${l1.diagram_refs.length} figures · Drawing rules & visual checks`,
            diagrams: l1.diagram_refs,
          },
        ],
      });
    }

    // 6. Worked Examples (1 example per card)
    pushModule({
      id: 'l1-examples',
      levelNum: 1,
      title: 'Worked Examples',
      shortTitle: 'Examples',
      cards: (l1.worked_examples || []).map((ex, idx) => ({
        id: `l1-ex-${ex.archetype_id || idx}`,
        kind: 'worked_example',
        title: ex.title,
        subtitle: `Example ${idx + 1} of ${(l1.worked_examples || []).length} · ${ex.cbse_marks || 2} Marks`,
        example: ex,
      })),
    });
  }

  if (tierId === 'moderate' && data.level2) {
    const l2 = data.level2;

    pushModule({
      id: 'l2-concepts',
      levelNum: 2,
      title: 'Board-Depth Concepts',
      shortTitle: 'Concepts',
      cards: (l2.concepts || []).map((c, idx) => ({
        id: `l2-concept-${c.id || idx}`,
        kind: 'concept',
        title: c.heading,
        subtitle: `Level 2 Concept ${idx + 1} of ${(l2.concepts || []).length}`,
        concept: c,
      })),
    });

    if (Array.isArray(l2.formula_cards) && l2.formula_cards.length > 0) {
      pushModule({
        id: 'l2-formulas',
        levelNum: 2,
        title: 'Standard Formulas',
        shortTitle: 'Formulas',
        cards: [
          {
            id: 'l2-formula-deck',
            kind: 'formula_deck',
            title: 'Level 2 Exam Formulas',
            subtitle: `${l2.formula_cards.length} additional formulas`,
            formulas: l2.formula_cards,
          },
        ],
      });
    }

    if (Array.isArray(l2.formula_decision_tree) && l2.formula_decision_tree.length > 0) {
      pushModule({
        id: 'l2-decisions',
        levelNum: 2,
        title: 'Formula Pick Rules',
        shortTitle: 'Decision Tree',
        cards: l2.formula_decision_tree.map((item, idx) => ({
          id: `l2-decision-${item.id || idx}`,
          kind: 'decision_pair',
          title: item.situation_title || item.confusable_pair,
          subtitle: `Decision Guide ${idx + 1} of ${l2.formula_decision_tree.length}`,
          decision: item,
        })),
      });
    }

    if (Array.isArray(l2.give_reason_pairs) && l2.give_reason_pairs.length > 0) {
      pushModule({
        id: 'l2-reasons',
        levelNum: 2,
        title: 'CBSE Give-Reason Answers',
        shortTitle: 'Give Reason',
        cards: l2.give_reason_pairs.map((pair, idx) => ({
          id: `l2-reason-${pair.id || idx}`,
          kind: 'give_reason',
          title: `Board Reasoning #${idx + 1}`,
          subtitle: `${idx + 1} of ${l2.give_reason_pairs.length} · Value-Point Answers`,
          pair,
        })),
      });
    }

    if (Array.isArray(l2.derivations) && l2.derivations.length > 0) {
      pushModule({
        id: 'l2-derivations',
        levelNum: 2,
        title: 'Board Derivations',
        shortTitle: 'Derivations',
        cards: l2.derivations.map((d, idx) => ({
          id: `l2-deriv-${d.id || idx}`,
          kind: 'derivation',
          title: d.title,
          subtitle: `Derivation ${idx + 1} of ${l2.derivations.length} · ${d.cbse_marks || 3} Marks`,
          derivation: d,
        })),
      });
    }

    if (Array.isArray(l2.graphs) && l2.graphs.length > 0) {
      pushModule({
        id: 'l2-graphs',
        levelNum: 2,
        title: 'Medium & Dipole Graphs',
        shortTitle: 'Graphs',
        cards: l2.graphs.map((g, idx) => ({
          id: `l2-graph-${g.id || idx}`,
          kind: 'graph',
          title: g.title,
          subtitle: `Graph ${idx + 1} of ${l2.graphs.length}`,
          graph: g,
        })),
      });
    }

    if (Array.isArray(l2.diagram_refs) && l2.diagram_refs.length > 0) {
      pushModule({
        id: 'l2-diagrams',
        levelNum: 2,
        title: 'Level 2 Diagrams',
        shortTitle: 'Diagrams',
        cards: [
          {
            id: 'l2-diagram-gallery',
            kind: 'diagram_gallery',
            title: 'Level 2 Diagram Gallery',
            subtitle: `${l2.diagram_refs.length} figures · Visual rules`,
            diagrams: l2.diagram_refs,
          },
        ],
      });
    }

    if (Array.isArray(l2.case_study_blueprints) && l2.case_study_blueprints.length > 0) {
      pushModule({
        id: 'l2-cases',
        levelNum: 2,
        title: 'Case-Study Blueprints',
        shortTitle: 'Case Studies',
        cards: l2.case_study_blueprints.map((cs, idx) => ({
          id: `l2-cs-${cs.id || idx}`,
          kind: 'case_blueprint',
          title: cs.theme_title,
          subtitle: `Case Theme ${idx + 1} of ${l2.case_study_blueprints.length}`,
          blueprint: cs,
        })),
      });
    }

    if (Array.isArray(l2.worked_examples) && l2.worked_examples.length > 0) {
      pushModule({
        id: 'l2-examples',
        levelNum: 2,
        title: 'Standard Numericals',
        shortTitle: 'Examples',
        cards: l2.worked_examples.map((ex, idx) => ({
          id: `l2-ex-${ex.archetype_id || idx}`,
          kind: 'worked_example',
          title: ex.title,
          subtitle: `Example ${idx + 1} of ${l2.worked_examples.length} · ${ex.cbse_marks || 3} Marks`,
          example: ex,
        })),
      });
    }
  }

  if (tierId === 'topper' && data.level3) {
    const l3 = data.level3;

    if (Array.isArray(l3.sign_convention_landmines) && l3.sign_convention_landmines.length > 0) {
      pushModule({
        id: 'l3-landmines',
        levelNum: 3,
        title: 'Sign & Trap Landmines',
        shortTitle: 'Landmines',
        cards: l3.sign_convention_landmines.map((lm, idx) => ({
          id: `l3-lm-${lm.id || idx}`,
          kind: 'landmine',
          title: lm.title || lm.topic,
          subtitle: `Trap Check ${idx + 1} of ${l3.sign_convention_landmines.length}`,
          landmine: lm,
        })),
      });
    }

    if (Array.isArray(l3.hidden_ncert_goldmines) && l3.hidden_ncert_goldmines.length > 0) {
      pushModule({
        id: 'l3-goldmines',
        levelNum: 3,
        title: 'Hidden NCERT Lines',
        shortTitle: 'NCERT Gold',
        cards: l3.hidden_ncert_goldmines.map((gm, idx) => ({
          id: `l3-gm-${gm.id || idx}`,
          kind: 'goldmine',
          title: gm.source_location || `NCERT Insight #${idx + 1}`,
          subtitle: `Insight ${idx + 1} of ${l3.hidden_ncert_goldmines.length}`,
          goldmine: gm,
        })),
      });
    }

    if (Array.isArray(l3.parameter_scaling_twists) && l3.parameter_scaling_twists.length > 0) {
      pushModule({
        id: 'l3-scaling',
        levelNum: 3,
        title: 'Ratio & Scaling Twists',
        shortTitle: 'Scaling',
        cards: l3.parameter_scaling_twists.map((sc, idx) => ({
          id: `l3-sc-${sc.id || idx}`,
          kind: 'scaling',
          title: `Scaling Challenge #${idx + 1}`,
          subtitle: `${idx + 1} of ${l3.parameter_scaling_twists.length}`,
          scaling: sc,
        })),
      });
    }

    if (Array.isArray(l3.graph_conversions) && l3.graph_conversions.length > 0) {
      pushModule({
        id: 'l3-graph-conv',
        levelNum: 3,
        title: 'Graph Transformations',
        shortTitle: 'Conversions',
        cards: l3.graph_conversions.map((gc, idx) => ({
          id: `l3-gc-${gc.id || idx}`,
          kind: 'graph_conversion',
          title: gc.conversion_title,
          subtitle: `Graph Rule ${idx + 1} of ${l3.graph_conversions.length}`,
          conversion: gc,
        })),
      });
    }

    if (Array.isArray(l3.derivations) && l3.derivations.length > 0) {
      pushModule({
        id: 'l3-derivations',
        levelNum: 3,
        title: 'Advanced Derivation',
        shortTitle: 'Derivations',
        cards: l3.derivations.map((d, idx) => ({
          id: `l3-deriv-${d.id || idx}`,
          kind: 'derivation',
          title: d.title,
          subtitle: `Derivation · ${d.cbse_marks || 3} Marks`,
          derivation: d,
        })),
      });
    }

    if (Array.isArray(l3.graphs) && l3.graphs.length > 0) {
      pushModule({
        id: 'l3-graphs',
        levelNum: 3,
        title: 'Topper Graphs',
        shortTitle: 'Graphs',
        cards: l3.graphs.map((g, idx) => ({
          id: `l3-graph-${g.id || idx}`,
          kind: 'graph',
          title: g.title,
          subtitle: `Graph ${idx + 1} of ${l3.graphs.length}`,
          graph: g,
        })),
      });
    }

    if (Array.isArray(l3.diagram_refs) && l3.diagram_refs.length > 0) {
      pushModule({
        id: 'l3-diagrams',
        levelNum: 3,
        title: 'Level 3 Diagrams',
        shortTitle: 'Diagrams',
        cards: [
          {
            id: 'l3-diagram-gallery',
            kind: 'diagram_gallery',
            title: 'Topper Diagram Gallery',
            subtitle: `${l3.diagram_refs.length} figures · Drawing rules`,
            diagrams: l3.diagram_refs,
          },
        ],
      });
    }

    if (Array.isArray(l3.worked_examples) && l3.worked_examples.length > 0) {
      pushModule({
        id: 'l3-examples',
        levelNum: 3,
        title: 'Topper Numericals',
        shortTitle: 'Examples',
        cards: l3.worked_examples.map((ex, idx) => ({
          id: `l3-ex-${ex.archetype_id || idx}`,
          kind: 'worked_example',
          title: ex.title,
          subtitle: `Topper Example ${idx + 1} of ${l3.worked_examples.length} · ${ex.cbse_marks || 3} Marks`,
          example: ex,
        })),
      });
    }
  }

  // Final Checkpoint Card per tier so every level ends cleanly with zero ambiguity
  const tierProfile = PHYSICS_TIER_PROFILES[tierId];
  pushModule({
    id: `${tierId}-checkpoint`,
    levelNum: tierProfile.levelNum,
    title: tierProfile.nextTier ? `Unlock Level ${tierProfile.levelNum + 1}` : 'Chapter Mastered',
    shortTitle: 'Checkpoint',
    cards: [
      {
        id: `${tierId}-checkpoint-card`,
        kind: 'tier_checkpoint',
        title: tierProfile.nextTier
          ? `Ready for ${tierProfile.nextLabel}?`
          : 'All 3 Physics Levels Completed',
        subtitle: tierProfile.nextTier
          ? `You’ve walked through every focused card in ${tierProfile.name}.`
          : `You’ve completed Foundation, Board-Ready, and Topper Edge for ${data.meta.chapter_title}.`,
        tierId,
        nextTier: tierProfile.nextTier,
        nextLabel: tierProfile.nextLabel,
      },
    ],
  });

  return { modules, flatCards };
}

