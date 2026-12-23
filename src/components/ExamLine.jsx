import React from 'react';
import { Link } from 'react-router-dom';
import { LIVE_SUBJECTS } from '../data/catalogue';
import { inDays, upcomingExams } from './exams';

/** The papers in the order they come, spaced along one line by their real gaps. */
export default function ExamLine() {
  const exams = upcomingExams();
  if (!exams.length) return null;
  const first = exams[0].days;
  const span = Math.max(1, exams[exams.length - 1].days - first);
  const name = (id) => LIVE_SUBJECTS.find((s) => s.id === id).name;

  return (
    <section className="ex" id="dates" aria-labelledby="dates-title">
      <h2 id="dates-title">
        {exams.length === 5 ? 'Your first paper is' : 'Your next paper is'} {name(exams[0].subject)}, {inDays(first)}.
      </h2>
      <ol>
        {exams.map((e, i) => {
          const gap = i ? e.days - exams[i - 1].days : 0;
          return (
            <li key={e.subject} data-subject={e.subject} className={i % 2 ? 'is-low' : ''} style={{ '--at': (e.days - first) / span, '--gap': gap }}>
              <Link to={LIVE_SUBJECTS.find((s) => s.id === e.subject).to}>
                <strong>{name(e.subject)}</strong>
                <span>{e.weekday}, {e.label}</span>
                <span>{gap ? `${gap} days after ${name(exams[i - 1].subject)}` : inDays(e.days).replace(/^./, (c) => c.toUpperCase())}</span>
              </Link>
            </li>
          );
        })}
      </ol>
      <p>Dates are from the CBSE date sheet of 6 November 2026. Check <a href="https://www.cbse.gov.in" target="_blank" rel="noreferrer">cbse.gov.in</a> for any change.</p>
    </section>
  );
}
