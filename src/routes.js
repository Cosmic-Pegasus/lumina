import { lazy } from 'react';
import { matchPath } from 'react-router-dom';
import { STUDIOS } from './features/studios';
import { soonAt } from './data/catalogue';
import { hasContent, loadContent } from './utils/content';

/**
 * Every page is its own download. `preload` fetches the one behind a link before it opens,
 * and the chapter's text with it, so pages arrive finished.
 */
const page = (load) => ({ load, View: lazy(load) });

export const PAGES = {
  home: page(() => import('./pages/HomePage')),
  subjects: page(() => import('./pages/SubjectsPage')),
  subject: page(() => import('./pages/SubjectPage')),
  chapter: page(() => import('./pages/ChapterPage')),
  practice: page(() => import('./pages/PracticePage')),
  soon: page(() => import('./features/coming-soon/ComingSoon')),
  reading: page(() => import('./pages/ReadingPage')),
  writingUnit: page(() => import('./pages/WritingUnitPage')),
  writingPractice: page(() => import('./features/writing/WritingPractice')),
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
  ['/subjects/:subjectId/chapters', 'subject'],
  ['/subjects/:subjectId/chapters/:chapterId', 'chapter'],
  ['/subjects/:subjectId/chapters/:chapterId/notes', 'chapter'],
  ['/subjects/:subjectId/chapters/:chapterId/practice', 'practice'],
  ['/creator', 'creator'],
];

/** Addresses of pages that are gone, for saved links: [old path, where it leads now]. */
export const MOVED = [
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
  if (!hit) return;
  const [, name] = hit;
  const jobs = [PAGES[name].load()];
  if (name === 'chapter') {
    const { subjectId, chapterId } = matchPath('/subjects/:subjectId/chapters/:chapterId/*', pathname).params;
    if (hasContent(subjectId, chapterId)) jobs.push(atMost(loadContent(subjectId, chapterId), 1500), STUDIOS[subjectId]?.());
  }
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
