import { chapters } from '../data/chapters';

const RECENT_KEY = 'lumina-recent-activity';
const LAST_ACTIVITY_KEY = 'lumina-last-activity';
const LAST_ACTIVITY_EVENT = 'lumina-last-activity-updated';

/**
 * Persist the student's most recent study/practice location so the home screen
 * can offer a direct "Continue where you left off" shortcut.
 */
export function recordLastActivity(entry) {
  if (!entry?.path || !entry?.title) return;
  const payload = {
    path: String(entry.path),
    title: String(entry.title),
    section: entry.section ? String(entry.section) : 'English Studio',
    detail: entry.detail ? String(entry.detail) : '',
    updatedAt: Date.now(),
  };
  try {
    const recent = [payload, ...getRecentActivity().filter((r) => r.path !== payload.path)].slice(0, 6);
    localStorage.setItem(RECENT_KEY, JSON.stringify(recent));
    localStorage.setItem(LAST_ACTIVITY_KEY, JSON.stringify(payload));
    window.dispatchEvent(new CustomEvent(LAST_ACTIVITY_EVENT, { detail: payload }));
  } catch {
    // Ignore storage quota / privacy errors
  }
}

/** False for pages that no longer exist, such as a chapter whose old notes were taken down. */
function stillOpens({ path }) {
  const [, area, subject, page, id] = path.split('/');
  if (area !== 'subjects') return false;
  return page !== 'chapters' || !id || Boolean(chapters[subject]?.some((c) => c.id === id && c.ready));
}

/** The last few chapters opened, newest first. */
export function getRecentActivity() {
  try {
    const list = JSON.parse(localStorage.getItem(RECENT_KEY));
    const known = Array.isArray(list) ? list.filter((r) => r?.path && r?.title) : [];
    const last = known.length ? [] : [getLastActivity()].filter(Boolean);
    return [...known, ...last].filter(stillOpens).map((r) => ({ ...r, detail: (r.detail || '').replace(/ · /g, ', ') }));
  } catch {
    return [];
  }
}

function getLastActivity() {
  try {
    const raw = localStorage.getItem(LAST_ACTIVITY_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.path || !parsed?.title) return null;
    return parsed;
  } catch {
    return null;
  }
}

