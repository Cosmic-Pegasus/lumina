import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence, useMotionValue, useSpring } from 'framer-motion';
import 'katex/dist/katex.min.css';
import {
  loadGraphsContent,
  loadChapterContent,
  getChapterFileSlug,
} from '../utils/contentLoader';
import LatexText, { SafeBlockMath, SafeInlineMath } from '../components/LatexText';
import {
  EASE,
  RichText,
  Lightbox,
  QuestionCarousel,
  CommandPalette,
  Sheet,
  scopeSvgIds,
} from './derivations/parts';
import './derivations/derivations.css';
import './graphs/graphs.css';
import { normalizeGraphsData } from './graphs/normalize';
import { GraphStudio } from './graphs/parts';
import {
  ArrowLeft,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Search,
  Sun,
  Moon,
  Eye,
  EyeOff,
  BookOpen,
  Maximize2,
  Minimize2,
  Copy,
  Check,
  CheckCircle2,
  Circle,
  AlertTriangle,
  ShieldCheck,
  Layers,
  ListTree,
  Sparkles,
  Target,
  Brain,
  Flag,
  RotateCcw,
  GraduationCap,
  TrendingUp,
  Compass,
  LayoutGrid,
} from 'lucide-react';

// ==========================================================================
// Helpers
// ==========================================================================
const pad = (n) => String(n).padStart(2, '0');
const toneClass = (tone) =>
  ({ gold: 'is-gold', accent: 'is-accent', sky: 'is-sky', rose: 'is-rose' }[tone] ||
  'is-muted');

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
    /* ignore */
  }
};

const SECTION_LABEL = {
  question: 'How CBSE asks',
  diagrams: 'Visual studio',
  anatomy: 'Graph anatomy',
  variations: 'Board variations',
  scheme: 'Marking scheme',
  mistakes: 'Common pitfalls',
  extras: 'Practice & PYQs',
  next: 'Up next',
};

const FILTERS = [
  { id: 'all', label: 'All' },
  { id: 'must', label: 'Must do' },
  { id: 'high', label: 'High yield' },
  { id: 'todo', label: 'Not mastered' },
];

const ANATOMY_LENSES = [
  { id: 'axes', num: '01', label: 'Axes & Quadrants' },
  { id: 'curve', num: '02', label: 'Curve & Coordinates' },
  { id: 'slope', num: '03', label: 'Slope (dy/dx)' },
  { id: 'area', num: '04', label: 'Area (∫y dx)' },
];

const STUDY_STAGES = [
  { id: 'diagrams', num: '01', label: 'Plot Studio' },
  { id: 'anatomy', num: '02', label: 'Graph Anatomy' },
  { id: 'variations', num: '03', label: 'Board Variations' },
  { id: 'scheme', num: '04', label: 'Marking & Pitfalls' },
  { id: 'extras', num: '05', label: 'Practice PYQs' },
];

// ==========================================================================
// Page
// ==========================================================================
const PhysicsGraphsPage = () => {
  const { subjectId: paramSubjectId, chapterId: paramChapterId } = useParams();
  const subjectId = paramSubjectId || 'physics';
  const chapterId = paramChapterId || 'electrostatic-potential';
  const chapterHref = `/subjects/${subjectId}/chapters/${chapterId}`;
  const derivationsHref = `/subjects/${subjectId}/chapters/${chapterId}/derivations`;

  const [graphs, setGraphs] = useState([]);
  const [chapterInfo, setChapterInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [index, setIndex] = useState(0);

  const [theme, setTheme] = useState(() => readLS('dv-theme', 'dusk'));
  const [recall, setRecall] = useState(false);
  const [focus, setFocus] = useState(() => readLS('gl-focus', false));
  const [revealed, setRevealed] = useState({});
  const [openQs, setOpenQs] = useState({});
  const [checkedMarks, setCheckedMarks] = useState({});
  const [mastered, setMastered] = useState(() =>
    readLS(`gl-mastered-${chapterId}`, [])
  );
  const [filter, setFilter] = useState('all');

  // Progressive disclosure ("Focus on one thing at a time")
  const [guidedFlow, setGuidedFlow] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false
  );
  const [activeStage, setActiveStage] = useState('diagrams');
  const [activeDiagramId, setActiveDiagramId] = useState(null);
  const [activeLens, setActiveLens] = useState('axes');
  const [showAllLenses, setShowAllLenses] = useState(false);
  const [activeVarIdx, setActiveVarIdx] = useState(0);
  const [showInlineVarPlot, setShowInlineVarPlot] = useState(false);

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [sheet, setSheet] = useState(null); // null | 'outline' | 'index'
  const [zoomed, setZoomed] = useState(null);
  const [toast, setToast] = useState(null);
  const [copied, setCopied] = useState(null);

  const [activeSpy, setActiveSpy] = useState('question');
  const [chromeHidden, setChromeHidden] = useState(false);

  const progress = useMotionValue(0);
  const progressSpring = useSpring(progress, {
    stiffness: 140,
    damping: 30,
    mass: 0.4,
  });
  const spyEls = useRef([]);
  const toastTimer = useRef(null);

  const current = graphs[index];
  const prev = index > 0 ? graphs[index - 1] : null;
  const next = index < graphs.length - 1 ? graphs[index + 1] : null;
  const chapterName =
    chapterInfo?.chapter || current?.chapterTitle || 'Graph Lab';

  // ---------------------------------------------------------------- data
  useEffect(() => {
    let alive = true;
    (async () => {
      setLoading(true);
      try {
        const slug = getChapterFileSlug(subjectId, chapterId);
        let chInfo = null;
        if (slug) {
          chInfo = await loadChapterContent(subjectId, chapterId);
          if (alive) setChapterInfo(chInfo);
        }
        const raw = await loadGraphsContent(subjectId, chapterId);
        const { graphs: list } = normalizeGraphsData(raw, {
          id: chapterId,
          number: chInfo?.chapter_number || 2,
          title:
            chInfo?.chapter || 'Electrostatic Potential and Capacitance',
        });
        if (!alive) return;
        setGraphs(list);
        const hash = decodeURIComponent(window.location.hash.slice(1));
        const queryId = new URLSearchParams(window.location.search).get('id') || '';
        const targetId = hash || queryId;
        const fromTarget = list.findIndex((g) => g.id === targetId);
        const last = readLS(`gl-last-${chapterId}`, null);
        const fromLast = list.findIndex((g) => g.id === last);
        setIndex(fromTarget >= 0 ? fromTarget : fromLast >= 0 ? fromLast : 0);
      } catch (e) {
        console.error('Failed to load graphs:', e);
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [subjectId, chapterId]);

  useEffect(() => writeLS('dv-theme', theme), [theme]);
  useEffect(() => writeLS('gl-focus', focus), [focus]);
  useEffect(
    () => writeLS(`gl-mastered-${chapterId}`, mastered),
    [mastered, chapterId]
  );

  // Reset per-graph interactive lenses when switching graphs
  useEffect(() => {
    if (!current) return;
    writeLS(`gl-last-${chapterId}`, current.id);
    window.history.replaceState(null, '', `#${current.id}`);
    setRevealed({});
    setOpenQs({});
    setActiveStage('diagrams');
    setActiveLens('axes');
    setActiveVarIdx(0);
    setShowInlineVarPlot(false);
    setActiveSpy('question');
    if (current.diagrams?.length) {
      setActiveDiagramId(current.diagrams[0].id);
    } else {
      setActiveDiagramId(null);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [index, current?.id, chapterId]);

  // ---------------------------------------------------------------- toast
  const flash = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  // ---------------------------------------------------------- spy ids & marks
  const spyIds = useMemo(() => {
    if (!current) return [];
    const s = ['question'];
    if (current.diagrams.length) s.push('diagrams');
    s.push('anatomy');
    if (current.boardVariations.length) s.push('variations');
    if (current.markingScheme.length) s.push('scheme');
    if (current.commonMistakes.length) s.push('mistakes');
    if (
      current.examExtras?.numericalTrap ||
      current.examExtras?.linkedQuestions?.length
    ) {
      s.push('extras');
    }
    s.push('next');
    return s;
  }, [current]);

  const activeOrder = spyIds.indexOf(activeSpy);
  const totalMarks = current?.marks || 0;

  const checkedMarksSum = useMemo(() => {
    if (!current) return 0;
    return current.markingScheme.reduce((sum, m) => {
      const k = `${current.id}::${m.step}`;
      return sum + (checkedMarks[k] ? Number(m.marks) || 0 : 0);
    }, 0);
  }, [current, checkedMarks]);

  const coveredMarks = useMemo(() => {
    if (!current) return 0;
    if (checkedMarksSum > 0) return checkedMarksSum;
    const pastOrder = activeOrder >= spyIds.indexOf('scheme');
    if (pastOrder) return totalMarks;
    return 0;
  }, [current, checkedMarksSum, activeOrder, spyIds, totalMarks]);

  const toggleAllMarks = useCallback(() => {
    if (!current) return;
    const allOn = current.markingScheme.every(
      (m) => checkedMarks[`${current.id}::${m.step}`]
    );
    setCheckedMarks((prev) => {
      const next = { ...prev };
      current.markingScheme.forEach((m) => {
        next[`${current.id}::${m.step}`] = !allOn;
      });
      return next;
    });
  }, [current, checkedMarks]);

  // --------------------------------------------------- scroll + scroll-spy
  useEffect(() => {
    if (!current) return;
    spyEls.current = Array.from(document.querySelectorAll('[data-spy]'));
    let lastY = window.scrollY;
    let ticking = false;

    const update = () => {
      ticking = false;
      const y = window.scrollY;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progress.set(max > 0 ? Math.min(1, Math.max(0, y / max)) : 0);

      const dy = y - lastY;
      if (y < 80) setChromeHidden(false);
      else if (dy > 10) setChromeHidden(true);
      else if (dy < -8) setChromeHidden(false);
      lastY = y;

      if (!guidedFlow) {
        const line = window.innerHeight * 0.3;
        let cur = spyEls.current[0]?.dataset.spy || 'question';
        for (const el of spyEls.current) {
          if (el.getBoundingClientRect().top <= line) cur = el.dataset.spy;
          else break;
        }
        setActiveSpy((prevSpy) => (prevSpy === cur ? prevSpy : cur));
      }
    };

    const onScroll = () => {
      if (!ticking) {
        requestAnimationFrame(update);
        ticking = true;
      }
    };

    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [current, progress, guidedFlow, activeStage]);

  // ------------------------------------------------------------ navigation
  const goTo = useCallback(
    (i) => {
      if (i < 0 || i >= graphs.length) return;
      setIndex(i);
      setSheet(null);
    },
    [graphs.length]
  );

  const jump = useCallback(
    (id) => {
      setSheet(null);
      if (guidedFlow) {
        if (STUDY_STAGES.some((st) => st.id === id)) {
          setActiveStage(id);
          setActiveSpy(id);
          document
            .getElementById('gl-stage-bar')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
        if (id === 'mistakes') {
          setActiveStage('scheme');
          setActiveSpy('mistakes');
          document
            .getElementById('gl-stage-bar')
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
      const el = document.querySelector(`[data-spy="${id}"]`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActiveSpy(id);
      }
    },
    [guidedFlow]
  );

  const stepJump = useCallback(
    (dir) => {
      if (guidedFlow) {
        const idx = STUDY_STAGES.findIndex((s) => s.id === activeStage);
        const nextIdx = Math.min(
          STUDY_STAGES.length - 1,
          Math.max(0, idx + dir)
        );
        if (STUDY_STAGES[nextIdx]) {
          setActiveStage(STUDY_STAGES[nextIdx].id);
          setActiveSpy(STUDY_STAGES[nextIdx].id);
        }
        return;
      }
      const pos = Math.max(0, spyIds.indexOf(activeSpy));
      const target = spyIds[Math.min(spyIds.length - 1, Math.max(0, pos + dir))];
      if (target) jump(target);
    },
    [guidedFlow, activeStage, spyIds, activeSpy, jump]
  );

  const isMastered = current ? mastered.includes(current.id) : false;
  const toggleMastered = useCallback(() => {
    if (!current) return;
    setMastered((m) => {
      const has = m.includes(current.id);
      flash(has ? 'Unmarked as mastered' : 'Marked as mastered');
      return has ? m.filter((x) => x !== current.id) : [...m, current.id];
    });
  }, [current, flash]);

  const isShown = (k) => !recall || !!revealed[k];
  const reveal = (k) => setRevealed((r) => ({ ...r, [k]: true }));

  const copyLatex = (tex, k) => {
    navigator.clipboard?.writeText(tex);
    setCopied(k);
    flash('LaTeX copied');
    setTimeout(() => setCopied((c) => (c === k ? null : c)), 1400);
  };

  const scrollToKeyword = (kw) => {
    const marks = Array.from(document.querySelectorAll('mark.dv-kw'));
    const hit = marks.find(
      (m) => m.dataset.kw === kw.toLowerCase()
    );
    if (!hit) {
      flash(`Keyword: “${kw}”`);
      return;
    }
    hit.scrollIntoView({ behavior: 'smooth', block: 'center' });
    hit.classList.remove('dv-kw-flash');
    void hit.offsetWidth;
    hit.classList.add('dv-kw-flash');
  };

  // ------------------------------------------------------------- keyboard
  useEffect(() => {
    const onKey = (e) => {
      const t = e.target;
      const typing =
        t &&
        (t.tagName === 'INPUT' ||
          t.tagName === 'TEXTAREA' ||
          t.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
        return;
      }
      if (e.key === 'Escape') {
        setPaletteOpen(false);
        setSheet(null);
        setZoomed(null);
        return;
      }
      if (typing || paletteOpen || zoomed || e.metaKey || e.ctrlKey || e.altKey)
        return;

      switch (e.key) {
        case 'ArrowRight':
          goTo(index + 1);
          break;
        case 'ArrowLeft':
          goTo(index - 1);
          break;
        case 'j':
        case 'J':
          stepJump(1);
          break;
        case 'k':
        case 'K':
          stepJump(-1);
          break;
        case 'r':
        case 'R':
          setRecall((v) => !v);
          break;
        case 'f':
        case 'F':
          setFocus((v) => !v);
          break;
        case 'g':
        case 'G':
          setGuidedFlow((v) => !v);
          break;
        case 't':
        case 'T':
          setTheme((th) => (th === 'dusk' ? 'paper' : 'dusk'));
          break;
        case 'm':
        case 'M':
          toggleMastered();
          break;
        case '/':
          e.preventDefault();
          setPaletteOpen(true);
          break;
        default:
          break;
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, goTo, stepJump, paletteOpen, zoomed, toggleMastered]);

  // ---------------------------------------------------------- swipe (mobile)
  const touch = useRef(null);
  const onTouchStart = (e) => {
    if (e.target.closest('[data-noswipe], .katex-display, .dv-eq-line, .gl-pillbar'))
      return (touch.current = null);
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
      if (target >= 0 && target < graphs.length) {
        goTo(target);
        flash(`Graph ${target + 1} of ${graphs.length}`);
      }
    }
  };

  // ---------------------------------------------------------- palette items
  const paletteItems = useMemo(() => {
    if (!current) return [];
    const items = [];
    spyIds
      .filter((id) => id !== 'next')
      .forEach((id) => {
        items.push({
          id: `sec-${id}`,
          group: 'In this graph',
          label: SECTION_LABEL[id] || id,
          hint: '',
          icon:
            id === 'diagrams'
              ? TrendingUp
              : id === 'anatomy'
              ? Compass
              : id === 'mistakes'
              ? AlertTriangle
              : BookOpen,
          run: () => setTimeout(() => jump(id), 60),
        });
      });

    graphs.forEach((g, i) => {
      items.push({
        id: `g-${g.id}`,
        group: 'All chapter graphs',
        label: g.title,
        hint: `${g.priorityMeta.shortLabel} · ${g.marks}m`,
        keywords: g.triggerKeywords.join(' '),
        badge: mastered.includes(g.id) ? '✓' : pad(i + 1),
        badgeStyle:
          i === index
            ? { background: 'var(--accent)', color: 'var(--accent-ink)' }
            : mastered.includes(g.id)
            ? { background: 'var(--accent-soft)', color: 'var(--accent)' }
            : undefined,
        run: () => goTo(i),
      });
    });

    items.push(
      {
        id: 'a-guided',
        group: 'Actions',
        label: guidedFlow
          ? 'Switch to Full Scroll view'
          : 'Switch to 1-Stage Guided Focus',
        hint: 'G',
        icon: Layers,
        run: () => setGuidedFlow((v) => !v),
      },
      {
        id: 'a-recall',
        group: 'Actions',
        label: recall ? 'Switch to Read mode' : 'Switch to Recall mode',
        hint: 'R',
        icon: recall ? Eye : EyeOff,
        run: () => setRecall((v) => !v),
      },
      {
        id: 'a-focus',
        group: 'Actions',
        label: focus ? 'Exit focus spotlight' : 'Focus spotlight',
        hint: 'F',
        icon: focus ? Minimize2 : Maximize2,
        run: () => setFocus((v) => !v),
      },
      {
        id: 'a-theme',
        group: 'Actions',
        label: theme === 'dusk' ? 'Paper theme' : 'Dusk theme',
        hint: 'T',
        icon: theme === 'dusk' ? Sun : Moon,
        run: () => setTheme((t) => (t === 'dusk' ? 'paper' : 'dusk')),
      },
      {
        id: 'a-master',
        group: 'Actions',
        label: isMastered ? 'Unmark as mastered' : 'Mark as mastered',
        hint: 'M',
        icon: Flag,
        run: toggleMastered,
      },
      {
        id: 'a-back',
        group: 'Actions',
        label: 'Back to chapter',
        icon: ArrowLeft,
        run: () => (window.location.href = chapterHref),
      }
    );
    return items;
  }, [
    current,
    spyIds,
    graphs,
    index,
    mastered,
    guidedFlow,
    recall,
    focus,
    theme,
    isMastered,
    jump,
    goTo,
    toggleMastered,
    chapterHref,
  ]);

  const filteredIndex = useMemo(
    () =>
      graphs
        .map((g, i) => ({ g, i }))
        .filter(({ g }) =>
          filter === 'must'
            ? g.priorityMeta.key === 'must'
            : filter === 'high'
            ? g.priorityMeta.key === 'high' || g.priorityMeta.key === 'must'
            : filter === 'todo'
            ? !mastered.includes(g.id)
            : true
        ),
    [graphs, filter, mastered]
  );

  // ======================================================================
  // Loading / empty
  // ======================================================================
  if (loading) {
    return (
      <div className="dv" data-theme={theme}>
        <div className="dv-ambient" />
        <div
          className="max-w-[720px] mx-auto px-5 pt-28 space-y-5"
          aria-busy="true"
          aria-label="Loading graphs"
        >
          <div className="dv-skel h-4 w-40" />
          <div className="dv-skel h-12 w-full" />
          <div className="dv-skel h-12 w-3/4" />
          <div className="dv-skel h-64 w-full mt-8" />
          <div className="dv-skel h-28 w-full" />
        </div>
      </div>
    );
  }

  if (!current) {
    return (
      <div
        className="dv grid place-items-center px-6 text-center"
        data-theme={theme}
      >
        <div className="dv-ambient" />
        <div className="max-w-sm space-y-4">
          <span
            className="dv-iconbtn is-on mx-auto pointer-events-none"
            style={{ width: 52, height: 52 }}
          >
            <TrendingUp className="w-5 h-5" />
          </span>
          <h1 className="dv-h2">No graphs in this chapter yet</h1>
          <p className="dv-muted text-sm">
            Graphs for this chapter are being curated. You can explore the complete Graph Lab in Chapter 2 (Electrostatic Potential and Capacitance).
          </p>
          <div className="flex flex-wrap justify-center gap-2 pt-2">
            <Link
              to="/subjects/physics/chapters/electrostatic-potential/graphs"
              className="dv-btn dv-btn-primary inline-flex"
            >
              <Sparkles className="w-4 h-4" /> Ch 2 Graph Lab
            </Link>
            <Link to={chapterHref} className="dv-btn inline-flex">
              <ArrowLeft className="w-4 h-4" /> Back to chapter
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const masteredCount = graphs.filter((g) => mastered.includes(g.id)).length;
  const activeVariation =
    current.boardVariations[
      Math.min(activeVarIdx, Math.max(0, current.boardVariations.length - 1))
    ] || null;
  const linkedVarDiagram = activeVariation?.linkedDiagramId
    ? current.diagrams.find((d) => d.id === activeVariation.linkedDiagramId)
    : null;

  const currentStageIdx = STUDY_STAGES.findIndex((s) => s.id === activeStage);
  const prevStage =
    currentStageIdx > 0 ? STUDY_STAGES[currentStageIdx - 1] : null;
  const nextStage =
    currentStageIdx >= 0 && currentStageIdx < STUDY_STAGES.length - 1
      ? STUDY_STAGES[currentStageIdx + 1]
      : null;

  const showStage = (stageId) => !guidedFlow || activeStage === stageId;

  // ======================================================================
  // Sub-renders
  // ======================================================================
  const ProgressRing = ({ size = 30 }) => (
    <svg
      width={size}
      height={size}
      viewBox="0 0 36 36"
      className="shrink-0 -rotate-90"
      aria-hidden="true"
    >
      <circle
        cx="18"
        cy="18"
        r="15"
        fill="none"
        stroke="var(--line-strong)"
        strokeWidth="3"
      />
      <motion.circle
        cx="18"
        cy="18"
        r="15"
        fill="none"
        stroke="var(--accent)"
        strokeWidth="3"
        strokeLinecap="round"
        style={{ pathLength: progressSpring }}
      />
    </svg>
  );

  const MarksMeter = () =>
    current.markingScheme.length > 0 && (
      <div className="space-y-2">
        <div className="flex items-baseline justify-between">
          <span className="dv-eyebrow">Marks covered</span>
          <span className="dv-mono text-xs" style={{ color: 'var(--ink-2)' }}>
            <span style={{ color: 'var(--accent)' }}>{coveredMarks}</span> /{' '}
            {totalMarks}
          </span>
        </div>
        <div className="flex gap-1">
          {current.markingScheme.map((m, i) => {
            const k = `${current.id}::${m.step}`;
            const on =
              checkedMarks[k] ||
              (!checkedMarksSum && activeOrder >= spyIds.indexOf('scheme'));
            return (
              <span
                key={i}
                title={m.checkpoint}
                className="h-1.5 rounded-full transition-all duration-500"
                style={{
                  flex: m.marks || 1,
                  background: on ? 'var(--accent)' : 'var(--surface-3)',
                }}
              />
            );
          })}
        </div>
      </div>
    );

  const Outline = ({ compact = false }) => (
    <nav
      aria-label="On this page"
      className="space-y-0.5"
      style={{ borderLeft: compact ? 'none' : '1px solid var(--line)' }}
    >
      {spyIds
        .filter((id) => id !== 'next')
        .map((id) => {
          const active = guidedFlow
            ? activeStage === id ||
              (id === 'mistakes' && activeStage === 'scheme')
            : id === activeSpy;
          return (
            <button
              key={id}
              onClick={() => jump(id)}
              className={`dv-toc-link ${active ? 'is-active' : ''}`}
              aria-current={active ? 'location' : undefined}
            >
              <span className="truncate">{SECTION_LABEL[id] || id}</span>
            </button>
          );
        })}
    </nav>
  );

  const IndexList = ({ onPick }) => (
    <div className="space-y-1">
      {filteredIndex.map(({ g, i }) => {
        const done = mastered.includes(g.id);
        return (
          <button
            key={g.id}
            onClick={() => onPick(i)}
            className={`dv-index-item ${i === index ? 'is-current' : ''}`}
            aria-current={i === index ? 'page' : undefined}
          >
            <span
              className={`dv-index-num ${done && i !== index ? 'is-done' : ''}`}
            >
              {done && i !== index ? <Check className="w-3.5 h-3.5" /> : pad(i + 1)}
            </span>
            <span className="flex-1 min-w-0">
              <span
                className="dv-clamp-2 text-[0.84rem] leading-snug font-medium"
                style={{ color: i === index ? 'var(--ink)' : 'var(--ink-2)' }}
              >
                {g.title}
              </span>
              <span
                className="flex items-center gap-2 mt-1.5 text-[11px]"
                style={{ color: 'var(--ink-3)' }}
              >
                <span
                  className={`flex items-center gap-1 ${toneClass(
                    g.priorityMeta.tone
                  )}`}
                  style={{
                    color: `var(--${
                      g.priorityMeta.tone === 'muted'
                        ? 'ink-4'
                        : g.priorityMeta.tone
                    })`,
                  }}
                >
                  <span className="dv-dot" /> {g.priorityMeta.shortLabel}
                </span>
                <span>·</span>
                <span className="dv-mono">{g.marks}m</span>
                <span>·</span>
                <span className="dv-mono">{g.diagrams.length} plots</span>
              </span>
            </span>
          </button>
        );
      })}
      {filteredIndex.length === 0 && (
        <p
          className="text-center text-sm py-8"
          style={{ color: 'var(--ink-3)' }}
        >
          {filter === 'todo'
            ? 'Everything here is mastered. Brilliant.'
            : 'Nothing in this filter.'}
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
          className={`dv-chip dv-chip-sm cursor-pointer transition-colors ${
            filter === f.id ? 'is-accent' : ''
          }`}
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
      <header
        className={`dv-header ${
          chromeHidden && !focus ? 'max-lg:is-hidden' : ''
        } ${chromeHidden ? 'lg:!transform-none' : ''}`}
      >
        <div
          className={`h-full mx-auto flex items-center gap-2 pl-3 sm:pl-5 pr-16 sm:pr-20 md:pr-24 ${
            chromeHidden ? 'max-lg:-translate-y-full' : ''
          } transition-transform duration-500`}
          style={{ maxWidth: 1440 }}
        >
          <Link
            to={chapterHref}
            className="dv-iconbtn"
            aria-label="Back to chapter"
            title="Back to chapter"
          >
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
            onClick={() =>
              window.innerWidth < 1024
                ? setSheet('index')
                : setPaletteOpen(true)
            }
            className="flex items-center gap-2.5 min-w-0 h-10 pl-1.5 pr-3 rounded-xl transition-colors hover:bg-[var(--surface-2)] cursor-pointer"
            aria-label="Switch graph"
          >
            <span
              className="dv-index-num"
              style={{
                background: 'var(--accent-soft)',
                color: 'var(--accent)',
              }}
            >
              {pad(index + 1)}
            </span>
            <span className="min-w-0 text-left">
              <span className="hidden sm:block dv-eyebrow !text-[10px] truncate">
                {chapterName} · Graph Lab
              </span>
              <span
                className="block text-[0.82rem] font-semibold truncate max-w-[42vw] sm:max-w-[300px] xl:max-w-[380px]"
                style={{ color: 'var(--ink)' }}
              >
                {current.title}
              </span>
            </span>
            <ChevronRight
              className="w-3.5 h-3.5 rotate-90 shrink-0"
              style={{ color: 'var(--ink-3)' }}
            />
          </button>

          <div className="flex-1" />

          {/* Study mode: Read vs Recall */}
          <div
            className="dv-seg hidden md:inline-flex"
            role="group"
            aria-label="Study mode"
          >
            {[
              { id: false, label: 'Read', Icon: BookOpen },
              { id: true, label: 'Recall', Icon: Brain },
            ].map(({ id, label, Icon }) => (
              <button
                key={label}
                aria-pressed={recall === id}
                onClick={() => setRecall(id)}
                title={`${label} mode (R)`}
              >
                {recall === id && (
                  <motion.span
                    layoutId="gl-header-seg"
                    className="dv-seg-thumb"
                    transition={{ duration: 0.3, ease: EASE }}
                  />
                )}
                <Icon className="w-3.5 h-3.5" /> {label}
              </button>
            ))}
          </div>

          <div className="hidden md:flex items-center ml-1">
            <button
              className="dv-iconbtn"
              onClick={() => goTo(index - 1)}
              disabled={!prev}
              aria-label="Previous graph"
              title="Previous (←)"
            >
              <ChevronLeft className="w-[18px] h-[18px]" />
            </button>
            <span
              className="dv-mono text-[11px] w-11 text-center"
              style={{ color: 'var(--ink-3)' }}
            >
              {index + 1}/{graphs.length}
            </span>
            <button
              className="dv-iconbtn"
              onClick={() => goTo(index + 1)}
              disabled={!next}
              aria-label="Next graph"
              title="Next (→)"
            >
              <ChevronRight className="w-[18px] h-[18px]" />
            </button>
          </div>

          <button
            onClick={() => setPaletteOpen(true)}
            className="dv-btn hidden lg:inline-flex !h-9 ml-1"
            aria-label="Open quick navigation"
          >
            <Search className="w-3.5 h-3.5" />
            <span className="font-medium" style={{ color: 'var(--ink-3)' }}>
              Jump to…
            </span>
            <span className="dv-kbd">Ctrl K</span>
          </button>
          <button
            onClick={() => setPaletteOpen(true)}
            className="dv-iconbtn lg:hidden"
            aria-label="Search"
          >
            <Search className="w-[18px] h-[18px]" />
          </button>
          <button
            className={`dv-iconbtn hidden lg:inline-flex ${focus ? 'is-on' : ''}`}
            onClick={() => setFocus((v) => !v)}
            aria-pressed={focus}
            aria-label="Focus spotlight"
            title="Focus spotlight (F)"
          >
            {focus ? (
              <Minimize2 className="w-4 h-4" />
            ) : (
              <Maximize2 className="w-4 h-4" />
            )}
          </button>
          <button
            className="dv-iconbtn"
            onClick={() => setTheme((t) => (t === 'dusk' ? 'paper' : 'dusk'))}
            aria-label={
              theme === 'dusk' ? 'Switch to paper theme' : 'Switch to dusk theme'
            }
            title="Theme (T)"
          >
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={theme}
                initial={{ rotate: -40, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 40, opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                {theme === 'dusk' ? (
                  <Sun className="w-[18px] h-[18px]" />
                ) : (
                  <Moon className="w-[18px] h-[18px]" />
                )}
              </motion.span>
            </AnimatePresence>
          </button>
        </div>
      </header>

      {/* ── BODY GRID ──────────────────────────────────────────── */}
      <div
        className="mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12 pb-36 lg:pb-24 grid gap-10 xl:gap-14 lg:grid-cols-[minmax(0,1fr)_220px] xl:grid-cols-[260px_minmax(0,1fr)_220px]"
        style={{
          maxWidth: focus ? 1220 : 1440,
          gridTemplateColumns: focus ? 'minmax(0,1fr)' : undefined,
        }}
      >
        {/* Left rail — chapter graph index */}
        {!focus && (
          <aside className="hidden xl:block" aria-label="All chapter graphs">
            <div className="dv-rail space-y-5 pr-1">
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <GraduationCap
                    className="w-4 h-4"
                    style={{ color: 'var(--accent)' }}
                  />
                  <span className="dv-eyebrow">Graph mastery</span>
                </div>
                <div className="dv-progress-track">
                  <div
                    className="dv-progress-fill"
                    style={{
                      width: `${(masteredCount / graphs.length) * 100}%`,
                    }}
                  />
                </div>
                <p className="text-xs" style={{ color: 'var(--ink-3)' }}>
                  <span
                    style={{ color: 'var(--ink)' }}
                    className="font-semibold"
                  >
                    {masteredCount}
                  </span>{' '}
                  of {graphs.length} mastered
                </p>
              </div>
              <FilterPills />
              <IndexList onPick={goTo} />
            </div>
          </aside>
        )}

        {/* Reading column */}
        <main
          className="min-w-0"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <motion.article
            key={current.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: EASE }}
            className="mx-auto"
            style={{ maxWidth: 'var(--read-w)' }}
          >
            {/* HERO ------------------------------------------------ */}
            <header className="space-y-6 mb-10" data-spy="question">
              <div className="flex items-center gap-3 dv-eyebrow">
                <span style={{ color: 'var(--accent)' }}>
                  Graph {pad(index + 1)}
                </span>
                <span
                  className="h-px w-8"
                  style={{ background: 'var(--line-strong)' }}
                />
                <span>{chapterName}</span>
              </div>

              <h1 className="dv-title">{current.title}</h1>

              <div className="flex flex-wrap gap-2">
                <span
                  className={`dv-chip ${toneClass(current.priorityMeta.tone)}`}
                >
                  {current.priority === 'MUST_DO_PARETO' ? (
                    <Sparkles className="w-3.5 h-3.5" />
                  ) : (
                    <span className="dv-dot" />
                  )}
                  {current.priorityMeta.label}
                </span>

                <span className="dv-chip">
                  <Target
                    className="w-3.5 h-3.5"
                    style={{ color: 'var(--ink-3)' }}
                  />{' '}
                  {current.marks} marks
                </span>

                {current.tierMeta && (
                  <span className="dv-chip" title={current.tierMeta.raw}>
                    <span className="flex gap-0.5" aria-hidden="true">
                      {[1, 2, 3].map((l) => (
                        <span
                          key={l}
                          className="w-1 h-3 rounded-full"
                          style={{
                            background:
                              l <= (current.tierMeta.level || 1)
                                ? 'var(--accent)'
                                : 'var(--line-strong)',
                          }}
                        />
                      ))}
                    </span>
                    {current.tierMeta.label}
                  </span>
                )}

                {current.verification?.curve_math_accurate && (
                  <span className="dv-chip is-muted">
                    <ShieldCheck className="w-3.5 h-3.5" /> Curve & rubric verified
                  </span>
                )}

                {current.systemLinks?.linkedDerivIds?.length > 0 && (
                  <Link
                    to={`${derivationsHref}#${current.systemLinks.linkedDerivIds[0]}`}
                    className="dv-chip is-sky hover:brightness-110"
                  >
                    <Compass className="w-3.5 h-3.5" /> Linked:{' '}
                    {current.systemLinks.linkedDerivIds[0]}
                  </Link>
                )}

                {isMastered && (
                  <span className="dv-chip is-accent">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Mastered
                  </span>
                )}
              </div>

              {current.citations.length > 0 && (
                <div className="flex items-start gap-3 pt-1">
                  <span className="dv-eyebrow pt-1 shrink-0">Asked in</span>
                  <div className="flex flex-wrap gap-x-4 gap-y-1.5">
                    {current.citations.map((c) => (
                      <span
                        key={c}
                        className="dv-mono text-[12px]"
                        style={{ color: 'var(--ink-2)' }}
                      >
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <QuestionCarousel items={current.howAsked} />

              {current.triggerKeywords.length > 0 && (
                <div className="space-y-2.5">
                  <span className="dv-eyebrow">
                    Examiner trigger phrases — tap to locate in graph analysis
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {current.triggerKeywords.map((k) => (
                      <button
                        key={k}
                        onClick={() => scrollToKeyword(k)}
                        className="dv-chip is-accent cursor-pointer hover:brightness-110"
                        title="Find in the analysis"
                      >
                        {k}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </header>

            {/* STAGE FOCUS BAR ("Focus on one thing at a time") ---------------- */}
            <div
              id="gl-stage-bar"
              className="dv-card p-2.5 mb-12 flex flex-wrap items-center justify-between gap-2.5"
              data-noswipe
            >
              <div className="gl-pillbar flex-1 min-w-0" role="tablist" aria-label="Study stage">
                {STUDY_STAGES.map((st) => {
                  const isSel = guidedFlow
                    ? activeStage === st.id
                    : activeSpy === st.id ||
                      (st.id === 'scheme' && activeSpy === 'mistakes');
                  return (
                    <button
                      key={st.id}
                      type="button"
                      role="tab"
                      aria-selected={isSel}
                      onClick={() => {
                        if (guidedFlow) {
                          setActiveStage(st.id);
                          setActiveSpy(st.id);
                        } else {
                          jump(st.id);
                        }
                      }}
                      className="gl-pilltab"
                    >
                      {isSel && (
                        <motion.span
                          layoutId="gl-stage-seg"
                          className="dv-seg-thumb"
                          transition={{ duration: 0.28, ease: EASE }}
                        />
                      )}
                      <span
                        className="dv-mono text-[10.5px]"
                        style={{
                          color: isSel ? 'var(--accent)' : 'var(--ink-4)',
                        }}
                      >
                        {st.num}
                      </span>
                      <span>{st.label}</span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => setGuidedFlow((v) => !v)}
                className={`dv-btn !h-9 !px-3.5 !text-xs ${
                  guidedFlow ? 'dv-btn-primary' : ''
                }`}
                title="Toggle single-stage focus vs full vertical scroll (G)"
              >
                {guidedFlow ? (
                  <>
                    <Layers className="w-3.5 h-3.5" /> 1-Stage Focus
                  </>
                ) : (
                  <>
                    <LayoutGrid className="w-3.5 h-3.5" /> Full Scroll
                  </>
                )}
              </button>
            </div>

            {/* 01 · VISUAL GRAPH STUDIO ------------------------------------ */}
            {showStage('diagrams') && current.diagrams.length > 0 && (
              <section
                className="dv-section mb-14 space-y-6"
                data-spy="diagrams"
                aria-labelledby="h-diagrams"
              >
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <div className="dv-eyebrow mb-2">
                      Stage 01 · {current.diagrams.length} board plots
                    </div>
                    <h2 id="h-diagrams" className="dv-h2">
                      Visual graph studio
                    </h2>
                  </div>
                </div>

                <GraphStudio
                  diagrams={current.diagrams}
                  activeDiagramId={activeDiagramId}
                  onSelectDiagram={setActiveDiagramId}
                  recall={recall}
                  onZoom={setZoomed}
                />
              </section>
            )}

            {/* 02 · GRAPH ANATOMY ------------------------------------------ */}
            {showStage('anatomy') && (
              <section
                className="dv-section mb-14 space-y-6"
                data-spy="anatomy"
                aria-labelledby="h-anatomy"
              >
                <div className="flex items-end justify-between gap-4">
                  <div>
                    <div className="dv-eyebrow mb-2">Stage 02 · Deep dive</div>
                    <h2 id="h-anatomy" className="dv-h2">
                      Graph anatomy & calculus
                    </h2>
                  </div>
                  <button
                    type="button"
                    className="dv-btn !h-9 !text-xs"
                    onClick={() => setShowAllLenses((v) => !v)}
                  >
                    {showAllLenses ? 'Focus 1 lens' : 'Show all 4 lenses'}
                  </button>
                </div>

                {/* Governing Equations Panel */}
                {current.anatomy.governingEquations.length > 0 && (
                  <div className="space-y-2">
                    <span className="dv-eyebrow">Governing equations</span>
                    <div
                      className={`dv-eq !mt-1 ${
                        isShown('gov-eq') ? '' : 'is-hidden'
                      }`}
                      onClick={() => !isShown('gov-eq') && reveal('gov-eq')}
                      role={isShown('gov-eq') ? undefined : 'button'}
                      tabIndex={isShown('gov-eq') ? undefined : 0}
                    >
                      <div
                        className={
                          isShown('gov-eq') ? 'dv-eq-clear' : 'dv-eq-blur'
                        }
                        data-noswipe
                      >
                        {current.anatomy.governingEquations.map((eq, k) => (
                          <div key={k} className="dv-eq-line">
                            <SafeBlockMath math={eq} />
                          </div>
                        ))}
                      </div>
                      {isShown('gov-eq') ? (
                        <button
                          className="dv-eq-copy"
                          onClick={(e) => {
                            e.stopPropagation();
                            copyLatex(
                              current.anatomy.governingEquations.join('\n'),
                              'gov-eq'
                            );
                          }}
                          aria-label="Copy LaTeX"
                          title="Copy LaTeX"
                        >
                          {copied === 'gov-eq' ? (
                            <Check
                              className="w-3.5 h-3.5"
                              style={{ color: 'var(--accent)' }}
                            />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                        </button>
                      ) : (
                        <div className="dv-eq-overlay">
                          <span className="dv-chip is-accent shadow-lg">
                            <Eye className="w-3.5 h-3.5" /> Tap to check governing equations
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* 4-Lens Anatomy Switcher */}
                <div className="gl-pillbar" role="tablist" aria-label="Anatomy lens">
                  {ANATOMY_LENSES.map((lens) => {
                    const isSel = !showAllLenses && activeLens === lens.id;
                    return (
                      <button
                        key={lens.id}
                        type="button"
                        role="tab"
                        aria-selected={isSel}
                        onClick={() => {
                          setShowAllLenses(false);
                          setActiveLens(lens.id);
                        }}
                        className="gl-pilltab"
                      >
                        {isSel && (
                          <motion.span
                            layoutId="gl-lens-seg"
                            className="dv-seg-thumb"
                            transition={{ duration: 0.28, ease: EASE }}
                          />
                        )}
                        <span
                          className="dv-mono text-[10.5px]"
                          style={{
                            color: isSel ? 'var(--accent)' : 'var(--ink-4)',
                          }}
                        >
                          {lens.num}
                        </span>
                        <span>{lens.label}</span>
                      </button>
                    );
                  })}
                </div>

                {/* LENS 1: Axes & Quadrants */}
                {(showAllLenses || activeLens === 'axes') && (
                  <div className="space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      {/* X-Axis */}
                      <div className="dv-card p-5 space-y-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <span
                              className="dv-eyebrow"
                              style={{ color: 'var(--accent)' }}
                            >
                              Horizontal · X-Axis
                            </span>
                            <p
                              className="text-[0.95rem] font-semibold leading-snug"
                              style={{ color: 'var(--ink)' }}
                            >
                              <RichText
                                text={current.anatomy.xAxis.variable}
                                keywords={current.triggerKeywords}
                              />
                            </p>
                          </div>
                          <div className="gl-axis-badge">
                            <SafeInlineMath math={current.anatomy.xAxis.symbol} />
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {current.anatomy.xAxis.unit && (
                            <span className="dv-chip dv-chip-sm">
                              Unit:{' '}
                              <SafeInlineMath math={current.anatomy.xAxis.unit} />
                            </span>
                          )}
                          {current.anatomy.xAxis.landmarks.map((lm, i) => (
                            <span key={i} className="dv-chip dv-chip-sm is-accent">
                              <SafeInlineMath math={lm} />
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Y-Axis */}
                      <div className="dv-card p-5 space-y-4">
                        <div className="flex items-start justify-between gap-3">
                          <div className="space-y-1">
                            <span
                              className="dv-eyebrow"
                              style={{ color: 'var(--sky)' }}
                            >
                              Vertical · Y-Axis
                            </span>
                            <p
                              className="text-[0.95rem] font-semibold leading-snug"
                              style={{ color: 'var(--ink)' }}
                            >
                              <RichText
                                text={current.anatomy.yAxis.variable}
                                keywords={current.triggerKeywords}
                              />
                            </p>
                          </div>
                          <div className="gl-axis-badge is-sky">
                            <SafeInlineMath math={current.anatomy.yAxis.symbol} />
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {current.anatomy.yAxis.unit && (
                            <span className="dv-chip dv-chip-sm">
                              Unit:{' '}
                              <SafeInlineMath math={current.anatomy.yAxis.unit} />
                            </span>
                          )}
                          {current.anatomy.yAxis.landmarks.map((lm, i) => (
                            <span key={i} className="dv-chip dv-chip-sm is-sky">
                              <SafeInlineMath math={lm} />
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>

                    {current.anatomy.quadrants && (
                      <div className="dv-card p-5 space-y-2">
                        <span
                          className="dv-eyebrow"
                          style={{ color: 'var(--gold)' }}
                        >
                          Quadrant placement & polarity
                        </span>
                        <p className="dv-prose !text-[0.95rem]">
                          <RichText
                            text={current.anatomy.quadrants}
                            keywords={current.triggerKeywords}
                          />
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {/* LENS 2: Curve Shape & Key Coordinates */}
                {(showAllLenses || activeLens === 'curve') && (
                  <div className="space-y-4">
                    {current.anatomy.curveShape && (
                      <div className="dv-card p-5 space-y-2">
                        <span
                          className="dv-eyebrow"
                          style={{ color: 'var(--accent)' }}
                        >
                          Geometric curve profile
                        </span>
                        <p className="dv-prose !text-[0.95rem]">
                          <RichText
                            text={current.anatomy.curveShape}
                            keywords={current.triggerKeywords}
                          />
                        </p>
                      </div>
                    )}

                    {current.anatomy.keyCoordinates.length > 0 && (
                      <div className="space-y-2.5">
                        {current.anatomy.keyCoordinates.map((coord, i) => (
                          <div
                            key={i}
                            className="dv-card p-4 sm:p-5 flex items-start gap-3.5"
                          >
                            <span
                              className="dv-index-num"
                              style={{
                                background: 'var(--accent-soft)',
                                color: 'var(--accent)',
                              }}
                            >
                              {pad(i + 1)}
                            </span>
                            <p className="flex-1 text-[0.94rem] leading-relaxed" style={{ color: 'var(--ink-2)' }}>
                              <RichText
                                text={coord}
                                keywords={current.triggerKeywords}
                              />
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* LENS 3: Slope (dy/dx) */}
                {(showAllLenses || activeLens === 'slope') && (
                  <div className="dv-card p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span
                        className="dv-eyebrow"
                        style={{ color: 'var(--accent)' }}
                      >
                        Slope significance · dy / dx
                      </span>
                      <span className="dv-chip dv-chip-sm is-accent">
                        <TrendingUp className="w-3.5 h-3.5" /> Frequently tested
                      </span>
                    </div>

                    {current.anatomy.slope.equations.length > 0 && (
                      <div className="dv-eq !mt-0">
                        {current.anatomy.slope.equations.map((eq, i) => (
                          <div key={i} className="dv-eq-line">
                            <SafeBlockMath math={eq} />
                          </div>
                        ))}
                      </div>
                    )}

                    <p className="dv-prose !text-[0.95rem]">
                      <RichText
                        text={current.anatomy.slope.meaning}
                        keywords={current.triggerKeywords}
                      />
                    </p>
                  </div>
                )}

                {/* LENS 4: Area Under Curve (∫y dx) */}
                {(showAllLenses || activeLens === 'area') && (
                  <div className="dv-card p-5 sm:p-6 space-y-4">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <span
                        className="dv-eyebrow"
                        style={{ color: 'var(--gold)' }}
                      >
                        Area under curve · ∫ y dx
                      </span>
                      <span
                        className={`dv-chip dv-chip-sm ${
                          current.anatomy.area.hasEquation
                            ? 'is-gold'
                            : 'is-muted'
                        }`}
                      >
                        {current.anatomy.area.hasEquation
                          ? 'Physical integral quantity'
                          : 'Not directly tested in CBSE'}
                      </span>
                    </div>

                    {current.anatomy.area.equations.length > 0 && (
                      <div className="dv-eq !mt-0">
                        {current.anatomy.area.equations.map((eq, i) => (
                          <div key={i} className="dv-eq-line">
                            <SafeBlockMath math={eq} />
                          </div>
                        ))}
                      </div>
                    )}

                    <p className="dv-prose !text-[0.95rem]">
                      <RichText
                        text={current.anatomy.area.meaning}
                        keywords={current.triggerKeywords}
                      />
                    </p>
                  </div>
                )}
              </section>
            )}

            {/* 03 · BOARD VARIATIONS --------------------------------------- */}
            {showStage('variations') && current.boardVariations.length > 0 && (
              <section
                className="dv-section mb-14 space-y-6"
                data-spy="variations"
                aria-labelledby="h-variations"
              >
                <div>
                  <div className="dv-eyebrow mb-2">
                    Stage 03 · {current.boardVariations.length} exam twists
                  </div>
                  <h2 id="h-variations" className="dv-h2">
                    How CBSE twists this graph
                  </h2>
                </div>

                {/* 1-at-a-time Variation Switcher */}
                <div
                  className="gl-pillbar"
                  role="tablist"
                  aria-label="Board variations"
                >
                  {current.boardVariations.map((v, idx) => {
                    const isSel = idx === activeVarIdx;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        role="tab"
                        aria-selected={isSel}
                        onClick={() => {
                          setActiveVarIdx(idx);
                          setShowInlineVarPlot(false);
                        }}
                        className="gl-pilltab"
                      >
                        {isSel && (
                          <motion.span
                            layoutId="gl-var-seg"
                            className="dv-seg-thumb"
                            transition={{ duration: 0.28, ease: EASE }}
                          />
                        )}
                        <span
                          className="dv-mono text-[10.5px]"
                          style={{
                            color: isSel ? 'var(--accent)' : 'var(--ink-4)',
                          }}
                        >
                          0{idx + 1}
                        </span>
                        <span>{v.shortTitle}</span>
                      </button>
                    );
                  })}
                </div>

                {activeVariation && (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={activeVariation.id}
                      initial={{ opacity: 0, y: 6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.25, ease: EASE }}
                      className="dv-card p-5 sm:p-7 space-y-5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`dv-chip dv-chip-sm ${toneClass(
                              activeVariation.tone
                            )}`}
                          >
                            {activeVariation.badge}
                          </span>
                          <span className="dv-eyebrow">
                            Twist {activeVariation.index} of{' '}
                            {current.boardVariations.length}
                          </span>
                        </div>

                        {linkedVarDiagram && (
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              className="dv-btn !h-8 !px-3 !text-xs"
                              onClick={() => setShowInlineVarPlot((v) => !v)}
                            >
                              <Eye className="w-3.5 h-3.5" />
                              {showInlineVarPlot
                                ? 'Hide plot'
                                : `Preview ${linkedVarDiagram.shortLabel}`}
                            </button>
                            <button
                              type="button"
                              className="dv-iconbtn"
                              style={{ width: 32, height: 32 }}
                              onClick={() =>
                                setZoomed({
                                  id: linkedVarDiagram.id,
                                  svg: linkedVarDiagram.svg,
                                  caption: linkedVarDiagram.caption,
                                })
                              }
                              title="Zoom variation plot"
                            >
                              <Maximize2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="space-y-1.5">
                        <span className="dv-eyebrow">
                          When the examiner changes the condition
                        </span>
                        <p
                          className="dv-serif text-xl sm:text-[1.3rem] leading-snug"
                          style={{ color: 'var(--ink)' }}
                        >
                          <RichText
                            text={activeVariation.condition}
                            keywords={current.triggerKeywords}
                          />
                        </p>
                      </div>

                      {showInlineVarPlot && linkedVarDiagram?.svg && (
                        <div
                          className="dv-figure-canvas gl-canvas-grid rounded-2xl border p-4"
                          style={{ borderColor: 'var(--line)' }}
                          onClick={() =>
                            setZoomed({
                              id: linkedVarDiagram.id,
                              svg: linkedVarDiagram.svg,
                              caption: linkedVarDiagram.caption,
                            })
                          }
                        >
                          <div
                            dangerouslySetInnerHTML={{
                              __html: scopeSvgIds(
                                linkedVarDiagram.svg,
                                `var-inline-${activeVariation.id}`
                              ),
                            }}
                          />
                        </div>
                      )}

                      {activeVariation.equations.length > 0 && (
                        <div
                          className={`dv-eq !mt-0 ${
                            isShown(`var-${activeVariation.id}`)
                              ? ''
                              : 'is-hidden'
                          }`}
                          onClick={() =>
                            !isShown(`var-${activeVariation.id}`) &&
                            reveal(`var-${activeVariation.id}`)
                          }
                        >
                          <div
                            className={
                              isShown(`var-${activeVariation.id}`)
                                ? 'dv-eq-clear'
                                : 'dv-eq-blur'
                            }
                            data-noswipe
                          >
                            {activeVariation.equations.map((eq, i) => (
                              <div key={i} className="dv-eq-line">
                                <SafeBlockMath math={eq} />
                              </div>
                            ))}
                          </div>
                          {!isShown(`var-${activeVariation.id}`) && (
                            <div className="dv-eq-overlay">
                              <span className="dv-chip is-accent shadow-lg">
                                <Eye className="w-3.5 h-3.5" /> Tap to check modified equation
                              </span>
                            </div>
                          )}
                        </div>
                      )}

                      {activeVariation.howToSolve && (
                        <div className="dv-check !mt-0">
                          <CheckCircle2
                            className="w-4 h-4 shrink-0 mt-0.5"
                            style={{ color: 'var(--accent)' }}
                          />
                          <div className="flex-1 text-[0.92rem] leading-relaxed">
                            <span
                              className="font-semibold"
                              style={{ color: 'var(--accent)' }}
                            >
                              How to solve —{' '}
                            </span>
                            <RichText
                              text={activeVariation.howToSolve}
                              keywords={current.triggerKeywords}
                            />
                          </div>
                        </div>
                      )}
                    </motion.div>
                  </AnimatePresence>
                )}
              </section>
            )}

            {/* 04 · MARKING SCHEME & PITFALLS ------------------------------ */}
            {showStage('scheme') && (
              <>
                {current.markingScheme.length > 0 && (
                  <section
                    className="dv-section mb-14"
                    data-spy="scheme"
                    aria-labelledby="h-scheme"
                  >
                    <div className="flex items-end justify-between gap-4 mb-6">
                      <div>
                        <div className="dv-eyebrow mb-2">Examiner&apos;s lens</div>
                        <h2 id="h-scheme" className="dv-h2">
                          How the {totalMarks} marks are given
                        </h2>
                      </div>
                      <button
                        type="button"
                        className="dv-btn !h-9 !text-xs"
                        onClick={toggleAllMarks}
                      >
                        <Check className="w-3.5 h-3.5" />
                        {checkedMarksSum >= totalMarks
                          ? 'Reset rubric'
                          : 'Self-check all'}
                      </button>
                    </div>

                    <div className="dv-card overflow-hidden">
                      <div className="flex h-2">
                        {current.markingScheme.map((m, i) => {
                          const k = `${current.id}::${m.step}`;
                          const isChecked = Boolean(checkedMarks[k]);
                          return (
                            <span
                              key={i}
                              style={{
                                flex: m.marks || 1,
                                background: 'var(--accent)',
                                opacity: isChecked
                                  ? 1
                                  : 1 -
                                    i * (0.55 / current.markingScheme.length),
                                marginRight:
                                  i < current.markingScheme.length - 1 ? 2 : 0,
                              }}
                            />
                          );
                        })}
                      </div>
                      <ol>
                        {current.markingScheme.map((m, i) => {
                          const k = `${current.id}::${m.step}`;
                          const isChecked = Boolean(checkedMarks[k]);
                          return (
                            <li
                              key={i}
                              onClick={() =>
                                setCheckedMarks((prev) => ({
                                  ...prev,
                                  [k]: !prev[k],
                                }))
                              }
                              className="flex gap-4 p-4 sm:p-5 cursor-pointer transition-colors hover:bg-[var(--surface-2)]"
                              style={{
                                borderTop: i ? '1px solid var(--line)' : 'none',
                              }}
                            >
                              <span
                                className="dv-mono text-sm font-semibold shrink-0 w-11 pt-0.5"
                                style={{ color: 'var(--accent)' }}
                              >
                                +{m.marks}
                              </span>
                              <div className="flex-1 min-w-0 space-y-2">
                                <p
                                  className="text-[0.92rem] leading-relaxed"
                                  style={{ color: 'var(--ink-2)' }}
                                >
                                  <LatexText text={m.checkpoint} />
                                </p>
                                {m.atElements?.length > 0 && (
                                  <div className="flex flex-wrap gap-1.5">
                                    {m.atElements.map((el) => (
                                      <span
                                        key={el}
                                        className="dv-chip dv-chip-sm"
                                      >
                                        #{el}
                                      </span>
                                    ))}
                                  </div>
                                )}
                              </div>
                              <span
                                className="w-5 h-5 rounded-md grid place-items-center shrink-0 mt-0.5"
                                style={{
                                  background: isChecked
                                    ? 'var(--accent)'
                                    : 'var(--surface-2)',
                                  color: isChecked
                                    ? 'var(--accent-ink)'
                                    : 'transparent',
                                  border: isChecked
                                    ? 'none'
                                    : '1px solid var(--line-strong)',
                                }}
                              >
                                <Check className="w-3.5 h-3.5" />
                              </span>
                            </li>
                          );
                        })}
                      </ol>
                    </div>
                  </section>
                )}

                {current.commonMistakes.length > 0 && (
                  <section
                    className="dv-section mb-14 space-y-6"
                    data-spy="mistakes"
                    aria-labelledby="h-mistakes"
                  >
                    <div>
                      <div className="dv-eyebrow mb-2">Where marks slip</div>
                      <h2 id="h-mistakes" className="dv-h2">
                        Common pitfalls
                      </h2>
                    </div>
                    <div className="space-y-3">
                      {current.commonMistakes.map((m, i) => (
                        <div
                          key={i}
                          className="dv-card p-5 space-y-3"
                          style={{ borderColor: 'var(--rose-line)' }}
                        >
                          <div className="flex items-start gap-3">
                            <AlertTriangle
                              className="w-4 h-4 shrink-0 mt-1"
                              style={{ color: 'var(--rose)' }}
                            />
                            <div className="flex-1 min-w-0 space-y-2">
                              {m.marksLostAt && (
                                <span className="dv-chip dv-chip-sm is-rose">
                                  Marks lost at {m.marksLostAt}
                                </span>
                              )}
                              <p
                                className="text-[0.95rem] leading-relaxed"
                                style={{ color: 'var(--ink)' }}
                              >
                                <LatexText text={m.mistake} />
                              </p>
                            </div>
                          </div>
                          {m.correctPractice && (
                            <div
                              className="flex items-start gap-3 pt-3"
                              style={{
                                borderTop: '1px dashed var(--line-strong)',
                              }}
                            >
                              <CheckCircle2
                                className="w-4 h-4 shrink-0 mt-1"
                                style={{ color: 'var(--accent)' }}
                              />
                              <p
                                className="text-[0.92rem] leading-relaxed"
                                style={{ color: 'var(--ink-2)' }}
                              >
                                <LatexText text={m.correctPractice} />
                              </p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}

            {/* 05 · EXAM EXTRAS & PYQs ------------------------------------- */}
            {showStage('extras') &&
              (current.examExtras?.numericalTrap ||
                current.examExtras?.linkedQuestions?.length > 0) && (
                <section
                  className="dv-section mb-14 space-y-6"
                  data-spy="extras"
                  aria-labelledby="h-extras"
                >
                  <div>
                    <div className="dv-eyebrow mb-2">Test yourself</div>
                    <h2 id="h-extras" className="dv-h2">
                      Numerical trap & board questions
                    </h2>
                  </div>

                  {current.examExtras?.numericalTrap && (
                    <div
                      className="dv-card p-5 sm:p-6 space-y-3"
                      style={{
                        background:
                          'linear-gradient(135deg, var(--gold-soft), transparent 60%), var(--surface)',
                        borderColor: 'var(--gold-line)',
                      }}
                    >
                      <span className="dv-chip dv-chip-sm is-gold">
                        Numerical trap
                      </span>
                      <p
                        className="text-[0.98rem] leading-relaxed"
                        style={{ color: 'var(--ink)' }}
                      >
                        <LatexText
                          text={current.examExtras.numericalTrap.pattern}
                        />
                      </p>
                      {current.examExtras.numericalTrap.keyStep && (
                        <p
                          className="text-[0.92rem] leading-relaxed"
                          style={{ color: 'var(--ink-2)' }}
                        >
                          <span
                            className="font-semibold"
                            style={{ color: 'var(--gold)' }}
                          >
                            Key move —{' '}
                          </span>
                          <LatexText
                            text={current.examExtras.numericalTrap.keyStep}
                          />
                        </p>
                      )}
                    </div>
                  )}

                  {current.examExtras?.linkedQuestions?.length > 0 && (
                    <div className="space-y-2.5">
                      {current.examExtras.linkedQuestions.map((q, i) => {
                        const open = !!openQs[i];
                        return (
                          <div key={q.id || i} className="dv-card overflow-hidden">
                            <button
                              className="w-full text-left flex items-start gap-3 p-4 sm:p-5 cursor-pointer"
                              onClick={() =>
                                setOpenQs((o) => ({ ...o, [i]: !o[i] }))
                              }
                              aria-expanded={open}
                            >
                              <span
                                className="dv-mono text-xs pt-1 shrink-0"
                                style={{ color: 'var(--accent)' }}
                              >
                                Q{i + 1}
                              </span>
                              <span
                                className="flex-1 text-[0.95rem] leading-relaxed font-medium"
                                style={{ color: 'var(--ink)' }}
                              >
                                <LatexText text={q.question} />
                              </span>
                              <span className="dv-chip dv-chip-sm shrink-0">
                                {open ? 'Hide' : 'Answer'}
                              </span>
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
                                  <p
                                    className="px-4 sm:px-5 pb-5 pl-[2.9rem] sm:pl-[3.15rem] text-[0.92rem] leading-relaxed"
                                    style={{ color: 'var(--ink-2)' }}
                                  >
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

            {/* GUIDED FOCUS STEPPER FOOTER --------------------------------- */}
            {guidedFlow && (
              <div className="dv-card p-4 mb-10 flex items-center justify-between gap-3">
                <button
                  type="button"
                  className="dv-btn"
                  disabled={!prevStage}
                  onClick={() => {
                    if (prevStage) {
                      setActiveStage(prevStage.id);
                      setActiveSpy(prevStage.id);
                      document
                        .getElementById('gl-stage-bar')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }
                  }}
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>{prevStage ? prevStage.label : 'Start'}</span>
                </button>

                <span className="dv-eyebrow">
                  Stage {currentStageIdx + 1} of {STUDY_STAGES.length}
                </span>

                {nextStage ? (
                  <button
                    type="button"
                    className="dv-btn dv-btn-primary"
                    onClick={() => {
                      setActiveStage(nextStage.id);
                      setActiveSpy(nextStage.id);
                      document
                        .getElementById('gl-stage-bar')
                        ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }}
                  >
                    <span>Next: {nextStage.label}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    className="dv-btn dv-btn-primary"
                    onClick={toggleMastered}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isMastered ? 'Mastered' : 'Mark mastered'}</span>
                  </button>
                )}
              </div>
            )}

            {/* FINISH + NEXT ----------------------------------------------- */}
            <section
              data-spy="next"
              className="pt-10 space-y-4"
              style={{ borderTop: '1px solid var(--line)' }}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h2 className="dv-h2">
                    {isMastered
                      ? 'Mastered.'
                      : 'Could you sketch this graph from memory?'}
                  </h2>
                  <p className="text-sm mt-1" style={{ color: 'var(--ink-3)' }}>
                    {isMastered
                      ? 'Revisit in Recall mode before the exam.'
                      : 'Try Recall mode once, then mark it mastered.'}
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  {!recall && !isMastered && (
                    <button
                      className="dv-btn"
                      onClick={() => {
                        setRecall(true);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    >
                      <Brain className="w-4 h-4" /> Try recall
                    </button>
                  )}
                  <button
                    className={`dv-btn ${isMastered ? '' : 'dv-btn-primary'}`}
                    onClick={toggleMastered}
                  >
                    {isMastered ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Circle className="w-4 h-4" />
                    )}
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
                    <div className="dv-eyebrow mb-2">
                      Up next · {pad(index + 2)}
                    </div>
                    <div
                      className="dv-serif text-xl sm:text-2xl leading-snug"
                      style={{ color: 'var(--ink)' }}
                    >
                      {next.title}
                    </div>
                    <div className="flex items-center gap-2 mt-3">
                      <span
                        className={`dv-chip dv-chip-sm ${toneClass(
                          next.priorityMeta.tone
                        )}`}
                      >
                        {next.priorityMeta.label}
                      </span>
                      <span className="dv-chip dv-chip-sm">
                        {next.marks} marks
                      </span>
                      <span
                        className="hidden lg:inline-flex items-center gap-1.5 text-[11px] ml-1"
                        style={{ color: 'var(--ink-4)' }}
                      >
                        or press <span className="dv-kbd">→</span>
                      </span>
                    </div>
                  </div>
                  <span
                    className="w-12 h-12 rounded-2xl grid place-items-center shrink-0 transition-transform group-hover:translate-x-1"
                    style={{
                      background: 'var(--accent)',
                      color: 'var(--accent-ink)',
                    }}
                  >
                    <ArrowRight className="w-5 h-5" />
                  </span>
                </button>
              )}

              {prev && (
                <button
                  onClick={() => goTo(index - 1)}
                  className="flex items-center gap-2 text-sm py-2 cursor-pointer hover:underline underline-offset-4"
                  style={{ color: 'var(--ink-3)' }}
                >
                  <ArrowLeft className="w-4 h-4" />{' '}
                  <span className="truncate">Previous: {prev.title}</span>
                </button>
              )}

              {!next && (
                <div className="dv-card p-6 text-center space-y-2">
                  <GraduationCap
                    className="w-6 h-6 mx-auto"
                    style={{ color: 'var(--accent)' }}
                  />
                  <p
                    className="dv-serif text-xl"
                    style={{ color: 'var(--ink)' }}
                  >
                    End of chapter graphs
                  </p>
                  <p className="text-sm" style={{ color: 'var(--ink-3)' }}>
                    {masteredCount} of {graphs.length} mastered.
                  </p>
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
                <span className="dv-eyebrow block">On this graph</span>
                <Outline />
              </div>
              <div
                className="space-y-2 pt-2 text-[11px]"
                style={{ color: 'var(--ink-4)' }}
              >
                <div className="flex items-center gap-2">
                  <span className="dv-kbd">J</span>
                  <span className="dv-kbd">K</span> next / prev section
                </div>
                <div className="flex items-center gap-2">
                  <span className="dv-kbd">G</span> 1-stage focus ·{' '}
                  <span className="dv-kbd">R</span> recall
                </div>
                <div className="flex items-center gap-2">
                  <span className="dv-kbd">F</span> focus ·{' '}
                  <span className="dv-kbd">M</span> mastered
                </div>
              </div>
            </div>
          </aside>
        )}
      </div>

      {/* Focus-mode floating outline (desktop) */}
      {focus && (
        <div
          className="hidden lg:flex fixed right-6 top-1/2 -translate-y-1/2 flex-col gap-2 z-30"
          aria-label="Section navigator"
        >
          {spyIds
            .filter((id) => id !== 'next')
            .map((id) => (
              <button
                key={id}
                onClick={() => jump(id)}
                title={SECTION_LABEL[id]}
                aria-label={SECTION_LABEL[id]}
                className="group flex items-center justify-end gap-2 cursor-pointer"
              >
                <span
                  className="text-[11px] opacity-0 group-hover:opacity-100 transition-opacity"
                  style={{ color: 'var(--ink-3)' }}
                >
                  {SECTION_LABEL[id]}
                </span>
                <span
                  className="h-1.5 rounded-full transition-all duration-300"
                  style={{
                    width: id === activeSpy ? 22 : 10,
                    background:
                      id === activeSpy
                        ? 'var(--accent)'
                        : spyIds.indexOf(id) < activeOrder
                        ? 'var(--accent-line)'
                        : 'var(--line-strong)',
                  }}
                />
              </button>
            ))}
        </div>
      )}

      {/* ── MOBILE DOCK ───────────────────────────────────────── */}
      <nav
        className={`dv-dock lg:hidden ${chromeHidden ? 'is-hidden' : ''}`}
        aria-label="Graph navigation"
      >
        <button
          className="dv-iconbtn"
          onClick={() => goTo(index - 1)}
          disabled={!prev}
          aria-label="Previous graph"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          className="dv-dock-main"
          onClick={() => setSheet('outline')}
          aria-label="Open navigator"
        >
          <ProgressRing />
          <span className="min-w-0 flex-1">
            <span
              className="block text-[0.8rem] font-semibold truncate"
              style={{ color: 'var(--ink)' }}
            >
              {SECTION_LABEL[activeSpy] || 'Overview'}
            </span>
            <span
              className="block text-[10.5px] dv-mono truncate"
              style={{ color: 'var(--ink-3)' }}
            >
              {pad(index + 1)}/{pad(graphs.length)}
              {current.markingScheme.length > 0 &&
                ` · ${coveredMarks}/${totalMarks} marks`}
            </span>
          </span>
          <ListTree
            className="w-4 h-4 shrink-0"
            style={{ color: 'var(--ink-3)' }}
          />
        </button>
        <button
          className={`dv-iconbtn ${recall ? 'is-on' : ''}`}
          onClick={() => {
            setRecall((v) => !v);
            flash(recall ? 'Read mode' : 'Recall mode — tap panels to check');
          }}
          aria-pressed={recall}
          aria-label="Toggle recall mode"
        >
          {recall ? (
            <EyeOff className="w-5 h-5" />
          ) : (
            <Brain className="w-5 h-5" />
          )}
        </button>
        <button
          className="dv-iconbtn"
          onClick={() => goTo(index + 1)}
          disabled={!next}
          aria-label="Next graph"
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </nav>

      {/* ── NAVIGATOR SHEET (mobile/tablet) ───────────────────── */}
      <Sheet open={!!sheet} onClose={() => setSheet(null)} label="Navigator">
        <div className="px-5 pt-2 pb-3 flex items-center justify-between gap-3">
          <div className="dv-seg" role="tablist">
            {[
              { id: 'outline', label: 'This graph', Icon: ListTree },
              { id: 'index', label: 'All', Icon: Layers },
            ].map(({ id, label, Icon }) => (
              <button
                key={id}
                role="tab"
                aria-pressed={sheet === id}
                aria-selected={sheet === id}
                onClick={() => setSheet(id)}
              >
                {sheet === id && (
                  <motion.span
                    layoutId="gl-sheet-seg"
                    className="dv-seg-thumb"
                    transition={{ duration: 0.3, ease: EASE }}
                  />
                )}
                <Icon className="w-3.5 h-3.5" /> {label}
              </button>
            ))}
          </div>
          <span
            className="dv-mono text-[11px]"
            style={{ color: 'var(--ink-3)' }}
          >
            {masteredCount}/{graphs.length} ✓
          </span>
        </div>
        <div className="flex-1 overflow-y-auto px-4 pb-6 dv-scroll">
          {sheet === 'outline' ? (
            <div className="space-y-5 pt-1">
              <div className="px-1">
                <div className="dv-eyebrow mb-1">
                  {pad(index + 1)} · {current.priorityMeta.label}
                </div>
                <p
                  className="dv-serif text-lg leading-snug"
                  style={{ color: 'var(--ink)' }}
                >
                  {current.title}
                </p>
              </div>
              <div className="px-1">
                <MarksMeter />
              </div>
              <Outline compact />
              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  className="dv-btn justify-center"
                  onClick={() => {
                    setSheet(null);
                    setTheme((t) => (t === 'dusk' ? 'paper' : 'dusk'));
                  }}
                >
                  {theme === 'dusk' ? (
                    <Sun className="w-4 h-4" />
                  ) : (
                    <Moon className="w-4 h-4" />
                  )}{' '}
                  {theme === 'dusk' ? 'Paper' : 'Dusk'}
                </button>
                <button
                  className={`dv-btn justify-center ${
                    isMastered ? '' : 'dv-btn-primary'
                  }`}
                  onClick={toggleMastered}
                >
                  {isMastered ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <Circle className="w-4 h-4" />
                  )}{' '}
                  {isMastered ? 'Mastered' : 'Mastered?'}
                </button>
              </div>
              <p
                className="text-center text-[11px] pt-1"
                style={{ color: 'var(--ink-4)' }}
              >
                Tip: swipe left / right on the page to switch graphs
              </p>
            </div>
          ) : (
            <div className="space-y-3 pt-1">
              <FilterPills />
              <IndexList onPick={goTo} />
            </div>
          )}
        </div>
      </Sheet>

      <CommandPalette
        open={paletteOpen}
        onClose={() => setPaletteOpen(false)}
        items={paletteItems}
      />
      <Lightbox diagram={zoomed} onClose={() => setZoomed(null)} />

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

export default PhysicsGraphsPage;
