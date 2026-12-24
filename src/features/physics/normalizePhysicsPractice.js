/**
 * Normalizes Physics Questions 3-level JSON ([level_1_weak, level_2_moderate, level_3_topper])
 * for calm, one-question-at-a-time practice.
 */

const PHYSICS_PRACTICE_PROFILES = {
  weak: {
    id: 'weak',
    levelNum: 1,
    name: 'Level 1 · Foundation Practice',
    shortName: 'Level 1',
    description: 'Unit MCQs, starter numericals, and guided fill-in-the-blank core derivations.',
    nextTier: 'moderate',
    nextLabel: 'Level 2 · Board Practice',
  },
  moderate: {
    id: 'moderate',
    levelNum: 2,
    name: 'Level 2 · Board Practice',
    shortName: 'Level 2',
    description: 'Spot-the-mistake line checks, 2–3M board PYQs, and a full 4-mark case study.',
    nextTier: 'topper',
    nextLabel: 'Level 3 · Topper Practice',
  },
  topper: {
    id: 'topper',
    levelNum: 3,
    name: 'Level 3 · Topper Practice',
    shortName: 'Level 3',
    description: 'Assertion-Reason traps, graph twists, and multi-concept high-order CBSE questions.',
    nextTier: null,
    nextLabel: null,
  },
};

/** The files name graphs and figures by id. The student sees the picture itself, so the ids come out of the text. */
const withoutIds = (x) => {
  if (typeof x === 'string') return x.replace(/\s*\(`PHY\d+-[^`]*`\)/g, '').replace(/`PHY\d+-[^`]*GRF[^`]*`/g, 'the graph').replace(/`PHY\d+-[^`]*`/g, 'the figure');
  if (Array.isArray(x)) return x.map(withoutIds);
  return x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, withoutIds(v)])) : x;
};

function isPhysicsPractice(content) {
  return (
    Array.isArray(content) &&
    content.some((b) => Array.isArray(b?.level_1_weak?.items) || Array.isArray(b?.level_2_moderate?.items) || Array.isArray(b?.level_3_topper?.items))
  );
}

export function normalizePhysicsPractice(rawContent, chapterId = 'electric-charges') {
  if (!isPhysicsPractice(rawContent)) return null;

  let meta = {
    chapter_id: chapterId,
    chapter_title: 'Electric Charges and Fields',
  };
  let l1 = { tier_goal: '', items: [] };
  let l2 = { tier_goal: '', items: [] };
  let l3 = { tier_goal: '', items: [] };

  for (const batch of withoutIds(rawContent)) {
    if (batch?.meta?.chapter_title) meta = { ...meta, ...batch.meta };
    if (batch?.level_1_weak?.items) l1 = batch.level_1_weak;
    if (batch?.level_2_moderate?.items) l2 = batch.level_2_moderate;
    if (batch?.level_3_topper?.items) l3 = batch.level_3_topper;
  }

  return {
    chapterId,
    unitId: meta.chapter_id || chapterId,
    meta,
    tiers: {
      weak: {
        ...PHYSICS_PRACTICE_PROFILES.weak,
        goal: l1.tier_goal,
        items: l1.items || [],
      },
      moderate: {
        ...PHYSICS_PRACTICE_PROFILES.moderate,
        goal: l2.tier_goal,
        items: l2.items || [],
      },
      topper: {
        ...PHYSICS_PRACTICE_PROFILES.topper,
        goal: l3.tier_goal,
        items: l3.items || [],
      },
    },
  };
}

