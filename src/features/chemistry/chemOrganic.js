/**
 * Organic chapters (schema 3.0-chem-org): molecules, reagents and mechanisms → the study path.
 *
 * The file never draws anything. It names molecules by id; `scripts/organic-engine.mjs` has
 * already checked and laid out every one, and OrganicBits.jsx puts them on the page.
 */
import { splitTitle, tidyInorganic } from './chemInorganic';

export const isOrganic = (meta) => /chem-org/i.test(meta?.schema_version || '');

/** "CHEM12-CH06-MOL30" → "MOL30". */
export const shortId = (id) => String(id || '').replace(/^CHEM\d+-CH\d+-/, '');

/* ── Text ─────────────────────────────────────────────────────────────── */

const SN = '\\text{S}_\\text{N}';
const ATOM = '(?:C|R|Ar|O|N|H|Ag|Mg|S|Cl|Br|I|F|X)';
const BOND = new RegExp(`(?<![A-Za-z])(${ATOM}\\d?)-(?=(?:${ATOM}|MgX|ONO|NO₂|NO2|NC|CN|OH|Nu)(?![a-z]))`, 'g');
const GROUP = /(^|[\s(+/])-(?=(?:OH|Cl|Br|I|F|X|H|NO|CH[₂₃23]|COCH|CO|CN|NC|ONO|CCl|NH[₂2]|N[₂2]|R)(?![a-z]))/g;
const NB = '\u2011'; // a hyphen that stays on its line

const tidyMath = (tex) =>
  tex
    .replace(/S_\{?N\}?\s?(\\text\{Ar\}|[12])/g, (_, n) => `${SN}${n}`)
    .replace(/\\text\{([A-Z][a-z]?\d?)\}-(?=\\text\{[A-Z])/g, '\\text{$1–}')
    .replace(/\\text\{([^}]*)\}/g, (_, t) => `\\text{${t.replace(BOND, '$1–')}}`)
    .replace(/^-(?=\\text)/, '\\text{–}')
    .replace(/-\}-(?=\\text\{Mg)/g, '-}\\text{–}')
    .replace(/_2-$/, '_2\\text{–}')
    .replace(/\\text\{\); (?=[A-Z]:)/g, '\\text{)};\\quad \\text{')
    .replace(/\/-(?=[A-Z])/g, '/–')
    .replace(/\/-(?=\\text)/g, '/\\text{–}')
    .replace(/((?:\d,\s*)*\d|n)\s*\\text\{-(?=[a-z])/g, '\\text{$1-')
    // a double bond is part of the molecule, not an equals sign
    .replace(/(\\text\{[^}]*CH\}(?:_2)?)\s*=\s*(?=\\text\{C)/g, '$1{=}')
    .replace(/^\\text\{C\}\s*=\s*\\text\{C\}$/, '\\text{C}{=}\\text{C}')
    .replace(/(\\text\{C\}_?\d)\s*-\s*(?=\\text\{C\}_?\d)/g, '$1\\text{–}')
    .replace(/\\text\{([^}]*)\bSN([12])\b/g, (_, t, n) => `\\text{${t}}${SN}${n}\\text{`)
    .replace(/\\text\{\}/g, '')
    .replace(/ \\& /g, ' and ');

const tidyWords = (t, names) =>
  t
    .replace(/\s*\(MOL\d+\)/g, '')
    .replace(/\bMOL\d+\b/g, (id) => names[id] || id)
    .replace(/\bsp([23])\b/g, (_, n) => `sp${n === '2' ? '²' : '³'}`)
    .replace(/\bS(?:_?N|ₙ)([12])\b/g, (_, n) => `$${SN}${n}$`)
    .replace(/\bS(?:_?N|ₙ)Ar\b/g, `$${SN}\\text{Ar}$`)
    .replace(/([₂2])-(?=\s(?:spacer|end|group))/g, '$1–')
    .replace(/\bC(\d)=C(\d)\b/g, `C${NB}$1=C${NB}$2`)
    .replace(/\(- (?=\/)/g, '(− ')
    .replace(/\bNO(?= (?:precipitate|chiral|double|bond|\(all))/g, 'no')
    .replace(/\s&\s/g, ' and ')
    .replace(/\bdelta- /g, 'δ⁻ ')
    .replace(/δ-/g, 'δ⁻')
    .replace(/δ\+/g, 'δ⁺')
    .replace(/\s>>\s/g, ' ≫ ')
    .replace(/\b([123])-degree\b/g, '$1°')
    .replace(/\banhyd\./gi, (w) => (w[0] === 'A' ? 'Anhydrous' : 'anhydrous'))
    .replace(/\bTS\b/g, 'transition state')
    .replace(/\bEAS\b/g, 'electrophilic substitution')
    .replace(GROUP, '$1–')
    .replace(BOND, '$1–');

function tidyOrganic(raw, names = {}) {
  const s = String(raw ?? '')
    .replace(/\$(\d+(?:,\s?\d+)*)\$(?=-)/g, '$1') // "$2$-bromobutane" is a word, not a sum
    .replace(/-\$(\d+)\$/g, '-$1')
    .replace(/\$sp\^\{?([23])\}?\$/g, 'sp$1')
    .replace(/\$([A-Za-z])\$-(?=[a-z])/g, (_, c) => `$${c}$${NB}`)
    .split(/(\$[^$]+\$)/g)
    .map((p, i) => (i % 2 ? `$${tidyMath(p.slice(1, -1))}$` : tidyWords(p, names)))
    .join('');
  return tidyInorganic(s);
}

const MATHS_KEY = /_latex$|^(?:rate_law|given_extracted)$/;
const SKIP_KEY = /^(?:id|\w+_ids?|(?:from_)?smiles|formula|reactant|product|arrows|template(?:_refs?|_stage_ref)?|visual_refs?|resonance_refs|priority|pyq_freq|tier|chapter_id|schema_version|organic_mode|batch_id)$/;
const PROSE_LATEX = /^(?:problem_statement_latex|question_latex)$/;

export function tidyOrganicDeep(value, names, key = '') {
  if (typeof value === 'string') {
    if (SKIP_KEY.test(key)) return value;
    return MATHS_KEY.test(key) && !PROSE_LATEX.test(key) ? tidyMath(value) : tidyOrganic(value, names);
  }
  if (Array.isArray(value)) return SKIP_KEY.test(key) ? value : value.map((v) => tidyOrganicDeep(v, names, key));
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, tidyOrganicDeep(v, names, k)]));
  return value;
}

/** Every molecule in the file, by short id. */
function moleculesOf(content) {
  const out = {};
  content.forEach((b) =>
    [...(b.molecules || []), ...(b.new_molecules || [])].forEach((m) => {
      const id = shortId(m.id);
      const common = /^none$/i.test(m.common_name || '') ? '' : (m.common_name || '').replace(/\(-\)/g, '(−)');
      out[id] = { id, name: m.iupac_name?.replace(/\bn(?=(?:,n)*-)|(?<=\bn,)n(?=-)/g, 'N'), common, formula: m.formula, hook: m.memory_hook };
    })
  );
  return out;
}

/* ── Reactions a card stands for ──────────────────────────────────────── */

const DOW = [
  { from: ['MOL30'], to: ['MOL32'], reagents: '(i) aq. NaOH, (ii) H⁺', conditions: '623 K, 300 atm' },
  { from: ['MOL33'], to: ['MOL34'], reagents: '(i) aq. NaOH, (ii) H⁺', conditions: '443 K' },
  { from: ['MOL36'], to: ['MOL37'], reagents: 'warm H₂O', conditions: 'no NaOH needed' },
];
const SANDMEYER = [
  { from: ['MOL44'], to: ['MOL30'], reagents: '(i) NaNO₂ + HCl, (ii) Cu₂Cl₂', conditions: '273–278 K' },
  { from: ['MOL44'], to: ['MOL31'], reagents: '(i) NaNO₂ + HBr, (ii) Cu₂Br₂', conditions: '273–278 K' },
];
const FRIEDEL = [
  { from: ['MOL30'], to: ['MOL40'], reagents: 'CH₃Cl', conditions: 'anhydrous AlCl₃' },
  { from: ['MOL30'], to: ['MOL41'], reagents: 'CH₃COCl', conditions: 'anhydrous AlCl₃' },
];

/**
 * A card may list several starting materials and several products without saying which makes which.
 * Those are paired here. Any card not listed is one reaction: all its reactants give all its products.
 */
const PAIRS = {
  'CHEM12-CH06': {
    REAG06: SANDMEYER,
    REAG11: [
      { from: ['MOL03'], to: ['MOL09'], reagents: 'KNO₂', conditions: 'O attacks' },
      { from: ['MOL03'], to: ['MOL10'], reagents: 'AgNO₂', conditions: 'N attacks' },
    ],
    REAG13: [
      { from: ['MOL30', 'MOL01'], to: ['MOL42'], reagents: '2 Na', conditions: 'dry ether (Wurtz-Fittig)' },
      { from: ['MOL30'], times: 2, to: ['MOL43'], reagents: '2 Na', conditions: 'dry ether (Fittig)' },
    ],
    REAG14: DOW,
    REAG15: [{ from: ['MOL30'], to: ['MOL38'], reagents: 'Cl₂', conditions: 'anhydrous FeCl₃, dark' }, ...FRIEDEL],
    REAG16: [
      { from: ['MOL42'], to: ['MOL28'], reagents: 'Cl₂', conditions: 'UV light or heat' },
      { from: ['MOL13'], to: ['MOL27'], reagents: 'Cl₂', conditions: 'high heat' },
    ],
    NR01: DOW,
    NR02: [{ from: ['MOL18'], times: 2, to: ['MOL24'], reagents: '2 Na', conditions: 'dry ether' }],
    NR04: [{ from: ['MOL30'], times: 2, to: ['MOL43'], reagents: '2 Na', conditions: 'dry ether' }],
    NR05: [
      { from: ['MOL04'], to: ['MOL05'], reagents: 'NaI', conditions: 'dry acetone, heat' },
      { from: ['MOL14'], to: ['MOL15'], reagents: 'NaI', conditions: 'dry acetone, heat' },
    ],
    NR06: FRIEDEL,
    NR07: [
      { from: ['MOL03'], to: ['MOL06'], reagents: 'AgF', conditions: 'heat' },
      { from: ['MOL54'], to: ['MOL49'], reagents: 'SbF₃', conditions: 'heat' },
    ],
    NR09: SANDMEYER,
  },
};

const chapterOf = (id) => /^CHEM\d+-CH\d+/.exec(id || '')?.[0];

/** `reactions` in the file: one entry to an arrow. */
const written = (card) => card.reactions?.map((r) => ({ from: r.from_mol_ids.map(shortId), to: r.to_mol_ids.map(shortId), times: r.times, reagents: r.reagents, conditions: r.conditions }));

export function reactionsOf(card, data) {
  const own = PAIRS[data.code]?.[shortId(card.id)] || written(card);
  if (own) return own;
  const from = (card.example_reactant_ids || card.reactant_ids || []).map(shortId);
  const to = (card.example_product_ids || card.product_ids || []).map(shortId);
  return from.length && to.length ? [{ from, to, reagents: card.reagents || card.reagent, conditions: card.conditions }] : [];
}

/**
 * The tables below belong to haloalkanes, the first organic chapter. Every other chapter says the same things
 * in its own file: `reactions`, `ranking_ask`, `ranking_ends`, `resonance_refs`, `heading` and `made_from`.
 */
const FIRST = 'CHEM12-CH06';
export const isFirst = (data) => data.code === FIRST;

/** The hydrolysis ladder: each rung with the heat it needs. */
export const LADDER = { MOL30: '623 K, 300 atm', MOL33: '443 K', MOL35: '368 K', MOL36: 'warm water' };

/** Rankings: which end wins, in the words of the question. */
const RANKS = {
  G02: { asks: 'Which loses its chlorine most easily?', first: 'Slowest', last: 'Fastest', ladder: true },
  G03: { asks: 'Which halogen leaves fastest?', first: 'Fastest', last: 'Slowest' },
};

/** Resonance pictures drawn by the engine (organic/resonance.json) for the answers that lean on them. */
const RESONANCE = { G01: ['RES01'], G09: ['RES01'], G12: ['RES01'], G03: ['RES02', 'RES03'], QD05: ['RES01'], T05: ['RES01'], T13: ['RES02'] };

const rx = (from, to, reagents, conditions, times) => ({ from: [from], to: [to], reagents, conditions, times });

/** Names on the reaction map, said the way a student would. */
const TAGS = { 'β-Elimination': 'Elimination', 'Ambident C-Attack': 'Cyanide', 'Ambident N-Attack': 'Isocyanide', "Dow's Process (0 NO₂)": 'Dow’s process', 'Peroxide Addition': 'HBr with peroxide', 'Grignard Formation': 'Grignard reagent', 'Grignard Hydrolysis': 'Grignard and water' };
const sayTag = (tag, from) => {
  if (TAGS[tag]) return TAGS[tag];
  if (/NO₂/.test(tag)) return `Hydrolysis with ${/3/.test(tag) ? 'three nitro groups' : 'one nitro group'}`;
  if (tag === 'Finkelstein') return from === 'MOL14' ? 'Finkelstein, from bromide' : 'Finkelstein, from chloride';
  return tag.replace(/^electrophilic/, 'Electrophilic').replace(/(?<=\s)(?:Chloride|Alkylation|Acylation|Chlorination)$/, (w) => w.toLowerCase()).replace(/^Electrophilic substitution /, 'Ring ');
};
export const spokesOf = (t) =>
  t.params.spokes.map((s) => {
    const from = shortId(s.from_mol_id);
    return { hub: t.params.hub_label || (/TPL06/.test(t.id) ? 'Ar–X' : 'R–X'), from: [from], to: [shortId(s.to_mol_id)], times: s.times || (/^(?:Wurtz|Fittig)$/.test(s.reaction_tag) ? 2 : undefined), reagents: s.reagents, conditions: s.conditions, tag: sayTag(s.reaction_tag, from) };
  });

/** What to draw beside an answer that talks about structures. */
const DRAWN = {
  G01: { mols: ['MOL30', 'MOL04'] },
  G04: { reactions: [rx('MOL17', 'MOL21', 'aq. KOH', '$\\text{S}_\\text{N}2$, inversion')] },
  G06: { reactions: [rx('MOL47', 'MOL48', 'O₂', 'light')] },
  G07: { reactions: [rx('MOL03', 'MOL07', 'KCN', 'C attacks'), rx('MOL03', 'MOL08', 'AgCN', 'N attacks')] },
  G08: { mols: ['MOL38', 'MOL39'] },
  G09: { reactions: [rx('MOL30', 'MOL38', 'Cl₂', 'anhydrous FeCl₃')] },
  G10: { reactions: [rx('MOL45', 'MOL46', 'H₂O', 'even a trace')] },
  G11: { reactions: [rx('MOL04', 'MOL11', 'aq. KOH', 'substitution'), rx('MOL17', 'MOL23', 'alc. KOH', 'elimination, heat')] },
  G13: { reactions: [rx('MOL11', 'MOL04', 'SOCl₂', 'reflux')] },
  G14: { reactions: [rx('MOL11', 'MOL05', 'KI', '95% H₃PO₄')] },
  LM01: { reactions: [rx('MOL03', 'MOL09', 'KNO₂', 'O attacks'), rx('MOL03', 'MOL10', 'AgNO₂', 'N attacks')] },
  LM02: { reactions: [rx('MOL61', 'MOL62', 'KCN', 'alcoholic, heat')] },
  LM03: { reactions: [rx('MOL63', 'MOL64', 'HCl', 'heat')] },
  LM04: { reactions: [rx('MOL65', 'MOL67', 'Br₂', 'heat or UV light'), rx('MOL66', 'MOL68', 'Br₂', 'heat or UV light')] },
  LM05: { ladder: true },
  LM06: { mols: ['MOL16', 'MOL77', 'MOL28', 'MOL78'] },
  T02: { reactions: [rx('MOL61', 'MOL62', 'KCN', 'aq. ethanol, heat')] },
  T03: { reactions: [rx('MOL63', 'MOL64', 'HCl', 'heat')] },
  T04: { reactions: [rx('MOL65', 'MOL67', 'Br₂', 'heat or UV light'), rx('MOL66', 'MOL68', 'Br₂', 'heat or UV light')] },
  T08: { reactions: [rx('MOL11', 'MOL05', 'KI', '95% H₃PO₄')] },
  T09: { mols: ['MOL71'] },
  T10: { mols: ['MOL38', 'MOL39', 'MOL72'] },
  T12: { reactions: [rx('MOL73', 'MOL75', 'Cl₂', 'sunlight'), rx('MOL74', 'MOL76', 'Cl₂', 'sunlight')] },
  T13: { mols: ['MOL77', 'MOL16', 'MOL28', 'MOL78'] },
  T14: { mols: ['MOL56', 'MOL50', 'MOL49'] },
};

/** Unknown compounds: what each label is made from. [heading, made from, how many of it] */
const UNKNOWN = {
  ABC01: { A: ['A, the starting halide'], B: ['A gives B', 'A'], C: ['B gives C', 'B'], D: ['Two of A give D', 'A', 2] },
  ABC02: {
    X: ['X, the tertiary isomer'],
    'X-Hydrolysis': ['X with aqueous KOH', 'X'],
    Y: ['Y, the optically active isomer'],
    [`Y-$${SN}2$`]: [`Y by $${SN}2$`, 'Y'],
    'Y-Racemate-Pair': [`Y by $${SN}1$`, 'Y'],
    'Y-Elimination': ['Y with alcoholic KOH', 'Y'],
  },
  ABC03: { "R'-Br": ["R'–Br, the starting halide"], 'Wurtz-Dimer': ['Two of them join', "R'-Br", 2], D: ["R'–Br gives D", "R'-Br"], E: ['D gives E', 'D'] },
};

export const rankOf = (card, data) => {
  if (isFirst(data)) return RANKS[shortId(card.id)] || null;
  const [first, last] = card.ranking_ends || [];
  return first && card.ranking_order_ids?.length > 1 ? { asks: card.ranking_ask, first, last } : null;
};
export const resonanceOf = (card, data) => (isFirst(data) ? RESONANCE[shortId(card.id)] : card.resonance_refs) || [];
/** Reactions, structures or the ladder to put beside an answer. */
export function drawnOf(card, data) {
  if (isFirst(data)) return DRAWN[shortId(card.id)] || null;
  if (card.reactions) return { reactions: written(card) };
  return card.linked_mol_ids?.length ? { mols: card.linked_mol_ids.map(shortId) } : null;
}
export const chainOf = (card, step, data) =>
  isFirst(data) ? UNKNOWN[shortId(card.id)]?.[step.label] || [step.label] : [step.heading || step.label, step.made_from, step.times];

/* ── Chapter file → study path ────────────────────────────────────────── */

export const ORGANIC_COPY = {
  weak: 'The names, reagents, named reactions and top “give reason” answers. Enough for a safe pass.',
  moderate: 'Mechanisms arrow by arrow, conversions and case studies.',
  topper: 'Reagent twins, unknown compounds and the hidden NCERT lines behind the last few marks.',
};

/** Filing words the file uses for itself. */
const plain = (t) =>
  String(t)
    .replace(/^Topper Zero-Cut Trio:\s*/i, '')
    .replace(/\s+(?:Detective Pair|Master Showdown|Detective|Decoder|Master|Showdown)(?=\s|$)/g, '')
    .replace(/^(?:Haloalkane) Conversion Web$/, 'The haloalkane map')
    .replace(/^Haloarene and .* Web$/, 'The haloarene map');

const NICE = {
  'CHEM12-CH06': {
    MECH01: ['The {2} mechanism', 'One step: in from the back, out from the front.'],
    MECH02: ['The {1} mechanism', 'Two steps: the halogen leaves first, then the attacker arrives.'],
    MECH03: ['The {Ar} mechanism', 'Why a nitro group makes chlorobenzene give up its chlorine.'],
    MECH04: ['Elimination and Zaitsev’s rule', 'One move makes the double bond. The rule tells you where it goes.'],
    NR01: ['Dow’s process', 'Chlorobenzene to phenol, and how nitro groups make it easier.'],
    NR02: ['The Wurtz reaction', 'Two identical halides join and the chain doubles.'],
    NR03: ['The Wurtz-Fittig reaction', 'A benzene ring joins an alkyl group.'],
    NR04: ['The Fittig reaction', 'Two benzene rings join each other.'],
    NR05: ['The Finkelstein reaction', 'Chlorine or bromine out, iodine in.'],
    NR06: ['Friedel-Crafts reactions', 'The new group goes opposite the chlorine.'],
    NR07: ['The Swarts reaction', 'Chlorine or bromine out, fluorine in.'],
    NR08: ['Williamson ether synthesis', 'A phenoxide meets a primary halide.'],
    NR09: ['Sandmeyer’s reaction', 'Aniline to chlorobenzene or bromobenzene.'],
    DT01: ['The silver nitrate test', 'Alkyl, allyl or benzyl halide against aryl or vinyl halide.'],
    DT02: ['The bromine test', 'An alkene against a haloalkane or benzene.'],
    DT03: ['The polarimeter test', 'One pure enantiomer against an achiral or racemic sample.'],
    G01: ['Why haloarenes resist substitution', 'Four reasons. Two earn the marks.'],
    G02: ['Why nitro groups help, but only at ortho and para', ''],
    G03: ['Speed orders for {1} and {2}', 'Opposite for the carbon, the same for the halogen.'],
    G04: ['Why {1} racemises but {2} inverts', ''],
    G05: ['Which halide boils higher', 'Bigger halogen, straighter chain.'],
    G06: ['Why chloroform is kept in dark, full bottles', ''],
    G07: ['Why KCN gives a cyanide but AgCN an isocyanide', ''],
    G08: ['Why the para isomer melts higher', 'And why the ortho isomer boils higher.'],
    G09: ['Why chlorine directs to ortho and para', 'Even though it pulls electrons away.'],
    G10: ['Why Grignard reagents must stay dry', ''],
    G11: ['Why the solvent of KOH changes the product', 'Water gives an alcohol. Ethanol gives an alkene.'],
    G12: ['Why chlorobenzene has the smaller dipole moment', 'Compared with cyclohexyl chloride.'],
    G13: ['Water, SOCl₂ and phenol', 'Three short reasons the board likes to combine.'],
    G14: ['Why not H₂SO₄ with KI?', 'And what a polar solvent does to {1} and {2}.'],
    WE01: ['Which one reacts faster?', ''],
    WE02: ['One start, four products', 'KCN or AgCN, aqueous or alcoholic KOH.'],
    WE03: ['Rank the nitrochlorobenzenes', 'Then join a second group to the ring.'],
    WE04: ['Identify X and Y from their rates', ''],
    WE05: ['Pick the major alkene', 'Zaitsev’s rule, twice.'],
    WE06: ['HBr with and without peroxide', 'And toluene under UV light.'],
    CP01: ['Propene to 1-iodopropane', ''],
    CP02: ['1-Bromopropane to 2-bromopropane', 'Move the halogen along by one carbon.'],
    CP03: ['Ethanol to propanenitrile', 'One more carbon in the chain.'],
    CP04: ['Toluene to benzyl alcohol', ''],
    CP05: ['Chlorobenzene to 4-nitrophenol', ''],
    CS01: ['Solvents, carbocations and speed', ''],
    CS02: ['Two isomers, three reactions', ''],
    LM01: ['Nitrite attacks from two ends', 'Which atom bonds depends on the metal.'],
    RC01: ['{1} and {2}, side by side', ''],
    RC02: ['Reagent twins', 'One word over the arrow flips the product.'],
    ABC01: ['Find A, B, C and D', 'A primary C₄H₉Br, followed through four clues.'],
    ABC02: ['Find X and Y', 'Two isomers of C₄H₉Br, told apart by their rate laws.'],
    ABC03: ['Work back from a Wurtz product', 'Split the big molecule to find the halide it came from.'],
    RC03: ['The nitro group ladder', 'How each nitro group lowers the temperature chlorobenzene needs.'],
    WE07: ['Unknown primary C₄H₉Br', 'The question from “Find A, B, C and D”, written out for full marks.'],
    WE08: ['Three short questions in one', 'Symmetry, selectivity and a tie-break.'],
    LM02: ['Two chlorines, one reacts', 'A ring chlorine and a side-chain chlorine in the same molecule.'],
    LM03: ['Two OH groups, one reacts', 'A phenol and an alcohol in the same molecule.'],
    LM04: ['Heat and light, or dark and FeCl₃', 'The same halogen lands in two different places.'],
    LM05: ['The nitro group that does nothing', 'Ortho and para help. Meta does not.'],
    LM06: ['Primary, but slow', 'Neopentyl bromide, and a dipole moment that surprises.'],
  },
};
const SN_OF = (t) => t.replace(/\{(\w+)\}/g, (_, n) => `$${SN}${n === 'Ar' ? '\\text{Ar}' : n}$`);

const FREQ = { HIGH: 'asked almost every year', MEDIUM: 'asked often' };
const marks = (c) => [c.cbse_marks && `${c.cbse_marks} ${c.cbse_marks === 1 ? 'mark' : 'marks'}`, FREQ[c.pyq_freq]].filter(Boolean).join(', ');
/** The first letter of a name, unless it is a locant: n-butyl, tert-butyl and o-xylene never take a capital. */
export const LEAD = /^(?!(?:n|o|m|p|d|l|sec|tert|cis|trans)-)[a-z]/;
const line = (s) => (s ? `${s[0].toUpperCase()}${s.slice(1).replace(/\.$/, '')}.` : '');

/** The first word or two of a reagent card, for the side list. */
const reagentShort = (r) => String(r.reagents || r.reagent).replace(/\s*\((?!i\)|ii\)).*$/, '').replace(/^\(i\) (.+?), \(ii\).*$/, '$1');

export function organicSteps({ data, l, n, add, chunk }) {
  const card = (stage, kind, c, sub, prefix = kind) => {
    const id = shortId(c.id);
    const nice = NICE[data.code]?.[id];
    const [title, more] = nice ? nice.map(SN_OF) : splitTitle(plain(c.title || c.theme_title));
    add(stage, `${prefix}-${id}`, kind, title, [more && line(more), sub && line(sub)].filter(Boolean).join(' '), c);
  };
  const groups = (list, max, stage, id, kind, title, sub, short) =>
    chunk(list, max).forEach((group, i, all) =>
      add(stage, `${id}-${i + 1}`, kind, all.length > 1 ? `${title}, part ${i + 1} of ${all.length}` : title, sub, group, short(group, i))
    );
  const names = (ids) => ids.map((x) => (data.mols[shortId(x)]?.common || data.mols[shortId(x)]?.name || '').replace(LEAD, (c) => c.toUpperCase()));

  if (l.organic_survival_strip) add('Warm-up', 'strip', 'orgstrip', 'Twelve ideas that carry the chapter', 'Read them once now. By the end of this level each one will make sense.', l.organic_survival_strip, 'Twelve key ideas');
  groups(l.common_name_vault, 3, 'Names and structures', 'names', 'names', 'Know the molecule', 'Look at the structure and say its name before you check.', (g) => names(g.map((x) => x.mol_id)).join(', '));
  groups(l.reagent_gps, n === 1 ? 3 : 2, 'Reagents', 'reagents', 'reagents', isFirst(data) && n === 3 ? 'Two nitrites, two products' : isFirst(data) && n === 2 ? 'Ring or side chain?' : 'What each reagent does', isFirst(data) && n > 1 ? 'The condition over the arrow decides where the halogen lands.' : 'See the change, then say it back without looking.', (g) => g.map(reagentShort).join(', '));
  (l.named_reactions_or_bio_cards || []).forEach((r) => card('Named reactions', 'named', r, marks(r)));
  (l.mechanisms || []).forEach((m) => card('Mechanisms', 'mechanism', m, marks(m)));
  (l.template_visuals || []).filter((t) => isFirst(data) && t.template === 'energy_profile').forEach((t) => add('Mechanisms', `energy-${shortId(t.id)}`, 'energy', `Energy curves for $${SN}1$ and $${SN}2$`, 'Count the peaks and you have counted the steps.', t));
  (l.template_visuals || []).filter((t) => t.template === 'conversion_map').forEach((t) => card('Reaction maps', 'web', t, 'Every arrow you have learnt, on one page'));
  (l.graphs || []).forEach((g) => card('Graphs', 'graph', { graph: g, title: g.title, id: g.id }, 'Look at the shape first, then ask what it tells you'));
  (l.diagram_refs || []).forEach((d) => card('Diagrams to draw', 'diagram', d, 'Copy it once by hand'));
  (l.distinguishing_tests || []).forEach((t) => card('Tell them apart', 'test', t, marks(t)));
  (l.give_reason_and_ranking_chains || []).forEach((g) => card('Give reasons', 'reason', g, marks(g)));
  groups(l.question_decoder, 2, 'Decode the question', 'decoder', 'orgclue', 'Read the clue', 'Spot the wording and you already know your first move.', (_, i) => `Clues, part ${i + 1}`);
  (l.conversion_playbooks || []).forEach((c) => card('Conversions', 'route', c, 'Plan the route yourself, then open it one arrow at a time'));
  (l.case_study_blueprints || []).forEach((c) => card('Case studies', 'orgcase', c, 'A 4-mark case study, one part at a time'));
  (l.selectivity_and_ambident_landmines || []).forEach((x) => card('Traps', 'orgtrap', x, NICE[data.code]?.[x.id] ? '' : 'A small slip that costs even strong students marks'));
  groups(l.hidden_ncert_goldmines, 2, 'Hidden NCERT lines', 'hidden', 'orghidden', 'Hidden NCERT lines', 'Quiet lines in the textbook that the paper loves.', (_, i) => `Hidden lines, part ${i + 1}`);
  (l.abc_detective_playbooks || []).forEach((a) => card('Unknown compounds', 'unknown', a, ''));
  (l.rapid_comparison_cards || []).forEach((c) => card('Side by side', 'orgcompare', c, 'Hide the table and see how much you can rebuild'));
  (l.worked_examples || []).forEach((e) => card(n === 1 ? 'Worked examples' : 'Board questions', 'orgexample', e, 'Try it on paper first, then check line by line', 'ex'));

  if (n === 3 && data.quick) {
    const q = data.quick;
    const recap = (id, items, mode, title, sub, short) => items?.length && add('Night before the exam', id, 'orgrecap', title, sub, { items, mode }, short);
    recap('recap-reactions', q.top_5_named_reactions_or_facts, 'formula', 'Five reactions to carry in', 'If you revise one page tonight, make it this one.', 'Five reactions');
    recap('recap-swaps', q.top_5_reagent_swaps_or_tests, 'law', 'Five reagent choices', 'Cover the right-hand side and say it aloud.', 'Five reagent choices');
    recap('recap-traps', q.top_5_examiner_traps, 'trap', 'Where examiners cut marks', 'Read these once more before you walk in.', 'Examiner traps');
  }
}

/* ── Small readers ────────────────────────────────────────────────────── */

/** "Speed flip between $S_N1$ and $S_N2$: …" → { name, text }. A name may hold a formula. */
/** "Leaving Group Speed" → "Leaving group speed": only the first word and people keep their capital. */
const PEOPLE = /^(?:Wurtz|Fittig|Friedel|Crafts|Sandmeyer|Swarts|Finkelstein|Dow|Grignard|Zaitsev|Markovnikov|Walden|Lucas|Freon)$/;
export const plainCase = (s) =>
  String(s || '')
    .split(/(\$[^$]*\$)/g)
    .map((p, i) => (i % 2 ? p : p.replace(/\b[A-Z][a-z]{3,}\b/g, (w, at) => (PEOPLE.test(w) || (at === 0 && i === 0) ? w : w.toLowerCase()))))
    .join('');

export function named(raw) {
  const m = /^((?:[^:$]|\$[^$]*\$){3,90}?):\s+([\s\S]+)$/.exec(String(raw || ''));
  return m ? { name: m[1], text: m[2].replace(/^[a-z]/, (c) => c.toUpperCase()) } : { name: null, text: raw };
}

/** "Assertion: … Reason: … (Ans: …)" → the question alone, and its answer. Null ask: the text gives itself away. */
export function splitAsk(raw) {
  const s = String(raw || '').trim().replace(/^(?:Question|MCQ|Identify):\s*/, '');
  const m = /\s*\((?:Ans|Pick):?\s+([\s\S]+?)\)\.?$/.exec(s);
  if (!m) return { ask: null, answer: s };
  const ask = s.slice(0, m.index).replace(/^Assertion:/, 'A:').replace(/\sReason:/, ' R:').replace(/\s*\$\\(?:right)?arrow\$?\s*\?$/, ' gives what?');
  return { ask, answer: m[1].replace(/^Option ([A-D]) — /, 'Option $1. ').replace(/^[a-z]/, (c) => c.toUpperCase()).replace(/\.?$/, '.') };
}

/** Chapter lookups the pages need. */
export const organicExtras = (content, meta) => ({ code: chapterOf(meta.chapter_id) || chapterOf(content[0]?.batch_meta?.chapter_id), mols: moleculesOf(content) });
