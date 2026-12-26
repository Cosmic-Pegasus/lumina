import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { chapterPath, nextTo, summaryPath } from '../../../data/catalogue';
import { headFor, questionsPath, updatedOn } from '../../../data/seo';
import { hasContent, loadContent, loadedContent } from '../../../utils/content';
import Frame from '../../guided/Frame';
import { BODIES, Built } from '../../notes/Notes';
import Written from '../../notes/Written';
import { builtFor } from '../../notes/built';
import { buildChapterSummaryData } from './buildChapterSummaryData';
import HallSprint from './HallSprint';
import NightBefore from './NightBefore';
import StoryAudio, { StoryPill } from './StoryAudio';
import { useVoice } from './voice';
import './summary.css';

const MODES = [
  { id: 'sprint', name: '5-Min Hall Sprint' },
  { id: 'night', name: 'Night-Before Must-Do' },
];

/** Two ways through one chapter. The line under the names slides to the one that is open. */
function Toggle({ mode, onChange }) {
  const tabs = useRef(null);
  const move = (e) => {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const i = (MODES.findIndex((m) => m.id === mode) + step + MODES.length) % MODES.length;
    onChange(MODES[i].id);
    tabs.current.children[i].focus();
  };
  return (
    <div ref={tabs} className="sm-toggle" role="tablist" aria-label="How to revise" data-mode-open={mode} onKeyDown={move}>
      {MODES.map((m) => (
        <button key={m.id} type="button" role="tab" id={`sm-tab-${m.id}`} aria-controls={`sm-${m.id}`} aria-selected={m.id === mode} tabIndex={m.id === mode ? 0 : -1} onClick={() => onChange(m.id)}>{m.name}</button>
      ))}
    </div>
  );
}

/** The full notes, folded away. They are in the page's own file for search engines, and otherwise drawn when first opened. */
function FullNotes({ id, lesson, isPoem }) {
  const [html] = useState(() => builtFor(summaryPath('english', id)));
  const [wanted, setWanted] = useState(import.meta.env.SSR);
  const { View } = BODIES.english;
  return (
    <details className="sm-full" onToggle={(e) => e.currentTarget.open && setWanted(true)}>
      <summary><span><strong>The whole {isPoem ? 'poem' : 'chapter'} in detail</strong> Summary, themes, characters and word meanings</span><ChevronDown size={22} aria-hidden="true" /></summary>
      {html ? <Built html={html} /> : wanted && <Suspense fallback={null}><div data-built=""><View content={lesson} id={id} /></div></Suspense>}
    </details>
  );
}

const read = (id) => {
  const lesson = loadedContent('english', id);
  const practice = loadedContent('english', id, 'practice');
  return lesson && (practice || !hasContent('english', id, 'practice')) ? { lesson, practice } : null;
};

/** The exam summary of an English chapter: lesson.json and practice.json joined on one page. */
export default function ExamSummary({ id }) {
  const lessonPath = chapterPath('english', id);
  const { name } = headFor(summaryPath('english', id));
  const [files, setFiles] = useState(() => read(id));
  const [error, setError] = useState(null);
  const [mode, setMode] = useState('sprint');
  const [seen, setSeen] = useState(['sprint']); // the second tab is drawn when it is first opened, then kept as it was left
  const top = useRef(null);
  const voice = useVoice(id, name);
  const [playerSeen, setPlayerSeen] = useState(true);

  useEffect(() => {
    if (files) return;
    Promise.all(['lesson', 'practice'].map((part) => loadContent('english', id, part))).then(([lesson, practice]) => setFiles({ lesson, practice }), setError);
  }, [id, files]);
  const data = useMemo(() => files && buildChapterSummaryData(files.lesson, files.practice), [files]);
  if (error) throw error; // the page guard in App offers a way out

  const change = (next) => {
    setMode(next);
    setSeen((s) => (s.includes(next) ? s : [...s, next]));
    // from far down one tab, the other starts at its beginning
    const bar = document.querySelector('.gd-top').offsetHeight;
    const start = top.current.getBoundingClientRect().top + window.scrollY - bar;
    if (window.scrollY > start) window.scrollTo({ top: start, behavior: 'instant' });
  };
  const meta = data?.meta;
  const asked = questionsPath('english', id);
  const practice = hasContent('english', id, 'practice') ? `/subjects/english/chapters/${id}/practice` : null;
  const next = nextTo(lessonPath);
  const updated = updatedOn('english', id);
  return (
    <Frame
      title={name} backTo={lessonPath} backLabel="Lesson"
      about={meta && [meta.book, meta.genre].filter(Boolean).join(', ')}
      thread={<Toggle mode={mode} onChange={change} />}
      extra={voice && !playerSeen && <StoryPill voice={voice} />}
    >
      <article className="nt qs sm gd-wr">
        <header>
          <Written brief />
          <h1><span className="sr-only">Quick summary of </span>{name}</h1>
          {meta && <p>{meta.author_or_poet}{updated && <span>Updated {updated}</span>}</p>}
        </header>
        {voice && <StoryAudio voice={voice} id={id} onSeen={setPlayerSeen} />}
        <div ref={top} className="sm-top" />
        {data && (
          <>
            {MODES.map((m) => (
              <div key={m.id} id={`sm-${m.id}`} role="tabpanel" aria-labelledby={`sm-tab-${m.id}`} className="sm-panel" hidden={m.id !== mode}>
                {seen.includes(m.id) && (m.id === 'sprint'
                  ? <HallSprint sprint={data.sprint} isPoem={meta.genre === 'poetry'} />
                  : <NightBefore mustDo={data.mustDo} years={meta.pyq_years_covered} practice={practice} questions={asked} />)}
              </div>
            ))}
            <FullNotes id={id} lesson={files.lesson} isPoem={meta.genre === 'poetry'} />
            <footer className="nt-ways">
              <Link to={lessonPath}>Learn it step by step <ArrowRight size={19} aria-hidden="true" /></Link>
              {practice && <Link to={practice}>Practice</Link>}
              {asked && <Link to={asked}>Questions with answers</Link>}
              {next && <Link to={next.to.endsWith('/notes') ? next.to.replace(/notes$/, 'summary') : next.to}>Next: {next.name}</Link>}
            </footer>
          </>
        )}
      </article>
    </Frame>
  );
}
