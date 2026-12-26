/**
 * What a chapter file says about its own pages (see docs/physical-education-content-spec.md): which cards share a page,
 * the games after them, and the wrong options. It becomes the same shape as an entry of peChapters.js, which still wins.
 */
const AR = [
  'Both are true, and (R) explains (A)',
  'Both are true, but (R) does not explain (A)',
  '(A) is true, but (R) is false',
  '(A) is false, but (R) is true',
];
const TIER = { 1: 'weak', 2: 'moderate', 3: 'topper' };
const some = (x) => (Array.isArray(x) ? x : []);

export function planOf(plan = {}, levels, visuals) {
  const extra = { wrong: {}, right: {}, titles: {}, sorts: {}, quiz: {}, twins: {} };
  const options = (id, x) => {
    const ar = 'ABCD'.indexOf(x.correct_option);
    if (x.type === 'ASSERTION_REASON' && ar >= 0) {
      extra.right[id] = AR[ar];
      extra.wrong[id] = AR.filter((_, i) => i !== ar);
    } else if (some(x.wrong_options).length) {
      extra.wrong[id] = x.wrong_options;
      if (x.option_text) extra.right[id] = x.option_text;
    }
  };
  const l2 = levels[2];
  const l3 = levels[3];
  [...some(l3.mcq_ar_landmines), ...some(l3.picture_id_drills)].forEach((x) => options(x.id, x));
  some(l2.case_studies).forEach((c) => some(c.sub_questions).forEach((q) => options(`${c.id}-${q.part}`, q)));
  some(l2.rubric_playbooks).forEach((r) => { if (r.short_title) extra.titles[r.id] = r.short_title; });
  some(l2.confusion_killers).forEach((c) => {
    if (!some(c.sort_items).length) return;
    const bins = [...new Set(c.sort_items.map((x) => x.belongs_to))];
    extra.twins[c.id] = { bins, items: c.sort_items.map((x) => [x.text, bins.indexOf(x.belongs_to)]) };
  });
  some(plan.activities).forEach((a) => {
    if (a.type === 'sort') extra.sorts[a.id] = [a.groups, some(a.items).map((x) => [x.text, x.group, x.why])];
    if (a.type === 'quiz') extra.quiz[a.id] = some(a.questions).map((q) => [q.question, q.answer, some(q.wrong_options), q.why]);
  });
  if (some(plan.pages).length) {
    extra.learn = plan.pages.map((p) => ({
      id: p.id, stage: p.stage, title: p.title, sub: p.sub, cardRefs: some(p.card_refs), formulas: some(p.formula_refs).join(' '),
      hack: p.hack_ref, pics: some(p.picture_refs), template: p.template_ref?.replace(/^L1-/, ''), table: p.table_ref, ask: p.activity_ref === 'MOMENTS' ? 'moments' : p.activity_ref,
    }));
  }
  if (plan.chapter_line) extra.lede = plan.chapter_line;
  if (plan.level_promises) extra.promises = Object.fromEntries(Object.entries(TIER).map(([n, id]) => [id, plan.level_promises[n]]));
  if (some(plan.recap_heads).length) extra.recapHeads = plan.recap_heads.map((h) => [h.count, h.title]);
  if (plan.worked_stage) extra.workedStage = plan.worked_stage;
  extra.tables = some(visuals).filter((v) => v.spec?.columns && v.spec.rows);
  return extra;
}

/** A chapter's own entry wins, one list at a time. */
export const withPlan = (own, plan) => {
  if (own.learn) return own;
  const maps = ['wrong', 'right', 'titles', 'sorts', 'quiz', 'twins'];
  return { ...plan, ...own, ...Object.fromEntries(maps.map((k) => [k, { ...plan[k], ...own[k] }])) };
};
