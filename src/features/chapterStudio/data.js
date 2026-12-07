// Normalises the four Chapter 2 JSON sources (cheat book, derivations, graphs,
// questions) into one relational registry. Every derivation / graph / question
// lives in exactly one place here; everything else refers to it by id.
import cheatbookRaw from '../../data/Boards/Physics/electrostaticpotentialandcapicitance.json';
import derivationsRaw from '../../data/Boards/Physics/Derivations/electrostaticpotentialandcapicitance.json';
import graphsRaw from '../../data/Boards/Physics/Graphs/electrostaticpotentialandcapicitance.json';
import questionsRaw from '../../data/Boards/Physics/Questions/electrostaticpotentialandcapicitance.json';

// Some batches wrap ids in "$...$" (e.g. "$DERIV_01$"). Strip those, but leave real
// inline maths such as "$Q$" untouched by requiring an underscore inside.
const WRAPPED_ID = /^\$([A-Z]+_[A-Z0-9_]+)\$$/;
function unwrap(value) {
    if (typeof value === 'string') {
        const m = value.match(WRAPPED_ID);
        return m ? m[1] : value;
    }
    if (Array.isArray(value)) return value.map(unwrap);
    if (value && typeof value === 'object') {
        const out = {};
        for (const k of Object.keys(value)) out[k] = unwrap(value[k]);
        return out;
    }
    return value;
}

const asArray = (v) => (Array.isArray(v) ? v : v ? [v] : []);

export function tierNumber(label) {
    const m = String(label || '').match(/Tier\s*(\d)/i);
    return m ? Number(m[1]) : 1;
}

export const TIERS = {
    1: { id: 1, name: 'Foundation', short: 'Foundation', target: '35+', blurb: 'Lock in the marks every examiner hands out.' },
    2: { id: 2, name: 'Booster', short: 'Booster', target: '55+', blurb: 'Numericals and reasoning that lift your score.' },
    3: { id: 3, name: 'Topper', short: 'Topper', target: '70', blurb: 'Traps, twists and the last few marks.' },
};

export const DAY_BUCKETS = [
    { id: '1-2 Days', numeral: '1–2', label: 'days left', mood: 'Urgent crunch', note: 'Only what scores. Nothing extra.', minDays: 1 },
    { id: '3-5 Days', numeral: '3–5', label: 'days left', mood: 'Steady pace', note: 'Every topic, one calm layer at a time.', minDays: 3 },
    { id: '6+ Days', numeral: '6+', label: 'days left', mood: 'Full mastery', note: 'Room to go deep and get it right.', minDays: 6 },
];

export function priorityInfo(raw) {
    const p = String(raw || '').toUpperCase();
    if (p.includes('MUST') || p.includes('PARETO')) return { key: 'must', label: 'Must do' };
    if (p.includes('HIGH')) return { key: 'high', label: 'High yield' };
    return { key: 'low', label: 'Good to know' };
}

export const LEVELS = [
    { key: 'level_1_pass_guarantee', n: 1, name: 'Basics', tier: 1 },
    { key: 'level_2_score_booster', n: 2, name: 'Booster', tier: 2 },
    { key: 'level_3_topper_zone', n: 3, name: 'Topper', tier: 3 },
];

function build() {
    const cheat = unwrap(cheatbookRaw);
    const head = cheat.find((b) => b.chapter_gameplan) || cheat[0];
    const meta = head.chapter_meta;
    const gameplan = head.chapter_gameplan;
    const registries = head.quick_link_registries || {};

    // ---- Topics -----------------------------------------------------------
    const topics = {};
    cheat.forEach((b) => asArray(b.chapter_topics).forEach((t) => {
        topics[t.topic_id] = { ...t, available: true };
    }));
    // Topics referenced by the plan but not yet authored become quiet placeholders.
    const mustDo = asArray(gameplan.must_do_topics_to_pass);
    const total = meta.total_topics || 12;
    for (let i = 1; i <= total; i++) {
        const id = `TOPIC_${String(i).padStart(2, '0')}`;
        if (!topics[id]) {
            const hint = mustDo.find((m) => m.topic_id === id);
            topics[id] = { topic_id: id, topic_title: hint?.topic_title || 'Topic in preparation', available: false };
        }
    }
    mustDo.forEach((m) => { if (topics[m.topic_id]) topics[m.topic_id].mustDo = m; });
    const topicOrder = Object.keys(topics).sort();

    // ---- Formulas (only defined inside the cheat book) --------------------
    const formulas = {};
    topicOrder.forEach((tid) => {
        const t = topics[tid];
        asArray(t.level_1_pass_guarantee?.formulas_and_examples).forEach((f) => {
            formulas[f.formula_id] = { ...f, topic_id: tid };
        });
    });

    // ---- Derivations: registry summary + full body when authored ----------
    const derivations = {};
    asArray(registries.derivations).forEach((r) => {
        derivations[r.deriv_id] = { id: r.deriv_id, title: r.title, finalLatex: r.final_formula_latex, marksLabel: r.usual_board_marks, priority: priorityInfo(r.priority), tier: tierNumber(r.target_tier), full: null };
    });
    asArray(derivationsRaw).flatMap((b) => asArray(b.derivations)).map(unwrap).forEach((d) => {
        const prev = derivations[d.derivation_id] || {};
        derivations[d.derivation_id] = {
            ...prev,
            id: d.derivation_id,
            title: d.title || prev.title,
            finalLatex: d.answer?.final_result?.latex || prev.finalLatex,
            marks: d.total_marks,
            marksLabel: d.total_marks ? `${d.total_marks} marks` : prev.marksLabel,
            priority: priorityInfo(d.priority),
            tier: tierNumber(d.student_tier),
            full: d,
        };
    });

    // ---- Graphs ------------------------------------------------------------
    const graphs = {};
    asArray(registries.graphs).forEach((r) => {
        graphs[r.graph_id] = { id: r.graph_id, title: r.title_and_axes, looksLike: r.what_the_graph_looks_like, asked: r.asked_in_board_exam, priority: priorityInfo(''), tier: 1, full: null };
    });
    const graphBatches = Array.isArray(graphsRaw) ? graphsRaw : [graphsRaw];
    graphBatches.flatMap((b) => asArray(b.graphs)).map(unwrap).forEach((g) => {
        const prev = graphs[g.graph_id] || {};
        graphs[g.graph_id] = {
            ...prev,
            id: g.graph_id,
            title: g.title || prev.title,
            looksLike: g.anatomy?.curve_shape || prev.looksLike,
            priority: priorityInfo(g.priority),
            tier: tierNumber(g.student_tier),
            full: g,
        };
    });

    // ---- Questions ---------------------------------------------------------
    const questions = {};
    asArray(questionsRaw).flatMap((b) => asArray(b.questions)).map(unwrap).forEach((q) => {
        questions[q.question_id] = { id: q.question_id, title: q.title, format: formatInfo(q.exam_format), marks: q.total_marks, tier: tierNumber(q.student_tier), priority: priorityInfo(q.priority), full: q };
    });

    const archetypes = {};
    asArray(registries.important_question_types).forEach((a) => { archetypes[a.arch_qid] = a; });

    // ---- Plans -------------------------------------------------------------
    const plans = {};
    asArray(gameplan.adaptive_progression_engine?.routing_matrix).forEach((p) => {
        plans[p.plan_id] = { ...p, tier: tierNumber(p.starting_tier) };
    });

    return {
        meta,
        gameplan,
        tips: head.board_exam_writing_tips,
        topics,
        topicOrder,
        formulas,
        derivations,
        derivationOrder: Object.keys(derivations).sort(),
        graphs,
        graphOrder: Object.keys(graphs).sort(),
        questions,
        questionOrder: Object.keys(questions).sort(),
        archetypes,
        plans,
    };
}

function formatInfo(raw) {
    const f = String(raw || '');
    const map = {
        '1M_MCQ': { key: 'mcq', label: 'MCQ', marks: 1 },
        '1M_AR': { key: 'ar', label: 'Assertion–Reason', marks: 1 },
        '2M_SA1': { key: 'sa1', label: 'Short answer', marks: 2 },
        '3M_SA2': { key: 'sa2', label: 'Short answer', marks: 3 },
        '4M_CASE': { key: 'case', label: 'Case study', marks: 4 },
        '5M_LA': { key: 'la', label: 'Long answer', marks: 5 },
    };
    return map[f] || { key: 'other', label: f.replace(/_/g, ' '), marks: null };
}

export const chapter = build();

export function findPlan(daysId, tier) {
    return Object.values(chapter.plans).find((p) => p.days_left_bucket === daysId && p.tier === tier) || null;
}

// What kind of thing an id points at.
export function refKind(id) {
    if (!id) return null;
    if (id.startsWith('DERIV_')) return 'deriv';
    if (id.startsWith('GRAPH_')) return 'graph';
    if (id.startsWith('FORM_')) return 'formula';
    if (id.startsWith('ARCH_Q')) return 'arch';
    if (id.startsWith('Q_')) return 'question';
    if (id.startsWith('TOPIC_')) return 'topic';
    return null;
}

export function shortId(id) {
    const m = String(id).match(/(\d+)(?:_(\d+))?$/);
    if (!m) return id;
    return m[2] ? `${Number(m[1])}.${Number(m[2])}` : String(Number(m[1])).padStart(2, '0');
}

// Pull the option letter out of an MCQ / AR boxed answer like "\boxed{\text{(B) } ...}".
export function correctOptionKey(q) {
    const latex = q?.answer?.final_result?.latex || '';
    const m = latex.match(/\(([A-D])\)/);
    return m ? m[1] : null;
}

// Build the ordered checklist for a plan. Items whose content is not authored yet
// are returned separately so they never block graduation.
export function planItems(plan) {
    if (!plan) return { stages: [], all: [], pending: 0 };
    const levelKeys = asArray(plan.assigned_note_levels);
    const notes = [];
    plan.assigned_topic_ids_in_order.forEach((tid) => {
        levelKeys.forEach((lk) => {
            const lvl = LEVELS.find((l) => l.key === lk);
            notes.push({ key: `note:${tid}:${lvl.n}`, kind: 'note', id: tid, level: lvl.n, available: !!chapter.topics[tid]?.available });
        });
    });
    const derivs = plan.assigned_deriv_ids.map((id) => ({ key: `deriv:${id}`, kind: 'deriv', id, available: !!chapter.derivations[id]?.full }));
    const graphs = plan.assigned_graph_ids.map((id) => ({ key: `graph:${id}`, kind: 'graph', id, available: !!chapter.graphs[id]?.full }));
    const qs = plan.assigned_question_ids.map((id) => ({ key: `q:${id}`, kind: 'question', id, available: !!chapter.questions[id] }));
    const steps = asArray(plan.step_by_step_execution_instructions).map((s) => s.replace(/^Step\s*\d+:\s*/i, ''));
    const stages = [
        { key: 'note', title: 'Read the notes', verb: 'Read', items: notes, instruction: steps[0] },
        { key: 'deriv', title: 'Write the derivations', verb: 'Derive', items: derivs, instruction: steps[1] },
        { key: 'graph', title: 'Sketch the graphs', verb: 'Sketch', items: graphs, instruction: steps[2] },
        { key: 'question', title: 'Solve the questions', verb: 'Solve', items: qs, instruction: steps[3] },
    ];
    const all = stages.flatMap((s) => s.items);
    return { stages, all, pending: all.filter((i) => !i.available).length };
}
