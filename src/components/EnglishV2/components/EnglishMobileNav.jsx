import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, BookOpen, FileText, PenTool } from 'lucide-react';

const NAV_ITEMS = [
  { id: 'hub', label: 'Hub', to: '/subjects/english/dashboard', icon: Compass },
  { id: 'literature', label: 'Literature', to: '/subjects/english/literature', icon: BookOpen },
  { id: 'reading', label: 'Reading', to: '/subjects/english/unseen', icon: FileText },
  { id: 'writing', label: 'Writing', to: '/subjects/english/writing', icon: PenTool },
];

export default function EnglishMobileNav() {
  const { pathname } = useLocation();

  const isActivePath = (id) => {
    if (id === 'hub') return pathname === '/subjects/english/dashboard';
    if (id === 'literature') return pathname.includes('/subjects/english/literature') || pathname.includes('/subjects/english/chapters/');
    if (id === 'reading') return pathname.includes('/subjects/english/unseen');
    if (id === 'writing') return pathname.includes('/subjects/english/writing');
    return false;
  };

  return (
    <nav
      aria-label="English mobile navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t border-[#2a2620] bg-[#1a1815]/95 backdrop-blur-sm grid grid-cols-4 px-2 py-1"
      style={{ paddingBottom: 'calc(6px + env(safe-area-inset-bottom))' }}
    >
      {NAV_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = isActivePath(item.id);
        return (
          <Link
            key={item.id}
            to={item.to}
            className={`flex flex-col items-center justify-center gap-1 py-1.5 rounded-lg text-[11px] font-medium transition-colors ${
              active
                ? 'text-[#dfa44d] bg-[#dfa44d]/10'
                : 'text-[#a69e90] hover:text-[#ece7dd]'
            }`}
          >
            <Icon size={18} strokeWidth={1.6} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

