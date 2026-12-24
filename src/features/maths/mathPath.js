/**
 * Maths chapter file (schema 3.x-math) → one calm path.
 * Batches are merged level by level, then turned into small steps grouped in stages.
 */
import { chunk, minutesLeft, shortLabel } from '../chemistry/chemPath';
import { bandText, splitSource, tidyDeep } from './mathText';
import { PLAIN_NAMES, PLAIN_SAYS } from './plainNames';

export { minutesLeft };

const LEVEL_KEYS = ['level_1_weak', 'level_2_moderate', 'level_3_topper'];

export const TIERS = ['weak', 'moderate', 'topper'];
export const TIER_COPY = {
  weak: { name: 'Foundation', promise: 'Every formula, the nine question types asked most, and four answers written line by line.' },
  moderate: { name: 'Board-ready', promise: 'Pick the right method on sight, then finish 3-mark, 5-mark and case-study questions.' },
  topper: { name: 'Topper', promise: 'The traps, textbook twists and faster routes that decide the last few marks.' },
};

function isMathsLesson(content) {
  return Array.isArray(content) && content.some((b) => /math/i.test(b?.batch_meta?.schema_version || '')) && content.some((b) => LEVEL_KEYS.some((k) => b?.[k]));
}

/** "MATH12-CH07-F14" → "F14": the chapter prefix never helps a reader or a lookup. */
export const short = (id) => String(id || '').replace(/^.*-(?=[A-Z]+\d+$)/, '');

export function normalizeMaths(raw, chapterId) {
  if (!isMathsLesson(raw)) return null;
  let meta = {};
  const levels = { 1: {}, 2: {}, 3: {} };
  const formulas = {};
  const forms = {};
  const visuals = {};
  let quick = null;
  raw.forEach((b) => {
    if (b.meta) meta = { ...meta, ...b.meta };
    const { batch_meta: _m, meta: _x, qa_audit: _q, ...rest } = b;
    const clean = tidyDeep(rest);
    [...(clean.formulas || []), ...(clean.new_formulas || [])].forEach((f) => (formulas[short(f.id)] = f));
    (clean.forms || []).forEach((f) => (forms[f.id] = f));
    LEVEL_KEYS.forEach((k, i) => {
      if (!clean[k]) return;
      Object.entries(clean[k]).forEach(([name, v]) => {
        const at = levels[i + 1];
        at[name] = Array.isArray(v) ? [...(at[name] || []), ...v] : v && typeof v === 'object' ? { ...at[name], ...v } : v;
      });
      if (clean[k].quick_revision) quick = clean[k].quick_revision;
    });
    if (clean.quick_revision) quick = clean.quick_revision;
  });
  rename({ meta, formulas, forms, levels });
  [1, 2, 3].forEach((n) => (levels[n].visuals || []).forEach((v) => (visuals[short(v.id)] = { ...inPlainWords(v, meta.chapter_id), level: n })));
  const data = { chapterId, meta, levels, formulas, forms, visuals, quick, tiers: TIER_COPY };
  data.stepsByLevel = { 1: levelSteps(data, 1), 2: levelSteps(data, 2), 3: levelSteps(data, 3) };
  return data;
}

/** A picture with its captions, legend and headings in plain words. `spoken` legends are drawn in place of the file's own. */
function inPlainWords(v, chapter) {
  const mine = PLAIN_SAYS[chapter]?.[short(v.id)];
  if (!mine) return v;
  const p = v.params;
  return {
    ...v,
    build_up_stages: mine.says,
    spoken: { labels: mine.labels, areas: mine.areas },
    params: {
      ...p,
      ...(mine.panels && { panels: p.panels.map((g, i) => ({ ...g, title: mine.panels[i] })) }),
      ...(mine.maps && { maps: p.maps.map((m, i) => ({ ...m, heading: mine.maps[i][0], verdict_badges: mine.maps[i][1] })) }),
    },
  };
}

/** Swaps in the calm name of anything that has one. The file's own name stays in `full`. */
function rename(data) {
  const names = PLAIN_NAMES[data.meta.chapter_id] || {};
  const walk = (x) => {
    if (!x || typeof x !== 'object') return;
    if (!Array.isArray(x)) {
      const plain = names[short(x.id)];
      const field = ['pattern_name', 'name', 'title', 'theme_title', 'if_question_shows'].find((k) => typeof x[k] === 'string');
      if (plain && field && !x.full) {
        x.full = x[field];
        x[field] = plain;
      }
    }
    Object.values(x).forEach(walk);
  };
  [data.formulas, data.forms, data.levels].forEach(walk);
}

/* ── Steps ────────────────────────────────────────────────────────────── */

const MINUTES = { warm: 2, rules: 3, formulas: 4, type: 4, example: 5, save: 3, choose: 3, method: 5, case: 8, trap: 2, twists: 4, race: 3, checks: 3, recap: 2 };

/** Formulas that belong side by side. Ids missing from a chapter are skipped; the rest fall into threes. */
const FAMILIES = {
  'MATH12-CH07': [
    ['F01 F02 F03', 'Powers, 1/x and exponentials', 'The three you will use in almost every line.'],
    ['F04 F05', 'Trig basics and the ax + b rule', 'Six trig results, then the one habit that keeps them right.'],
    ['F06 F07', 'When the answer is a log', 'A top that is the derivative of the bottom always gives a log.'],
    ['F09 F10 F11', 'Quadratic at the bottom, no root', 'Three shapes that look alike. The sign decides.'],
    ['F12 F13 F14', 'Square root at the bottom', 'Two give a log, one gives an angle.'],
    ['F17 F20 F21', 'Root on top, products and eˣ', 'The three that carry the 3-mark questions.'],
    ['F23 F24', 'What a definite integral means', 'Upper value minus lower value, and how limits behave.'],
    ['F27', 'Even and odd functions', 'One look at the limits can finish the question.'],
    ['F08 F15 F16', 'Four more standard results', 'Less common than the Level 1 set, but quoted directly when they come.'],
    ['F18 F19 F22', 'Shapes that split', 'Break one hard fraction or product into easy ones.'],
    ['F25 F26', 'King’s property and its partner', 'The most asked idea in definite integrals.'],
    ['F28 F29', 'Two results to know by heart', 'Derive them in long answers. Quote them in one-mark questions.'],
  ],
};

function families(list, chapter) {
  const left = new Map(list.map((f) => [short(f.id), f]));
  const out = [];
  (FAMILIES[chapter] || []).forEach(([ids, title, sub]) => {
    const own = ids.split(' ').filter((id) => left.has(id)).map((id) => left.get(id));
    if (!own.length) return;
    own.forEach((f) => left.delete(short(f.id)));
    out.push({ list: own, title: own.length < ids.split(' ').length && own.length === 1 ? own[0].name : title, sub });
  });
  chunk([...left.values()], 3).forEach((g) => out.push({ list: g, title: g.map((f) => f.name).slice(0, 2).join(' and '), sub: 'Say the right side aloud before you tap it.' }));
  return out;
}

const uniq = (a) => [...new Set(a.filter(Boolean))];

/** The picture a step names, then every other one of this level that belongs to the same question type. */
function picturesFor(data, n, formId, own) {
  const linked = (data.levels[n].visuals || []).filter((v) => v.linked_form_ids?.includes(formId)).map((v) => short(v.id));
  return uniq([short(own), ...linked]).filter((id) => data.visuals[id]);
}

function levelSteps(data, n) {
  const l = data.levels[n];
  const steps = [];
  const shown = new Set();
  const add = (stage, id, kind, title, subtitle, payload, label) =>
    steps.push({
      id: `L${n}-${id}`, kind, title, subtitle, payload, short: shortLabel(label || title), levelNum: n, stageId: `L${n}-${stage}`, stage,
      minutes: kind === 'example' && payload.example.cbse_marks > 3 ? 7 : MINUTES[kind] || 3,
    });
  const chapter = data.meta.chapter_id;
  const examples = [...(l.worked_examples || [])];
  const take = (formId) => {
    const own = examples.filter((e) => e.form_id === formId);
    own.forEach((e) => {
      examples.splice(examples.indexOf(e), 1);
      const { title } = splitSource(e.title);
      add(n === 3 ? 'Long answers' : 'Question types', `ex-${short(e.id)}`, 'example', title, `${e.cbse_marks} marks. Write one line at a time, exactly as you would in the exam.`, { example: e });
    });
  };
  const pictures = (formId, own) => {
    const list = picturesFor(data, n, formId, own).filter((id, i) => i === 0 || !shown.has(id));
    list.forEach((id) => shown.add(id));
    return list;
  };

  (l.micro_prereq_patch || []).forEach((p) => add('Warm-up', `warm-${p.id}`, 'warm', p.title, 'Class 11 algebra you will lean on. See it move first.', p));
  if (l.survival_strip) add('Warm-up', 'rules', 'rules', 'Golden rules', 'Four rules and four reflexes. They protect marks in every question.', l.survival_strip);

  const own = Object.values(data.formulas).filter((f) => f.tier === `L${n}`);
  families(own, chapter).forEach((g) => add('Formulas', `f-${g.list.map((f) => short(f.id)).join('-')}`, 'formulas', g.title, g.sub, g.list));

  // Level 1: a question type, then one full answer of that type
  (l.form_decoder_l1 || []).forEach((d) => {
    const form = data.forms[d.form_id];
    if (!form) return;
    add('Question types', `type-${d.form_id}`, 'type', form.pattern_name, `Asked for ${bandText(form.marks_band)}.`, {
      form, spot: d.five_sec_spotter, ids: d.linked_formula_ids, pictures: pictures(d.form_id, d.visual_ref),
      template: (l.guaranteed_templates || []).find((t) => t.form_id === d.form_id) || null,
    });
    take(d.form_id);
  });
  if (l.step_mark_rescue_rules?.length)
    add('Save your marks', 'save-stuck', 'save', 'Stuck? These lines still score', 'You never leave a question blank. Two or three lines are worth real marks.', { rescue: l.step_mark_rescue_rules });
  if (l.mark_bleed_checklist?.length)
    add('Save your marks', 'save-slips', 'save', 'Small slips that cost marks', 'Tick each habit once it feels automatic.', { slips: l.mark_bleed_checklist, habits: l.survival_strip?.zero_cut_habits || [] });

  // Level 2
  (l.form_decision_tree || []).forEach((d) => {
    // a picture of a type that has no method step of its own lives with the clues that lead to it
    const homeless = d.branch_options.map((b) => b.choose_form_id).filter((id) => !(l.method_playbooks || []).some((m) => m.form_id === id));
    const spare = uniq(homeless.flatMap((id) => pictures(id, null))).filter((id) => !(l.method_playbooks || []).some((m) => data.visuals[id].linked_form_ids.includes(m.form_id)));
    add('Choose the method', `choose-${d.id}`, 'choose', d.if_question_shows, `${d.full || d.if_question_shows}.`, { ...d, pictures: spare });
  });
  (l.method_playbooks || []).forEach((m) => {
    const form = data.forms[m.form_id];
    add('Methods', `method-${m.form_id}`, 'method', m.title, form ? `Asked for ${bandText(form.marks_band)}.` : 'One method, one full answer.', { method: m, form, pictures: pictures(m.form_id, m.visual_ref) });
    const at = steps.length;
    take(m.form_id);
    steps.slice(at).forEach((s) => { s.stage = 'Methods'; s.stageId = `L${n}-Methods`; });
  });
  (l.case_study_blueprints || []).forEach((c) => add('Case studies', `case-${c.id}`, 'case', c.theme_title, 'Four short parts, 4 marks in all. Each part stands on its own.', c));

  // Level 3
  (l.mcq_and_ar_landmines || []).forEach((t) => add('One-mark traps', `trap-${t.id}`, 'trap', t.title, 'Answer it first. Then see where most students fall.', t));
  chunk(l.misc_and_exemplar_goldmines || [], 2).forEach((g, i) =>
    add('Textbook twists', `twist-${g.map((t) => t.id).join('-')}`, 'twists', `Hidden in the textbook, set ${i + 1}`, 'NCERT lines that come back as board questions.', g, `Twists ${i * 2 + 1} and ${i * 2 + 2}`));
  (l.fastest_route_showdowns || []).forEach((r) => {
    const { title, source } = splitSource(r.title);
    add('Faster routes', `race-${r.id}`, 'race', title, 'Two correct answers. One leaves you minutes to spare.', { ...r, source });
  });
  if (n === 3) {
    Object.values(data.forms).filter((f) => f.tier === 'L3').forEach((form) =>
      add('Long answers', `type-${form.id}`, 'type', form.pattern_name, `Asked for ${bandText(form.marks_band)}.`, { form, spot: form.what_you_see, ids: form.formula_ids, pictures: pictures(form.id, form.visual_ref), template: null }));
  }
  uniq(examples.map((e) => e.form_id)).forEach((id) => {
    const spare = pictures(id, null).filter((v) => !examples.some((e) => short(e.visual_ref) === v));
    const at = steps.length;
    take(id);
    if (steps[at]) steps[at].payload.pictures = spare;
  });
  if (l.sanity_check_proofs?.length) add('Before you hand in', 'checks', 'checks', 'Check your answer in seconds', 'You can prove most answers right without solving again.', l.sanity_check_proofs);
  if (n === 3 && data.quick) {
    const q = data.quick;
    [['forms', 'top_5_forms', 'Five question types to expect', 'If you revise one page tonight, make it this one.'],
      ['formulas', 'top_5_formulas', 'Five formulas to carry in', 'Say each one aloud before you tap ahead.'],
      ['traps', 'top_5_mark_bleed_traps', 'Where examiners cut marks', 'Read these once more before you walk in.']].forEach(([id, key, title, sub]) => {
      if (q[key]?.length) add('Night before the exam', `recap-${id}`, 'recap', title, sub, { mode: id, items: q[key] });
    });
  }
  return steps;
}

/** Path for a tier: every step of levels 1…tier, grouped into stages. */
export function buildPath(data, tier) {
  const top = TIERS.indexOf(tier) + 1 || 1;
  const stages = [];
  const steps = [];
  for (let n = 1; n <= top; n += 1) {
    data.stepsByLevel[n].forEach((s) => {
      const step = { ...s, index: steps.length };
      let stage = stages.find((x) => x.id === s.stageId);
      if (!stage) {
        stage = { id: s.stageId, levelNum: n, label: `Level ${n} · ${s.stage}`, steps: [] };
        stages.push(stage);
      }
      stage.steps.push(step);
      steps.push(step);
    });
  }
  return { steps, stages };
}

/* ── Progress ─────────────────────────────────────────────────────────── */

const key = (chapterId) => `lumina-math-progress-${chapterId}`;
const EMPTY = { tier: null, stepId: null, done: [], unlocked: 1 };

export function loadProgress(chapterId) {
  try {
    const p = JSON.parse(localStorage.getItem(key(chapterId))) || {};
    return { ...EMPTY, ...p, tier: TIERS.includes(p.tier) ? p.tier : null, done: Array.isArray(p.done) ? p.done : [] };
  } catch {
    return { ...EMPTY };
  }
}

export function saveProgress(chapterId, progress) {
  try {
    localStorage.setItem(key(chapterId), JSON.stringify(progress));
  } catch {
    // storage blocked: the session still works, it just isn't remembered
  }
}
