/** Turns an address into its finished page. Used only while the site is built, by scripts/build-pages.mjs. */
import React from 'react';
import fs from 'node:fs';
import { PassThrough } from 'node:stream';
import { renderToPipeableStream } from 'react-dom/server';
import { StaticRouter } from 'react-router-dom/server';
import App from './App';
import { LIVE_SUBJECTS, syllabus } from './data/catalogue';
import { SITE, headFor } from './data/seo';
import { BODIES } from './features/notes/Notes';
import { STUDIOS } from './features/studios';
import { PAGES, ROUTES, preload } from './routes';
import { matchPath } from 'react-router-dom';
import { hasContent, loadContent } from './utils/content';

export { allPaths, headFor } from './data/seo';

const parts = (path) => path.split('/').slice(2); // [subject, area, id, part]

/** The source files behind an address, so its own styles and code can start loading with it. */
export function filesFor(path) {
  const [subject, area, id, part] = parts(path);
  const PAGE = { home: 'HomePage', subjects: 'SubjectsPage', subject: 'SubjectPage', chapter: 'ChapterPage', questions: 'QuestionsPage', summary: 'SummaryPage', practice: 'PracticePage', reading: 'ReadingPage', writingUnit: 'WritingUnitPage', creator: 'CreatorPage', missing: 'MissingPage' };
  const name = ROUTES.find(([p]) => matchPath(p, path))?.[1] || 'missing';
  const folder = area === 'chapters' ? subject : area;
  const written = id && hasContent(folder, id);
  if (id && !written) return ['src/features/coming-soon/ComingSoon.jsx'];
  const NOTES = { 'physical-education': 'physicalEducation' };
  const files = [PAGE[name] ? `src/pages/${PAGE[name]}.jsx` : 'src/features/writing/WritingPractice.jsx'];
  const studio = { physics: 'physics/PhysicsStudio', chemistry: 'chemistry/ChemStudio', mathematics: 'maths/MathStudio', 'physical-education': 'physical-education/PeStudio', english: 'english/EnglishStudio' }[subject];
  if (name === 'chapter') files.push(`src/features/${studio}.jsx`);
  if (['summary', 'questions'].includes(name)) files.push(`src/features/notes/${NOTES[folder] || folder}.jsx`);
  if (name === 'summary' && folder === 'english') files.push('src/features/english/summary/ExamSummary.jsx');
  if (written && part !== 'practice' && name !== 'questions') files.push(`src/content/${folder}/${id}/lesson.json`);
  return files;
}

export async function render(path) {
  const [subject, area, id, part] = parts(path);
  const folder = area === 'chapters' ? subject : area;
  if (id) await Promise.all(['lesson', 'papers'].map((p) => loadContent(folder, id, p)));
  if (id && part === 'practice') await loadContent(folder, id, 'practice');
  await Promise.all([BODIES[folder]?.load(), STUDIOS[folder]?.load(), preload(path)]);
  return new Promise((resolve, reject) => {
    const out = new PassThrough({ encoding: 'utf8' });
    let html = '';
    out.on('data', (c) => { html += c; });
    // React 18 leaves empty bytes where a long dash falls on the edge of its buffer
    out.on('end', () => resolve(html.replaceAll('\0', '')));
    const { pipe } = renderToPipeableStream(<App Router={StaticRouter} location={path} />, { onAllReady: () => pipe(out), onError: reject });
  });
}

/** The picture of a lesson's own opening page, for shared links and search results. Pages without one use the site's. */
export function imageFor(path) {
  const { lesson } = headFor(path);
  const own = lesson && `/images/share/${lesson.replace('/', '-')}.png`;
  return own && fs.existsSync(`public${own}`) ? own : '/images/share.png';
}

/** What search engines read about a page as data. Everything here is also on the page. */
export function dataFor(path, site) {
  const head = headFor(path);
  const org = { '@type': 'EducationalOrganization', '@id': `${site}/#org`, name: SITE, url: `${site}/`, logo: `${site}/icon-512.png`, description: 'Free lessons, notes and questions for CBSE Class 12.' };
  const person = { '@type': 'Person', '@id': `${site}/creator#person`, name: 'Bharat Singh Rajawat', url: `${site}/creator` };
  const url = site + head.path;
  const graph = [];
  if (head.crumbs.length > 1) {
    graph.push({ '@type': 'BreadcrumbList', itemListElement: head.crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, item: site + c.path })) });
  }
  if (head.kind === 'home') {
    graph.push({ '@type': 'WebSite', '@id': `${site}/#site`, name: SITE, alternateName: ['Vesper Class 12', 'Vesper CBSE Class 12'], url: `${site}/`, inLanguage: 'en-IN', publisher: { '@id': org['@id'] } }, { ...org, founder: person });
  }
  if (head.kind === 'creator') graph.push({ '@type': 'ProfilePage', url, mainEntity: { ...person, image: `${site}/images/bharat.webp` } });
  if (head.kind === 'subject' || head.kind === 'list') {
    const items = head.kind === 'list' ? LIVE_SUBJECTS.map((s) => ({ name: s.name, to: s.to })) : syllabus(head.subject).flatMap((g) => g.items).filter((c) => c.ready);
    graph.push({ '@type': 'CollectionPage', name: head.title, description: head.description, url, inLanguage: 'en-IN', mainEntity: { '@type': 'ItemList', itemListElement: items.map((c, i) => ({ '@type': 'ListItem', position: i + 1, name: c.name, url: site + c.to })) } });
  }
  if (['lesson', 'notes', 'questions', 'passage'].includes(head.kind)) {
    graph.push({
      '@type': ['Article', 'LearningResource'], headline: head.title.replace(` | ${SITE}`, ''), description: head.description, url, mainEntityOfPage: url, inLanguage: 'en-IN', image: site + imageFor(path),
      ...(head.dates && { datePublished: `${head.dates.published}T00:00:00+05:30`, dateModified: `${head.dates.updated}T00:00:00+05:30` }),
      isAccessibleForFree: true, learningResourceType: head.kind === 'questions' ? 'Questions with answers' : head.kind === 'passage' ? 'Comprehension passage' : head.kind === 'lesson' ? 'Lesson' : 'Notes', educationalLevel: 'Class 12',
      educationalAlignment: { '@type': 'AlignmentObject', alignmentType: 'educationalSubject', targetName: head.crumbs[1].name.replace('Class 12 ', '') },
      about: { '@type': 'Thing', name: head.name }, author: person, publisher: org,
    });
  }
  return graph.length ? { '@context': 'https://schema.org', '@graph': graph } : null;
}
