import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, BookOpen, Feather, FileText, PenTool } from 'lucide-react';
import EnglishMobileNav from '../components/EnglishV2/components/EnglishMobileNav';
import ColorBends from '../components/ColorBends';

const EnglishDashboard = () => {
  const navigate = useNavigate();
  const { subjectId: paramSubjectId } = useParams();
  const subjectId = paramSubjectId || 'english';

  const quickBooks = [
    {
      label: 'Flamingo Prose (8)',
      to: `/subjects/${subjectId}/literature?book=Flamingo&type=Prose`,
      icon: BookOpen,
    },
    {
      label: 'Flamingo Poetry (5)',
      to: `/subjects/${subjectId}/literature?book=Flamingo&type=Poem`,
      icon: Feather,
    },
    {
      label: 'Vistas Stories (6)',
      to: `/subjects/${subjectId}/literature?book=Vistas&type=Prose`,
      icon: BookOpen,
    },
  ];

  const secondaryModules = [
    {
      id: 'unseen',
      section: 'Section A',
      marks: '22 Marks',
      title: 'Unseen Passages',
      description: 'Timed reading comprehension strategy, word-limit rules, and practice passages',
      icon: FileText,
      path: `/subjects/${subjectId}/unseen`,
    },
    {
      id: 'writing',
      section: 'Section B',
      marks: '18 Marks',
      title: 'Writing Skills',
      description: 'Formal and creative formats for notices, invitations, letters, articles, and reports',
      icon: PenTool,
      path: `/subjects/${subjectId}/writing`,
    },
  ];

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#131210] text-[#ece7dd] font-sans pb-24 md:pb-16">
      {/* Subtle ColorBends Backdrop */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-[#131210]" aria-hidden="true">
        <ColorBends
          colors={['#dfa44d', '#8c5e24', '#3d3020']}
          rotation={90}
          speed={0.18}
          scale={1.1}
          frequency={1}
          warpStrength={1}
          mouseInfluence={0.8}
          noise={0.08}
          parallax={0.4}
          iterations={1}
          intensity={0.38}
          bandWidth={5}
          transparent
        />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-8 pt-6">
        {/* Quiet top bar */}
        <header className="flex items-center justify-between gap-4 pb-6 border-b border-[#24201b]">
          <Link
            to="/subjects"
            className="inline-flex items-center gap-2 text-sm text-[#a69e90] hover:text-[#ece7dd] transition-colors"
          >
            <ArrowLeft size={16} strokeWidth={1.6} />
            <span>Subjects</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm text-[#a69e90]">
            <Link to={`/subjects/${subjectId}/literature`} className="hover:text-[#ece7dd] transition-colors">
              Literature
            </Link>
            <Link to={`/subjects/${subjectId}/unseen`} className="hover:text-[#ece7dd] transition-colors">
              Reading
            </Link>
            <Link to={`/subjects/${subjectId}/writing`} className="hover:text-[#ece7dd] transition-colors">
              Writing
            </Link>
          </nav>
        </header>

        {/* Hero context */}
        <section className="pt-8 pb-8 sm:pt-12 sm:pb-10">
          <p className="text-xs font-medium text-[#dfa44d] mb-2">
            CBSE Class 12 English Core
          </p>
          <h1
            className="text-3xl sm:text-4xl font-normal text-[#ece7dd] tracking-tight mb-3"
            style={{ fontFamily: "'Lora', Georgia, serif" }}
          >
            English Reading & Exam Studio
          </h1>
          <p className="text-[#a69e90] text-sm sm:text-base max-w-2xl leading-relaxed">
            Study one section at a time without distraction across Literature, Unseen Passages, and Writing Skills.
          </p>
        </section>

        {/* Primary Literature Card (larger emphasis) */}
        <section className="space-y-4">
          <div
            role="button"
            tabIndex={0}
            onClick={() => navigate(`/subjects/${subjectId}/literature`)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                navigate(`/subjects/${subjectId}/literature`);
              }
            }}
            className="w-full text-left bg-[#1a1815]/90 hover:bg-[#1f1c18]/95 border border-[#2a2620] hover:border-[#dfa44d]/40 rounded-xl p-6 sm:p-8 transition-colors cursor-pointer"
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-[#221f1b] border border-[#2e2922] flex items-center justify-center text-[#dfa44d]">
                  <BookOpen size={18} strokeWidth={1.6} />
                </div>
                <div>
                  <div className="text-xs text-[#a69e90]">Section C · Flamingo & Vistas</div>
                  <h2
                    className="text-xl sm:text-2xl font-medium text-[#ece7dd]"
                    style={{ fontFamily: "'Lora', Georgia, serif" }}
                  >
                    Literature Chapters & Poems
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-mono tabular-nums text-[#a69e90] hidden sm:inline">
                  40 Marks
                </span>
                <ArrowRight size={18} strokeWidth={1.6} className="text-[#a69e90]" />
              </div>
            </div>

            <p className="text-sm text-[#a69e90] leading-relaxed max-w-2xl mb-5">
              Guided 3-level study notes, poetic line breakdowns, examiner trap shields, and board-style practice for all 19 texts.
            </p>

            <div className="pt-4 border-t border-[#24201b] flex flex-wrap gap-2">
              {quickBooks.map((b) => {
                const Icon = b.icon;
                return (
                  <button
                    key={b.label}
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(b.to);
                    }}
                    className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-[#221f1b] hover:bg-[#2a2620] border border-[#2e2922] text-xs font-medium text-[#ece7dd] transition-colors"
                  >
                    <Icon size={14} strokeWidth={1.6} className="text-[#dfa44d]" />
                    <span>{b.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reading & Writing Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {secondaryModules.map((mod) => {
              const Icon = mod.icon;
              return (
                <button
                  key={mod.id}
                  type="button"
                  onClick={() => navigate(mod.path)}
                  className="text-left bg-[#1a1815]/90 hover:bg-[#1f1c18]/95 border border-[#2a2620] hover:border-[#dfa44d]/40 rounded-xl p-6 transition-colors flex flex-col justify-between gap-5 cursor-pointer"
                >
                  <div className="flex items-start justify-between gap-4 w-full">
                    <div className="w-10 h-10 rounded-lg bg-[#221f1b] border border-[#2e2922] flex items-center justify-center text-[#a69e90]">
                      <Icon size={18} strokeWidth={1.6} />
                    </div>
                    <span className="text-xs font-mono tabular-nums text-[#a69e90]">
                      {mod.section} · {mod.marks}
                    </span>
                  </div>

                  <div>
                    <h2
                      className="text-xl font-medium text-[#ece7dd] mb-1.5"
                      style={{ fontFamily: "'Lora', Georgia, serif" }}
                    >
                      {mod.title}
                    </h2>
                    <p className="text-sm text-[#a69e90] leading-relaxed">
                      {mod.description}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#dfa44d]">
                    <span>Open {mod.title}</span>
                    <ArrowRight size={14} strokeWidth={1.6} />
                  </div>
                </button>
              );
            })}
          </div>
        </section>
      </div>

      <EnglishMobileNav />
    </div>
  );
};

export default EnglishDashboard;
