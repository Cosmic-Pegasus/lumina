/**
 * Chemistry chapter file (schema 3.0-chem, 3.1-chem-inorg or 3.0-chem-org) → one calm path.
 * Batches are merged level by level, then turned into small steps grouped in stages.
 */
import { cleanTitle, plainText, segments, splitNamed } from './chemText';
import { INORGANIC_COPY, inorganicLinks, inorganicSteps, isInorganic, tidyDeep } from './chemInorganic';
import { ORGANIC_COPY, isOrganic, organicExtras, organicSteps, tidyOrganicDeep } from './chemOrganic';

const LEVEL_KEYS = ['level_1_weak', 'level_2_moderate', 'level_3_topper'];
const PART_RE = /_part_\d+$/;

export const TIERS = ['weak', 'moderate', 'topper'];
export const TIER_COPY = {
  weak: { name: 'Foundation', promise: 'The laws, formulas and graphs the paper asks most. Enough for a safe pass.' },
  moderate: { name: 'Board-ready', promise: 'Choose the right formula, answer “give reason” and solve case studies.' },
  topper: { name: 'Topper', promise: 'The traps, hidden NCERT lines and twists that decide the last few marks.' },
};

function isChemistryLesson(content) {
  return (
    Array.isArray(content) &&
    content.some((b) => /chem/i.test(b?.batch_meta?.schema_version || b?.meta?.schema_version || '') || Boolean(b?.level_1_weak?.reaction_and_law_cards_part_1 || b?.level_1_weak?.reaction_and_law_cards)) &&
    content.some((b) => LEVEL_KEYS.some((k) => b?.[k]))
  );
}

export function normalizeChemistry(content, chapterId) {
  if (!isChemistryLesson(content)) return null;
  const inorganic = content.some((b) => isInorganic(b?.batch_meta) || isInorganic(b?.meta));
  const organic = content.some((b) => isOrganic(b?.batch_meta) || isOrganic(b?.meta));
  let extras = null;
  if (inorganic) content = tidyDeep(content);
  if (organic) {
    extras = organicExtras(content, content.find((b) => b?.meta)?.meta || {});
    content = tidyOrganicDeep(content, Object.fromEntries(Object.values(extras.mols).map((m) => [m.id, m.name])));
  }
  let meta = {};
  let quick = null;
  const levels = { 1: null, 2: null, 3: null };
  content.forEach((b) => {
    if (b?.meta) meta = { ...meta, ...b.meta };
    if (b?.quick_revision) quick = { ...quick, ...b.quick_revision };
    LEVEL_KEYS.forEach((key, i) => {
      if (!b?.[key]) return;
      const level = (levels[i + 1] ||= {});
      Object.entries(b[key]).forEach(([k, v]) => {
        const name = k.replace(PART_RE, '');
        if (Array.isArray(v)) level[name] = [...(level[name] || []), ...v];
        else if (v && typeof v === 'object') level[name] = { ...level[name], ...v };
        else level[name] ??= v;
      });
    });
  });

  // Lookup tables. Graphs stay per level: Level 2 redraws GRF04/05 with its own numbers.
  const formulas = {};
  const titles = {};
  const graphs = { 1: {}, 2: {}, 3: {} };
  [1, 2, 3].forEach((n) => {
    const l = levels[n];
    if (!l) return;
    [...(l.survival_formula_card || []), ...(l.formula_cards || [])].forEach((f) => {
      formulas[f.id] = f;
      titles[f.id] = f.title;
    });
    [...(l.reaction_and_law_cards || []), ...(l.derivations || [])].forEach((x) => (titles[x.id] = x.title));
    (l.graphs || []).forEach((g) => (graphs[n][g.id] = g));
    if (inorganic) Object.assign(formulas, inorganicLinks(l));
  });

  const branch = organic ? 'organic' : inorganic ? 'inorganic' : 'physical';
  const copy = organic ? ORGANIC_COPY : chapterId === 'd-and-f-block' ? INORGANIC_COPY : null;
  const tiers = Object.fromEntries(TIERS.map((id) => [id, { ...TIER_COPY[id], ...(copy && { promise: copy[id] }) }]));
  const data = { chapterId, branch, tiers, meta, levels, quick, formulas, titles, graphs, ...extras };
  data.stepsByLevel = { 1: levelSteps(data, 1), 2: levelSteps(data, 2), 3: levelSteps(data, 3) };
  return data;
}

/** A graph as this level draws it, else as an earlier level did. */
export function findGraph(data, id, level = 1) {
  for (let n = level; n >= 1; n -= 1) if (data.graphs[n]?.[id]) return data.graphs[n][id];
  return data.graphs[2]?.[id] || data.graphs[3]?.[id] || null;
}

/* ── Steps ────────────────────────────────────────────────────────────── */

const MINUTES = {
  strip: 3, definitions: 3, law: 2, formulas: 4, decoder: 4, derivation: 4, graph: 2, diagram: 2, example: 4,
  decision: 3, reasons: 3, case: 5, trap: 3, hidden: 3, ranking: 3, conversion: 3, recap: 2,
  cheatstrip: 4, meanings: 3, table: 4, rule: 3, why: 3, fork: 3, reaction: 3, clue: 4, nugget: 3, twist: 4, compare: 3,
  orgstrip: 4, names: 3, reagents: 4, named: 3, mechanism: 6, energy: 3, web: 5, test: 3, reason: 3, orgclue: 4, route: 3,
  orgcase: 5, orgtrap: 3, orghidden: 4, unknown: 5, orgcompare: 3, orgexample: 4, orgrecap: 2,
};

const FREQ = { HIGH: 'asked almost every year', MEDIUM: 'asked often' };

export function chunk(list = [], max = 2) {
  const n = Math.ceil(list.length / max);
  const out = [];
  let i = 0;
  for (let g = 0; g < n; g += 1) {
    const size = Math.ceil((list.length - i) / (n - g));
    out.push(list.slice(i, i + size));
    i += size;
  }
  return out;
}

/** Cut a title to about n characters without ever cutting through a symbol. */
export function shortLabel(title, n = 32) {
  const clean = cleanTitle(title).replace(/\s*\([^()$]{9,}\)\s*$/, '');
  if (plainText(clean).length <= n) return clean;
  let used = 0;
  let out = '';
  for (const s of segments(clean)) {
    if (s.type === 'math') {
      out += `$${s.value}$`;
      used += plainText(`$${s.value}$`).length;
    } else {
      for (const w of s.value.split(/(?<=\s)/)) {
        if (used + w.trimEnd().length > n) return `${out.replace(/(?:\s|[,&(:;–-]|\b(?:and|of|the|for|from|with|to|vs|in)\s*$)+$/i, '')}…`;
        out += w;
        used += w.length;
      }
    }
  }
  return out;
}

const pair = (titles) => titles.map((t) => cleanTitle(t).replace(/\s*\((?:RLVP|w\/w, V\/V, w\/V|Gas Solubility in Liquids)\)$/, '')).join(' and ');

function levelSteps(data, n) {
  const l = data.levels[n];
  if (!l) return [];
  const steps = [];
  const add = (stage, id, kind, title, subtitle, payload, short) =>
    steps.push({
      id: `L${n}-${id}`,
      kind,
      title,
      subtitle,
      payload,
      short: shortLabel(short || title),
      levelNum: n,
      stageId: `L${n}-${stage}`,
      stage,
      minutes: MINUTES[kind] || 2,
    });

  if (data.branch === 'inorganic') {
    inorganicSteps({ data, l, n, add, chunk });
    return steps;
  }
  if (data.branch === 'organic') {
    organicSteps({ data, l, n, add, chunk });
    return steps;
  }

  if (l.log_unit_survival_strip)
    add('Warm-up', 'strip', 'strip', 'Units and constants', 'Most lost marks in this chapter start with a wrong unit. Settle these first.', l.log_unit_survival_strip);

  chunk(l.must_know_definitions, 3).forEach((group, i, all) =>
    add('Definitions', `defs-${i + 1}`, 'definitions', all.length > 1 ? `Must-know definitions, part ${i + 1}` : 'Must-know definitions', 'One-mark lines. Learn them word for word.', group, group.map((d) => d.term.replace(/\s*\(.*?\)/g, '')).join(', '))
  );

  (l.reaction_and_law_cards || []).forEach((c) =>
    add('Laws and ideas', `law-${c.id}`, 'law', c.title, FREQ[c.pyq_freq] ? `${c.cbse_marks ? `${c.cbse_marks} marks, ` : ''}${FREQ[c.pyq_freq]}.` : 'Read once for understanding, once for the exam line.', c)
  );

  const formulas = l.survival_formula_card || l.formula_cards || [];
  chunk(formulas, 2).forEach((group, i) =>
    add('Formulas', `formulas-${group.map((f) => f.id).join('-') || i}`, 'formulas', pair(group.map((f) => f.title)), 'Say what each symbol means before you move on.', group, group.map((f) => shortLabel(f.title, 24).replace(/…$/, '')).join(', '))
  );

  chunk(l.question_decoder, 3).forEach((group, i, all) =>
    add('Decode the question', `decoder-${i + 1}`, 'decoder', all.length > 1 ? `Read the clue, part ${i + 1}` : 'Read the clue', 'Spot the wording and you already know your first move.', group, `Clues, part ${i + 1}`)
  );
  (l.formula_decision_tree || []).forEach((d) =>
    add('Which formula?', `decision-${d.id}`, 'decision', d.situation_title, 'Match the wording of the question, then pick.', d)
  );
  chunk(l.give_reason_pairs, 2).forEach((group, i, all) =>
    add('Give reasons', `reasons-${i + 1}`, 'reasons', all.length > 1 ? `“Give reason” answers, set ${i + 1}` : '“Give reason” answers', 'Think of your answer first. Then check it against the board points.', group, plainText(group[0].question).replace(/^Why (?:are|is|do|does|has|have)\s+/i, ''))
  );
  (l.derivations || []).forEach((d) =>
    add('Derivations', `deriv-${d.id}`, 'derivation', d.title, `${d.cbse_marks} marks${FREQ[d.pyq_freq] ? `, ${FREQ[d.pyq_freq]}` : ''}. One line at a time.`, d)
  );
  (l.graphs || []).forEach((g) => {
    const again = n > 1 && Boolean(data.graphs[1]?.[g.id]);
    add('Graphs', `graph-${g.id}`, 'graph', g.title, again ? 'You met this shape in Level 1. Sketch it from memory, then compare.' : 'Look at the shape first. Then read what it tells you.', { graph: g, again }, g.title.replace(/ from Raoult's Law/, ''));
  });
  (l.diagram_refs || []).forEach((d) =>
    add('Diagrams to draw', `diagram-${d.id}`, 'diagram', cleanTitle(d.title).replace(/\s*\(NCERT Fig[^)]*\)/, ''), /NCERT Fig[^)]*/.exec(d.title)?.[0] ? `${/NCERT Fig[^)]*/.exec(d.title)[0]}. Copy it once by hand.` : 'Copy it once by hand.', d)
  );
  (l.case_study_blueprints || []).forEach((c) =>
    add('Case studies', `case-${c.id}`, 'case', cleanTitle(c.theme_title), 'A 4-mark case study, one part at a time.', c)
  );

  (l.stoichiometry_and_sign_landmines || []).forEach((x) =>
    add('Traps', `trap-${x.id}`, 'trap', x.title, 'A small slip that costs even strong students marks.', x)
  );
  chunk(l.hidden_ncert_goldmines, 2).forEach((group, i, all) =>
    add('Hidden NCERT lines', `hidden-${i + 1}`, 'hidden', all.length > 1 ? `Hidden NCERT lines, part ${i + 1}` : 'Hidden NCERT lines', 'Quiet lines in the textbook that the paper loves.', group)
  );
  chunk(l.ranking_and_scaling_twists, 2).forEach((group, i, all) =>
    add('Rank and scale', `ranking-${i + 1}`, 'ranking', all.length > 1 ? `Rank and scale, part ${i + 1}` : 'Rank and scale', 'Guess first, then check the working.', group)
  );
  (l.graph_conversions || []).forEach((g) =>
    add('Changing graphs', `conv-${g.id}`, 'conversion', g.conversion_title, 'Watch what moves and what stays put.', g)
  );
  (l.worked_examples || []).forEach((e) =>
    add(n === 1 ? 'Worked examples' : 'Board numericals', `ex-${e.id}`, 'example', e.title, 'Try it on paper first. Then check line by line.', e)
  );

  if (n === 3 && data.quick) {
    const q = data.quick;
    if (q.top_5_formulas?.length) add('Night before the exam', 'recap-formulas', 'recap', 'Five formulas to carry in', 'If you revise one page tonight, make it this one.', { items: q.top_5_formulas, mode: 'formula' }, 'Five formulas');
    if (q.top_3_laws_or_derivations?.length) add('Night before the exam', 'recap-laws', 'recap', 'Three ideas most likely to come', 'Say each one aloud before you tap ahead.', { items: q.top_3_laws_or_derivations, mode: 'law' }, 'Three likely ideas');
    if (q.top_5_examiner_traps?.length) add('Night before the exam', 'recap-traps', 'recap', 'Where examiners cut marks', 'Read these once more before you walk in.', { items: q.top_5_examiner_traps, mode: 'trap' }, 'Examiner traps');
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

export const minutesLeft = (steps, done = []) => steps.reduce((t, s) => (done.includes(s.id) ? t : t + s.minutes), 0);

/** "F16 & F17: text" → { title: "…", text } using the chapter's own card titles. */
export function resolveRecap(raw, titles) {
  const m = /^((?:[A-Z]\d{2})(?:\s*&\s*[A-Z]\d{2})*):\s*([\s\S]+)$/.exec(raw);
  if (!m) return { title: splitNamed(raw).name, text: raw };
  const names = m[1].split(/\s*&\s*/).map((id) => titles[id]).filter(Boolean);
  return { title: names.map((t) => cleanTitle(t)).join(', and '), text: m[2] };
}

/* ── Progress ─────────────────────────────────────────────────────────── */

const key = (chapterId) => `lumina-chem-progress-${chapterId}`;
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
