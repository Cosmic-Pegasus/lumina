import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronRight, Lock, BookOpen, PenTool, FileText, Atom } from 'lucide-react';
import { chapters } from '../data/mockData';
import { ALL_WRITING_UNITS } from './WritingV2/writingV2Utils';

const LOCKED_SUBJECTS = [
  { id: 'chemistry', title: 'Chemistry', subtitle: 'Locked · Coming Soon' },
  { id: 'mathematics', title: 'Mathematics', subtitle: 'Locked · Coming Soon' },
  { id: 'physical-education', title: 'Physical Education', subtitle: 'Locked · Coming Soon' },
];

const SearchModal = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setIsOpen((prev) => !prev);
      }
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const handleOpenEvent = (e) => {
      if (typeof e?.detail?.query === 'string') {
        setQuery(e.detail.query);
      }
      setIsOpen(true);
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('open-search-modal', handleOpenEvent);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('open-search-modal', handleOpenEvent);
    };
  }, []);

  const allItems = useMemo(() => {
    const items = [
      {
        type: 'hub',
        id: 'english-hub',
        title: 'English Hub (Class 12)',
        subtitle: 'Section A Reading, Section B Writing, Section C Literature',
        path: '/subjects/english/dashboard',
        kindIcon: BookOpen,
      },
      {
        type: 'hub',
        id: 'reading-hub',
        title: 'Reading Comprehension (Unseen Passages)',
        subtitle: 'Section A · Discursive & Case-Based Strategies',
        path: '/subjects/english/unseen',
        kindIcon: FileText,
      },
      {
        type: 'hub',
        id: 'writing-hub',
        title: 'Writing Skills Studio',
        subtitle: 'Section B · 18 Marks · Notice, Invitations, Replies, Letters, Articles, Reports',
        path: '/subjects/english/writing',
        kindIcon: PenTool,
      },
      {
        type: 'hub',
        id: 'physics-hub',
        title: 'Physics Hub (Class 12)',
        subtitle: '3-Level Guided Study (Weak -> Moderate -> Topper) · Electric Charges & Fields Live',
        path: '/subjects/physics/chapters',
        kindIcon: Atom,
      },
      {
        type: 'chapter',
        id: 'physics-electric-charges-notes',
        title: 'Electric Charges and Fields · Study Guide',
        subtitle: 'Physics Ch 1 · Weak, Board-Ready & Topper Guided Studio',
        path: '/subjects/physics/chapters/electric-charges/notes',
        kindIcon: Atom,
      },
      {
        type: 'chapter',
        id: 'physics-electric-charges-practice',
        title: 'Electric Charges and Fields · Practice Drills',
        subtitle: 'Physics Ch 1 · MCQs, Numericals, Derivations & Case Studies',
        path: '/subjects/physics/chapters/electric-charges/practice',
        kindIcon: PenTool,
      },
    ];

    ALL_WRITING_UNITS.forEach((u) => {
      items.push({
        type: 'writing',
        id: `writing-${u.id}`,
        title: u.title,
        subtitle: `Writing Skills · ${u.slot} · ${u.marks} Marks`,
        path: `/subjects/english/writing/${u.id}`,
        kindIcon: PenTool,
      });
    });

    (chapters.english || []).forEach((ch) => {
      items.push({
        type: 'chapter',
        id: ch.id,
        title: ch.name,
        subtitle: `${ch.book} · ${ch.type}${ch.author ? ` · ${ch.author}` : ''}`,
        path: `/subjects/english/chapters/${ch.id}/notes`,
        kindIcon: BookOpen,
      });
    });

    LOCKED_SUBJECTS.forEach((s) => {
      items.push({
        type: 'locked',
        id: `locked-${s.id}`,
        title: s.title,
        subtitle: s.subtitle,
        locked: true,
        kindIcon: Lock,
      });
    });

    return items;
  }, []);

  const results = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return allItems.slice(0, 6);
    }
    return allItems
      .filter(
        (item) =>
          item.title.toLowerCase().includes(trimmed) ||
          item.subtitle.toLowerCase().includes(trimmed)
      )
      .slice(0, 7);
  }, [query, allItems]);

  const handleSelect = (item) => {
    if (item.locked || !item.path) return;
    navigate(item.path);
    setIsOpen(false);
    setQuery('');
  };

  useEffect(() => {
    const handleNavigation = (e) => {
      if (!isOpen || results.length === 0) return;
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % results.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + results.length) % results.length);
      } else if (e.key === 'Enter') {
        e.preventDefault();
        if (results[selectedIndex]) handleSelect(results[selectedIndex]);
      }
    };

    window.addEventListener('keydown', handleNavigation);
    return () => window.removeEventListener('keydown', handleNavigation);
  }, [isOpen, results, selectedIndex]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={() => setIsOpen(false)}
            className="fixed inset-0 bg-black/75 z-[100]"
          />

          <div className="fixed inset-0 z-[101] flex items-start justify-center pt-[14vh] px-4 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: -12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -12 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-xl bg-[#131210] border border-[#2e2922] rounded-2xl shadow-2xl pointer-events-auto overflow-hidden flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center px-4 py-3.5 border-b border-[#24201b] gap-3">
                <Search className="w-4 h-4 text-[#dfa44d] shrink-0" />
                <input
                  autoFocus
                  type="text"
                  placeholder="Search chapters, poems, Notice, Invitations, Letters..."
                  className="flex-1 bg-transparent border-none outline-none text-[#ece7dd] text-base placeholder:text-[#787166]"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-2 py-0.5 rounded bg-[#1b1917] border border-[#2a2620] text-[11px] text-[#928b7f] font-mono cursor-pointer"
                >
                  ESC
                </button>
              </div>

              <div className="max-h-[58vh] overflow-y-auto p-2">
                {results.length > 0 ? (
                  <div className="space-y-1">
                    <div className="px-3 py-1.5 text-[11px] font-medium text-[#928b7f]">
                      {query.trim() ? 'Matches' : 'Quick Jump · English'}
                    </div>
                    {results.map((item, index) => {
                      const Icon = item.kindIcon || BookOpen;
                      const isSel = selectedIndex === index;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          disabled={item.locked}
                          onClick={() => handleSelect(item)}
                          onMouseEnter={() => setSelectedIndex(index)}
                          className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl transition-colors text-left ${
                            item.locked
                              ? 'opacity-65 cursor-not-allowed'
                              : isSel
                              ? 'bg-[#221f1b] border border-[#dfa44d]/30'
                              : 'hover:bg-[#1a1815] border border-transparent'
                          }`}
                        >
                          <div className="w-9 h-9 rounded-lg bg-[#1b1917] border border-[#2a2620] flex items-center justify-center text-[#dfa44d] shrink-0">
                            <Icon size={16} strokeWidth={1.6} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-[#ece7dd] truncate">
                              {item.title}
                            </div>
                            <div className="text-xs text-[#a69e90] truncate">
                              {item.subtitle}
                            </div>
                          </div>
                          {item.locked ? (
                            <span className="text-[11px] px-2 py-0.5 rounded bg-[#1b1917] border border-[#2a2620] text-[#968f83] shrink-0">
                              Coming Soon
                            </span>
                          ) : (
                            <ChevronRight
                              size={15}
                              className={`shrink-0 transition-transform ${
                                isSel ? 'text-[#dfa44d] translate-x-0.5' : 'text-[#6c655a]'
                              }`}
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-10 text-center text-sm text-[#928b7f]">
                    No results found for "{query}"
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
};

export default SearchModal;
