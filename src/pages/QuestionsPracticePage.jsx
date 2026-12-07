import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import PhysicsQuestionsPage from './questions/QuestionsPage';
import EnglishPracticeEngine from '../components/EnglishV2/practice/EnglishPracticeEngine';
import { loadEnglishPractice } from '../utils/contentLoader';

function EnglishPracticeLoader({ chapterId }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    setLoading(true);
    loadEnglishPractice(chapterId).then((res) => {
      if (active) {
        setData(res);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, [chapterId]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0d0c0b] flex items-center justify-center text-[#b5afa4] text-sm">
        Loading practice questions…
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#0d0c0b] flex flex-col items-center justify-center gap-4 text-[#f3efe6] p-6 text-center">
        <p className="text-base font-medium">Practice set for this chapter is being prepared.</p>
        <Link
          to={`/subjects/english/chapters/${chapterId}/notes`}
          className="px-4 py-2 rounded-lg border border-white/15 text-sm text-[#b5afa4] hover:text-white"
        >
          ← Back to Chapter Study
        </Link>
      </div>
    );
  }

  return <EnglishPracticeEngine content={data} chapterId={chapterId} />;
}

export default function QuestionsPracticePage() {
  const { subjectId, chapterId } = useParams();

  if (subjectId === 'english') {
    return <EnglishPracticeLoader chapterId={chapterId} />;
  }

  return <PhysicsQuestionsPage />;
}
