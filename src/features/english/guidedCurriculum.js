/**
 * Builds an ordered, cumulative Step-by-Step Guided Curriculum for Schema 3.0:
 *   - 'weak'     -> Level 1 only (Level 2 & 3 locked until Level 1 completed)
 *   - 'moderate' -> Level 1 + Level 2 (Level 3 locked until L1+L2 completed)
 *   - 'topper'   -> Level 1 + Level 2 + Level 3 (All content available)
 */

export const TIER_PROFILES = {
  weak: {
    id: 'weak',
    levelNum: 1,
    name: 'Level 1 · Foundation',
    shortName: 'Level 1',
    badge: 'Level 1 Unlocked',
    target: 'Know 100% of the Story',
    nextTier: 'moderate',
    nextLabel: 'Level 2 · Board-Ready',
  },
  moderate: {
    id: 'moderate',
    levelNum: 2,
    name: 'Level 2 · Board-Ready',
    shortName: 'Level 2',
    badge: 'Levels 1–2 Unlocked',
    target: 'Story + 85%+ Exam Prep',
    nextTier: 'topper',
    nextLabel: 'Level 3 · Topper',
  },
  topper: {
    id: 'topper',
    levelNum: 3,
    name: 'Level 3 · Topper',
    shortName: 'Level 3',
    badge: 'All 3 Levels Unlocked',
    target: 'Complete Chapter Mastery',
    nextTier: null,
    nextLabel: null,
  },
};

export function getTierGoal(data, tierId) {
  if (!data) return '';
  if (tierId === 'weak') return data.level1?.goal || 'Know 100% of the chapter in 5–7 minutes without opening NCERT.';
  if (tierId === 'moderate') return data.level2?.goal || 'Includes all of Level 1 plus themes, quotes, devices, and 2M answers.';
  return data.level3?.goal || 'Includes all of Level 1 & Level 2 plus hidden insights, power words, 5M, and cross-chapter links.';
}

function buildLevel1Steps(data, pushStep) {
  const isPoem = Boolean(data.isPoem);
  const unitLabel = isPoem ? 'block' : 'scene';
  const unitPlural = isPoem ? 'stanza blocks' : 'scenes';

  pushStep(1, 'l1-orient', isPoem ? 'Level 1 · First look' : 'Level 1 · First look', {
    id: 'l1-snapshot',
    type: 'l1_snapshot',
    title: isPoem ? 'The poem in short' : 'The story in short',
    shortTitle: '20-Sec Snapshot',
    subtitle:
      data.level1?.goal ||
      `Start with the big picture before going through the ${data.walkthrough?.length || 0} ${unitPlural}.`,
  });

  if (data.poetryText?.applicable && data.poetryText.lines?.length > 0) {
    pushStep(1, 'l1-orient', 'Level 1 · First look', {
      id: 'l1-poem-text',
      type: 'l1_poem_text',
      title: 'Read the whole poem',
      shortTitle: `Full Poem (${data.poetryText.lines.length} Lines)`,
      subtitle: `${data.poetryText.rhyme_and_form || 'Free verse'} · ${data.poetryText.total_lines || data.poetryText.lines.length} numbered lines. Filter by block or read continuously.`,
      poetryText: data.poetryText,
      walkthrough: data.walkthrough || [],
    });
  }

  (data.walkthrough || []).forEach((scene) => {
    pushStep(1, 'l1-walkthrough', isPoem ? 'Level 1 · Line by line' : 'Level 1 · Scene by scene', {
      id: `l1-scene-${scene.scene_id}`,
      type: 'l1_scene',
      title: `${scene.scene_id}: ${scene.title}`,
      shortTitle: scene.line_range ? `${scene.scene_id} · ${scene.line_range}` : `${scene.scene_id} · ${scene.title}`,
      subtitle: isPoem
        ? `Original lines (${scene.line_range || unitLabel}), simple meaning, word meanings, and key exam point.`
        : 'Simple English narrative, key NCERT quote, easy words, and what not to miss.',
      scene,
    });
  });

  if (data.whosWho?.length > 0) {
    pushStep(1, 'l1-anchors', isPoem ? 'Level 1 · People and facts' : 'Level 1 · People and facts', {
      id: 'l1-whoswho',
      type: 'l1_whoswho',
      title: isPoem ? `Who is in the poem` : `Who is who`,
      shortTitle: isPoem ? 'Figures in Poem' : "Who's Who",
      subtitle: 'Everyone who matters, in one line each.',
      figures: data.whosWho,
    });
  }

  if (data.mustRememberFacts?.length > 0) {
    pushStep(1, 'l1-anchors', isPoem ? 'Level 1 · People and facts' : 'Level 1 · People and facts', {
      id: 'l1-facts',
      type: 'l1_facts',
      title: `Facts to remember (${data.mustRememberFacts.length})`,
      shortTitle: `${data.mustRememberFacts.length} Key Facts`,
      subtitle: 'Names, numbers and details the board likes to ask.',
      facts: data.mustRememberFacts,
    });
  }
}

function buildLevel2Steps(data, pushStep) {
  const isPoem = Boolean(data.isPoem);
  const sceneCount = data.walkthrough?.length || 0;
  const factCount = data.mustRememberFacts?.length || 0;
  const themeCount = data.coreThemes?.length || 0;
  const hasTone = (data.toneAndMood || []).length > 0;

  pushStep(2, 'l2-briefing', 'Level 2 · Getting ready', {
    id: 'l2-briefing',
    type: 'level_briefing',
    briefingLevel: 2,
    newLabel: 'New',
    title: "What is new in level 2",
    shortTitle: "What's New (L2)",
    subtitle: data.level2?.goal || `Turn your ${isPoem ? 'poem' : 'story'} memory into 85%+ CBSE board marks.`,
    alreadyMastered: [
      `${sceneCount}-${isPoem ? 'block poem' : 'scene'} walkthrough, easy words & ${factCount} key facts (Level 1)`,
    ],
    unlockedItems: [
      {
        label: hasTone ? 'Main themes, tone and mood' : 'Main themes, scene by scene',
        detail: hasTone
          ? `${themeCount} exam themes + ${data.toneAndMood.length} poetic tone cards mapped to exact lines.`
          : `${themeCount} exam themes mapped directly to chapter scenes.`,
      },
      {
        label: isPoem ? 'The people, in more depth' : 'The characters, in more depth',
        detail: 'Moves beyond 1-liners to exact NCERT quotes + what to write for marks.',
      },
      {
        label: 'Devices, symbols and lines to use',
        detail: `${data.devicesAndSymbols?.length || 0} craft cards with quotes and copy-paste board sentences.`,
      },
      {
        label: 'Board questions, common mistakes and the 2-mark answer',
        detail: 'Exact marking-scheme value points and a 40–50 word 2-mark template.',
      },
    ],
  });

  if (data.coreThemes?.length > 0) {
    pushStep(2, 'l2-themes', hasTone ? 'Level 2 · Themes and tone' : 'Level 2 · Themes and characters', {
      id: 'l2-themes',
      type: 'l2_themes',
      newLabel: 'New',
      title: `Main themes (${data.coreThemes.length})`,
      shortTitle: 'Core Themes',
      subtitle: 'What the chapter is really about, and where it shows.',
      themes: data.coreThemes,
    });
  }

  if (hasTone) {
    pushStep(2, 'l2-themes', 'Level 2 · Themes and tone', {
      id: 'l2-tone',
      type: 'l2_tone',
      newLabel: 'New',
      title: `Tone and mood (${data.toneAndMood.length})`,
      shortTitle: 'Tone & Mood',
      subtitle: 'How the feeling of the poem changes, line by line.',
      tones: data.toneAndMood,
    });
  }

  if (data.characterMarksCards?.length > 0) {
    pushStep(2, 'l2-themes', hasTone ? 'Level 2 · Themes and tone' : 'Level 2 · Themes and characters', {
      id: 'l2-chars',
      type: 'l2_characters',
      newLabel: 'Upgraded',
      title: isPoem ? `The people, for marks (${data.characterMarksCards.length})` : `The characters, for marks (${data.characterMarksCards.length})`,
      shortTitle: isPoem ? 'Figure Analysis' : 'Character Marks',
      subtitle: 'The quotes that prove each point, and what to write.',
      characters: data.characterMarksCards,
    });
  }

  if (data.devicesAndSymbols?.length > 0) {
    pushStep(2, 'l2-craft', 'Level 2 · Devices and symbols', {
      id: 'l2-craft',
      type: 'l2_craft',
      newLabel: 'New',
      title: `Devices and symbols (${data.devicesAndSymbols.length})`,
      shortTitle: 'Devices & Symbols',
      subtitle: 'The quote, what it means, and a sentence you can use.',
      items: data.devicesAndSymbols,
    });
  }

  if (data.whatCbseAsks?.length > 0) {
    pushStep(2, 'l2-exam', 'Level 2 · In the exam', {
      id: 'l2-asks',
      type: 'l2_cbse_asks',
      newLabel: 'New',
      title: `What the board asks (${data.whatCbseAsks.length})`,
      shortTitle: 'CBSE Question Angles',
      subtitle: 'The questions that come up most, and the points that score.',
      asks: data.whatCbseAsks,
    });
  }

  if (data.sillyMistakes?.length > 0) {
    pushStep(2, 'l2-exam', 'Level 2 · In the exam', {
      id: 'l2-traps',
      type: 'l2_traps',
      newLabel: 'New',
      title: `Mistakes to avoid (${data.sillyMistakes.length})`,
      shortTitle: 'Trap Shields',
      subtitle: 'What loses marks, and what to write instead.',
      traps: data.sillyMistakes,
    });
  }

  if (data.shortAnswer2m) {
    pushStep(2, 'l2-exam', 'Level 2 · In the exam', {
      id: 'l2-2m',
      type: 'l2_formula_2m',
      newLabel: 'New',
      title: 'The 2-mark answer',
      shortTitle: '2-Mark Formula',
      subtitle: 'Short answers that make two clear points.',
      formulaData: data.shortAnswer2m,
    });
  }
}

function buildLevel3Steps(data, pushStep) {
  const insightCount = data.hiddenInsights?.length || 0;
  const wordCount = data.powerWords?.length || 0;
  const pairedNames = (data.crossChapters || []).map((c) => c.paired_chapter).filter(Boolean).join(', ');
  pushStep(3, 'l3-briefing', 'Level 3 · Going further', {
    id: 'l3-briefing',
    type: 'level_briefing',
    briefingLevel: 3,
    newLabel: 'New',
    title: "What is new in level 3",
    shortTitle: "What's New (L3)",
    subtitle: data.level3?.goal || 'Push from 85% to 95–100% with topper-exclusive insights and formats.',
    alreadyMastered: [
      'Story walkthrough & core facts (Level 1) + themes, quotes, devices & 2M answers (Level 2)',
    ],
    unlockedItems: [
      {
        label: 'Hidden insights',
        detail: `${insightCount} analytical angles examiners reward that go beyond surface plot.`,
      },
      {
        label: `${wordCount} stronger words`,
        detail: 'Upgraded vocabulary with model sentences for 5-mark answers.',
      },
      {
        label: 'The 5-mark answer',
        detail: '3-paragraph analytical structure (120–150 words) + 5/5 scoring rubric.',
      },
      {
        label: 'Creative formats and links to other chapters',
        detail: pairedNames
          ? `Writing format rules + paired tables vs. ${pairedNames}.`
          : 'Writing format blueprints + cross-chapter comparison tables.',
      },
    ],
  });

  if (data.hiddenInsights?.length > 0) {
    pushStep(3, 'l3-insights', 'Level 3 · Insights and words', {
      id: 'l3-insights',
      type: 'l3_insights',
      newLabel: 'New',
      title: `Hidden insights (${data.hiddenInsights.length})`,
      shortTitle: 'Hidden Insights',
      subtitle: 'What most students miss, and examiners look for.',
      insights: data.hiddenInsights,
    });
  }

  if (data.powerWords?.length > 0) {
    pushStep(3, 'l3-insights', 'Level 3 · Insights and words', {
      id: 'l3-words',
      type: 'l3_power_words',
      newLabel: 'New',
      title: `Words that lift an answer (${data.powerWords.length})`,
      shortTitle: 'Power Words',
      subtitle: 'Learn them, then hide the meanings and test yourself.',
      words: data.powerWords,
    });
  }

  if (data.longAnswer5m) {
    pushStep(3, 'l3-writing', 'Level 3 · Long answers', {
      id: 'l3-5m',
      type: 'l3_kit_5m',
      newLabel: 'New',
      title: 'The 5-mark answer',
      shortTitle: '5-Mark Answer Kit',
      subtitle: 'Three paragraphs that build one argument.',
      kit: data.longAnswer5m,
    });
  }

  if (data.creativeFormats?.length > 0) {
    pushStep(3, 'l3-writing', 'Level 3 · Long answers', {
      id: 'l3-formats',
      type: 'l3_formats',
      newLabel: 'New',
      title: `Creative formats (${data.creativeFormats.length})`,
      shortTitle: 'Creative Formats',
      subtitle: 'What to include, how to open and how to close.',
      formats: data.creativeFormats,
    });
  }

  if (data.crossChapters?.length > 0) {
    pushStep(3, 'l3-cross', 'Level 3 · Other chapters', {
      id: 'l3-cross',
      type: 'l3_cross',
      newLabel: 'New',
      title: `Links to other chapters (${data.crossChapters.length})`,
      shortTitle: 'Cross-Chapter Links',
      subtitle: 'Chapters the board likes to pair with this one.',
      comparisons: data.crossChapters,
    });
  }
}

export function buildGuidedPath(data, maxUnlockedTier = 'weak') {
  if (!data) return { tierMeta: TIER_PROFILES.weak, stages: [], steps: [], lockedLevels: [] };

  const tier = TIER_PROFILES[maxUnlockedTier] ? maxUnlockedTier : 'weak';
  const tierMeta = TIER_PROFILES[tier];
  const steps = [];

  const pushStep = (levelNum, stageId, stageLabel, step) => {
    steps.push({
      ...step,
      levelNum,
      stageId,
      stageLabel,
      index: steps.length,
    });
  };

  // Cumulative inclusion: Level 1 is always first; Level 2 adds L2; Level 3 adds L2 + L3
  buildLevel1Steps(data, pushStep);

  if (tier === 'moderate' || tier === 'topper') {
    buildLevel2Steps(data, pushStep);
  }

  if (tier === 'topper') {
    buildLevel3Steps(data, pushStep);
  }

  // Final checkpoint for the current frontier level
  const checklistKey =
    tier === 'weak'
      ? 'unlock_level_2_check'
      : tier === 'moderate'
      ? 'unlock_level_3_check'
      : 'topper_ready_check';

  const criteria =
    tier === 'weak'
      ? data.level1?.unlock_level_2_check || []
      : tier === 'moderate'
      ? data.level2?.unlock_level_3_check || []
      : data.level3?.topper_ready_check || [];

  pushStep(tierMeta.levelNum, `l${tierMeta.levelNum}-checkpoint`, `${tierMeta.shortName} · Last check`, {
    id: `${tier}-checkpoint`,
    type: 'checkpoint',
    title:
      tier === 'weak'
        ? 'A quick check before level 2'
        : tier === 'moderate'
        ? 'A quick check before level 3'
        : 'Your last check',
    shortTitle: tier === 'topper' ? 'Mastery Check' : `Move to Level ${tierMeta.levelNum + 1}`,
    subtitle:
      tierMeta.nextTier
        ? `Finish all steps in ${tierMeta.shortName} to unlock ${tierMeta.nextLabel}.`
        : 'Confirm these final checks to complete the chapter.',
    criteria,
    checklistKey,
    tierMeta,
  });

  // Group stages for sidebar Journey Map
  const stageMap = new Map();
  steps.forEach((step) => {
    if (!stageMap.has(step.stageId)) {
      stageMap.set(step.stageId, {
        id: step.stageId,
        levelNum: step.levelNum,
        label: step.stageLabel,
        steps: [],
      });
    }
    stageMap.get(step.stageId).steps.push(step);
  });

  // Locked future levels shown in rail so students understand the full roadmap
  const lockedLevels = [];
  if (tier === 'weak') {
    lockedLevels.push({ levelNum: 2, label: 'Level 2 · Getting ready' });
    lockedLevels.push({ levelNum: 3, label: 'Level 3 · Topper' });
  } else if (tier === 'moderate') {
    lockedLevels.push({ levelNum: 3, label: 'Level 3 · Topper' });
  }

  // Index where each level starts (for jumping directly to "What's New" on promotion)
  const levelStartIndex = {
    weak: 0,
    moderate: steps.findIndex((s) => s.id === 'l2-briefing'),
    topper: steps.findIndex((s) => s.id === 'l3-briefing'),
  };

  return {
    tierMeta,
    stages: Array.from(stageMap.values()),
    steps,
    lockedLevels,
    levelStartIndex,
  };
}
