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
  ChevronRight,
  Play,
  X,
} from 'lucide-react';
import { chapters } from '../data/mockData';
import { ALL_WRITING_UNITS } from '../components/WritingV2/writingV2Utils';
import { getLastActivity, LAST_ACTIVITY_EVENT } from '../utils/resumeActivity';
import Heatwave from '../components/Heatwave';
import WarpText from '../components/WarpText';
import RotatingText from '../components/RotatingText';
import LaserFlow from '../components/LaserFlow';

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

export default function LandingPage() {
  const navigate = useNavigate();
  const [heroQuery, setHeroQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [lockedNoteId, setLockedNoteId] = useState(null);
  const [lastActivity, setLastActivity] = useState(() => getLastActivity());
  const [resumeHidden, setResumeHidden] = useState(false);
  const searchWrapRef = useRef(null);
  const roadmapSurfaceRef = useRef(null);

  useEffect(() => {
    const syncActivity = () => setLastActivity(getLastActivity());
    syncActivity();
    window.addEventListener(LAST_ACTIVITY_EVENT, syncActivity);
    window.addEventListener('storage', syncActivity);
    window.addEventListener('focus', syncActivity);
    return () => {
      window.removeEventListener(LAST_ACTIVITY_EVENT, syncActivity);
      window.removeEventListener('storage', syncActivity);
      window.removeEventListener('focus', syncActivity);
    };
  }, []);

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
      {
        id: 'phy-hub',
        title: 'Physics (Class 12)',
        meta: 'Weak · Moderate · Topper Guided Studio',
        to: '/subjects/physics/chapters',
      },
      {
        id: 'phy-ch1',
        title: 'Electric Charges and Fields',
        meta: 'Physics Ch 1 · 3-Level Study & Practice',
        to: '/subjects/physics/chapters/electric-charges/notes',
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
      {/* ─── Centered Hero Section with Subtle Warm Heatwave Backdrop ─── */}
      <section className="relative overflow-hidden border-b border-[#24201b]">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <Heatwave
            colors={['#1f1a13', '#523a1d', '#9c6a26', '#dfa44d', '#f5dca8']}
            backgroundColor="transparent"
            source="bottom"
            spacing={0.95}
            spread={1.45}
            stretch={1.15}
            sharpness={1.05}
            heat={1.05}
            fill={0.22}
            haze={0.28}
            shimmer={0.18}
            speed={0.65}
            grain={0.14}
            fade={0.48}
            opacity={0.56}
            mouseInteraction={true}
            mouseStrength={0.9}
            clickWave={true}
          />
          <div className="absolute inset-0 bg-[#131210]/30" />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-14 sm:pt-16 sm:pb-16 text-center">
          <span className="inline-flex items-center gap-2 text-xs font-medium text-[#dfa44d] bg-[#dfa44d]/10 border border-[#dfa44d]/25 px-3 py-1 rounded-md mb-2">
            CBSE Class 12 · English Core (301) Now Live
          </span>

          {/* Centered Glass-Warp Main Hero Heading */}
          <h1
            aria-label="Master Class 12th English"
            className="max-w-3xl mx-auto mb-2"
          >
            <WarpText
              text={'Master Class\n12th English'}
              color="#ece7dd"
              fontFamily="'Lora', Georgia, serif"
              fontSize="clamp(2.4rem, 5.8vw, 4.5rem)"
              fontWeight={600}
              letterSpacing="-0.025em"
              lineHeight={1.06}
              warpStrength={0.055}
              warpScale={1.6}
              speed={0.5}
              lens="bulge"
              pointerInfluence={0.42}
              pointerStrength={0.34}
              refraction={0.014}
              chromatic={0.22}
              idleDrift={0.22}
              ripple
              clickRipple
              intro
              style={{ minHeight: '116px', height: 'clamp(116px, 15vw, 176px)' }}
            />
          </h1>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          >
            <div
              className="text-xl sm:text-2xl lg:text-[28px] font-normal text-[#ece7dd] tracking-tight leading-[1.2] mb-5 flex justify-center"
              style={{ fontFamily: "'Lora', Georgia, serif" }}
            >
              <RotatingText
                texts={['with calm clarity', 'Writing Skills', 'Literature', 'Reading & PYQs']}
                effect="slide"
                direction="up"
                highlight={true}
                highlightColor="#dfa44d"
                staggerFrom="last"
                staggerDuration={0.02}
                splitLevelClassName="overflow-hidden pb-0.5"
                rotationInterval={2400}
                mainClassName="font-medium rounded-lg"
              />
            </div>

           
          </motion.div>

          {/* Centered Hero Search Bar */}
          <div ref={searchWrapRef} className="relative max-w-xl mx-auto mb-5 text-left">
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

          {/* Centered Quick Jump Chips */}
          <div className="flex flex-wrap items-center justify-center gap-2 mb-7">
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

          {/* Centered Primary CTAs */}
          <div className="flex flex-wrap items-center justify-center gap-3">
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
      </section>

      {/* ─── Band 2: Inside the English Section ─── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-14 border-b border-[#24201b]">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <p className="text-xs font-medium text-[#dfa44d] mb-1">Included in English</p>
          <h2
            className="text-2xl sm:text-3xl font-normal text-[#ece7dd] tracking-tight"
            style={{ fontFamily: "'Lora', Georgia, serif" }}
          >
            Three focused sections, built for 80/80
          </h2>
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

      {/* ─── Band 3: Subject Status with LaserFlow Backdrop ─── */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <LaserFlow
            surfaceRef={roadmapSurfaceRef}
            beamPosition={0.5}
            color="#dfa44d"
            intensity={1.05}
            beamWidth={1.15}
            flare={1.1}
            spread={1.5}
            spill={0.65}
            fog={0.14}
            dust={0.9}
            streaks={0.95}
            dots={0.5}
            pulse={0.9}
            speed={0.8}
            mouseInteraction={true}
            intro={false}
          />
        </div>

        <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 pb-14 sm:pt-40 sm:pb-16">
          <div
            ref={roadmapSurfaceRef}
            className="rounded-2xl bg-[#161412]/95 border border-[#2c2720] p-6 sm:p-8"
          >
            <div className="text-center max-w-2xl mx-auto mb-8">
              <p className="text-xs font-medium text-[#dfa44d] mb-1">Subject Roadmap</p>
              <h2
                className="text-2xl sm:text-3xl font-normal text-[#ece7dd] tracking-tight"
                style={{ fontFamily: "'Lora', Georgia, serif" }}
              >
                Active & upcoming subjects
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
              {/* Active Subjects */}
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

              <Link
                to="/subjects/physics/chapters"
                className="bg-[#1b1917] hover:bg-[#211e1a] border border-[#dfa44d]/45 rounded-xl p-4 flex flex-col justify-between gap-4 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="w-9 h-9 rounded-lg bg-[#dfa44d]/15 border border-[#dfa44d]/30 flex items-center justify-center text-[#dfa44d]">
                    <Atom size={17} />
                  </div>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[#dfa44d]/15 text-[#dfa44d]">
                    New · Live
                  </span>
                </div>
                <div>
                  <div className="text-base font-medium text-[#ece7dd]">Physics</div>
                  <div className="text-xs text-[#a69e90] mt-0.5">3-level guided path live</div>
                </div>
              </Link>

              {/* 3 Locked Coming Soon Subjects */}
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
                    className="text-left bg-[#131210] border border-[#24201b] rounded-xl p-4 flex flex-col justify-between gap-4 opacity-75 cursor-not-allowed"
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
          </div>
        </div>
      </section>

      {/* ─── Compact Footer ─── */}
      <footer className="border-t border-[#24201b]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#928b7f]">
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
      {/* Floating Continue Where You Left Off Button */}
      <AnimatePresence>
        {lastActivity && !resumeHidden && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="fixed bottom-4 left-4 right-4 sm:left-auto sm:bottom-6 sm:right-6 z-40 sm:w-[340px]"
          >
            <div className="relative flex items-center gap-3 rounded-2xl bg-[#1a1815]/95 backdrop-blur-sm border border-[#dfa44d]/45 hover:border-[#dfa44d] p-3 pr-9 transition-colors">
              <Link
                to={lastActivity.path}
                className="flex items-center gap-3 flex-1 min-w-0 group"
              >
                <span className="w-10 h-10 rounded-xl bg-[#dfa44d] text-[#17120b] flex items-center justify-center shrink-0">
                  <Play size={16} fill="currentColor" />
                </span>
                <span className="min-w-0 flex-1 text-left">
                  <span className="block text-[11px] font-medium text-[#dfa44d] leading-tight mb-0.5">
                    Continue where you left off
                  </span>
                  <span className="block text-sm font-medium text-[#ece7dd] truncate group-hover:text-[#dfa44d] transition-colors">
                    {lastActivity.title}
                  </span>
                  <span className="block text-xs text-[#a69e90] truncate">
                    {lastActivity.detail || lastActivity.section}
                  </span>
                </span>
                <ArrowRight size={15} className="text-[#dfa44d] shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </Link>

              <button
                type="button"
                onClick={() => setResumeHidden(true)}
                aria-label="Hide continue prompt"
                className="absolute top-2 right-2 w-6 h-6 rounded-md text-[#928b7f] hover:text-[#ece7dd] hover:bg-[#26221d] flex items-center justify-center transition-colors cursor-pointer"
              >
                <X size={13} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
