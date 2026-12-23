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

/** The file's contents, or null when it is missing or empty. */
export async function loadContent(subject, id, part = 'lesson') {
  return hasContent(subject, id, part) ? FILES[`../content/${subject}/${id}/${part}.json`]() : null;
}
