import React from 'react';
import { Navigate, useLocation, useParams } from 'react-router-dom';
import { LIVE_SUBJECTS } from '../data/catalogue';
import SubjectChapters from '../components/SubjectChapters';

export default function SubjectPage() {
  const { subjectId = 'english' } = useParams();
  const { pathname } = useLocation();
  const subject = LIVE_SUBJECTS.find((s) => s.id === subjectId);
  if (!subject) return <Navigate to="/subjects" replace />;
  if (subject.to !== pathname.replace(/\/$/, '')) return <Navigate to={subject.to} replace />;
  return <SubjectChapters key={subjectId} subject={subjectId} />;
}
