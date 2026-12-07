import React from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Briefcase,
  ClipboardList,
  FileText,
  MailCheck,
  Megaphone,
  PenTool,
  Send,
} from 'lucide-react';
import EnglishMobileNav from '../components/EnglishV2/components/EnglishMobileNav';
import Prism from '../components/Prism';

const WritingSkillsDashboard = () => {
  const navigate = useNavigate();
  const { subjectId: paramSubjectId } = useParams();
  const subjectId = paramSubjectId || 'english';
  const base = `/subjects/${subjectId}/writing`;

  const shortTasks = [
    {
      id: 'notice',
      slot: 'Q3',
      title: 'Notice Writing',
      desc: 'Formal school or society announcements enclosed in a pencil box',
      icon: Megaphone,
      wordLimit: '~50 words',
    },
    {
      id: 'invitations',
      slot: 'Q4',
      title: 'Invitations',
      desc: 'Formal printed cards, formal letters, and informal letter invitations',
      icon: Send,
      wordLimit: '~50 words',
    },
    {
      id: 'reply',
      slot: 'Q4',
      title: 'Replies to Invitations',
      desc: 'Acceptance and refusal replies across formal card, formal letter, and informal formats',
      icon: MailCheck,
      wordLimit: '~50 words',
    },
  ];

  const longTasks = [
    {
      id: 'letter_to_editor',
      slot: 'Q5',
      title: 'Letter to the Editor',
      desc: 'Formal letters raising public or civic issues with practical steps',
      icon: FileText,
      wordLimit: '120–150 words',
    },
    {
      id: 'job_application',
      slot: 'Q5',
      title: 'Job Application with Bio-Data',
      desc: 'Cover letter paired with a structured Bio-Data enclosure',
      icon: Briefcase,
      wordLimit: '120–150 words',
    },
    {
      id: 'article',
      slot: 'Q6',
      title: 'Article Writing',
      desc: 'Analytical pieces with a crisp title, by-line, and 3 paragraphs',
      icon: PenTool,
      wordLimit: '120–150 words',
    },
    {
      id: 'report',
      slot: 'Q6',
      title: 'Report Writing',
      desc: 'Newspaper and school magazine event reports using the 5W1H plan',
      icon: ClipboardList,
      wordLimit: '120–150 words',
    },
  ];

  const SkillCard = ({ skill, marks }) => {
    const Icon = skill.icon;
    return (
      <button
        type="button"
        onClick={() => navigate(`${base}/${skill.id}`)}
        className="text-left bg-[#1a1815]/90 hover:bg-[#1f1c18]/95 border border-[#2a2620] hover:border-[#dfa44d]/40 rounded-xl p-5 transition-colors flex flex-col justify-between gap-4 cursor-pointer"
      >
        <div className="flex items-start justify-between gap-3 w-full">
          <div className="w-10 h-10 rounded-lg bg-[#221f1b] border border-[#2e2922] flex items-center justify-center text-[#dfa44d]">
            <Icon size={18} strokeWidth={1.6} />
          </div>
          <span className="text-xs font-mono tabular-nums text-[#a69e90]">
            {skill.slot} · {marks} Marks · {skill.wordLimit}
          </span>
        </div>

        <div>
          <h3 className="text-base font-medium text-[#ece7dd] mb-1">{skill.title}</h3>
          <p className="text-sm text-[#a69e90] leading-relaxed">{skill.desc}</p>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-medium text-[#dfa44d]">
          <span>Open Format</span>
          <ArrowRight size={14} strokeWidth={1.6} />
        </div>
      </button>
    );
  };

  return (
    <div className="min-h-screen relative overflow-hidden bg-[#131210] text-[#ece7dd] font-sans pb-24 md:pb-16">
      {/* Subtle Prism Backdrop */}
      <div className="fixed inset-0 pointer-events-none z-0 bg-[#131210]" aria-hidden="true">
        <Prism
          animationType="rotate"
          colors={['#dfa44d', '#b87d32', '#6b4f26', '#ece7dd']}
          timeScale={0.28}
          height={3.6}
          baseWidth={5.2}
          scale={3.4}
          colorFrequency={1}
          glow={0.42}
          saturation={1.15}
          noise={0.04}
          hoverStrength={1.5}
          resolution={0.5}
          intro={false}
        />
      </div>

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-8 pt-6">
        {/* Top bar */}
        <header className="flex items-center justify-between gap-4 pb-5 border-b border-[#24201b]">
          <Link
            to={`/subjects/${subjectId}/dashboard`}
            className="inline-flex items-center gap-2 text-sm text-[#a69e90] hover:text-[#ece7dd] transition-colors"
          >
            <ArrowLeft size={16} strokeWidth={1.6} />
            <span>English Hub</span>
          </Link>

          <button
            type="button"
            onClick={() => navigate(`${base}/instructions`)}
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#1a1815]/90 hover:bg-[#221f1b] border border-[#2a2620] text-xs font-medium text-[#ece7dd] transition-colors"
          >
            <BookOpen size={14} strokeWidth={1.6} className="text-[#dfa44d]" />
            <span>Format Blueprint</span>
          </button>
        </header>

        {/* Hero */}
        <section className="pt-8 pb-8 sm:pt-10 sm:pb-10 border-b border-[#24201b]">
          <p className="text-xs font-medium text-[#dfa44d] mb-2">
            Section B · Creative Writing Skills · 18 Marks
          </p>
          <h1
            className="text-3xl sm:text-4xl font-normal text-[#ece7dd] tracking-tight mb-3"
            style={{ fontFamily: "'Lora', Georgia, serif" }}
          >
            Writing Skills
          </h1>
          <p className="text-[#a69e90] text-sm sm:text-base max-w-2xl leading-relaxed">
            Pick one writing format to inspect its exact layout, marking split, and ready exam model
          </p>
        </section>

        <main className="py-8 space-y-10">
          {/* Short Tasks */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-medium text-[#a69e90]">Short Tasks · 4 Marks Each</h2>
              <span className="text-xs font-mono tabular-nums text-[#a69e90]">3 units</span>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {shortTasks.map((skill) => (
                <SkillCard key={skill.id} skill={skill} marks={4} />
              ))}
            </div>
          </section>

          {/* Long Tasks */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-medium text-[#a69e90]">Long Tasks · 5 Marks Each</h2>
              <span className="text-xs font-mono tabular-nums text-[#a69e90]">4 units</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {longTasks.map((skill) => (
                <SkillCard key={skill.id} skill={skill} marks={5} />
              ))}
            </div>
          </section>
        </main>
      </div>

      <EnglishMobileNav />
    </div>
  );
};

export default WritingSkillsDashboard;
