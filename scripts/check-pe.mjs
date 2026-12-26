/**
 * Checks a physical education chapter against docs/physical-education-content-spec.md.
 *   npm run check:pe                     every written chapter
 *   npm run check:pe -- sports-nutrition  one chapter
 * "Fix" must be put right before the chapter goes on the site. "Look" is worth a second reading.
 */
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';

const ROOT = 'src/content/physical-education';
/** These two were planned in code (peChapters.js, yogaChapter.js), so they carry no page plan or wrong options. */
const PLANNED_IN_CODE = ['PE12-U01', 'PE12-U03'];
const UNITS = {
  'management-sporting-events': 'PE12-U01', 'children-women-sports': 'PE12-U02', 'yoga-lifestyle': 'PE12-U03', 'cwsn-divyang': 'PE12-U04', 'sports-nutrition': 'PE12-U05',
  'test-measurement': 'PE12-U06', 'physiology-injuries': 'PE12-U07', biomechanics: 'PE12-U08', 'psychology-sports': 'PE12-U09', 'training-sports': 'PE12-U10',
};
const SIZE = { mcq: [1], assertion_reason: [1], very_short: [2], short: [3], case: [4], long: [5] };
const list = (x) => (Array.isArray(x) ? x : []);
const marks = (x) => (typeof x === 'number' ? x : parseFloat(x) || 0);
const same = (a, b) => String(a).replace(/\.$/, '').trim().toLowerCase() === String(b).replace(/\.$/, '').trim().toLowerCase();

function checkLesson(raw, folder) {
  const fix = [];
  const look = [];
  if (!Array.isArray(raw)) return { fix: ['lesson.json must be a list: [ {…}, {…} ].'], look };
  if (!raw.some((b) => /-pe\b/i.test(b.schema_version || ''))) fix.push('The first batch needs "schema_version": "3.1-pe".');
  const all = {};
  raw.forEach((b) => Object.entries(b).forEach(([k, v]) => {
    const name = k.startsWith('registries_visuals') ? 'visuals' : k.startsWith('level_') ? null : k;
    const put = (n, x) => { all[n] = Array.isArray(x) ? [...list(all[n]), ...x] : x; };
    if (k === 'registries') Object.entries(v).forEach(([n, x]) => put(n, x));
    else if (name) put(name, v);
    else if (Array.isArray(v)) put('case_studies', v);
    else Object.entries(v).forEach(([n, x]) => put(n, x));
  }));
  const meta = all.meta || {};
  if (UNITS[folder] && meta.unit_id !== UNITS[folder]) fix.push(`meta.unit_id must be ${UNITS[folder]}.`);
  const old = PLANNED_IN_CODE.includes(meta.unit_id);

  // ids: right shape, never twice
  const SHAPE = { keywords: /^KW\d\d$/, formulas: /^F\d\d$/, visuals: /^VIS\d\d$/, picture_requests: /^PIC\d\d$/, three_slot_cards: /^L1-C\d\d$/, shortcut_hacks: /^(L1-)?H\d\d$/, copy_paste_templates: /^L1-T\d\d$/, worked_numericals_and_fixtures: /^WN\d\d$/, rubric_playbooks: /^RP\d\d$/, confusion_killers: /^CK\d\d$/, case_studies: /^CS\d\d$/, mcq_ar_landmines: /^LM\d\d$/, picture_id_drills: /^PID\d\d$/, mark_bleed_audit: /^MB\d\d$/ };
  const ids = {};
  Object.entries(SHAPE).forEach(([n, re]) => {
    ids[n] = new Set();
    list(all[n]).forEach((x) => {
      if (!re.test(x.id || '')) fix.push(`${n}: "${x.id}" is not a valid id here.`);
      if (ids[n].has(x.id)) fix.push(`${n}: ${x.id} is used twice.`);
      ids[n].add(x.id);
    });
  });

  // every field that a page prints
  const need = (n, fields) => list(all[n]).forEach((x, i) => fields.forEach((f) => { if (x[f] === undefined || x[f] === '' || (Array.isArray(x[f]) && !x[f].length)) fix.push(`${n} ${x.id || i + 1}: "${f}" is missing.`); }));
  need('keywords', ['term', 'plain_meaning', 'examiner_trigger']);
  need('formulas', ['name', 'expression', 'quick_example']);
  need('three_slot_cards', ['board_heading', 'plain_line', 'sport_example', 'kw_refs']);
  need('shortcut_hacks', ['title', 'rule']);
  need('copy_paste_templates', ['title', 'template_lines']);
  need('worked_numericals_and_fixtures', ['marks', 'prompt', 'steps']);
  need('rubric_playbooks', old ? ['marks', 'question_trigger', 'mandatory_headings'] : ['marks', 'question_trigger', 'short_title', 'mandatory_headings']);
  need('confusion_killers', old ? ['title', 'one_second_hook'] : ['title', 'one_second_hook', 'sort_items']);
  need('case_studies', old ? ['marks', 'scenario', 'sub_questions'] : ['title', 'marks', 'scenario', 'sub_questions']);
  need('mcq_ar_landmines', ['type', 'trap_statement', 'correct_answer', 'five_second_fix']);
  need('picture_id_drills', ['visual_ref', 'spot_cue', 'answer', 'confuser_trap']);
  need('exact_numbers_and_dates', ['fact', 'exact_value']);
  need('mark_bleed_audit', ['student_mistake', 'marks_lost', 'fix']);
  ['keywords', 'three_slot_cards', 'rubric_playbooks', 'confusion_killers', 'case_studies', 'mcq_ar_landmines', 'exact_numbers_and_dates', 'mark_bleed_audit', 'ten_minute_revision_strip'].forEach((n) => { if (!list(all[n]).length) fix.push(`${n} is empty or missing.`); });

  // references lead somewhere
  const pictures = new Set([...ids.visuals, ...ids.picture_requests]);
  const TO = { kw_refs: ids.keywords, formula_refs: ids.formulas, visual_ref: pictures, visual_refs: pictures, card_refs: ids.three_slot_cards, hack_ref: ids.shortcut_hacks, template_ref: ids.copy_paste_templates, table_ref: ids.visuals, picture_refs: ids.picture_requests };
  const walk = (x, at) => {
    if (Array.isArray(x)) x.forEach((v) => walk(v, at));
    else if (x && typeof x === 'object') Object.entries(x).forEach(([k, v]) => {
      if (TO[k] && v) [v].flat().forEach((id) => { if (!TO[k].has(id)) fix.push(`${x.id || at}: ${k} points to ${id}, which does not exist.`); });
      else walk(v, x.id || at);
    });
  };
  walk(raw, 'lesson');

  // tables fit together
  list(all.visuals).filter((v) => v.spec?.rows && v.spec.columns).forEach((v) => v.spec.rows.forEach((r) => {
    if (r.cells?.length !== v.spec.columns.length - 1 && !(old && r.cells?.length === v.spec.columns.length)) fix.push(`${v.id}: the row "${r.label}" needs ${v.spec.columns.length - 1} cells, it has ${r.cells?.length}.`);
  }));

  // marks add up
  const adds = (id, total, parts) => { const sum = parts.reduce((t, x) => t + marks(x), 0); if (Math.abs(sum - total) > 0.01) fix.push(`${id}: the parts add up to ${sum}, but the question is worth ${total}.`); };
  list(all.rubric_playbooks).forEach((r) => adds(r.id, r.marks, list(r.mandatory_headings).map((h) => h.marks_split)));
  list(all.worked_numericals_and_fixtures).forEach((w) => adds(w.id, w.marks, list(w.steps).map((s) => s.step_mark)));
  list(all.case_studies).forEach((c) => adds(c.id, c.marks, list(c.sub_questions).map((q) => q.marks ?? 1)));

  // choices
  const options = (id, x, answer) => {
    if (old) return;
    if (x.type === 'ASSERTION_REASON') {
      if (!/^[A-D]$/.test(x.correct_option || '')) fix.push(`${id}: an assertion and reason question needs "correct_option": A, B, C or D.`);
      if (!/^Assertion \(A\):/.test(x.trap_statement) || !/Reason \(R\):/.test(x.trap_statement)) fix.push(`${id}: write "Assertion (A): … Reason (R): …".`);
      return;
    }
    const wrong = list(x.wrong_options);
    const tf = /True or false\?$/i.test(x.trap_statement || '');
    const right = x.option_text || answer;
    if (wrong.length < (tf ? 1 : 2)) fix.push(`${id}: give ${tf ? 'one wrong option' : 'two or three wrong_options'}.`);
    if (new Set(wrong.map((w) => String(w).toLowerCase())).size !== wrong.length || wrong.some((w) => same(w, right))) fix.push(`${id}: two options say the same thing.`);
    if (wrong.length && String(right).length > 2.2 * Math.max(...wrong.map((w) => String(w).length)) + 12) look.push(`${id}: the right option is much longer than the others, which gives it away. Use a short "option_text".`);
  };
  [...list(all.mcq_ar_landmines), ...list(all.picture_id_drills)].forEach((x) => options(x.id, x, x.correct_answer || x.answer));
  list(all.case_studies).forEach((c) => list(c.sub_questions).forEach((q) => {
    options(`${c.id}-${q.part}`, q, q.answer);
    ['question', 'answer', 'why_in_one_line'].forEach((f) => { if (!q[f]) fix.push(`${c.id}-${q.part}: "${f}" is missing.`); });
  }));

  // the page plan
  const plan = all.page_plan;
  if (!old && !plan) fix.push('page_plan is missing.');
  if (plan) {
    const acts = new Map(list(plan.activities).map((a) => [a.id, a]));
    const used = list(plan.pages).flatMap((p) => list(p.card_refs));
    const pageIds = list(plan.pages).map((p) => p.id);
    if (new Set(pageIds).size !== pageIds.length) fix.push('page_plan: two pages have the same id.');
    list(all.three_slot_cards).filter((c) => !used.includes(c.id)).forEach((c) => fix.push(`${c.id} is on no page of the page_plan.`));
    used.filter((x, i) => used.indexOf(x) !== i).forEach((x) => fix.push(`${x} is on two pages of the page_plan.`));
    const shown = list(plan.pages).flatMap((p) => list(p.formula_refs));
    [...ids.formulas].filter((f) => !shown.includes(f)).forEach((f) => fix.push(`${f} is on no page of the page_plan.`));
    list(plan.pages).forEach((p) => {
      ['id', 'stage', 'title', 'sub'].forEach((f) => { if (!p[f]) fix.push(`page_plan ${p.id}: "${f}" is missing.`); });
      if (list(p.card_refs).length > 4) look.push(`page_plan ${p.id}: more than four cards on one page is a lot to read.`);
      if (p.activity_ref === 'MOMENTS') { if (list(p.card_refs).length < 3) fix.push(`page_plan ${p.id}: MOMENTS needs at least three cards.`); }
      else if (p.activity_ref && !acts.has(p.activity_ref)) fix.push(`page_plan ${p.id}: there is no activity "${p.activity_ref}".`);
    });
    acts.forEach((a, id) => {
      if (a.type === 'MOMENTS') { fix.push(`activity ${id}: MOMENTS is not an activity. Delete it, and write "activity_ref": "MOMENTS" on the page.`); return; }
      if (!list(plan.pages).some((p) => p.activity_ref === id)) fix.push(`activity ${id} is on no page.`);
      if (a.type === 'sort') {
        if (list(a.groups).length < 2 || a.groups.length > 4) fix.push(`activity ${id}: use two to four groups.`);
        list(a.items).filter((x) => !list(a.groups).includes(x.group)).forEach((x) => fix.push(`activity ${id}: "${x.group}" is not one of its groups.`));
      } else if (a.type === 'quiz') {
        list(a.questions).forEach((q) => { if (!q.question || !q.answer || !q.why || list(q.wrong_options).length < 2 || q.wrong_options.some((w) => same(w, q.answer))) fix.push(`activity ${id}: "${q.question}" needs an answer, a why and two different wrong_options.`); });
      } else fix.push(`activity ${id}: type must be "sort" or "quiz".`);
    });
    if (list(plan.recap_heads).reduce((t, h) => t + h.count, 0) !== list(all.ten_minute_revision_strip).length) fix.push('page_plan.recap_heads: the counts must add up to the number of lines in ten_minute_revision_strip.');
  }
  list(all.confusion_killers).forEach((c) => {
    const bins = new Set(list(c.sort_items).map((x) => x.belongs_to));
    if (c.sort_items && (bins.size < 2 || bins.size > 4)) fix.push(`${c.id}: sort_items need two to four different belongs_to names.`);
  });

  // one idea to a card, one condition to a picture
  if (!old) {
    list(all.three_slot_cards).forEach((c) => {
      if (/\b(and|vs)\b|[,/&]/i.test(c.board_heading)) look.push(`${c.id}: "${c.board_heading}" may be two ideas. If the board can ask for them separately, make two cards.`);
      if (String(c.board_heading).length > 45) look.push(`${c.id}: the heading is long. Keep it under 45 characters.`);
      if (String(c.plain_line).split(/\s+/).length > 55) look.push(`${c.id}: plain_line is over 55 words. Move the details to a table or another card.`);
    });
    const drills = list(all.picture_id_drills).map((d) => d.visual_ref);
    drills.filter((x, i) => drills.indexOf(x) !== i).forEach((x) => look.push(`${x} is used by two picture questions, so it would have two answers.`));
    list(plan?.pages).filter((p) => /^(stage|part|level) \d/i.test(p.stage)).forEach((p) => look.push(`page_plan ${p.id}: leave the number out of the stage name. The site adds it.`));
    if (list(all.mcq_ar_landmines).length % 4) look.push(`mcq_ar_landmines: ${all.mcq_ar_landmines.length} written. They are shown in fours, so write 12 or 16.`);
  }

  // giveaways: a clue that contains its own answer
  if (!old) {
    list(all.keywords).filter((k) => String(k.examiner_trigger).toLowerCase().includes(String(k.term).toLowerCase())).forEach((k) => look.push(`${k.id}: the clue contains the term "${k.term}", so the question gives itself away.`));
    list(all.three_slot_cards).filter((c) => String(c.sport_example).toLowerCase().includes(String(c.board_heading).toLowerCase())).forEach((c) => look.push(`${c.id}: the example names "${c.board_heading}", which gives it away in a MOMENTS question.`));
  }
  if (!old) list(all.confusion_killers).forEach((c) => list(c.sort_items).filter((x) => String(x.text).toLowerCase().includes(String(x.belongs_to).toLowerCase())).forEach((x) => look.push(`${c.id}: "${x.text}" contains its own answer.`)));
  if (!old) {
    const last = {};
    list(all.three_slot_cards).forEach((c) => { const k = list(c.kw_refs).slice(-1)[0]; if (k) last[k] = [...(last[k] || []), c.id]; });
    Object.entries(last).filter(([, v]) => v.length > 3).forEach(([k, v]) => look.push(`${v.join(', ')}: all end with ${k}, so they show the same "words that earn the mark". Put a keyword about that card last.`));
  }
  const atLeast = { keywords: 20, three_slot_cards: 12, shortcut_hacks: 4, copy_paste_templates: 2, rubric_playbooks: 8, confusion_killers: 6, case_studies: 3, mcq_ar_landmines: 12, exact_numbers_and_dates: 8, mark_bleed_audit: 6, ten_minute_revision_strip: 8 };
  if (!old) Object.entries(atLeast).forEach(([n, min]) => { if (list(all[n]).length < min) look.push(`${n}: ${list(all[n]).length} written, ${min} or more expected.`); });
  if (!old) wording(raw, look);
  return { fix, look };
}

function checkPapers(raw, isOld) {
  const fix = [];
  const look = [];
  const qs = list(raw?.questions);
  if (!qs.length) return { fix: ['papers.json needs a "questions" list.'], look };
  if (raw.meta?.total_questions !== qs.length) fix.push(`meta.total_questions says ${raw.meta?.total_questions}, but there are ${qs.length}.`);
  const seen = new Set();
  qs.forEach((q) => {
    if (seen.has(q.id)) fix.push(`${q.id} is used twice.`);
    seen.add(q.id);
    if (!SIZE[q.type]?.includes(q.marks)) fix.push(`${q.id}: type "${q.type}" with ${q.marks} marks does not fit.`);
    if (!q.question) fix.push(`${q.id}: the question is missing.`);
    if (q.asked_in && q.source_basis !== 'PYQ') fix.push(`${q.id}: asked_in is only for a question marked "PYQ".`);
    if (!isOld && q.source_basis === 'PYQ' && !q.asked_in) fix.push(`${q.id}: a "PYQ" needs "asked_in", such as "CBSE 2026".`);
    const o = Object.entries(q.options || {});
    if (['mcq', 'assertion_reason'].includes(q.type)) {
      if (o.length !== 4) fix.push(`${q.id}: needs four options, A to D.`);
      if (!q.options?.[q.correct_option]) fix.push(`${q.id}: correct_option must be one of the options.`);
      if (new Set(o.map(([, v]) => String(v).toLowerCase())).size !== o.length) fix.push(`${q.id}: two options are the same.`);
      if (!q.answer?.explanation) fix.push(`${q.id}: the explanation is missing.`);
    } else {
      if (!q.answer?.final_answer) fix.push(`${q.id}: the final_answer is missing.`);
      if (!list(q.answer?.key_points).length) look.push(`${q.id}: key_points should say what earns the marks.`);
    }
  });
  const count = (k) => qs.filter((q) => q.correct_option === k).length;
  const mcqs = qs.filter((q) => q.type === 'mcq').length;
  if (mcqs >= 8 && 'ABCD'.split('').some((k) => count(k) > mcqs * 0.6)) look.push('Most right answers have the same letter. Mix them.');
  if (!isOld) wording(raw, look);
  return { fix, look };
}

/** Text that the site would print wrongly, or that a student should never see. */
function wording(raw, look) {
  const RULES = [
    [/\[cite|\bas an AI\b|\bplaceholder\b|\bTODO\b|lorem ipsum/i, 'has leftover writing notes'],
    [/\b(KW|VIS|PIC|CK|LM|RP|WN|PID|MB)\d\d\b/, 'shows an internal code'],
    [/\.pdf\b|\\_|\[\d+\]|【|\bpp?\. ?\d+/, 'has a citation or a page number'],
    [/\b(LH|UH|SQP)\b/, 'uses LH, UH or SQP, which the site turns into fixture words. Write it in full'],
    [/\b\d(\.\d)?M\b/, 'writes marks or metres as "M". Write "2 marks" or "2 m"'],
    [/[\u{1F300}-\u{1FAFF}]/u, 'has an emoji'],
    [/\b(19|20)\d\d\b.*\b(asked|board exam|PYQ|paper)\b|\b(asked|PYQ)\b.*\b(19|20)\d\d\b/i, 'claims a past-paper year. Keep it only if you have seen that paper'],
  ];
  const both = JSON.stringify(raw);
  if (/orrhea/i.test(both) && /orrhoea/i.test(both)) look.push('A term is spelt two ways (…rrhea and …rrhoea). Use the textbook spelling.');
  const SKIP = /(^|_)(id|refs?|unit_id|marks_lost|step_mark|picture_requests|asked_in|priority_reason)$/;
  const walk = (x, at, key = '') => {
    if (SKIP.test(key)) return;
    if (Array.isArray(x)) x.forEach((v) => walk(v, at, key));
    else if (x && typeof x === 'object') Object.entries(x).forEach(([k, v]) => walk(v, x.id || at, k));
    else if (typeof x === 'string') {
      const say = (why) => look.push(`${at}, ${key}: ${why}. "${x.slice(0, 60)}"`);
      RULES.forEach(([re, why]) => { if (re.test(x)) say(why); });
      if ((x.match(/\$/g) || []).length % 2) say('has an unclosed $');
      const outside = x.replace(/\$[^$]*\$/g, '');
      if (/(?<![\w-])[Nk](?![\w-])/.test(outside)) say('has N or k on its own, which the site sets as a maths letter. Write "newtons", or put it inside $…$');
      if (/\\(frac|times|text)|\^\{|_\{/.test(outside)) say('has maths outside $…$');
    }
  };
  walk(raw, 'file');
}

const wanted = process.argv.slice(2);
const folders = (wanted.length ? wanted : readdirSync(ROOT)).map((w) => (existsSync(join(ROOT, w)) ? join(ROOT, w) : w));
let bad = 0;
folders.forEach((dir) => {
  const parts = ['lesson', 'papers'].map((f) => [f, join(dir, `${f}.json`)]);
  if (!parts.some(([, p]) => existsSync(p) && statSync(p).size)) { if (wanted.length) { console.log(`${dir}: nothing written yet`); bad += 1; } return; }
  let old = false;
  parts.forEach(([name, path]) => {
    const title = `${basename(dir)}/${name}.json`;
    if (!existsSync(path) || !statSync(path).size) { console.log(`\n${title}\n  Look: not written yet.`); return; }
    let raw;
    try { raw = JSON.parse(readFileSync(path, 'utf8')); } catch (e) { bad += 1; console.log(`\n${title}\n  Fix: this is not valid JSON. ${e.message}`); return; }
    if (name === 'lesson') old = list(raw).some((b) => PLANNED_IN_CODE.includes(b.meta?.unit_id));
    const { fix, look } = name === 'lesson' ? checkLesson(raw, basename(dir)) : checkPapers(raw, old);
    bad += fix.length;
    console.log(`\n${title}: ${fix.length ? `${fix.length} to fix` : 'nothing to fix'}${look.length ? `, ${look.length} to look at` : ''}`);
    fix.forEach((x) => console.log(`  Fix: ${x}`));
    look.forEach((x) => console.log(`  Look: ${x}`));
  });
});
process.exit(bad ? 1 : 0);
