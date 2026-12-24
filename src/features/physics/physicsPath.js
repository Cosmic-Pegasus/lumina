/**
 * Turns the Physics schema (level_1_weak / level_2_moderate / level_3_topper / quick_revision)
 * into the calm guided path: levels → short stages → one small step at a time.
 * Each tier's path includes the levels before it, exactly like the English study path.
 */

import { tidyPhysics } from './PhysicsBits';
import { mergePhysicsBatches } from './physicsSchema';
import { plainLabel } from './mathText';

export const PHYSICS_TIER_ORDER = ['weak', 'moderate', 'topper'];

export const PHYSICS_TIER_COPY = {
  weak: {
    name: 'Foundation',
    promise: 'Must-know definitions, the core formulas, five derivations and the key graphs. Enough for a safe pass.',
  },
  moderate: {
    name: 'Board-ready',
    promise: 'Pick the right formula every time, write “give reason” answers and solve 4-mark case studies.',
  },
  topper: {
    name: 'Topper',
    promise: 'Sign traps, hidden NCERT lines, ratio twists and graph conversions, for the last few marks.',
  },
};

const FREQ = { HIGH: 'asked almost every year', MEDIUM: 'asked often', LOW: 'asked now and then' };

const MINUTES = {
  strip: 2,
  decoder: 3,
  definitions: 3,
  concept: 2,
  formulas: 3,
  derivation: 5,
  graph: 2,
  diagrams: 2,
  example: 4,
  decision: 3,
  reasons: 3,
  case: 4,
  landmine: 2,
  goldmine: 3,
  scaling: 3,
  conversion: 3,
  recapFormulas: 2,
  recapDerivations: 2,
  recapTraps: 2,
};

function joinTitles(titles) {
  if (titles.length <= 1) return titles[0] || 'Formulas';
  const full = `${titles.slice(0, -1).join(', ')} and ${titles[titles.length - 1]}`;
  return full.length <= 60 ? full : `${titles[0]}, and ${titles.length - 1} more`;
}

export function shorten(str, n = 40) {
  const s = plainLabel(str);
  if (s.length <= n) return s;
  let cut = s.slice(0, n);
  const sp = cut.lastIndexOf(' ');
  cut = sp > n * 0.6 ? cut.slice(0, sp) : cut;
  // Never end inside a $…$ formula: either finish it or drop it
  if ((cut.match(/\$/g) || []).length % 2 === 1) {
    const close = s.indexOf('$', cut.length);
    cut = close >= 0 && close < n + 30 ? s.slice(0, close + 1) : cut.slice(0, cut.lastIndexOf('$'));
  }
  return `${cut.replace(/[\s,;:(–-]+$/, '')}…`;
}

/** Splits a list into near-equal groups of at most `max` items. */
function evenChunks(list, max = 3) {
  const arr = Array.isArray(list) ? list.filter(Boolean) : [];
  if (!arr.length) return [];
  const groups = Math.ceil(arr.length / max);
  const base = Math.floor(arr.length / groups);
  let extra = arr.length % groups;
  const out = [];
  let i = 0;
  for (let g = 0; g < groups; g += 1) {
    const size = base + (extra > 0 ? 1 : 0);
    if (extra > 0) extra -= 1;
    out.push(arr.slice(i, i + size));
    i += size;
  }
  return out;
}

export function normalizePhysicsCalm(rawContent, chapterId) {
  const merged = mergePhysicsBatches(rawContent, chapterId);
  if (!merged) return null;
  const { meta, levels, quickRevision: qr, microSvgs } = merged;
  const l1 = levels[1];
  const l2 = levels[2];
  const l3 = levels[3];

  const formulaMap = {};
  [l1?.survival_formula_card, l2?.formula_cards, l3?.formula_cards].forEach((list, i) =>
    (list || []).forEach((f) => {
      if (f?.id) formulaMap[f.id] = { ...f, levelNum: i + 1 };
    })
  );
  const exampleMap = {};
  const derivationMap = {};
  const graphMap = {};
  [l1, l2, l3].forEach((l) => {
    (l?.worked_examples || []).forEach((ex) => ex?.id && (exampleMap[ex.id] = ex));
    (l?.derivations || []).forEach((d) => d?.id && (derivationMap[d.id] = d));
    (l?.graphs || []).forEach((g) => g?.id && (graphMap[g.id] = g));
  });

  return { chapterId, meta, l1, l2, l3, qr, microSvgs, formulaMap, exampleMap, derivationMap, graphMap };
}

function levelHasContent(data, lvl) {
  return Boolean(lvl === 1 ? data?.l1 : lvl === 2 ? data?.l2 : data?.l3);
}

export function availableLevels(data) {
  return [1, 2, 3].filter((l) => levelHasContent(data, l));
}

/** Raw (un-indexed) steps for one level, grouped into stages. */
function stepsForLevel(data, lvl) {
  const out = [];
  const add = (stage, step) => {
    out.push({
      ...step,
      friendlyTitle: tidyPhysics(step.friendlyTitle),
      shortTitle: tidyPhysics(step.shortTitle),
      levelNum: lvl,
      stageId: `L${lvl}-${stage}`,
      stageLabel: `Level ${lvl} · ${stage}`,
      minutes: MINUTES[step.kind] || 2,
    });
  };

  const formulaSets = (list, stage) => {
    const groups = evenChunks(list, 3);
    groups.forEach((group, gi) => {
      const titles = group.map((f) => f.show_first?.name || f.title).filter(Boolean);
      add(stage, {
        id: `L${lvl}-formulas-${gi + 1}`,
        kind: 'formulas',
        friendlyTitle: joinTitles(titles),
        shortTitle: shorten(titles[0], 30) + (titles.length > 1 ? ` +${titles.length - 1}` : ''),
        subtitle: group.every((f) => f.show_first) ? 'A real question first. Then the rule behind it.' : 'Read each one slowly. Say what every symbol means before moving on.',
        payload: { formulas: group },
      });
    });
  };

  const diagramSets = (list, stage) => {
    const groups = evenChunks(list, 3);
    groups.forEach((group, gi) =>
      add(stage, {
        id: `L${lvl}-diagrams-${gi + 1}`,
        kind: 'diagrams',
        friendlyTitle: groups.length > 1 ? `Diagrams to draw, part ${gi + 1}` : 'Diagrams to draw',
        shortTitle: shorten(group[0]?.title, 30),
        subtitle: 'How the examiner wants each figure drawn and labelled.',
        payload: { diagrams: group },
      })
    );
  };

  const graphs = (list, stage) =>
    (list || []).forEach((g, i) =>
      add(stage, {
        id: `L${lvl}-graph-${g.id || i}`,
        kind: 'graph',
        friendlyTitle: g.show_first?.name || g.title,
        shortTitle: shorten(g.show_first?.name || g.title, 34),
        subtitle: 'Look at the shape first. Then read what it tells you.',
        payload: { graph: g },
      })
    );

  const derivations = (list, stage) =>
    (list || []).forEach((d, i) =>
      add(stage, {
        id: `L${lvl}-deriv-${d.id || i}`,
        kind: 'derivation',
        friendlyTitle: d.show_first?.name || d.title,
        shortTitle: shorten(d.show_first?.name || d.title, 34),
        subtitle: `${d.cbse_marks || 3} marks${FREQ[String(d.pyq_freq || '').toUpperCase()] ? `, ${FREQ[String(d.pyq_freq).toUpperCase()]}` : ''}. One line at a time.`,
        payload: { derivation: d },
      })
    );

  const examples = (list, stage) =>
    (list || []).forEach((ex, i) =>
      add(stage, {
        id: `L${lvl}-ex-${ex.id || i}`,
        kind: 'example',
        friendlyTitle: ex.show_first?.name || ex.title,
        shortTitle: shorten(ex.show_first?.name || ex.title, 34),
        subtitle: 'Try it on paper first. Then walk through the solution line by line.',
        payload: { example: ex },
      })
    );

  const concepts = (list, stage) =>
    (list || []).forEach((c, i) =>
      add(stage, {
        id: `L${lvl}-concept-${c.id || i}`,
        kind: 'concept',
        friendlyTitle: c.heading,
        shortTitle: shorten(c.heading, 34),
        subtitle: 'In plain words first, then the line the board wants.',
        payload: { concept: c },
      })
    );

  if (lvl === 1 && data.l1) {
    const l1 = data.l1;
    if (l1.unit_math_survival_strip) {
      add('Warm-up', {
        id: 'L1-strip',
        kind: 'strip',
        friendlyTitle: 'Units and constants',
        shortTitle: 'Units and constants',
        subtitle: 'A quick check before any formula. Most lost marks start with a wrong unit.',
        payload: { strip: l1.unit_math_survival_strip },
      });
    }
    evenChunks(l1.must_know_definitions, 3).forEach((group, gi, all) =>
      add('Definitions', {
        id: `L1-defs-${gi + 1}`,
        kind: 'definitions',
        friendlyTitle: all.length > 1 ? `Must-know definitions, part ${gi + 1}` : 'Must-know definitions',
        shortTitle: shorten(group.map((d) => d.term).join(', '), 34),
        subtitle: 'One-mark lines. Learn them word for word, then check one number.',
        payload: { definitions: group },
      })
    );
    const cues = l1.question_decoder || [];
    const cueGroups = evenChunks(cues, 3);
    cueGroups.forEach((group, gi) =>
      add('Decode the question', {
        id: cueGroups.length > 1 ? `L1-decoder-${gi + 1}` : 'L1-decoder',
        kind: 'decoder',
        friendlyTitle: cueGroups.length > 1 ? `Decode the question, part ${gi + 1}` : 'Decode the question',
        shortTitle: shorten(group[0]?.when_question_says, 34),
        subtitle: 'Spot the cue in the question and you already know your first moves.',
        payload: { cues: group },
      })
    );
    concepts(l1.concepts, 'Core ideas');
    formulaSets(l1.survival_formula_card, 'Formulas');
    derivations(l1.derivations, 'Derivations');
    graphs(l1.graphs, 'Graphs and diagrams');
    diagramSets(l1.diagram_refs, 'Graphs and diagrams');
    examples(l1.worked_examples, 'Worked examples');
  }

  if (lvl === 2 && data.l2) {
    const l2 = data.l2;
    concepts(l2.concepts, 'Deeper ideas');
    formulaSets(l2.formula_cards, 'More formulas');
    (l2.formula_decision_tree || []).forEach((item, i) =>
      add('Which formula?', {
        id: `L2-decision-${item.id || i}`,
        kind: 'decision',
        friendlyTitle: item.show_first?.name || item.situation_title,
        shortTitle: shorten(item.show_first?.name || item.situation_title, 34),
        subtitle: 'Match the exact wording of the question, then pick.',
        payload: { decision: item },
      })
    );
    evenChunks(l2.give_reason_pairs, 2).forEach((group, gi, all) =>
      add('Give reasons', {
        id: `L2-reasons-${gi + 1}`,
        kind: 'reasons',
        friendlyTitle: all.length > 1 ? `“Give reason” answers, set ${gi + 1}` : '“Give reason” answers',
        shortTitle: shorten(group[0]?.question, 34),
        subtitle: 'Think of your answer first. Then see the simple why and the board points.',
        payload: { pairs: group },
      })
    );
    derivations(l2.derivations, 'Derivations');
    graphs(l2.graphs, 'Graphs and diagrams');
    diagramSets(l2.diagram_refs, 'Graphs and diagrams');
    (l2.case_study_blueprints || []).forEach((cs, i) =>
      add('Case studies', {
        id: `L2-case-${cs.id || i}`,
        kind: 'case',
        friendlyTitle: cs.show_first?.name || cs.theme_title,
        shortTitle: shorten(cs.show_first?.name || cs.theme_title, 34),
        subtitle: 'A 4-mark case study, solved one part at a time.',
        payload: { caseStudy: cs },
      })
    );
    examples(l2.worked_examples, 'Board numericals');
  }

  if (lvl === 3 && data.l3) {
    const l3 = data.l3;
    (l3.sign_convention_landmines || []).forEach((lm, i) =>
      add('Sign traps', {
        id: `L3-landmine-${lm.id || i}`,
        kind: 'landmine',
        friendlyTitle: lm.show_first?.name || lm.title,
        shortTitle: shorten(lm.show_first?.name || lm.title, 34),
        subtitle: 'A small slip that costs even good students marks.',
        payload: { landmine: lm },
      })
    );
    evenChunks(l3.hidden_ncert_goldmines, 3).forEach((group, gi, all) =>
      add('Hidden NCERT lines', {
        id: `L3-gold-${gi + 1}`,
        kind: 'goldmine',
        friendlyTitle: all.length > 1 ? `Hidden NCERT lines, part ${gi + 1}` : 'Hidden NCERT lines',
        shortTitle: shorten(group[0]?.source_location, 34),
        subtitle: 'Small lines in the textbook that the paper loves to ask.',
        payload: { goldmines: group },
      })
    );
    evenChunks(l3.parameter_scaling_twists, 3).forEach((group, gi, all) =>
      add('Ratio twists', {
        id: `L3-scaling-${gi + 1}`,
        kind: 'scaling',
        friendlyTitle: all.length > 1 ? `What if it doubles? Part ${gi + 1}` : 'What if it doubles?',
        shortTitle: shorten(group[0]?.twist_question, 34),
        subtitle: 'Guess the factor first, then check the working.',
        payload: { twists: group },
      })
    );
    (l3.graph_conversions || []).forEach((gc, i) =>
      add('Graph conversions', {
        id: `L3-conv-${gc.id || i}`,
        kind: 'conversion',
        friendlyTitle: gc.show_first?.name || gc.conversion_title,
        shortTitle: shorten(gc.show_first?.name || gc.conversion_title, 34),
        subtitle: 'Same physics, a different axis. Watch the curve straighten out.',
        payload: { conversion: gc },
      })
    );
    formulaSets(l3.formula_cards, 'Topper formulas');
    derivations(l3.derivations, 'Topper derivations');
    graphs(l3.graphs, 'Graphs and diagrams');
    diagramSets(l3.diagram_refs, 'Graphs and diagrams');
    examples(l3.worked_examples, 'Topper numericals');

    const qr = data.qr;
    if (qr?.top_5_formulas?.length) {
      add('Exam-eve recap', {
        id: 'L3-recap-formulas',
        kind: 'recapFormulas',
        friendlyTitle: `The ${qr.top_5_formulas.length} formulas to carry in`,
        shortTitle: 'Top formulas',
        subtitle: 'If you only revise one page the night before, make it this.',
        payload: { items: qr.top_5_formulas },
      });
    }
    if (qr?.top_3_derivations?.length) {
      add('Exam-eve recap', {
        id: 'L3-recap-derivations',
        kind: 'recapDerivations',
        friendlyTitle: `The ${qr.top_3_derivations.length} derivations most likely to come`,
        shortTitle: 'Top derivations',
        subtitle: 'Remember just the first move. The rest follows.',
        payload: { items: qr.top_3_derivations },
      });
    }
    if (qr?.top_5_examiner_traps?.length) {
      add('Exam-eve recap', {
        id: 'L3-recap-traps',
        kind: 'recapTraps',
        friendlyTitle: 'Where examiners cut marks',
        shortTitle: 'Examiner traps',
        subtitle: 'Read these once more before you walk in.',
        payload: { items: qr.top_5_examiner_traps },
      });
    }
  }

  return out;
}

/** The calm path for a tier: all steps of levels 1..tier, grouped into stages. */
export function buildPhysicsPath(data, tierId = 'weak') {
  const tierLevel = PHYSICS_TIER_ORDER.indexOf(tierId) + 1 || 1;
  const raw = [];
  for (let lvl = 1; lvl <= tierLevel; lvl += 1) raw.push(...stepsForLevel(data, lvl));
  const stages = [];
  const map = new Map();
  const steps = raw.map((s, index) => {
    const step = { ...s, index };
    if (!map.has(step.stageId)) {
      const stage = { id: step.stageId, levelNum: step.levelNum, label: step.stageLabel, steps: [] };
      map.set(step.stageId, stage);
      stages.push(stage);
    }
    map.get(step.stageId).steps.push(step);
    return step;
  });
  return { steps, stages };
}

export function stepsOfLevel(data, lvl) {
  return stepsForLevel(data, lvl);
}

export function minutesLeftIn(steps, completedIds = []) {
  return steps.filter((s) => !completedIds.includes(s.id)).reduce((n, s) => n + (s.minutes || 2), 0);
}

/* ── Progress ─────────────────────────────────────────────────────────── */

const progressKey = (chapterId) => `lumina-phc-progress-${chapterId}`;

export function loadPhysicsProgress(chapterId) {
  try {
    const raw = localStorage.getItem(progressKey(chapterId));
    const parsed = raw ? JSON.parse(raw) : null;
    return {
      tier: parsed?.tier || null,
      stepIndex: parsed?.stepIndex || 0,
      completedIds: Array.isArray(parsed?.completedIds) ? parsed.completedIds : [],
      unlockedLevel: parsed?.unlockedLevel || 1,
    };
  } catch {
    return { tier: null, stepIndex: 0, completedIds: [], unlockedLevel: 1 };
  }
}

export function savePhysicsProgress(chapterId, progress) {
  try {
    localStorage.setItem(progressKey(chapterId), JSON.stringify(progress));
  } catch {
    // storage full or blocked; progress just won't persist
  }
}
