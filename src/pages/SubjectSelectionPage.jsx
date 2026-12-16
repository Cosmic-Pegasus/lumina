import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Lock, Atom, FlaskConical, Sigma, Activity } from 'lucide-react';
import EnglishMobileNav from '../components/EnglishV2/components/EnglishMobileNav';
import Plasma from '../components/Plasma';

const COMING_SOON_SUBJECTS = [
  {
    id: 'chemistry',
    name: 'Chemistry',
    desc: 'Organic mechanisms, electrochemistry, and NCERT reactions',
    icon: FlaskConical,
  },
  {
    id: 'mathematics',
    name: 'Mathematics',
    desc: 'Calculus, vectors, 3D geometry, and step-by-step practice',
    icon: Sigma,
  },
  {
    id: 'physical-education',
    name: 'Physical Education',
    desc: 'Fixtures, yoga, biomechanics, and full syllabus mocks',
    icon: Activity,
  },
];

export default function SubjectSelectionPage() {
  return (
    <div className="min-h-screen relative overflow-hidden bg-[#131210] text-[#ece7dd] font-sans pb-24 md:pb-16">
      {/* Subtle Plasma Backdrop */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-[#131210]" aria-hidden="true">
        <Plasma
          color="#c98e3a"
          speed={0.65}
          direction="forward"
          scale={1.05}
          twist={0.85}
          wave={0.9}
          softness={0.6}
          shine={0.75}
          brightness={0.65}
          grain={0.04}
          quality={0.75}
          opacity={0.72}
          fade={0.3}
          intro={false}
          mouseInteractive
        />
        <div className="absolute inset-0 bg-[#131210]/40" />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-8 pt-10 sm:pt-14">
        <header className="pb-8 border-b border-[#24201b]">
          <p className="text-xs font-medium text-[#dfa44d] mb-2">
            CBSE Class 12 · 2026–27
          </p>
          <h1
            className="text-3xl sm:text-4xl font-normal text-[#ece7dd] tracking-tight mb-2"
            style={{ fontFamily: "'Lora', Georgia, serif" }}
          >
            Subjects
          </h1>
          <p className="text-sm sm:text-base text-[#a69e90] max-w-2xl">
            English Core (301) and Physics (042) are live with calm, guided 3-level study studios and board practice. Three more subjects are currently locked while in preparation.
          </p>
        </header>

        {/* Live Subjects: English & Physics */}
        <section className="py-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-medium text-[#a69e90]">Available Now</h2>
            <span className="text-xs font-mono text-[#dfa44d]">2 subjects active</span>
          </div>

          <div className="space-y-4">
            <Link
              to="/subjects/english/dashboard"
              className="group block bg-[#1a1815] hover:bg-[#1f1c18] border border-[#dfa44d]/35 hover:border-[#dfa44d] rounded-2xl p-6 sm:p-7 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#221f1b] border border-[#dfa44d]/30 flex items-center justify-center text-[#dfa44d] shrink-0">
                    <BookOpen size={22} strokeWidth={1.6} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap mb-1.5">
                      <h3 className="text-xl font-medium text-[#ece7dd]">English Core (301)</h3>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#dfa44d]/15 border border-[#dfa44d]/30 text-[#dfa44d]">
                        Active · 80 Marks
                      </span>
                    </div>
                    <p className="text-sm text-[#a69e90] leading-relaxed max-w-xl">
                      Progressive 3-level Literature notes, interactive Writing Skills formats with live word counters, Reading Comprehension, and chapter-wise PYQ drills.
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#dfa44d] text-[#17120b] text-sm font-semibold shrink-0 self-start sm:self-center">
                  <span>Open English</span>
                  <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </Link>

            <Link
              to="/subjects/physics/chapters"
              className="group block bg-[#1a1815] hover:bg-[#1f1c18] border border-[#dfa44d]/35 hover:border-[#dfa44d] rounded-2xl p-6 sm:p-7 transition-colors"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#221f1b] border border-[#dfa44d]/30 flex items-center justify-center text-[#dfa44d] shrink-0">
                    <Atom size={22} strokeWidth={1.6} />
                  </div>
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap mb-1.5">
                      <h3 className="text-xl font-medium text-[#ece7dd]">Physics (042)</h3>
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-[#dfa44d]/15 border border-[#dfa44d]/30 text-[#dfa44d]">
                        Active · Weak → Moderate → Topper
                      </span>
                    </div>
                    <p className="text-sm text-[#a69e90] leading-relaxed max-w-xl">
                      Calm one-card-at-a-time derivations, vector graphs, unit rescues, formula decks, and 8-type CBSE board drills without wall-of-text overwhelm.
                    </p>
                  </div>
                </div>

                <span className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#dfa44d] text-[#17120b] text-sm font-semibold shrink-0 self-start sm:self-center">
                  <span>Open Physics</span>
                  <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
                </span>
              </div>
            </Link>
          </div>
        </section>

        {/* Locked / Coming Soon Subjects */}
        <section className="pt-2 pb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-medium text-[#a69e90]">Locked · Coming Soon</h2>
            <span className="text-xs font-mono text-[#928b7f]">4 subjects</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {COMING_SOON_SUBJECTS.map((subj) => {
              const Icon = subj.icon;
              return (
                <div
                  key={subj.id}
                  aria-disabled="true"
                  className="bg-[#161412] border border-[#24201b] rounded-xl p-5 flex items-start justify-between gap-4 opacity-80 select-none"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="w-10 h-10 rounded-lg bg-[#1d1b18] border border-[#2a2620] flex items-center justify-center text-[#928b7f] shrink-0">
                      <Icon size={18} strokeWidth={1.6} />
                    </div>
                    <div className="min-w-0">
                      <h3 className="text-base font-medium text-[#ece7dd]">{subj.name}</h3>
                      <p className="text-sm text-[#928b7f] leading-relaxed mt-0.5">{subj.desc}</p>
                    </div>
                  </div>

                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium px-2.5 py-1 rounded-md bg-[#1f1c18] border border-[#2c2721] text-[#968f83] shrink-0">
                    <Lock size={11} />
                    <span>Coming Soon</span>
                  </span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      <EnglishMobileNav />
    </div>
  );
}
