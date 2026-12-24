# Vesper

A study app for CBSE Class 12: Physics, Chemistry, Maths, English and Physical Education. Lessons go one step at a time, with practice and past-paper questions. Progress is saved in the browser; there is no server.

Built with React 18, Vite 5 and Tailwind CSS.

## Run it

You need Node 20 or newer.

```
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Starts the app with live reload |
| `npm run build` | Builds the site into `dist/`, then writes every page out as its own file |
| `npm run preview` | Serves the built site |
| `npm run lint` | Checks the code |
| `npm run check:diagrams` | Checks every physics diagram file |
| `npm run check:molecules` | Checks the organic chemistry structures and redraws `structures.json` |

## Folders

```
src/
  main.jsx, App.jsx, routes.js   start-up and the list of pages
  pages/                         one file per page
  components/                    the site around the lessons: navbar (NavLine.jsx is its line), footer, search, chapter lists
    chapters/                    how each subject lists its chapters: bookshelf, circuit, molecule, protractor, running track
    journey/                     moving between pages as if they were one place, with the line carried along; lens.js opens a page out of search;
                                 glide.js does the same between the steps of a lesson
      acts.js                    how a chapter opens in each subject (handwriting, charges, a carbon chain, rolling circles, runners)
      letters.js                 the joined-up handwriting, one stroke per letter
  features/                      the lesson screens, one folder per subject
    guided/                      the lesson frame of every subject; lines.js draws the progress line of each one
    lesson/                      reading a chapter as steps, and the words said between them
    notes/                       a whole chapter on one page, under its three levels, and its questions with answers; one file per subject
    coming-soon/                 the page a chapter shows until its lesson is written
    creator/                     the creator page: the line portrait, the line down the page, the suggestion sheet; Signature.jsx links to it from the home page
    drawings/                    the moving drawing of every chapter, used by coming soon and search
    english/  writing/  physics/  chemistry/  maths/  physical-education/
  content/                       the lessons themselves, as JSON
    <subject>/<chapter>/lesson.json, practice.json, papers.json
  data/                          chapters.js (the syllabus), catalogue.js (subjects, links, search) and seo.js (what each page is called in search results)
  utils/                         loading content, last activity, maths text; motion.js decides whether the site moves
docs/                            how to write new content for each subject
scripts/                         the two content checkers, and dates.mjs and build-pages.mjs, the first and last steps of the build
public/                          files served as they are
```

## Add a chapter

Every chapter already has a folder in `src/content/` with empty files waiting in it.

1. Write the lesson by following the guide for its subject in `docs/`.
2. Paste it into that chapter's `lesson.json` and save.
3. Do the same for the file beside it when you have the questions: `practice.json` for English, writing and physics, or `papers.json` for chemistry, maths and physical education.

There is nothing to switch on. A chapter whose `lesson.json` is empty shows a coming-soon page with its own drawing (`src/features/drawings/scenes.js`); once it has content the lesson opens from the subject page and search. Put all the batches of a lesson in one list: `[ {batch 1}, {batch 2}, ... ]`.

- Physics figures go in `src/content/physics/<chapter-id>/diagrams/`. Run `npm run check:diagrams` after adding them. In development, `/dev/physics-diagrams` shows them all.
- After pasting an organic chemistry lesson, run `npm run check:molecules`. It checks the structures and draws them.

## Put it online

`netlify.toml` and `vercel.json` are ready for either host. Every page is a file of its own, old addresses lead to their new ones, and a wrong address gets `404.html`.

## Search engines

`npm run build` renders each page and saves it with its own title, description, address and data, so Google reads the full notes without running the app. It also writes `sitemap.xml` and `robots.txt`.

- A new lesson needs nothing extra: once `lesson.json` is filled it gets a notes page, a questions page and a place in the sitemap. Empty chapters are kept out of search until then.
- `src/data/dates.json` holds the date each lesson last changed, shown on its page and in the sitemap. The build updates it; commit it with the lesson.
- A lesson's own share picture is `public/images/share/<subject>-<chapter>.png`, a 1200 by 630 screenshot of its opening page. Without one, the site's picture is used.
- Titles and descriptions are in `src/data/seo.js`. The build stops if two pages have the same title.
- The site's address, vesper.co.in, is in `scripts/site-url.mjs`. Another custom domain added in Vercel is picked up on the next deploy; elsewhere set `SITE_URL`.

## Animations

They play on every device, even one that asks for less motion, because the lessons teach with them. Such a student is told once and can turn them off, and anyone can do so in the footer. Code asks `isCalm()` or `useCalm()` from `src/utils/motion.js`, and css uses `[data-still]`; never use `prefers-reduced-motion`.
