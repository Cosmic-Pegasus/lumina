import React, { Suspense, startTransition, useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { chapterPath, nextTo, summaryPath, writingPath } from '../data/catalogue';
import { headFor, questionsPath, updatedOn } from '../data/seo';
import Frame from '../features/guided/Frame';
import { BODIES, Built } from '../features/notes/Notes';
import Written from '../features/notes/Written';
import { builtFor } from '../features/notes/built';
import { hasContent, loadContent, loadedContent } from '../utils/content';
import { isCalm } from '../utils/motion';
import { later } from '../utils/later';

/** English chapters have a page of their own for the days before the exam. */
export const Exam = later(() => import('../features/english/summary/ExamSummary'));

const WRITING_TIME = 1100; // the notes are set while the pen is on its last letters

function Page({ folder, id }) {
  const path = summaryPath(folder, id);
  const lesson = folder === 'writing' ? writingPath(id) : chapterPath(folder, id);
  const { name, subject } = headFor(path);
  const [html] = useState(() => builtFor(path));
  const [content, setContent] = useState(() => loadedContent(folder, id));
  const [open, setOpen] = useState(import.meta.env.SSR || isCalm());
  const [error, setError] = useState(null);

  useEffect(() => {
    if (html || content) return;
    loadContent(folder, id).then(setContent, setError);
  }, [folder, id, html, content]);
  useEffect(() => {
    if (html || open) return undefined;
    let timer;
    const show = () => startTransition(() => setOpen(true));
    // while the page is still on its way in, the pen has not started
    const look = () => { timer = document.documentElement.classList.contains('is-going') ? setTimeout(look, 60) : setTimeout(show, WRITING_TIME); };
    look();
    return () => clearTimeout(timer);
  }, [html, open]);
  if (error) throw error; // the page guard in App offers a way out

  const { View } = BODIES[folder];
  const ready = html || (open && content);
  const asked = questionsPath(folder, id);
  const next = nextTo(lesson);
  const updated = updatedOn(folder, id);
  return (
    <Frame subject={subject} title={name} backTo={lesson} backLabel="Lesson">
      <article className="nt qs gd-wr">
        <header>
          <Written />
          <h1><span className="sr-only">Quick summary of </span>{name}</h1>
          <p>Everything in the lesson on one page.{updated && ` Updated ${updated}.`}</p>
        </header>
        {html ? <Built html={html} /> : ready && <Suspense fallback={null}><div data-built="" className="qs-body"><View content={content} id={id} /></div></Suspense>}
        {ready && <footer className="nt-ways">
          <Link to={lesson}>Learn it step by step <ArrowRight size={19} aria-hidden="true" /></Link>
          {asked && <Link to={asked}>Questions with answers</Link>}
          {next && <Link to={next.to.endsWith('/notes') || next.to.includes('/writing/') ? `${next.to.replace(/\/notes$/, '')}/summary` : next.to}>Next: {next.name}</Link>}
        </footer>}
      </article>
    </Frame>
  );
}

/** The whole chapter on one page: for a quick look, for the night before, and for search engines. */
export default function SummaryPage() {
  const { subjectId, chapterId, skillId } = useParams();
  const [folder, id] = skillId ? ['writing', skillId] : [subjectId, chapterId];
  if (!BODIES[folder] || !hasContent(folder, id)) return <Navigate to={skillId ? '/subjects/english/dashboard' : `/subjects/${subjectId}/chapters`} replace />;
  if (folder === 'english') return <Suspense fallback={null}><Exam.View key={id} id={id} /></Suspense>;
  return <Page key={`${folder}/${id}`} folder={folder} id={id} />;
}
