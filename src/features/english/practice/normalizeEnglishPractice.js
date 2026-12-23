/**
 * Builds an ordered, cumulative Practice Curriculum for Schema (practice-1.0, 1.1 & 1.2):
 *   - 'weak'     -> Level 1 only (Level 2 & 3 locked until L1 completed)
 *   - 'moderate' -> Level 1 + Level 2 (Level 3 locked until L1+L2 completed)
 *   - 'topper'   -> Level 1 + Level 2 + Level 3 (All 21+ tasks available)
 */

export const PRACTICE_TIER_PROFILES = {
  weak: {
    id: 'weak',
    levelNum: 1,
    name: 'Level 1 · Foundation Practice',
    shortName: 'Level 1',
    target: 'Lock In Core Facts & Guided Extract',
    description: '5 quick-check MCQs, 1 guided extract with hints, and 3 foundational 2-mark board questions.',
    nextTier: 'moderate',
    nextLabel: 'Level 2 · Board Practice',
  },
  moderate: {
    id: 'moderate',
    levelNum: 2,
    name: 'Level 2 · Board Practice',
    shortName: 'Level 2',
    target: 'L1 Basics + 85% PYQ Extracts & 5M',
    description: 'Includes Level 1 plus 2 unassisted Board Extracts (with A/R), 4 board 2M PYQs, and 1 standard 5M essay.',
    nextTier: 'topper',
    nextLabel: 'Level 3 · Topper Practice',
  },
  topper: {
    id: 'topper',
    levelNum: 3,
    name: 'Level 3 · Topper Practice',
    shortName: 'Level 3',
    target: 'All Levels (L1 + L2 + L3)',
    description: 'Includes all Level 1 & 2 practice plus Tricky Inference Extract, Trap Shields, and Cross-Chapter 5M essays.',
    nextTier: null,
    nextLabel: null,
  },
};

export function normalizeEnglishPractice(rawContent) {
  if (!rawContent) return null;
  const merged = Array.isArray(rawContent)
    ? Object.assign({}, ...rawContent)
    : rawContent;

  const rawL1 = merged.level_1_weak || {};
  const rawL2 = merged.level_2_moderate || {};
  const rawL3 = merged.level_3_topper || {};

  // Support both practice-1.0 and practice-1.1 key names cleanly
  const level1 = {
    ...rawL1,
    quick_check_mcqs: rawL1.quick_check_mcqs || rawL1.quick_mcqs || [],
    guided_extract: rawL1.guided_extract || rawL1.easy_extract || null,
    core_short_2m: rawL1.core_short_2m || rawL1.basic_short_2m || [],
  };

  const level2 = {
    ...rawL2,
    board_extracts: rawL2.board_extracts || [],
    board_short_2m: rawL2.board_short_2m || rawL2.core_short_2m || [],
    standard_long_5m: rawL2.standard_long_5m || null,
  };

  const level3 = {
    ...rawL3,
    tricky_extract: rawL3.tricky_extract || rawL3.inference_extract || null,
    tricky_short_2m: rawL3.tricky_short_2m || [],
    topper_long_5m: rawL3.topper_long_5m || [],
  };

  return {
    schemaVersion: merged.schema_version || 'practice-1.0',
    unitId: merged.unit_id || 'english-practice',
    meta: merged.meta || {},
    level1,
    level2,
    level3,
    qaAudit: merged.qa_audit || {},
  };
}

function buildLevel1Tasks(practiceData, pushTask) {
  const l1 = practiceData.level1 || {};
  const extractMarks = practiceData.meta?.extract_marks || l1.guided_extract?.sub_questions?.length || 4;
  (l1.quick_check_mcqs || []).forEach((q, idx) => {
    pushTask(1, 'l1-mcq', 'Level 1 · Quick MCQs', {
      id: q.q_id || `w-mcq-${idx}`,
      type: 'mcq',
      title: `Quick Check ${idx + 1} of ${(l1.quick_check_mcqs || []).length}`,
      shortTitle: `MCQ ${idx + 1}`,
      item: q,
    });
  });

  if (l1.guided_extract) {
    pushTask(1, 'l1-extract', 'Level 1 · Guided Extract', {
      id: l1.guided_extract.extract_id || 'w-ext-1',
      type: 'extract',
      title: `Guided Extract (${l1.guided_extract.pyq_ref || `${extractMarks} Marks`})`,
      shortTitle: `Guided Extract (${extractMarks}M)`,
      guided: true,
      item: l1.guided_extract,
    });
  }

  (l1.core_short_2m || []).forEach((q, idx) => {
    pushTask(1, 'l1-short', 'Level 1 · Core 2-Mark', {
      id: q.q_id || `w-2m-${idx}`,
      type: 'subjective',
      marks: 2,
      wordRange: [40, 50],
      title: `Core 2-Mark Question ${idx + 1}`,
      shortTitle: `2M Q${idx + 1}`,
      item: q,
    });
  });
}

function buildLevel2Tasks(practiceData, pushTask) {
  const l2 = practiceData.level2 || {};
  pushTask(2, 'l2-briefing', 'Level 2 · Board Practice', {
    id: 'm-briefing',
    type: 'briefing',
    newLabel: 'New',
    title: "What's New in Level 2 Practice",
    shortTitle: "What's New (L2)",
    alreadyMastered: [
      '5 Quick-Check MCQs, Guided Extract & 3 Core 2M questions (Level 1)',
    ],
    unlockedItems: [
      {
        label: 'Unassisted Board Extracts + Assertion-Reason',
        detail: 'Hints are removed, and Assertion & Reason sub-questions appear for the first time.',
      },
      {
        label: '4 Board 2-Mark PYQs',
        detail: 'Real CBSE 2023–2025 questions requiring 2 distinct value points in 40–50 words.',
      },
      {
        label: 'Standard 5-Mark Essay (120–150 words)',
        detail: 'Your first 5-mark long analytical response with a 3-point marking checklist.',
      },
    ],
  });

  (l2.board_extracts || []).forEach((ext, idx) => {
    const extMarks = practiceData.meta?.extract_marks || ext.sub_questions?.length || 4;
    pushTask(2, 'l2-extract', 'Level 2 · Board Extracts', {
      id: ext.extract_id || `m-ext-${idx}`,
      type: 'extract',
      newLabel: idx === 0 ? 'No Hints + A/R' : null,
      levelTag: 'Level 2 · No Hints · Assertion-Reason Included',
      title: `Board Extract ${idx + 1} (${ext.pyq_ref || `${extMarks} Marks`})`,
      shortTitle: `Extract ${idx + 1} (${extMarks}M)`,
      guided: false,
      item: ext,
    });
  });

  (l2.board_short_2m || []).forEach((q, idx) => {
    pushTask(2, 'l2-short', 'Level 2 · Board 2-Mark', {
      id: q.q_id || `m-2m-${idx}`,
      type: 'subjective',
      marks: 2,
      wordRange: [40, 50],
      title: `Board 2-Mark Question ${idx + 1}`,
      shortTitle: `Board 2M #${idx + 1}`,
      item: q,
    });
  });

  if (l2.standard_long_5m) {
    pushTask(2, 'l2-long', 'Level 2 · Standard 5-Mark', {
      id: l2.standard_long_5m.q_id || 'm-5m-1',
      type: 'subjective',
      marks: 5,
      wordRange: [120, 150],
      newLabel: 'New 5M',
      levelTag: 'New in Level 2 · First 5-Mark Essay',
      title: `Standard 5-Mark Essay (${l2.standard_long_5m.pyq_ref || '5 Marks'})`,
      shortTitle: 'Standard 5M',
      item: l2.standard_long_5m,
    });
  }
}

function buildLevel3Tasks(practiceData, pushTask) {
  const l3 = practiceData.level3 || {};
  const extractId = l3.tricky_extract?.extract_id || 'T-EXT-1';
  const pairedList = (l3.topper_long_5m || [])
    .map((q) => q.paired_chapter)
    .filter(Boolean)
    .join(', ');

  pushTask(3, 'l3-briefing', 'Level 3 · Topper Practice', {
    id: 't-briefing',
    type: 'briefing',
    newLabel: 'New',
    title: "What's New in Level 3 Practice",
    shortTitle: "What's New (L3)",
    alreadyMastered: [
      'Core facts, Board Extracts & standard 2M/5M drills (Levels 1–2)',
    ],
    unlockedItems: [
      {
        label: `Tricky Inference Extract (${extractId})`,
        detail: 'Tests implied subtext and character irony rather than literal surface facts.',
      },
      {
        label: 'Common Mistake Trap Shield',
        detail: 'Every 2M and 5M question includes a Common Mistake warning showing where strong students lose marks.',
      },
      {
        label: 'Cross-Chapter & Creative 5-Mark Essays',
        detail: pairedList
          ? `Compare directly with ${pairedList}, plus exam creative formats.`
          : 'High-order cross-chapter comparisons and exam creative formats.',
      },
    ],
  });

  if (l3.tricky_extract) {
    const extMarks = practiceData.meta?.extract_marks || l3.tricky_extract.sub_questions?.length || 4;
    pushTask(3, 'l3-extract', 'Level 3 · Tricky Extract', {
      id: l3.tricky_extract.extract_id || 't-ext-1',
      type: 'extract',
      newLabel: 'Inference',
      levelTag: 'New in Level 3 · Inference-Heavy Extract',
      title: `Tricky Inference Extract (${l3.tricky_extract.pyq_ref || `${extMarks} Marks`})`,
      shortTitle: `Tricky Extract (${extMarks}M)`,
      guided: false,
      item: l3.tricky_extract,
    });
  }

  (l3.tricky_short_2m || []).forEach((q, idx) => {
    pushTask(3, 'l3-short', 'Level 3 · Tricky 2-Mark', {
      id: q.q_id || `t-2m-${idx}`,
      type: 'subjective',
      marks: 2,
      wordRange: [40, 50],
      newLabel: 'Trap Shield',
      levelTag: 'New in Level 3 · Includes Common Mistake Shield',
      title: `Tricky 2-Mark Question ${idx + 1}`,
      shortTitle: `Tricky 2M #${idx + 1}`,
      item: q,
    });
  });

  (l3.topper_long_5m || []).forEach((q, idx) => {
    pushTask(3, 'l3-long', 'Level 3 · Topper 5-Mark', {
      id: q.q_id || `t-5m-${idx}`,
      type: 'subjective',
      marks: 5,
      wordRange: [120, 150],
      newLabel: q.type === 'cross_chapter' ? 'Cross-Ch' : 'Trap Shield',
      levelTag: q.type === 'cross_chapter' ? 'New in Level 3 · Cross-Chapter Essay + Trap Shield' : 'New in Level 3 · Topper 5M + Trap Shield',
      title: q.type === 'cross_chapter' ? `Cross-Chapter 5M Essay (vs. ${q.paired_chapter})` : `Topper 5-Mark Essay ${idx + 1}`,
      shortTitle: q.type === 'cross_chapter' ? 'Cross 5M' : `Topper 5M #${idx + 1}`,
      item: q,
    });
  });
}

export function buildPracticePath(practiceData, maxUnlockedTier = 'weak') {
  if (!practiceData) return { tierMeta: PRACTICE_TIER_PROFILES.weak, stages: [], tasks: [], lockedLevels: [] };

  const tier = PRACTICE_TIER_PROFILES[maxUnlockedTier] ? maxUnlockedTier : 'weak';
  const tierMeta = PRACTICE_TIER_PROFILES[tier];
  const tasks = [];

  const pushTask = (levelNum, stageId, stageLabel, task) => {
    tasks.push({
      ...task,
      levelNum,
      stageId,
      stageLabel,
      index: tasks.length,
    });
  };

  buildLevel1Tasks(practiceData, pushTask);

  if (tier === 'moderate' || tier === 'topper') {
    buildLevel2Tasks(practiceData, pushTask);
  }

  if (tier === 'topper') {
    buildLevel3Tasks(practiceData, pushTask);
  }

  // Group stages for rail
  const stageMap = new Map();
  tasks.forEach((t) => {
    if (!stageMap.has(t.stageId)) {
      stageMap.set(t.stageId, { id: t.stageId, levelNum: t.levelNum, label: t.stageLabel, tasks: [] });
    }
    stageMap.get(t.stageId).tasks.push(t);
  });

  const lockedLevels = [];
  if (tier === 'weak') {
    lockedLevels.push({ levelNum: 2, label: 'Level 2 · Board Practice' });
    lockedLevels.push({ levelNum: 3, label: 'Level 3 · Topper Practice' });
  } else if (tier === 'moderate') {
    lockedLevels.push({ levelNum: 3, label: 'Level 3 · Topper Practice' });
  }

  const levelStartIndex = {
    weak: 0,
    moderate: tasks.findIndex((t) => t.id === 'm-briefing'),
    topper: tasks.findIndex((t) => t.id === 't-briefing'),
  };

  return {
    tierMeta,
    stages: Array.from(stageMap.values()),
    tasks,
    lockedLevels,
    levelStartIndex,
  };
}
