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

  pushStep(1, 'l1-orient', isPoem ? 'Level 1 · Poem Overview' : 'Level 1 · Story Snapshot', {
    id: 'l1-snapshot',
    type: 'l1_snapshot',
    title: isPoem ? 'In 20 Seconds & Poetic Form' : 'In 20 Seconds & Setting',
    shortTitle: '20-Sec Snapshot',
    subtitle:
      data.level1?.goal ||
      `Start with the big picture before going through the ${data.walkthrough?.length || 0} ${unitPlural}.`,
  });

  if (data.poetryText?.applicable && data.poetryText.lines?.length > 0) {
    pushStep(1, 'l1-orient', 'Level 1 · Poem Overview', {
      id: 'l1-poem-text',
      type: 'l1_poem_text',
      title: 'Read the Full Poem',
      shortTitle: `Full Poem (${data.poetryText.lines.length} Lines)`,
      subtitle: `${data.poetryText.rhyme_and_form || 'Free verse'} · ${data.poetryText.total_lines || data.poetryText.lines.length} numbered lines. Filter by block or read continuously.`,
      poetryText: data.poetryText,
      walkthrough: data.walkthrough || [],
    });
  }

  (data.walkthrough || []).forEach((scene) => {
    pushStep(1, 'l1-walkthrough', isPoem ? 'Level 1 · Poem Line-by-Line' : 'Level 1 · Story Walkthrough', {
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
    pushStep(1, 'l1-anchors', isPoem ? 'Level 1 · Figures & Facts' : 'Level 1 · People & Facts', {
      id: 'l1-whoswho',
      type: 'l1_whoswho',
      title: isPoem ? `Figures in the Poem (${data.whosWho.length})` : `Who's Who (${data.whosWho.length} Figures)`,
      shortTitle: isPoem ? 'Figures in Poem' : "Who's Who",
      subtitle: 'Know every key figure and perspective in one crisp line.',
      figures: data.whosWho,
    });
  }

  if (data.mustRememberFacts?.length > 0) {
    pushStep(1, 'l1-anchors', isPoem ? 'Level 1 · Figures & Facts' : 'Level 1 · People & Facts', {
      id: 'l1-facts',
      type: 'l1_facts',
      title: `Must-Remember Facts (${data.mustRememberFacts.length})`,
      shortTitle: `${data.mustRememberFacts.length} Key Facts`,
      subtitle: 'Lock in these exact numbers, names, and anchors before moving on.',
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

  pushStep(2, 'l2-briefing', 'Level 2 · Exam Prep', {
    id: 'l2-briefing',
    type: 'level_briefing',
    briefingLevel: 2,
    newLabel: 'New',
    title: "What's New in Level 2",
    shortTitle: "What's New (L2)",
    subtitle: data.level2?.goal || `Turn your ${isPoem ? 'poem' : 'story'} memory into 85%+ CBSE board marks.`,
    alreadyMastered: [
      `${sceneCount}-${isPoem ? 'block poem' : 'scene'} walkthrough, easy words & ${factCount} key facts (Level 1)`,
    ],
    unlockedItems: [
      {
        label: hasTone ? 'Core Themes + Tone & Mood' : 'Core Themes + Scene Links',
        detail: hasTone
          ? `${themeCount} exam themes + ${data.toneAndMood.length} poetic tone cards mapped to exact lines.`
          : `${themeCount} exam themes mapped directly to chapter scenes.`,
      },
      {
        label: isPoem ? 'Upgraded Figure Cards' : 'Upgraded Character Cards',
        detail: 'Moves beyond 1-liners to exact NCERT quotes + what to write for marks.',
      },
      {
        label: 'Devices & Symbols + Exam Lines',
        detail: `${data.devicesAndSymbols?.length || 0} craft cards with quotes and copy-paste board sentences.`,
      },
      {
        label: 'CBSE Question Angles, Trap Shields & 2M Formula',
        detail: 'Exact marking-scheme value points and a 40–50 word 2-mark template.',
      },
    ],
  });

  if (data.coreThemes?.length > 0) {
    pushStep(2, 'l2-themes', hasTone ? 'Level 2 · Themes & Tone' : 'Level 2 · Themes & Characters', {
      id: 'l2-themes',
      type: 'l2_themes',
      newLabel: 'New',
      title: `Core Themes (${data.coreThemes.length})`,
      shortTitle: 'Core Themes',
      subtitle: 'Connect each block directly to CBSE thematic value points.',
      themes: data.coreThemes,
    });
  }

  if (hasTone) {
    pushStep(2, 'l2-themes', 'Level 2 · Themes & Tone', {
      id: 'l2-tone',
      type: 'l2_tone',
      newLabel: 'New',
      title: `Tone & Mood (${data.toneAndMood.length})`,
      shortTitle: 'Tone & Mood',
      subtitle: 'Poetic shifts examiners test directly in 6-mark extract questions.',
      tones: data.toneAndMood,
    });
  }

  if (data.characterMarksCards?.length > 0) {
    pushStep(2, 'l2-themes', hasTone ? 'Level 2 · Themes & Tone' : 'Level 2 · Themes & Characters', {
      id: 'l2-chars',
      type: 'l2_characters',
      newLabel: 'Upgraded',
      title: isPoem ? `Figure Analysis (${data.characterMarksCards.length})` : `Character Marks Cards (${data.characterMarksCards.length})`,
      shortTitle: isPoem ? 'Figure Analysis' : 'Character Marks',
      subtitle: 'Builds on Level 1 by adding exact NCERT quotes and exam points.',
      characters: data.characterMarksCards,
    });
  }

  if (data.devicesAndSymbols?.length > 0) {
    pushStep(2, 'l2-craft', 'Level 2 · Devices & Symbols', {
      id: 'l2-craft',
      type: 'l2_craft',
      newLabel: 'New',
      title: `Devices & Symbols (${data.devicesAndSymbols.length})`,
      shortTitle: 'Devices & Symbols',
      subtitle: 'Each card gives you the quote, simple meaning, and a copy-paste exam sentence.',
      items: data.devicesAndSymbols,
    });
  }

  if (data.whatCbseAsks?.length > 0) {
    pushStep(2, 'l2-exam', 'Level 2 · CBSE Angles & 2M', {
      id: 'l2-asks',
      type: 'l2_cbse_asks',
      newLabel: 'New',
      title: `What CBSE Actually Asks (${data.whatCbseAsks.length})`,
      shortTitle: 'CBSE Question Angles',
      subtitle: 'Hit these exact marking-scheme value points for every popular exam angle.',
      asks: data.whatCbseAsks,
    });
  }

  if (data.sillyMistakes?.length > 0) {
    pushStep(2, 'l2-exam', 'Level 2 · CBSE Angles & 2M', {
      id: 'l2-traps',
      type: 'l2_traps',
      newLabel: 'New',
      title: `Silly Mistakes to Avoid (${data.sillyMistakes.length})`,
      shortTitle: 'Trap Shields',
      subtitle: 'See what loses marks vs. what to write instead.',
      traps: data.sillyMistakes,
    });
  }

  if (data.shortAnswer2m) {
    pushStep(2, 'l2-exam', 'Level 2 · CBSE Angles & 2M', {
      id: 'l2-2m',
      type: 'l2_formula_2m',
      newLabel: 'New',
      title: '2-Mark Short Answer Formula',
      shortTitle: '2-Mark Formula',
      subtitle: `Write crisp ${data.shortAnswer2m.word_limit} answers hitting 2 clear value points.`,
      formulaData: data.shortAnswer2m,
    });
  }
}

function buildLevel3Steps(data, pushStep) {
  const insightCount = data.hiddenInsights?.length || 0;
  const wordCount = data.powerWords?.length || 0;
  const pairedNames = (data.crossChapters || []).map((c) => c.paired_chapter).filter(Boolean).join(', ');
  pushStep(3, 'l3-briefing', 'Level 3 · Topper Mastery', {
    id: 'l3-briefing',
    type: 'level_briefing',
    briefingLevel: 3,
    newLabel: 'New',
    title: "What's New in Level 3",
    shortTitle: "What's New (L3)",
    subtitle: data.level3?.goal || 'Push from 85% to 95–100% with topper-exclusive insights and formats.',
    alreadyMastered: [
      'Story walkthrough & core facts (Level 1) + themes, quotes, devices & 2M answers (Level 2)',
    ],
    unlockedItems: [
      {
        label: 'Key Exam Insights & Subtext',
        detail: `${insightCount} analytical angles examiners reward that go beyond surface plot.`,
      },
      {
        label: `Useful Exam Words (${wordCount})`,
        detail: 'Upgraded vocabulary with model sentences for 5-mark answers.',
      },
      {
        label: '5-Mark Long Answer Kit',
        detail: '3-paragraph analytical structure (120–150 words) + 5/5 scoring rubric.',
      },
      {
        label: 'Creative Formats & Cross-Chapter Comparisons',
        detail: pairedNames
          ? `Writing format rules + paired tables vs. ${pairedNames}.`
          : 'Writing format blueprints + cross-chapter comparison tables.',
      },
    ],
  });

  if (data.hiddenInsights?.length > 0) {
    pushStep(3, 'l3-insights', 'Level 3 · Insights & Words', {
      id: 'l3-insights',
      type: 'l3_insights',
      newLabel: 'New',
      title: `Hidden Insights (${data.hiddenInsights.length})`,
      shortTitle: 'Hidden Insights',
      subtitle: 'Subtext and narrative nuance that separate 95+ answers.',
      insights: data.hiddenInsights,
    });
  }

  if (data.powerWords?.length > 0) {
    pushStep(3, 'l3-insights', 'Level 3 · Insights & Words', {
      id: 'l3-words',
      type: 'l3_power_words',
      newLabel: 'New',
      title: `Natural Power Words (${data.powerWords.length})`,
      shortTitle: 'Power Words',
      subtitle: 'Upgrade your phrasing naturally — test yourself before advancing.',
      words: data.powerWords,
    });
  }

  if (data.longAnswer5m) {
    pushStep(3, 'l3-writing', 'Level 3 · 5M & Formats', {
      id: 'l3-5m',
      type: 'l3_kit_5m',
      newLabel: 'New',
      title: '5-Mark Long Answer Kit',
      shortTitle: '5-Mark Answer Kit',
      subtitle: `3-paragraph analytical structure within ${data.longAnswer5m.word_limit}.`,
      kit: data.longAnswer5m,
    });
  }

  if (data.creativeFormats?.length > 0) {
    pushStep(3, 'l3-writing', 'Level 3 · 5M & Formats', {
      id: 'l3-formats',
      type: 'l3_formats',
      newLabel: 'New',
      title: `Creative Format Cards (${data.creativeFormats.length})`,
      shortTitle: 'Creative Formats',
      subtitle: 'Creative writing blueprints with must-include elements and opening/closing lines.',
      formats: data.creativeFormats,
    });
  }

  if (data.crossChapters?.length > 0) {
    pushStep(3, 'l3-cross', 'Level 3 · Cross-Chapter', {
      id: 'l3-cross',
      type: 'l3_cross',
      newLabel: 'New',
      title: `Cross-Chapter Cards (${data.crossChapters.length})`,
      shortTitle: 'Cross-Chapter Links',
      subtitle: `Compare ${data.meta?.chapter_title || 'this chapter'} cleanly with Vistas and Flamingo pairings.`,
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

  pushStep(tierMeta.levelNum, `l${tierMeta.levelNum}-checkpoint`, `${tierMeta.shortName} · Checkpoint`, {
    id: `${tier}-checkpoint`,
    type: 'checkpoint',
    title:
      tier === 'weak'
        ? 'Complete Level 1 to Move to Level 2'
        : tier === 'moderate'
        ? 'Complete Levels 1–2 to Move to Level 3'
        : 'Topper Mastery Check',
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
    lockedLevels.push({ levelNum: 2, label: 'Level 2 · Exam Prep' });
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
