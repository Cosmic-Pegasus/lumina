import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';

const load = () => import('./SearchScreen');
const SearchScreen = lazy(load);

/** Opens the search screen from Ctrl K, or from anything that sends `open-search`. */
export default function SearchModal() {
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const show = () => setOpen(true);
    const onKey = (e) => {
      if (!(e.metaKey || e.ctrlKey) || e.key.toLowerCase() !== 'k') return;
      e.preventDefault();
      show();
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('open-search', show);
    const early = setTimeout(() => load().catch(() => {}), 2500); // ready before anyone asks for it
    return () => {
      clearTimeout(early);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('open-search', show);
    };
  }, []);

  return open ? <Suspense fallback={null}><SearchScreen onClose={close} /></Suspense> : null;
}
