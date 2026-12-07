import React, { useState, useEffect } from 'react';
import { Compass, Bookmark, ChevronRight } from 'lucide-react';

interface JumpItem {
  id: string;
  label: string;
  badge?: string;
}

const JUMP_ITEMS: JumpItem[] = [
  { id: 'meaning-and-diagram', label: 'Meaning & Diagram' },
  { id: 'board-answers', label: 'Board Answers', badge: 'Answers' },
  { id: 'formulas-and-drills', label: 'Formulas & Drills', badge: 'Math' },
  { id: 'what-if-table', label: '"What If" Table' },
  { id: 'numerical-clues', label: 'Numerical Clues' },
  { id: 'ncert-give-reason', label: 'NCERT Give Reason' },
  { id: 'silly-mistakes', label: 'Silly Mistakes' },
  { id: 'topper-traps', label: 'Topper Traps', badge: '70/70' },
  { id: 'mixed-chapter-coupling', label: 'Mixed Coupling' }
];

export const InTopicJumpRail: React.FC = () => {
  const [activeId, setActiveId] = useState<string>('meaning-and-diagram');

  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + 200;

      for (let i = JUMP_ITEMS.length - 1; i >= 0; i--) {
        const item = JUMP_ITEMS[i];
        const el = document.getElementById(item.id);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY;
          if (scrollPosition >= top) {
            setActiveId(item.id);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleJump = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      const yOffset = -90; // offset for sticky header
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
      setActiveId(id);
    }
  };

  return (
    <aside
      aria-label="Table of contents"
      className="hidden xl:block w-[220px] flex-shrink-0 sticky top-24 self-start space-y-4 py-2"
    >
      <div className="flex items-center gap-2 pb-2 border-b border-white/10 font-mono text-xs font-bold text-slate-400 uppercase tracking-wider">
        <Bookmark className="h-3.5 w-3.5 text-cyan-400" />
        <span>On This Page</span>
      </div>

      <nav aria-label="Sections on this page" className="space-y-1 text-xs">
        {JUMP_ITEMS.map((item) => {
          const isActive = activeId === item.id;
          return (
            <button
              key={item.id}
              onClick={() => handleJump(item.id)}
              className={`w-full flex items-center justify-between py-1.5 px-2 rounded-lg text-left transition-all duration-150 cursor-pointer ${
                isActive
                  ? 'bg-cyan-500/15 text-cyan-300 font-semibold border-l-2 border-cyan-400 pl-2.5'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
              }`}
            >
              <span className="truncate">{item.label}</span>
              {item.badge && (
                <span
                  className={`text-[9px] font-mono px-1 py-0.2 rounded ${
                    isActive
                      ? 'bg-cyan-500/20 text-cyan-300'
                      : 'bg-white/5 text-slate-500'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </aside>
  );
};

export default InTopicJumpRail;
