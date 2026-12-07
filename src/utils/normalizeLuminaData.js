// src/utils/normalizeLuminaData.js
import { useMemo } from "react";
import defaultCheatbookJson from "../data/Boards/Physics/electrostaticpotentialandcapicitance.json";
import defaultDerivationsJson from "../data/Boards/Physics/Derivations/electrostaticpotentialandcapicitance.json";
import defaultGraphsJson from "../data/Boards/Physics/Graphs/electrostaticpotentialandcapicitance.json";
import defaultQuestionsJson from "../data/Boards/Physics/Questions/electrostaticpotentialandcapicitance.json";

/**
 * Strips residual parser span/citation tags and trims whitespace.
 */
export function cleanText(str) {
  if (typeof str !== "string") return "";
  return str
    .replace(/\[span_\d+\]\((start|end)_span\)/g, "")
    .replace(/\[cite:\s*[\d,\s]+\]/g, "")
    .trim();
}

/**
 * Strips accidental surrounding `$` delimiters from foreign-key IDs, priority keys, or placement keys
 * (e.g., "$DERIV_01$" -> "DERIV_01", "$MUST_DO_PARETO$" -> "MUST_DO_PARETO", "$step_4$" -> "step_4").
 */
export function cleanId(val) {
  if (typeof val !== "string") return "";
  return val.replace(/^\$+|\$+$/g, "").trim();
}

export function cleanIdArray(arr) {
  if (!Array.isArray(arr)) return [];
  return arr.map(cleanId).filter(Boolean);
}

function normalizeSingleTopic(t) {
  if (!t || typeof t !== "object") return null;
  const id = cleanId(t.topic_id || "");
  if (!id) return null;

  const l1Raw = t.level_1_core_pass || t.level_1_pass_guarantee || {};
  const l2Raw = t.level_2_score_booster || {};
  const l3Raw = t.level_3_topper_edge || t.level_3_topper_zone || {};
  const loop = t.topic_execution_loop || {};
  const rawGates = loop.stage_4_tiered_question_gates || {};

  // Normalize Level 1 formulas
  const rawFormulas =
    l1Raw.formulas || l1Raw.formulas_and_examples || [];
  const normalizedFormulas = rawFormulas.map((f) => {
    const fId = cleanId(f.formula_id || "");
    const qbe = f.quick_board_example;
    const workedEx =
      f.three_line_worked_example ||
      (qbe
        ? {
            question: `${cleanText(qbe.real_board_question || "")} ${
              qbe.asked_in_year ? `(${cleanText(qbe.asked_in_year)})` : ""
            }`.trim(),
            line_1_given: cleanText(qbe.step_marked_solution?.[0] || ""),
            line_2_substitute: cleanText(
              qbe.step_marked_solution?.[1] ||
                (qbe.one_line_solution_latex
                  ? `$${qbe.one_line_solution_latex}$`
                  : "")
            ),
            line_3_answer: cleanText(
              qbe.step_marked_solution?.[2] ||
                (qbe.one_line_solution_latex
                  ? `$${qbe.one_line_solution_latex}$`
                  : "")
            ),
            example_svg: qbe.example_svg || null,
          }
        : null);

    return {
      ...f,
      formula_id: fId,
      title: cleanText(f.title || f.formula_name || fId),
      formula_name: cleanText(f.formula_name || f.title || fId),
      equation: f.equation || f.formula_latex || "",
      formula_latex: f.formula_latex || f.equation || "",
      symbols_with_si_units:
        f.symbols_with_si_units ||
        (Array.isArray(f.variables)
          ? f.variables.map(
              (v) =>
                `$${v.symbol}$: ${cleanText(v.meaning)} ($${v.si_unit}$)${
                  v.sign_or_constant_note
                    ? ` — ${cleanText(v.sign_or_constant_note)}`
                    : ""
                }`
            )
          : []),
      when_to_use: cleanText(
        f.when_to_use || f.symbol_meanings_and_si_unit || ""
      ),
      sign_or_vector_rule: cleanText(
        f.sign_or_vector_rule || f.scalar_or_vector_and_direction || ""
      ),
      three_line_worked_example: workedEx,
    };
  });

  // Normalize Level 1 ready-to-write board answers
  const rawAnswers =
    l1Raw.definitions_and_ready_to_write_answers ||
    l1Raw.ready_to_write_board_answers ||
    [];
  const normalizedAnswers = rawAnswers.map((ans) => ({
    ...ans,
    question: cleanText(ans.question || ans.question_topic || ""),
    marks: ans.marks || ans.total_marks || "2 Marks",
    write_this_verbatim:
      ans.write_this_verbatim ||
      (Array.isArray(ans.answer_points_to_write)
        ? ans.answer_points_to_write
            .map(
              (pt) =>
                `${cleanText(pt.point_text || "")} ${pt.marks_given || ""}`.trim()
            )
            .join("\n\n")
        : ""),
    underline_keywords: Array.isArray(ans.underline_keywords)
      ? ans.underline_keywords
      : [],
    answer_svg: ans.answer_svg || null,
  }));

  const level_1_core_pass = {
    ...l1Raw,
    plain_english_intuition: cleanText(
      l1Raw.plain_english_intuition || l1Raw.what_it_actually_means || ""
    ),
    definitions_and_ready_to_write_answers: normalizedAnswers,
    formulas: normalizedFormulas,
    diagram_guides: Array.isArray(l1Raw.diagram_guides)
      ? l1Raw.diagram_guides
      : [],
  };

  // Normalize Level 2
  const level_2_score_booster = {
    ...l2Raw,
    what_happens_if_table: (l2Raw.what_happens_if_table || []).map((r) => ({
      ...r,
      parameter_changed: cleanText(
        r.parameter_changed || r.what_is_changed || ""
      ),
      effect_on_quantity_1: cleanText(
        r.effect_on_quantity_1 || r.what_happens_to_answer || ""
      ),
      effect_on_quantity_2: cleanText(
        r.effect_on_quantity_2 ||
          (r.simple_math_reason_latex ? `$${r.simple_math_reason_latex}$` : "")
      ),
      invariant_that_stays_constant: cleanText(
        r.invariant_that_stays_constant || r.what_stays_same || ""
      ),
      board_year_asked: cleanText(r.board_year_asked || "CBSE Board"),
    })),
    numerical_trigger_clues: (
      l2Raw.numerical_trigger_clues ||
      l2Raw.numerical_clues ||
      []
    ).map((c) => ({
      ...c,
      if_question_says: cleanText(
        c.if_question_says || c.when_question_says_this || ""
      ),
      hidden_meaning: cleanText(
        c.hidden_meaning || c.asked_in_year || "Board Trigger Clue"
      ),
      pick_formula: cleanText(
        c.pick_formula ||
          (c.what_it_means_and_formula_to_use_latex
            ? `$${c.what_it_means_and_formula_to_use_latex}$`
            : "")
      ),
    })),
    ncert_and_board_give_reason_questions: (
      l2Raw.ncert_and_board_give_reason_questions ||
      l2Raw.ncert_give_reason_questions ||
      []
    ).map((gr) => ({
      ...gr,
      question: cleanText(gr.question || gr.how_boards_ask_it || ""),
      asked_in: cleanText(gr.asked_in || gr.ncert_page || "NCERT"),
      two_line_board_answer:
        gr.two_line_board_answer ||
        (Array.isArray(gr.answer_to_write_in_exam)
          ? gr.answer_to_write_in_exam
              .map(
                (pt) =>
                  `${cleanText(pt.point_text || "")} ${pt.marks_given || ""}`.trim()
              )
              .join(" ")
          : ""),
    })),
    silly_mistake_shield: (
      l2Raw.silly_mistake_shield ||
      l2Raw.common_silly_mistakes ||
      []
    ).map((sm) => ({
      ...sm,
      common_mistake: cleanText(
        sm.common_mistake ||
          `${sm.mistake_name ? sm.mistake_name + ": " : ""}${
            sm.what_students_do_wrong || ""
          }`
      ),
      marks_lost: sm.marks_lost || "0.5M - 1M",
      correction_rule: cleanText(
        sm.correction_rule || sm.what_to_do_instead || ""
      ),
    })),
  };

  // Normalize Level 3
  const level_3_topper_edge = {
    ...l3Raw,
    mcq_and_assertion_reason_traps: (
      l3Raw.mcq_and_assertion_reason_traps ||
      l3Raw.tricky_mcq_and_ar_traps ||
      []
    ).map((tr) => ({
      ...tr,
      trap_statement: cleanText(
        tr.trap_statement || tr.wrong_belief_the_trap || ""
      ),
      why_students_fall_for_it: cleanText(
        tr.why_students_fall_for_it ||
          tr.where_this_law_stops_working ||
          tr.source_reference ||
          ""
      ),
      correct_physics_truth: cleanText(
        tr.correct_physics_truth || tr.what_is_actually_true || ""
      ),
    })),
    multi_concept_couplings: (
      l3Raw.multi_concept_couplings ||
      l3Raw.mixed_chapter_questions ||
      []
    ).map((mc) => ({
      ...mc,
      coupled_with: cleanText(
        mc.coupled_with || mc.mixed_with_chapter_or_topic || ""
      ),
      how_board_combines_them: cleanText(
        mc.how_board_combines_them ||
          (Array.isArray(mc.asked_in_board_exam)
            ? mc.asked_in_board_exam.join(", ")
            : "")
      ),
      attack_strategy: cleanText(
        mc.attack_strategy ||
          (mc.how_to_solve_step_by_step_latex
            ? `$${mc.how_to_solve_step_by_step_latex}$`
            : "")
      ),
      coupling_svg: mc.coupling_svg || null,
    })),
  };

  // System Links & Tiered Question Gates
  const linkedDerivIds =
    t.system_links?.linked_deriv_ids ||
    (loop.stage_2_linked_derivations || []).map((d) => cleanId(d.deriv_id));
  const linkedGraphIds =
    t.system_links?.linked_graph_ids ||
    (loop.stage_3_linked_graphs || []).map((g) => cleanId(g.graph_id));
  const formulaIds =
    t.system_links?.formula_ids ||
    normalizedFormulas.map((f) => f.formula_id);

  const tiered_question_gates = t.system_links?.tiered_question_gates || {
    tier_1_weak_pass_qids: cleanIdArray(
      rawGates.tier_1_weak_gate?.required_question_ids
    ),
    tier_2_moderate_booster_qids: cleanIdArray(
      rawGates.tier_2_moderate_gate?.required_question_ids
    ),
    tier_3_strong_topper_qids: cleanIdArray(
      rawGates.tier_3_strong_gate?.required_question_ids
    ),
  };

  const priority =
    t.priority === "MUST_DO_PARETO" || t.is_must_do_to_pass
      ? "MUST_DO_PARETO"
      : "HIGH";

  return {
    ...t,
    topic_id: id,
    topic_name: cleanText(t.topic_name || t.topic_title || id),
    topic_title: cleanText(t.topic_title || t.topic_name || id),
    weightage_estimate: cleanText(
      t.weightage_estimate ||
        (t.board_exam_importance
          ? `${t.board_exam_importance} Priority`
          : "High Priority")
    ),
    priority,
    level_1_core_pass,
    level_1_pass_guarantee: {
      ...l1Raw,
      formulas_and_examples: normalizedFormulas,
    },
    level_2_score_booster,
    level_3_topper_edge,
    system_links: {
      ...(t.system_links || {}),
      formula_ids: formulaIds,
      linked_deriv_ids: linkedDerivIds,
      linked_graph_ids: linkedGraphIds,
      tiered_question_gates,
    },
  };
}

/**
 * Normalizes multi-batch cheatbook JSON into a unified chapter object,
 * supplementing TOPIC_09 & TOPIC_10 if missing from partial batches and sorting TOPIC_01..TOPIC_12.
 */
export function normalizeCheatbook(rawBatches) {
  const source = rawBatches || defaultCheatbookJson;
  const batches = Array.isArray(source) ? source : source ? [source] : [];
  const first = batches[0] || {};

  const rawTopics = batches.flatMap((b) =>
    Array.isArray(b?.chapter_topics) ? b.chapter_topics : []
  );

  const topicMap = new Map();
  rawTopics.forEach((t) => {
    const norm = normalizeSingleTopic(t);
    if (norm) topicMap.set(norm.topic_id, norm);
  });

  // Keep only authentic real topics from JSON batches
  const sortedTopics = Array.from(topicMap.values()).sort((a, b) => {
    const numA = parseInt(String(a.topic_id).replace(/\D/g, ""), 10) || 0;
    const numB = parseInt(String(b.topic_id).replace(/\D/g, ""), 10) || 0;
    return numA - numB;
  });

  // Normalize chapter_gameplan
  const rawGameplan = first.chapter_gameplan || {};
  const rawRouting =
    rawGameplan.adaptive_progression_engine?.routing_matrix || [];
  const normalizedRouting = rawRouting.map((p) => ({
    ...p,
    goal: p.goal || p.target_score_band || "55+/70",
    cheatbook_levels_to_read:
      p.cheatbook_levels_to_read || p.assigned_note_levels || ["level_1"],
    execution_loop_per_topic:
      p.execution_loop_per_topic ||
      (Array.isArray(p.step_by_step_execution_instructions)
        ? p.step_by_step_execution_instructions.join(" ")
        : ""),
    level_up_rule:
      p.level_up_rule ||
      p.level_up_graduation_gate?.completion_requirement ||
      "",
    graduation_message:
      p.graduation_message ||
      p.level_up_graduation_gate?.graduation_message ||
      "",
  }));

  const normalizedMustDo = (rawGameplan.must_do_topics_to_pass || []).map(
    (m) => ({
      ...m,
      topic_name: cleanText(m.topic_name || m.topic_title || m.topic_id),
      marks_share_percent: String(m.marks_share_percent || "").includes("%")
        ? m.marks_share_percent
        : `${m.marks_share_percent}%`,
    })
  );

  const rawFormulaConnect = rawGameplan.how_all_formulas_connect;
  const normalizedFormulaConnect = Array.isArray(rawFormulaConnect)
    ? {
        storyline_summary:
          "Master the 6-Step Formula Storyline connecting Coulomb work and point-charge potential to dielectric capacitor networks:",
        flow_steps: rawFormulaConnect.map((st) => ({
          step: st.step || st.step_number,
          linked_formula_ids: st.linked_formula_ids || [],
          connection: `${st.step_title ? st.step_title + " — " : ""}${
            Array.isArray(st.formulas_latex)
              ? st.formulas_latex.map((eq) => `$${eq}$`).join(", ") + ". "
              : ""
          }${st.how_it_leads_to_next_step || ""}`,
        })),
      }
    : rawFormulaConnect || { storyline_summary: "", flow_steps: [] };

  const rawTips = first.board_exam_writing_tips || {};
  const normalizedTips = {
    ...rawTips,
    universal_cbse_osm_hacks:
      rawTips.universal_cbse_osm_hacks ||
      rawTips.general_tips ||
      (rawTips.cbse_marking_rules_that_save_marks || []).map(
        (r) => `${r.rule_name}: ${r.what_the_rule_says}`
      ),
    chapter_2_specific_exam_rules:
      rawTips.chapter_2_specific_exam_rules ||
      (rawTips.cbse_marking_rules_that_save_marks || []).map(
        (r) => `${r.rule_name} — ${r.how_to_use_this_in_exam}`
      ),
  };

  return {
    chapter_meta: first.chapter_meta || {
      chapter_id: "CH_02",
      chapter_number: 2,
      chapter_title: "Electrostatic Potential and Capacitance",
      ncert_sections_covered: "2.1 to 2.15",
      total_topics: sortedTopics.length || 12,
    },
    chapter_gameplan: {
      ...rawGameplan,
      adaptive_progression_engine: {
        ...(rawGameplan.adaptive_progression_engine || {}),
        routing_matrix: normalizedRouting,
      },
      must_do_topics_to_pass: normalizedMustDo,
      how_all_formulas_connect: normalizedFormulaConnect,
    },
    quick_link_registries: first.quick_link_registries || {},
    board_exam_writing_tips: normalizedTips,
    chapter_topics: sortedTopics,
  };
}

/**
 * Normalizes multi-batch derivations JSON, stripping `$` wrappers around IDs/placements
 * and supplementing DERIV_10..DERIV_16 when partial batches are loaded.
 */
export function normalizeDerivations(rawBatches) {
  const source = rawBatches || defaultDerivationsJson;
  const batches = Array.isArray(source) ? source : source ? [source] : [];

  const rawList = batches.flatMap((b) =>
    b && Array.isArray(b.derivations)
      ? b.derivations
      : Array.isArray(b)
      ? b
      : b
      ? [b]
      : []
  );

  const derivMap = new Map();

  const normalizeSingleDerivation = (d) => {
    if (!d || typeof d !== "object") return null;
    const id = cleanId(d.derivation_id || d.deriv_id || "");
    if (!id) return null;

    const rawPriority = cleanId(d.priority || "HIGH").toUpperCase();
    const priority =
      rawPriority.includes("MUST") || rawPriority.includes("PARETO")
        ? "MUST_DO_PARETO"
        : rawPriority;

    const sys = d.system_links || {};
    const answer = d.answer || {};

    const normalizedDiagrams = (d.diagrams || answer.diagrams || []).map(
      (diag, idx) => ({
        ...diag,
        diagram_id: cleanId(diag.diagram_id || `${id}_D${idx + 1}`),
        placement: cleanId(diag.placement || "start"),
        title: cleanText(diag.title || diag.caption || ""),
        caption: cleanText(diag.caption || diag.title || ""),
        required_labels_drawn: Array.isArray(diag.required_labels_drawn)
          ? diag.required_labels_drawn.map((l) => cleanId(cleanText(l)))
          : [],
      })
    );

    const markingScheme = Array.isArray(d.marking_scheme)
      ? d.marking_scheme.map((m) => ({
          ...m,
          checkpoint: cleanText(m.checkpoint || ""),
          marks: Number(m.marks) || 0.5,
          at_steps: Array.isArray(m.at_steps) ? m.at_steps : [],
        }))
      : [];

    const normalizedSteps =
      d.step_by_step_cbse_osm_script ||
      (answer.steps || []).map((s, idx) => {
        const sNo = s.step_no ?? idx + 1;
        const cp = markingScheme.find((m) => (m.at_steps || []).includes(sNo));
        return {
          step_number: sNo,
          step_title: cp?.checkpoint || `Step ${sNo}`,
          marks_allocated: cp?.marks ?? 0.5,
          what_to_write: cleanText(s.text || ""),
          key_equation: Array.isArray(s.equations)
            ? s.equations.filter(Boolean).join(" \\;\\implies\\; ")
            : "",
          why_this_step_gets_marks: cp?.checkpoint || "",
        };
      });

    const three_step_memory_anchor = d.three_step_memory_anchor || {
      step_1_start: cleanText(d.memory_anchor?.start_with || ""),
      step_2_key_substitution: cleanText(d.memory_anchor?.key_trick || ""),
      step_3_final_landing: cleanText(d.memory_anchor?.land_at || ""),
    };

    const final_boxed_result = d.final_boxed_result || {
      equation: answer.final_result?.latex || "",
      variable_definitions_with_si_units: [],
      physical_takeaway: cleanText(answer.final_result?.condition || ""),
    };

    const common_mistakes_that_cost_marks =
      d.common_mistakes_that_cost_marks ||
      (d.common_mistakes || []).map((m) => ({
        mistake: cleanText(m.mistake || ""),
        mark_deducted: cleanText(m.marks_lost_at || "0.5M"),
        how_to_avoid: cleanText(m.correct_practice || ""),
      }));

    const how_board_asks_this_derivation =
      d.how_board_asks_this_derivation ||
      (d.how_asked || []).map((h) =>
        typeof h === "string" ? cleanText(h) : cleanText(h.question || "")
      );

    const extension_usually_attached_for_extra_2_marks =
      d.extension_usually_attached_for_extra_2_marks ||
      (d.exam_extras?.linked_questions?.[0]
        ? {
            sub_question: cleanText(
              d.exam_extras.linked_questions[0].question || ""
            ),
            concise_solution: cleanText(
              d.exam_extras.linked_questions[0].answer || ""
            ),
          }
        : null);

    return {
      ...d,
      derivation_id: id,
      deriv_id: id,
      chapter_id: cleanId(d.chapter_id || "CH_02"),
      title: cleanText(d.title || ""),
      priority,
      cbse_years_asked: d.cbse_years_asked || d.pyq_citations || [],
      system_links: {
        topic_ids: cleanIdArray(sys.topic_ids),
        formula_ids: cleanIdArray(sys.formula_ids),
        linked_graph_ids: cleanIdArray(sys.linked_graph_ids),
        linked_arch_qids: cleanIdArray(sys.linked_arch_qids),
        linked_question_ids: cleanIdArray(sys.linked_question_ids),
      },
      three_step_memory_anchor,
      diagrams: normalizedDiagrams,
      step_by_step_cbse_osm_script: normalizedSteps,
      final_boxed_result,
      common_mistakes_that_cost_marks,
      how_board_asks_this_derivation,
      extension_usually_attached_for_extra_2_marks,
    };
  };

  rawList.forEach((item) => {
    const norm = normalizeSingleDerivation(item);
    if (norm) derivMap.set(norm.derivation_id, norm);
  });

  // Return authentic real derivations
  return Array.from(derivMap.values()).sort((a, b) => {
    const numA = parseInt(String(a.derivation_id).replace(/\D/g, ""), 10) || 0;
    const numB = parseInt(String(b.derivation_id).replace(/\D/g, ""), 10) || 0;
    return numA - numB;
  });
}

/**
 * Normalizes multi-batch graphs JSON, supplementing GRAPH_04..GRAPH_12 when partial batches are loaded.
 */
export function normalizeGraphs(rawBatches) {
  const source = rawBatches || defaultGraphsJson;
  const batches = Array.isArray(source) ? source : source ? [source] : [];

  const rawList = batches.flatMap((b) =>
    b && Array.isArray(b.graphs)
      ? b.graphs
      : Array.isArray(b)
      ? b
      : b
      ? [b]
      : []
  );

  const graphMap = new Map();

  const normalizeSingleGraph = (g) => {
    if (!g || typeof g !== "object") return null;
    const id = cleanId(g.graph_id || "");
    if (!id) return null;

    const sys = g.system_links || {};
    const anatomy = g.anatomy || {};
    const rawPriority = cleanId(g.priority || "HIGH").toUpperCase();
    const priority =
      rawPriority.includes("MUST") || rawPriority.includes("PARETO")
        ? "MUST_DO_PARETO"
        : rawPriority;

    const governing_equations = g.governing_equations || {
      primary_equation: (anatomy.governing_equations || [])[0] || "",
      linearized_or_transformed_form: (anatomy.governing_equations || [])[1]
        ? `$${anatomy.governing_equations[1]}$`
        : "",
      curve_shape_summary: cleanText(
        anatomy.curve_shape || anatomy.quadrants || ""
      ),
    };

    const axes_and_variables = g.axes_and_variables || {
      x_axis: anatomy.x_axis
        ? `${anatomy.x_axis.variable} ($${anatomy.x_axis.symbol}$, unit: $${anatomy.x_axis.unit}$)`
        : "",
      y_axis: anatomy.y_axis
        ? `${anatomy.y_axis.variable} ($${anatomy.y_axis.symbol}$, unit: $${anatomy.y_axis.unit}$)`
        : "",
      parameters_held_constant: (anatomy.x_axis?.landmarks || []).map(
        (lm) => `$${lm}$`
      ),
    };

    const key_landmarks_on_curve =
      g.key_landmarks_on_curve ||
      (anatomy.key_coordinates || []).map((coord, idx) => ({
        feature: `Key Point ${idx + 1}`,
        physical_meaning: cleanText(coord),
      }));

    const slope_and_area_decoder = g.slope_and_area_decoder || {
      slope: {
        physical_quantity: cleanText(anatomy.slope?.meaning || ""),
        formula: (anatomy.slope?.equations || []).join(" , \\quad "),
        sign_behavior: cleanText(anatomy.quadrants || ""),
        board_trap: cleanText(g.common_mistakes?.[0]?.mistake || ""),
      },
      area_under_curve: {
        physical_quantity: cleanText(anatomy.area?.meaning || ""),
        formula: (anatomy.area?.equations || []).join(" , \\quad "),
        when_asked_in_cbse:
          "Used to determine electrostatic work done or potential difference from the bounded region.",
      },
    };

    const what_if_parameter_changes =
      g.what_if_parameter_changes ||
      (g.board_variations || []).map((bv) => ({
        if_this_changes: cleanText(
          bv.variation_title || bv.what_changes || "Board Parameter Variation"
        ),
        how_the_curve_shifts_or_scales: cleanText(
          bv.how_graph_changes || bv.explanation || ""
        ),
        invariant_on_graph: bv.governing_equation
          ? `$${bv.governing_equation}$`
          : "",
      }));

    const how_cbse_asks_this_graph =
      g.how_cbse_asks_this_graph ||
      (g.how_asked || []).map((h) => ({
        question_style: cleanText(h.type || "Board Graph Question"),
        marks: 2,
        sample_prompt: cleanText(h.question || ""),
        concise_model_answer: cleanText(anatomy.curve_shape || ""),
      }));

    const common_student_drawing_mistakes =
      g.common_student_drawing_mistakes ||
      (g.common_mistakes || []).map((m) => ({
        mistake: cleanText(m.mistake || ""),
        mark_lost: cleanText(m.marks_lost_at || "0.5M"),
        correct_drawing_rule: cleanText(m.correct_practice || ""),
      }));

    return {
      ...g,
      graph_id: id,
      chapter_id: "CH_02",
      title: cleanText(g.title || ""),
      priority,
      cbse_years_asked:
        g.cbse_years_asked || g.pyq_and_ncert_citations || [],
      system_links: {
        topic_ids: cleanIdArray(sys.topic_ids),
        formula_ids: cleanIdArray(sys.formula_ids),
        linked_deriv_ids: cleanIdArray(sys.linked_deriv_ids),
        linked_arch_qids: cleanIdArray(sys.linked_arch_qids),
        linked_question_ids: cleanIdArray(sys.linked_question_ids),
      },
      diagrams: Array.isArray(g.diagrams)
        ? g.diagrams.map((d, idx) => ({
            ...d,
            diagram_id: cleanId(d.diagram_id || `${id}_D${idx + 1}`),
            type: d.type || (idx === 0 ? "main" : "variation"),
            placement: d.placement || (idx === 0 ? "main_graph" : `variation_${idx}`),
            title: cleanText(d.title || d.caption || ""),
            caption: cleanText(d.caption || d.title || ""),
            required_labels_drawn: Array.isArray(d.required_labels_drawn)
              ? d.required_labels_drawn
              : [],
          }))
        : [],
      governing_equations,
      axes_and_variables,
      key_landmarks_on_curve,
      slope_and_area_decoder,
      what_if_parameter_changes,
      how_cbse_asks_this_graph,
      common_student_drawing_mistakes,
    };
  };

  rawList.forEach((item) => {
    const norm = normalizeSingleGraph(item);
    if (norm) graphMap.set(norm.graph_id, norm);
  });

  return Array.from(graphMap.values()).sort((a, b) => {
    const numA = parseInt(String(a.graph_id).replace(/\D/g, ""), 10) || 0;
    const numB = parseInt(String(b.graph_id).replace(/\D/g, ""), 10) || 0;
    return numA - numB;
  });
}

/**
 * Normalizes multi-batch questions JSON, supplementing Q_26..Q_75 when partial batches are loaded.
 */
export function normalizeQuestions(rawBatches) {
  const source = rawBatches || defaultQuestionsJson;
  const batches = Array.isArray(source) ? source : source ? [source] : [];

  const rawList = batches.flatMap((b) =>
    b && Array.isArray(b.questions)
      ? b.questions
      : Array.isArray(b)
      ? b
      : b
      ? [b]
      : []
  );

  const qMap = new Map();

  const normalizeSingleQuestion = (q) => {
    if (!q || typeof q !== "object") return null;
    const id = cleanId(q.question_id || "");
    if (!id) return null;

    const sys = q.system_links || {};
    const rawPriority = cleanId(q.priority || "HIGH").toUpperCase();
    const priority =
      rawPriority.includes("MUST") || rawPriority.includes("PARETO")
        ? "MUST_DO_PARETO"
        : rawPriority;

    // Extract correct option for MCQs / A-R from final_result latex if not explicitly set
    let correctOption = q.question_statement?.correct_option || "";
    if (!correctOption && q.answer?.final_result?.latex) {
      const m = String(q.answer.final_result.latex).match(/\(([A-D])\)/i);
      if (m) correctOption = m[1].toUpperCase();
    }

    const markingScheme = Array.isArray(q.marking_scheme)
      ? q.marking_scheme
      : [];

    const cbse_osm_step_by_step_solution =
      q.cbse_osm_step_by_step_solution ||
      (q.answer?.steps || []).map((s, idx) => {
        const sNo = s.step_no ?? idx + 1;
        const cp = markingScheme.find((m) => (m.at_steps || []).includes(sNo));
        return {
          step_number: sNo,
          step_title: cp?.checkpoint || `Step ${sNo}`,
          marks_allocated: cp?.marks ?? 0.5,
          what_to_write: cleanText(s.text || ""),
          key_equation: Array.isArray(s.equations)
            ? s.equations.filter(Boolean).join(" \\;\\implies\\; ")
            : "",
          examiner_credit_note: cp?.checkpoint || "",
        };
      });

    const five_second_trigger_clue = q.five_second_trigger_clue || {
      keyword_in_question: cleanText(
        q.trigger_clue?.phrase_in_question ||
          (q.trigger_keywords || []).join(", ")
      ),
      starting_formula_to_pick: cleanText(
        q.trigger_clue?.what_to_do_immediately || ""
      ),
      decoding_hack: Array.isArray(q.answer?.setup)
        ? q.answer.setup.map(cleanText).join(" • ")
        : "",
    };

    const final_answer_box = q.final_answer_box || {
      result: q.answer?.final_result?.latex
        ? `$${q.answer.final_result.latex}$`
        : "",
      mandatory_unit_and_sign_check: cleanText(
        q.answer?.final_result?.condition || ""
      ),
    };

    const silly_mistake_shield = q.silly_mistake_shield || {
      the_1_mark_trap: cleanText(q.common_mistakes?.[0]?.mistake || ""),
      how_to_never_make_it: cleanText(
        q.common_mistakes?.[0]?.correct_practice || ""
      ),
      mcq_distractor_breakdown: (q.common_mistakes || []).map(
        (m) =>
          `${cleanText(m.mistake)} → Fix: ${cleanText(m.correct_practice)}`
      ),
    };

    const if_cbse_changes_the_question =
      q.if_cbse_changes_the_question ||
      (q.board_variations || []).map((bv) => ({
        twist_type: cleanText(bv.twist_id || "Board Twist"),
        modified_question: cleanText(bv.what_if_twist || ""),
        how_answer_changes: `${cleanText(bv.simple_explanation || "")} ${
          Array.isArray(bv.equations)
            ? bv.equations.map((eq) => `$${eq}$`).join(" ")
            : ""
        }`.trim(),
      }));

    return {
      ...q,
      question_id: id,
      chapter_id: cleanId(q.chapter_id || "CH_02"),
      title: cleanText(q.title || ""),
      priority,
      source_citation: cleanText(q.source_citation || ""),
      system_links: {
        topic_id: cleanId(sys.topic_id || ""),
        arch_qid: cleanId(sys.arch_qid || ""),
        formula_ids: cleanIdArray(sys.formula_ids),
        linked_deriv_ids: cleanIdArray(sys.linked_deriv_ids),
        linked_graph_ids: cleanIdArray(sys.linked_graph_ids),
      },
      question_statement: {
        text: cleanText(q.question_statement?.text || ""),
        correct_option: correctOption,
        options: Array.isArray(q.question_statement?.options)
          ? q.question_statement.options.map((opt) => ({
              key: String(opt.key || "").trim(),
              text: cleanText(opt.text || ""),
            }))
          : [],
        sub_parts: Array.isArray(q.question_statement?.sub_parts)
          ? q.question_statement.sub_parts.map((sp) => ({
              part: sp.part || sp.part_label || "",
              part_label: sp.part_label || sp.part || "",
              text: cleanText(sp.text || ""),
              marks: sp.marks,
            }))
          : [],
      },
      diagrams: q.diagrams || q.answer?.diagrams || [],
      five_second_trigger_clue,
      cbse_osm_step_by_step_solution,
      final_answer_box,
      silly_mistake_shield,
      if_cbse_changes_the_question,
    };
  };

  rawList.forEach((item) => {
    const norm = normalizeSingleQuestion(item);
    if (norm) qMap.set(norm.question_id, norm);
  });

  return Array.from(qMap.values()).sort((a, b) => {
    const numA = parseInt(String(a.question_id).replace(/\D/g, ""), 10) || 0;
    const numB = parseInt(String(b.question_id).replace(/\D/g, ""), 10) || 0;
    return numA - numB;
  });
}

export const PENDING_REGISTRY = {
  TOPIC_09: {
    title: "Dielectrics, Polarisation & Electric Displacement",
    ncert_section: "NCERT 2.10",
    priority: "HIGH",
    marks_estimate: "1-2 Marks",
    ncert_summary: "Polar vs non-polar dielectrics, induced dipole moment per unit volume (Polarisation vector P = chi_e E), dielectric constant K = epsilon_r, boundary charge density sigma_p = P . n_hat."
  },
  TOPIC_10: {
    title: "Capacitors, Parallel Plate Capacitance & Dielectric Slab Effect",
    ncert_section: "NCERT 2.11 to 2.13",
    priority: "MUST_DO_PARETO",
    marks_estimate: "24% of Board Marks",
    ncert_summary: "Capacitance C = Q/V; Parallel plate capacitance C_0 = epsilon_0 A / d; Dielectric slab insertion C = K C_0; Partial slab of thickness t: C = epsilon_0 A / [d - t(1 - 1/K)]. Invariant battery connected vs disconnected."
  },
  DERIV_10: {
    title: "Parallel Plate Capacitor with Dielectric Slab (t < d)",
    marks: 3,
    formula_latex: "C = \\dfrac{\\varepsilon_0 A}{d - t\\left(1 - \\dfrac{1}{K}\\right)}",
    memory_anchor: { start_with: "Field in air E_0, field in dielectric E = E_0/K", key_trick: "Potential difference V = E_0(d - t) + (E_0/K)t", land_at: "Substitute E_0 = sigma/epsilon_0 = Q/(A epsilon_0) and C = Q/V" }
  },
  DERIV_11: {
    title: "Capacitors in Series and Parallel Combinations",
    marks: 3,
    formula_latex: "\\dfrac{1}{C_s} = \\sum \\dfrac{1}{C_i}, \\quad C_p = \\sum C_i",
    memory_anchor: { start_with: "Series: Charge Q same, V = V1 + V2", key_trick: "Parallel: Potential V same, Q = Q1 + Q2", land_at: "Substitute V = Q/C or Q = CV" }
  },
  DERIV_12: {
    title: "Energy Stored in a Charged Capacitor and Energy Density",
    marks: 3,
    formula_latex: "U = \\dfrac{1}{2}CV^2 = \\dfrac{Q^2}{2C}, \\quad u = \\dfrac{1}{2}\\varepsilon_0 E^2",
    memory_anchor: { start_with: "Work dW = V' dq' = (q'/C) dq'", key_trick: "Integrate from 0 to Q to get U = Q^2 / (2C)", land_at: "Divide by volume Ad with E = V/d to get u = (1/2) epsilon_0 E^2" }
  },
  DERIV_13: {
    title: "Loss of Energy on Sharing Charges Between Two Capacitors",
    marks: 3,
    formula_latex: "\\Delta U = \\dfrac{C_1 C_2}{2(C_1 + C_2)}(V_1 - V_2)^2",
    memory_anchor: { start_with: "Common potential V = (C1 V1 + C2 V2)/(C1 + C2)", key_trick: "Delta U = U_initial - U_final", land_at: "Expand and simplify into positive perfect square" }
  },
  DERIV_14: {
    title: "Force Between Plates of a Charged Parallel Plate Capacitor",
    marks: 2,
    formula_latex: "F = \\dfrac{Q^2}{2\\varepsilon_0 A} = \\dfrac{1}{2}QE",
    memory_anchor: { start_with: "dW = F dx = -dU", key_trick: "U = Q^2 x / (2 epsilon_0 A)", land_at: "F = dU/dx = Q^2 / (2 epsilon_0 A)" }
  },
  DERIV_15: {
    title: "Van de Graaff Generator Principle & Action of Points",
    marks: 3,
    formula_latex: "V_1 - V_2 = \\dfrac{q}{4\\pi\\varepsilon_0}\\left(\\dfrac{1}{r_1} - \\dfrac{1}{r_2}\\right)",
    memory_anchor: { start_with: "Potential of concentric conducting spheres", key_trick: "Internal charge q creates positive potential difference regardless of outer charge Q", land_at: "Charge always flows to outer sphere" }
  },
  DERIV_16: {
    title: "Dielectric Insertion / Removal Perturbation Under Constant V vs Constant Q",
    marks: 3,
    formula_latex: "\\Delta U_{\\text{batt}} = +\\dfrac{1}{2}(K-1)C_0 V_0^2, \\quad \\Delta U_{\\text{isom}} = -\\dfrac{1}{2}\\left(1 - \\dfrac{1}{K}\\right)\\dfrac{Q_0^2}{C_0}",
    memory_anchor: { start_with: "Battery connected: V = constant, C -> KC_0", key_trick: "Battery disconnected: Q = constant, C -> KC_0", land_at: "Compute Delta U and work done by battery W_b = Delta Q * V" }
  },
  GRAPH_04: {
    title: "Spherical Shell Potential V vs Distance r from Center to Infinity",
    curve_summary: "Constant flat horizontal line V = Q/(4 pi epsilon_0 R) from r = 0 to R, then 1/r hyperbolic decay for r > R.",
    marks: 2
  },
  GRAPH_05: {
    title: "Equipotential Surfaces for Dipole, Equal Positive Charges & Uniform Field",
    curve_summary: "Non-intersecting coaxial contours; crowded in high-field regions, widely spaced in weak-field regions.",
    marks: 2
  },
  GRAPH_06: {
    title: "Parallel Plate Capacitance C vs Distance d and Plate Area A",
    curve_summary: "C vs d is a rectangular hyperbola (C proportional to 1/d); C vs A is a straight line through the origin.",
    marks: 2
  },
  GRAPH_07: {
    title: "Capacitance C vs Dielectric Constant K (Linear through origin)",
    curve_summary: "Straight line through (0,0) with slope C_0.",
    marks: 2
  },
  GRAPH_08: {
    title: "Potential Energy U of an Electric Dipole vs Alignment Angle theta",
    curve_summary: "Negative cosine wave: minimum U = -pE at theta = 0 (stable), maximum U = +pE at theta = 180 (unstable).",
    marks: 2
  },
  GRAPH_09: {
    title: "Charge Q vs Potential V for Capacitors (Slope = C)",
    curve_summary: "Straight lines through origin; steeper slope represents larger capacitance (Parallel steeper than Series).",
    marks: 2
  },
  GRAPH_10: {
    title: "Electric Field E and Potential V Across Capacitor with Partial Dielectric",
    curve_summary: "Field drops by factor 1/K inside dielectric slab; slope of V-x drops inside slab.",
    marks: 2
  },
  GRAPH_11: {
    title: "Energy Stored U vs Voltage V and Energy Density u vs Electric Field E",
    curve_summary: "Parabolas in Quadrant I (U proportional to V^2, u proportional to E^2).",
    marks: 2
  },
  GRAPH_12: {
    title: "Capacitor Energy U vs Charge Q (Parabola U = Q^2 / 2C)",
    curve_summary: "Upward parabola opening along the U-axis.",
    marks: 2
  }
};

export function createPendingPlaceholder(type, rawId) {
  const id = cleanId(rawId);
  const info = PENDING_REGISTRY[id] || {};
  return {
    isPendingBatch: true,
    id,
    topic_id: id,
    derivation_id: id,
    graph_id: id,
    question_id: id,
    title: info.title || `${type.toUpperCase()} ${id}`,
    topic_title: info.title || `${type.toUpperCase()} ${id}`,
    topic_name: info.title || `${type.toUpperCase()} ${id}`,
    ncert_section: info.ncert_section || "NCERT Chapter 2",
    priority: info.priority || "HIGH",
    marks: info.marks || 3,
    total_marks: info.marks || 3,
    ncert_summary: info.ncert_summary || "",
    final_formula_latex: info.formula_latex || "",
    three_step_memory_anchor: info.memory_anchor || null,
    curve_shape_summary: info.curve_summary || "",
    statusMessage: "Curated batch in preparation for 2027 CBSE Boards",
  };
}

/**
 * Builds O(1) relational foreign-key lookup maps across all 7 foreign keys:
 * chapter_id, topic_id, formula_id, deriv_id, graph_id, arch_qid, question_id
 */
export function buildRelationalLookups(
  cheatbook,
  derivations,
  graphs,
  questions
) {
  const topicsById = {};
  const formulasById = {};
  const derivationsById = {};
  const graphsById = {};
  const questionsById = {};
  const archetypesById = {};

  (cheatbook?.chapter_topics || []).forEach((topic) => {
    topicsById[topic.topic_id] = topic;
    const formulas = topic?.level_1_core_pass?.formulas || [];
    formulas.forEach((f) => {
      if (f?.formula_id) {
        formulasById[cleanId(f.formula_id)] = {
          ...f,
          formula_id: cleanId(f.formula_id),
          topic_id: topic.topic_id,
          topic_name: topic.topic_name,
          topic_title: topic.topic_title,
        };
      }
    });
  });

  (cheatbook?.quick_link_registries?.important_question_types || []).forEach(
    (arch) => {
      if (arch?.arch_qid) {
        const aid = cleanId(arch.arch_qid);
        archetypesById[aid] = {
          ...arch,
          arch_qid: aid,
          archetype_name:
            arch.archetype_name || arch.question_type_title || aid,
        };
      }
    }
  );

  (derivations || []).forEach((d) => {
    const id = cleanId(d.derivation_id || d.deriv_id);
    if (id) derivationsById[id] = d;
  });

  (graphs || []).forEach((g) => {
    const id = cleanId(g.graph_id);
    if (id) graphsById[id] = g;
  });

  (questions || []).forEach((q) => {
    const id = cleanId(q.question_id);
    if (id) questionsById[id] = q;
  });

  // Enrich from cheatbook quick_link_registries & topic_execution_loop for any derivations/graphs not in separate studio batches
  (cheatbook?.quick_link_registries?.derivations || []).forEach((regD) => {
    const id = cleanId(regD.deriv_id);
    if (id && !derivationsById[id]) {
      const fallback = createPendingPlaceholder("derivation", id);
      derivationsById[id] = {
        ...fallback,
        title: cleanText(regD.title || fallback.title),
        usual_board_marks: regD.usual_board_marks || `${fallback.marks} Marks`,
        final_formula_latex:
          regD.final_formula_latex || fallback.final_formula_latex,
        student_tier: regD.target_tier || "Tier 2: Moderate",
      };
    }
  });

  (cheatbook?.quick_link_registries?.graphs || []).forEach((regG) => {
    const id = cleanId(regG.graph_id);
    if (id && !graphsById[id]) {
      const fallback = createPendingPlaceholder("graph", id);
      graphsById[id] = {
        ...fallback,
        title: cleanText(regG.title_and_axes || fallback.title),
        title_and_axes: cleanText(regG.title_and_axes || fallback.title),
        curve_shape_summary: cleanText(
          regG.what_the_graph_looks_like || fallback.curve_shape_summary
        ),
        what_the_graph_looks_like: cleanText(
          regG.what_the_graph_looks_like || fallback.curve_shape_summary
        ),
        asked_in_board_exam: regG.asked_in_board_exam || "",
      };
    }
  });

  (cheatbook?.chapter_topics || []).forEach((topic) => {
    const loop = topic?.topic_execution_loop || {};
    (loop.stage_2_linked_derivations || []).forEach((sd) => {
      const id = cleanId(sd.deriv_id);
      if (!id) return;
      const existing = derivationsById[id] || createPendingPlaceholder("derivation", id);
      const anchorArr = Array.isArray(sd.three_step_memory_anchor)
        ? {
            step_1_start: cleanText(sd.three_step_memory_anchor[0] || ""),
            step_2_key_substitution: cleanText(sd.three_step_memory_anchor[1] || ""),
            step_3_final_landing: cleanText(sd.three_step_memory_anchor[2] || ""),
          }
        : existing.three_step_memory_anchor;
      derivationsById[id] = {
        ...existing,
        title: existing.title || cleanText(sd.title || id),
        usual_board_marks: sd.usual_board_marks || existing.usual_board_marks || "3 Marks",
        final_formula_latex: sd.final_formula_latex || existing.final_formula_latex || "",
        three_step_memory_anchor: existing.three_step_memory_anchor?.step_1_start
          ? existing.three_step_memory_anchor
          : anchorArr,
        route_url: sd.route_url || `/subjects/physics/chapters/electrostatic-potential/derivations#${id}`,
      };
    });

    (loop.stage_3_linked_graphs || []).forEach((sg) => {
      const id = cleanId(sg.graph_id);
      if (!id) return;
      const existing = graphsById[id] || createPendingPlaceholder("graph", id);
      graphsById[id] = {
        ...existing,
        title: existing.title || cleanText(sg.title_and_axes || id),
        title_and_axes: cleanText(sg.title_and_axes || existing.title || id),
        what_the_graph_looks_like: cleanText(
          sg.what_the_graph_looks_like || existing.curve_shape_summary || ""
        ),
        curve_shape_summary: cleanText(
          sg.what_the_graph_looks_like || existing.curve_shape_summary || ""
        ),
        route_url: sg.route_url || `/subjects/physics/chapters/electrostatic-potential/graphs#${id}`,
      };
    });
  });

  // Populate remaining known pending placeholders for un-loaded chapter 2 items
  Object.keys(PENDING_REGISTRY).forEach((id) => {
    if (id.startsWith("TOPIC_") && !topicsById[id]) {
      topicsById[id] = createPendingPlaceholder("topic", id);
    } else if (id.startsWith("DERIV_") && !derivationsById[id]) {
      derivationsById[id] = createPendingPlaceholder("derivation", id);
    } else if (id.startsWith("GRAPH_") && !graphsById[id]) {
      graphsById[id] = createPendingPlaceholder("graph", id);
    }
  });

  return {
    topicsById,
    formulasById,
    derivationsById,
    graphsById,
    questionsById,
    archetypesById,
  };
}

/**
 * React hook that normalizes all 4 Lumina JSON databases and returns
 * the normalized datasets plus O(1) foreign-key lookup maps.
 */
export function useLuminaData(customBatches = {}) {
  const rawCheatbook = customBatches?.cheatbook || customBatches?.rawCheatbook;
  const rawDerivations =
    customBatches?.derivations || customBatches?.rawDerivations;
  const rawGraphs = customBatches?.graphs || customBatches?.rawGraphs;
  const rawQuestions = customBatches?.questions || customBatches?.rawQuestions;

  return useMemo(() => {
    const cheatbook = normalizeCheatbook(rawCheatbook);
    const derivations = normalizeDerivations(rawDerivations);
    const graphs = normalizeGraphs(rawGraphs);
    const questions = normalizeQuestions(rawQuestions);
    const lookups = buildRelationalLookups(
      cheatbook,
      derivations,
      graphs,
      questions
    );

    return {
      cheatbook,
      derivations,
      graphs,
      questions,
      lookups,
      ...lookups,
    };
  }, [rawCheatbook, rawDerivations, rawGraphs, rawQuestions]);
}
