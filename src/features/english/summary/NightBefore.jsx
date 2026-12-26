import React, { useId, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown } from 'lucide-react';
import { Part } from './HallSprint';
import { pick } from './buildChapterSummaryData';

const FILTERS = [['all', 'All high priority'], ['2M', '2M'], ['5M', '5M'], ['pyq', 'PYQs only']];
const FROM = { ncert_and_pyq: 'NCERT + PYQ', pyq: 'PYQ', ncert: 'NCERT', board_style: 'Board style' };

/** A line that opens what lies under it. */
function Fold({ label, open: openLabel = label, className = '', children }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className={`sm-fold ${className}`}>
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen(!open)}>{open ? openLabel : label}<ChevronDown size={18} aria-hidden="true" /></button>
      <div id={id} hidden={!open}>{children}</div>
    </div>
  );
}

function Badges({ item, marks, children }) {
  return (
    <p className="sm-badges">
      <b className="sm-marks">{marks}</b>
      {FROM[item.source] && <span className="sm-tag">{FROM[item.source]}</span>}
      {children}
      {item.asked_count > 0 && <span className="sm-asked"><b>Asked {item.asked_count}x</b>{item.pyq_refs.length > 0 && ` in ${item.pyq_refs.join('; ')}`}</span>}
    </p>
  );
}

function Blueprint({ q }) {
  const more = q.also_asked_as.length;
  return (
    <li className="sm-q">
      <div>
        <Badges item={q} marks={q.marks_badge}>
          {q.paired_chapter && <span className="sm-tag">With {q.paired_chapter}</span>}
          {q.format && <span className="sm-tag is-format">{q.format}</span>}
        </Badges>
        <h3>{q.question}</h3>
        {more > 0 && (
          <Fold label={`+${more} other board ${more === 1 ? 'wording' : 'wordings'}`} className="is-small">
            <ul>{q.also_asked_as.map((a, i) => <li key={i}>{a}</li>)}</ul>
          </Fold>
        )}
      </div>
      <div>
        {q.answer_steps.length > 0 && (
          <ol className="sm-steps">
            {q.answer_steps.map((s, i) => (
              <li key={i}><p>{s.name && <b>{s.name}{s.marks && <small> {s.marks}m</small>}</b>}{s.text}</p></li>
            ))}
          </ol>
        )}
        {q.common_mistake && <p className="sm-mistake"><b>Common mistake</b> {q.common_mistake}</p>}
        {q.model_answer && <Fold label="Read full exam answer" open="Close the answer"><p className="sm-model">{q.model_answer}</p></Fold>}
      </div>
    </li>
  );
}

function Extract({ x }) {
  const [shown, setShown] = useState([]);
  const all = shown.length === x.sub_questions.length;
  const flip = (no) => setShown(shown.includes(no) ? shown.filter((n) => n !== no) : [...shown, no]);
  return (
    <article className="sm-extract">
      <div>
        <Badges item={x} marks={`${x.marks}M`} />
        <blockquote>{x.extract_text}</blockquote>
      </div>
      <div>
        <button type="button" className="sm-all" aria-pressed={all} onClick={() => setShown(all ? [] : x.sub_questions.map((s) => s.sub_no))}>{all ? 'Hide all answers' : 'Reveal all answers'}</button>
        <ol>
          {x.sub_questions.map((s) => {
            const open = shown.includes(s.sub_no);
            return (
              <li key={s.sub_no} className={open ? 'is-open' : ''}>
                <b aria-hidden="true">{s.sub_no}</b>
                <div>
                  <h3>{s.prompt}</h3>
                  {s.options.length > 0 && <ul>{s.options.map((o) => <li key={o} className={open && s.right && o.startsWith(s.right) ? 'is-right' : ''}>{o}</li>)}</ul>}
                  <button type="button" aria-expanded={open} aria-label={`${open ? 'Hide' : 'Show'} the answer to ${s.sub_no}`} onClick={() => flip(s.sub_no)}>{open ? 'Hide answer' : 'Show answer'}</button>
                  {open && <div className="sm-answer"><p>{s.answer}</p>{s.explanation && <p>{s.explanation}</p>}</div>}
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </article>
  );
}

/** Fifteen minutes the night before: the questions most likely to come, each with the plan of its answer in view. */
export default function NightBefore({ mustDo, years, practice, questions }) {
  const [filter, setFilter] = useState('all');
  const { counts, extracts, links } = mustDo;
  const list = pick(mustDo.questions, filter);
  const part = useRef(null);
  const show = (id, chip) => {
    setFilter(id);
    chip.parentElement.scrollTo({ left: chip.offsetLeft - chip.parentElement.clientWidth / 2 + chip.offsetWidth / 2, behavior: 'smooth' });
    // a shorter list starts at its first question, not wherever the longer one was left
    const start = part.current.getBoundingClientRect().top + window.scrollY - document.querySelector('.gd-top').offsetHeight;
    if (window.scrollY > start) window.scrollTo({ top: start, behavior: 'instant' });
  };
  return (
    <>
      {counts.all > 0 ? (
        <div ref={part} className="sm-list">
          <div className="sm-row sm-filters" role="group" aria-label="Show">
            {FILTERS.map(([id, label]) => (
              <button key={id} type="button" className="sm-chip" aria-pressed={filter === id} disabled={!counts[id]} onClick={(e) => show(id, e.currentTarget)}>{label} <small>{counts[id]}</small></button>
            ))}
          </div>
          <section className="sm-must" aria-labelledby="sm-must">
            <header>
              <h2 id="sm-must">Must-do questions</h2>
              <p>Learn the steps first. Open the full answer only if you are stuck.{years.length > 1 && ` Past papers from ${years[0]} to ${years[years.length - 1]}.`}</p>
            </header>
            <ol key={filter} className="sm-qs">{list.map((q) => <Blueprint key={q.q_id} q={q} />)}</ol>
          </section>
        </div>
      ) : (
        <section className="sm-none">
          <h2>No must-do questions marked yet</h2>
          <p>{practice ? 'This chapter’s practice set does not say which questions matter most. You can still go through all of it.' : 'The practice set for this chapter is still being written. Its other questions and answers are ready.'}</p>
          {(practice || questions) && <Link to={practice || questions}>{practice ? 'Open practice' : 'Questions with answers'} <ArrowRight size={18} aria-hidden="true" /></Link>}
        </section>
      )}
      <section className="sm-must" aria-labelledby="sm-extract" hidden={!extracts.length}>
        <header>
          <h2 id="sm-extract">Must-do extract</h2>
          {extracts[0]?.is_fallback && <p>No extract is marked high priority here, so this is one the board has asked before.</p>}
        </header>
        {extracts.map((x) => <Extract key={x.extract_id} x={x} />)}
      </section>
      <Part title="30-second links" note="For questions that join two chapters" items={links}>
        <ul className="sm-links">
          {links.map((c, i) => <li key={i}><p>With {c.paired_chapter}</p><h3>{c.connection}</h3><p>{c.closing_line}</p></li>)}
        </ul>
      </Part>
    </>
  );
}
