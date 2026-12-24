import React, { Suspense, useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import { STUDIOS } from '../features/studios';
import { hasContent, loadContent, loadedContent } from '../utils/content';

function Lesson({ subjectId, chapterId }) {
  const [content, setContent] = useState(() => loadedContent(subjectId, chapterId));
  const [papers, setPapers] = useState(() => loadedContent(subjectId, chapterId, 'papers'));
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
  const Studio = STUDIOS[subjectId].View;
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
