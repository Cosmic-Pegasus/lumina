/**
 * Inorganic chapters (schema 3.1-chem-inorg): typed formulas → real ones, then the study path.
 *
 * The file writes the same ion as "$\text{Fe}^{2+}$", "Fe²⁺" and "Fe2+". The first two already
 * print well. `tidyInorganic` turns the third, and other keyboard shorthand, into the second.
 */

const EL =
  '(?:He|Li|Be|Ne|Na|Mg|Al|Si|Cl|Ar|Ca|Sc|Ti|Cr|Mn|Fe|Co|Ni|Cu|Zn|Ga|Ge|As|Se|Br|Kr|Rb|Sr|Zr|Nb|Mo|Tc|Ru|Rh|Pd|Ag|Cd|In|Sn|Sb|Te|Xe|Cs|Ba|La|Ce|Pr|Nd|Pm|Sm|Eu|Gd|Tb|Dy|Ho|Er|Tm|Yb|Lu|Hf|Ta|Re|Os|Ir|Pt|Au|Hg|Tl|Pb|Th|Pa|Np|Pu|Am|Cm|Bk|Cf|Es|Fm|Md|No|Lr|Ln|An|[HBCNOFPSKVYIWUMX])';
const down = (s) => s.replace(/\d/g, (d) => '₀₁₂₃₄₅₆₇₈₉'[d]);
const up = (s) => s.replace(/[\d+-]/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻'['0123456789+-'.indexOf(c)]);

const ION = new RegExp(`(?<![A-Za-z\\\\_^{])(${EL})(\\d)([+-])(?![A-Za-z\\d])`, 'g');
const COUNT = '(?:[1-9]\\d?)?';
const GROUPED = `(?:${EL}${COUNT}|\\((?:${EL}${COUNT})+\\)${COUNT})`;
const FORMULA = new RegExp(`(?<![A-Za-z\\\\_^{\\d.])(\\[)?((?:${GROUPED})+)(\\])?(\\^?\\d?[+-](?=$|[\\s,.;:)/\\]]))?(?![A-Za-z\\d])`, 'g');

const KEEP_CAPS = /^(?:NCERT|CBSE|PYQ|PYQS|IUPAC|LMCT|SQP|MCQ|KOH|KCN|KNO|EDTA|PVC|III|VII|VIII|LHS|RHS|DDT|ROOR|ONO|COCH|HVZ|DNP|VBT|CFT|CFSE|PCC|DIBAL|EAS|RDS|SHE|EMF|TEMPO|MABXL|(?!ION$|NON$)[RXHCNOKIF]{3,})$/;
const BOLD = (s) => `\uE000${s}\uE001`;

function tidyPlain(text) {
  return text
    .replace(/^(WRONG|RIGHT):/, (_, w) => `${w[0]}${w.slice(1).toLowerCase()}:`)
    .replace(/highest -(?=Δ_?hyd)/g, 'most negative ')
    .replace(/ sole \+ve peak/g, ', the only positive value')
    .replace(/\bwide OS\b/gi, 'wide oxidation states')
    .replace(/(?<![\w*])\*([^*$\s][^*$]*)\*(?!\w)/g, '$1')
    .replace(/\s*<->\s*/g, ' ⇌ ')
    .replace(/\s*->\s*/g, ' → ')
    // energies and potentials
    .replace(/Δ_?a\s?H°/g, '$\\Delta_a H^\\circ$')
    .replace(/Δ_?hyd\s?H°/g, '$\\Delta_{\\text{hyd}} H^\\circ$')
    .replace(/Δ_?i\s?H(?:_?([1-3])|([₁₂₃]))?°?/g, (_, a, b) => `$\\Delta_i H${a || b ? `_${a || '₁₂₃'.indexOf(b) + 1}` : ''}^\\circ$`)
    .replace(/\bE_?0(?=[\s(=,.;:]|$)/g, 'E°')
    .replace(/\bIE([1-3])\b/g, (_, n) => `IE${down(n)}`)
    .replace(/\bn_(4s|3d)\b/g, '$n_{$1}$')
    .replace(/t[₂_]?\{?2?g\}?(?:\^?([36³⁶]))/g, (_, n) => `$t_{2g}^{${{ '³': 3, '⁶': 6 }[n] || n}}$`)
    .replace(/\bt[₂2]g\b/g, '$t_{2g}$')
    // configurations: 3d5 4s1, d10, 4f0
    .replace(/(?<![A-Za-z\d.])(\d?[spdf])\^?(\d{1,2})(?![A-Za-z\d%]|\.\d)/g, (_, o, n) => `${o}${up(n)}`)
    // ions and compounds
    .replace(ION, (_, el, n, sign) => `${el}${up(n + sign)}`)
    .replace(FORMULA, (m, open, body, close, charge) => {
      if (!/\d/.test(body) && !charge) return m;
      if (/^[A-Z]$/.test(body) && charge && !/^[HIFSO]$/.test(body)) return m;
      return `${open || ''}${down(body)}${close || ''}${charge ? up(charge.replace('^', '')) : ''}`;
    })
    .replace(/\be\^?-(?=[\s).,;/]|$)/g, 'e⁻')
    // a hyphen in front of a number is a minus sign
    .replace(/(^|[\s(=~≈,/])-(?=\d)(?![\d.]+M\))/g, '$1−')
    .replace(/\b[A-Z]{3,}\b(?![₀-₉])/g, (w) => (KEEP_CAPS.test(w) || w.includes('IE') ? w : BOLD(w)))
    .replace(/\uE000([^\uE001]*)\uE001/g, (_, s) => BOLD(/^[A-Z' ]+$/.test(s) && s.length > 1 && !KEEP_CAPS.test(s) ? s.toLowerCase() : s))
    .replace(/\b(DO|IS|OR)\b(?! \d)/g, (w) => w.toLowerCase())
    .replace(/\bOS\b/g, 'oxidation state')
    .replace(/ {2,}/g, ' ');
}

/** One string of prose. Anything already between $…$ is left alone. */
export function tidyInorganic(raw) {
  return String(raw ?? '')
    // bold that runs across a formula keeps its words, loses its stars
    .replace(/\*\*([\s\S]+?)\*\*/g, (_, s) => (s.includes('$') ? s : BOLD(s)))
    // marks written as maths: "$0.5\\,\\text{M}$" is half a mark, not half a mole
    .replace(/\$-?(\d(?:\.\d)?)(?:\\,)?\\text\{ ?M\}\$/g, (_, n) => ({ 0.5: '½ mark', 1: '1 mark' })[Number(n)] || `${n} marks`)
    .replace(/\$1\\text\{–\}2\\,\\text\{M\}\$/g, '1 or 2 mark')
    .replace(/(\$[^$]{60,}\$)\.$/, '$1') // no lone full stop after an equation on its own row
    // a long reaction inside a sentence may turn the line at its arrows
    .replace(/(\()?\$([^$]{60,})\$/g, (m, open, tex) => {
      const parts = tex.split(/(?=\\(?:rightarrow|xrightarrow))/);
      return parts.length > (open ? 1 : 2) ? `${open || ''}${parts.map((p) => `$${p.trim()}$`).join(' ')}` : m;
    })
    .split(/(\$[^$]+\$)/g)
    .map((part, i) => (i % 2 ? part : tidyPlain(part)))
    .join('')
    .replace(/(^|[.!?:]\s+)\uE000([a-z])/g, (_, a, c) => `${a}\uE000${c.toUpperCase()}`);
}

const MATHS_KEY = /(?:formula|equation|answer|result|step)_latex$|^(?:sym|given_extracted)$/;
const SKIP_KEY = /^(?:id|question_id|diagram_id|visual_refs?|step_visual_ref|linked_\w+|style|marker_type|render_mode|plot_type|pyq_freq|priority|math_js_expr|domain|chapter_id|schema_version)$/;

/** Every string a student will read, tidied once, when the chapter opens. */
export function tidyDeep(value, key = '') {
  if (typeof value === 'string') {
    if (SKIP_KEY.test(key)) return value;
    return MATHS_KEY.test(key) ? value.replace(/\bOS\b/g, 'oxidation state') : tidyInorganic(value);
  }
  if (Array.isArray(value)) return SKIP_KEY.test(key) ? value : value.map((v) => tidyDeep(v, key));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, tidyDeep(v, k)]));
  return value;
}

/* ── Chapter file → study path ────────────────────────────────────────── */

export const isInorganic = (meta) => /inorg/i.test(meta?.schema_version || '');

export const INORGANIC_COPY = {
  weak: 'The ion rules, colours, key reactions and top “give reason” answers. Enough for a safe pass.',
  moderate: 'Ionisation jumps, the f-block, the medium switch and case studies.',
  topper: 'Option B traps, hidden NCERT lines and the twists that decide the last few marks.',
};

/** "High-Yield … Trap", "… Router": filing words that mean nothing to a student. */
const plainTitle = (t) =>
  String(t)
    .replace(/^(?:High-Yield|Topper)\s+/i, '')
    .replace(/\(E0\)/g, '(E°)')
    .replace(/\s+(?:Rapid Contrast Table|Speed-Check|Switch Matrix|Anchor Equations|Anchor|Table|Trap|Router)(?=\s*\(|\s*$)/g, '')
    .replace(/\s+Pattern(?=[,)])/g, '')
    .replace(/\s+&\s+/g, ' and ')
    .trim();

/** A long closing bracket belongs under the title, not in it. */
export function splitTitle(raw) {
  const t = plainTitle(raw);
  const m = /^(.{12,}?)\s*\(([^()]*(?:\([^()]*\)[^()]*)*)\)$/.exec(t);
  if (!m || (m[2].length < 18 && !/^(?:NCERT|\d+ Steps)/.test(m[2]))) return [t, ''];
  const more = m[2].replace(/\b(?!Fig\b|Option\b)[A-Z][a-z]{2,}\b/g, (w) => w.toLowerCase());
  return [m[1], more.replace(/^(?:and|&)\s+/, '').replace(/^vs\s+/, 'compared with ').replace(/^[a-z]/, (c) => c.toUpperCase())];
}

const FREQ = { HIGH: 'asked almost every year', MEDIUM: 'asked often' };
const asked = (c) => [c.cbse_marks && `${c.cbse_marks} ${c.cbse_marks === 1 ? 'mark' : 'marks'}`, FREQ[c.pyq_freq]].filter(Boolean).join(', ');
const sentence = (...parts) => parts.filter(Boolean).map((p) => `${p[0].toUpperCase()}${p.slice(1).replace(/\.$/, '')}.`).join(' ');

export const isEquation = (latex) => /\\rightarrow|\\xrightarrow|\\rightleftharpoons/.test(latex || '');

/** Cards other steps link back to: rules, and reactions as their equations. */
export function inorganicLinks(level) {
  const cards = {};
  (level.rule_cards || []).forEach((f) => (cards[f.id] = { ...f, title: plainTitle(f.title) }));
  (level.reaction_and_algorithm_cards || []).forEach((r) => {
    const eqs = r.equations_or_steps.map((e) => e.balanced_equation_latex).filter(isEquation);
    if (eqs.length) cards[r.id] = { id: r.id, title: splitTitle(r.title)[0], exam_formula_latex: eqs.join(';\\quad ') };
  });
  return cards;
}

/** One level's steps. `add` and `chunk` come from chemPath, so both branches share ids and timing. */
export function inorganicSteps({ data, l, n, add, chunk }) {
  const card = (stage, kind, c, sub, prefix = kind) => {
    const [title, more] = splitTitle(c.title || c.theme_title || c.situation_title);
    add(stage, `${prefix}-${String(c.id).replace(/^CHEM12-CH\d+-/, '')}`, kind, title, sentence(more, sub), c);
  };

  if (l.survival_cheat_strip)
    add('Warm-up', 'strip', 'cheatstrip', 'Twelve lines that carry the chapter', 'Read them once now. By the end of this level each one will make sense.', l.survival_cheat_strip, 'Twelve key lines');
  chunk(l.must_know_definitions, 2).forEach((group, i, all) =>
    add('Definitions', `defs-${i + 1}`, 'meanings', `Must-know definitions, part ${i + 1} of ${all.length}`, 'First what it means, then the line to write.', group, group.map((d) => d.term.replace(/\s*\(.*?\)/g, '').replace(/^(\S+ and) .*$/, '$1 more').replace(/ and more$/, '')).join(', '))
  );
  (l.master_lookup_tables || []).forEach((t) => card('Tables to know', 'table', t, 'Read it, then hide it and test yourself'));
  (l.rule_cards || []).forEach((f) => card('Rules', 'rule', f, n > 1 && data.chapterId === 'd-and-f-block' ? 'The f-block version of a rule you already know' : 'Say what each symbol means before you move on'));
  [...(l.give_reason_chains || [])].forEach((g) => card('Give reasons', 'why', g, asked(g)));
  (l.decision_trees || []).forEach((d) => card('Which way?', 'fork', d, 'Match the wording of the question, then answer'));
  (l.reaction_and_algorithm_cards || []).forEach((r) => card('Reactions', 'reaction', r, asked(r)));
  (l.graphs || []).forEach((g) => card('Graphs', 'graph', g, 'Look at the shape first, then ask why it bends'));
  (l.diagram_refs || []).forEach((d) => card('Diagrams to draw', 'diagram', d, 'Copy it once by hand'));
  chunk(l.question_decoder, 2).forEach((group, i, all) =>
    add('Decode the question', `decoder-${i + 1}`, 'clue', `Read the clue, part ${i + 1} of ${all.length}`, 'Spot the wording and you already know your first move.', group, `Clues, part ${i + 1}`)
  );
  (l.case_study_blueprints || []).forEach((c) => card('Case studies', 'case', { ...c, theme_title: c.theme_title.replace(/\s*\(CBSE[^)]*\)/, '') }, `A ${/(\d)M\)/.exec(c.theme_title)?.[1] || 4}-mark case study, one part at a time`));
  (l.exam_landmines || []).forEach((x) => card('Traps', 'trap', x, 'A small slip that costs even strong students marks'));
  chunk(l.hidden_ncert_goldmines, 2).forEach((group, i, all) =>
    add('Hidden NCERT lines', `hidden-${i + 1}`, 'nugget', `Hidden NCERT lines, part ${i + 1} of ${all.length}`, 'Quiet lines in the textbook that the paper loves.', group, `Hidden lines, part ${i + 1}`)
  );
  chunk(l.ranking_and_exception_twists, 2).forEach((group, i, all) =>
    add('Rank and compare', `twist-${i + 1}`, 'twist', `Rank and compare, part ${i + 1} of ${all.length}`, 'Guess first, then check the working.', group, `Ranking, part ${i + 1}`)
  );
  (l.rapid_comparison_cards || []).forEach((c) => card('Side by side', 'compare', c, 'Hide the table and see how much you can rebuild'));
  (l.worked_examples || []).forEach((e) => card(n === 1 ? 'Worked examples' : 'Board questions', 'example', { ...e, formula_ids: e.linked_ids, given_extracted: String(e.given_extracted).replace(/[;,]\s*\\(?:quad|;)\s*/g, ',\\; ') }, 'Try it on paper first, then check line by line', 'ex'));

  if (n === 3 && data.quick) {
    const q = data.quick;
    const recap = (id, items, mode, title, sub, short) => items?.length && add('Night before the exam', id, 'recap', title, sub, { items, mode }, short);
    recap('recap-rules', q.top_5_must_know_rules, 'formula', 'Five rules to carry in', 'If you revise one page tonight, make it this one.', 'Five rules');
    recap('recap-reasons', q.top_5_give_reasons_or_reactions, 'law', 'Five answers most likely to come', 'Say each one aloud before you tap ahead.', 'Five likely answers');
    recap('recap-traps', q.top_5_examiner_traps, 'trap', 'Where examiners cut marks', 'Read these once more before you walk in.', 'Examiner traps');
  }
}

/** "Q: … Ans: …", "MCQ: … Correct: (b) …", "A: … R: …": the question apart from its answer. */
export function splitAnswer(raw) {
  const s = String(raw || '').replace(/^(?:Q|MCQ):\s*/, '');
  const m = /\s*(?:\b(?:Ans|Correct):\s*|(?=Both are true, but))/.exec(s);
  return m ? { ask: s.slice(0, m.index), answer: s.slice(m.index + m[0].length) } : { ask: s, answer: '' };
}

/** "LHS = −4 + 2 = −2; RHS = −2 (Balanced)" → the two sides, for a small tally under the equation. */
export function tally(raw) {
  const s = String(raw || '').replace(/ - (?=[\d(])/g, ' − ');
  const m = /^(.*?)\bLHS = (.+?)[;,] RHS = (.+?) \(Balanced\)$/.exec(s);
  if (m) return { note: m[1].replace(/;\s*$/, ''), left: m[2], right: m[3] };
  const a = /^Atoms: (.+?)(?: on)? both sides; Net charge: 0 = 0 \(Balanced\)$/.exec(s);
  return a ? { atoms: a[1] } : { note: s };
}
