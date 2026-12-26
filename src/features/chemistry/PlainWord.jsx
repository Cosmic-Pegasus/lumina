/** A textbook word with a quiet dotted line under it. Point at it, tap it or tab to it, and it is said in everyday words. */
import React, { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { meaningOf } from './plainWords';
import './plainWord.css';

/** Places where a word stays plain: things to press, headings, questions (a meaning there could give the answer away) and drawings. */
const PLAIN = 'button, a, label, summary, h1, h2, h3, h4, dt, th, figcaption, svg, .gd-ask, .ch-question, .gd-choices, .ch-probe, [aria-hidden="true"]';
const FIRST = new WeakMap(); // page → { word: the one place on it that is marked }
let closeOpen = null; // only one is open at a time

function Pop({ anchor, id, name, say, onEnter, onLeave }) {
  const ref = useRef(null);
  const [at, setAt] = useState(null);
  useLayoutEffect(() => {
    const word = anchor.getClientRects()[0] || anchor.getBoundingClientRect();
    const { width, height } = ref.current.getBoundingClientRect();
    const mid = word.left + word.width / 2;
    const left = Math.min(Math.max(12, mid - width / 2), document.documentElement.clientWidth - width - 12);
    const above = word.top - height - 10 > 64; // clear of the bar at the top
    setAt({ left, top: above ? word.top - height - 10 : word.bottom + 10, '--from': `${mid - left}px`, below: !above });
  }, [anchor]);
  return (
    <span ref={ref} id={id} role="tooltip" className={`pw-pop ${at ? 'is-in' : ''} ${at?.below ? 'is-below' : ''}`} style={at ? { left: at.left, top: at.top, '--from': at['--from'] } : undefined} onPointerEnter={onEnter} onPointerLeave={onLeave}>
      <b>{name}</b>
      <span>{say}</span>
    </span>
  );
}

export default function PlainWord({ children }) {
  const ref = useRef(null);
  const timer = useRef(0);
  const id = useId();
  const [marked, setMarked] = useState(false);
  const [open, setOpen] = useState(false);
  const { name, say } = meaningOf(children);

  useEffect(() => {
    const el = ref.current;
    if (el.closest(PLAIN)) return undefined;
    // once on a page is enough: after that it would only be noise
    const page = el.closest('.gd-step, .nt-in, .gd-wr, main') || document.body;
    if (!FIRST.has(page)) FIRST.set(page, {});
    const taken = FIRST.get(page);
    if (taken[name]?.isConnected) return undefined;
    taken[name] = el;
    setMarked(true);
    return () => { if (taken[name] === el) delete taken[name]; };
  }, [name]);

  useEffect(() => {
    if (!open) return undefined;
    const shut = () => setOpen(false);
    if (closeOpen) closeOpen();
    closeOpen = shut;
    const away = (e) => { if (!ref.current?.contains(e.target)) shut(); };
    const esc = (e) => { if (e.key === 'Escape') { e.stopPropagation(); shut(); } };
    document.addEventListener('pointerdown', away);
    document.addEventListener('keydown', esc, true);
    window.addEventListener('scroll', shut, { passive: true, capture: true });
    window.addEventListener('resize', shut);
    return () => {
      if (closeOpen === shut) closeOpen = null;
      document.removeEventListener('pointerdown', away);
      document.removeEventListener('keydown', esc, true);
      window.removeEventListener('scroll', shut, true);
      window.removeEventListener('resize', shut);
    };
  }, [open]);
  useEffect(() => () => clearTimeout(timer.current), []);

  if (!marked) return <span ref={ref}>{children}</span>;
  const soon = (to, ms) => (e) => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(to), ms);
  };
  const press = (e) => { e.stopPropagation(); clearTimeout(timer.current); setOpen(e.detail && e.nativeEvent.pointerType === 'mouse' ? true : !open); };
  return (
    <>
      <span
        ref={ref}
        className="pw"
        role="button"
        tabIndex={0}
        aria-expanded={open}
        aria-describedby={open ? id : undefined}
        onPointerEnter={soon(true, 140)}
        onPointerLeave={soon(false, 160)}
        onClick={press}
        onBlur={() => setOpen(false)}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); setOpen(!open); } }}
      >
        {children}
      </span>
      {open && createPortal(
        <Pop anchor={ref.current} id={id} name={name} say={say} onEnter={() => clearTimeout(timer.current)} onLeave={soon(false, 160)} />,
        ref.current.closest('.gd, .nt') || document.body,
      )}
    </>
  );
}
