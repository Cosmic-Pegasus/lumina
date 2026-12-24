import { useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useNavigationType } from 'react-router-dom';
import { subjectOf } from '../../data/catalogue';
import { preload } from '../../routes';
import { isCalm } from '../../utils/motion';
import { canTravel, change, heading, tappedNow, travel } from './travel';
import './journey.css';

/** Keeps the page on screen until the next one is ready, then travels to it. See travel.js. */
export default function PageTransition({ children }) {
  const location = useLocation();
  const type = useNavigationType();
  const [shown, setShown] = useState(location);
  const shownRef = useRef(location);
  const run = useRef(0);
  const scrolls = useRef({}); // how far down each visit was, and each page last time

  useLayoutEffect(() => {
    window.history.scrollRestoration = 'manual';
  }, []);

  useLayoutEffect(() => {
    const from = shownRef.current;
    if (location === from) return;
    run.current += 1;
    const id = run.current;
    const back = type === 'POP';
    const moved = from.pathname !== location.pathname;
    const link = tappedNow();
    const viaBar = Boolean(link?.closest('.nv, .ft, .sbar'));
    const out = moved && heading(from.pathname, location.pathname, back) === 'out';
    if (moved) {
      scrolls.current[from.key] = window.scrollY;
      scrolls.current[from.pathname] = window.scrollY;
    }

    const swap = () => {
      if (id !== run.current) return;
      const subject = subjectOf(from.pathname);
      if (moved && location.pathname === '/' && subject) {
        try {
          localStorage.setItem('lumina-home-subject', subject); // home opens on the subject you come out of
        } catch {
          // storage blocked: home opens on its default
        }
      }
      shownRef.current = location;
      if (moved) document.documentElement.classList.remove('is-landed'); // see main.jsx: only the first page is there already
      change(() => setShown(location));
      if (!moved) return;
      const saved = back ? scrolls.current[location.key] ?? scrolls.current[location.pathname] : out && !viaBar && scrolls.current[location.pathname];
      window.scrollTo(0, saved || 0);
    };

    (async () => {
      await null; // leave React's own render first
      const slow = setTimeout(() => link?.setAttribute('data-waiting', ''), 160);
      await preload(location.pathname);
      clearTimeout(slow);
      link?.removeAttribute('data-waiting');
      if (id !== run.current) return;
      if (!moved || type === 'REPLACE' || isCalm()) swap();
      else if (!canTravel()) {
        // an older browser cannot carry one page into the next, so there the page fades over
        const page = document.getElementById('root');
        await page.animate({ opacity: [1, 0] }, { duration: 150, easing: 'ease-in' }).finished.catch(() => {});
        swap();
        page.animate({ opacity: [0, 1] }, { duration: 320, easing: 'ease-out' });
      }
      else await travel({ from: from.pathname, to: location.pathname, back, swap, link });
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location]);

  return children(shown);
}
