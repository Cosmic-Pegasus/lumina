/**
 * Safe ?raw loader & normalizer for CBSE Writing Practice (schema_version: "writing-practice-1.0").
 * Uses Vite ?raw glob so 0-byte placeholder JSON files never crash Vite's JSON parser at build time.
 */

const PRACTICE_FILES = import.meta.glob(
  '../../data/Boards/English/WritingSkills/practice/*.json',
  { query: '?raw', import: 'default' }
);

const LEGACY_PRACTICE_ALIAS = {
  formal_invitation: 'invitations',
  informal_invitation: 'invitations',
  formal_reply: 'reply',
};

export async function loadWritingPracticeUnit(skillId) {
  const normalizedId = LEGACY_PRACTICE_ALIAS[skillId?.toLowerCase()] || skillId?.toLowerCase();
  const targetSuffix = `/practice/${normalizedId}.json`;
  const entry = Object.entries(PRACTICE_FILES).find(([path]) => path.endsWith(targetSuffix));
  if (!entry) return { status: 'missing', data: null };

  try {
    const rawText = await entry[1]();
    if (!rawText || !String(rawText).trim()) {
      return { status: 'empty', data: null };
    }
    const parsed = JSON.parse(rawText);
    return { status: 'ready', data: normalizeWritingPractice(parsed, normalizedId) };
  } catch (err) {
    console.error('Failed to parse writing practice JSON:', err);
    return { status: 'error', data: null };
  }
}

export function normalizeWritingPractice(raw, skillId = 'notice') {
  const batches = Array.isArray(raw) ? raw : [raw];
  const merged = {
    schema_version: 'writing-practice-1.0',
    skillId,
    unit_id: '',
    meta: {},
    level_1_weak: null,
    level_2_moderate: null,
    level_3_topper: null,
    qa_audit: null,
  };

  for (const batch of batches) {
    if (!batch || typeof batch !== 'object') continue;
    if (batch.unit_id) merged.unit_id = batch.unit_id;
    if (batch.meta) merged.meta = { ...merged.meta, ...batch.meta };
    if (batch.level_1_weak) merged.level_1_weak = batch.level_1_weak;
    if (batch.level_2_moderate) merged.level_2_moderate = batch.level_2_moderate;
    if (batch.level_3_topper) merged.level_3_topper = batch.level_3_topper;
    if (batch.qa_audit) merged.qa_audit = batch.qa_audit;
  }

  return merged;
}

export function buildPracticeQueue(data) {
  if (!data) return { tasks: [], groups: [], availableLevels: [] };

  const tasks = [];
  const availableLevels = [];

  if (data.level_1_weak) {
    availableLevels.push(1);
    (data.level_1_weak.quick_mcqs || []).forEach((q, i) => {
      tasks.push({
        id: q.q_id || `l1-mcq-${i}`,
        level: 1,
        stageTitle: 'Level 1 · Starter Drills',
        kind: 'mcq',
        label: `Quick Check ${i + 1}`,
        item: q,
      });
    });
    (data.level_1_weak.guided_pyqs || []).forEach((q, i) => {
      tasks.push({
        id: q.q_id || `l1-pyq-${i}`,
        level: 1,
        stageTitle: 'Level 1 · Starter Drills',
        kind: 'pyq',
        variant: 'guided',
        label: q.sub_type || `Guided PYQ ${i + 1}`,
        item: q,
      });
    });
  }

  if (data.level_2_moderate) {
    availableLevels.push(2);
    (data.level_2_moderate.spot_the_mistake || []).forEach((q, i) => {
      tasks.push({
        id: q.q_id || `l2-fix-${i}`,
        level: 2,
        stageTitle: 'Level 2 · Board Mastery',
        kind: 'mistake',
        label: q.title || `Spot Mistake ${i + 1}`,
        item: q,
      });
    });
    (data.level_2_moderate.board_pyqs || []).forEach((q, i) => {
      tasks.push({
        id: q.q_id || `l2-pyq-${i}`,
        level: 2,
        stageTitle: 'Level 2 · Board Mastery',
        kind: 'pyq',
        variant: 'board',
        label: q.sub_type || `Board PYQ ${i + 1}`,
        item: q,
      });
    });
  }

  if (data.level_3_topper) {
    availableLevels.push(3);
    (data.level_3_topper.tricky_pyqs || []).forEach((q, i) => {
      tasks.push({
        id: q.q_id || `l3-pyq-${i}`,
        level: 3,
        stageTitle: 'Level 3 · Topper Challenge',
        kind: 'pyq',
        variant: 'topper',
        label: q.sub_type || `Tricky PYQ ${i + 1}`,
        item: q,
      });
    });
  }

  const groups = [];
  const groupMap = new Map();
  tasks.forEach((task, idx) => {
    if (!groupMap.has(task.stageTitle)) {
      const g = { title: task.stageTitle, level: task.level, taskIndices: [] };
      groupMap.set(task.stageTitle, g);
      groups.push(g);
    }
    groupMap.get(task.stageTitle).taskIndices.push(idx);
  });

  return { tasks, groups, availableLevels };
}

export function loadPracticeState(key) {
  if (!key) return { completed: [], mcqAnswers: {}, activeIndex: 0 };
  try {
    const raw = localStorage.getItem(`lumina_writing_prac_${key}`);
    if (!raw) return { completed: [], mcqAnswers: {}, activeIndex: 0 };
    const p = JSON.parse(raw);
    return {
      completed: Array.isArray(p.completed) ? p.completed : [],
      mcqAnswers: p.mcqAnswers || {},
      activeIndex: typeof p.activeIndex === 'number' ? p.activeIndex : 0,
      tier: ['weak', 'moderate', 'topper'].includes(p.tier) ? p.tier : null,
      revealed: p.revealed && typeof p.revealed === 'object' ? p.revealed : {},
    };
  } catch {
    return { completed: [], mcqAnswers: {}, activeIndex: 0 };
  }
}

export function savePracticeState(key, state) {
  if (!key) return;
  try {
    localStorage.setItem(`lumina_writing_prac_${key}`, JSON.stringify(state));
  } catch {
    // ignore
  }
}

