import { chapters } from './chapters';
import { ALL_WRITING_UNITS } from '../features/writing/writingUnits';
import { hasContent } from '../utils/content';

const ready = (subject) => chapters[subject].filter((c) => c.ready);
const lessons = (n) => `${n} ${n === 1 ? 'lesson' : 'lessons'}`;

export const chapterPath = (subject, id) => (subject === 'reading' ? `/subjects/english/reading/${id}` : `/subjects/${subject}/chapters/${id}/notes`);
export const writingPath = (id) => `/subjects/english/writing/${id}`;
/** The page with the whole lesson on it at once. */
export const summaryPath = (folder, id) => `${folder === 'writing' ? writingPath(id) : `/subjects/${folder}/chapters/${id}`}/summary`;
export const writingName = (u) => u.title.replace(/ \(.*\)/, '');

/** The subjects, in the order a prism spreads them: least bent first. */
export const LIVE_SUBJECTS = [
  {
    id: 'english',
    name: 'English',
    to: '/subjects/english/dashboard',
    note: `${ready('english').length} texts, ${ALL_WRITING_UNITS.length} writing formats, reading`,
    about: 'Read the text with a guide beside you, then write answers the way the board marks them.',
  },
  {
    id: 'physics',
    name: 'Physics',
    to: '/subjects/physics/chapters',
    note: lessons(ready('physics').length),
    about: 'Derivations one line at a time, graphs you can read values from, and drills in every board format.',
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    to: '/subjects/chemistry/chapters',
    note: lessons(ready('chemistry').length),
    about: 'Laws in the words the board wants, reactions balanced in front of you, and mechanisms you can run one electron pair at a time.',
  },
  {
    id: 'mathematics',
    name: 'Mathematics',
    to: '/subjects/mathematics/chapters',
    note: lessons(ready('mathematics').length),
    about: 'Graphs that move while you watch, one method at a time, and full answers written line by line with the marks beside them.',
  },
  {
    id: 'physical-education',
    name: 'Physical Education',
    tab: 'Physical Ed',
    to: '/subjects/physical-education/chapters',
    note: lessons(ready('physical-education').length),
    about: 'Brackets you can play, yoga poses that move with the breath, and answers built heading by heading.',
  },
];

// Where each study screen keeps its progress: read directly, so listing chapters never loads the lessons themselves
const PROGRESS = {
  physics: ['lumina-phc-progress-', 'completedIds'],
  chemistry: ['lumina-chem-progress-', 'done'],
  mathematics: ['lumina-math-progress-', 'done'],
  'physical-education': ['lumina-pe-progress-', 'done'],
};

/** Steps finished in a chapter, read from what the study screens save. */
function stepsDone(subject, id) {
  if (!PROGRESS[subject]) return 0;
  const [prefix, field] = PROGRESS[subject];
  try {
    const done = JSON.parse(localStorage.getItem(prefix + id))?.[field];
    return Array.isArray(done) ? done.length : 0;
  } catch {
    return 0;
  }
}

/** The subject a path belongs to, or null. */
export const subjectOf = (path) => LIVE_SUBJECTS.find((s) => path.startsWith(`/subjects/${s.id}`))?.id || null;

const CHEM_BRANCHES = [
  ['physical', 'Physical chemistry'],
  ['inorganic', 'Inorganic chemistry'],
  ['organic', 'Organic chemistry'],
];

/** Every chapter of a subject in syllabus order, written or not: [{ title, items: [{ id, name, to, ready, done, note }] }]. */
export function syllabus(subject) {
  const item = (folder) => (c) => {
    const note = c.author || (/%$/.test(c.weightage) ? `${c.weightage} weightage` : c.weightage);
    return { id: c.id, name: c.name, to: chapterPath(folder, c.id), ready: c.ready, done: stepsDone(subject, c.id), note };
  };
  if (subject === 'english') {
    const texts = (book, type) => chapters.english.filter((c) => c.book === book && c.type === type).map(item('english'));
    const formats = ALL_WRITING_UNITS.map((u) => ({ id: u.id, name: writingName(u), to: writingPath(u.id), ready: hasContent('writing', u.id), done: 0, note: `${u.marks} marks` }));
    return [
      { title: 'Flamingo prose', items: texts('Flamingo', 'Prose') },
      { title: 'Flamingo poems', items: texts('Flamingo', 'Poem') },
      { title: 'Vistas', items: texts('Vistas', 'Prose') },
      { title: 'Reading and writing', items: [...chapters.reading.map(item('reading')), ...formats] },
    ];
  }
  if (subject !== 'chemistry') return [{ title: '', items: chapters[subject].map(item(subject)) }];
  return CHEM_BRANCHES.map(([branch, title]) => ({ title, items: chapters.chemistry.filter((c) => c.branch === branch).map(item('chemistry')) }));
}

export const chapterOf = (subject, id) => chapters[subject]?.find((c) => c.id === id);

/** The next written lesson after the one at `path`, going round to the first again: { name, to }. */
export function nextTo(path) {
  const list = syllabus(subjectOf(path)).flatMap((g) => g.items).filter((c) => c.ready);
  return list.length > 1 ? list[(list.findIndex((c) => c.to === path) + 1) % list.length] : null;
}

/** The first lesson of a subject that is written. */
export const firstLesson = (subject) => syllabus(subject).flatMap((g) => g.items).find((c) => c.ready);

const folders = (subject) => (subject === 'english' ? ['english', 'reading'] : [subject]);

/** The chapters still being written: [{ name, to }]. */
export const comingSoon = (subject) =>
  folders(subject).flatMap((folder) => chapters[folder].filter((c) => !c.ready).map((c) => ({ name: c.name, to: chapterPath(folder, c.id) })));

/** What the coming-soon page needs when `pathname` leads to a lesson or practice that is not written yet. Otherwise null. */
export function soonAt(pathname) {
  const [, area, subject, page, id, part] = pathname.split('/');
  if (area !== 'subjects' || !id || !LIVE_SUBJECTS.some((s) => s.id === subject)) return null;
  const folder = page === 'chapters' ? subject : page;
  const item = folder === 'writing' ? ALL_WRITING_UNITS.find((u) => u.id === id) : chapters[folder]?.find((c) => c.id === id);
  if (!item) return null;
  const name = item.name || writingName(item);
  if (!hasContent(folder, id)) {
    const { author, weightage = '' } = item;
    const note = author ? `By ${author}` : /%$/.test(weightage) ? `${weightage} weightage in the board paper` : weightage && `${weightage} in the board paper`;
    return { subject, id, name, note };
  }
  if (part !== 'practice' || !['english', 'physics', 'writing'].includes(folder) || hasContent(folder, id, 'practice')) return null;
  return { subject, id, name: `Practice for ${name}`, lesson: folder === 'writing' ? writingPath(id) : chapterPath(folder, id) };
}

/** Everything the search box can open. */
const SEARCH_INDEX = [
  ...LIVE_SUBJECTS.map((s) => ({ id: s.id, subject: s.id, title: s.name, note: s.note, to: s.to, first: true })),
  ...LIVE_SUBJECTS.filter((s) => s.id !== 'english').flatMap((s) =>
    ready(s.id).map((c) => ({ id: `${s.id}-${c.id}`, subject: s.id, title: c.name, note: `${s.name}, full lesson`, to: chapterPath(s.id, c.id), first: true }))
  ),
  { id: 'physics-practice', subject: 'physics', title: 'Electric Charges and Fields practice', note: 'Physics, drills', to: '/subjects/physics/chapters/electric-charges/practice' },
  ...ready('reading').map((c) => ({ id: c.id, subject: 'english', title: c.name, note: 'English, unseen comprehension', to: chapterPath('reading', c.id), first: true })),
  ...ALL_WRITING_UNITS.map((u) => ({ id: `writing-${u.id}`, subject: 'english', title: u.title, note: `English writing, ${u.marks} marks`, to: writingPath(u.id) })),
  ...ready('english').map((c) => ({ id: c.id, subject: 'english', title: c.name, note: `${c.book}, ${c.author}`, to: chapterPath('english', c.id) })),
  ...LIVE_SUBJECTS.flatMap((s) => comingSoon(s.id).map((c) => ({ id: `soon-${c.to}`, subject: s.id, title: c.name, note: `${s.name}, coming soon`, to: c.to }))),
];

/** What students call a subject. */
const ALSO = { mathematics: ['maths'], 'physical-education': ['pe', 'phys ed', 'sports'] };

export function searchCatalogue(query, limit = 8) {
  const q = query.trim().toLowerCase();
  if (!q) return SEARCH_INDEX.filter((x) => x.first);
  const score = (x) => {
    const title = x.title.toLowerCase();
    if (title.startsWith(q) || (x.id === x.subject && ALSO[x.id]?.some((n) => n.startsWith(q)))) return 0;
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
