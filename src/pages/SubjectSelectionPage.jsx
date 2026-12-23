import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { LIVE_SUBJECTS, NEXT_SUBJECTS } from '../data/catalogue';
import SiteFooter from '../components/home/SiteFooter';
import '../components/home/home.css';

export default function SubjectSelectionPage() {
  return (
    <div className="lm">
      <div className="lm-wrap">
        <header className="lm-head">
          <h1>Subjects</h1>
          <p>Five are ready to study. Pick one and start with a guided chapter.</p>
        </header>

        {LIVE_SUBJECTS.map((s) => (
          <section key={s.id} className="sb" data-subject={s.id} aria-labelledby={`subject-${s.id}`}>
            <div className="sb-about">
              <p className="sb-code">{s.code}</p>
              <h2 id={`subject-${s.id}`}>{s.name}</h2>
              <p>{s.about}</p>
              <Link to={s.to} className="lm-btn is-subject">
                Open {s.name} <ArrowRight size={18} />
              </Link>
            </div>
            <ul className="lm-rows">
              {s.links.map((l) => (
                <li key={l.to}>
                  <Link to={l.to} className="lm-row">
                    <strong>{l.label}</strong>
                    <span>{l.note}</span>
                    <ArrowRight size={18} strokeWidth={1.7} />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {NEXT_SUBJECTS.length > 0 && <p className="sb-next">Being prepared next: {NEXT_SUBJECTS.map((s) => s.name).join(' and ')}.</p>}
      </div>
      <SiteFooter />
    </div>
  );
}
