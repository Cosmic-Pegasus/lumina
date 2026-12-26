/** Short plain names for headings and lists. The chapter file has long Title Case titles, which are too much to read on a page. */
import { cleanTitle, plainText } from './chemText';

const NAMES = {
  solutions: {
    'strip-R': 'The gas constant',
    'strip-water': 'Water, when nothing is given',
    'strip-lines': ['Always work in kelvin', 'The factor of 1000', 'Only the solvent goes below', 'Molar masses to know', 'Powers of ten', 'Pressure units', 'A litre of water', 'From boiling to freezing'],
    DEF01: 'Molality and molarity', DEF02: 'Henry’s law', DEF03: 'Raoult’s law', DEF04: 'Ideal solutions and azeotropes', DEF05: 'Colligative properties', DEF06: 'The van’t Hoff factor',
    R01: 'Ideal and non-ideal solutions', R02: 'Azeotropes', R03: 'Ranking colligative properties', R04: 'Henry’s law at work', R05: 'Osmosis', R06: 'Isotonic, hypotonic, hypertonic',
    R07: 'Raoult’s law, both forms', R08: 'Road salt and pressure cookers', R09: 'Which units change with heat', R10: 'What dissolves in what',
    F01: 'Percentage concentration', F02: 'Parts per million', F03: 'Mole fraction', F04: 'Molarity', F05: 'Molality', F06: 'Henry’s law', F07: 'Raoult’s law for two liquids', F08: 'Mole fraction in the vapour',
    F09: 'Telling ideal from non-ideal', F10: 'Lowering of vapour pressure', F11: 'Elevation of boiling point', F12: 'Depression of freezing point', F13: 'Where Kf and Kb come from', F14: 'Osmotic pressure',
    F15: 'The van’t Hoff factor', F16: 'Degree of dissociation', F17: 'Degree of association', F18: 'Weak acids and freezing point',
    QD01: 'Changing one concentration to another', QD02: 'A gas in water', QD03: 'Two volatile liquids', QD04: 'A solid that will not evaporate', QD05: 'Boils at, freezes at', QD06: 'Proteins and polymers', QD07: 'Salts that split up',
    DT01: 'Which concentration unit?', DT02: 'Liquid or vapour?', DT03: 'Positive or negative deviation?', DT04: 'Which colligative formula?', DT05: 'Splitting up or joining?', DT06: 'Which value of R?',
    GR01: 'Fish and cold water', GR02: 'Why osmotic pressure for proteins', GR03: 'Salt on roads, pressure cookers', GR04: 'Two opposite deviations', GR05: 'Saline drips and mango pickle', GR06: 'Why Kb does not change', GR07: 'Helium in diving tanks',
    D01: 'Linking i and α', D02: 'Molar mass from three shifts', D03: 'Molar mass from vapour pressure', D04: 'Total vapour pressure',
    GRF01: 'Henry’s law', GRF02: 'An ideal pair of liquids', GRF03: 'Raoult’s law with a solid', GRF04: 'Positive deviation', GRF05: 'Negative deviation', GRF06: 'Boiling point goes up', GRF07: 'Freezing point goes down',
    FIG01: 'Pressure and dissolved gas', FIG02: 'A crowded surface', FIG03: 'Osmotic pressure', FIG04: 'Reverse osmosis', FIG05: 'Blood cells in salt water', FIG06: 'Two kinds of hydrogen bond',
    CS01: 'Blood cells and clean water', CS02: 'Two liquids that do not behave',
    SM01: 'When the solute is not tiny', SM02: 'Reduced to, or reduced by?', SM03: 'Water inside the crystal', SM04: 'The slip with α', SM05: 'Never drop 1 − α', SM06: 'Isotonic salts and the sign of ΔT',
    T01: 'Same mass percent', T02: 'Water locked in a salt', T03: 'Pull up the piston', T05: 'Stronger acid, lower freezing point', T06: 'When i is not a whole number', T11: 'Two true statements', T13: 'Where Henry’s law fails',
    RT01: 'Four solutions, same percent', RT02: 'Four solutions, one order', RT03: 'Double the molality', RT04: 'How many sulphur atoms?', RT05: 'Half ionised',
    GC01: 'From a straight line to a curve', GC02: 'What i does to the slope', GC03: 'Cold water to warm water',
    WE01: 'CO₂ in soda water', WE02: 'Freezing point with CaCl₂', WE03: 'Osmotic pressure of K₂SO₄', WE04: 'Two liquids and their vapour', WE05: 'From boiling point to freezing point', WE06: 'How much has split up?', WE07: 'Two dilutions, two unknowns', WE08: 'Atomic masses from freezing points',
  },
  'd-and-f-block': {
    'strip-lines': ['4s leaves before 3d', 'Two that break the pattern', 'What makes a transition metal', 'Colour and magnetism', 'The magnetic moment', 'Copper stands alone', 'The strongest and weakest metals', 'Zirconium and hafnium', 'Yellow to orange', 'KMnO₄ in three media', 'Never add HCl', 'Oxides turn acidic'],
    DEF01: 'Transition elements', DEF02: 'Lanthanoid contraction', DEF03: 'Disproportionation', DEF04: 'Interstitial compounds', DEF05: 'Alloys and mischmetall', DEF06: 'Paramagnetism',
    M01: 'The ten 3d metals', M02: 'Numbers behind the 3d row', M03: 'Colours of the ions', M04: 'Lanthanoids and actinoids',
    F01: 'Spin-only magnetic moment', F02: 'Writing the configuration of an ion', F03: 'Configurations of the f-block', F04: 'The energy bill behind E°', F05: 'The highest oxidation state', F06: 'Two half-reactions to know',
    G01: 'Why zinc is not a transition metal', G02: 'Why Zr and Hf are twins', G03: 'Why these metals melt so late', G04: 'Why the ions are coloured', G05: 'Why they make good catalysts', G06: 'Why one metal has many charges', G07: 'Why E° jumps about',
    G08: 'Why copper’s E° is positive', G09: 'Cr²⁺ gives, Mn³⁺ takes', G10: 'Why actinoids are complicated', G11: 'Why Mn³⁺ wants an electron', G12: 'Why Cu⁺ falls apart in water', G13: 'Jumps in ionisation energy', G14: 'Oxygen beats fluorine', G15: 'Why actinoids shrink more', G16: 'Ce⁴⁺ takes, Eu²⁺ gives',
    R01: 'Making potassium dichromate', R02: 'Yellow to orange and back', R03: 'Making potassium permanganate', R04: 'KMnO₄ with Fe²⁺ and I⁻', R05: 'KMnO₄ with oxalate and sulphide', R06: 'KMnO₄ with sulphite and nitrite', R07: 'KMnO₄ without acid', R08: 'Dichromate with Fe²⁺ and I⁻', R09: 'Dichromate with H₂S and Sn²⁺',
    R10: 'One ion goes both ways', R11: 'Permanganate in the lab', R12: 'CuI₂ and an iron catalyst', R13: 'Alloys and small guests',
    GRF01: 'Melting points', GRF02: 'Energy to pull the atoms apart', GRF03: 'Metallic radii', GRF04: 'Electrode potentials', GRF05: 'The lanthanoids shrink',
    FIG01: 'Chromate and dichromate', FIG02: 'Manganate and permanganate', FIG03: 'Electrons in 3d boxes', FIG04: 'What lanthanoids react with',
    QD01: 'Is it a transition metal?', QD02: 'Magnetic moment', QD03: 'Coloured or colourless?', QD04: 'Melting and atomisation', QD05: 'A table of E° values', QD06: 'From ore to crystals', QD07: 'Lanthanoid contraction',
    DT01: 'Jumps in ionisation energy', DT02: 'What the medium decides', DT03: 'Oxides and oxygen', DT04: 'Lanthanoids that are not +3', DT05: 'Reasons for the actinoids',
    CS01: 'E° and ionisation energy', CS02: 'From two ores to two oxidants', CS03: 'The f-block, side by side',
    LM01: 'Zinc is in the 3d row', LM02: 'True, but not the reason', LM03: 'The medium changes everything', LM04: 'Nickel, and the ion water likes best', LM05: 'Bonds in dichromate', LM06: 'Hidden H⁺, and copper’s status',
    T01: 'Zinc and manganese dip', T02: 'Two true lines', T03: 'Coloured with no d electrons', T04: 'The bonds of dichromate', T05: 'Iodide, with and without acid', T06: 'Copper and silver count', T07: 'Heavier means higher', T08: 'The happier the product', T09: 'Most stable ion in water', T10: 'Where lanthanum belongs', T11: 'The missing copper iodide', T12: 'Chromate and pH', T13: 'An easy third electron', T14: 'Uses that get asked',
    TW01: 'Three oxidants in order', TW02: 'Count the unpaired electrons', TW03: 'Which hydroxide is stronger?', TW04: 'Three pairs, quickly', TW05: 'Read the NCERT table',
    RC01: 'KMnO₄ in three media', RC02: 'd-block and p-block', RC03: 'Magnetism and colour',
    WE01: 'Moment and colour from Z', WE02: 'Chromite ore to K₂Cr₂O₇', WE03: 'Pyrolusite to KMnO₄', WE04: 'Explain the spike in IE₂', WE05: 'KMnO₄ in neutral medium', WE06: 'Lanthanoids and actinoids together', WE07: 'Read the redox data', WE08: 'Three topics in one question',
  },
  'coordination-compounds': {
    'strip-lines': ['4s leaves before 3d', 'Counts that never change', 'Strong and weak ligands', 'Tetrahedral stays high spin', 'Two kinds of valence', 'Count the atoms that hold', 'How many stereoisomers?', 'Colour and carbonyls', 'Cation first, metal last', 'When to say bis and tris', 'Endings and spellings', 'Say which atom holds'],
    DEF01: 'Coordination number', DEF02: 'Ambidentate ligand', DEF03: 'Chelates', DEF04: 'Homoleptic and heteroleptic', DEF05: 'Crystal field splitting', DEF06: 'The spectrochemical series',
    M01: 'Salts and their silver chloride', M02: 'Ligands to know', M03: 'Shapes and magnetism', M04: 'Colours of complexes', M05: 'Every kind of isomer', M06: 'Where complexes are used',
    F01: 'Oxidation number and coordination number', F02: 'Counting free ions', F03: 'Writing the name', F04: 'Inner or outer orbital', F05: 'Spin-only magnetic moment', F06: 'Filling the split levels', F07: 'Colour and wavelength', F08: 'How CO holds a metal',
    QD01: 'Silver chloride and conductivity', QD02: 'Name to formula and back', QD03: 'Hybridisation and shape', QD04: 'Filling t_{2g} and e_{g}', QD05: 'Which isomer is it?', QD06: 'Colour and wavelength',
    G01: 'Same cobalt, different ligand', G02: 'Flat with CN⁻, tetrahedral with Cl⁻', G03: 'Nickel with Cl⁻ and with CO', G04: 'Why tetrahedral is high spin', G05: 'Iron with water and with cyanide', G06: 'Why nickel has to go outer', G07: 'Why rings hold tighter', G08: 'Violet, then colourless', G09: 'Why trans does not turn light', G10: 'Green nickel, colourless nickel', G12: 'Ammonium and Mohr’s salt', G14: 'Pink cobalt turns blue', G15: 'Copper sulphate with KF, KCl and KCN',
    R01: 'Count the silver chloride', R02: 'Telling two isomers apart', R03: 'The name, step by step', R04: 'Shape and magnetism, step by step', R05: 'Fill the levels, rank the light', R06: 'Reactions to know',
    DT01: 'Which hybridisation?', DT02: 'Which kind of isomer?', DT03: 'Spin, colour and wavelength',
    CS01: 'Werner’s salts', CS02: 'Splitting, colour and magnetism',
    LM01: 'Count atoms, not ligands', LM02: 'Slips in the name', LM03: 'Ammonia is not always inner', LM04: 'Nickel with CO and with CN⁻', LM05: 'Trans, and the flipped order', LM06: 'No g in tetrahedral',
    T01: 'EDTA has six hands', T02: 'Ammonium has nothing to give', T03: 'Not isomers at all', T04: 'Trans does not turn light', T05: 'Sulphate that stays inside', T06: 'Prussian blue and mercury', T07: 'Cobalt, ruby and emerald', T08: 'One electron left over',
    TW01: 'Rank by conductivity', TW02: 'Rank by wavelength', TW03: 'Rank by magnetic moment', TW04: 'The most stable complex',
    RC01: 'Double salt or complex', RC02: 'Didentate or ambidentate', RC03: 'Strong or weak ligand',
    WE01: 'From AgCl to the formula', WE02: 'Two names and a formula', WE03: 'Two nickel complexes', WE04: 'Two iron complexes', WE05: 'Fill d⁴ and d⁵', WE06: 'Isomers of a platinum complex', WE07: 'One complex, five questions', WE08: 'Two isomers and a splitting',
    FIG01: 'Octahedral splitting', FIG02: 'Tetrahedral splitting', FIG03: 'Cis and trans', FIG04: 'Fac and mer', FIG05: 'Mirror images', FIG06: 'How CO gives and takes',
  },
  haloalkanes: {
    'strip-lines': ['aq. KOH or alc. KOH?', 'KCN or AgCN?', 'S_{N}1 or S_{N}2: which is faster?', 'Iodides react fastest', 'When the halogen will not leave', 'Add one carbon', 'Double the chain', 'Join a chain to a ring', 'Join two rings', 'Is the carbon sp² or sp³?', 'Phenol keeps its OH', 'Keep Grignard reagents dry'],
    REAG03: 'HBr with peroxide', REAG05: 'AgF', REAG06: 'NaNO₂, then Cu₂X₂', REAG07: 'aq. KOH', REAG09: 'KCN', REAG14: 'NaOH, then H⁺', REAG15: 'Three reagents for the ring', REAG16: 'Cl₂ or Br₂', REAG11: 'KNO₂ or AgNO₂?', REAG01: 'SOCl₂', REAG02: 'HCl, HBr and HI',
    QD01: 'Name the kind of halide', QD02: 'Which reacts faster?', QD03: 'Boiling and melting points', QD04: 'Predict the product', QD05: 'Why the ring resists', QD06: 'A metal in dry ether', QD07: 'Chirality and safety facts',
    'energy-TPL02': 'Two energy curves',
    T01: 'Two number traps', T02: 'Only one chlorine leaves', T03: 'Only one OH leaves', T04: 'Heat and light', T05: 'One word changed', T06: 'Mirror twins', T07: 'Sign is not shape', T08: 'Why not H₂SO₄ with KI?', T09: 'Iodobenzene is different', T10: 'Melting is not boiling', T11: 'More chlorine, less dipole', T12: 'Count the kinds of hydrogen', T13: 'Two tie-breakers', T14: 'Three facts for one mark',
  },
  'alcohols-phenols': {
    NR04: 'Hydroboration-oxidation', NR07: 'Making aspirin', TPL01: 'Everything phenol can do', TPL02: 'Everything ethanol can do', DT01: 'Lucas test: 1°, 2° or 3°?', DT02: 'Bromine water test for phenol', DT03: 'Ferric chloride test for phenol', DT04: 'Iodoform test for ethanol', G01: 'Why phenol is more acidic than ethanol', G02: 'Why alcohols boil higher than ethers', G03: 'Why o-nitrophenol leaves with steam', G04: 'Why HI gives phenol from anisole', G05: 'Why 3° alcohols react fastest', G06: 'Why phenol needs no Lewis acid', G07: 'Bond angles around oxygen', G08: 'Why 3° alcohols resist oxidation', WE01: 'Name the alcohol, find the chiral one', WE02: 'Two ways to make an alcohol', WE03: 'Three named reactions of phenol', NR05: 'Friedel-Crafts on anisole', NR06: 'Phenol from cumene', NR08: 'Phenol from chlorobenzene, ethanol from sugar', MECH01: 'Ethanol to ethene at 443 K', MECH02: 'Ethene to ethanol', MECH03: 'Ethanol to ether at 413 K', MECH04: 'HI breaks a tert-butyl ether', CS01: 'Phenol: acidity and reactions', CS02: 'Ethers: making and breaking', WE04: 'Pick the right pair for an ether', WE05: 'What HI gives from three ethers', WE06: 'Dehydration, and a hydrogen that shifts', RT01: 'Rank four acids by pKa', RT02: 'NaBH₄ or LiAlH₄?', RT03: 'Which benzyl alcohol reacts faster?', RT04: 'Ethers boil low but still dissolve', LM01: 'A 3° halide in Williamson synthesis', LM02: '413 K or 443 K?', LM03: 'Which bond of anisole breaks?', LM04: 'Tert-butyl ethers with HI', LM05: 'Hydrogen bonds: inside or between?', LM06: 'Two orders that run opposite ways', ABC01: 'Follow C₂H₆O through two branches', ABC02: 'Break an ester, find C₆H₁₂O₂', ABC03: 'Find the compounds from C₉H₁₂', RC01: 'Two ways to add water to an alkene', RC02: 'Bromine in CS₂ or in water?', RC03: '1°, 2° and 3° alcohols, side by side', WE07: 'Order the substituted phenols', WE08: 'Five unknowns from C₂H₆O',
  },
  'aldehydes-ketones': {
    NR02: 'Aldol condensation', NR03: 'Iodoform reaction', NR07: 'HVZ reaction', TPL01: 'Everything ethanal can do', TPL02: 'Everything benzaldehyde can do', TPL03: 'Everything benzoic acid can do', G01: 'Which C=O is attacked fastest?', G02: 'Which acid is stronger?', G03: 'Groups on benzoic acid', G04: 'Boiling points at similar mass', G05: 'Why an α-hydrogen comes off', G06: 'Why acids beat phenols and alcohols', G07: 'Why benzoic acid fails Friedel-Crafts', G08: 'Why –COOH does not act like C=O', G09: 'Why aldehydes oxidise so easily', G10: 'Which –NH₂ of semicarbazide attacks?', G11: 'Acids in pairs, and long chains in water', G12: 'A ring or C=C beside –COOH', WE01: 'Tell each pair apart with one test', WE02: 'Named reactions, with equations', WE03: 'Three orders to get right', NR08: 'Methylbenzene to benzaldehyde', NR09: 'Losing CO₂ with soda-lime', NR10: 'Nitrile to aldehyde', NR12: 'Gatterman-Koch reaction', MECH01: 'HCN adds to ethanal', MECH02: 'Acid and alcohol make an ester', DT05: '2,4-DNP test', DT06: 'Sodium bisulphite test', CS01: 'The C=O group and its tests', CS02: 'Benzoic acid: strength and ring', WE04: 'One reagent, two groups', WE05: 'Find the isomer of C₅H₁₀O', WE06: 'Two chains, A to C', TW01: 'A halogen further and further away', TW02: 'Groups across the ring from –CHO', TW03: 'A CH₂ between ring and –COOH', TW04: 'Too much acid stops the reaction', LM01: 'Fehling’s on benzaldehyde', LM02: 'Low pKa means strong acid', LM03: 'Friedel-Crafts on a poor ring', LM04: 'NaBH₄ leaves esters and acids alone', LM05: 'No α-hydrogen, no aldol', LM06: 'What gives iodoform, and what does not', ABC01: 'Find the aromatic ketone', ABC02: 'Find the aldehyde with a side chain', ABC03: 'An ester that splits into matching halves', RC01: 'Aldol or Cannizzaro?', RC02: 'Clemmensen or Wolff-Kishner?', RC03: 'Tollens’, Fehling’s or iodoform?', WE07: 'Work back from ozonolysis', WE08: 'Three hard short questions',
  },
  'amines': {
    NR01: 'Hoffmann bromamide reaction', NR02: 'Carbylamine reaction', NR03: 'Bromine, nitric and sulphuric acid on aniline', NR04: 'Gabriel synthesis', NR05: 'Making a diazonium salt', DT02: 'Carbylamine test', G01: 'Ethyl amines in water', G02: 'Methyl amines in water', G03: 'Benzylamine and substituted anilines', G04: 'Why nitration of aniline gives 47% meta', G05: 'Why aniline fails Friedel-Crafts', G06: 'Boiling points of the C₃H₉N amines', G07: 'Why aniline is a weak base', G08: 'Why Gabriel fails for aryl amines', G09: 'Why aromatic diazonium salts last longer', G10: 'Which amines dissolve in water?', G11: 'Ethyl amines as gases', G12: 'Methylamine with FeCl₃', WE01: 'Name it, class it', WE02: 'Three balanced equations', WE03: 'Three orders to get right', NR06: 'Acylation of amines', NR07: 'Sandmeyer and Gatterman', NR08: 'Making an azo dye', NR09: 'Other ways to make amines', TPL01: 'Everything a diazonium salt can do', CP04: 'Nitrobenzene to benzoic acid', CS01: 'Basic strength and hydrogen bonds', CS02: 'Taming the ring, and diazonium salts', WE04: 'Find the amine with Hinsberg’s test', WE05: 'Find A, B and C', WE06: 'Three products from aniline', RT01: 'Water changes the order', RT02: 'One CH₂ changes everything', RT03: 'Methyl groups on aniline’s nitrogen', RT04: 'Boiling points across families', LM01: 'pKb runs the other way', LM02: 'Three orders that get mixed up', LM03: 'LiAlH₄ on nitrobenzene', LM04: 'Same carbons, or one less?', LM05: 'Aniline does not give pure para', LM06: 'KI and HBF₄ are not Sandmeyer', ABC01: 'Follow an aromatic amide', ABC02: 'Follow an open-chain amide', ABC03: 'Find A from four reactions', RC01: '1°, 2° and 3° amines, side by side', RC02: 'Ethanamine and aniline, side by side', RC03: 'Copper salt, copper powder or none?', WE07: 'Five unknowns, A to E', WE08: 'Putting bromine where you want it',
  },
};

const PEOPLE = /^(?:Henry|Raoult|Hoff|Dalton|Kelvin|Zaitsev|Grignard|Markovnikov|Lucas|Ziegler|Wurtz|Fittig|Finkelstein|Swarts|Sandmeyer|Friedel|Crafts|Williamson|Dow|Latimer|Mohr|Bohr|Wacker|Contact|Hund|Pauli|Daniell|Nernst|Faraday|Kohlrausch|Arrhenius|Werner|Hofmann|Gabriel|Hinsberg|Tollens|Fehling|Benedict|Cannizzaro|Clemmensen|Wolff|Kishner|Rosenmund|Stephen|Etard|Gattermann|Koch|Hell|Volhard|Zelinsky|Kolbe|Reimer|Tiemann|Haworth|Fischer|Jahn|Teller)(?![a-z])/;
/** "The Daniell cell" is in sentence case already, so its capitals are names. "Preparation of Phenol" is not. */
const SMALL = /^(?:with|from|into|than|that|when|over|versus|under|their|does|using|through|between|against|during|about|only)$/;
const isSentence = (t) => {
  if (/[=(]/.test(t)) return false;
  const rest = t.split(/[\s/()-]+/).slice(1);
  return rest.filter((w) => /^[a-z]{4,}$/.test(w) && !SMALL.test(w)).length >= Math.max(1, rest.filter((w) => /^[A-Z][a-z]{2,}/.test(w)).length);
};
const OPEN = '\uE010';
const SHUT = '\uE011';

/** A title in sentence case, with "x_2" kept as a real small letter for <Words>. */
export function tidyName(raw, keepCase = false) {
  const marked = cleanTitle(String(raw || ''))
    .replace(/\$([^$]*)\$/g, (_, m) => `$${m.replace(/_(?:\{(?:\\text\{)?([^{}]*)\}*|\\text\{([^{}]*)\}|(\w))/g, (x, a, b, c) => `${OPEN}${a || b || c}${SHUT}`)}$`)
    .replace(/(?<=\w)_(?:\{([^}]*)\}|(\w))/g, (_, a, b) => `${OPEN}${a || b}${SHUT}`);
  const text = plainText(marked).replace(/Δ\s+/g, 'Δ').replace(/'/g, '’').replace(/\s*&\s*/g, ' and ');
  const cased = keepCase || isSentence(text) ? text : text.split(/([\s/()-]+)/).map((w, i) => (i && !PEOPLE.test(w) && /^(?:[A-Z][a-z]{2,}[’a-z]*[,:;.?]?|Of|Is|At|To|In|By|As|On|Or|If|A|An|TO|BY)$/.test(w) ? w.toLowerCase() : w)).join('');
  return cased.replaceAll(OPEN, '_{').replaceAll(SHUT, '}').trim();
}

const short = (id) => String(id || '').split('-').pop();

/** The name of a card or step: the short one if there is one, else its own title made quiet. */
export const nameFor = (data, id, title) => {
  const own = NAMES[data.chapterId]?.[id] || NAMES[data.chapterId]?.[short(id)];
  return own || (title ? tidyName(title) : '');
};
export const stripNames = (data) => NAMES[data.chapterId]?.['strip-lines'] || [];

/** A line under a heading: its maths as small letters, its words left as they are. */
export const tidyNote = (raw) => (/[$_]/.test(raw || '') ? tidyName(raw, true) : raw);

/** The same name for places that take plain letters only. */
export const spoken = (name) => String(name || '').replace(/[_^]\{([^}]*)\}/g, '$1');
