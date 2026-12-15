/**
 * Helpers for the calm, guided reading experience:
 * reading-time estimates, "where am I" labels and gentle encouragement copy.
 */

const WORDS_PER_MINUTE = 150; // study pace, slower than casual reading
const SKIP_KEYS = new Set(['id', 'index', 'type', 'levelNum', 'stageId', 'stageLabel', 'newLabel', 'tierMeta', 'checklistKey']);

function countWords(value, depth = 0) {
  if (value == null || depth > 6) return 0;
  if (typeof value === 'string') {
    const trimmed = value.trim();
    return trimmed ? trimmed.split(/\s+/).length : 0;
  }
  if (Array.isArray(value)) return value.reduce((sum, v) => sum + countWords(v, depth + 1), 0);
  if (typeof value === 'object') {
    return Object.entries(value).reduce(
      (sum, [key, v]) => (SKIP_KEYS.has(key) ? sum : sum + countWords(v, depth + 1)),
      0
    );
  }
  return 0;
}

/** Approximate minutes a student needs for one guided step (at least 1). */
export function estimateStepMinutes(step, data) {
  if (!step) return 1;
  let words = 0;
  if (step.type === 'l1_snapshot') {
    words = countWords([data?.level1?.in_20_seconds, data?.level1?.setting_and_background]);
  } else if (step.type === 'l1_poem_text') {
    words = countWords((step.poetryText?.lines || []).map((l) => l?.text || l));
  } else if (step.type === 'l1_scene') {
    // Scenes are what students spend the most time on: include the verse lines when present
    words = countWords(step.scene);
  } else {
    // Skip the duplicated title/subtitle so short steps stay short
    const { title, subtitle, shortTitle, ...rest } = step;
    words = countWords(rest);
  }
  return Math.max(1, Math.round(words / WORDS_PER_MINUTE));
}

export function estimatePathMinutes(steps, data, completedIds = []) {
  return steps
    .filter((s) => !completedIds.includes(s.id))
    .reduce((sum, s) => sum + estimateStepMinutes(s, data), 0);
}

export function formatMinutes(mins) {
  if (mins <= 0) return 'Done';
  if (mins < 60) return `${mins} min`;
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return m ? `${h} h ${m} min` : `${h} h`;
}

export function stripLevelPrefix(label) {
  return String(label || '').replace(/^Level\s*\d+\s*·\s*/i, '');
}

/** Clean, student-friendly title for a step (drops codes like "S1:"). */
export function friendlyStepTitle(step) {
  if (!step) return '';
  if (step.type === 'l1_scene' && step.scene?.title) return step.scene.title;
  return String(step.title || '').replace(/\s*\(\d+(?:\s*[A-Za-z]+)?\)\s*$/, '');
}

/** Where the step sits inside its stage: { stage, position, total }. */
export function locateStep(path, step) {
  const stage = path?.stages?.find((s) => s.id === step?.stageId);
  if (!stage) return { stage: null, position: 1, total: 1 };
  const position = stage.steps.findIndex((s) => s.id === step.id) + 1;
  return { stage, position: Math.max(1, position), total: stage.steps.length };
}

/** Short noun used in "Scene 2 of 8" style labels. */
export function stepUnitNoun(step, data) {
  if (step?.type === 'l1_scene') return data?.isPoem ? 'Part' : 'Scene';
  return 'Step';
}

const CHEERS = ['Nice work', 'Good going', 'One more done', 'Steady progress', 'Well read', 'You’re on track'];

export function pickCheer(seed = 0) {
  return CHEERS[Math.abs(seed) % CHEERS.length];
}
