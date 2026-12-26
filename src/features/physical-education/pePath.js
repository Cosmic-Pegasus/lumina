/**
 * PE chapter file (schema 3.x-pe) → one calm path.
 * Batches are merged level by level, then turned into small steps grouped in stages.
 */
import { chunk, minutesLeft, shortLabel } from '../chemistry/chemPath';
import { CHAPTERS } from './peChapters';
import { DRAWN_PICTURES } from './drawnPictures';
import { planOf, withPlan } from './pePlan';
import { fmtDeep, marksIn } from './peText';

export { minutesLeft };

export const TIERS = ['weak', 'moderate', 'topper'];
export const TIER_COPY = {
  weak: { name: 'Foundation', promise: 'Every idea in the chapter, shown first and then said the way the board wants it.' },
  moderate: { name: 'Board-ready', promise: 'Full answers written heading by heading, with the marks beside them.' },
  topper: { name: 'Topper', promise: 'The traps and small slips that decide the last few marks.' },
};
const LEVEL = /^level_([123])_/;

function isPeLesson(content) {
  return Array.isArray(content) && content.some((b) => /-pe\b/i.test(b?.schema_version || b?.batch_meta?.schema_version || '')) && content.some((b) => Object.keys(b || {}).some((k) => LEVEL.test(k)));
}

const byId = (list = []) => Object.fromEntries(list.map((x) => [x.id, x]));

/** A chapter's own wording fixes, made before the general clean-up. */
const reword = (x, list) => (typeof x === 'string' ? list.reduce((s, [re, to]) => s.replace(re, to), x)
  : Array.isArray(x) ? x.map((v) => reword(v, list))
    : x && typeof x === 'object' ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, /^(id|spec|\w*refs?)$/.test(k) ? v : reword(v, list)])) : x);

export function normalizePe(raw, chapterId) {
  if (!isPeLesson(raw)) return null;
  const own = CHAPTERS[raw.find((b) => b.meta)?.meta.unit_id] || {};
  let meta = {};
  let plan;
  const asked = []; // pictures the file asks for
  const reg = { keywords: [], formulas: [], visuals: [] };
  const levels = { 1: {}, 2: {}, 3: {} };
  raw.forEach((b) => {
    const clean = fmtDeep(own.say ? reword(b, own.say) : b);
    if (b.meta) meta = { ...meta, ...b.meta };
    if (b.page_plan) plan = clean.page_plan;
    asked.push(...(clean.picture_requests || []));
    Object.entries(clean.registries || {}).forEach(([k, v]) => { reg[k] = [...(reg[k] || []), ...v]; });
    Object.entries(clean).forEach(([k, v]) => {
      if (k.startsWith('registries_visuals')) reg.visuals.push(...v);
      const n = LEVEL.exec(k)?.[1];
      if (!n) return;
      // a level may arrive as one object or as a bare list of case studies
      const own = Array.isArray(v) ? { case_studies: v } : v;
      Object.entries(own).forEach(([name, x]) => { levels[n][name] = Array.isArray(x) ? [...(levels[n][name] || []), ...x] : x; });
    });
  });
  const extra = withPlan(own, planOf(plan, levels, reg.visuals));
  const tiers = Object.fromEntries(TIERS.map((id) => [id, { ...TIER_COPY[id], promise: extra.promises?.[id] || TIER_COPY[id].promise }]));
  const drawn = DRAWN_PICTURES[meta.unit_id] || {};
  const data = {
    chapterId, meta, extra, tiers, levels,
    pics: byId(asked.filter((p) => drawn[p.id]).map((p) => ({ ...p, draw: drawn[p.id] }))),
    words: byId(reg.keywords), formulas: byId(reg.formulas), visuals: byId(reg.visuals),
    cards: byId(levels[1].three_slot_cards), hacks: byId(levels[1].shortcut_hacks), templates: byId(levels[1].copy_paste_templates),
  };
  data.stepsByLevel = { 1: levelSteps(data, 1), 2: levelSteps(data, 2), 3: levelSteps(data, 3) };
  return data;
}

/* ── Steps ────────────────────────────────────────────────────────────── */

/** Pictures drawn from the file's numbers alone (visuals/index.jsx). */
const DRAWN = ['KNOCKOUT', 'CYCLIC', 'STAIRCASE', 'TABULAR'];
const MINUTES = { learn: 3, words: 2, sheet: 4, mixed: 3, case: 5, traps: 3, spot: 3, facts: 2, slips: 3, recap: 3 };

/** "C01-C05" → ["L1-C01", …] */
const cardIds = (range) => {
  if (!range) return [];
  const [a, b = a] = range.split('-').map((x) => Number(x.slice(1)));
  return Array.from({ length: b - a + 1 }, (_, i) => `L1-C${String(a + i).padStart(2, '0')}`);
};

/** Cards that share a picture sit together when a chapter has no plan of its own. */
function plainPlan(data) {
  const groups = new Map();
  Object.values(data.cards).forEach((c) => groups.set(c.visual_ref, [...(groups.get(c.visual_ref) || []), c]));
  return [...groups.values()].flatMap((g) => chunk(g, 4)).map((g) => ({
    id: g[0].id, stage: 'The ideas', title: g.length === 1 ? g[0].board_heading : `${g[0].board_heading} and ${g.length - 1} more`,
    sub: 'See it, then say it the way the board wants.', own: g, table: data.visuals[g[0].visual_ref]?.spec?.columns ? g[0].visual_ref : undefined, ask: g.length > 1 ? 'moments' : null,
  }));
}

function levelSteps(data, n) {
  const l = data.levels[n];
  const steps = [];
  const add = (stage, id, kind, title, subtitle, payload, minutes) =>
    steps.push({ id: `L${n}-${id}`, kind, title, subtitle, payload, short: shortLabel(title, 34), levelNum: n, stageId: `L${n}-${stage}`, stage, minutes: minutes || MINUTES[kind] });

  if (n === 1) {
    const plan = data.extra.learn?.length ? data.extra.learn : plainPlan(data);
    const words = (cards) => [...new Set(cards.flatMap((c) => c.kw_refs || []))].filter((id) => !data.extra.skipWords?.includes(id)).map((id) => data.words[id]).filter(Boolean);
    let seen = [];
    plan.forEach((p, i) => {
      const cards = p.own || (p.cardRefs || cardIds(p.cards)).map((id) => data.cards[id]).filter(Boolean);
      add(p.stage, p.id, 'learn', p.title, p.sub, { ...p, cards });
      seen = [...new Set([...seen, ...words(cards)])]; // two cards can share a word
      if (plan[i + 1]?.stage !== p.stage && seen.length > 2) {
        add(p.stage, `words-${i}`, 'words', data.extra.wordsBy ? 'Read the meaning, name the idea' : 'Hear the clue, name the idea', data.extra.wordsBy ? 'If you can go from meaning to name, the one-mark questions are yours.' : 'Board questions hide these words. Spot them and you know the answer.', { words: seen });
        seen = [];
      }
    });
  }

  if (n === 2) {
    const sheet = (x, lines) => ({ id: x.id, marks: x.marks, ask: x.question_trigger || x.prompt, visual: x.visual_ref, picture: data.extra.pictures?.[x.id], lines });
    (l.worked_numericals_and_fixtures || []).forEach((w) =>
      add(data.extra.workedStage || 'Worked answers', w.id, 'sheet', w.prompt.replace(/\s*\((?=Textbook|2026|\d{4}).*\)\.?$/, '').replace(/\.$/, ''), `${w.marks} marks. Write one line at a time, exactly as you would in the exam.`,
        { ...sheet(w, w.steps.map((s) => ({ ink: s.board_line, marks: marksIn(s.step_mark), why: s.move_trigger, bleed: s.mark_bleed }))), source: /\(([^)]*(?:Textbook|\d{4})[^)]*)\)/.exec(w.prompt)?.[1] }, w.marks > 3 ? 6 : 3));
    (l.rubric_playbooks || []).forEach((r) =>
      add('Theory answers', r.id, 'sheet', data.extra.titles?.[r.id] || r.question_trigger, `${r.marks} marks. Headings first: that is where the examiner looks.`,
        { ...sheet(r, r.mandatory_headings.map((h) => ({ head: h.heading, ink: h.bullet_points, marks: marksIn(h.marks_split), words: data.extra.wordsBy ? undefined : h.kw_refs }))), plan: true }));
    chunk(l.confusion_killers || [], 3).forEach((g, i) => add('Easily mixed up', `mixed-${i}`, 'mixed', `Which one is it? Set ${i + 1}`, g.map((c) => c.title.replace(/\s*\(.*\)$/, '')).join('. '), g));
    (l.case_studies || []).forEach((c) => add('Case studies', c.id, 'case', (data.extra.titles?.[c.id] || c.title || 'Read the case').replace(/\s*\(.*\)$/, ''), `${c.marks} marks in ${c.sub_questions.length} short parts.`, { ...c, picture: data.extra.pictures?.[c.id] }));
  }

  if (n === 3) {
    chunk(l.mcq_ar_landmines || [], 4).forEach((g, i) => add('One-mark traps', `traps-${i}`, 'traps', `Four traps, set ${i + 1}`, 'Most students lose these by reading too fast.', g));
    // a picture question needs its picture: until one is drawn, the question waits
    const drills = (l.picture_id_drills || []).filter((d) => data.extra.spot || data.pics[d.visual_ref] || DRAWN.includes(data.visuals[d.visual_ref]?.spec?.mode));
    if (drills.length) add('One-mark traps', 'spot', 'spot', data.extra.spot?.title || (data.pics[drills[0].visual_ref] ? 'Name the picture' : 'Name the fixture'), 'A picture, no title. One look should be enough.', drills);
    if (l.exact_numbers_and_dates?.length) add('Before the exam', 'facts', 'facts', 'Numbers to know by heart', 'Say it aloud, then turn the card.', l.exact_numbers_and_dates);
    if (l.mark_bleed_audit?.length) add('Before the exam', 'slips', 'slips', 'Where marks leak away', 'Tick each fix once it feels automatic.', l.mark_bleed_audit);
    if (l.ten_minute_revision_strip?.length) add('Before the exam', 'recap', 'recap', 'The whole chapter in ten minutes', 'Read this one the night before.', l.ten_minute_revision_strip);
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

const key = (chapterId) => `lumina-pe-progress-${chapterId}`;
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
