import { chapters } from './mockData';
import { chapterFileMap } from '../utils/contentLoader';
import { ALL_WRITING_UNITS } from '../components/WritingV2/writingV2Utils';
import { loadPhysicsProgress } from '../components/PhysicsV2/calm/physicsCalmPath';
import { loadProgress as loadChemistryProgress } from '../components/ChemistryV3/chemPath';
import { loadProgress as loadMathsProgress } from '../components/MathsV3/mathPath';
import { loadProgress as loadPeProgress } from '../components/PEV3/pePath';

/**
 * Chapters that open in the guided three-level path.
 * When a new chapter is ready, add its id here: the homepage, subject pages and search all follow.
 */
export const GUIDED = {
  physics: ['electric-charges'],
  chemistry: ['solutions', 'd-and-f-block', 'haloalkanes'],
  mathematics: ['integrals'],
  'physical-education': ['management-sporting-events', 'yoga-lifestyle'],
};

const count = (id) => (chapters[id] || []).length;
const chapterName = (subject, id) => (chapters[subject] || []).find((c) => c.id === id)?.name || id;

export const isGuided = (subject, id) => (GUIDED[subject] || []).includes(id);

/** Where a chapter opens. Older physics and PE chapters have a menu page first; the rest open their notes. */
export function chapterPath(subject, id) {
  const direct = isGuided(subject, id) || ['english', 'chemistry', 'mathematics'].includes(subject);
  return `/subjects/${subject}/chapters/${id}${direct ? '/notes' : ''}`;
}

const guidedLinks = (subject) =>
  (GUIDED[subject] || []).map((id) => ({ label: chapterName(subject, id), note: 'Guided, three levels', to: chapterPath(subject, id) }));

const rest = (subject) => {
  const guided = GUIDED[subject].length;
  return `${guided === 1 ? chapterName(subject, GUIDED[subject][0]) : `${guided} chapters`} guided, notes for ${count(subject) - guided} more`;
};

/** The subjects that are ready, in the order a prism spreads them: least bent first. */
export const LIVE_SUBJECTS = [
  {
    id: 'english',
    name: 'English',
    code: 'English Core, 301',
    to: '/subjects/english/dashboard',
    match: '/subjects/english',
    short: `${count('english')} texts, ${ALL_WRITING_UNITS.length} writing formats, reading`,
    about: 'Read the text with a guide beside you, then write answers the way the board marks them.',
    links: [
      { label: 'Literature', note: `${count('english')} texts, 40 marks`, to: '/subjects/english/literature' },
      { label: 'Writing skills', note: `${ALL_WRITING_UNITS.length} formats, 18 marks`, to: '/subjects/english/writing' },
      { label: 'Reading passages', note: 'Unseen passages, 22 marks', to: '/subjects/english/unseen' },
    ],
  },
  {
    id: 'physics',
    name: 'Physics',
    code: 'Physics, 042',
    to: '/subjects/physics/chapters',
    match: '/subjects/physics',
    short: rest('physics'),
    about: 'Derivations one line at a time, graphs you can read values from, and drills in every board format.',
    links: [
      ...guidedLinks('physics'),
      { label: 'Practice drills', note: chapterName('physics', GUIDED.physics[0]), to: `/subjects/physics/chapters/${GUIDED.physics[0]}/practice` },
      { label: 'All chapters', note: `${count('physics')} in the syllabus list`, to: '/subjects/physics/chapters' },
    ],
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    code: 'Chemistry, 043',
    to: '/subjects/chemistry/chapters',
    match: '/subjects/chemistry',
    short: rest('chemistry'),
    about: 'Laws in the words the board wants, reactions balanced in front of you, and mechanisms you can run one electron pair at a time.',
    links: [
      ...guidedLinks('chemistry'),
      { label: 'All chapters', note: `${count('chemistry')}, physical to organic`, to: '/subjects/chemistry/chapters' },
    ],
  },
  {
    id: 'mathematics',
    name: 'Mathematics',
    code: 'Mathematics, 041',
    to: '/subjects/mathematics/chapters',
    match: '/subjects/mathematics',
    short: rest('mathematics'),
    about: 'Graphs that move while you watch, one method at a time, and full answers written line by line with the marks beside them.',
    links: [
      ...guidedLinks('mathematics'),
      { label: 'All chapters', note: `${count('mathematics')} in the syllabus list`, to: '/subjects/mathematics/chapters' },
    ],
  },
  {
    id: 'physical-education',
    name: 'Physical Education',
    tab: 'Physical Ed',
    code: 'Physical Education, 048',
    to: '/subjects/physical-education/chapters',
    match: '/subjects/physical-education',
    short: rest('physical-education'),
    about: 'Brackets you can play, yoga poses that move with the breath, and answers built heading by heading.',
    links: [
      ...guidedLinks('physical-education'),
      { label: 'All chapters', note: `${count('physical-education')} in the syllabus list`, to: '/subjects/physical-education/chapters' },
    ],
  },
];

/** Subjects still being written: [{ id, name }]. The pages leave the line out when this is empty. */
export const NEXT_SUBJECTS = [];

/** Steps finished in a guided chapter, read from what the study screens save. */
export function stepsDone(subject, id) {
  if (subject === 'physics') return loadPhysicsProgress(id).completedIds.length;
  if (subject === 'mathematics') return loadMathsProgress(id).done.length;
  if (subject === 'physical-education') return loadPeProgress(id).done.length;
  if (subject === 'chemistry') return loadChemistryProgress(id).done.length;
  return 0;
}

/** "5-7 marks" stays as marks, a bare number is a percentage, words such as "Reference" stand alone. */
export const weightLabel = (w) => (typeof w === 'number' ? `${w}% weightage` : String(w || '').replace(/(\d)-(\d)/g, '$1–$2'));

const CHEM_GROUPS = { physical: 'Physical chemistry', inorganic: 'Inorganic chemistry', organic: 'Organic chemistry' };

/** Chemistry reads in its three branches; other subjects are one list. */
export function groupChapters(subject, list) {
  if (subject !== 'chemistry') return [{ title: '', items: list }];
  return Object.entries(CHEM_GROUPS)
    .map(([key, title]) => ({ title, items: list.filter((c) => (chapterFileMap.chemistry[c.id] || '').startsWith(`${key}/`)) }))
    .filter((g) => g.items.length);
}

/** Everything the search box can open. */
export const SEARCH_INDEX = [
  ...LIVE_SUBJECTS.map((s) => ({ id: s.id, subject: s.id, title: s.name, note: s.short, to: s.to })),
  ...['physics', 'chemistry', 'mathematics', 'physical-education'].flatMap((subject) =>
    chapters[subject].map((c) => ({
      id: `${subject}-${c.id}`,
      subject,
      title: c.name,
      note: `${LIVE_SUBJECTS.find((s) => s.id === subject).name}, ${isGuided(subject, c.id) ? 'guided path' : 'notes'}`,
      to: chapterPath(subject, c.id),
      first: isGuided(subject, c.id),
    }))
  ),
  { id: 'physics-practice', subject: 'physics', title: `${chapterName('physics', GUIDED.physics[0])} practice`, note: 'Physics, drills', to: `/subjects/physics/chapters/${GUIDED.physics[0]}/practice` },
  { id: 'literature', subject: 'english', title: 'Literature', note: 'English, Flamingo and Vistas', to: '/subjects/english/literature', first: true },
  { id: 'writing', subject: 'english', title: 'Writing skills', note: 'English, 18 marks', to: '/subjects/english/writing', first: true },
  { id: 'reading', subject: 'english', title: 'Reading passages', note: 'English, unseen comprehension', to: '/subjects/english/unseen' },
  ...ALL_WRITING_UNITS.map((u) => ({ id: `writing-${u.id}`, subject: 'english', title: u.title, note: `English writing, ${u.marks} marks`, to: `/subjects/english/writing/${u.id}` })),
  ...chapters.english.map((c) => ({ id: c.id, subject: 'english', title: c.name, note: `${c.book}, ${c.author}`, to: chapterPath('english', c.id) })),
];

export function searchCatalogue(query, limit = 8) {
  const q = query.trim().toLowerCase();
  if (!q) return SEARCH_INDEX.filter((x) => x.first || LIVE_SUBJECTS.some((s) => s.id === x.id));
  const score = (x) => {
    const title = x.title.toLowerCase();
    if (title.startsWith(q)) return 0;
    if (title.split(/[\s-]+/).some((w) => w.startsWith(q))) return 1;
    if (title.includes(q)) return 2;
    return x.note.toLowerCase().includes(q) ? 3 : 9;
  };
  return SEARCH_INDEX.map((x) => [score(x), x])
    .filter(([s]) => s < 9)
    .sort((a, b) => a[0] - b[0])
    .slice(0, limit)
    .map(([, x]) => x);
}
