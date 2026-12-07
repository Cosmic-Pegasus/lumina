/**
 * Utilities for CBSE Class 12 Writing Skills (schema_version: "writing-1.0").
 * Handles batch normalization, dynamic word-limit targets, and progressive 3-level paths.
 */

export const WRITING_TIER_PROFILES = {
  weak: {
    id: 'weak',
    levelNum: 1,
    shortName: 'Starter',
    name: 'Level 1 · Starter',
    tagline: 'Format, Layout & Basics',
  },
  moderate: {
    id: 'moderate',
    levelNum: 2,
    shortName: 'Standard',
    name: 'Level 2 · Standard',
    tagline: 'All Question Types & PYQ Models',
  },
  topper: {
    id: 'topper',
    levelNum: 3,
    shortName: 'Topper',
    name: 'Level 3 · Topper',
    tagline: 'Flow, Upgrades & Full Marks',
  },
};

export const ALL_WRITING_UNITS = [
  { id: 'notice', title: 'Notice Writing', slot: 'Q3', marks: 4 },
  { id: 'invitations', title: 'Invitations (Formal Card, Formal Letter, Informal Letter)', slot: 'Q4', marks: 4 },
  { id: 'reply', title: 'Replies to Invitations (Acceptance & Refusal)', slot: 'Q4', marks: 4 },
  { id: 'letter_to_editor', title: 'Letter to the Editor', slot: 'Q5', marks: 5 },
  { id: 'job_application', title: 'Job Application with Bio-Data', slot: 'Q5', marks: 5 },
  { id: 'article', title: 'Article Writing', slot: 'Q6', marks: 5 },
  { id: 'report', title: 'Report Writing (Newspaper & School Magazine)', slot: 'Q6', marks: 5 },
];

export function isWritingV2Schema(raw) {
  if (!raw) return false;
  if (Array.isArray(raw)) {
    return raw.some((item) => item?.schema_version === 'writing-1.0');
  }
  return raw?.schema_version === 'writing-1.0';
}

export function normalizeWritingV2(raw, skillId = 'notice') {
  const batches = Array.isArray(raw) ? raw : [raw];
  const merged = {
    schema_version: 'writing-1.0',
    skillId,
    unit_id: '',
    meta: {},
    level_1_weak: null,
    level_2_moderate: null,
    level_3_topper: null,
    quick_revision: null,
    qa_audit: null,
  };

  for (const batch of batches) {
    if (!batch || typeof batch !== 'object') continue;
    if (batch.unit_id) merged.unit_id = batch.unit_id;
    if (batch.meta) merged.meta = { ...merged.meta, ...batch.meta };
    if (batch.level_1_weak) merged.level_1_weak = batch.level_1_weak;
    if (batch.level_2_moderate) merged.level_2_moderate = batch.level_2_moderate;
    if (batch.level_3_topper) merged.level_3_topper = batch.level_3_topper;
    if (batch.quick_revision) merged.quick_revision = batch.quick_revision;
    if (batch.qa_audit) merged.qa_audit = batch.qa_audit;
  }

  return merged;
}

export function countWords(text = '') {
  const cleaned = String(text)
    .replace(/\[(.*?)\]/g, '$1')
    .trim();
  if (!cleaned) return 0;
  return cleaned.split(/\s+/).filter(Boolean).length;
}

export function parseWordTarget(wordLimitStr = '~50 words') {
  const rangeMatch = String(wordLimitStr).match(/(\d+)\s*[-–to]+\s*(\d+)/i);
  if (rangeMatch) {
    const min = Number(rangeMatch[1]);
    const max = Number(rangeMatch[2]);
    return { target: Math.round((min + max) / 2), min, max, label: wordLimitStr };
  }
  const singleMatch = String(wordLimitStr).match(/(\d+)/);
  if (singleMatch) {
    const target = Number(singleMatch[1]);
    const pad = Math.max(5, Math.round(target * 0.1));
    return { target, min: Math.max(10, target - pad), max: target + pad, label: wordLimitStr };
  }
  return { target: 50, min: 45, max: 55, label: wordLimitStr || '~50 words' };
}

export function getTierGoal(data, tierId) {
  if (tierId === 'weak') return data.level_1_weak?.goal || '';
  if (tierId === 'moderate') return data.level_2_moderate?.goal || '';
  return data.level_3_topper?.goal || '';
}

export function getUnlockedLevelNum(progress, selectedTier) {
  const tierLevel = WRITING_TIER_PROFILES[selectedTier]?.levelNum || 1;
  const highest = progress?.unlockedLevel || 1;
  return Math.max(tierLevel, highest);
}

/**
 * Builds the progressive guided study path:
 * - weak (Level 1): L1 steps only
 * - moderate (Level 2): L1 + L2 steps
 * - topper (Level 3): L1 + L2 + L3 + Quick Revision steps
 */
export function buildWritingPath(data, tierId = 'weak') {
  const maxLevel = WRITING_TIER_PROFILES[tierId]?.levelNum || 1;
  const l1 = data.level_1_weak || {};
  const l2 = data.level_2_moderate || {};
  const l3 = data.level_3_topper || {};
  const qr = data.quick_revision || {};

  const steps = [];
  const pushStep = (level, id, title, stageTitle, payload = {}) => {
    steps.push({ id, level, title, stageTitle, ...payload });
  };

  // Stage 1: Foundation & Format (Level 1)
  if (l1.quick_overview || data.meta?.rubric?.length) {
    pushStep(1, 'l1-overview', 'Overview & Rubric', 'Level 1 · Foundation');
  }
  if (l1.format_layouts?.length) {
    pushStep(1, 'l1-blueprint', 'Format Blueprint', 'Level 1 · Foundation');
  }
  if (l1.ready_templates?.length) {
    pushStep(1, 'l1-templates', 'Ready Templates', 'Level 1 · Foundation');
  }
  if (l1.must_follow_rules?.length || l1.level_1_checklist?.length) {
    pushStep(1, 'l1-rules', 'Rules & L1 Check', 'Level 1 · Foundation');
  }

  // Stage 2: Board Patterns & Models (Level 2)
  if (maxLevel >= 2 && data.level_2_moderate) {
    if (l2.question_types?.length) {
      pushStep(2, 'l2-types', 'Question Types', 'Level 2 · Board Mastery');
    }
    if (l2.model_answers?.length) {
      pushStep(2, 'l2-models', `PYQ Models (${l2.model_answers.length})`, 'Level 2 · Board Mastery');
    }
    if (l2.bad_vs_good_example) {
      pushStep(2, 'l2-clinic', '1.5/4 vs 4/4 Clinic', 'Level 2 · Board Mastery');
    }
    if (l2.common_mistakes?.length || l2.level_2_checklist?.length) {
      pushStep(2, 'l2-traps', 'Traps & L2 Check', 'Level 2 · Board Mastery');
    }
  }

  // Stage 3: Topper Polish & Pre-Exam Recap (Level 3)
  if (maxLevel >= 3 && data.level_3_topper) {
    if (l3.paragraph_plan?.length) {
      pushStep(3, 'l3-plan', 'Line-by-Line Budget', 'Level 3 · Topper Craft');
    }
    if (l3.better_lines?.length) {
      pushStep(3, 'l3-upgrades', 'Line Upgrades', 'Level 3 · Topper Craft');
    }
    if (l3.using_question_hints || l3.which_question_to_pick?.applicable || l3.level_3_checklist?.length) {
      pushStep(3, 'l3-hints', 'Prompt Hints & Check', 'Level 3 · Topper Craft');
    }
    if (qr.format_order?.length || qr.final_check_before_submitting?.length) {
      pushStep(3, 'rev-recap', 'Quick Revision', 'Level 3 · Topper Craft');
    }
  }

  // Group steps into stages for the Journey Sidebar & Mobile Sheet
  const stages = [];
  const stageMap = new Map();
  steps.forEach((step, index) => {
    if (!stageMap.has(step.stageTitle)) {
      const stage = { title: step.stageTitle, level: step.level, stepIndices: [] };
      stageMap.set(step.stageTitle, stage);
      stages.push(stage);
    }
    stageMap.get(step.stageTitle).stepIndices.push(index);
  });

  return { steps, stages, maxLevel };
}

export function loadWritingProgress(unitId) {
  if (!unitId) return { tier: null, unlockedLevel: 1, completedIds: [], stepIndex: 0 };
  try {
    const raw = localStorage.getItem(`lumina_writing_v2_${unitId}`);
    if (!raw) return { tier: null, unlockedLevel: 1, completedIds: [], stepIndex: 0 };
    const parsed = JSON.parse(raw);
    return {
      tier: parsed.tier || null,
      unlockedLevel: parsed.unlockedLevel || 1,
      completedIds: Array.isArray(parsed.completedIds) ? parsed.completedIds : [],
      stepIndex: typeof parsed.stepIndex === 'number' ? parsed.stepIndex : 0,
    };
  } catch {
    return { tier: null, unlockedLevel: 1, completedIds: [], stepIndex: 0 };
  }
}

export function saveWritingProgress(unitId, progress) {
  if (!unitId) return;
  try {
    localStorage.setItem(`lumina_writing_v2_${unitId}`, JSON.stringify(progress));
  } catch {
    // ignore quota issues
  }
}

