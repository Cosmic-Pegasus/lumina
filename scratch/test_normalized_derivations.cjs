const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '../src/data/Boards/Physics/Derivations');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.json'));

const normalizeDerivationsData = (data) => {
  if (!data) return [];
  if (Array.isArray(data)) {
    return data.flatMap(item => item.chapter_derivations || []).map(deriv => {
      const rawTimeline = deriv.derivation_timeline || [];
      const steps = rawTimeline.map((step, idx) => {
        let mathLines = [];
        if (step.substitution_matrix?.algebraic_progression && Array.isArray(step.substitution_matrix.algebraic_progression)) {
          mathLines = step.substitution_matrix.algebraic_progression.filter(Boolean);
        }
        if (mathLines.length === 0 && step.mathematical_line) {
          mathLines = [step.mathematical_line];
        }

        return {
          step_number: step.step_number || (idx + 1),
          phase: step.phase || 'MATHEMATICAL_FORMULATION',
          paper_script: step.exact_board_text || step.paper_script || '',
          mathematical_lines: mathLines,
          trigger_keywords: step.score_trigger_keywords || step.trigger_keywords || [],
          embedded_diagram: step.step_diagram ? {
            requires_diagram: step.step_diagram.has_inline_drawing || false,
            diagram_id: step.step_diagram.diagram_id || '',
            drawing_instruction: step.step_diagram.drawing_instruction || ''
          } : (step.embedded_diagram || { requires_diagram: false })
        };
      });

      const finalStep = steps.find(s => s.phase === 'FINAL_EVALUATION') || steps[steps.length - 1];
      const assumptions = steps
        .filter(s => s.phase === 'SETUP_AND_DIAGRAM' && s.paper_script)
        .map(s => s.paper_script);

      return {
        id: deriv.derivation_id,
        title: deriv.meta?.derivation_title || 'Untitled Derivation',
        priority: deriv.meta?.cbse_frequency === 'HIGH' ? 'High Yield' : 'Core Concept',
        marks: deriv.meta?.total_marks || 3,
        historical_years: deriv.meta?.historical_occurrence_years || [],
        asked_stems: deriv.examiner_overview?.asked_as_stems || [],
        marking_distribution: deriv.examiner_overview?.marking_distribution || {},
        steps: steps,
        given_assumptions: assumptions.length > 0 ? assumptions : ["Standard physical parameters assumed."],
        final_result: finalStep ? {
          text: finalStep.paper_script,
          latex: finalStep.mathematical_lines[finalStep.mathematical_lines.length - 1] || ''
        } : null,
        examiner_notes: deriv.topper_scoring_notes || [],
        image_path: deriv.image || deriv.image_path || null
      };
    });
  }

  if (data.derivations && Array.isArray(data.derivations)) {
    return data.derivations.map(deriv => {
      const legacySteps = deriv.derivation?.steps || [];
      const steps = legacySteps.map((step, idx) => ({
        step_number: step.step_number || (idx + 1),
        phase: idx === 0 ? 'SETUP_AND_DIAGRAM' : (idx === legacySteps.length - 1 ? 'FINAL_EVALUATION' : 'MATHEMATICAL_FORMULATION'),
        paper_script: step.text || '',
        mathematical_lines: step.latex ? [step.latex] : [],
        trigger_keywords: [],
        embedded_diagram: {
          requires_diagram: idx === 0 && (!!deriv.diagram_required || !!deriv.image || !!deriv.image_path),
          diagram_id: deriv.diagram_required ? `${deriv.id}-diag` : '',
          drawing_instruction: deriv.diagram_description || ''
        }
      }));

      return {
        id: deriv.id,
        title: deriv.title || 'Untitled Derivation',
        priority: deriv.priority === 'P1' ? 'High Yield' : 'Core Concept',
        marks: deriv.marks || 3,
        historical_years: [],
        asked_stems: deriv.derivation?.question_forms || deriv.question_forms || [],
        marking_distribution: {},
        steps: steps,
        given_assumptions: deriv.derivation?.given_assumptions || ["Standard variables assumed."],
        final_result: deriv.derivation?.final_result ? {
          text: deriv.derivation.final_result.text || '',
          latex: deriv.derivation.final_result.latex || ''
        } : null,
        examiner_notes: deriv.derivation?.examiner_notes || deriv.examiner_notes || [],
        image_path: deriv.image || deriv.image_path || null,
        diagram_description: deriv.diagram_description || null
      };
    });
  }
  return [];
};

for (const f of files) {
  const content = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  const normalized = normalizeDerivationsData(content);
  console.log(`${f}: ${normalized.length} derivations, first: "${normalized[0]?.title}", steps: ${normalized[0]?.steps?.length}`);
}
