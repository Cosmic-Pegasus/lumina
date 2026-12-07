// ==========================================================================
// DERIVATION DATA ADAPTER
// Normalises every derivation JSON format in the repo into one shape the
// study-room UI can render. The newest "batch" schema
// (e.g. electrostaticpotentialandcapicitance.json) is mapped field-for-field;
// legacy formats are kept working with sensible fallbacks.
// ==========================================================================

import { delimitMath } from '../../utils/mathDelimit';

export const PRIORITY_META = {
    MUST_DO_PARETO: { label: 'Must Do', short: 'Must', tone: 'gold', rank: 0 },
    HIGH: { label: 'High Yield', short: 'High', tone: 'accent', rank: 1 },
    MEDIUM: { label: 'Core', short: 'Core', tone: 'sky', rank: 2 },
    LOW: { label: 'Good to Know', short: 'Low', tone: 'muted', rank: 3 },
};

const priorityKey = (raw) => {
    if (!raw) return 'MEDIUM';
    const v = String(raw).toUpperCase();
    if (v.includes('MUST') || v.includes('PARETO')) return 'MUST_DO_PARETO';
    if (v === 'HIGH' || v === 'P1' || v.includes('HIGH')) return 'HIGH';
    if (v === 'LOW' || v === 'P3') return 'LOW';
    return 'MEDIUM';
};

/** "Tier 1: Weak" -> { level: 1, label: 'Foundational' } */
const tierMeta = (raw) => {
    if (!raw) return null;
    const m = String(raw).match(/(\d)/);
    const level = m ? Number(m[1]) : null;
    const labels = { 1: 'Foundational', 2: 'Intermediate', 3: 'Advanced' };
    return { level, label: labels[level] || String(raw).split(':').pop().trim(), raw };
};

/** "step_4" -> 4, "start" -> 0, "end" -> Infinity */
export const placementToStep = (placement) => {
    if (!placement || placement === 'start') return 0;
    if (placement === 'end') return Infinity;
    const m = String(placement).match(/(\d+)/);
    return m ? Number(m[1]) : 0;
};

const fromBatchSchema = (deriv, dIdx) => {
    const answer = deriv.answer || {};
    const steps = (answer.steps || []).map((s, i) => ({
        no: s.step_no ?? i + 1,
        text: delimitMath(s.text || ''),
        equations: (s.equations || []).filter(Boolean),
        justification: s.justification ? delimitMath(s.justification) : null,
    }));

    const diagrams = (answer.diagrams || []).map((d, i) => ({
        id: d.diagram_id || `${deriv.derivation_id}_D${i + 1}`,
        placement: d.placement || 'start',
        atStep: placementToStep(d.placement),
        caption: delimitMath(d.caption || ''),
        svg: d.svg || null,
        image: null,
        labels: d.required_labels_drawn || [],
    }));

    const pKey = priorityKey(deriv.priority);

    return {
        id: deriv.derivation_id || `D${dIdx + 1}`,
        code: deriv.derivation_id || `D${dIdx + 1}`,
        chapter: deriv.chapter || '',
        title: (deriv.title || 'Untitled derivation').trim(),
        marks: deriv.total_marks || 3,
        section: deriv.section || null,
        priorityKey: pKey,
        priority: PRIORITY_META[pKey],
        tier: tierMeta(deriv.student_tier),
        pyq: deriv.pyq_citations || [],
        howAsked: (deriv.how_asked || []).map((h) =>
            typeof h === 'string'
                ? { question: delimitMath(h), type: 'derive', source: null }
                : { ...h, question: delimitMath(h.question || '') }
        ),
        keywords: deriv.trigger_keywords || [],
        anchor: deriv.memory_anchor
            ? {
                  start_with: delimitMath(deriv.memory_anchor.start_with || ''),
                  key_trick: delimitMath(deriv.memory_anchor.key_trick || ''),
                  land_at: delimitMath(deriv.memory_anchor.land_at || ''),
              }
            : null,
        marking: (deriv.marking_scheme || []).map((m) => ({
            checkpoint: delimitMath(m.checkpoint || ''),
            marks: Number(m.marks) || 0,
            atSteps: m.at_steps || [],
        })),
        setup: (answer.setup || []).map(delimitMath),
        diagrams,
        steps,
        result: answer.final_result
            ? {
                  latex: answer.final_result.latex || '',
                  condition: answer.final_result.condition ? delimitMath(answer.final_result.condition) : null,
                  text: delimitMath(answer.final_result.text || ''),
              }
            : null,
        alternates: (deriv.accepted_alternate_methods || []).map(delimitMath),
        mistakes: (deriv.common_mistakes || []).map((m) =>
            typeof m === 'string'
                ? { mistake: delimitMath(m), marks_lost_at: null, correct_practice: null }
                : {
                      ...m,
                      mistake: delimitMath(m.mistake || ''),
                      correct_practice: m.correct_practice ? delimitMath(m.correct_practice) : null,
                  }
        ),
        linkedQs: (deriv.exam_extras?.linked_questions || []).map((q) => ({
            ...q,
            question: delimitMath(q.question || ''),
            answer: delimitMath(q.answer || ''),
        })),
        trap: deriv.exam_extras?.numerical_trap
            ? {
                  ...deriv.exam_extras.numerical_trap,
                  pattern: delimitMath(deriv.exam_extras.numerical_trap.pattern || ''),
                  key_step: delimitMath(deriv.exam_extras.numerical_trap.key_step || ''),
              }
            : null,
        verified: !!deriv.verification,
        links: deriv.system_links || null,
    };
};

const fromChapterDerivations = (deriv, dIdx) => {
    const timeline = deriv.derivation_timeline || [];
    const steps = timeline.map((step, i) => {
        let eqs = step.substitution_matrix?.algebraic_progression?.filter(Boolean) || [];
        if (!eqs.length && step.mathematical_line) eqs = [step.mathematical_line];
        return {
            no: step.step_number || i + 1,
            text: delimitMath(step.exact_board_text || step.paper_script || ''),
            equations: eqs,
            diagram: step.step_diagram?.has_inline_drawing
                ? step.step_diagram
                : step.embedded_diagram?.requires_diagram
                ? step.embedded_diagram
                : null,
        };
    });
    const last = steps[steps.length - 1];
    const image = deriv.image || deriv.image_path || null;
    const diagrams = [];
    if (image) diagrams.push({ id: `${deriv.derivation_id}-img`, placement: 'start', atStep: 0, caption: '', svg: null, image, labels: [] });
    steps.forEach((s) => {
        if (s.diagram && !image) {
            diagrams.push({
                id: s.diagram.diagram_id || `${deriv.derivation_id}-d${s.no}`,
                placement: `step_${s.no}`,
                atStep: s.no,
                caption: delimitMath(s.diagram.drawing_instruction || ''),
                svg: null,
                image: null,
                instruction: !image ? delimitMath(s.diagram.drawing_instruction || '') : null,
                labels: [],
            });
        }
    });
    const pKey = priorityKey(deriv.meta?.cbse_frequency);
    return {
        id: deriv.derivation_id || `D${dIdx + 1}`,
        code: deriv.derivation_id || `D${dIdx + 1}`,
        chapter: '',
        title: delimitMath(deriv.meta?.derivation_title || 'Untitled derivation').trim(),
        marks: deriv.meta?.total_marks || 3,
        section: deriv.meta?.total_marks === 5 ? 'E' : 'C',
        priorityKey: pKey,
        priority: PRIORITY_META[pKey],
        tier: null,
        pyq: (deriv.meta?.historical_occurrence_years || []).map(String),
        howAsked: (deriv.examiner_overview?.asked_as_stems || []).map((q) => ({ question: delimitMath(q), type: 'derive', source: null })),
        keywords: [...new Set(timeline.flatMap((s) => s.score_trigger_keywords || s.trigger_keywords || []))].slice(0, 8),
        anchor: null,
        marking: Object.entries(deriv.examiner_overview?.marking_distribution || {}).map(([checkpoint, marks]) => ({
            checkpoint: delimitMath(checkpoint.replace(/_/g, ' ')),
            marks: Number(marks) || 0,
            atSteps: [],
        })),
        setup: [],
        diagrams,
        steps,
        result: last?.equations?.length ? { latex: last.equations[last.equations.length - 1], condition: null, text: '' } : null,
        alternates: [],
        mistakes: (deriv.topper_scoring_notes || []).map((n) => ({ mistake: delimitMath(n), marks_lost_at: null, correct_practice: null, isNote: true })),
        linkedQs: [],
        trap: null,
        verified: false,
        links: null,
    };
};

const fromLegacyObject = (deriv, dIdx) => {
    const raw = deriv.derivation?.steps || [];
    const image = deriv.image || deriv.image_path || null;
    const steps = raw.map((s, i) => ({ no: s.step_number || i + 1, text: delimitMath(s.text || ''), equations: s.latex ? [s.latex] : [] }));
    const diagrams = [];
    if (image || deriv.diagram_description) {
        diagrams.push({
            id: `${deriv.id || dIdx}-diag`,
            placement: 'start',
            atStep: 0,
            caption: delimitMath(deriv.diagram_description || ''),
            svg: null,
            image,
            instruction: !image ? delimitMath(deriv.diagram_description || '') : null,
            labels: [],
        });
    }
    const pKey = priorityKey(deriv.priority);
    return {
        id: deriv.id || `D${dIdx + 1}`,
        code: deriv.id || `D${dIdx + 1}`,
        chapter: '',
        title: delimitMath(deriv.title || 'Untitled derivation').trim(),
        marks: deriv.marks || 3,
        section: deriv.marks === 5 ? 'E' : 'C',
        priorityKey: pKey,
        priority: PRIORITY_META[pKey],
        tier: null,
        pyq: [],
        howAsked: (deriv.derivation?.question_forms || deriv.question_forms || []).map((q) => ({ question: delimitMath(q), type: 'derive', source: null })),
        keywords: [],
        anchor: null,
        marking: [],
        setup: (deriv.derivation?.given_assumptions || []).map(delimitMath),
        diagrams,
        steps,
        result: deriv.derivation?.final_result
            ? { latex: deriv.derivation.final_result.latex || '', condition: null, text: delimitMath(deriv.derivation.final_result.text || '') }
            : null,
        alternates: [],
        mistakes: (deriv.derivation?.examiner_notes || deriv.examiner_notes || []).map((n) => ({ mistake: delimitMath(n), marks_lost_at: null, correct_practice: null, isNote: true })),
        linkedQs: [],
        trap: null,
        verified: false,
        links: null,
    };
};

export const normalizeDerivations = (data) => {
    if (!data) return [];
    if (Array.isArray(data) && data.some((x) => Array.isArray(x?.derivations))) {
        return data.flatMap((b) => b.derivations || []).map(fromBatchSchema);
    }
    if (Array.isArray(data) && data.some((x) => Array.isArray(x?.chapter_derivations))) {
        return data.flatMap((x) => x.chapter_derivations || []).map(fromChapterDerivations);
    }
    if (Array.isArray(data?.derivations)) {
        return data.derivations.map(fromLegacyObject);
    }
    return [];
};
