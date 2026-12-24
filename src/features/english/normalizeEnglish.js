/**
 * Normalizes Vesper English Schema 3.0, 3.1 & 3.2 (prose + poetry) batch arrays
 * into a unified, indexed study model with scene/stanza/craft maps and Quick Jump index.
 */

export function parseLineRange(lineRangeStr) {
  if (!lineRangeStr) return null;
  const nums = String(lineRangeStr).match(/\d+/g);
  if (!nums || nums.length === 0) return null;
  const start = Number(nums[0]);
  const end = nums.length > 1 ? Number(nums[1]) : start;
  if (!Number.isFinite(start) || !Number.isFinite(end)) return null;
  return { start: Math.min(start, end), end: Math.max(start, end) };
}

export function getLinesForRange(poetryText, lineRangeStr) {
  const lines = poetryText?.lines;
  if (!Array.isArray(lines) || lines.length === 0) return [];
  const parsed = parseLineRange(lineRangeStr);
  if (!parsed) return [];
  return lines.filter((l) => l.line_no >= parsed.start && l.line_no <= parsed.end);
}

const LEVEL_RANK = {
  weak: 1,
  moderate: 2,
  topper: 3,
};

/** Level 1 of a chapter written before schema 3: its title, theme and story, under today's names. */
function fromFirstFormat({ chapter_meta: about, storyline_mastery: story = {}, theme_breakdown: theme = {}, unit_id: unit = '' }) {
  return {
    meta: {
      chapter_title: about.chapter_name,
      author_or_poet: about.author,
      book: /VISTAS/.test(unit) ? 'Vistas' : 'Flamingo',
      genre: /POE/.test(unit) ? 'poetry' : 'prose',
    },
    level1: {
      quick_overview: theme.core_theme_explained_simply,
      setting_and_background: theme.deeper_message,
      key_facts: story.chapter_story_in_simple_bullets,
    },
  };
}

export function normalizeEnglish(rawContent) {
  if (!rawContent) return null;
  const merged = Array.isArray(rawContent)
    ? Object.assign({}, ...rawContent)
    : rawContent;

  const old = merged.chapter_meta ? fromFirstFormat(merged) : {};
  const meta = merged.meta || old.meta || {};
  const rawLevel1 = merged.level_1_weak || old.level1 || {};
  const rawLevel2 = merged.level_2_moderate || {};
  const rawLevel3 = merged.level_3_topper || {};
  const rawCard = merged.exam_morning_card || merged.quick_revision || {};
  const qaAudit = merged.qa_audit || {};
  const poetryText = rawLevel1.poetry_text || null;
  const isPoem = meta.genre === 'poetry' || Boolean(poetryText?.applicable);

  // Normalize Schema 3.0 + 3.1 + 3.2 aliases into unified canonical fields
  const walkthrough = (rawLevel1.walkthrough || []).map((s) => ({
    ...s,
    story_in_simple_english: s.story_in_simple_english || s.summary || '',
    words_made_easy: s.words_made_easy || s.word_meanings || [],
    dont_miss_this: s.dont_miss_this || s.key_exam_point || '',
  }));
  const whosWho = rawLevel1.whos_who || rawLevel1.characters || [];
  const mustRememberFacts = rawLevel1.must_remember_facts || rawLevel1.key_facts || [];
  const level1 = {
    ...rawLevel1,
    in_20_seconds: rawLevel1.in_20_seconds || rawLevel1.quick_overview || '',
    poetry_text: rawLevel1.poetry_text || null,
    walkthrough,
    whos_who: whosWho,
    must_remember_facts: mustRememberFacts,
    unlock_level_2_check: rawLevel1.unlock_level_2_check || rawLevel1.level_1_checklist || [],
  };

  const coreThemes = rawLevel2.core_themes || [];
  const characterMarksCards = rawLevel2.character_marks_cards || rawLevel2.character_notes || [];
  const devicesAndSymbols = (rawLevel2.devices_and_symbols || []).map((c) => ({
    ...c,
    copy_paste_exam_line: c.copy_paste_exam_line || c.sample_exam_line || '',
  }));
  const whatCbseAsks = (rawLevel2.what_cbse_actually_asks || rawLevel2.important_exam_topics || []).map((q) => ({
    ...q,
    angle: q.angle || q.topic || '',
    value_points_to_hit: q.value_points_to_hit || q.value_points || [],
  }));
  const sillyMistakes = rawLevel2.silly_mistakes_to_avoid || rawLevel2.common_mistakes || [];
  const toneAndMood = rawLevel2.tone_and_mood || [];
  const shortAnswer2m = rawLevel2.short_answer_formula_2m || rawLevel2.short_answer_2m || null;
  const level2 = {
    ...rawLevel2,
    core_themes: coreThemes,
    tone_and_mood: toneAndMood,
    character_marks_cards: characterMarksCards,
    devices_and_symbols: devicesAndSymbols,
    what_cbse_actually_asks: whatCbseAsks,
    silly_mistakes_to_avoid: sillyMistakes,
    short_answer_formula_2m: shortAnswer2m,
    unlock_level_3_check: rawLevel2.unlock_level_3_check || rawLevel2.level_2_checklist || [],
  };

  const hiddenInsights = (rawLevel3.hidden_insights || rawLevel3.key_insights || []).map((ins) => ({
    ...ins,
    insight_title: ins.insight_title || ins.title || '',
    why_examiners_love_it: ins.why_examiners_love_it || ins.explanation || '',
  }));
  const powerWords = rawLevel3.power_words || rawLevel3.useful_exam_words || [];
  const rawKit = rawLevel3.long_answer_5m_kit || rawLevel3.long_answer_5m || null;
  const longAnswer5m = rawKit
    ? {
        ...rawKit,
        power_words_used: rawKit.power_words_used || rawKit.words_used || [],
        why_it_scores_5_of_5: rawKit.why_it_scores_5_of_5 || rawKit.why_this_works || [],
      }
    : null;
  const creativeFormats = rawLevel3.creative_format_cards || rawLevel3.creative_formats || [];
  const crossChapters = (rawLevel3.cross_chapter_cards || rawLevel3.cross_chapter_comparisons || []).map((cc) => ({
    ...cc,
    glance_table: cc.glance_table || cc.comparison_table || [],
    killer_closing_line: cc.killer_closing_line || cc.closing_line || '',
  }));
  const level3 = {
    ...rawLevel3,
    hidden_insights: hiddenInsights,
    power_words: powerWords,
    long_answer_5m_kit: longAnswer5m,
    creative_format_cards: creativeFormats,
    cross_chapter_cards: crossChapters,
    topper_ready_check: rawLevel3.topper_ready_check || rawLevel3.level_3_checklist || [],
  };

  const examMorningCard = {
    ...rawCard,
    one_minute_recap: rawCard.one_minute_recap || rawCard.scene_recap || [],
    must_know_devices_and_symbols: rawCard.must_know_devices_and_symbols || rawCard.key_devices_and_symbols || [],
    top_3_dont_forget: rawCard.top_3_dont_forget || rawCard.top_3_reminders || [],
  };

  // Lookup maps
  const sceneById = Object.fromEntries(walkthrough.map((s) => [s.scene_id, s]));
  const craftById = Object.fromEntries(devicesAndSymbols.map((c) => [c.craft_id, c]));
  const whosWhoById = Object.fromEntries(whosWho.map((w) => [w.figure_id, w]));

  const craftByScene = {};
  devicesAndSymbols.forEach((c) => {
    if (!c.scene_id) return;
    if (!craftByScene[c.scene_id]) craftByScene[c.scene_id] = [];
    craftByScene[c.scene_id].push(c);
  });

  const insightsByScene = {};
  hiddenInsights.forEach((ins) => {
    if (!ins.scene_id) return;
    if (!insightsByScene[ins.scene_id]) insightsByScene[ins.scene_id] = [];
    insightsByScene[ins.scene_id].push(ins);
  });

  // All inline easy words flattened with scene reference
  const allEasyWords = [];
  walkthrough.forEach((scene) => {
    (scene.words_made_easy || []).forEach((w) => {
      allEasyWords.push({
        ...w,
        scene_id: scene.scene_id,
        scene_title: scene.title,
      });
    });
  });

  // Build global search index for Quick Jump (Cmd/Ctrl + K)
  const searchItems = [];

  walkthrough.forEach((s, index) => {
    searchItems.push({
      id: `scene-${s.scene_id}`,
      kind: 'Scene',
      code: s.scene_id,
      title: s.title,
      subtitle: s.dont_miss_this,
      keywords: `${s.scene_id} ${s.title} ${s.story_in_simple_english} ${s.key_ncert_quote} ${s.dont_miss_this}`,
      target: { view: 'story', sceneIndex: index },
    });
  });

  characterMarksCards.forEach((c, index) => {
    const simpleLine = whosWhoById[c.figure_id]?.in_one_line || c.role;
    searchItems.push({
      id: `char-${c.figure_id}`,
      kind: 'Character',
      code: c.figure_id,
      title: c.name,
      subtitle: simpleLine,
      keywords: `${c.name} ${c.role} ${simpleLine} ${(c.exam_points || []).map((p) => `${p.trait} ${p.what_to_write}`).join(' ')}`,
      target: { view: 'craft', subTab: 'characters', itemIndex: index },
    });
  });

  devicesAndSymbols.forEach((c, index) => {
    searchItems.push({
      id: `craft-${c.craft_id}`,
      kind: c.kind === 'symbol' ? 'Symbol' : 'Device',
      code: c.craft_id,
      title: c.name,
      subtitle: c.simple_meaning,
      keywords: `${c.name} ${c.kind} ${c.ncert_quote} ${c.simple_meaning} ${c.copy_paste_exam_line}`,
      target: { view: 'craft', subTab: 'devices', itemIndex: index },
    });
  });

  powerWords.forEach((p, index) => {
    searchItems.push({
      id: `pw-${index}`,
      kind: 'Power Word',
      code: 'L3',
      title: p.word,
      subtitle: p.plain_meaning,
      keywords: `${p.word} ${p.plain_meaning} ${p.example_line}`,
      target: { view: 'craft', subTab: 'words', wordsTab: 'power' },
    });
  });

  allEasyWords.forEach((w, index) => {
    searchItems.push({
      id: `ew-${index}`,
      kind: 'Easy Word',
      code: w.scene_id,
      title: w.word,
      subtitle: w.meaning,
      keywords: `${w.word} ${w.meaning} ${w.scene_id}`,
      target: { view: 'craft', subTab: 'words', wordsTab: 'easy' },
    });
  });

  whatCbseAsks.forEach((q, index) => {
    searchItems.push({
      id: `ask-${index}`,
      kind: 'CBSE Angle',
      code: q.scene_id || 'EXAM',
      title: q.angle,
      subtitle: (q.value_points_to_hit || [])[0] || '',
      keywords: `${q.angle} ${(q.value_points_to_hit || []).join(' ')}`,
      target: { view: 'playbook', playbookTab: 'asks', itemIndex: index },
    });
  });

  sillyMistakes.forEach((t, index) => {
    searchItems.push({
      id: `trap-${t.trap_id}`,
      kind: 'Trap Shield',
      code: t.trap_id,
      title: t.dont_write,
      subtitle: t.write_instead,
      keywords: `${t.trap_id} ${t.dont_write} ${t.write_instead}`,
      target: { view: 'playbook', playbookTab: 'traps', itemIndex: index },
    });
  });

  toneAndMood.forEach((tm, index) => {
    searchItems.push({
      id: `tone-${index}`,
      kind: 'Tone & Mood',
      code: tm.scene_id || 'L2',
      title: tm.tone_or_mood,
      subtitle: tm.why_examiners_test_it,
      keywords: `${tm.tone_or_mood} ${tm.ncert_quote} ${tm.why_examiners_test_it}`,
      target: { view: 'playbook', playbookTab: 'tone', itemIndex: index },
    });
  });

  hiddenInsights.forEach((ins, index) => {
    searchItems.push({
      id: `ins-${index}`,
      kind: 'Topper Insight',
      code: ins.scene_id || 'L3',
      title: ins.insight_title,
      subtitle: ins.why_examiners_love_it,
      keywords: `${ins.insight_title} ${ins.why_examiners_love_it}`,
      target: { view: 'playbook', playbookTab: 'insights', itemIndex: index },
    });
  });

  return {
    schemaVersion: merged.schema_version || '3.0',
    unitId: merged.unit_id || 'english-v3',
    meta,
    isPoem,
    poetryText,
    level1,
    level2,
    level3,
    examMorningCard,
    qaAudit,
    walkthrough,
    whosWho,
    mustRememberFacts,
    coreThemes,
    toneAndMood,
    characterMarksCards,
    devicesAndSymbols,
    whatCbseAsks,
    sillyMistakes,
    shortAnswer2m,
    hiddenInsights,
    powerWords,
    longAnswer5m,
    creativeFormats,
    crossChapters,
    allEasyWords,
    sceneById,
    craftById,
    whosWhoById,
    craftByScene,
    insightsByScene,
    searchItems,
  };
}
