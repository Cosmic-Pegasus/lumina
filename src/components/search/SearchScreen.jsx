import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { searchCatalogue, subjectOf } from '../../data/catalogue';
import { getRecentActivity } from '../../utils/resumeActivity';
import Drawing from '../../features/drawings/Drawing';
import useSiteTheme from '../useSiteTheme';
import useString from './useString';
import '../site.css';
import './search.css';

const SHOWN = 6;

/** Before anything is typed: what was opened last, then the subjects, the current one first. */
function startingPoints(here) {
  const recent = getRecentActivity().slice(0, 2).map((r) => ({ id: `recent-${r.path}`, subject: subjectOf(r.path), title: r.title, note: 'Opened before', to: r.path }));
  const subjects = searchCatalogue('').filter((x) => x.id === x.subject).sort((a, b) => (b.id === here) - (a.id === here));
  return [...recent, ...subjects].slice(0, SHOWN);
}

/** The id of the drawing that belongs to a page. Subject pages have none: they show their subject's line. */
function drawingOf(to) {
  const [, , , page, id] = to.split('/');
  return ['chapters', 'reading', 'writing'].includes(page) ? id : undefined;
}

/** The title with the letters that were typed picked out. */
function Title({ text, query }) {
  const at = query ? text.toLowerCase().search(new RegExp(`(^|[\\s-])${query.replace(/[^\p{L}\p{N}\s]/gu, '\\$&')}`, 'u')) : -1;
  if (at < 0) return text;
  const from = at === 0 && text.toLowerCase().startsWith(query) ? 0 : at + 1;
  return <>{text.slice(0, from)}<b>{text.slice(from, from + query.length)}</b>{text.slice(from + query.length)}</>;
}

/**
 * Search takes the whole screen. What you type stands on the site's line, which every key plucks, and the screen takes
 * the colour and the drawing of the page you are about to open.
 */
export default function SearchScreen({ onClose }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [mode] = useSiteTheme();
  const [query, setQuery] = useState('');
  const [chosen, setChosen] = useState(0);
  const [typed, setTyped] = useState(false);
  const [closing, setClosing] = useState(false);
  const box = useRef(null);
  const input = useRef(null);
  const line = useRef(null);
  const ruler = useRef(null);

  const q = query.trim().toLowerCase();
  const results = useMemo(() => (q ? searchCatalogue(q, SHOWN) : startingPoints(subjectOf(pathname) || document.querySelector('.nv')?.dataset.subject)), [q, pathname]);
  const pick = results[Math.min(chosen, results.length - 1)];
  const [seen, setSeen] = useState(pick);
  if (pick && pick !== seen) setSeen(pick); // with no match, the last colour and drawing stay
  const pluck = useString({ boxRef: box, inputRef: input, pathRef: line, slack: q !== '' && !pick });

  useLayoutEffect(() => {
    const dialog = box.current;
    dialog.showModal();
    input.current.focus();
    document.body.style.overflow = 'hidden';
    pluck(window.innerWidth * 0.7, 9);
    return () => {
      document.body.style.overflow = '';
      dialog.close();
    };
  }, [pluck]);

  const close = useCallback(() => setClosing(true), []);
  useEffect(() => {
    if (!closing) return undefined;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const t = setTimeout(onClose, still ? 0 : 300);
    return () => clearTimeout(t);
  }, [closing, onClose]);

  const open = (item) => {
    if (!item || closing) return;
    if (item.to === pathname) {
      close();
      return;
    }
    // the search screen is the page being left: it goes when the next page is in place
    window.addEventListener('page-swap', () => flushSync(onClose), { once: true });
    navigate(item.to);
  };

  const type = (e) => {
    const next = e.target.value;
    const written = getComputedStyle(input.current);
    ruler.current ??= document.createElement('canvas').getContext('2d');
    ruler.current.font = `${written.fontWeight} ${written.fontSize} ${written.fontFamily}`;
    const left = input.current.getBoundingClientRect().left;
    const caret = ruler.current.measureText(next.slice(0, e.target.selectionStart)).width * 0.9;
    pluck(Math.min(left + caret, window.innerWidth - 20), next.length >= query.length ? 8 : -6);
    setTyped(true);
    setQuery(next);
    setChosen(0);
  };

  const onKeyDown = (e) => {
    const step = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (step && results.length) {
      e.preventDefault();
      setChosen((c) => (c + step + results.length) % results.length);
    } else if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
      e.preventDefault();
      open(pick);
    }
  };

  return (
    <dialog
      ref={box}
      className={`sk pg sh ${closing ? 'is-closing' : ''} ${typed ? '' : 'is-opening'}`}
      data-subject={seen?.subject}
      data-mode={mode}
      aria-label="Search"
      data-lenis-prevent
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
    >
      <svg className="sh-line" aria-hidden="true"><path ref={line} /></svg>
      <div className="wr sh-top">
        <input
          ref={input}
          type="text"
          value={query}
          onChange={type}
          onKeyDown={onKeyDown}
          placeholder="Search a chapter"
          aria-label="Search a chapter"
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls="search-results"
          aria-activedescendant={pick ? `found-${results.indexOf(pick)}` : undefined}
          autoComplete="off"
          autoCorrect="off"
          spellCheck="false"
          enterKeyHint="go"
        />
        <button type="button" className="sh-close" onClick={close} aria-label="Close search"><X size={24} strokeWidth={1.8} /></button>
      </div>
      <div className="wr sh-body">
        <div>
          <ul id="search-results" role="listbox" aria-label="Results">
            {results.map((item, i) => (
              // The arrow keys and Enter work from the search box, so the rows themselves only need the pointer
              <li
                key={item.id}
                id={`found-${i}`}
                role="option"
                aria-selected={item === pick}
                style={{ '--i': i }}
                onPointerMove={(e) => e.pointerType === 'mouse' && item !== pick && setChosen(i)}
                onClick={() => open(item)}
              >
                <span className="sh-name"><Title text={item.title} query={q} /></span>
                <span className="sh-note">{item.note}</span>
              </li>
            ))}
          </ul>
          {!pick && <p className="sh-none" role="status">Nothing is called “{query.trim()}”. Try a chapter name, such as Solutions.</p>}
        </div>
        {seen && (
          <figure className="sh-art" aria-hidden="true">
            <Drawing key={seen.to} subject={seen.subject} id={drawingOf(seen.to)} wait={0.08} take={0.9} className={pick ? '' : 'is-lost'} />
            <figcaption>{pick?.note}</figcaption>
          </figure>
        )}
      </div>
    </dialog>
  );
}
