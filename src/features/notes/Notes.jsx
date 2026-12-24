import React from 'react';
import { useNavigate } from 'react-router-dom';
import { later } from '../../utils/later';
import './notes.css';

const body = (load) => later(() => load().then(({ notes }) => ({ default: ({ content, id }) => <Sections list={notes(content, id).filter(Boolean)} /> })));
export const BODIES = {
  english: body(() => import('./english')),
  physics: body(() => import('./physics')),
  chemistry: body(() => import('./chemistry')),
  mathematics: body(() => import('./mathematics')),
  'physical-education': body(() => import('./physicalEducation')),
  writing: body(() => import('./writing')),
};

/** Parts far down the page are only measured when they come near, so a jump to one asks for all of them first. */
const jump = (e) => {
  if (!e.target.closest('a[href^="#"]')) return false;
  document.documentElement.classList.add('is-measured');
  return true;
};

/** Sections side by side with a list of what is in them. */
export function Sections({ list, label = 'In these notes' }) {
  return (
    <div className="nt-in" onClick={jump}>
      <nav className="nt-index" aria-label={label}>
        <p>{label}</p>
        <ol>{list.map((s) => <li key={s.id}><a href={`#${s.id}`}>{s.title}</a></li>)}</ol>
      </nav>
      <div className="nt-body">
        {list.map((s) => <section key={s.id} id={s.id} className="nt-part"><h2>{s.title}</h2>{s.node}</section>)}
      </div>
    </div>
  );
}

/** Links inside finished markup open the way every other link on the site does. */
export function Built({ html }) {
  const navigate = useNavigate();
  const open = (e) => {
    if (jump(e)) return;
    const a = e.target.closest('a[href^="/"]');
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    e.preventDefault();
    navigate(a.getAttribute('href'));
  };
  return <div data-built="" onClick={open} dangerouslySetInnerHTML={{ __html: html }} />;
}
