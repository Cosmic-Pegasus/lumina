import React from 'react';
import { Link } from 'react-router-dom';
import { comingSoon, outline } from '../data/catalogue';

/** Every lesson of a subject, each one tap away, then the chapters still being written, which open a page of their own too. */
export default function ChapterIndex({ subject }) {
  const soon = comingSoon(subject);
  return (
    <>
      <div className="ix">
        {outline(subject).map((g) => (
          <section key={g.title || 'all'} className={g.title ? 'ix-group' : 'ix-flat'}>
            {g.title && <h3>{g.title}</h3>}
            <ul>
              {g.items.map((c) => (
                <li key={c.to}>
                  <Link to={c.to} className="ix-row">
                    <span className="ix-name">{c.name}</span>
                    <span className="ix-note">{c.done ? `${c.done} ${c.done === 1 ? 'step' : 'steps'} done` : c.note}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {soon.length > 0 && (
        <section className="ix-soon">
          <h3>Coming soon</h3>
          <ul>
            {soon.map((c) => <li key={c.to}><Link to={c.to}>{c.name}</Link></li>)}
          </ul>
        </section>
      )}
    </>
  );
}
