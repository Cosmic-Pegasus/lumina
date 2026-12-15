/**
 * Adapts the Writing Skills path to the calm, guided frame used by Literature:
 * smaller named stages, friendly step titles, one-line promises and time estimates.
 */

const STEP_COPY = {
  'l1-overview': {
    stage: 'Know the format',
    title: 'What this question asks',
    short: 'What it asks',
    sub: 'How the marks are split, in one calm glance.',
  },
  'l1-blueprint': {
    stage: 'Know the format',
    title: 'The format, part by part',
    short: 'Format blueprint',
    sub: 'Tap any part of the sheet to see exactly where it goes and why.',
  },
  'l1-templates': {
    stage: 'Write it right',
    title: 'Ready-to-use templates',
    short: 'Ready templates',
    sub: 'Fill in the blanks and you already have a full-format answer.',
  },
  'l1-rules': {
    stage: 'Write it right',
    title: 'Rules that save marks',
    short: 'Rules & check',
    sub: 'A handful of rules, then a quick self-check.',
  },
  'l2-types': {
    stage: 'How the board asks',
    title: 'Every way the board asks it',
    short: 'Question types',
    sub: 'Same format, small changes. Learn what changes for each type.',
  },
  'l2-models': {
    stage: 'How the board asks',
    title: 'Full-mark answers from past papers',
    short: 'PYQ models',
    sub: 'Read the question, see the answer, then see why it scores full marks.',
  },
  'l2-clinic': {
    stage: 'Where marks are lost',
    title: 'Why one answer lost marks',
    short: 'Score clinic',
    sub: 'A real-style answer, what went wrong, and how to fix it.',
  },
  'l2-traps': {
    stage: 'Where marks are lost',
    title: 'Traps to avoid',
    short: 'Traps & check',
    sub: 'What not to write, and what to write instead.',
  },
  'l3-plan': {
    stage: 'Topper writing',
    title: 'Your word budget',
    short: 'Word budget',
    sub: 'How many words each part deserves, so nothing runs long.',
  },
  'l3-upgrades': {
    stage: 'Topper writing',
    title: 'Upgrade your lines',
    short: 'Line upgrades',
    sub: 'Try saying it better yourself, then tap to see the board phrasing.',
  },
  'l3-hints': {
    stage: 'Exam-day ready',
    title: "Use the question's clues",
    short: 'Prompt clues',
    sub: 'Every clue in the question is a content mark waiting for you.',
  },
  'rev-recap': {
    stage: 'Exam-day ready',
    title: 'Last look before the exam',
    short: 'Final recap',
    sub: 'The order, three reminders and a final check. That is all you need.',
  },
};

export function writingStepCopy(stepId) {
  return STEP_COPY[stepId] || { stage: 'Study', title: stepId, short: stepId, sub: '' };
}

function countWordsDeep(value) {
  if (value == null) return 0;
  if (typeof value === 'string') return value.trim() ? value.trim().split(/\s+/).length : 0;
  if (typeof value === 'number' || typeof value === 'boolean') return 0;
  if (Array.isArray(value)) return value.reduce((n, v) => n + countWordsDeep(v), 0);
  return Object.values(value).reduce((n, v) => n + countWordsDeep(v), 0);
}

function stepSource(stepId, data) {
  const l1 = data.level_1_weak || {};
  const l2 = data.level_2_moderate || {};
  const l3 = data.level_3_topper || {};
  const qr = data.quick_revision || {};
  switch (stepId) {
    case 'l1-overview':
      return [l1.quick_overview, data.meta?.rubric, data.meta?.format_marking_rule];
    case 'l1-blueprint':
      return (l1.format_layouts || []).slice(0, 1);
    case 'l1-templates':
      return (l1.ready_templates || []).slice(0, 1);
    case 'l1-rules':
      return [l1.must_follow_rules, l1.level_1_checklist];
    case 'l2-types':
      return l2.question_types;
    case 'l2-models':
      return (l2.model_answers || []).slice(0, 2);
    case 'l2-clinic':
      return l2.bad_vs_good_example;
    case 'l2-traps':
      return [l2.common_mistakes, l2.level_2_checklist];
    case 'l3-plan':
      return l3.paragraph_plan;
    case 'l3-upgrades':
      return l3.better_lines;
    case 'l3-hints':
      return [l3.using_question_hints, l3.which_question_to_pick, l3.level_3_checklist];
    case 'rev-recap':
      return qr;
    default:
      return null;
  }
}

const HANDS_ON = new Set(['l1-blueprint', 'l1-templates', 'l2-models', 'l3-upgrades']);

export function estimateWritingStepMinutes(step, data) {
  const words = countWordsDeep(stepSource(step.id, data));
  const reading = words / 150;
  return Math.max(1, Math.round(reading + (HANDS_ON.has(step.id) ? 1.5 : 0.5)));
}

/** Converts buildWritingPath() output into the shape the calm shell expects. */
export function toCalmWritingPath(rawPath, data) {
  const stageMap = new Map();
  const stages = [];
  const steps = rawPath.steps.map((step, index) => {
    const copy = writingStepCopy(step.id);
    const stageId = `L${step.level}-${copy.stage}`;
    const calmStep = {
      ...step,
      index,
      levelNum: step.level,
      stageId,
      stageLabel: `Level ${step.level} · ${copy.stage}`,
      friendlyTitle: copy.title,
      shortTitle: copy.short,
      subtitle: copy.sub,
      minutes: estimateWritingStepMinutes(step, data),
    };
    if (!stageMap.has(stageId)) {
      const stage = { id: stageId, levelNum: step.level, label: calmStep.stageLabel, steps: [] };
      stageMap.set(stageId, stage);
      stages.push(stage);
    }
    stageMap.get(stageId).steps.push(calmStep);
    return calmStep;
  });
  return { steps, stages, maxLevel: rawPath.maxLevel };
}

export function minutesLeftIn(steps, completedIds = []) {
  return steps.filter((s) => !completedIds.includes(s.id)).reduce((n, s) => n + (s.minutes || 1), 0);
}
