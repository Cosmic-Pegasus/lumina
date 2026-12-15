import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, PenTool } from 'lucide-react';
import '../components/EnglishV2/englishV2.css';
import '../components/EnglishV2/calmPath.css';
import '../components/EnglishV2/calmPractice.css';
import PhysicsQuestionsPage from './questions/QuestionsPage';
import EnglishPracticeEngine from '../components/EnglishV2/practice/EnglishPracticeEngine';
import PhysicsCalmPractice from '../components/PhysicsV2/calm/PhysicsCalmPractice';
import { isPhysicsPracticeV2 } from '../components/PhysicsV2/normalizePhysicsPractice';
import {
  loadEnglishPractice,
  loadPhysicsQuestions,
  loadChapterContent,
  getChapterFileSlug,
} from '../utils/contentLoader';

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

  const paper = (() => {
    try {
      return Boolean(JSON.parse(localStorage.getItem(`lumina-ev3-${chapterId}`) || '{}').paperTheme);
    } catch {
      return false;
    }
  })();

  if (loading) {
    return (
      <div className={`ev2-root ev2-calm is-zen ${paper ? 'is-paper' : ''}`} style={{ display: 'block' }}>
        <div className="ev2-prac-empty">
          <p>Getting your practice ready…</p>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className={`ev2-root ev2-calm is-zen ${paper ? 'is-paper' : ''}`} style={{ display: 'block' }}>
        <div className="ev2-onboard-wrap ev2-onboard-calm">
          <div className="ev2-onboard-top">
            <Link to={`/subjects/english/chapters/${chapterId}/notes`} className="ev2-back">
              <ArrowLeft size={14} />
              <span>Chapter study</span>
            </Link>
          </div>
          <div className="ev2-prac-empty">
            <PenTool size={26} style={{ color: 'var(--accent)' }} />
            <h1>Practice is on its way</h1>
            <p>Questions for this chapter haven’t been added yet. The guided study path covers everything you need for now, one small step at a time.</p>
            <Link to={`/subjects/english/chapters/${chapterId}/notes`} className="ev2-practice-btn">
              <BookOpen size={14} />
              <span>Continue studying</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <EnglishPracticeEngine content={data} chapterId={chapterId} />;
}

function PhysicsPracticeLoader({ chapterId }) {
  const [state, setState] = useState({ loading: true, questions: null, study: null });

  useEffect(() => {
    let active = true;
    setState({ loading: true, questions: null, study: null });
    Promise.all([
      loadPhysicsQuestions(chapterId),
      loadChapterContent('physics', getChapterFileSlug('physics', chapterId)),
    ]).then(([qData, studyData]) => {
      if (active) {
        setState({ loading: false, questions: qData, study: studyData });
      }
    });
    return () => {
      active = false;
    };
  }, [chapterId]);

  if (state.loading) {
    return (
      <div className={`ev2-root ev2-calm is-zen ${localStorage.getItem('lumina_ev2_theme') === 'paper' ? 'is-paper' : ''}`} style={{ display: 'block' }}>
        <div className="ev2-prac-empty">
          <p>Getting your practice ready…</p>
        </div>
      </div>
    );
  }

  if (isPhysicsPracticeV2(state.questions)) {
    return (
      <PhysicsCalmPractice
        questionContent={state.questions}
        studyContent={state.study}
        chapterId={chapterId}
      />
    );
  }

  return <PhysicsQuestionsPage />;
}

export default function QuestionsPracticePage() {
  const { subjectId, chapterId } = useParams();

  if (subjectId === 'english') {
    return <EnglishPracticeLoader chapterId={chapterId} />;
  }

  if (subjectId === 'physics') {
    return <PhysicsPracticeLoader chapterId={chapterId} />;
  }

  return <PhysicsQuestionsPage />;
}
