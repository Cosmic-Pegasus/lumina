import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { LIVE_SUBJECTS, outline, subjectOf } from '../data/catalogue';
import { getRecentActivity } from '../utils/resumeActivity';
import useSiteTheme, { usePageColour } from './useSiteTheme';
import { examFor, inDays } from './exams';
import LineStage from './LineStage';
import ChapterIndex from './ChapterIndex';
import SubjectBar from './SubjectBar';
import SiteFooter from './SiteFooter';
import './site.css';

/** The page for one subject: where you were, the paper date, and every chapter. */
export default function SubjectChapters({ subject }) {
  const live = LIVE_SUBJECTS.find((s) => s.id === subject);
  const [mode] = useSiteTheme();
  const page = useRef(null);
  const stage = useRef(null);
  const fig = useRef(null);
  const word = useRef(null);
  const hold = useRef(null);
  usePageColour(page, [subject, mode]);
  useEffect(() => {
    document.title = `${live.name}, Lumina`;
  }, [live]);

  const exam = examFor(subject);
  const last = getRecentActivity().find((r) => subjectOf(r.path) === subject);
  const start = outline(subject).flatMap((g) => g.items)[0];

  return (
    <div ref={page} className="sk pg has-bar" data-subject={subject} data-mode={mode}>
      <div ref={stage} className="st" style={{ marginTop: 0 }}>
        <LineStage subject={subject} stageRef={stage} figRef={fig} wordRef={word} holdRef={hold} />
        <header className="wr sj-top">
          <div ref={hold}>
            <Link to="/subjects" className="sj-back"><ArrowLeft size={16} aria-hidden="true" /> All subjects</Link>
            <h1 ref={word}>{live.name}</h1>
            <p className="sj-about">{live.about}</p>
            {exam && <p className="sj-when">Paper on {exam.weekday}, {exam.label}, {inDays(exam.days)}</p>}
            <div className="sj-acts">
              <Link to={last ? last.path : start.to} className="bt">
                {last ? `Continue ${last.title}` : `Start with ${start.name}`} <ArrowRight size={18} aria-hidden="true" />
              </Link>
              {subject === 'physics' && <Link to="/subjects/physics/chapters/electric-charges/practice" className="bt is-plain">Practice drills</Link>}
            </div>
          </div>
          <div ref={fig} className="sj-fig" />
        </header>
      </div>
      <main className="wr ch">
        <div className="ch-head">
          <h2>{subject === 'english' ? 'Everything in English' : 'Chapters'}</h2>
          {subject !== 'english' && <p>Each lesson teaches one step at a time.</p>}
        </div>
        <ChapterIndex subject={subject} />
      </main>
      <SiteFooter />
      <SubjectBar active={subject} />
    </div>
  );
}
