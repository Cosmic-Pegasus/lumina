/**
 * When the site is built, every page is written out as a finished file (scripts/build-pages.mjs), so search engines
 * and slow phones get the words at once. The notes and questions in that file are kept here when the app starts, so they
 * are not worked out a second time.
 */
let built = null;

export function keepBuilt(root, path) {
  const node = root.querySelector('[data-built]');
  built = node ? { path, html: node.innerHTML } : null;
}
export const builtFor = (path) => (built?.path === path ? built.html : null);
