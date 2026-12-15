import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Search } from 'lucide-react';
import BubbleMenu from './BubbleMenu';

/**
 * Floating BubbleMenu navigation shell for top-level pages & hubs.
 * Automatically steps aside inside full-screen study/practice studios
 * where dedicated Back/Steps bars occupy the viewport.
 */
const Navbar = () => {
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const p = location.pathname;

  // Hide global nav inside focused full-screen lesson & practice studios
  const isStudioRoute =
    p.startsWith('/lumina') ||
    p.startsWith('/physics/chapter-2') ||
    p.startsWith('/physics/revision/ch2') ||
    p.includes('/electrostatic-potential/notes') ||
    /^\/subjects\/[^/]+\/chapters\/[^/]+\/(notes|practice)/.test(p) ||
    /^\/subjects\/english\/unseen\/passage\//.test(p) ||
    /^\/subjects\/english\/writing\/(?!instructions$)[^/]+(\/practice)?$/.test(p);

  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  if (isStudioRoute) {
    return null;
  }

  const openSearch = () => {
    window.dispatchEvent(new CustomEvent('open-search-modal'));
  };

  const navItems = [
    {
      label: 'home',
      href: '/',
      ariaLabel: 'Home',
      rotation: -6,
      isActive: p === '/',
      hoverStyles: { bgColor: '#dfa44d', textColor: '#17120b' },
    },
    {
      label: 'english',
      href: '/subjects/english/dashboard',
      ariaLabel: 'English Hub',
      rotation: 5,
      isActive: p.startsWith('/subjects/english'),
      hoverStyles: { bgColor: '#dfa44d', textColor: '#17120b' },
    },
    {
      label: 'physics',
      href: '/subjects/physics/chapters',
      ariaLabel: 'Physics Chapters',
      rotation: -4,
      isActive: p.startsWith('/subjects/physics'),
      hoverStyles: { bgColor: '#dfa44d', textColor: '#17120b' },
    },
    {
      label: 'literature',
      href: '/subjects/english/literature',
      ariaLabel: 'Literature Chapters',
      rotation: 4,
      isActive: p.startsWith('/subjects/english/literature') || p.startsWith('/subjects/english/chapters'),
      hoverStyles: { bgColor: '#dfa44d', textColor: '#17120b' },
    },
    {
      label: 'writing',
      href: '/subjects/english/writing',
      ariaLabel: 'Writing Skills',
      rotation: -5,
      isActive: p.startsWith('/subjects/english/writing'),
      hoverStyles: { bgColor: '#dfa44d', textColor: '#17120b' },
    },
    {
      label: 'subjects',
      href: '/subjects',
      ariaLabel: 'Subjects',
      rotation: -6,
      isActive: p === '/subjects',
      hoverStyles: { bgColor: '#dfa44d', textColor: '#17120b' },
    },
  ];

  const logoNode = (
    <span className="inline-flex items-center gap-2">
      <span className="w-7 h-7 md:w-8 md:h-8 rounded-full bg-[#221f1b] border border-[#dfa44d]/45 flex items-center justify-center text-[#dfa44d] font-serif font-semibold text-sm">
        L
      </span>
      <span
        className="text-[15px] font-medium text-[#ece7dd] tracking-tight"
        style={{ fontFamily: "'Lora', Georgia, serif" }}
      >
        Lumina
      </span>
    </span>
  );

  const searchBubble = (
    <button
      type="button"
      onClick={openSearch}
      className="bubble cursor-pointer text-[#a69e90] hover:text-[#ece7dd]"
      aria-label="Open quick search"
      title="Search (⌘K)"
    >
      <Search size={17} strokeWidth={1.7} />
    </button>
  );

  return (
    <>
      <BubbleMenu
        logo={logoNode}
        logoHref="/"
        items={navItems}
        rightActions={searchBubble}
        onMenuClick={setMenuOpen}
        menuAriaLabel="Toggle navigation menu"
        menuBg="#1a1815"
        menuContentColor="#ece7dd"
        useFixedPosition={true}
        animationEase="back.out(1.4)"
        animationDuration={0.45}
        staggerDelay={0.08}
      />

      {/* Keep sub-pages clear of the top-left / top-right floating bubbles */}
      {p !== '/' && <div className="h-[72px] bg-[#131210]" aria-hidden="true" />}
    </>
  );
};

export default Navbar;
