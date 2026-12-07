// src/utils/normalizeChapterData.ts

export interface ChapterMeta {
  chapter_number: number;
  chapter_title: string;
  ncert_sections_covered: string[];
  total_topics: number;
}

export interface MustDoTopicToPass {
  rank: number;
  topic_id: string;
  topic_title: string;
  marks_share_percent: number;
  past_board_questions: string[];
  how_to_study_this_to_pass: string;
}

export interface FormulaStorylineStep {
  step_number: number;
  step_title: string;
  formulas_latex: string[];
  how_it_leads_to_next_step: string;
}

export interface ChapterGameplan {
  why_these_topics_matter_most: string;
  must_do_topics_to_pass: MustDoTopicToPass[];
  how_all_formulas_connect: FormulaStorylineStep[];
}

export interface DerivationRegistryItem {
  deriv_id: string;
  title: string;
  final_formula_latex: string;
  usual_board_marks: string;
}

export interface GraphRegistryItem {
  graph_id: string;
  title_and_axes: string;
  what_the_graph_looks_like: string;
  asked_in_board_exam: string;
}

export interface ArchetypeRegistryItem {
  arch_qid: string;
  question_type_title: string;
  formula_and_method_to_use_latex: string;
  asked_in_board_exam: string[];
}

export interface QuickLinkRegistries {
  derivations: DerivationRegistryItem[];
  graphs: GraphRegistryItem[];
  important_question_types: ArchetypeRegistryItem[];
}

export interface MarkingRule {
  rule_name: string;
  what_the_rule_says: string;
  how_to_use_this_in_exam: string;
}

export interface BoardExamWritingTips {
  how_to_write_answers_for_full_marks: string[];
  cbse_marking_rules_that_save_marks: MarkingRule[];
}

export interface DiagramGuide {
  diagram_id: string;
  diagram_title: string;
  ncert_figure_reference: string;
  what_to_draw: string;
  angle_or_direction_mistake_to_avoid: string;
  how_not_to_lose_half_mark: string;
}

export interface AnswerPoint {
  point_text: string;
  marks_given: string;
}

export interface ReadyToWriteBoardAnswer {
  question_topic: string;
  total_marks: string;
  board_paper_reference: string;
  answer_points_to_write: AnswerPoint[];
}

export interface QuickBoardExample {
  real_board_question: string;
  asked_in_year: string;
  watch_out_for_this_trap: string;
  one_line_solution_latex: string;
}

export interface FormulaAndExample {
  formula_id: string;
  formula_name: string;
  formula_latex: string;
  symbol_meanings_and_si_unit: string;
  dimensional_formula: string;
  scalar_or_vector_and_direction: string;
  related_links: string[];
  quick_board_example: QuickBoardExample;
}

export interface Level1PassGuarantee {
  section_heading: string;
  what_it_actually_means: string;
  diagram_guide: DiagramGuide;
  ready_to_write_board_answers: ReadyToWriteBoardAnswer[];
  formulas_and_examples: FormulaAndExample[];
}

export interface WhatHappensIfItem {
  what_is_changed: string;
  what_stays_same: string;
  what_happens_to_answer: string;
  simple_math_reason_latex: string;
}

export interface NumericalClue {
  when_question_says_this: string;
  asked_in_year: string;
  what_it_means_and_formula_to_use_latex: string;
}

export interface NCERTGiveReasonQuestion {
  exact_ncert_line: string;
  ncert_page: string;
  how_boards_ask_it: string;
  answer_to_write_in_exam: AnswerPoint[];
}

export interface CommonSillyMistake {
  mistake_name: string;
  what_students_do_wrong: string;
  what_to_do_instead: string;
}

export interface Level2ScoreBooster {
  section_heading: string;
  what_happens_if_table: WhatHappensIfItem[];
  numerical_clues: NumericalClue[];
  ncert_give_reason_questions: NCERTGiveReasonQuestion[];
  common_silly_mistakes: CommonSillyMistake[];
}

export interface TrickyTrap {
  trap_number: number;
  wrong_belief_the_trap: string;
  what_is_actually_true: string;
  source_reference: string;
  where_this_law_stops_working: string;
}

export interface MixedChapterQuestion {
  mixed_with_chapter_or_topic: string;
  asked_in_board_exam: string[];
  how_to_solve_step_by_step_latex: string;
}

export interface Level3TopperZone {
  section_heading: string;
  tricky_mcq_and_ar_traps: TrickyTrap[];
  mixed_chapter_questions: MixedChapterQuestion[];
}

export interface ChapterTopic {
  topic_id: string;
  topic_title: string;
  ncert_section: string;
  question_types_asked: string[];
  board_exam_importance: 'Very High' | 'High' | 'Medium' | string;
  is_must_do_to_pass: boolean;
  level_1_pass_guarantee: Level1PassGuarantee;
  level_2_score_booster: Level2ScoreBooster;
  level_3_topper_zone: Level3TopperZone;
}

export interface NormalizedChapterData {
  chapter_meta: ChapterMeta;
  chapter_gameplan: ChapterGameplan;
  quick_link_registries: QuickLinkRegistries;
  board_exam_writing_tips: BoardExamWritingTips;
  chapter_topics: ChapterTopic[];
}

/**
 * Strips raw citation tags and heals tab-escaped LaTeX in strings
 */
export function cleanRawString(str: string): string {
  if (!str || typeof str !== 'string') return '';
  return str
    // 1. Strip raw citation artifacts like [cite: 1, 2] or [cite: 45]
    .replace(/\[cite:\s*[\d,\s]+\]/g, '')
    // 2. Auto-heal tab-escaped LaTeX: replace tab followed by ext{ with \text{
    .replace(/[\t\u0009]ext\{/g, '\\text{')
    .replace(/\\t(ext\{)/g, '\\text{')
    // 3. Compress double spaces while preserving line breaks
    .replace(/[^\S\r\n]{2,}/g, ' ')
    .trim();
}

/**
 * Recursively walks data structures to sanitize all strings
 */
export function cleanDeep<T>(value: T): T {
  if (typeof value === 'string') {
    return cleanRawString(value) as unknown as T;
  }
  if (Array.isArray(value)) {
    return value.map(cleanDeep) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const res: Record<string, any> = {};
    for (const [k, v] of Object.entries(value)) {
      res[k] = cleanDeep(v);
    }
    return res as unknown as T;
  }
  return value;
}

/**
 * Merges the 3 batches into a single normalized Chapter 1 data structure
 */
export function normalizeChapterData(rawBatches: any[]): NormalizedChapterData {
  if (!Array.isArray(rawBatches) || rawBatches.length === 0) {
    throw new Error('Invalid chapter data: expected an array of batches');
  }

  // Deep-clean all string values across all batches
  const cleanedBatches = cleanDeep(rawBatches);

  const batch0 = cleanedBatches[0];
  const allTopics: ChapterTopic[] = cleanedBatches.flatMap(
    (b: any) => b.chapter_topics || []
  );

  // Sort topics strictly by topic_id (TOPIC_01 to TOPIC_08)
  allTopics.sort((a, b) => {
    const numA = parseInt(a.topic_id?.replace(/\D/g, '') || '0', 10);
    const numB = parseInt(b.topic_id?.replace(/\D/g, '') || '0', 10);
    return numA - numB;
  });

  return {
    chapter_meta: batch0.chapter_meta || {
      chapter_number: 1,
      chapter_title: 'Electric Charges and Fields',
      ncert_sections_covered: [],
      total_topics: allTopics.length
    },
    chapter_gameplan: batch0.chapter_gameplan || {
      why_these_topics_matter_most: '',
      must_do_topics_to_pass: [],
      how_all_formulas_connect: []
    },
    quick_link_registries: batch0.quick_link_registries || {
      derivations: [],
      graphs: [],
      important_question_types: []
    },
    board_exam_writing_tips: batch0.board_exam_writing_tips || {
      how_to_write_answers_for_full_marks: [],
      cbse_marking_rules_that_save_marks: []
    },
    chapter_topics: allTopics
  };
}
