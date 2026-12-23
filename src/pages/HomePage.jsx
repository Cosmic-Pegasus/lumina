import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { LIVE_SUBJECTS, subjectOf } from '../data/catalogue';
import { getRecentActivity } from '../utils/resumeActivity';
import useSiteTheme, { setPageSubject, usePageColour } from '../components/useSiteTheme';
import { examFor, inDays } from '../components/exams';
import LineStage from '../components/LineStage';
import ChapterIndex from '../components/ChapterIndex';
import SubjectBar from '../components/SubjectBar';
import TryLine from '../components/TryLine';
import ExamLine from '../components/ExamLine';
import SiteFooter from '../components/SiteFooter';
import '../components/site.css';

const KEY = 'lumina-home-subject';
const ids = LIVE_SUBJECTS.map((s) => s.id);

function firstSubject(recent) {
  let saved = null;
  try {
    saved = localStorage.getItem(KEY);
  } catch {
    // storage blocked: start from the default
  }
  return [saved, recent && subjectOf(recent.path), 'physics'].find((id) => ids.includes(id));
}

export default function HomePage() {
  const [recent] = useState(getRecentActivity);
  const [subject, setSubject] = useState(() => firstSubject(recent[0]));
  const [mode] = useSiteTheme();
  const navigate = useNavigate();
  const page = useRef(null);
  const stage = useRef(null);
  const fig = useRef(null);
  const word = useRef(null);
  const swipe = useRef(null);
  const live = LIVE_SUBJECTS.find((s) => s.id === subject);
  const exam = examFor(subject);
  usePageColour(page, [subject, mode]);
  useLayoutEffect(() => setPageSubject(subject), [subject]);

  useEffect(() => {
    document.title = 'Lumina, CBSE Class 12';
  }, []);

  const pick = (id) => {
    setSubject(id);
    try {
      localStorage.setItem(KEY, id);
    } catch {
      // storage blocked: the choice lasts until the page closes
    }
  };

  // The bar and the swipe work from anywhere on the page, so bring the chapters into view if they are not
  const pickFromBar = (id) => {
    pick(id);
    if (window.scrollY > stage.current.offsetTop + 40) window.scrollTo({ top: stage.current.offsetTop - 64 });
  };

  const onDown = (e) => {
    swipe.current = e.pointerType === 'mouse' ? null : [e.clientX, e.clientY];
  };
  const onUp = (e) => {
    if (!swipe.current) return;
    const dx = e.clientX - swipe.current[0];
    const dy = e.clientY - swipe.current[1];
    swipe.current = null;
    if (Math.abs(dx) < 44 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
    pick(ids[(ids.indexOf(subject) + (dx < 0 ? 1 : -1) + ids.length) % ids.length]);
  };

  return (
    <div ref={page} className="sk pg has-bar" data-subject={subject} data-mode={mode}>
      <div className="wr hm-top">
        <div>
          <h1>Class 12, one line at a time.</h1>
          <p>Pick a subject. Tap it again to go inside.</p>
        </div>
        {recent.length > 0 && (
          <nav className="hm-resume" aria-label="Continue">
            {recent.slice(0, 2).map((r, i) => (
              <Link key={r.path} to={r.path}>
                <strong>{i === 0 ? `Continue ${r.title}` : r.title} {i === 0 && <ArrowRight size={18} aria-hidden="true" />}</strong>
                {r.detail && <span>{r.detail}</span>}
              </Link>
            ))}
          </nav>
        )}
      </div>

      <div ref={stage} className="st" onPointerDown={onDown} onPointerUp={onUp}>
        <LineStage subject={subject} stageRef={stage} figRef={fig} wordRef={word} />
        <div className="wr st-in">
          <div className="st-words" role="group" aria-label="Subjects">
            {LIVE_SUBJECTS.map((s) => (
              <button key={s.id} ref={s.id === subject ? word : null} type="button" aria-pressed={s.id === subject} data-to={s.id === subject ? s.to : undefined} title={s.id === subject ? `Open ${s.name}` : undefined} onClick={() => (s.id === subject ? navigate(s.to) : pick(s.id))}>
                {s.tab || s.name}
              </button>
            ))}
          </div>
          <div ref={fig} className="st-fig" />
        </div>
      </div>

      <main className="wr">
        <section className="ch" aria-labelledby="chapters-title">
          <div key={subject} className="ch-swap">
            <div className="ch-head">
              <h2 id="chapters-title"><Link to={live.to} className="ch-open">{live.name} <ArrowRight size={22} aria-hidden="true" /></Link></h2>
              {exam && <a href="#dates">Paper on {exam.label}, {inDays(exam.days)}</a>}
            </div>
            <ChapterIndex subject={subject} />
          </div>
        </section>
        <TryLine start={subject} />
        <ExamLine />
      </main>
      <SiteFooter />
      <SubjectBar active={subject} onPick={pickFromBar} />
    </div>
  );
}
