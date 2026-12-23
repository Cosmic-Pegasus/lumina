import React, { lazy, Suspense, useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { STUDIOS } from '../features/studios';
import { hasContent, loadContent } from '../utils/content';

const VIEWS = Object.fromEntries(Object.entries(STUDIOS).map(([subject, load]) => [subject, lazy(load)]));

function Lesson({ subjectId, chapterId }) {
  const [content, setContent] = useState(null);
  const [papers, setPapers] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let live = true;
    loadContent(subjectId, chapterId).then((c) => live && setContent(c), (e) => live && setError(e));
    // Past papers are an extra: the lesson opens without waiting for them
    loadContent(subjectId, chapterId, 'papers').then((p) => live && setPapers(p), () => {});
    return () => {
      live = false;
    };
  }, [subjectId, chapterId]);

  if (error) throw error; // the page guard in App offers a way out
  if (!content) return <div className="app-wait" />;
  const Studio = VIEWS[subjectId];
  return <Studio content={content} chapterId={chapterId} papers={papers} />;
}

/** Opens one chapter in its subject's lesson screen. A chapter the syllabus does not have leads back to the subject. */
export default function ChapterPage() {
  const { subjectId, chapterId } = useParams();
  if (!STUDIOS[subjectId] || !hasContent(subjectId, chapterId)) return <Navigate to={`/subjects/${subjectId}/chapters`} replace />;
  return (
    <Suspense fallback={<div className="app-wait" />}>
      <Lesson key={`${subjectId}/${chapterId}`} subjectId={subjectId} chapterId={chapterId} />
    </Suspense>
  );
}
