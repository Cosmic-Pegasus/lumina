import { useCallback, useEffect, useState } from 'react';
import { play } from '../utils/sound';

const KEY = 'lumina_ev2_theme'; // the same reading theme the lessons use
const EVENT = 'site-theme';

export function readTheme() {
  try {
    return localStorage.getItem(KEY) === 'paper' ? 'paper' : 'dark';
  } catch {
    return 'dark';
  }
}

export default function useSiteTheme() {
  const [mode, setMode] = useState(readTheme);
  useEffect(() => {
    const sync = () => setMode(readTheme());
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  const toggle = useCallback(() => {
    try {
      localStorage.setItem(KEY, readTheme() === 'paper' ? 'dark' : 'paper');
    } catch {
      // storage blocked: the page simply keeps its theme
    }
    play(readTheme() === 'paper' ? 'light' : 'dark');
    window.dispatchEvent(new Event(EVENT));
  }, []);
  return [mode, toggle];
}

let pageSubject = null;
/** The homepage changes subject in place; this lets the site bar change with it. */
export function setPageSubject(id) {
  if (pageSubject === id) return;
  pageSubject = id;
  window.dispatchEvent(new Event(EVENT));
}
export function usePageSubject() {
  const [id, setId] = useState(pageSubject);
  useEffect(() => {
    const sync = () => setId(pageSubject);
    sync();
    window.addEventListener(EVENT, sync);
    return () => window.removeEventListener(EVENT, sync);
  }, []);
  return id;
}

/** Colours the browser's own bar and the space behind the page to match. */
export function usePageColour(ref, deps) {
  useEffect(() => {
    const colour = getComputedStyle(ref.current).getPropertyValue('--g').trim();
    if (!colour) return undefined;
    let meta = document.querySelector('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement('meta');
      meta.name = 'theme-color';
      document.head.append(meta);
    }
    meta.content = colour;
    document.body.style.backgroundColor = colour;
    return () => {
      meta.content = '#131210';
      document.body.style.backgroundColor = '';
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
