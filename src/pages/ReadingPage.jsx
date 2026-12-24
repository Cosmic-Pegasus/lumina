import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, X } from 'lucide-react';
import useSiteTheme, { usePageColour } from '../components/useSiteTheme';
import SiteFooter from '../components/SiteFooter';
import SubjectBar from '../components/SubjectBar';
import { hasContent, loadContent, loadedContent } from '../utils/content';
import { updatedOn } from '../data/seo';
import { recordLastActivity } from '../utils/resumeActivity';
import '../components/site.css';
import './ReadingPage.css';
import { isCalm } from '../utils/motion';

const marks = (n) => `${n} ${n === 1 ? 'mark' : 'marks'}`;

/** One question. The answer, the way it is marked and the usual slip open together, after the student has tried. */
function Question({ q, help, onFind }) {
  const [picked, setPicked] = useState(null);
  const [open, setOpen] = useState(false);
  const shown = open || picked !== null;
  const why = (label) => help?.option_breakdowns?.find((o) => o.label === label)?.teaching_note;

  return (
    <li className="rd-q">
      <p className="rd-ask">{q.question_text}</p>
      <p className="rd-meta">
        {marks(q.marks)}
        {q.paragraph_reference && <button type="button" onClick={() => onFind(q.paragraph_reference)}>Show paragraph {q.paragraph_reference}</button>}
      </p>
      {q.options && (
        <ul className="rd-options">
          {q.options.map((o) => {
            const right = o.label === q.correct_option_label;
            return (
              <li key={o.label}>
                <button type="button" disabled={shown} className={shown ? (right ? 'is-right' : picked === o.label ? 'is-wrong' : '') : ''} onClick={() => setPicked(o.label)}>
                  <span>{shown && right ? <Check size={17} aria-label="Right answer" /> : shown && picked === o.label ? <X size={17} aria-label="Your answer, not right" /> : o.label}</span>
                  {o.text}
                </button>
                {shown && (right || picked === o.label) && why(o.label) && <p>{why(o.label)}</p>}
              </li>
            );
          })}
        </ul>
      )}
      {!shown && <button type="button" className="bt is-plain" onClick={() => setOpen(true)}>Show the answer</button>}
      {shown && (
        <div className="rd-answer" role="status">
          {!q.options && <p>{q.correct_answer}</p>}
          {q.marking_steps?.length > 0 && !q.options && (
            <>
              <h3>How it is marked</h3>
              <ul>{q.marking_steps.map((s) => <li key={s.criterion}><span>{s.criterion}</span><b>{s.marks}</b></li>)}</ul>
            </>
          )}
          {help?.common_mistake_pattern && (
            <>
              <h3>Common mistake</h3>
              <p>{help.common_mistake_pattern}</p>
            </>
          )}
        </div>
      )}
    </li>
  );
}

function Passage({ content, path }) {
  const updated = updatedOn('reading', path.split('/').pop());
  const paper = content.find((b) => b.mode === 'generation');
  const breakdown = content.find((b) => b.mode === 'breakdown');
  if (!paper) throw new Error('This passage is not in the format the app reads.');
  const help = useMemo(() => Object.fromEntries((breakdown?.question_breakdowns || []).map((q) => [q.q_id, q])), [breakdown]);
  const [found, setFound] = useState(null);
  const text = useRef(null);

  useEffect(() => {
    recordLastActivity({ path, title: paper.title, section: 'Reading', detail: 'Reading passage' });
  }, [paper, path]);

  const find = (n) => {
    setFound(n);
    const still = isCalm();
    text.current.querySelector(`[data-p="${n}"]`)?.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
  };

  const total = paper.questions.reduce((n, q) => n + q.marks, 0);
  return (
    <>
      <header className="wr rd-top">
        <Link to="/subjects/english/dashboard" className="sj-back"><ArrowLeft size={16} aria-hidden="true" /> English</Link>
        <h1>{paper.title}</h1>
        <p>
          Read it once, then answer all {paper.questions.length} questions for {marks(total)}.
          {paper.passage_meta?.recommended_time_mins && ` Give yourself ${paper.passage_meta.recommended_time_mins} minutes.`}
        </p>
        {updated && <p>Updated {updated}</p>}
      </header>
      <main className="wr rd">
        <article ref={text} className="rd-text" tabIndex={0} aria-label="Passage" data-lenis-prevent>
          {paper.paragraphs.map((p) => <p key={p.p_num} data-p={p.p_num} className={found === p.p_num ? 'is-found' : ''}><span>{p.p_num}</span>{p.text}</p>)}
          {paper.extracted_vocabulary?.length > 0 && (
            <>
              <h2>Words to know</h2>
              <dl>{paper.extracted_vocabulary.map((v) => <div key={v.word}><dt>{v.word}</dt><dd>{v.contextual_meaning}</dd></div>)}</dl>
            </>
          )}
        </article>
        <section aria-label="Questions">
          <h2>Questions</h2>
          <ol className="rd-qs">{paper.questions.map((q) => <Question key={q.q_id} q={q} help={help[q.q_id]} onFind={find} />)}</ol>
        </section>
      </main>
    </>
  );
}

/** An unseen passage beside its questions. */
export default function ReadingPage() {
  const { passageId } = useParams();
  const [mode] = useSiteTheme();
  const page = useRef(null);
  const [content, setContent] = useState(() => loadedContent('reading', passageId));
  const [error, setError] = useState(null);
  const known = hasContent('reading', passageId);
  usePageColour(page, [mode]);

  useEffect(() => {
    let live = true;
    loadContent('reading', passageId).then((c) => live && setContent(c), (e) => live && setError(e));
    return () => {
      live = false;
    };
  }, [passageId]);

  if (error) throw error; // the page guard in App offers a way out
  return (
    <div ref={page} className="sk pg has-bar" data-subject="english" data-mode={mode}>
      {!known && <Navigate to="/subjects/english/dashboard" replace />}
      {content && <Passage key={passageId} content={[content].flat()} path={`/subjects/english/reading/${passageId}`} />}
      {content && <SiteFooter />}
      <SubjectBar active="english" />
    </div>
  );
}
