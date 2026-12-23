import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ChevronRight } from 'lucide-react';
import { searchCatalogue } from '../data/catalogue';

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

  const results = useMemo(() => searchCatalogue(query), [query]);

  const handleSelect = (item) => {
    navigate(item.to);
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
                  aria-label="Search chapters"
                  placeholder="Search a chapter, poem or writing format"
                  className="flex-1 bg-transparent border-none outline-none text-[#ece7dd] text-base placeholder:text-[#787166]"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-2 py-0.5 rounded bg-[#1b1917] border border-[#2a2620] text-xs text-[#a69e90] cursor-pointer"
                >
                  Esc
                </button>
              </div>

              <div className="max-h-[58vh] overflow-y-auto p-2 [color-scheme:dark]" data-lenis-prevent>
                {results.length > 0 ? (
                  <div className="space-y-1">
                    <div className="px-3 py-1.5 text-[11px] font-medium text-[#928b7f]">
                      {query.trim() ? 'Matches' : 'Good places to start'}
                    </div>
                    {results.map((item, index) => {
                      const isSel = selectedIndex === index;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => handleSelect(item)}
                          onMouseEnter={() => setSelectedIndex(index)}
                          className={`w-full flex items-center gap-3.5 px-3.5 py-2.5 rounded-xl transition-colors text-left ${
                            isSel
                              ? 'bg-[#221f1b] border border-[#3f382e]'
                              : 'hover:bg-[#1a1815] border border-transparent'
                          }`}
                        >
                          <span data-subject={item.subject} className="w-[3px] h-8 rounded-full bg-[var(--subject)] shrink-0" />
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-[#ece7dd] truncate">
                              {item.title}
                            </div>
                            <div className="text-xs text-[#a69e90] truncate">
                              {item.note}
                            </div>
                          </div>
                          <ChevronRight
                            size={15}
                            className={`shrink-0 transition-transform ${
                              isSel ? 'text-[#dfa44d] translate-x-0.5' : 'text-[#6c655a]'
                            }`}
                          />
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-10 text-center text-sm text-[#928b7f]">
                    Nothing matches "{query}". Try a chapter name, such as Solutions.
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
