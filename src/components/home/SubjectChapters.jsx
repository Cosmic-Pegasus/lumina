import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { LIVE_SUBJECTS, chapterPath, groupChapters, isGuided, stepsDone, weightLabel } from '../../data/catalogue';
import SiteFooter from './SiteFooter';
import './home.css';

const LEVEL = { easy: 'easy', medium: 'medium', hard: 'hard' };

/** Chapter list for every subject except English, which has its own literature filters. */
export default function SubjectChapters({ subject, chapters, loading }) {
  const live = LIVE_SUBJECTS.find((s) => s.id === subject.id);
  const guided = chapters.filter((c) => isGuided(subject.id, c.id));
  const others = chapters.filter((c) => !isGuided(subject.id, c.id));
  const facts = (c) => [weightLabel(c.weightage), LEVEL[String(c.difficulty).toLowerCase()]].filter(Boolean).join(', ');

  return (
    <div className="lm" data-subject={subject.id}>
      <div className="lm-wrap">
        <header className="lm-head is-subject">
          <Link to="/subjects" className="lm-back"><ArrowLeft size={16} /> All subjects</Link>
          <h1>{subject.name}</h1>
          {live && <p>{live.about}</p>}
        </header>

        {loading && <p className="cl-loading" role="status">Loading chapters</p>}

        {guided.map((c, i) => {
          const done = stepsDone(subject.id, c.id);
          return (
            <section key={c.id} className="gd" aria-labelledby={`guided-${c.id}`}>
              <div>
                <p className="gd-tag">{done ? `${done} ${done === 1 ? 'step' : 'steps'} finished` : i === 0 ? 'Start here' : 'Also ready'}</p>
                <h2 id={`guided-${c.id}`}>{c.name.replace(/\b([a-z])-(?=[A-Z])/g, '$1\u2011')}</h2>
                <p>The full guided path: Foundation, Board-ready, then Topper. {facts(c)}.</p>
              </div>
              <div className="gd-actions">
                <Link to={chapterPath(subject.id, c.id)} className="lm-btn is-subject">
                  {done ? 'Continue' : 'Start chapter'} <ArrowRight size={18} />
                </Link>
                {subject.id === 'physics' && (
                  <Link to={`/subjects/physics/chapters/${c.id}/practice`} className="lm-btn is-quiet">Practice drills</Link>
                )}
              </div>
            </section>
          );
        })}

        {others.length > 0 && (
          <div className="cl">
            {guided.length > 0 && (
              <header>
                <h2>More chapters</h2>
                <p>Notes are ready. Their guided paths are on the way.</p>
              </header>
            )}
            {groupChapters(subject.id, others).map((g) => (
              <section key={g.title || 'all'}>
                {g.title && <h3>{g.title}</h3>}
                <ul className="lm-rows">
                  {g.items.map((c) => (
                    <li key={c.id}>
                      <Link to={chapterPath(subject.id, c.id)} className="lm-row">
                        <strong>{c.name}</strong>
                        <span>{facts(c)}</span>
                        <ArrowRight size={18} strokeWidth={1.7} />
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </div>
      <SiteFooter />
    </div>
  );
}
