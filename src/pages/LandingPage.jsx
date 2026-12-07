import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  ArrowRight,
  BookOpen,
  PenTool,
  FileText,
  Lock,
  Atom,
  FlaskConical,
  Sigma,
  Activity,
  CheckCircle2,
  ChevronRight,
  Layers,
} from 'lucide-react';
import { chapters } from '../data/mockData';
import { ALL_WRITING_UNITS } from '../components/WritingV2/writingV2Utils';

const QUICK_CHIPS = [
  { label: 'Notice Writing', to: '/subjects/english/writing/notice' },
  { label: 'Invitations', to: '/subjects/english/writing/invitations' },
  { label: 'Replies', to: '/subjects/english/writing/reply' },
  { label: 'Keeping Quiet', to: '/subjects/english/chapters/keeping-quiet/notes' },
  { label: 'The Tiger King', to: '/subjects/english/chapters/the-tiger-king/notes' },
];

const ENGLISH_PILLARS = [
  {
    id: 'literature',
    kicker: 'Section C · 40 Marks',
    title: 'Literature Studio',
    desc: 'Flamingo Prose, Poems, and Vistas organized into Starter, Standard, and Topper stages with crisp bullet notes and PYQs.',
    to: '/subjects/english/literature',
    cta: 'Open Literature',
    icon: BookOpen,
  },
  {
    id: 'writing',
    kicker: 'Section B · 18 Marks',
    title: 'Writing Skills Lab',
    desc: 'All 7 CBSE formats with interactive ruled boxes, live draft word counters, 1.5/4 vs 4/4 score clinics, and PYQ drills.',
    to: '/subjects/english/writing',
    cta: 'Open Writing Lab',
    icon: PenTool,
  },
  {
    id: 'reading',
    kicker: 'Section A · 22 Marks',
    title: 'Reading Passages',
    desc: 'Discursive and case-based unseen passages with skimming flow, timing discipline, and distraction-free evaluation.',
    to: '/subjects/english/unseen',
    cta: 'Open Reading',
    icon: FileText,
  },
];

const UPCOMING_SUBJECTS = [
  {
    id: 'physics',
    name: 'Physics',
    note: 'Derivations, graphs & numericals',
    icon: Atom,
  },
  {
    id: 'chemistry',
    name: 'Chemistry',
    note: 'Organic reactions & solutions',
    icon: FlaskConical,
  },
  {
    id: 'mathematics',
    name: 'Mathematics',
    note: 'Calculus, vectors & 3D geometry',
    icon: Sigma,
  },
  {
    id: 'physical-education',
    name: 'Physical Education',
    note: 'Unit notes & full mocks',
    icon: Activity,
  },
];

const HeroPreviewWidget = () => {
  const [tab, setTab] = useState('writing');

  return (
    <div
      data-ui="true"
      className="bg-[#1a1815] border border-[#2c2720] rounded-2xl p-5 sm:p-6"
    >
      {/* Interactive Mode Switcher */}
      <div className="flex items-center justify-between gap-2 pb-4 mb-4 border-b border-[#24201b]">
        <div className="flex items-center gap-1 bg-[#131210] border border-[#26221c] rounded-lg p-1">
          {[
            { id: 'writing', label: 'Writing Box' },
            { id: 'levels', label: '3-Level Path' },
            { id: 'practice', label: 'PYQ Drills' },
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setTab(item.id)}
              className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                tab === item.id
                  ? 'bg-[#26221d] text-[#dfa44d] border border-[#dfa44d]/30'
                  : 'text-[#a69e90] hover:text-[#ece7dd] border border-transparent'
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        <span className="text-[11px] font-mono text-[#928b7f] hidden sm:inline">
          Preview
        </span>
      </div>

      {/* Live Preview Panel */}
      <AnimatePresence mode="wait">
        {tab === 'writing' && (
          <motion.div
            key="writing"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
          >
            <div className="flex items-center justify-between text-xs mb-2.5">
              <span className="text-[#dfa44d] font-medium">Notice Writing · Q3</span>
              <span className="font-mono text-[#5ec293]">52 words · 4/4 Model</span>
            </div>
            <div className="bg-[#faf7f0] text-[#1c1917] rounded-xl p-3 border border-[#d6cfc2]">
              <div
                className="border-2 border-[#2b2722] p-3.5 text-xs space-y-1.5"
                style={{ fontFamily: "'Lora', Georgia, serif" }}
              >
                <div className="text-center font-bold uppercase tracking-wider">
                  MYSTIC FALLS HIGH SCHOOL
                </div>
                <div className="text-center font-bold tracking-widest">NOTICE</div>
                <div className="text-left text-[11px] text-[#57524b]">10 August 2026</div>
                <div className="text-center font-semibold">
                  Workshop on Financial Literacy
                </div>
                <p className="text-[11.5px] leading-relaxed pt-1">
                  Students of Classes XI and XII are informed that the school is organising a workshop on 18 August 2026 in the Auditorium...
                </p>
              </div>
            </div>
            <div className="mt-3.5 flex items-center justify-between text-xs">
              <span className="text-[#a69e90]">Live template fill & box anatomy</span>
              <Link
                to="/subjects/english/writing/notice"
                className="inline-flex items-center gap-1 font-medium text-[#dfa44d] hover:underline"
              >
                <span>Open Format</span>
                <ArrowRight size={12} />
              </Link>
            </div>
          </motion.div>
        )}

        {tab === 'levels' && (
          <motion.div
            key="levels"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="space-y-2.5"
          >
            {[
              {
                lvl: 'Level 1 · Starter',
                scope: 'Format, core story & must-know rules',
                status: 'Unlocked',
                accent: true,
              },
              {
                lvl: 'Level 2 · Standard',
                scope: 'Includes L1 + PYQ models & score clinic',
                status: 'Unlocks next',
                accent: false,
              },
              {
                lvl: 'Level 3 · Topper',
                scope: 'Complete path + phrasing & topper checks',
                status: 'Mastery tier',
                accent: false,
              },
            ].map((row) => (
              <div
                key={row.lvl}
                className={`p-3 rounded-xl border ${
                  row.accent
                    ? 'bg-[#221e17] border-[#dfa44d]/35'
                    : 'bg-[#131210] border-[#26221c]'
                } flex items-center justify-between gap-3`}
              >
                <div>
                  <div className="text-sm font-medium text-[#ece7dd]">{row.lvl}</div>
                  <div className="text-xs text-[#a69e90] mt-0.5">{row.scope}</div>
                </div>
                <span
                  className={`text-[11px] font-mono px-2 py-0.5 rounded-md ${
                    row.accent
                      ? 'bg-[#dfa44d]/15 text-[#dfa44d]'
                      : 'bg-[#1b1917] text-[#928b7f]'
                  }`}
                >
                  {row.status}
                </span>
              </div>
            ))}
            <div className="pt-1 flex items-center justify-between text-xs">
              <span className="text-[#a69e90]">Focus on one step at a time</span>
              <Link
                to="/subjects/english/literature"
                className="inline-flex items-center gap-1 font-medium text-[#dfa44d] hover:underline"
              >
                <span>Open Literature</span>
                <ArrowRight size={12} />
              </Link>
            </div>
          </motion.div>
        )}

        {tab === 'practice' && (
          <motion.div
            key="practice"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="space-y-3"
          >
            <div className="p-3.5 rounded-xl bg-[#131210] border border-[#26221c]">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-mono text-[#dfa44d]">CBSE 2026–27 Sets</span>
                <span className="text-[#5ec293] font-medium">Instant Feedback</span>
              </div>
              <p className="text-sm text-[#ece7dd]">
                Practice format MCQs, spot real mark-losing mistakes, draft within word limits, and compare with 4/4 & 5/5 answers.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-[#131210] border border-[#26221c]">
                <CheckCircle2 size={14} className="text-[#5ec293] mb-1.5" />
                <div className="font-medium text-[#ece7dd]">Spot the Slip</div>
                <div className="text-[#a69e90] mt-0.5">Catch -0.5 deductions</div>
              </div>
              <div className="p-3 rounded-xl bg-[#131210] border border-[#26221c]">
                <Layers size={14} className="text-[#dfa44d] mb-1.5" />
                <div className="font-medium text-[#ece7dd]">Rubric Check</div>
                <div className="text-[#a69e90] mt-0.5">Verify Format & Content</div>
              </div>
            </div>
            <div className="pt-0.5 flex items-center justify-between text-xs">
              <span className="text-[#a69e90]">Available across Writing & Chapters</span>
              <Link
                to="/subjects/english/writing/notice/practice"
                className="inline-flex items-center gap-1 font-medium text-[#dfa44d] hover:underline"
              >
                <span>Try Notice Practice</span>
                <ArrowRight size={12} />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default function LandingPage() {
  const navigate = useNavigate();
  const [heroQuery, setHeroQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [lockedNoteId, setLockedNoteId] = useState(null);
  const searchWrapRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchIndex = useMemo(() => {
    const list = [
      {
        id: 'eng-hub',
        title: 'English Hub (Class 12)',
        meta: 'Reading · Writing · Literature',
        to: '/subjects/english/dashboard',
      },
      {
        id: 'eng-unseen',
        title: 'Reading Comprehension (Unseen Passages)',
        meta: 'Section A · 22 Marks',
        to: '/subjects/english/unseen',
      },
      {
        id: 'eng-writing',
        title: 'Writing Skills Studio',
        meta: 'Section B · 18 Marks · 7 Units',
        to: '/subjects/english/writing',
      },
    ];

    ALL_WRITING_UNITS.forEach((u) => {
      list.push({
        id: `w-${u.id}`,
        title: u.title,
        meta: `Writing Skills · ${u.slot} · ${u.marks} Marks`,
        to: `/subjects/english/writing/${u.id}`,
      });
    });

    (chapters.english || []).forEach((ch) => {
      list.push({
        id: `c-${ch.id}`,
        title: ch.name,
        meta: `${ch.book} · ${ch.type}`,
        to: `/subjects/english/chapters/${ch.id}/notes`,
      });
    });

    UPCOMING_SUBJECTS.forEach((s) => {
      list.push({
        id: `l-${s.id}`,
        title: s.name,
        meta: 'Locked · Coming Soon',
        locked: true,
      });
    });

    return list;
  }, []);

  const matches = useMemo(() => {
    const q = heroQuery.trim().toLowerCase();
    if (!q) return [];
    return searchIndex
      .filter((x) => x.title.toLowerCase().includes(q) || x.meta.toLowerCase().includes(q))
      .slice(0, 6);
  }, [heroQuery, searchIndex]);

  const handleHeroSearchSubmit = (e) => {
    e.preventDefault();
    const firstUnlocked = matches.find((m) => !m.locked);
    if (firstUnlocked) {
      navigate(firstUnlocked.to);
      return;
    }
    window.dispatchEvent(new CustomEvent('open-search-modal', { detail: { query: heroQuery } }));
  };

  return (
    <div className="min-h-screen bg-[#131210] text-[#ece7dd] font-sans">
      {/* ─── Hero Section ─── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 sm:pt-14 sm:pb-16 border-b border-[#24201b]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left: Core Message + Search Bar */}
          <div className="lg:col-span-7">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="inline-flex items-center gap-2 text-xs font-medium text-[#dfa44d] bg-[#dfa44d]/10 border border-[#dfa44d]/25 px-3 py-1 rounded-md mb-5">
                CBSE Class 12 · English Core (301) Now Live
              </span>

              <h1
                className="text-4xl sm:text-5xl lg:text-[52px] font-normal text-[#ece7dd] tracking-tight leading-[1.12] mb-4"
                style={{ fontFamily: "'Lora', Georgia, serif" }}
              >
                Master Class 12 English, with calm clarity.
              </h1>

              <p className="text-base sm:text-lg text-[#a69e90] leading-relaxed max-w-xl mb-7">
                Three progressive levels, interactive CBSE writing boxes, and solved board PYQs—built for focused revision on desktop and phone.
              </p>
            </motion.div>

            {/* Hero Search Bar */}
            <div ref={searchWrapRef} className="relative max-w-xl mb-5">
              <form
                onSubmit={handleHeroSearchSubmit}
                className={`flex items-center gap-3 h-12 sm:h-13 px-4 rounded-xl bg-[#1a1815] border transition-colors ${
                  searchFocused ? 'border-[#dfa44d]' : 'border-[#2e2922] hover:border-[#3f382e]'
                }`}
              >
                <Search size={18} className="text-[#dfa44d] shrink-0" />
                <input
                  type="text"
                  value={heroQuery}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setHeroQuery(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Search Notice Writing, Invitations, Keeping Quiet..."
                  aria-label="Search English chapters and writing formats"
                  className="flex-1 min-w-0 bg-transparent border-none outline-none text-sm sm:text-[15px] text-[#ece7dd] placeholder:text-[#7f786d]"
                />
                <button
                  type="submit"
                  className="h-8 px-3 rounded-lg bg-[#26221d] hover:bg-[#302b24] border border-[#363028] text-xs font-medium text-[#ece7dd] transition-colors shrink-0 cursor-pointer"
                >
                  Search
                </button>
              </form>

              {/* Live Search Results Dropdown */}
              <AnimatePresence>
                {searchFocused && heroQuery.trim() && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 4 }}
                    transition={{ duration: 0.14 }}
                    className="absolute left-0 right-0 top-[calc(100%+8px)] z-40 rounded-xl bg-[#1a1815] border border-[#2e2922] shadow-2xl overflow-hidden p-1.5"
                  >
                    {matches.length > 0 ? (
                      matches.map((item) =>
                        item.locked ? (
                          <div
                            key={item.id}
                            className="flex items-center justify-between px-3 py-2.5 rounded-lg opacity-65 text-left"
                          >
                            <div>
                              <div className="text-sm font-medium text-[#ece7dd]">{item.title}</div>
                              <div className="text-xs text-[#928b7f]">{item.meta}</div>
                            </div>
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#131210] border border-[#2a2620] text-[#968f83]">
                              Coming Soon
                            </span>
                          </div>
                        ) : (
                          <Link
                            key={item.id}
                            to={item.to}
                            onClick={() => setSearchFocused(false)}
                            className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-[#24201b] transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="text-sm font-medium text-[#ece7dd] truncate">{item.title}</div>
                              <div className="text-xs text-[#a69e90] truncate">{item.meta}</div>
                            </div>
                            <ChevronRight size={15} className="text-[#dfa44d] shrink-0" />
                          </Link>
                        )
                      )
                    ) : (
                      <div className="px-3 py-4 text-sm text-[#928b7f] text-center">
                        No English chapters or formats matched "{heroQuery}"
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Quick Jump Chips */}
            <div className="flex flex-wrap items-center gap-2 mb-7">
              <span className="text-xs text-[#928b7f]">Quick open:</span>
              {QUICK_CHIPS.map((chip) => (
                <Link
                  key={chip.to}
                  to={chip.to}
                  className="text-xs px-2.5 py-1 rounded-md bg-[#1a1815] hover:bg-[#221f1b] border border-[#2a2620] hover:border-[#dfa44d]/40 text-[#b8b0a3] hover:text-[#ece7dd] transition-colors"
                >
                  {chip.label}
                </Link>
              ))}
            </div>

            {/* Primary CTAs */}
            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/subjects/english/dashboard"
                className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-[#dfa44d] hover:bg-[#e7b261] text-[#17120b] text-sm font-semibold transition-colors"
              >
                <span>Open English Hub</span>
                <ArrowRight size={16} />
              </Link>

              <Link
                to="/subjects/english/writing"
                className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-[#1a1815] hover:bg-[#221f1b] border border-[#2c2720] text-sm font-medium text-[#ece7dd] transition-colors"
              >
                <PenTool size={15} className="text-[#dfa44d]" />
                <span>Writing Skills</span>
              </Link>
            </div>
          </div>

          {/* Right: Interactive Preview Widget */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <HeroPreviewWidget />
          </motion.div>
        </div>
      </section>

      {/* ─── Band 2: Inside the English Section ─── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 border-b border-[#24201b]">
        <div className="flex items-end justify-between gap-4 mb-6 flex-wrap">
          <div>
            <p className="text-xs font-medium text-[#dfa44d] mb-1">Included in English</p>
            <h2
              className="text-2xl sm:text-3xl font-normal text-[#ece7dd] tracking-tight"
              style={{ fontFamily: "'Lora', Georgia, serif" }}
            >
              Three focused sections, built for 80/80
            </h2>
          </div>
          <Link
            to="/subjects/english/dashboard"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#a69e90] hover:text-[#dfa44d] transition-colors"
          >
            <span>All English Modules</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {ENGLISH_PILLARS.map((pillar) => {
            const Icon = pillar.icon;
            return (
              <Link
                key={pillar.id}
                to={pillar.to}
                className="group bg-[#1a1815] hover:bg-[#1f1c18] border border-[#2a2620] hover:border-[#dfa44d]/40 rounded-2xl p-6 flex flex-col justify-between gap-5 transition-colors"
              >
                <div>
                  <div className="flex items-center justify-between gap-3 mb-4">
                    <div className="w-10 h-10 rounded-lg bg-[#221f1b] border border-[#2e2922] flex items-center justify-center text-[#dfa44d]">
                      <Icon size={18} strokeWidth={1.6} />
                    </div>
                    <span className="text-xs font-mono text-[#a69e90]">{pillar.kicker}</span>
                  </div>
                  <h3 className="text-lg font-medium text-[#ece7dd] mb-2">{pillar.title}</h3>
                  <p className="text-sm text-[#a69e90] leading-relaxed">{pillar.desc}</p>
                </div>

                <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#dfa44d]">
                  <span>{pillar.cta}</span>
                  <ArrowRight size={13} className="group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ─── Band 3: Subject Status (English Active + 4 Coming Soon) ─── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14">
        <div className="mb-6">
          <p className="text-xs font-medium text-[#a69e90] mb-1">Subject Roadmap</p>
          <h2
            className="text-2xl font-normal text-[#ece7dd] tracking-tight"
            style={{ fontFamily: "'Lora', Georgia, serif" }}
          >
            Active & upcoming subjects
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
          {/* Active Subject */}
          <Link
            to="/subjects/english/dashboard"
            className="bg-[#1b1917] hover:bg-[#211e1a] border border-[#dfa44d]/45 rounded-xl p-4 flex flex-col justify-between gap-4 transition-colors"
          >
            <div className="flex items-center justify-between">
              <div className="w-9 h-9 rounded-lg bg-[#dfa44d]/15 border border-[#dfa44d]/30 flex items-center justify-center text-[#dfa44d]">
                <BookOpen size={17} />
              </div>
              <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#dfa44d]/15 text-[#dfa44d]">
                Active
              </span>
            </div>
            <div>
              <div className="text-base font-medium text-[#ece7dd]">English</div>
              <div className="text-xs text-[#a69e90] mt-0.5">Full notes & PYQs live</div>
            </div>
          </Link>

          {/* 4 Locked Coming Soon Subjects */}
          {UPCOMING_SUBJECTS.map((subj) => {
            const Icon = subj.icon;
            const isClicked = lockedNoteId === subj.id;
            return (
              <motion.button
                key={subj.id}
                type="button"
                aria-disabled="true"
                onClick={() => {
                  setLockedNoteId(subj.id);
                  setTimeout(() => setLockedNoteId((curr) => (curr === subj.id ? null : curr)), 1600);
                }}
                animate={isClicked ? { x: [0, -4, 4, -2, 0] } : { x: 0 }}
                transition={{ duration: 0.28 }}
                className="text-left bg-[#161412] border border-[#24201b] rounded-xl p-4 flex flex-col justify-between gap-4 opacity-75 cursor-not-allowed"
              >
                <div className="flex items-center justify-between w-full">
                  <div className="w-9 h-9 rounded-lg bg-[#1d1b18] border border-[#2a2620] flex items-center justify-center text-[#928b7f]">
                    <Icon size={17} />
                  </div>
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded bg-[#1d1b18] border border-[#2a2620] text-[#928b7f]">
                    <Lock size={10} />
                    <span>Coming Soon</span>
                  </span>
                </div>
                <div>
                  <div className="text-base font-medium text-[#ece7dd]">{subj.name}</div>
                  <div className="text-xs text-[#928b7f] mt-0.5">
                    {isClicked ? 'Locked · In preparation' : subj.note}
                  </div>
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* ─── Compact Footer ─── */}
      <footer className="border-t border-[#24201b]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#928b7f]">
          <div className="flex items-center gap-2">
            <span className="font-medium text-[#ece7dd]">Lumina</span>
            <span>·</span>
            <span>CBSE Class 12 Board Revision</span>
          </div>
          <div className="flex items-center gap-5">
            <Link to="/subjects/english/dashboard" className="hover:text-[#ece7dd] transition-colors">
              English Hub
            </Link>
            <Link to="/subjects/english/writing" className="hover:text-[#ece7dd] transition-colors">
              Writing Skills
            </Link>
            <Link to="/subjects" className="hover:text-[#ece7dd] transition-colors">
              Subjects
            </Link>
            <Link to="/creator" className="hover:text-[#ece7dd] transition-colors">
              Creator
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
