'use client';

import { useState, useRef, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { gsap } from 'gsap';

import './BubbleMenu.css';

const DEFAULT_ITEMS = [
  {
    label: 'home',
    href: '/',
    ariaLabel: 'Home',
    rotation: -6,
    hoverStyles: { bgColor: '#dfa44d', textColor: '#17120b' }
  },
  {
    label: 'english',
    href: '/subjects/english/dashboard',
    ariaLabel: 'English Hub',
    rotation: 5,
    hoverStyles: { bgColor: '#dfa44d', textColor: '#17120b' }
  },
  {
    label: 'literature',
    href: '/subjects/english/literature',
    ariaLabel: 'Literature Chapters',
    rotation: -4,
    hoverStyles: { bgColor: '#dfa44d', textColor: '#17120b' }
  },
  {
    label: 'writing',
    href: '/subjects/english/writing',
    ariaLabel: 'Writing Skills',
    rotation: 5,
    hoverStyles: { bgColor: '#dfa44d', textColor: '#17120b' }
  },
  {
    label: 'subjects',
    href: '/subjects',
    ariaLabel: 'Subjects',
    rotation: -6,
    hoverStyles: { bgColor: '#dfa44d', textColor: '#17120b' }
  }
];

export default function BubbleMenu({
  logo,
  logoHref = '/',
  onMenuClick,
  rightActions,
  className,
  style,
  menuAriaLabel = 'Toggle navigation menu',
  menuBg = '#1a1815',
  menuContentColor = '#ece7dd',
  useFixedPosition = true,
  items,
  animationEase = 'back.out(1.4)',
  animationDuration = 0.45,
  staggerDelay = 0.08
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showOverlay, setShowOverlay] = useState(false);

  const { pathname } = useLocation();

  const overlayRef = useRef(null);
  const bubblesRef = useRef([]);
  const labelRefs = useRef([]);

  const menuItems = items?.length ? items : DEFAULT_ITEMS;
  const containerClassName = ['bubble-menu', useFixedPosition ? 'fixed' : 'absolute', className]
    .filter(Boolean)
    .join(' ');

  const closeMenu = () => {
    setIsMenuOpen(false);
    onMenuClick?.(false);
  };

  useEffect(() => {
    if (isMenuOpen) closeMenu();
  }, [pathname]);

  const handleToggle = () => {
    const nextState = !isMenuOpen;
    if (nextState) setShowOverlay(true);
    setIsMenuOpen(nextState);
    onMenuClick?.(nextState);
  };

  useEffect(() => {
    const onKeyDown = e => {
      if (e.key === 'Escape' && isMenuOpen) closeMenu();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMenuOpen]);

  useEffect(() => {
    const overlay = overlayRef.current;
    const bubbles = bubblesRef.current.filter(Boolean);
    const labels = labelRefs.current.filter(Boolean);

    if (!overlay || !bubbles.length) return;

    if (isMenuOpen) {
      gsap.set(overlay, { display: 'flex' });
      gsap.killTweensOf([...bubbles, ...labels]);
      gsap.set(bubbles, { scale: 0, transformOrigin: '50% 50%' });
      gsap.set(labels, { y: 24, autoAlpha: 0 });

      bubbles.forEach((bubble, i) => {
        const delay = i * staggerDelay + gsap.utils.random(-0.03, 0.03);
        const tl = gsap.timeline({ delay });

        tl.to(bubble, {
          scale: 1,
          duration: animationDuration,
          ease: animationEase
        });
        if (labels[i]) {
          tl.to(
            labels[i],
            {
              y: 0,
              autoAlpha: 1,
              duration: animationDuration,
              ease: 'power3.out'
            },
            `-=${animationDuration * 0.9}`
          );
        }
      });
    } else if (showOverlay) {
      gsap.killTweensOf([...bubbles, ...labels]);
      gsap.to(labels, {
        y: 24,
        autoAlpha: 0,
        duration: 0.18,
        ease: 'power3.out'
      });
      gsap.to(bubbles, {
        scale: 0,
        duration: 0.2,
        ease: 'power3.out',
        onComplete: () => {
          gsap.set(overlay, { display: 'none' });
          setShowOverlay(false);
        }
      });
    }
  }, [isMenuOpen, showOverlay, animationEase, animationDuration, staggerDelay]);

  useEffect(() => {
    const handleResize = () => {
      if (isMenuOpen) {
        const bubbles = bubblesRef.current.filter(Boolean);
        const isDesktop = window.innerWidth >= 900;

        bubbles.forEach((bubble, i) => {
          const item = menuItems[i];
          if (bubble && item) {
            const rotation = isDesktop ? (item.rotation ?? 0) : 0;
            gsap.set(bubble, { rotation });
          }
        });
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [isMenuOpen, menuItems]);

  return (
    <>
      <nav className={containerClassName} style={style} aria-label="Main navigation">
        {logoHref ? (
          <Link
            to={logoHref}
            onClick={() => isMenuOpen && closeMenu()}
            className="bubble logo-bubble"
            aria-label="Lumina Home"
            style={{ background: menuBg }}
          >
            <span className="logo-content">
              {typeof logo === 'string' ? <img src={logo} alt="Logo" className="bubble-logo" /> : logo}
            </span>
          </Link>
        ) : (
          <div className="bubble logo-bubble" aria-label="Logo" style={{ background: menuBg }}>
            <span className="logo-content">
              {typeof logo === 'string' ? <img src={logo} alt="Logo" className="bubble-logo" /> : logo}
            </span>
          </div>
        )}

        <div className="bubble-menu-actions">
          {rightActions}

          <button
            type="button"
            className={`bubble toggle-bubble menu-btn ${isMenuOpen ? 'open' : ''}`}
            onClick={handleToggle}
            aria-label={menuAriaLabel}
            aria-expanded={isMenuOpen}
            aria-pressed={isMenuOpen}
            style={{ background: menuBg }}
          >
            <span className="menu-line" style={{ background: menuContentColor }} />
            <span className="menu-line short" style={{ background: menuContentColor }} />
          </button>
        </div>
      </nav>
      {showOverlay && (
        <div
          ref={overlayRef}
          className={`bubble-menu-items ${useFixedPosition ? 'fixed' : 'absolute'}`}
          aria-hidden={!isMenuOpen}
          onClick={e => {
            if (e.target === overlayRef.current) closeMenu();
          }}
        >
          <ul className="pill-list" role="menu" aria-label="Menu links">
            {menuItems.map((item, idx) => {
              const sharedStyle = {
                '--item-rot': `${item.rotation ?? 0}deg`,
                '--pill-bg': menuBg,
                '--pill-color': menuContentColor,
                '--hover-bg': item.hoverStyles?.bgColor || '#dfa44d',
                '--hover-color': item.hoverStyles?.textColor || '#17120b'
              };
              const sharedClass = `pill-link${item.isActive ? ' is-active' : ''}`;
              const labelNode = (
                <span
                  className="pill-label"
                  ref={el => {
                    labelRefs.current[idx] = el;
                  }}
                >
                  {item.label}
                </span>
              );

              return (
                <li key={item.href || idx} role="none" className="pill-col">
                  {item.href?.startsWith('/') ? (
                    <Link
                      role="menuitem"
                      to={item.href}
                      aria-label={item.ariaLabel || item.label}
                      className={sharedClass}
                      style={sharedStyle}
                      onClick={() => closeMenu()}
                      ref={el => {
                        bubblesRef.current[idx] = el;
                      }}
                    >
                      {labelNode}
                    </Link>
                  ) : (
                    <a
                      role="menuitem"
                      href={item.href}
                      aria-label={item.ariaLabel || item.label}
                      className={sharedClass}
                      style={sharedStyle}
                      onClick={() => closeMenu()}
                      ref={el => {
                        bubblesRef.current[idx] = el;
                      }}
                    >
                      {labelNode}
                    </a>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </>
  );
}
