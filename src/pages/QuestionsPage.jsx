import React, { Suspense, useEffect, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import SiteFooter from '../components/SiteFooter';
import SubjectBar from '../components/SubjectBar';
import useSiteTheme, { usePageColour } from '../components/useSiteTheme';
import { LIVE_SUBJECTS, chapterOf } from '../data/catalogue';
import { questionsPath, updatedOn } from '../data/seo';
import { Built, Sections } from '../features/notes/Notes';
import { builtFor } from '../features/notes/built';
import { hasContent, loadContent, loadedContent } from '../utils/content';
import { later } from '../utils/later';
import '../components/site.css';

const PARTS = ['lesson', 'practice', 'papers'];
export const loadQuestions = (subject, id) => Promise.all(PARTS.map((p) => loadContent(subject, id, p)));
const markText = (n) => (n ? `${String(n).replace('.5', '½')} ${n > 1 ? 'marks' : 'mark'}` : '');

function Question({ q, n }) {
  const note = [q.lead, markText(q.marks), q.from].filter(Boolean);
  return (
    <li className="nt-q">
      <div className="nt-ask">
        <h3><span>{n}.</span> <span>{q.ask}</span></h3>
        {note.length > 0 && <p className="nt-small">{note.map((x, i) => <React.Fragment key={i}>{i > 0 && ', '}{x}</React.Fragment>)}</p>}
        {q.options?.length > 0 && <ol className={`nt-options ${/^[A-D]\./.test(q.options[0]) ? 'is-lettered' : ''}`}>{q.options.map((o, i) => <li key={i}>{o}</li>)}</ol>}
      </div>
      <div className="nt-answer">
        <b>Answer</b>
        {q.answer && <div>{q.answer}</div>}
        {q.right && <div className="nt-right">{q.right}</div>}
      </div>
    </li>
  );
}

/** Every question of a chapter, numbered through the page, each with its full answer. */
function List({ groups }) {
  let n = 0;
  return <Sections label="On this page" list={groups.map((g) => ({ ...g, node: <ol className="nt-qs">{g.items.map((q) => { n += 1; return <Question key={n} q={q} n={n} />; })}</ol> }))} />;
}

const body = (load) => later(() => load().then(({ questions }) => ({
  default: ({ files, id }) => <List groups={questions(files, id).filter((g) => g.items.length)} />,
})));
export const QUESTIONS = {
  english: body(() => import('../features/notes/english')),
  physics: body(() => import('../features/notes/physics')),
  chemistry: body(() => import('../features/notes/chemistry')),
  mathematics: body(() => import('../features/notes/mathematics')),
  'physical-education': body(() => import('../features/notes/physicalEducation')),
};

function Page({ subject, chapter }) {
  const path = questionsPath(subject, chapter.id);
  const live = LIVE_SUBJECTS.find((s) => s.id === subject);
  const lesson = path.replace(/questions$/, 'notes');
  const page = useRef(null);
  const [mode] = useSiteTheme();
  const [html] = useState(() => builtFor(path));
  const [files, setFiles] = useState(() => {
    const now = PARTS.map((p) => loadedContent(subject, chapter.id, p));
    return now[0] ? Object.fromEntries(PARTS.map((p, i) => [p, now[i]])) : null;
  });
  const [error, setError] = useState(null);
  usePageColour(page, [subject, mode]);
  useEffect(() => {
    if (html || files) return;
    loadQuestions(subject, chapter.id).then((all) => setFiles(Object.fromEntries(PARTS.map((p, i) => [p, all[i]]))), setError);
  }, [subject, chapter.id, html, files]);
  if (error) throw error; // the page guard in App offers a way out

  const { View } = QUESTIONS[subject];
  const updated = updatedOn(subject, chapter.id);
  return (
    <div ref={page} className="sk pg has-bar nt-page" data-subject={subject} data-mode={mode}>
      <main className="wr nt">
        <header className="nt-top">
          <Link to={live.to} className="sj-back"><ArrowLeft size={16} aria-hidden="true" /> {live.name}</Link>
          <h1>{chapter.name} questions and answers</h1>
          <p>Class 12 {live.name}. Cover the answer, write your own, then compare it with the one the board wants.</p>
          {updated && <p className="nt-date">Updated {updated}</p>}
          <div className="sj-acts">
            <Link to={lesson} className="bt">Learn the chapter <ArrowRight size={18} aria-hidden="true" /></Link>
            {hasContent(subject, chapter.id, 'practice') && <Link to={path.replace(/questions$/, 'practice')} className="bt is-plain">Practise one at a time</Link>}
          </div>
        </header>
        {html ? <Built html={html} /> : files && <Suspense fallback={null}><div data-built=""><View files={files} id={chapter.id} /></div></Suspense>}
      </main>
      <SiteFooter />
      <SubjectBar active={subject} />
    </div>
  );
}

/** The questions of one chapter with their answers, to read or to test yourself with. */
export default function QuestionsPage() {
  const { subjectId, chapterId } = useParams();
  const chapter = chapterOf(subjectId, chapterId);
  if (!questionsPath(subjectId, chapterId)) return <Navigate to={`/subjects/${subjectId}/chapters`} replace />;
  return <Page key={`${subjectId}/${chapterId}`} subject={subjectId} chapter={chapter} />;
}
