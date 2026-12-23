import React, { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import { LIVE_SUBJECTS, outline } from '../../data/catalogue';
import useSiteTheme, { usePageColour } from '../../components/useSiteTheme';
import SubjectBar from '../../components/SubjectBar';
import Drawing from '../drawings/Drawing';
import { LETTERING } from './lettering';
import '../../components/site.css';
import './comingSoon.css';

/** The site's one line, which stops to write "coming soon" on its way across the page. */
function WrittenLine() {
  return (
    <div className="cs-line" aria-hidden="true">
      <i className="cs-in" />
      <svg viewBox={`0 -82 ${LETTERING.width} 136`}>
        <g transform="skewX(-12)">
          <path d={LETTERING.path} pathLength="1" />
          {LETTERING.dots.map(([x, y]) => <circle key={x} cx={x} cy={y} r="4.6" />)}
        </g>
      </svg>
      <i className="cs-out" />
    </div>
  );
}

/** What a chapter shows until its lesson is written. `lesson` is set when only the practice is missing. */
export default function ComingSoon({ subject, id, name, note, lesson }) {
  const [mode] = useSiteTheme();
  const page = useRef(null);
  const live = LIVE_SUBJECTS.find((s) => s.id === subject);
  const first = outline(subject).flatMap((g) => g.items)[0];
  usePageColour(page, [subject, mode]);
  useEffect(() => {
    document.title = `${name}, coming soon, Lumina`;
  }, [name]);

  return (
    <div ref={page} className="sk pg has-bar cs" data-subject={subject} data-mode={mode}>
      <main>
        <div className="wr cs-top">
          <div className="cs-name">
            <Link to={live.to} className="sj-back"><ArrowLeft size={16} aria-hidden="true" /> {live.name}</Link>
            <h1>{name}</h1>
            {note && <p>{note}</p>}
          </div>
          <Drawing subject={subject} id={id} className="cs-art" />
        </div>
        <p className="sr-only">Coming soon</p>
        <WrittenLine />
        <div className="wr cs-foot">
          <p>{lesson ? 'These practice questions are still being written. The lesson itself is ready.' : 'This lesson is still being written. It will open on this page as soon as it is ready.'}</p>
          <div className="sj-acts">
            {lesson ? (
              <Link to={lesson} className="bt">Open the lesson <ArrowRight size={18} aria-hidden="true" /></Link>
            ) : (
              first && <Link to={first.to} className="bt">Start with {first.name} <ArrowRight size={18} aria-hidden="true" /></Link>
            )}
          </div>
        </div>
      </main>
      <SubjectBar active={subject} />
    </div>
  );
}
