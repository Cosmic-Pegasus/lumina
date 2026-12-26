import { matchPath } from 'react-router-dom';
import { STUDIOS } from './features/studios';
import { LIVE_SUBJECTS, soonAt, subjectOf } from './data/catalogue';
import { hasContent, loadContent } from './utils/content';
import { later as page } from './utils/later';
import { questionsPath } from './data/seo';

/**
 * Every page is its own download. `preload` fetches the one behind a link before it opens,
 * and the chapter's text with it, so pages arrive finished.
 */

export const PAGES = {
  home: page(() => import('./pages/HomePage')),
  subjects: page(() => import('./pages/SubjectsPage')),
  subject: page(() => import('./pages/SubjectPage')),
  chapter: page(() => import('./pages/ChapterPage')),
  questions: page(() => import('./pages/QuestionsPage')),
  summary: page(() => import('./pages/SummaryPage')),
  practice: page(() => import('./pages/PracticePage')),
  soon: page(() => import('./features/coming-soon/ComingSoon')),
  reading: page(() => import('./pages/ReadingPage')),
  writingUnit: page(() => import('./pages/WritingUnitPage')),
  writingPractice: page(() => import('./features/writing/WritingPractice')),
  missing: page(() => import('./pages/MissingPage')),
  creator: page(() => import('./pages/CreatorPage')),
};

/** [path, page]. A more exact path comes before a looser one. */
export const ROUTES = [
  ['/', 'home'],
  ['/subjects', 'subjects'],
  ['/subjects/english/dashboard', 'subject'],
  ['/subjects/english/reading/:passageId', 'reading'],
  ['/subjects/english/writing/:skillId', 'writingUnit'],
  ['/subjects/english/writing/:skillId/practice', 'writingPractice'],
  ['/subjects/english/writing/:skillId/summary', 'summary'],
  ['/subjects/:subjectId/chapters', 'subject'],
  ['/subjects/:subjectId/chapters/:chapterId', 'chapter'],
  ['/subjects/:subjectId/chapters/:chapterId/notes', 'chapter'],
  ['/subjects/:subjectId/chapters/:chapterId/questions', 'questions'],
  ['/subjects/:subjectId/chapters/:chapterId/summary', 'summary'],
  ['/subjects/:subjectId/chapters/:chapterId/practice', 'practice'],
  ['/creator', 'creator'],
];

const subjectHome = (id) => LIVE_SUBJECTS.find((s) => s.id === id).to;
/** Addresses of pages that are gone, for saved links: [old path, where it leads now]. */
export const MOVED = [
  ['/subjects/english/chapters', () => '/subjects/english/dashboard'],
  ['/subjects/:subjectId', ({ subjectId }) => (subjectOf(`/subjects/${subjectId}`) === subjectId ? subjectHome(subjectId) : '/subjects')],
  ['/subjects/english/unseen/passage/:n', ({ n }) => `/subjects/english/reading/passage-${n}`],
  ...['literature', 'unseen', 'writing', 'reading'].map((p) => [`/subjects/english/${p}`, () => '/subjects/english/dashboard']),
];

const atMost = (promise, ms) => Promise.race([promise, new Promise((r) => setTimeout(r, ms))]);

export async function preload(pathname) {
  if (soonAt(pathname)) {
    await PAGES.soon.load().catch(() => {});
    return;
  }
  const hit = ROUTES.find(([path]) => matchPath(path, pathname));
  if (!hit) {
    await PAGES.missing.load().catch(() => {});
    return;
  }
  const [, name] = hit;
  const jobs = [PAGES[name].load()];
  if (name === 'chapter') {
    const { subjectId, chapterId } = matchPath('/subjects/:subjectId/chapters/:chapterId/*', pathname).params;
    if (hasContent(subjectId, chapterId)) jobs.push(atMost(loadContent(subjectId, chapterId), 1500), STUDIOS[subjectId]?.load());
  }
  if (name === 'practice') {
    const { subjectId, chapterId } = matchPath('/subjects/:subjectId/chapters/:chapterId/practice', pathname).params;
    jobs.push(atMost(Promise.all(['practice', 'lesson'].map((p) => loadContent(subjectId, chapterId, p))), 1500));
  }
  if (name === 'questions') {
    const { subjectId, chapterId } = matchPath('/subjects/:subjectId/chapters/:chapterId/questions', pathname).params;
    if (questionsPath(subjectId, chapterId)) jobs.push(atMost(PAGES.questions.load().then((m) => Promise.all([m.loadQuestions(subjectId, chapterId), m.QUESTIONS[subjectId].load()])), 2500));
  }
  if (name === 'summary') {
    const [, , subject, area, id] = pathname.split('/');
    const folder = area === 'writing' ? area : subject;
    if (hasContent(folder, id)) jobs.push(atMost(loadContent(folder, id), 1500), atMost(import('./features/notes/Notes').then((m) => m.BODIES[folder]?.load()), 1500));
    if (folder === 'english') jobs.push(PAGES.summary.load().then((m) => m.Exam.load()), atMost(loadContent(folder, id, 'practice'), 1500));
  }
  const [, skill] = /^\/subjects\/english\/writing\/([^/]+)$/.exec(pathname) || [];
  if (skill) jobs.push(atMost(loadContent('writing', skill), 1500));
  const [, passage] = /^\/subjects\/english\/reading\/([^/]+)$/.exec(pathname) || [];
  if (passage) jobs.push(atMost(loadContent('reading', passage), 1500));
  try {
    await Promise.all(jobs);
  } catch {
    // offline or a new release: the page itself reports the problem
  }
}

/** Starts the download when a finger lands on a link or a mouse rests on it. */
export function preloadOnIntent() {
  const seen = new Set();
  let timer;
  const path = (e) => {
    const a = e.target.closest?.('a[href^="/"], [data-to]');
    return a ? a.pathname || a.dataset.to : null;
  };
  const go = (p) => {
    if (!p || seen.has(p)) return;
    seen.add(p);
    preload(p);
  };
  const over = (e) => {
    clearTimeout(timer);
    if (e.pointerType !== 'mouse') return;
    const p = path(e);
    if (p) timer = setTimeout(() => go(p), 70);
  };
  const down = (e) => go(path(e));
  document.addEventListener('pointerover', over, { passive: true });
  document.addEventListener('pointerdown', down, { passive: true });
  document.addEventListener('focusin', down);
  return () => {
    clearTimeout(timer);
    document.removeEventListener('pointerover', over);
    document.removeEventListener('pointerdown', down);
    document.removeEventListener('focusin', down);
  };
}
