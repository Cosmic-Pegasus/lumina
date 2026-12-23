import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { LIVE_SUBJECTS, NEXT_SUBJECTS } from '../data/catalogue';
import { getLastActivity, LAST_ACTIVITY_EVENT } from '../utils/resumeActivity';
import { PrismPicture, PrismStage } from '../components/home/Prism';
import ThreeLevels from '../components/home/ThreeLevels';
import SiteFooter from '../components/home/SiteFooter';
import '../components/home/home.css';

const FIRST_STEPS = [
  { subject: 'english', title: 'The Last Lesson', note: 'Flamingo prose', to: '/subjects/english/chapters/the-last-lesson/notes' },
  { subject: 'english', title: 'Notice writing', note: 'A 4-mark format you can learn today', to: '/subjects/english/writing/notice' },
  { subject: 'physics', title: 'Electric Charges and Fields', note: 'Chapter 1, all three levels', to: '/subjects/physics/chapters/electric-charges/notes' },
  { subject: 'chemistry', title: 'Solutions', note: 'Chapter 1, all three levels', to: '/subjects/chemistry/chapters/solutions/notes' },
  { subject: 'chemistry', title: 'The d- and f-Block Elements', note: 'Inorganic, all three levels', to: '/subjects/chemistry/chapters/d-and-f-block/notes' },
  { subject: 'chemistry', title: 'Haloalkanes and Haloarenes', note: 'Organic, all three levels', to: '/subjects/chemistry/chapters/haloalkanes/notes' },
  { subject: 'mathematics', title: 'Integrals', note: 'Calculus, all three levels', to: '/subjects/mathematics/chapters/integrals/notes' },
  { subject: 'physical-education', title: 'Management of Sporting Events', note: 'Chapter 1, all three levels', to: '/subjects/physical-education/chapters/management-sporting-events/notes' },
  { subject: 'physical-education', title: 'Yoga as Preventive Measure', note: 'Every pose in motion, all three levels', to: '/subjects/physical-education/chapters/yoga-lifestyle/notes' },
];

export default function LandingPage() {
  const [last, setLast] = useState(getLastActivity);
  const [active, setActive] = useState(null);
  const stageRef = useRef(null);
  const rowRefs = useRef([]);

  useEffect(() => {
    const sync = () => setLast(getLastActivity());
    const events = [LAST_ACTIVITY_EVENT, 'storage', 'focus'];
    events.forEach((e) => window.addEventListener(e, sync));
    return () => events.forEach((e) => window.removeEventListener(e, sync));
  }, []);

  return (
    <div className="lm">
      <section className="hm-stage" ref={stageRef}>
        <PrismStage stageRef={stageRef} rowRefs={rowRefs} active={active} />

        <div className="hm-in">
          <div className="hm-lead">
            <h1>Class 12, one clear step at a time.</h1>
            <p>A guided path for CBSE Class 12. Learn the idea, practise the board question, then beat the trap.</p>

            <div className="hm-actions">
              {last ? (
                <Link to={last.path} className="lm-btn">
                  Continue <ArrowRight size={18} />
                </Link>
              ) : (
                <Link to="/subjects" className="lm-btn">
                  Choose a subject <ArrowRight size={18} />
                </Link>
              )}
              <button type="button" className="lm-btn is-quiet" onClick={() => window.dispatchEvent(new CustomEvent('open-search-modal'))}>
                <Search size={17} /> Find a chapter
              </button>
            </div>
            {last && (
              <p className="hm-last">
                You were on <strong>{last.title}</strong>
                {last.detail && !last.detail.startsWith(last.title) ? `. ${last.detail.replace(/ · /g, ', ')}` : ''}
              </p>
            )}
          </div>

          <PrismPicture />

          <ul className="hm-subjects">
            {LIVE_SUBJECTS.map((s, i) => (
              <li key={s.id} data-subject={s.id}>
                <Link
                  to={s.to}
                  ref={(el) => { rowRefs.current[i] = el; }}
                  onMouseEnter={() => setActive(s.id)}
                  onMouseLeave={() => setActive(null)}
                  onFocus={() => setActive(s.id)}
                  onBlur={() => setActive(null)}
                >
                  <h2>{s.name} <ArrowRight size={22} strokeWidth={1.6} /></h2>
                  <span>{s.short}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="lm-wrap hm-levels">
        <header>
          <h2>One idea, three levels</h2>
          <p>Every guided chapter climbs the same way. Here is one idea from Chemistry at each level.</p>
        </header>
        <ThreeLevels />
      </section>

      <section className="lm-wrap hm-first">
        <header>
          <h2>Good places to begin</h2>
          {NEXT_SUBJECTS.length > 0 && <p>{NEXT_SUBJECTS.map((s) => s.name).join(' and ')} {NEXT_SUBJECTS.length > 1 ? 'are' : 'is'} being prepared next.</p>}
        </header>
        <ul className="lm-rows">
          {FIRST_STEPS.map((c) => (
            <li key={c.to} data-subject={c.subject}>
              <Link to={c.to} className="lm-row">
                <strong>{c.title}</strong>
                <span>{c.note}</span>
                <ArrowRight size={18} strokeWidth={1.7} />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <SiteFooter />
    </div>
  );
}
