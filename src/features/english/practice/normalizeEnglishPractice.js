/**
 * Reads a chapter's practice.json (practice-1.0 to 1.3, one object or a list of batches) into one shape:
 *
 *   { unitId, meta, levels: [{ id, num, name, stages: [{ id, label, tasks }], tasks }] }
 *
 * task: { id, kind, level, index, stageId, listName, priority, refs, years, alsoAsked }, and for each kind
 *   mcq      ask, options, right, why
 *   written  ask, marks, words, steps: [{ name, marks, text }], model, mistake, laidOut, section, paired
 *   extract  text, subs, marks
 */
export const LEVELS = [
  { id: 'weak', num: 1, name: 'Foundation', key: 'level_1_weak' },
  { id: 'moderate', num: 2, name: 'Board-ready', key: 'level_2_moderate' },
  { id: 'topper', num: 3, name: 'Topper', key: 'level_3_topper' },
];

const all = (v) => (Array.isArray(v) ? v : [v]).filter(Boolean);
const plain = (s) => String(s || '').replace(/^\s*[A-Da-d][.)]\s+/, '').trim().toLowerCase().replace(/[.\s]+$/, '');

/** The letter of the right option, whether the answer is given as "B", "B. text" or only the text. */
export function rightLetter(options, answer) {
  const said = /^\s*([A-Da-d])(?:[.)]|\s*$)/.exec(answer || '')?.[1];
  if (said) return said.toUpperCase();
  const at = options.findIndex((o) => plain(o) === plain(answer));
  return at < 0 ? '' : String.fromCharCode(65 + at);
}

/** "Step 1 (Direct answer, 1m): Say when…" → { name: 'Direct answer', marks: 1, text: 'Say when…' } */
export function readStep(raw) {
  const [, inside, rest] = /^(?:Step|Point|Content Point)\s*\d+\s*(?:\((.*?)\))?\s*:\s*([\s\S]*)$/.exec(raw) || [];
  if (!rest) {
    const [, name, text] = /^([^:]{3,60}):\s+([\s\S]+)$/.exec(raw) || [];
    return name ? { name, marks: null, text } : { name: '', marks: null, text: raw };
  }
  const marks = /(?:^|,\s*)([\d.]+)\s*m$/.exec(inside || '')?.[1];
  return { name: (inside || '').replace(/(?:^|,\s*)[\d.]+\s*m$/, '').trim(), marks: marks ? Number(marks) : null, text: rest };
}

/** "2026 Q10(iii) (Set 1/2/3)" → "2026, Q10(iii), Set 1/2/3" */
export const readRef = (ref) => String(ref).replace(/\s+(Q\S+)/, ', $1').replace(/\s*\(((?:Sets?\b)[^)]*)\)/, ', $1');

const cut = (s, most) => {
  const line = String(s).replace(/\s+/g, ' ').trim();
  return line.length <= most ? line : `${line.slice(0, line.lastIndexOf(' ', most)).replace(/[,.;:\s]+$/, '')}…`;
};

function common(q) {
  const refs = all(q.pyq_refs?.length ? q.pyq_refs : q.pyq_ref?.split(' / '));
  return {
    priority: q.priority || null,
    refs: refs.map(readRef),
    years: [...new Set(refs.map((r) => /20\d\d/.exec(r)?.[0]).filter(Boolean))].sort(),
    alsoAsked: all(q.also_asked_as),
  };
}

const mcq = (q) => ({
  ...common(q), id: q.q_id, kind: 'mcq', marks: 1, ask: q.question, options: all(q.options), why: q.why_correct,
  right: rightLetter(all(q.options), q.correct_option), listName: cut(q.question, 72),
});

const LETTER = /^(?:(?:Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day|Dear |Good (?:morning|evening)|Respected )/m;
const written = (q, marks) => {
  const worth = Number.parseInt(q.marks_type, 10) || marks;
  const steps = all(q.answer_steps || q.value_points || q.value_points_checklist || q.marking_points || q.marking_checklist);
  return {
    ...common(q), id: q.q_id, kind: 'written', marks: worth, words: worth >= 5 ? [120, 150] : [40, 50], ask: q.question,
    steps: steps.map(readStep), model: q.model_answer || '', mistake: q.common_mistake || '',
    // articles, letters and speeches keep the lines they were written in
    laidOut: q.type === 'creative_format' || LETTER.test(q.model_answer || ''),
    section: q.ncert_section || '', paired: q.paired_chapter || '', format: q.format || '', listName: cut(q.question, 72),
  };
};

const extract = (x, marks) => {
  const subs = all(x.sub_questions).map((s) => ({ ...s, options: all(s.options), right: rightLetter(all(s.options), s.answer) }));
  return { ...common(x), id: x.extract_id, kind: 'extract', marks: marks || subs.length, ask: x.extract_text, text: x.extract_text, subs, listName: `“${cut(x.extract_text, 60)}”` };
};

/** Every kind of question a level can have, in the order a student meets them. Older files used other names for some. */
function stagesOf(raw, num, extractMarks) {
  const short = (...lists) => all(lists.find(Boolean)).map((q) => written(q, 2));
  const long = (list) => all(list).map((q) => written(q, 5));
  const read = (...lists) => all(lists.find(Boolean)).map((x) => extract(x, extractMarks));
  return {
    1: () => [
      ['l1-mcq', 'Quick checks', all(raw.quick_mcqs || raw.quick_check_mcqs).map(mcq)],
      ['l1-ncert', 'NCERT questions', all(raw.ncert_solutions).map((q) => written(q, 2))],
      ['l1-extract', 'An extract, with hints', read(raw.easy_extract, raw.guided_extract)],
      ['l1-short', 'Short answers', short(raw.basic_short_2m, raw.core_short_2m)],
    ],
    2: () => [
      ['l2-extract', 'Board extracts', read(raw.board_extracts)],
      ['l2-short', 'Board short answers', short(raw.core_short_2m, raw.board_short_2m)],
      ['l2-long', 'Long answers', long(raw.standard_long_5m)],
    ],
    3: () => [
      ['l3-extract', 'A harder extract', read(raw.inference_extracts, raw.inference_extract, raw.tricky_extract)],
      ['l3-short', 'Tricky short answers', short(raw.tricky_short_2m)],
      ['l3-long', 'Long answers for toppers', long(raw.topper_long_5m)],
    ],
  }[num]().filter(([, , tasks]) => tasks.length);
}

export function normalizeEnglishPractice(raw) {
  if (!raw) return null;
  const merged = Array.isArray(raw) ? Object.assign({}, ...raw) : raw;
  const meta = merged.meta || {};
  const levels = LEVELS.map(({ key, ...level }) => {
    const stages = stagesOf(merged[key] || {}, level.num, meta.extract_marks)
      .map(([id, label, tasks]) => ({ id, label, tasks: tasks.map((t) => ({ ...t, level: level.num, stageId: id })) }));
    const tasks = stages.flatMap((s) => s.tasks);
    tasks.forEach((t, i) => { t.index = i; });
    return { ...level, stages, tasks };
  });
  return { unitId: merged.unit_id || 'english-practice', meta, levels };
}

/** Minutes a task takes a careful student. */
export const minutesFor = (t) => (t.kind === 'mcq' ? 1 : t.kind === 'extract' ? Math.max(4, t.subs.length + 2) : t.marks >= 5 ? 9 : 4);

/** What the board asked, year by year: [{ year, tasks }]. */
export function byYear({ meta, levels }) {
  const tasks = levels.flatMap((l) => l.tasks);
  const years = [...new Set([...all(meta.pyq_years_covered).map(String), ...tasks.flatMap((t) => t.years)])].sort();
  return years.map((year) => ({ year, tasks: tasks.filter((t) => t.years.includes(year)) })).filter((y) => y.tasks.length);
}
