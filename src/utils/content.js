import filled from 'virtual:filled-content';

/**
 * Lessons are plain JSON files, each downloaded only when it is opened:
 *
 *   src/content/<subject>/<chapter>/lesson.json     the lesson
 *   src/content/<subject>/<chapter>/practice.json   practice questions (English, writing and physics)
 *   src/content/<subject>/<chapter>/papers.json     past-paper questions (chemistry, maths and physical education)
 *
 * An empty file counts as not written yet. See `contentFiles` in vite.config.js.
 */
const FILES = import.meta.glob('../content/*/*/{lesson,practice,papers}.json', { import: 'default' });
const FILLED = new Set(filled);

export const hasContent = (subject, id, part = 'lesson') => FILLED.has(`${subject}/${id}/${part}.json`);

const LOADED = new Map();
/** The file's contents when it has already been read, for a page that must show them at once. */
export const loadedContent = (subject, id, part = 'lesson') => LOADED.get(`${subject}/${id}/${part}`) || null;

/** The file's contents, or null when it is missing or empty. */
export async function loadContent(subject, id, part = 'lesson') {
  if (!hasContent(subject, id, part)) return null;
  const file = await FILES[`../content/${subject}/${id}/${part}.json`]();
  LOADED.set(`${subject}/${id}/${part}`, file);
  return file;
}
