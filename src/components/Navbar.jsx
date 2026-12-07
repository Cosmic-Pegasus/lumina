import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  BookOpen,
  Compass,
  Home,
  User,
  Lock,
  ArrowRight,
  Menu,
  X,
} from 'lucide-react';

/**
 * Clean literary sticky header for top-level pages & hubs.
 * Automatically steps aside inside full-screen study/practice studios
 * where dedicated Back/Steps bars occupy the viewport.
 */
const Navbar = () => {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const p = location.pathname;

  // Hide global topbar inside focused full-screen lesson & practice studios
  const isStudioRoute =
    p.startsWith('/lumina') ||
    p.startsWith('/physics/chapter-2') ||
    p.startsWith('/physics/revision/ch2') ||
    p.includes('/electrostatic-potential/notes') ||
    /^\/subjects\/[^/]+\/chapters\/[^/]+\/(notes|practice)/.test(p) ||
    /^\/subjects\/english\/unseen\/passage\//.test(p) ||
    /^\/subjects\/english\/writing\/(?!instructions$)[^/]+(\/practice)?$/.test(p);

  useEffect(() => {
    setMobileOpen(false);
  }, [p]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  if (isStudioRoute) {
    return null;
  }

  const navLinks = [
    {
      name: 'Home',
      path: '/',
      icon: Home,
      isActive: p === '/',
    },
    {
      name: 'English',
      path: '/subjects/english/dashboard',
      icon: BookOpen,
      isActive: p.startsWith('/subjects/english'),
    },
    {
      name: 'Subjects',
      path: '/subjects',
      icon: Compass,
      isActive: p === '/subjects',
    },
    {
      name: 'Creator',
      path: '/creator',
      icon: User,
      isActive: p === '/creator',
    },
  ];

  const openSearch = () => {
    setMobileOpen(false);
    setTimeout(() => window.dispatchEvent(new CustomEvent('open-search-modal')), 80);
  };

  return (
    <>
      <header className="sticky top-0 z-50 h-14 bg-[#131210]/95 backdrop-blur-sm border-b border-[#24201b]">
        <div className="max-w-6xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          {/* Brand Monogram */}
          <Link to="/" className="inline-flex items-center gap-2.5 group shrink-0">
            <span className="w-8 h-8 rounded-lg bg-[#1b1917] border border-[#dfa44d]/40 flex items-center justify-center text-[#dfa44d] font-serif font-semibold text-base group-hover:border-[#dfa44d] transition-colors">
              L
            </span>
            <span
              className="text-[17px] font-medium text-[#ece7dd] tracking-tight"
              style={{ fontFamily: "'Lora', Georgia, serif" }}
            >
              Lumina
            </span>
          </Link>

          {/* Desktop Navigation Pills */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-1 bg-[#1a1815] border border-[#2a2620] rounded-xl p-1"
          >
            {navLinks.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={`relative px-3.5 py-1.5 rounded-lg text-[13.5px] font-medium transition-colors ${
                  item.isActive ? 'text-[#ece7dd]' : 'text-[#a69e90] hover:text-[#ece7dd]'
                }`}
              >
                {item.isActive && (
                  <motion.span
                    layoutId="lumina-nav-active"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-lg bg-[#26221d] border border-[#363028]"
                    style={{ zIndex: 0 }}
                  />
                )}
                <span className="relative z-10 flex items-center gap-1.5">
                  {item.name}
                  {item.name === 'English' && (
                    <span className="w-1.5 h-1.5 rounded-full bg-[#dfa44d]" aria-hidden="true" />
                  )}
                </span>
              </Link>
            ))}
          </nav>

          {/* Desktop Right Cluster */}
          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={openSearch}
              className="inline-flex items-center gap-2 h-9 px-3 rounded-lg bg-[#1a1815] hover:bg-[#221f1b] border border-[#2a2620] text-xs font-medium text-[#a69e90] hover:text-[#ece7dd] transition-colors cursor-pointer"
              aria-label="Open quick search"
            >
              <Search size={14} strokeWidth={1.7} />
              <span>Search</span>
              <kbd className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#131210] border border-[#2a2620] text-[#928b7f]">
                ⌘K
              </kbd>
            </button>

            {!p.startsWith('/subjects/english') && (
              <Link
                to="/subjects/english/dashboard"
                className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg bg-[#dfa44d] hover:bg-[#e7b261] text-[#17120b] text-xs font-semibold transition-colors"
              >
                <span>Open English</span>
                <ArrowRight size={13} strokeWidth={2.2} />
              </Link>
            )}
          </div>

          {/* Mobile Action Pair */}
          <div className="flex md:hidden items-center gap-2">
            <button
              type="button"
              onClick={openSearch}
              className="w-9 h-9 rounded-lg bg-[#1a1815] border border-[#2a2620] flex items-center justify-center text-[#a69e90] hover:text-[#ece7dd] transition-colors cursor-pointer"
              aria-label="Search"
            >
              <Search size={16} strokeWidth={1.7} />
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="w-9 h-9 rounded-lg bg-[#1a1815] border border-[#2a2620] flex items-center justify-center text-[#ece7dd] transition-colors cursor-pointer"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X size={17} strokeWidth={1.8} /> : <Menu size={17} strokeWidth={1.8} />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Navigation Sheet */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 bg-black/70"
              onClick={() => setMobileOpen(false)}
            />

            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="relative z-10 mx-3 mt-3 rounded-2xl bg-[#1a1815] border border-[#2c2720] p-4 shadow-xl"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-[#26221c]">
                <span className="text-xs font-medium text-[#a69e90]">Navigation</span>
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="w-8 h-8 rounded-lg bg-[#221f1b] flex items-center justify-center text-[#ece7dd]"
                  aria-label="Close menu"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="space-y-1.5">
                {navLinks.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMobileOpen(false)}
                      className={`flex items-center justify-between px-3.5 py-3 rounded-xl border transition-colors ${
                        item.isActive
                          ? 'bg-[#24201b] border-[#dfa44d]/40 text-[#ece7dd]'
                          : 'bg-[#131210]/60 border-transparent text-[#a69e90] hover:text-[#ece7dd]'
                      }`}
                    >
                      <span className="flex items-center gap-3 text-sm font-medium">
                        <Icon size={17} className={item.isActive ? 'text-[#dfa44d]' : 'text-[#928b7f]'} />
                        <span>{item.name}</span>
                      </span>
                      {item.name === 'English' && (
                        <span className="text-[11px] font-medium text-[#dfa44d] bg-[#dfa44d]/10 border border-[#dfa44d]/30 px-2 py-0.5 rounded-md">
                          Live
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>

              {/* Coming Soon strip inside mobile nav */}
              <div className="mt-4 pt-3 border-t border-[#26221c] flex items-center justify-between text-xs text-[#928b7f]">
                <span className="flex items-center gap-1.5">
                  <Lock size={12} />
                  <span>Physics, Chemistry, Maths & PE · Coming Soon</span>
                </span>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

export default Navbar;
