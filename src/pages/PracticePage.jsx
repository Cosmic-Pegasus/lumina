import React, { useEffect, useState } from 'react';
import { Navigate, useParams } from 'react-router-dom';
import '../features/lesson/lesson.css';
import '../features/lesson/path.css';
import '../features/lesson/practice.css';
import EnglishPractice from '../features/english/practice/EnglishPractice';
import PhysicsPractice from '../features/physics/PhysicsPractice';
import { readTheme } from '../components/useSiteTheme';
import { hasContent, loadContent } from '../utils/content';

function Frame({ children }) {
  return (
    <div className={`ev2-root ev2-calm is-zen ${readTheme() === 'paper' ? 'is-paper' : ''}`} style={{ display: 'block' }}>
      {children}
    </div>
  );
}

function Practice({ subjectId, chapterId }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let live = true;
    Promise.all([loadContent(subjectId, chapterId, 'practice'), loadContent(subjectId, chapterId)]).then(
      ([questions, study]) => live && setData({ questions, study }),
      (e) => live && setError(e)
    );
    return () => {
      live = false;
    };
  }, [subjectId, chapterId]);

  if (error) throw error; // the page guard in App offers a way out
  if (!data) {
    return (
      <Frame>
        <div className="ev2-prac-empty">
          <p>Getting your practice ready…</p>
        </div>
      </Frame>
    );
  }
  return subjectId === 'physics' ? (
    <PhysicsPractice questionContent={data.questions} studyContent={data.study} chapterId={chapterId} />
  ) : (
    <EnglishPractice content={data.questions} chapterId={chapterId} />
  );
}

/** Practice questions for a chapter. English and physics have their own page for these; other subjects keep them inside the lesson. */
export default function PracticePage() {
  const { subjectId, chapterId } = useParams();
  const studyUrl = `/subjects/${subjectId}/chapters/${chapterId}/notes`;
  if (!['english', 'physics'].includes(subjectId) || !hasContent(subjectId, chapterId, 'practice')) return <Navigate to={studyUrl} replace />;
  return <Practice key={`${subjectId}/${chapterId}`} subjectId={subjectId} chapterId={chapterId} />;
}
