/**
 * Joins a chapter's two files, lesson.json and practice.json, into what the exam summary page shows.
 * Nothing is written here: every word comes from those files, and a part with nothing in it is an empty list or null.
 * Both files may be a list of batches or one object. Lessons in older schemas are read through normalizeEnglish.
 */
import { normalizeEnglish } from '../normalizeEnglish.js';
import { readRef, readStep, rightLetter } from '../practice/normalizeEnglishPractice.js';

type Raw = Record<string, any>;
type Json = Raw | Raw[] | null | undefined;

export type MarksBadge = '2M' | '5M';
export type Source = 'ncert' | 'ncert_and_pyq' | 'pyq' | 'board_style';
export type Filter = 'all' | '2M' | '5M' | 'pyq';

export interface ChapterMeta {
  chapter_title: string;
  author_or_poet: string;
  book: string;
  genre: 'prose' | 'poetry';
  pyq_years_covered: string[];
}
export interface SceneBeat { scene_id: string; beat: string }
export interface Character { figure_id: string; name: string; in_one_line: string }
export interface Device { craft_id: string; name: string; line_range: string | null; key_quote: string }
export interface Trap { trap_id: string; dont_write: string; write_instead: string }
export interface PowerWord { word: string; plain_meaning: string; example_line: string }
export interface ChapterLink { paired_chapter: string; paired_book: string; connection: string; closing_line: string }

/** One line of a marked answer: "Step 1 (Direct answer, 1m): Say when…" in three parts. */
export interface AnswerStep { name: string; marks: number | null; text: string }
export interface MustDoQuestion {
  q_id: string;
  marks_badge: MarksBadge;
  source: Source;
  asked_count: number;
  pyq_refs: string[];
  also_asked_as: string[];
  paired_chapter: string;
  format: string;
  question: string;
  answer_steps: AnswerStep[];
  model_answer: string;
  common_mistake: string;
}
export interface SubQuestion { sub_no: string; prompt: string; options: string[]; right: string; answer: string; explanation: string }
export interface MustDoExtract {
  extract_id: string;
  marks: number;
  source: Source;
  asked_count: number;
  pyq_refs: string[];
  extract_text: string;
  sub_questions: SubQuestion[];
  /** No extract here is marked high priority: this is the one the board asked most. */
  is_fallback: boolean;
}
export interface ChapterSummaryData {
  meta: ChapterMeta;
  sprint: { reminders: string[]; beats: SceneBeat[]; facts: string[]; characters: Character[]; devices: Device[]; traps: Trap[]; words: PowerWord[] };
  mustDo: { questions: MustDoQuestion[]; counts: Record<Filter, number>; extracts: MustDoExtract[]; links: ChapterLink[] };
}

const merge = (raw: Json): Raw => (Array.isArray(raw) ? Object.assign({}, ...raw) : raw || {});
const list = <T = Raw>(v: unknown): T[] => (Array.isArray(v) ? v : v ? [v] : []).filter(Boolean) as T[];

const refsOf = (q: Raw): string[] => list<string>(q.pyq_refs?.length ? q.pyq_refs : q.pyq_ref?.split(' / '));
const askedOf = (q: Raw): number => q.asked_count ?? refsOf(q).length;
const isPyq = (q: { source: string }): boolean => q.source === 'pyq' || q.source === 'ncert_and_pyq';
const isHigh = (q: Raw): boolean => q.priority === 'high';

const question = (q: Raw, marks_badge: MarksBadge): MustDoQuestion => ({
  q_id: q.q_id,
  marks_badge,
  source: q.source,
  asked_count: askedOf(q),
  pyq_refs: refsOf(q).map(readRef),
  also_asked_as: list<string>(q.also_asked_as),
  paired_chapter: q.paired_chapter || '',
  format: (q.format || '').replace(/_/g, ' '),
  question: q.question,
  answer_steps: list<string>(q.answer_steps).map(readStep),
  model_answer: q.model_answer || '',
  common_mistake: q.common_mistake || '',
});

/** Most asked first, then questions from past papers, then the shorter ones. */
const byWorth = (a: MustDoQuestion, b: MustDoQuestion): number =>
  b.asked_count - a.asked_count || Number(isPyq(b)) - Number(isPyq(a)) || Number.parseInt(a.marks_badge, 10) - Number.parseInt(b.marks_badge, 10);

function mustDoQuestions(p: Raw): MustDoQuestion[] {
  const { level_1_weak: l1 = {}, level_2_moderate: l2 = {}, level_3_topper: l3 = {} } = p;
  const pools: [unknown, MarksBadge][] = [
    [l1.basic_short_2m, '2M'],
    [l2.core_short_2m, '2M'],
    [l2.standard_long_5m, '5M'],
    [l3.tricky_short_2m, '2M'],
    [l3.topper_long_5m, '5M'],
  ];
  return [
    ...list(l1.ncert_solutions).filter(isHigh).map((q) => question(q, Number.parseInt(q.marks_type, 10) >= 5 ? '5M' : '2M')),
    ...pools.flatMap(([pool, badge]) => list(pool).filter(isHigh).map((q) => question(q, badge))),
  ].sort(byWorth);
}

/** The extracts marked high priority. When there are none, the past-paper one asked most often, so the part is never empty. */
function mustDoExtracts(p: Raw): MustDoExtract[] {
  const { level_1_weak: l1 = {}, level_2_moderate: l2 = {}, level_3_topper: l3 = {} } = p;
  const board = list(l2.board_extracts);
  const every = [...list(l1.easy_extract), ...board, ...list(l3.inference_extracts || l3.inference_extract)];
  const high = every.filter(isHigh);
  const [most] = board.filter((x) => isPyq(x as { source: string })).sort((a, b) => askedOf(b) - askedOf(a));
  const chosen = high.length ? high : list(most || every[0]);
  return chosen.map((x) => {
    const subs = list(x.sub_questions);
    return {
      extract_id: x.extract_id,
      marks: p.meta?.extract_marks || subs.length,
      source: x.source,
      asked_count: askedOf(x),
      pyq_refs: refsOf(x).map(readRef),
      extract_text: x.extract_text,
      is_fallback: !high.length,
      sub_questions: subs.map((s) => {
        const options = list<string>(s.options);
        return { sub_no: s.sub_no, prompt: s.prompt, options, right: options.length ? rightLetter(options, s.answer) : '', answer: s.answer, explanation: s.explanation || '' };
      }),
    };
  });
}

export function buildChapterSummaryData(lessonJson: Json, practiceJson: Json): ChapterSummaryData {
  const lesson = normalizeEnglish(merge(lessonJson)) as Raw;
  const practice = merge(practiceJson);
  const { meta, examMorningCard: card } = lesson;
  const questions = mustDoQuestions(practice);
  const count = (keep: (q: MustDoQuestion) => boolean) => questions.filter(keep).length;
  return {
    meta: {
      chapter_title: meta.chapter_title,
      author_or_poet: meta.author_or_poet || '',
      book: meta.book || '',
      genre: lesson.isPoem ? 'poetry' : 'prose',
      pyq_years_covered: list(practice.meta?.pyq_years_covered).map(String),
    },
    sprint: {
      reminders: list<string>(card.top_3_dont_forget),
      beats: list<SceneBeat>(card.one_minute_recap),
      facts: list<string>(lesson.mustRememberFacts),
      characters: list<Character>(lesson.whosWho),
      devices: list<Device>(card.must_know_devices_and_symbols),
      traps: list<Trap>(lesson.sillyMistakes),
      words: list<PowerWord>(lesson.powerWords),
    },
    mustDo: {
      questions,
      counts: { all: questions.length, '2M': count((q) => q.marks_badge === '2M'), '5M': count((q) => q.marks_badge === '5M'), pyq: count(isPyq) },
      extracts: mustDoExtracts(practice),
      links: list(lesson.crossChapters).map((c) => ({ paired_chapter: c.paired_chapter, paired_book: c.paired_book || '', connection: c.connection, closing_line: c.killer_closing_line })),
    },
  };
}

/** The questions a filter chip leaves on the page. */
export const pick = (questions: MustDoQuestion[], filter: Filter): MustDoQuestion[] =>
  questions.filter((q) => filter === 'all' || (filter === 'pyq' ? isPyq(q) : q.marks_badge === filter));
