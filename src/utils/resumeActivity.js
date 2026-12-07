const LAST_ACTIVITY_KEY = 'lumina-last-activity';
export const LAST_ACTIVITY_EVENT = 'lumina-last-activity-updated';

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
    localStorage.setItem(LAST_ACTIVITY_KEY, JSON.stringify(payload));
    window.dispatchEvent(new CustomEvent(LAST_ACTIVITY_EVENT, { detail: payload }));
  } catch {
    // Ignore storage quota / privacy errors
  }
}

export function getLastActivity() {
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

export function clearLastActivity() {
  try {
    localStorage.removeItem(LAST_ACTIVITY_KEY);
    window.dispatchEvent(new CustomEvent(LAST_ACTIVITY_EVENT, { detail: null }));
  } catch {
    // Ignore
  }
}

