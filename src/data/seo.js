import { chapters } from './chapters';
import dates from './dates.json';
import { LIVE_SUBJECTS, chapterPath, soonAt, summaryPath, writingName, writingPath } from './catalogue';
import { ALL_WRITING_UNITS } from '../features/writing/writingUnits';
import { hasContent } from '../utils/content';

/**
 * What each address is called: in the browser tab, in search results, and when a link is shared.
 * The build writes the same words into the page's own file (scripts/build-pages.mjs).
 * Titles use the words students type. Keep every one different, true to its page, and under about 65 letters.
 */
export const SITE = 'Vesper';

const NUMBERED = { physics: 'Chapter', chemistry: 'Chapter', mathematics: 'Chapter', 'physical-education': 'Unit' };
const SAY = { mathematics: 'Maths' };
const say = (subject) => SAY[subject] || LIVE_SUBJECTS.find((s) => s.id === subject).name;

const HOLDS = {
  physics: ['Notes, Formulas and Derivations', 'definitions in board words, every formula with when to use it, derivations line by line, and the mistakes that lose marks'],
  mathematics: ['Notes, Formulas and Methods', 'all the formulas, each type of question with its first line, and the mistakes that lose marks'],
  'physical-education': ['Notes and Important Points', 'every idea in plain words, key terms, answers written heading by heading, and the facts to remember'],
};
const CHEMISTRY = {
  physical: ['Notes, Formulas and Derivations', 'definitions, laws, every formula with when to use it, and derivations line by line'],
  inorganic: ['Notes, Reactions and Tables', 'definitions, preparations with balanced equations, tables to learn, and the exceptions the board asks about'],
  organic: ['Notes, Reactions and Mechanisms', 'named reactions, reagents, mechanisms step by step, and tests to tell compounds apart'],
};

/** The page of questions and answers for a chapter, or null when its lesson is not written. */
export const questionsPath = (subject, id) =>
  (subject !== 'writing' && subject !== 'reading' && LIVE_SUBJECTS.some((s) => s.id === subject) && hasContent(subject, id) ? `/subjects/${subject}/chapters/${id}/questions` : null);

/** When a lesson was published and last changed. scripts/dates.mjs keeps the list. */
const datesOf = (subject, id) => dates[`${subject}/${id}`];
/** "24 December 2026", as it is shown on the lesson's pages. */
export const updatedOn = (subject, id) => {
  const day = datesOf(subject, id)?.updated;
  return day ? new Date(`${day}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : null;
};

const shorten = (name) => name.replace(/^The d- and f-Block/, 'd and f Block');
const home = { name: 'Home', path: '/' };
const crumbOf = (subject) => ({ name: `Class 12 ${say(subject)}`, path: LIVE_SUBJECTS.find((s) => s.id === subject).to });

/** The lesson itself, one step at a time. The summary holds the notes, so the two pages have different names. */
const lessonHead = (name, about, rest) => ({
  kind: 'lesson', index: true, ...rest,
  title: `${name} Class 12 ${name.length > 32 ? 'Step by Step' : 'Explained Step by Step'}`,
  description: `${about}: a lesson in three levels, from the first idea to full board answers. One small step at a time, with questions to try as you go.`,
});
const summaryCrumb = (path) => ({ name: 'Quick summary', path });

function chapterHead(subject, c, part) {
  const name = shorten(c.name);
  const n = chapters[subject].indexOf(c) + 1;
  const lesson = chapterPath(subject, c.id);
  const long = name.length > 32; // so the words students search for are not cut off
  const crumbs = [home, crumbOf(subject), { name: c.name, path: lesson }];
  if (part === 'questions') {
    return {
      kind: 'questions', name: c.name, subject, path: questionsPath(subject, c.id), index: true, crumbs: [...crumbs, { name: 'Questions and answers', path: questionsPath(subject, c.id) }],
      title: subject === 'english' ? `${name} Class 12 Question Answers` : `${name} Class 12 ${long ? '' : 'Important '}Questions with Answers`,
      description: subject === 'english'
        ? `${c.name} by ${c.author}, Class 12 English ${c.book}: short and long answer questions with full model answers, and the points the CBSE board gives marks for.`
        : `Class 12 ${say(subject)} ${NUMBERED[subject]} ${n}, ${c.name}: important questions with step by step answers, sorted by marks, for the CBSE board exam.`,
    };
  }
  const path = summaryPath(subject, c.id);
  if (part !== 'summary') {
    const about = subject === 'english' ? `${c.name} by ${c.author}, Class 12 English ${c.book}` : `Class 12 ${say(subject)} ${NUMBERED[subject]} ${n}, ${c.name}`;
    return lessonHead(name, about, { name: c.name, subject, path: lesson, crumbs });
  }
  crumbs.push(summaryCrumb(path));
  if (subject === 'english') {
    const poem = c.type === 'Poem';
    return {
      kind: 'notes', name: c.name, subject, path, index: true, crumbs,
      title: poem ? `${name} Class 12 Summary, Explanation, Poetic Devices` : `${name} Class 12 Summary${long ? ' and Notes' : ', Notes and Word Meanings'}`,
      description: `${c.name} by ${c.author}, Class 12 English ${c.book}: ${poem ? 'a line by line explanation in simple English, poetic devices, themes and word meanings' : 'a scene by scene summary in simple English, characters, themes and word meanings'}, with answers for the CBSE board.`,
    };
  }
  const [holds, about] = subject === 'chemistry' ? CHEMISTRY[c.branch] : HOLDS[subject];
  return {
    kind: 'notes', name: c.name, subject, path, index: true, crumbs,
    title: `${name} Class 12 ${long ? 'Notes' : holds}`,
    description: `Class 12 ${say(subject)} ${NUMBERED[subject]} ${n}, ${c.name}: ${about}. Made for the CBSE board exam.`,
  };
}

const SUBJECTS = {
  english: ['Class 12 English Notes: Flamingo, Vistas and Writing Skills', 'Class 12 English Core for CBSE: summaries, themes and question answers for Flamingo and Vistas, formats for notice, letter, article and report writing, and unseen passages.'],
  physics: ['Class 12 Physics Notes, Formulas and Questions by Chapter', 'Class 12 Physics for CBSE, chapter by chapter: derivations one line at a time, formulas, graphs you can read values from, and questions in every board format.'],
  chemistry: ['Class 12 Chemistry Notes, Reactions and Questions by Chapter', 'Class 12 Chemistry for CBSE: physical, inorganic and organic chapters with laws in board words, balanced reactions, mechanisms and past paper questions with answers.'],
  mathematics: ['Class 12 Maths Notes, Formulas and Questions by Chapter', 'Class 12 Maths for CBSE, chapter by chapter: formulas, one method at a time, and full solutions written line by line with the marks beside them.'],
  'physical-education': ['Class 12 Physical Education Notes and Questions by Unit', 'Class 12 Physical Education for CBSE, unit by unit: fixtures you can draw, yoga poses and their benefits, and answers built heading by heading.'],
};

const WRITING = {
  notice: 'Notice Writing Class 12 Format, Examples and Samples',
  invitations: 'Invitation Writing Class 12 Format, Formal and Informal',
  reply: 'Reply to Invitation Class 12 Format, Acceptance and Refusal',
  letter_to_editor: 'Letter to the Editor Class 12 Format and Examples',
  job_application: 'Job Application Class 12 Format with Bio-Data and Examples',
  article: 'Article Writing Class 12 Format, Examples and Topics',
  report: 'Report Writing Class 12 Format and Examples',
};

const PAGES = {
  '/': { kind: 'home', title: 'Class 12 CBSE Notes and Important Questions', description: 'Free CBSE Class 12 notes and lessons for Physics, Chemistry, Maths, English and Physical Education. Learn one step at a time, then practise board questions with answers.', crumbs: [] },
  '/subjects': { kind: 'list', title: 'All CBSE Class 12 Subjects: Notes, Lessons and Questions', description: 'Choose your Class 12 subject: Physics, Chemistry, Maths, English or Physical Education. See the CBSE exam date for each one and open its chapters.', crumbs: [home, { name: 'All subjects', path: '/subjects' }] },
  '/creator': { kind: 'creator', title: 'Bharat Singh Rajawat, Creator of Vesper', description: 'Vesper was made by Bharat Singh Rajawat, for students of CBSE Class 12.', crumbs: [home, { name: 'Creator', path: '/creator' }] },
};

const hidden = (path, title) => ({ kind: 'other', path, title, description: '', index: false, crumbs: [] });

function find(path) {
  if (PAGES[path]) return { path, index: true, ...PAGES[path] };
  const subject = LIVE_SUBJECTS.find((s) => s.to === path);
  if (subject) {
    const [title, description] = SUBJECTS[subject.id];
    return { kind: 'subject', name: say(subject.id), subject: subject.id, path, index: true, title, description, crumbs: [home, crumbOf(subject.id)] };
  }
  const soon = soonAt(path);
  if (soon) return hidden(path, `${soon.name}, coming soon`);
  const [, area, id, page, item, part] = path.split('/');
  if (area !== 'subjects' || !item) return hidden(path, 'This page is not here');
  if (page === 'chapters') {
    const c = chapters[id]?.find((x) => x.id === item);
    if (!c) return hidden(path, 'This page is not here');
    // the drills hold the same questions as the questions page, one at a time
    return part === 'practice' ? hidden(path, `${c.name} practice`) : chapterHead(id, c, part);
  }
  if (page === 'writing') {
    const u = ALL_WRITING_UNITS.find((x) => x.id === item);
    if (!u) return hidden(path, 'This page is not here');
    const name = writingName(u);
    if (part === 'practice') return hidden(path, `${name} practice`);
    const crumbs = [home, crumbOf('english'), { name, path: writingPath(u.id) }];
    if (part !== 'summary') return lessonHead(name, `${name}, Class 12 English`, { name, subject: 'english', path: writingPath(u.id), crumbs });
    return { kind: 'notes', name, subject: 'english', path: summaryPath('writing', u.id), index: true, title: WRITING[u.id], description: `${name} for Class 12 English: the CBSE format, templates to fill in, solved examples, how the ${u.marks} marks are given, and mistakes to avoid.`, crumbs: [...crumbs, summaryCrumb(summaryPath('writing', u.id))] };
  }
  const c = chapters.reading.find((x) => x.id === item);
  if (page !== 'reading' || !c) return hidden(path, 'This page is not here');
  return { kind: 'passage', name: c.name, subject: 'english', path, index: true, title: 'Unseen Passage for Class 12 with Questions and Answers', description: 'An unseen passage for Class 12 English in the CBSE pattern, with every question answered and explained, and the words worth learning from it.', crumbs: [home, crumbOf('english'), { name: c.name, path }] };
}

export function headFor(pathname) {
  const head = find(pathname.replace(/(.)\/$/, '$1'));
  if (['lesson', 'notes', 'questions', 'passage'].includes(head.kind)) {
    const [, , subject, area, id] = head.path.split('/');
    head.lesson = `${area === 'chapters' ? subject : area}/${id}`;
    head.dates = dates[head.lesson];
  }
  return { ...head, title: head.title.includes(SITE) ? head.title : `${head.title} | ${SITE}` };
}

/** Every address with a page of its own. */
export function allPaths() {
  const out = [...Object.keys(PAGES), ...LIVE_SUBJECTS.map((s) => s.to)];
  LIVE_SUBJECTS.forEach(({ id }) => chapters[id].forEach((c) => {
    out.push(chapterPath(id, c.id));
    if (questionsPath(id, c.id)) out.push(summaryPath(id, c.id), questionsPath(id, c.id));
    if (hasContent(id, c.id, 'practice')) out.push(`/subjects/${id}/chapters/${c.id}/practice`);
  }));
  chapters.reading.forEach((c) => out.push(chapterPath('reading', c.id)));
  ALL_WRITING_UNITS.forEach((u) => {
    out.push(writingPath(u.id));
    if (hasContent('writing', u.id)) out.push(summaryPath('writing', u.id));
    if (hasContent('writing', u.id, 'practice')) out.push(`${writingPath(u.id)}/practice`);
  });
  return out;
}
