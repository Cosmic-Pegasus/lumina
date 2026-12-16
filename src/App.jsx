import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { lazy, Suspense, useEffect } from 'react';
import Lenis from 'lenis';
import LandingPage from './pages/LandingPage';
import SubjectSelectionPage from './pages/SubjectSelectionPage';
import ChapterSelectionPage from './pages/ChapterSelectionPage';
import ChapterMarksView from './pages/ChapterMarksView';
import ChapterNotes from './pages/ChapterNotes';
import PhysicsDerivationsPage from './pages/PhysicsDerivationsPage';
import PhysicsGraphsPage from './pages/PhysicsGraphsPage';
import EnglishDashboard from './pages/EnglishDashboard';
import UnseenPassageInstructions from './pages/UnseenPassageInstructions';
import UnseenPassageViewer from './pages/UnseenPassageViewer';
import WritingSkillsDashboard from './pages/WritingSkillsDashboard';
import WritingSkillRenderer from './pages/WritingSkillRenderer';
import WritingSkillsInstructions from './pages/WritingSkillsInstructions';
import WritingPracticeEngine from './components/WritingV2/WritingPracticeEngine';
import { MocksPage, MockTestPage, MockResultsPage } from './pages/mock';
import CreatorPage from './pages/CreatorPage';
import QuestionsPracticePage from './pages/QuestionsPracticePage';
import QuestionsPage from './pages/QuestionsPage';
import LuminaPhysicsPage from './pages/LuminaPhysicsPage';
import LuminaCh02Shell from './components/LuminaCh02Shell';
const ChapterStudio = lazy(() => import('./features/chapterStudio/Shell'));
const PhysicsDiagramLab = lazy(() => import('./pages/PhysicsDiagramLab'));
const studio = <Suspense fallback={<div style={{ position: 'fixed', inset: 0, background: '#111317' }} />}><ChapterStudio /></Suspense>;
import './index.css';

import { ThemeProvider } from './context/ThemeContext';
import ScrollToTop from './components/ScrollToTop';
import SearchModal from './components/SearchModal';
import Navbar from './components/Navbar';
import PageTransition from './components/PageTransition';

function App() {
  // Smooth scrolling via Lenis
  useEffect(() => {
    const lenis = new Lenis({
      lerp: 0.09,
      duration: 1.2,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    return () => lenis.destroy();
  }, []);

  return (
    <ThemeProvider>
      <Router>
        <ScrollToTop />
        <SearchModal />
        <Navbar />
        <PageTransition>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          {/* Direct Lumina Physics Adaptive Progression System (Chapter 2: CH_02) */}
          <Route path="/physics/chapter-2/*" element={studio} />
          <Route path="/lumina" element={<Navigate to="/physics/chapter-2" replace />} />
          <Route path="/physics/revision/ch2" element={<Navigate to="/physics/chapter-2" replace />} />
          <Route path="/physics/revision/ch2/legacy" element={<LuminaCh02Shell />} />
          <Route path="/subjects" element={<SubjectSelectionPage />} />
          <Route path="/subjects/:subjectId/chapters" element={<ChapterSelectionPage />} />
          <Route path="/subjects/:subjectId/literature" element={<ChapterSelectionPage />} />
          <Route path="/subjects/english/dashboard" element={<EnglishDashboard />} />
          <Route path="/subjects/english/unseen" element={<UnseenPassageInstructions />} />
          <Route path="/subjects/english/unseen/passage/:passageId" element={<UnseenPassageViewer />} />
          <Route path="/subjects/english/writing" element={<WritingSkillsDashboard />} />
          <Route path="/subjects/english/writing/instructions" element={<WritingSkillsInstructions />} />
          <Route path="/subjects/english/writing/:skillId" element={<WritingSkillRenderer />} />
          <Route path="/subjects/english/writing/:skillId/practice" element={<WritingPracticeEngine />} />
          {/* Chapter Marks View - Static exam-focused layout */}
          <Route path="/subjects/:subjectId/chapters/:chapterId" element={<ChapterMarksView />} />
          {/* Chapter Notes - Dynamic JSON-loaded notes with LaTeX (Routes CH_02 directly to LuminaCh02Shell) */}
          <Route path="/subjects/:subjectId/chapters/:chapterId/notes" element={<ChapterNotes />} />
          <Route path="/subjects/physics/chapters/:chapterId/revision" element={<ChapterNotes />} />
          {/* Direct Lumina Physics Chapter 1 Revision Engine */}
          <Route path="/physics/revision/ch1" element={<LuminaPhysicsPage />} />
          {/* Physics Derivations */}
          <Route path="/subjects/physics/chapters/:chapterId/derivations" element={<PhysicsDerivationsPage />} />
          {/* Physics Graph Analysis & Variations */}
          <Route path="/subjects/physics/chapters/:chapterId/graphs" element={<PhysicsGraphsPage />} />
          {/* Physics Questions Practice Room */}
          <Route path="/subjects/:subjectId/chapters/:chapterId/practice" element={<QuestionsPracticePage />} />
          <Route path="/subjects/:subjectId/chapters/:chapterId/questions" element={<QuestionsPage />} />
          <Route path="/questions" element={<QuestionsPage />} />
          {/* Mock Test Routes */}
          <Route path="/mocks" element={<MocksPage />} />
          <Route path="/mock/:id" element={<MockTestPage />} />
          <Route path="/mock/:id/results" element={<MockResultsPage />} />
          {/* Creator Profile */}
          <Route path="/creator" element={<CreatorPage />} />
          {import.meta.env.DEV && (
            <Route path="/dev/physics-diagrams" element={<Suspense fallback={null}><PhysicsDiagramLab /></Suspense>} />
          )}
        </Routes>
        </PageTransition>
      </Router>
    </ThemeProvider>
  );
}

export default App;
