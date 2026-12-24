import { Component, lazy, Suspense, useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import { BrowserRouter as Router, Routes, Route, Navigate, useParams } from 'react-router-dom';
import SearchModal from './components/search/SearchModal';
import Navbar from './components/Navbar';
import PageTransition from './components/journey/PageTransition';
import { MOVED, PAGES, ROUTES, preloadOnIntent } from './routes';
import { soonAt } from './data/catalogue';
import { useCalm } from './utils/motion';
import MotionNote from './components/MotionNote';

const PhysicsDiagramLab = lazy(() => import('./pages/dev/PhysicsDiagramLab'));
const HOME = '/';

/** A page that cannot load (offline, or replaced by a newer release) offers a way out instead of a blank screen. */
class PageGuard extends Component {
  state = { failed: false };

  static getDerivedStateFromError(error) {
    return { failed: true, reason: String(error?.message || error) };
  }

  componentDidUpdate(prev) {
    if (this.state.failed && prev.path !== this.props.path) this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    const [, subject, chapter] = /^\/subjects\/([^/]+)\/(?:chapters|writing|reading)\/([^/]+)/.exec(this.props.path) || [];
    if (import.meta.env.DEV && chapter) {
      return (
        <div className="app-fail" role="alert">
          <h1>This chapter could not be read.</h1>
          <p>If you just pasted it, look at the files in the {chapter} folder of src/content. The JSON may have a mistake in it, a batch may be missing, or it may be in another format than the {subject} guide in docs.</p>
          <p>{this.state.reason}</p>
        </div>
      );
    }
    return (
      <div className="app-fail" role="alert">
        <h1>This page did not open.</h1>
        <p>Check your connection, then load it again. Your progress is saved on this device.</p>
        <p>
          <button type="button" onClick={() => window.location.reload()}>Load again</button>
          <a href={HOME}>Go to home</a>
        </p>
      </div>
    );
  }
}

function Moved({ to }) {
  return <Navigate to={to(useParams())} replace />;
}

/** The page behind an address. A lesson that is not written yet shows as coming soon, whatever its subject. */
function Page({ location }) {
  const soon = soonAt(location.pathname);
  if (soon) return <PAGES.soon.View key={location.pathname} {...soon} />;
  return (
    <Routes location={location}>
      {ROUTES.map(([path, name]) => {
        const { View } = PAGES[name];
        return <Route key={path} path={path} element={<View />} />;
      })}
      {MOVED.map(([path, to]) => <Route key={path} path={path} element={<Moved to={to} />} />)}
      {import.meta.env.DEV && <Route path="/dev/physics-diagrams" element={<PhysicsDiagramLab />} />}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

/** Gentle wheel scrolling for a mouse. Phones and trackpads on touch devices already scroll well on their own. */
function useSmoothWheel(calm) {
  useEffect(() => {
    if (calm || !window.matchMedia('(pointer: fine)').matches) return undefined;
    let lenis;
    let raf;
    let gone = false;
    import('lenis').then(({ default: Lenis }) => {
      if (gone) return;
      lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
      const step = (t) => {
        lenis.raf(t);
        raf = requestAnimationFrame(step);
      };
      raf = requestAnimationFrame(step);
    });
    return () => {
      gone = true;
      cancelAnimationFrame(raf);
      lenis?.destroy();
    };
  }, [calm]);
}

export default function App() {
  const calm = useCalm();
  useSmoothWheel(calm);
  useEffect(preloadOnIntent, []);

  return (
    <MotionConfig reducedMotion={calm ? 'always' : 'never'}>
      <Router>
        <SearchModal />
        <PageTransition>
          {(location) => (
            <>
              <Navbar pathname={location.pathname} />
              <PageGuard path={location.pathname}>
                <Suspense fallback={<div className="app-wait" />}>
                  <Page location={location} />
                </Suspense>
              </PageGuard>
            </>
          )}
        </PageTransition>
        <MotionNote />
      </Router>
    </MotionConfig>
  );
}
