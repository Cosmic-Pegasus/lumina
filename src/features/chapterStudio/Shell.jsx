import { useEffect } from 'react';
import { NavLink, Navigate, Route, Routes, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, BookOpen, Compass, LineChart, PenLine, Target } from 'lucide-react';
import { ProgressProvider } from './progress';
import { BASE, PeekProvider } from './Peek';
import { PlanScreen } from './screens/Plan';
import { Onboarding } from './screens/Onboarding';
import { NotesList, TopicReader } from './screens/Notes';
import { DerivationList, DerivationDetail } from './screens/Derivations';
import { GraphList, GraphDetail } from './screens/Graphs';
import { PracticeList, QuestionDetail } from './screens/Practice';
import './studio.css';

const TABS = [
    { to: BASE, end: true, label: 'Plan', Icon: Compass, tone: 'sage' },
    { to: `${BASE}/notes`, label: 'Notes', Icon: BookOpen, tone: 'sage' },
    { to: `${BASE}/derivations`, label: 'Derive', Icon: PenLine, tone: 'peach' },
    { to: `${BASE}/graphs`, label: 'Graphs', Icon: LineChart, tone: 'lilac' },
    { to: `${BASE}/practice`, label: 'Practice', Icon: Target, tone: 'sky' },
];

function TabLinks({ className }) {
    return (
        <nav className={className} aria-label="Chapter sections">
            {TABS.map(({ to, end, label, Icon, tone }) => (
                <NavLink key={to} to={to} end={end} data-tone={tone} className={({ isActive }) => `cs-tab ${isActive ? 'is-active' : ''}`}>
                    <Icon size={20} strokeWidth={1.8} aria-hidden />
                    <span>{label}</span>
                </NavLink>
            ))}
        </nav>
    );
}

/** Go back within the app, or to a sensible parent when opened from a link. */
export function useBack(fallback) {
    const navigate = useNavigate();
    const location = useLocation();
    return () => (location.key !== 'default' ? navigate(-1) : navigate(fallback));
}

/** Screen chrome: a calm top bar and a body that either scrolls or fills. */
export function Screen({ title, eyebrow, back, actions, fill = false, focus = false, children, tone }) {
    const goBack = useBack(back);
    return (
        <div className={`cs-screen ${focus ? 'is-focus' : ''}`} data-tone={tone}>
            <header className="cs-topbar">
                {back ? (
                    <button type="button" className="cs-iconbtn" onClick={goBack} aria-label="Back">
                        <ArrowLeft size={20} />
                    </button>
                ) : <span className="cs-brandmark" aria-hidden>L</span>}
                <div className="cs-topbar-title">
                    {eyebrow && <div className="cs-eyebrow">{eyebrow}</div>}
                    {title && <div className="cs-topbar-h">{title}</div>}
                </div>
                <div className="cs-topbar-actions">{actions}</div>
            </header>
            <div className={fill ? 'cs-body-fill' : 'cs-body-scroll'} data-lenis-prevent={!fill || undefined}>
                {children}
            </div>
        </div>
    );
}

function LegacyIdRedirect({ to }) {
    const [params] = useSearchParams();
    const id = params.get('id');
    return id ? <Navigate to={`${BASE}/${to}/${id}`} replace /> : null;
}

function Studio() {
    const { pathname } = useLocation();
    // Detail pages are "focus mode": the tab bar steps aside so the card gets the room.
    const focus = /\/(notes|derivations|graphs|practice)\/[^/]+/.test(pathname) || pathname.endsWith('/setup');

    useEffect(() => {
        const prev = document.body.style.background;
        document.body.style.background = '#111317';
        document.documentElement.classList.add('cs-lock');
        return () => {
            document.body.style.background = prev;
            document.documentElement.classList.remove('cs-lock');
        };
    }, []);

    return (
        <div className={`cs-root ${focus ? 'is-focus' : ''}`}>
            <div className="cs-ambient" aria-hidden />
            <aside className="cs-rail">
                <div className="cs-rail-brand">
                    <span className="cs-brandmark" aria-hidden>L</span>
                    <div>
                        <div className="cs-eyebrow">Physics · Ch 02</div>
                        <div className="cs-rail-name">Potential &amp; Capacitance</div>
                    </div>
                </div>
                <TabLinks className="cs-rail-tabs" />
            </aside>
            <main className="cs-frame">
                <Routes>
                    <Route index element={<PlanScreen />} />
                    <Route path="setup" element={<Onboarding />} />
                    <Route path="notes" element={<NotesList />} />
                    <Route path="notes/:topicId" element={<TopicReader />} />
                    <Route path="derivations" element={<><LegacyIdRedirect to="derivations" /><DerivationList /></>} />
                    <Route path="derivations/:id" element={<DerivationDetail />} />
                    <Route path="graphs" element={<><LegacyIdRedirect to="graphs" /><GraphList /></>} />
                    <Route path="graphs/:id" element={<GraphDetail />} />
                    <Route path="practice" element={<PracticeList />} />
                    <Route path="practice/:id" element={<QuestionDetail />} />
                    <Route path="*" element={<Navigate to={BASE} replace />} />
                </Routes>
            </main>
            {!focus && <TabLinks className="cs-tabbar" />}
        </div>
    );
}

export default function ChapterStudio() {
    return (
        <ProgressProvider>
            <PeekProvider>
                <Studio />
            </PeekProvider>
        </ProgressProvider>
    );
}
