import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import 'katex/dist/katex.min.css';
import { loadDerivationsContent, loadChapterContent, getChapterFileSlug } from '../utils/contentLoader';
import { SafeBlockMath, SafeInlineMath } from '../components/LatexText';
import LatexText from '../components/LatexText';
import { normalizeDerivations } from './derivations/normalize';
import {
    EASE, RichText, Figure, Lightbox, MemoryAnchor, QuestionCarousel, CommandPalette, Sheet,
} from './derivations/parts';
import './derivations/derivations.css';
import {
    ArrowLeft, ArrowRight, ChevronLeft, ChevronRight, Sun, Moon, Eye, EyeOff,
    BookOpen, Maximize2, Minimize2, Copy, Check, CheckCircle2, Circle, AlertTriangle,
    Lightbulb, ShieldCheck, Layers, ListTree, Sparkles, Target, Brain, Flag, RotateCcw,
    GraduationCap, Hash, X,
} from 'lucide-react';

// ==========================================================================
// Helpers
// ==========================================================================
const pad = (n) => String(n).padStart(2, '0');
const toneClass = (tone) => ({ gold: 'is-gold', accent: 'is-accent', sky: 'is-sky', rose: 'is-rose' }[tone] || 'is-muted');
const stepFromText = (s) => {
    const m = String(s || '').match(/(\d+)/);
    return m ? Number(m[1]) : null;
};
const readLS = (k, fallback) => {
    try {
        const v = localStorage.getItem(k);
        return v == null ? fallback : JSON.parse(v);
    } catch {
        return fallback;
    }
};
const writeLS = (k, v) => {
    try {
        localStorage.setItem(k, JSON.stringify(v));
    } catch {
        /* storage unavailable — progress just won't persist */
    }
};

const SECTION_LABEL = {
    question: 'The question',
    anchor: 'Memory anchor',
    setup: 'Setup',
    result: 'Final result',
    scheme: 'Marking scheme',
    mistakes: 'Pitfalls',
    extras: 'Practice',
    next: 'Up next',
};
const spyLabel = (id) => (id?.startsWith('step-') ? `Step ${id.slice(5)}` : SECTION_LABEL[id] || '');

const FILTERS = [
    { id: 'all', label: 'All' },
    { id: 'must', label: 'Must do' },
    { id: 'high', label: 'High yield' },
    { id: 'todo', label: 'Not mastered' },
];

// ==========================================================================
// Page
// ==========================================================================
const PhysicsDerivationsPage = () => {
    const { subjectId: paramSubjectId, chapterId: paramChapterId } = useParams();
    const subjectId = paramSubjectId || 'physics';
    const chapterId = paramChapterId || 'electrostatic-potential';
    const chapterHref = `/subjects/${subjectId}/chapters/${chapterId}`;

    const [derivations, setDerivations] = useState([]);
    const [chapterInfo, setChapterInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [index, setIndex] = useState(0);

    const [theme, setTheme] = useState(() => readLS('dv-theme', 'dusk'));
    const [recall, setRecall] = useState(false);
    const [focus, setFocus] = useState(() => readLS('dv-focus', true));
    const [revealed, setRevealed] = useState({});
    const [openQs, setOpenQs] = useState({});
    const [mastered, setMastered] = useState(() => readLS(`dv-mastered-${chapterId}`, []));
    const [filter, setFilter] = useState('all');

    const [paletteOpen, setPaletteOpen] = useState(false);
    const [sheet, setSheet] = useState(null); // null | 'outline' | 'index'
    const [examinerModal, setExaminerModal] = useState(null); // null | 'scheme' | 'pitfalls'
    const [zoomed, setZoomed] = useState(null);
    const [toast, setToast] = useState(null);
    const [copied, setCopied] = useState(null);

    const [activeSpy, setActiveSpy] = useState('question');
    const [chromeHidden, setChromeHidden] = useState(false);

    const progress = useMotionValue(0);
    const progressSpring = useSpring(progress, { stiffness: 140, damping: 30, mass: 0.4 });
    const spyEls = useRef([]);
    const toastTimer = useRef(null);

    const current = derivations[index];
    const prev = index > 0 ? derivations[index - 1] : null;
    const next = index < derivations.length - 1 ? derivations[index + 1] : null;
    const chapterName = chapterInfo?.chapter || current?.chapter || 'Derivations';

    // ---------------------------------------------------------------- data
    useEffect(() => {
        let alive = true;
        (async () => {
            setLoading(true);
            try {
                const data = await loadDerivationsContent(subjectId, chapterId);
                const list = normalizeDerivations(data);
                if (!alive) return;
                setDerivations(list);
                const hash = decodeURIComponent(window.location.hash.slice(1));
                const queryId = new URLSearchParams(window.location.search).get('id') || '';
                const targetId = hash || queryId;
                const fromTarget = list.findIndex((d) => d.id === targetId);
                const last = readLS(`dv-last-${chapterId}`, null);
                const fromLast = list.findIndex((d) => d.id === last);
                setIndex(fromTarget >= 0 ? fromTarget : fromLast >= 0 ? fromLast : 0);
                const slug = getChapterFileSlug(subjectId, chapterId);
                if (slug) {
                    const ch = await loadChapterContent(subjectId, slug);
                    if (alive) setChapterInfo(ch?.meta || null);
                }
            } catch (err) {
                console.error('Error loading derivation content:', err);
            } finally {
                if (alive) setLoading(false);
            }
        })();
        return () => {
            alive = false;
        };
    }, [subjectId, chapterId]);

    useEffect(() => writeLS('dv-theme', theme), [theme]);
    useEffect(() => writeLS('dv-focus', focus), [focus]);
    useEffect(() => writeLS(`dv-mastered-${chapterId}`, mastered), [mastered, chapterId]);

    // Reset per-derivation state, deep-link it, remember it.
    useEffect(() => {
        if (!current) return;
        setRevealed({});
        setOpenQs({});
        setActiveSpy('question');
        window.scrollTo({ top: 0, behavior: 'auto' });
        window.history.replaceState(null, '', `#${encodeURIComponent(current.id)}`);
        writeLS(`dv-last-${chapterId}`, current.id);
        document.title = `${current.title} · ${chapterName}`;
    }, [current?.id]); // eslint-disable-line react-hooks/exhaustive-deps

    // ---------------------------------------------------------- scroll engine
    // One rAF-throttled listener drives: reading progress, scroll-spy and
    // the auto-hiding chrome (header + mobile dock).
    useEffect(() => {
        spyEls.current = Array.from(document.querySelectorAll('[data-spy]'));
    }, [current?.id, loading]);

    useEffect(() => {
        let lastY = window.scrollY;
        let ticking = false;
        const update = () => {
            ticking = false;
            const y = window.scrollY;
            const max = document.documentElement.scrollHeight - window.innerHeight;
            progress.set(max > 0 ? Math.min(1, y / max) : 0);

            const line = window.innerHeight * 0.32;
            let cur = spyEls.current[0]?.dataset.spy;
            for (const el of spyEls.current) {
                if (el.getBoundingClientRect().top - line <= 0) cur = el.dataset.spy;
                else break;
            }
            if (max - y < 40 && spyEls.current.length) cur = spyEls.current[spyEls.current.length - 1].dataset.spy;
            if (cur) setActiveSpy(cur);

            const dy = y - lastY;
            if (y < 80 || max - y < 60) setChromeHidden(false);
            else if (dy > 6) setChromeHidden(true);
            else if (dy < -6) setChromeHidden(false);
            lastY = y;
        };
        const onScroll = () => {
            if (!ticking) {
                ticking = true;
                requestAnimationFrame(update);
            }
        };
        window.addEventListener('scroll', onScroll, { passive: true });
        window.addEventListener('resize', onScroll);
        update();
        return () => {
            window.removeEventListener('scroll', onScroll);
            window.removeEventListener('resize', onScroll);
        };
    }, [progress, current?.id]);

    // ---------------------------------------------------------- actions
    const flash = useCallback((msg) => {
        clearTimeout(toastTimer.current);
        setToast(msg);
        toastTimer.current = setTimeout(() => setToast(null), 1800);
    }, []);

    const goTo = useCallback(
        (i) => {
            if (i < 0 || i >= derivations.length) return;
            setIndex(i);
            setSheet(null);
            setExaminerModal(null);
        },
        [derivations.length]
    );

    const jump = useCallback((id) => {
        if (id === 'scheme') {
            setExaminerModal('scheme');
            setSheet(null);
            return;
        }
        if (id === 'mistakes') {
            setExaminerModal('pitfalls');
            setSheet(null);
            return;
        }
        const el = document.querySelector(`[data-spy="${id}"]`);
        if (!el) return;
        setSheet(null);
        const top = el.getBoundingClientRect().top + window.scrollY - 88;
        window.scrollTo({ top, behavior: 'smooth' });
    }, []);

    const spyIds = useMemo(() => {
        if (!current) return [];
        const ids = ['question'];
        if (current.anchor) ids.push('anchor');
        if (current.setup.length || current.diagrams.some((d) => d.atStep === 0)) ids.push('setup');
        current.steps.forEach((s) => ids.push(`step-${s.no}`));
        if (current.result?.latex) ids.push('result');
        if (current.marking.length) ids.push('scheme');
        if (current.mistakes.length || current.alternates.length) ids.push('mistakes');
        if (current.trap || current.linkedQs.length) ids.push('extras');
        ids.push('next');
        return ids;
    }, [current]);

    const activeOrder = spyIds.indexOf(activeSpy);
    const activeStepNo = activeSpy?.startsWith('step-') ? Number(activeSpy.slice(5)) : null;
    const pastSteps = current ? activeOrder > spyIds.indexOf(`step-${current.steps[current.steps.length - 1]?.no}`) : false;

    const stepJump = useCallback(
        (dir) => {
            if (!current?.steps.length) return;
            const nos = current.steps.map((s) => s.no);
            let target;
            if (activeStepNo == null) target = dir > 0 ? (pastSteps ? null : nos[0]) : pastSteps ? nos[nos.length - 1] : null;
            else {
                const k = nos.indexOf(activeStepNo) + dir;
                target = nos[k];
            }
            if (target != null) jump(`step-${target}`);
            else if (dir > 0 && current.result?.latex) jump('result');
        },
        [current, activeStepNo, pastSteps, jump]
    );

    const coveredMarks = useMemo(() => {
        if (!current) return 0;
        return current.marking.reduce((sum, m) => {
            if (pastSteps) return sum + m.marks;
            const last = m.atSteps.length ? Math.max(...m.atSteps) : Infinity;
            return activeStepNo != null && last <= activeStepNo ? sum + m.marks : sum;
        }, 0);
    }, [current, activeStepNo, pastSteps]);
    const totalMarks = current ? current.marking.reduce((s, m) => s + m.marks, 0) || current.marks : 0;

    const isMastered = current && mastered.includes(current.id);
    const toggleMastered = useCallback(() => {
        if (!current) return;
        setMastered((m) => (m.includes(current.id) ? m.filter((x) => x !== current.id) : [...m, current.id]));
        flash(mastered.includes(current.id) ? 'Removed from mastered' : 'Marked as mastered ✓');
    }, [current, mastered, flash]);

    const allStepKeys = useMemo(() => (current ? [...current.steps.map((s) => `s-${s.no}`), 'result'] : []), [current]);
    const allRevealed = allStepKeys.every((k) => revealed[k]);
    const isShown = (key) => !recall || revealed[key];
    const reveal = (key) => setRevealed((r) => ({ ...r, [key]: true }));

    const copyLatex = (latex, key) => {
        navigator.clipboard?.writeText(latex);
        setCopied(key);
        setTimeout(() => setCopied(null), 1500);
    };


    // ---------------------------------------------------------- keyboard
    useEffect(() => {
        const onKey = (e) => {
            const typing = ['INPUT', 'TEXTAREA'].includes(e.target.tagName) || e.target.isContentEditable;
            if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
                e.preventDefault();
                setPaletteOpen((v) => !v);
                return;
            }
            if (e.key === 'Escape') {
                setPaletteOpen(false);
                setSheet(null);
                setZoomed(null);
                setExaminerModal(null);
                return;
            }
            if (typing || paletteOpen || zoomed || examinerModal || e.metaKey || e.ctrlKey || e.altKey) return;
            switch (e.key) {
                case 'ArrowRight': goTo(index + 1); break;
                case 'ArrowLeft': goTo(index - 1); break;
                case 'j': case 'J': stepJump(1); break;
                case 'k': case 'K': stepJump(-1); break;
                case 'r': case 'R': setRecall((v) => !v); break;
                case 'f': case 'F': setFocus((v) => !v); break;
                case 't': case 'T': setTheme((t) => (t === 'dusk' ? 'paper' : 'dusk')); break;
                case 'm': case 'M': toggleMastered(); break;
                case '/': e.preventDefault(); setPaletteOpen(true); break;
                default: break;
            }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [index, goTo, stepJump, paletteOpen, zoomed, toggleMastered]);

    // ---------------------------------------------------------- swipe (mobile)
    const touch = useRef(null);
    const onTouchStart = (e) => {
        if (e.target.closest('[data-noswipe], .katex-display, .dv-eq-line')) return (touch.current = null);
        const t = e.touches[0];
        touch.current = { x: t.clientX, y: t.clientY, at: Date.now() };
    };
    const onTouchEnd = (e) => {
        const s = touch.current;
        touch.current = null;
        if (!s) return;
        const t = e.changedTouches[0];
        const dx = t.clientX - s.x;
        const dy = t.clientY - s.y;
        if (Math.abs(dx) > 80 && Math.abs(dy) < 50 && Date.now() - s.at < 600) {
            const target = dx < 0 ? index + 1 : index - 1;
            if (target >= 0 && target < derivations.length) {
                goTo(target);
                flash(`Derivation ${target + 1} of ${derivations.length}`);
            }
        }
    };

    // ---------------------------------------------------------- palette items (Topic Explorer)
    const paletteItems = useMemo(() => {
        if (!current) return [];
        return derivations.map((d, i) => ({
            id: `d-${d.id}`,
            group: 'Topics',
            label: d.title,
            hint: `${d.marks} marks`,
            keywords: d.keywords.join(' '),
            badge: mastered.includes(d.id) ? '✓' : pad(i + 1),
            badgeStyle: i === index ? { background: 'var(--accent)', color: 'var(--accent-ink)' } : mastered.includes(d.id) ? { background: 'var(--accent-soft)', color: 'var(--accent)' } : undefined,
            run: () => goTo(i),
        }));
    }, [current, derivations, index, mastered, goTo]);

    const filteredIndex = useMemo(
        () =>
            derivations
                .map((d, i) => ({ d, i }))
                .filter(({ d }) =>
                    filter === 'must' ? d.priorityKey === 'MUST_DO_PARETO'
                        : filter === 'high' ? d.priorityKey === 'HIGH'
                        : filter === 'todo' ? !mastered.includes(d.id)
                        : true
                ),
        [derivations, filter, mastered]
    );

    // ======================================================================
    // Loading / empty
    // ======================================================================
    if (loading) {
        return (
            <div className="dv" data-theme={theme}>
                <div className="dv-ambient" />
                <div className="max-w-[720px] mx-auto px-5 pt-28 space-y-5" aria-busy="true" aria-label="Loading derivations">
                    <div className="dv-skel h-4 w-40" />
                    <div className="dv-skel h-12 w-full" />
                    <div className="dv-skel h-12 w-3/4" />
                    <div className="dv-skel h-44 w-full mt-8" />
                    <div className="dv-skel h-28 w-full" />
                </div>
            </div>
        );
    }

    if (!current) {
        return (
            <div className="dv grid place-items-center px-6 text-center" data-theme={theme}>
                <div className="dv-ambient" />
                <div className="max-w-sm space-y-4">
                    <span className="dv-iconbtn is-on mx-auto pointer-events-none" style={{ width: 52, height: 52 }}>
                        <BookOpen className="w-5 h-5" />
                    </span>
                    <h1 className="dv-h2">No derivations yet</h1>
                    <p className="dv-muted text-sm">Derivations for this chapter are still being prepared.</p>
                    <Link to={chapterHref} className="dv-btn inline-flex">
                        <ArrowLeft className="w-4 h-4" /> Back to chapter
                    </Link>
                </div>
            </div>
        );
    }

    const startDiagrams = current.diagrams.filter((d) => d.atStep === 0);
    const lastStepNo = current.steps[current.steps.length - 1]?.no ?? 0;
    const tailDiagrams = current.diagrams.filter((d) => d.atStep > lastStepNo);
    let figNo = 0;
    const figIndex = new Map(
        [...startDiagrams, ...current.steps.flatMap((s) => current.diagrams.filter((d) => d.atStep === s.no)), ...tailDiagrams].map((d) => [d.id, ++figNo])
    );
    const checkpointAt = (no) => current.marking.filter((m) => m.atSteps.length && Math.max(...m.atSteps) === no);
    const masteredCount = derivations.filter((d) => mastered.includes(d.id)).length;

    // ======================================================================
    // Sub-renders
    // ======================================================================
    const ProgressRing = ({ size = 30 }) => (
        <svg width={size} height={size} viewBox="0 0 36 36" className="shrink-0 -rotate-90" aria-hidden="true">
            <circle cx="18" cy="18" r="15" fill="none" stroke="var(--line-strong)" strokeWidth="3" />
            <motion.circle cx="18" cy="18" r="15" fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" style={{ pathLength: progressSpring }} />
        </svg>
    );

    const MarksMeter = () =>
        current.marking.length > 0 && (
            <div className="space-y-2">
                <div className="flex items-baseline justify-between">
                    <span className="dv-eyebrow">Marks covered</span>
                    <span className="dv-mono text-xs" style={{ color: 'var(--ink-2)' }}>
                        <span style={{ color: 'var(--accent)' }}>{coveredMarks}</span> / {totalMarks}
                    </span>
                </div>
                <div className="flex gap-1">
                    {current.marking.map((m, i) => {
                        const last = m.atSteps.length ? Math.max(...m.atSteps) : Infinity;
                        const on = pastSteps || (activeStepNo != null && last <= activeStepNo);
                        return (
                            <span
                                key={i}
                                title={m.checkpoint}
                                className="h-1.5 rounded-full transition-all duration-500"
                                style={{ flex: m.marks || 1, background: on ? 'var(--accent)' : 'var(--surface-3)' }}
                            />
                        );
                    })}
                </div>
            </div>
        );

    const Outline = ({ compact = false }) => (
        <nav aria-label="On this page" className="space-y-0.5" style={{ borderLeft: compact ? 'none' : '1px solid var(--line)' }}>
            {spyIds.filter((id) => id !== 'next').map((id) => {
                const isStep = id.startsWith('step-');
                const order = spyIds.indexOf(id);
                const passed = order < activeOrder;
                const active = id === activeSpy;
                return (
                    <button
                        key={id}
                        onClick={() => jump(id)}
                        className={`dv-toc-link ${isStep ? 'dv-toc-sub' : ''} ${active ? 'is-active' : ''}`}
                        aria-current={active ? 'location' : undefined}
                    >
                        {isStep && (
                            <span
                                className="w-1.5 h-1.5 rounded-full shrink-0 transition-colors"
                                style={{ background: active || passed ? 'var(--accent)' : 'var(--line-strong)' }}
                            />
                        )}
                        <span className="truncate">{spyLabel(id)}</span>
                        {isStep && checkpointAt(Number(id.slice(5))).length > 0 && (
                            <span className="ml-auto dv-mono text-[10px]" style={{ color: passed || active ? 'var(--accent)' : 'var(--ink-4)' }}>
                                +{checkpointAt(Number(id.slice(5))).reduce((s, m) => s + m.marks, 0)}
                            </span>
                        )}
                    </button>
                );
            })}
        </nav>
    );

    const IndexList = ({ onPick }) => (
        <div className="space-y-1">
            {filteredIndex.map(({ d, i }) => {
                const done = mastered.includes(d.id);
                return (
                    <button
                        key={d.id}
                        onClick={() => onPick(i)}
                        className={`dv-index-item ${i === index ? 'is-current' : ''}`}
                        aria-current={i === index ? 'page' : undefined}
                    >
                        <span className={`dv-index-num ${done && i !== index ? 'is-done' : ''}`}>
                            {done && i !== index ? <Check className="w-3.5 h-3.5" /> : pad(i + 1)}
                        </span>
                        <span className="flex-1 min-w-0">
                            <span className="dv-clamp-2 text-[0.84rem] leading-snug font-medium" style={{ color: i === index ? 'var(--ink)' : 'var(--ink-2)' }}>
                                {d.title}
                            </span>
                            <span className="flex items-center gap-2 mt-1.5 text-[11px]" style={{ color: 'var(--ink-3)' }}>
                                <span className={`flex items-center gap-1 ${toneClass(d.priority.tone)}`} style={{ color: `var(--${d.priority.tone === 'muted' ? 'ink-4' : d.priority.tone})` }}>
                                    <span className="dv-dot" /> {d.priority.label}
                                </span>
                                <span>·</span>
                                <span className="dv-mono">{d.marks}m</span>
                            </span>
                        </span>
                    </button>
                );
            })}
            {filteredIndex.length === 0 && (
                <p className="text-center text-sm py-8" style={{ color: 'var(--ink-3)' }}>
                    {filter === 'todo' ? 'Everything here is mastered. Brilliant.' : 'Nothing in this filter.'}
                </p>
            )}
        </div>
    );

    const FilterPills = () => (
        <div className="flex gap-1.5 overflow-x-auto scrollbar-hide -mx-1 px-1">
            {FILTERS.map((f) => (
                <button
                    key={f.id}
                    onClick={() => setFilter(f.id)}
                    className={`dv-chip dv-chip-sm cursor-pointer transition-colors ${filter === f.id ? 'is-accent' : ''}`}
                    aria-pressed={filter === f.id}
                >
                    {f.label}
                </button>
            ))}
        </div>
    );

    // ======================================================================
    // Render
    // ======================================================================
    return (
        <div className={`dv ${focus ? 'dv-focus' : ''}`} data-theme={theme}>
            <div className="dv-ambient" />
            <motion.div className="dv-topline" style={{ scaleX: progressSpring }} />

            {/* ── HEADER ─────────────────────────────────────────────── */}
            <header className={`dv-header ${chromeHidden && !focus ? 'max-lg:is-hidden' : ''} ${chromeHidden ? 'lg:!transform-none' : ''}`}>
                <div className={`h-full mx-auto flex items-center gap-2 px-3 sm:px-5 ${chromeHidden ? 'max-lg:-translate-y-full' : ''} transition-transform duration-500`} style={{ maxWidth: 1440 }}>
                    <Link to={chapterHref} className="dv-iconbtn" aria-label="Back to chapter" title="Back to chapter">
                        <ArrowLeft className="w-[18px] h-[18px]" />
                    </Link>

                    {chapterId === 'electrostatic-potential' && (
                        <Link
                            to="/lumina"
                            className="hidden xs:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold tracking-wide border cursor-pointer transition-all duration-200"
                            style={{
                                background: 'var(--accent-soft)',
                                color: 'var(--accent)',
                                borderColor: 'var(--accent-line)',
                            }}
                            title="Return to Lumina 2027 Chapter Plan"
                        >
                            <span>Lumina Plan</span>
                        </Link>
                    )}

                    <button
                        onClick={() => (window.innerWidth < 1024 ? setSheet('index') : setPaletteOpen(true))}
                        className="flex items-center gap-2.5 min-w-0 h-10 pl-1.5 pr-3 rounded-xl transition-colors hover:bg-[var(--surface-2)] cursor-pointer"
                        aria-label="Switch derivation"
                    >
                        <span className="dv-index-num" style={{ background: 'var(--accent-soft)', color: 'var(--accent)' }}>{pad(index + 1)}</span>
                        <span className="min-w-0 text-left">
                            <span className="hidden sm:block dv-eyebrow !text-[10px] truncate">{chapterName}</span>
                            <span className="block text-[0.82rem] font-semibold truncate max-w-[42vw] sm:max-w-[300px] xl:max-w-[380px]" style={{ color: 'var(--ink)' }}>
                                {current.title}
                            </span>
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 rotate-90 shrink-0" style={{ color: 'var(--ink-3)' }} />
                    </button>

                    <div className="flex-1" />

                    {/* Study mode */}
                    <div className="dv-seg hidden md:inline-flex" role="group" aria-label="Study mode">
                        {[
                            { id: false, label: 'Read', Icon: BookOpen },
                            { id: true, label: 'Recall', Icon: Brain },
                        ].map(({ id, label, Icon }) => (
                            <button key={label} aria-pressed={recall === id} onClick={() => setRecall(id)} title={`${label} mode (R)`}>
                                {recall === id && <motion.span layoutId="dv-seg" className="dv-seg-thumb" transition={{ duration: 0.3, ease: EASE }} />}
                                <Icon className="w-3.5 h-3.5" /> {label}
                            </button>
                        ))}
                    </div>

                    <div className="hidden md:flex items-center ml-1">
                        <button className="dv-iconbtn" onClick={() => goTo(index - 1)} disabled={!prev} aria-label="Previous derivation" title="Previous (←)">
                            <ChevronLeft className="w-[18px] h-[18px]" />
                        </button>
                        <span className="dv-mono text-[11px] w-11 text-center" style={{ color: 'var(--ink-3)' }}>
                            {index + 1}/{derivations.length}
                        </span>
                        <button className="dv-iconbtn" onClick={() => goTo(index + 1)} disabled={!next} aria-label="Next derivation" title="Next (→)">
                            <ChevronRight className="w-[18px] h-[18px]" />
                        </button>
                    </div>

                    <button
                        className={`dv-iconbtn hidden lg:inline-flex ${focus ? 'is-on' : ''}`}
                        onClick={() => setFocus((v) => !v)}
                        aria-pressed={focus}
                        aria-label="Focus spotlight"
                        title="Focus spotlight (F)"
                    >
                        {focus ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                    </button>
                    <button
                        className="dv-iconbtn"
                        onClick={() => setTheme((t) => (t === 'dusk' ? 'paper' : 'dusk'))}
                        aria-label={theme === 'dusk' ? 'Switch to paper theme' : 'Switch to dusk theme'}
                        title="Theme (T)"
                    >
                        <AnimatePresence mode="wait" initial={false}>
                            <motion.span key={theme} initial={{ rotate: -40, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 40, opacity: 0 }} transition={{ duration: 0.25 }}>
                                {theme === 'dusk' ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
                            </motion.span>
                        </AnimatePresence>
                    </button>
                </div>
            </header>

            {/* ── BODY GRID ──────────────────────────────────────────── */}
            <div
                className="mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-36 lg:pb-24 grid gap-10 xl:gap-14 lg:grid-cols-[minmax(0,1fr)_220px] xl:grid-cols-[260px_minmax(0,1fr)_220px]"
                style={{ maxWidth: focus ? 1220 : 1440, gridTemplateColumns: focus ? 'minmax(0,1fr)' : undefined }}
            >
                {/* Left rail — derivation index */}
                {!focus && (
                    <aside className="hidden xl:block" aria-label="All derivations">
                        <div className="dv-rail space-y-5 pr-1">
                            <div className="space-y-3">
                                <div className="flex items-center gap-2">
                                    <GraduationCap className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                                    <span className="dv-eyebrow">Chapter progress</span>
                                </div>
                                <div className="dv-progress-track">
                                    <div className="dv-progress-fill" style={{ width: `${(masteredCount / derivations.length) * 100}%` }} />
                                </div>
                                <p className="text-xs" style={{ color: 'var(--ink-3)' }}>
                                    <span style={{ color: 'var(--ink)' }} className="font-semibold">{masteredCount}</span> of {derivations.length} mastered
                                </p>
                            </div>
                            <FilterPills />
                            <IndexList onPick={goTo} />
                        </div>
                    </aside>
                )}

                {/* Reading column */}
                <main className="min-w-0" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
                    <motion.article
                        key={current.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5, ease: EASE }}
                        className="mx-auto"
                        style={{ maxWidth: 'var(--read-w)' }}
                    >
                        {/* HERO ------------------------------------------------ */}
                        <header className="space-y-6 mb-12" data-spy="question">
                            <div className="flex items-center gap-3 dv-eyebrow">
                                <span style={{ color: 'var(--accent)' }}>Derivation {pad(index + 1)}</span>
                                <span className="h-px w-8" style={{ background: 'var(--line-strong)' }} />
                                <span>{current.section ? `Section ${current.section}` : chapterName}</span>
                            </div>

                            <h1 className="dv-title">{current.title}</h1>

                            <div className="flex flex-wrap gap-2">
                                <span className="dv-chip"><Target className="w-3.5 h-3.5" style={{ color: 'var(--ink-3)' }} /> {current.marks} marks</span>
                            </div>

                            {current.pyq.length > 0 && (
                                <div className="flex items-start gap-3 pt-1">
                                    <span className="dv-eyebrow pt-1 shrink-0">Asked in</span>
                                    <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                                        {current.pyq.map((p) => (
                                            <span key={p} className="dv-mono text-[12px]" style={{ color: 'var(--ink-2)' }}>{p}</span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            <QuestionCarousel items={current.howAsked} />
                        </header>

                        {/* MEMORY ANCHOR --------------------------------------- */}
                        {current.anchor && (
                            <section className="dv-section mb-14" data-spy="anchor" aria-labelledby="h-anchor">
                                <div className="flex items-center gap-2 mb-6">
                                    <Brain className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                                    <h2 id="h-anchor" className="dv-h2">Remember it in three beats</h2>
                                </div>
                                <MemoryAnchor anchor={current.anchor} />
                            </section>
                        )}

                        {/* SETUP ----------------------------------------------- */}
                        {(current.setup.length > 0 || startDiagrams.length > 0) && (
                            <section className="dv-section mb-14 space-y-6" data-spy="setup" aria-labelledby="h-setup">
                                <div>
                                    <div className="dv-eyebrow mb-2">Write first</div>
                                    <h2 id="h-setup" className="dv-h2">The setup</h2>
                                </div>
                                <div className="space-y-4">
                                    {current.setup.map((s, i) => (
                                        <p key={i} className="dv-prose">
                                            <RichText text={s} keywords={current.keywords} />
                                        </p>
                                    ))}
                                </div>
                                {startDiagrams.map((d) => (
                                    <Figure key={d.id} diagram={d} uid={`${current.id}-${d.id}`} index={figIndex.get(d.id)} onZoom={setZoomed} />
                                ))}
                            </section>
                        )}

                        {/* STEPS ----------------------------------------------- */}
                        {current.steps.length > 0 && (
                            <section className="mb-14" aria-labelledby="h-steps">
                                <div className="flex items-end justify-between gap-4 mb-8">
                                    <div>
                                        <div className="dv-eyebrow mb-2">{current.steps.length} steps</div>
                                        <h2 id="h-steps" className="dv-h2">The derivation</h2>
                                    </div>
                                    {recall && (
                                        <button
                                            className="dv-btn !h-9"
                                            onClick={() => setRevealed(allRevealed ? {} : Object.fromEntries(allStepKeys.map((k) => [k, true])))}
                                        >
                                            {allRevealed ? <RotateCcw className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                                            {allRevealed ? 'Hide all' : 'Reveal all'}
                                        </button>
                                    )}
                                </div>

                                {recall && (
                                    <div className="dv-check !mt-0 mb-8" style={{ background: 'var(--gold-soft)', borderColor: 'var(--gold-line)' }}>
                                        <Brain className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--gold)' }} />
                                        <span>Recall mode: write each step on paper first, then tap the panel to check yourself.</span>
                                    </div>
                                )}

                                <ol>
                                    {current.steps.map((s) => {
                                        const id = `step-${s.no}`;
                                        const order = spyIds.indexOf(id);
                                        const active = id === activeSpy;
                                        const passed = order < activeOrder;
                                        const key = `s-${s.no}`;
                                        const shown = isShown(key);
                                        const cps = checkpointAt(s.no);
                                        const inline = current.diagrams.filter((d) => d.atStep === s.no);
                                        return (
                                            <li key={s.no} data-spy={id} className={`dv-step ${active ? 'is-active' : ''} ${passed ? 'is-passed' : ''}`}>
                                                <button className="dv-step-node" onClick={() => jump(id)} aria-label={`Step ${s.no}`}>
                                                    {passed && !active ? <Check className="w-4 h-4" /> : pad(s.no)}
                                                </button>

                                                {s.text && (
                                                    <p className="dv-prose pt-1">
                                                        <RichText text={s.text} keywords={current.keywords} />
                                                    </p>
                                                )}

                                                {s.equations.length > 0 && (
                                                    <div
                                                        className={`dv-eq ${shown ? '' : 'is-hidden'}`}
                                                        onClick={() => !shown && reveal(key)}
                                                        role={shown ? undefined : 'button'}
                                                        tabIndex={shown ? undefined : 0}
                                                        onKeyDown={(e) => !shown && (e.key === 'Enter' || e.key === ' ') && reveal(key)}
                                                        aria-label={shown ? undefined : `Reveal equations for step ${s.no}`}
                                                    >
                                                        <div className={shown ? 'dv-eq-clear' : 'dv-eq-blur'} data-noswipe>
                                                            {s.equations.map((eq, k) => (
                                                                <div key={k} className="dv-eq-line">
                                                                    <SafeBlockMath math={eq} />
                                                                </div>
                                                            ))}
                                                        </div>
                                                        {shown ? (
                                                            <button
                                                                className="dv-eq-copy"
                                                                onClick={(e) => {
                                                                    e.stopPropagation();
                                                                    copyLatex(s.equations.join('\n'), key);
                                                                }}
                                                                aria-label="Copy LaTeX"
                                                                title="Copy LaTeX"
                                                            >
                                                                {copied === key ? <Check className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} /> : <Copy className="w-3.5 h-3.5" />}
                                                            </button>
                                                        ) : (
                                                            <div className="dv-eq-overlay">
                                                                <span className="dv-chip is-accent shadow-lg">
                                                                    <Eye className="w-3.5 h-3.5" /> Tap to check step {s.no}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}

                                                {cps.map((cp, k) => (
                                                    <div key={k} className="dv-check">
                                                        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--accent)' }} />
                                                        <span className="flex-1">
                                                            <span className="font-semibold" style={{ color: 'var(--accent)' }}>+{cp.marks} mark{cp.marks !== 1 ? 's' : ''}</span>
                                                            <span className="mx-1.5" style={{ color: 'var(--ink-4)' }}>·</span>
                                                            <LatexText text={cp.checkpoint} />
                                                        </span>
                                                    </div>
                                                ))}

                                                {inline.map((d) => (
                                                    <div key={d.id} className="mt-6">
                                                        <Figure diagram={d} uid={`${current.id}-${d.id}`} index={figIndex.get(d.id)} onZoom={setZoomed} />
                                                    </div>
                                                ))}
                                            </li>
                                        );
                                    })}
                                </ol>
                            </section>
                        )}

                        {/* RESULT ---------------------------------------------- */}
                        {current.result?.latex && (
                            <section className="dv-section mb-16" data-spy="result" aria-label="Final result">
                                <div className="dv-result">
                                    <div className="dv-eyebrow mb-5" style={{ color: 'var(--accent)' }}>Final result</div>
                                    <div
                                        className={`relative ${isShown('result') ? '' : 'cursor-pointer'}`}
                                        onClick={() => !isShown('result') && reveal('result')}
                                        data-noswipe
                                    >
                                        <div className={`dv-result-math ${isShown('result') ? 'dv-eq-clear' : 'dv-eq-blur'}`}>
                                            <SafeBlockMath math={current.result.latex} />
                                        </div>
                                        {!isShown('result') && (
                                            <div className="dv-eq-overlay">
                                                <span className="dv-chip is-accent"><Eye className="w-3.5 h-3.5" /> Tap to reveal</span>
                                            </div>
                                        )}
                                    </div>
                                    {current.result.condition && (
                                        <div className="mt-5 inline-flex items-center gap-2 dv-chip is-gold">
                                            <span>Valid when</span>
                                            <SafeInlineMath math={current.result.condition} />
                                        </div>
                                    )}
                                    {current.result.text && (
                                        <p className="mt-4 text-sm max-w-lg mx-auto" style={{ color: 'var(--ink-3)' }}>
                                            <LatexText text={current.result.text} />
                                        </p>
                                    )}
                                    {tailDiagrams.length > 0 && (
                                        <div className="mt-8 text-left space-y-4">
                                            {tailDiagrams.map((d) => (
                                                <Figure key={d.id} diagram={d} uid={`${current.id}-${d.id}`} index={figIndex.get(d.id)} onZoom={setZoomed} />
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </section>
                        )}

                        {/* EXAMINER INSIGHTS TOGGLE (MODAL TRIGGER) ------------ */}
                        {(current.marking.length > 0 || current.mistakes.length > 0 || current.alternates.length > 0) && (
                            <section className="dv-section mb-14" aria-label="Examiner Insights">
                                <div className="dv-card p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4" style={{ background: 'linear-gradient(135deg, var(--surface-2), var(--surface))' }}>
                                    <div className="space-y-1">
                                        <div className="flex items-center gap-2">
                                            <ShieldCheck className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                                            <span className="dv-eyebrow">Examiner Insights</span>
                                        </div>
                                        <h3 className="dv-h2 !text-lg">How marks are given & common pitfalls</h3>
                                        <p className="text-xs" style={{ color: 'var(--ink-3)' }}>
                                            Review official marking checkpoints and high-frequency student pitfalls.
                                        </p>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                                        {current.marking.length > 0 && (
                                            <button
                                                onClick={() => setExaminerModal('scheme')}
                                                className="dv-btn cursor-pointer"
                                                title="View How Marks Are Given"
                                            >
                                                <ShieldCheck className="w-4 h-4" style={{ color: 'var(--accent)' }} />
                                                Examiner&apos;s Lens ({totalMarks}m)
                                            </button>
                                        )}
                                        {(current.mistakes.length > 0 || current.alternates.length > 0) && (
                                            <button
                                                onClick={() => setExaminerModal('pitfalls')}
                                                className="dv-btn cursor-pointer"
                                                title="View Common Pitfalls"
                                            >
                                                <AlertTriangle className="w-4 h-4" style={{ color: 'var(--rose)' }} />
                                                Common Pitfalls ({current.mistakes.length})
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </section>
                        )}

                        {/* EXTRAS ---------------------------------------------- */}
                        {(current.trap || current.linkedQs.length > 0) && (
                            <section className="dv-section mb-14 space-y-6" data-spy="extras" aria-labelledby="h-extras">
                                <div>
                                    <div className="dv-eyebrow mb-2">Test yourself</div>
                                    <h2 id="h-extras" className="dv-h2">Beyond the derivation</h2>
                                </div>
                                {current.trap && (
                                    <div className="dv-card p-5 sm:p-6 space-y-3" style={{ background: 'linear-gradient(135deg, var(--gold-soft), transparent 60%), var(--surface)', borderColor: 'var(--gold-line)' }}>
                                        <span className="dv-chip dv-chip-sm is-gold">Numerical trap</span>
                                        <p className="text-[0.98rem] leading-relaxed" style={{ color: 'var(--ink)' }}>
                                            <LatexText text={current.trap.pattern} />
                                        </p>
                                        <p className="text-[0.92rem] leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                                            <span className="font-semibold" style={{ color: 'var(--gold)' }}>Key move — </span>
                                            <LatexText text={current.trap.key_step} />
                                        </p>
                                    </div>
                                )}
                                {current.linkedQs.length > 0 && (
                                    <div className="space-y-2.5">
                                        {current.linkedQs.map((q, i) => {
                                            const open = !!openQs[i];
                                            return (
                                                <div key={i} className="dv-card overflow-hidden">
                                                    <button
                                                        className="w-full text-left flex items-start gap-3 p-4 sm:p-5 cursor-pointer"
                                                        onClick={() => setOpenQs((o) => ({ ...o, [i]: !o[i] }))}
                                                        aria-expanded={open}
                                                    >
                                                        <span className="dv-mono text-xs pt-1 shrink-0" style={{ color: 'var(--accent)' }}>Q{i + 1}</span>
                                                        <span className="flex-1 text-[0.95rem] leading-relaxed font-medium" style={{ color: 'var(--ink)' }}>
                                                            <LatexText text={q.question} />
                                                        </span>
                                                        <span className="dv-chip dv-chip-sm shrink-0">{open ? 'Hide' : 'Answer'}</span>
                                                    </button>
                                                    <AnimatePresence initial={false}>
                                                        {open && (
                                                            <motion.div
                                                                initial={{ height: 0, opacity: 0 }}
                                                                animate={{ height: 'auto', opacity: 1 }}
                                                                exit={{ height: 0, opacity: 0 }}
                                                                transition={{ duration: 0.3, ease: EASE }}
                                                                className="overflow-hidden"
                                                            >
                                                                <p className="px-4 sm:px-5 pb-5 pl-[2.9rem] sm:pl-[3.15rem] text-[0.92rem] leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                                                                    <LatexText text={q.answer} />
                                                                </p>
                                                            </motion.div>
                                                        )}
                                                    </AnimatePresence>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </section>
                        )}

                        {/* FINISH + NEXT --------------------------------------- */}
                        <section data-spy="next" className="pt-10 space-y-4" style={{ borderTop: '1px solid var(--line)' }}>
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div>
                                    <h2 className="dv-h2">{isMastered ? 'Mastered.' : 'Could you write this from memory?'}</h2>
                                    <p className="text-sm mt-1" style={{ color: 'var(--ink-3)' }}>
                                        {isMastered ? 'Revisit in Recall mode before the exam.' : 'Try Recall mode once, then mark it mastered.'}
                                    </p>
                                </div>
                                <div className="flex gap-2 shrink-0">
                                    {!recall && !isMastered && (
                                        <button className="dv-btn" onClick={() => { setRecall(true); window.scrollTo({ top: 0, behavior: 'smooth' }); }}>
                                            <Brain className="w-4 h-4" /> Try recall
                                        </button>
                                    )}
                                    <button className={`dv-btn ${isMastered ? '' : 'dv-btn-primary'}`} onClick={toggleMastered}>
                                        {isMastered ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />}
                                        {isMastered ? 'Mastered' : 'Mark mastered'}
                                    </button>
                                </div>
                            </div>

                            {next && (
                                <button
                                    onClick={() => goTo(index + 1)}
                                    className="dv-card w-full text-left p-5 sm:p-6 flex items-center gap-5 group transition-all hover:border-[var(--accent-line)] cursor-pointer"
                                >
                                    <div className="flex-1 min-w-0">
                                        <div className="dv-eyebrow mb-2">Up next · {pad(index + 2)}</div>
                                        <div className="dv-serif text-xl sm:text-2xl leading-snug" style={{ color: 'var(--ink)' }}>{next.title}</div>
                                        <div className="flex items-center gap-2 mt-3">
                                            <span className={`dv-chip dv-chip-sm ${toneClass(next.priority.tone)}`}>{next.priority.label}</span>
                                            <span className="dv-chip dv-chip-sm">{next.marks} marks</span>
                                            <span className="hidden lg:inline-flex items-center gap-1.5 text-[11px] ml-1" style={{ color: 'var(--ink-4)' }}>
                                                or press <span className="dv-kbd">→</span>
                                            </span>
                                        </div>
                                    </div>
                                    <span className="w-12 h-12 rounded-2xl grid place-items-center shrink-0 transition-transform group-hover:translate-x-1" style={{ background: 'var(--accent)', color: 'var(--accent-ink)' }}>
                                        <ArrowRight className="w-5 h-5" />
                                    </span>
                                </button>
                            )}
                            {prev && (
                                <button onClick={() => goTo(index - 1)} className="flex items-center gap-2 text-sm py-2 cursor-pointer hover:underline underline-offset-4" style={{ color: 'var(--ink-3)' }}>
                                    <ArrowLeft className="w-4 h-4" /> <span className="truncate">Previous: {prev.title}</span>
                                </button>
                            )}
                            {!next && (
                                <div className="dv-card p-6 text-center space-y-2">
                                    <GraduationCap className="w-6 h-6 mx-auto" style={{ color: 'var(--accent)' }} />
                                    <p className="dv-serif text-xl" style={{ color: 'var(--ink)' }}>End of chapter derivations</p>
                                    <p className="text-sm" style={{ color: 'var(--ink-3)' }}>{masteredCount} of {derivations.length} mastered.</p>
                                </div>
                            )}
                        </section>
                    </motion.article>
                </main>

                {/* Right rail — outline + marks meter */}
                {!focus && (
                    <aside className="hidden lg:block" aria-label="On this page">
                        <div className="dv-rail space-y-7">
                            <MarksMeter />
                            <div className="space-y-2">
                                <span className="dv-eyebrow block">On this page</span>
                                <Outline />
                            </div>
                            <div className="space-y-2 pt-2 text-[11px]" style={{ color: 'var(--ink-4)' }}>
                                <div className="flex items-center gap-2"><span className="dv-kbd">J</span><span className="dv-kbd">K</span> next / prev step</div>
                                <div className="flex items-center gap-2"><span className="dv-kbd">R</span> recall · <span className="dv-kbd">F</span> focus</div>
                            </div>
                        </div>
                    </aside>
                )}
            </div>

            {/* Focus-mode floating outline (desktop) */}
            {focus && (
                <div className="hidden lg:flex fixed right-6 top-1/2 -translate-y-1/2 flex-col gap-2 z-30" aria-label="Step navigator">
                    {spyIds.filter((id) => id !== 'next').map((id) => (
                        <button
                            key={id}
                            onClick={() => jump(id)}
                            title={spyLabel(id)}
                            aria-label={spyLabel(id)}
                            className="group flex items-center justify-end gap-2 cursor-pointer"
                        >
                            <span className="text-[11px] opacity-0 group-hover:opacity-100 transition-opacity" style={{ color: 'var(--ink-3)' }}>{spyLabel(id)}</span>
                            <span
                                className="h-1.5 rounded-full transition-all duration-300"
                                style={{ width: id === activeSpy ? 22 : 10, background: id === activeSpy ? 'var(--accent)' : spyIds.indexOf(id) < activeOrder ? 'var(--accent-line)' : 'var(--line-strong)' }}
                            />
                        </button>
                    ))}
                </div>
            )}

            {/* ── MOBILE DOCK ───────────────────────────────────────── */}
            <nav className={`dv-dock lg:hidden ${chromeHidden ? 'is-hidden' : ''}`} aria-label="Derivation navigation">
                <button className="dv-iconbtn" onClick={() => goTo(index - 1)} disabled={!prev} aria-label="Previous derivation">
                    <ChevronLeft className="w-5 h-5" />
                </button>
                <button className="dv-dock-main" onClick={() => setSheet('outline')} aria-label="Open navigator">
                    <ProgressRing />
                    <span className="min-w-0 flex-1">
                        <span className="block text-[0.8rem] font-semibold truncate" style={{ color: 'var(--ink)' }}>{spyLabel(activeSpy) || 'Overview'}</span>
                        <span className="block text-[10.5px] dv-mono truncate" style={{ color: 'var(--ink-3)' }}>
                            {pad(index + 1)}/{pad(derivations.length)}
                            {current.marking.length > 0 && ` · ${coveredMarks}/${totalMarks} marks`}
                        </span>
                    </span>
                    <ListTree className="w-4 h-4 shrink-0" style={{ color: 'var(--ink-3)' }} />
                </button>
                <button className={`dv-iconbtn ${recall ? 'is-on' : ''}`} onClick={() => { setRecall((v) => !v); flash(recall ? 'Read mode' : 'Recall mode — tap panels to check'); }} aria-pressed={recall} aria-label="Toggle recall mode">
                    {recall ? <EyeOff className="w-5 h-5" /> : <Brain className="w-5 h-5" />}
                </button>
                <button className="dv-iconbtn" onClick={() => goTo(index + 1)} disabled={!next} aria-label="Next derivation">
                    <ChevronRight className="w-5 h-5" />
                </button>
            </nav>

            {/* ── NAVIGATOR SHEET (mobile/tablet) ───────────────────── */}
            <Sheet open={!!sheet} onClose={() => setSheet(null)} label="Navigator">
                <div className="px-5 pt-2 pb-3 flex items-center justify-between gap-3">
                    <div className="dv-seg" role="tablist">
                        {[
                            { id: 'outline', label: 'This derivation', Icon: ListTree },
                            { id: 'index', label: 'All', Icon: Layers },
                        ].map(({ id, label, Icon }) => (
                            <button key={id} role="tab" aria-pressed={sheet === id} aria-selected={sheet === id} onClick={() => setSheet(id)}>
                                {sheet === id && <motion.span layoutId="dv-sheet-seg" className="dv-seg-thumb" transition={{ duration: 0.3, ease: EASE }} />}
                                <Icon className="w-3.5 h-3.5" /> {label}
                            </button>
                        ))}
                    </div>
                    <span className="dv-mono text-[11px]" style={{ color: 'var(--ink-3)' }}>{masteredCount}/{derivations.length} ✓</span>
                </div>
                <div className="flex-1 overflow-y-auto px-4 pb-6 dv-scroll">
                    {sheet === 'outline' ? (
                        <div className="space-y-5 pt-1">
                            <div className="px-1">
                                <div className="dv-eyebrow mb-1">{pad(index + 1)} · {current.priority.label}</div>
                                <p className="dv-serif text-lg leading-snug" style={{ color: 'var(--ink)' }}>{current.title}</p>
                            </div>
                            <div className="px-1"><MarksMeter /></div>
                            <Outline compact />
                            <div className="grid grid-cols-2 gap-2 pt-2">
                                <button className="dv-btn justify-center" onClick={() => { setSheet(null); setTheme((t) => (t === 'dusk' ? 'paper' : 'dusk')); }}>
                                    {theme === 'dusk' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />} {theme === 'dusk' ? 'Paper' : 'Dusk'}
                                </button>
                                <button className={`dv-btn justify-center ${isMastered ? '' : 'dv-btn-primary'}`} onClick={toggleMastered}>
                                    {isMastered ? <CheckCircle2 className="w-4 h-4" /> : <Circle className="w-4 h-4" />} {isMastered ? 'Mastered' : 'Mastered?'}
                                </button>
                            </div>
                            <p className="text-center text-[11px] pt-1" style={{ color: 'var(--ink-4)' }}>Tip: swipe left / right on the page to switch derivations</p>
                        </div>
                    ) : (
                        <div className="space-y-3 pt-1">
                            <FilterPills />
                            <IndexList onPick={goTo} />
                        </div>
                    )}
                </div>
            </Sheet>

            <CommandPalette open={paletteOpen} onClose={() => setPaletteOpen(false)} items={paletteItems} placeholder="Search topics..." />
            <Lightbox diagram={zoomed} onClose={() => setZoomed(null)} />

            {/* ── EXAMINER'S LENS & COMMON PITFALLS MODAL ───────────── */}
            <AnimatePresence>
                {examinerModal && (
                    <>
                        <motion.div
                            className="dv-scrim"
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setExaminerModal(null)}
                        />
                        <motion.div
                            className="fixed z-[75] left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[min(calc(100vw-32px),680px)] max-h-[85vh] flex flex-col rounded-3xl overflow-hidden shadow-2xl border"
                            style={{
                                background: 'var(--bg)',
                                borderColor: 'var(--line-strong)',
                            }}
                            initial={{ opacity: 0, scale: 0.95, x: '-50%', y: '-48%' }}
                            animate={{ opacity: 1, scale: 1, x: '-50%', y: '-50%' }}
                            exit={{ opacity: 0, scale: 0.95, x: '-50%', y: '-48%' }}
                            transition={{ duration: 0.22, ease: EASE }}
                            role="dialog"
                            aria-modal="true"
                            aria-label="Examiner Insights Modal"
                        >
                            {/* Modal Header */}
                            <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b shrink-0" style={{ borderColor: 'var(--line)', background: 'var(--surface)' }}>
                                <div className="dv-seg" role="tablist">
                                    {current.marking.length > 0 && (
                                        <button
                                            role="tab"
                                            aria-selected={examinerModal === 'scheme'}
                                            onClick={() => setExaminerModal('scheme')}
                                            className="flex items-center gap-2"
                                        >
                                            {examinerModal === 'scheme' && <motion.span layoutId="dv-modal-tab" className="dv-seg-thumb" transition={{ duration: 0.25, ease: EASE }} />}
                                            <ShieldCheck className="w-3.5 h-3.5" style={{ color: 'var(--accent)' }} />
                                            <span>Examiner&apos;s Lens</span>
                                        </button>
                                    )}
                                    {(current.mistakes.length > 0 || current.alternates.length > 0) && (
                                        <button
                                            role="tab"
                                            aria-selected={examinerModal === 'pitfalls'}
                                            onClick={() => setExaminerModal('pitfalls')}
                                            className="flex items-center gap-2"
                                        >
                                            {examinerModal === 'pitfalls' && <motion.span layoutId="dv-modal-tab" className="dv-seg-thumb" transition={{ duration: 0.25, ease: EASE }} />}
                                            <AlertTriangle className="w-3.5 h-3.5" style={{ color: 'var(--rose)' }} />
                                            <span>Common Pitfalls</span>
                                        </button>
                                    )}
                                </div>

                                <button
                                    onClick={() => setExaminerModal(null)}
                                    className="dv-iconbtn !w-8 !h-8"
                                    aria-label="Close modal"
                                >
                                    <X className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Modal Scroll Content */}
                            <div className="flex-1 overflow-y-auto p-5 sm:p-6 dv-scroll space-y-4">
                                {examinerModal === 'scheme' ? (
                                    <div>
                                        <div className="dv-eyebrow mb-2">Examiner&apos;s lens</div>
                                        <h2 className="dv-h2 mb-5">How the {totalMarks} marks are given</h2>
                                        <div className="dv-card overflow-hidden">
                                            <div className="flex h-2">
                                                {current.marking.map((m, i) => (
                                                    <span key={i} style={{ flex: m.marks || 1, background: 'var(--accent)', opacity: 1 - i * (0.55 / Math.max(current.marking.length, 1)), marginRight: i < current.marking.length - 1 ? 2 : 0 }} />
                                                ))}
                                            </div>
                                            <ol>
                                                {current.marking.map((m, i) => (
                                                    <li key={i} className="flex gap-4 p-4 sm:p-5" style={{ borderTop: i ? '1px solid var(--line)' : 'none' }}>
                                                        <span className="dv-mono text-sm font-semibold shrink-0 w-11 pt-0.5" style={{ color: 'var(--accent)' }}>+{m.marks}</span>
                                                        <div className="flex-1 min-w-0 space-y-2">
                                                            <p className="text-[0.92rem] leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                                                                <LatexText text={m.checkpoint} />
                                                            </p>
                                                            {m.atSteps.length > 0 && (
                                                                <div className="flex flex-wrap gap-1.5">
                                                                    {m.atSteps.map((n) => (
                                                                        <button
                                                                            key={n}
                                                                            onClick={() => {
                                                                                setExaminerModal(null);
                                                                                jump(`step-${n}`);
                                                                            }}
                                                                            className="dv-chip dv-chip-sm cursor-pointer hover:border-[var(--accent-line)]"
                                                                        >
                                                                            Step {n} <ArrowRight className="w-3 h-3" />
                                                                        </button>
                                                                    ))}
                                                                </div>
                                                            )}
                                                        </div>
                                                    </li>
                                                ))}
                                            </ol>
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-6">
                                        <div>
                                            <div className="dv-eyebrow mb-2">Where marks slip</div>
                                            <h2 className="dv-h2">Common pitfalls</h2>
                                        </div>
                                        <div className="space-y-3">
                                            {current.mistakes.map((m, i) => {
                                                const at = stepFromText(m.marks_lost_at);
                                                return (
                                                    <div key={i} className="dv-card p-5 space-y-3" style={{ borderColor: 'var(--rose-line)' }}>
                                                        <div className="flex items-start gap-3">
                                                            <AlertTriangle className="w-4 h-4 shrink-0 mt-1" style={{ color: 'var(--rose)' }} />
                                                            <div className="flex-1 min-w-0 space-y-2">
                                                                {m.marks_lost_at && (
                                                                    <button
                                                                        onClick={() => {
                                                                            if (at) {
                                                                                setExaminerModal(null);
                                                                                jump(`step-${at}`);
                                                                            }
                                                                        }}
                                                                        className="dv-chip dv-chip-sm is-rose cursor-pointer"
                                                                        disabled={!at}
                                                                    >
                                                                        Marks lost at {m.marks_lost_at}
                                                                        {at && <ArrowRight className="w-3 h-3" />}
                                                                    </button>
                                                                )}
                                                                <p className="text-[0.95rem] leading-relaxed" style={{ color: 'var(--ink)' }}>
                                                                    <LatexText text={m.mistake} />
                                                                </p>
                                                            </div>
                                                        </div>
                                                        {m.correct_practice && (
                                                            <div className="flex items-start gap-3 pt-3" style={{ borderTop: '1px dashed var(--line-strong)' }}>
                                                                <CheckCircle2 className="w-4 h-4 shrink-0 mt-1" style={{ color: 'var(--accent)' }} />
                                                                <p className="text-[0.92rem] leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                                                                    <LatexText text={m.correct_practice} />
                                                                </p>
                                                            </div>
                                                        )}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                        {current.alternates.length > 0 && (
                                            <div className="dv-card p-5 space-y-3">
                                                <div className="flex items-center gap-2">
                                                    <Lightbulb className="w-4 h-4" style={{ color: 'var(--gold)' }} />
                                                    <span className="dv-eyebrow">Also accepted</span>
                                                </div>
                                                {current.alternates.map((a, i) => (
                                                    <p key={i} className="text-[0.92rem] leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                                                        <LatexText text={a} />
                                                    </p>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {toast && (
                    <motion.div
                        className="dv-toast"
                        initial={{ opacity: 0, y: 10, x: '-50%' }}
                        animate={{ opacity: 1, y: 0, x: '-50%' }}
                        exit={{ opacity: 0, y: 6, x: '-50%' }}
                        transition={{ duration: 0.25, ease: EASE }}
                        role="status"
                    >
                        {toast}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default PhysicsDerivationsPage;
