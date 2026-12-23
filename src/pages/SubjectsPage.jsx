import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { LIVE_SUBJECTS, outline, subjectOf } from '../data/catalogue';
import { getRecentActivity } from '../utils/resumeActivity';
import useSiteTheme, { usePageColour } from '../components/useSiteTheme';
import { examFor, inDays } from '../components/exams';
import Glyph from '../components/Glyph';
import SiteFooter from '../components/SiteFooter';
import '../components/site.css';

/** The first lessons of a subject, as doors into it. */
const doors = (id) => outline(id).flatMap((g) => g.items).slice(0, 3);

export default function SubjectsPage() {
  const [mode] = useSiteTheme();
  const page = useRef(null);
  const [open, setOpen] = useState(() => {
    const last = getRecentActivity()[0];
    const id = last && subjectOf(last.path);
    return LIVE_SUBJECTS.some((s) => s.id === id) ? id : LIVE_SUBJECTS[0].id;
  });
  usePageColour(page, [mode]);
  useEffect(() => {
    document.title = 'All subjects, Lumina';
  }, []);

  return (
    <div ref={page} className="sk pg" data-mode={mode}>
      <h1 className="sr-only">All subjects</h1>
      <div className="fv">
        {LIVE_SUBJECTS.map((s) => {
          const exam = examFor(s.id);
          const isOpen = open === s.id;
          return (
            <section key={s.id} className={`sk fv-one ${isOpen ? 'is-open' : ''}`} data-subject={s.id} data-mode={mode}>
              <button type="button" className="fv-head" aria-expanded={isOpen} aria-controls={`more-${s.id}`} onClick={() => setOpen(s.id)}>
                <h2>{s.tab || s.name}</h2>
                {exam && <span className="fv-when">{exam.label}, {inDays(exam.days)}</span>}
                <Glyph subject={s.id} details={isOpen} />
              </button>
              <div id={`more-${s.id}`} className="fv-more">
                <div>
                  <p>{s.about}</p>
                  <ul>
                    {doors(s.id).map((c) => (
                      <li key={c.to}>
                        <Link to={c.to} className="ix-row">
                          <span className="ix-name">{c.name}</span>
                          <span className="ix-note">{c.note}</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                  <Link to={s.to} className="bt">All of {s.name} <ArrowRight size={18} aria-hidden="true" /></Link>
                </div>
              </div>
            </section>
          );
        })}
      </div>
      <SiteFooter />
    </div>
  );
}
