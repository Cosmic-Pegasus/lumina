import React, { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, Lightbulb, AlertTriangle, Award, CheckCircle2 } from 'lucide-react';
import NoticePaperSheet from '../components/NoticePaperSheet';
import { countWords, parseWordTarget } from '../writingV2Utils';
import { Reveal } from '../../EnglishV2/calm/CalmPractice';

function TickRow({ checked, onClick, children }) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.button
      type="button"
      className={`ev2-criterion ${checked ? 'is-checked' : ''}`}
      aria-pressed={checked}
      onClick={onClick}
      whileTap={reduceMotion ? undefined : { scale: 0.985 }}
    >
      <span className="ev2-criterion-box">{checked && <Check size={12} strokeWidth={3} />}</span>
      <span>{children}</span>
    </motion.button>
  );
}

/**
 * Past-paper question: read → (optional plan / trap) → tick cues as you write
 * → reveal the full-mark model from the bottom bar → mark yourself.
 */
export default function PyqPracticeCard({ task, meta, revealed }) {
  const q = task.item;
  const [cueTicks, setCueTicks] = useState({});
  const [rubricTicks, setRubricTicks] = useState({});
  const [showPlan, setShowPlan] = useState(false);
  const [showTrap, setShowTrap] = useState(false);
  const [draftText, setDraftText] = useState('');

  useEffect(() => {
    setCueTicks({});
    setRubricTicks({});
    setShowPlan(false);
    setShowTrap(false);
    setDraftText('');
  }, [task.id]);

  const cues = q.cues_to_cover || [];
  const rubric = q.self_check_rubric || [];
  const wordTarget = parseWordTarget(meta.word_limit);
  const words = countWords(draftText);
  const countClass = words === 0 ? '' : words >= wordTarget.min && words <= wordTarget.max ? 'is-ok' : words > wordTarget.max ? 'is-over' : '';
  const rubricScore = rubric.reduce((n, r, i) => n + (rubricTicks[i] ? Number(r.marks) || 0 : 0), 0);
  const rubricTotal = rubric.reduce((n, r) => n + (Number(r.marks) || 0), 0) || meta.marks_total || 4;

  return (
    <div className="ev2-prac-card">
      <div className="wr2-prompt-card">
        <div className="wr2-prompt-top">
          <span className="wr2-pill is-accent wr2-mono">{q.pyq_ref || q.source || 'CBSE PYQ'}</span>
          {q.sub_type && <span className="wr2-mono wr2-muted-chip">{q.sub_type}</span>}
        </div>
        <p className="wr2-prompt-text">{q.question_prompt}</p>
      </div>

      {!revealed && (q.quick_plan || q.common_trap || q.topper_tip) && (
        <div className="ev2-prac-assist">
          {q.quick_plan && (
            <button type="button" className={`ev2-mini-btn ${showPlan ? 'is-active' : ''}`} onClick={() => setShowPlan((v) => !v)}>
              <Lightbulb size={13} />
              <span>{showPlan ? 'Hide plan' : 'Quick plan'}</span>
            </button>
          )}
          {(q.common_trap || q.topper_tip) && (
            <button type="button" className={`ev2-mini-btn ${showTrap ? 'is-active' : ''}`} onClick={() => setShowTrap((v) => !v)}>
              <AlertTriangle size={13} />
              <span>{showTrap ? 'Hide tip' : 'Trap & tip'}</span>
            </button>
          )}
        </div>
      )}
      <Reveal show={showPlan && !revealed && Boolean(q.quick_plan)} className="ev2-prac-hint" autoScroll={false}>
        {q.quick_plan}
      </Reveal>
      <Reveal show={showTrap && !revealed && Boolean(q.common_trap || q.topper_tip)} className="ev2-prac-hint is-warn" autoScroll={false}>
        {q.common_trap && (
          <p style={{ margin: '0 0 6px' }}>
            <strong>Trap:</strong> {q.common_trap}
          </p>
        )}
        {q.topper_tip && (
          <p style={{ margin: 0 }}>
            <strong>Topper tip:</strong> {q.topper_tip}
          </p>
        )}
      </Reveal>

      {cues.length > 0 && (
        <div className="ev2-prac-card" style={{ gap: 10 }}>
          <div className="ev2-prac-draft-head" style={{ marginBottom: 0 }}>
            <span className="ev2-cell-label">Points to include · tap as you cover them</span>
            <span className="ev2-mono" style={{ fontSize: 12, color: 'var(--muted)' }}>
              {cues.filter((_, i) => cueTicks[i]).length}/{cues.length}
            </span>
          </div>
          {cues.map((cue, idx) => (
            <TickRow key={idx} checked={!!cueTicks[idx]} onClick={() => setCueTicks((p) => ({ ...p, [idx]: !p[idx] }))}>
              {cue}
            </TickRow>
          ))}
        </div>
      )}

      <div>
        <div className="ev2-prac-draft-head">
          <span className="ev2-cell-label">Your draft (optional)</span>
          <span className={`ev2-prac-wordcount ${countClass}`}>
            {words} words · aim {wordTarget.min}–{wordTarget.max}
          </span>
        </div>
        <textarea
          rows={6}
          className="ev2-prac-textarea"
          value={draftText}
          onChange={(e) => setDraftText(e.target.value)}
          placeholder="Write it here to check your word count, or on paper. Either is fine…"
        />
      </div>

      <Reveal show={revealed} className="ev2-prac-card">
        {q.model_answer && (
          <NoticePaperSheet
            blocks={q.model_answer.blocks}
            table={q.model_answer.table}
            inBox={!!q.model_answer.in_box}
            mode="model"
            wordLimit={meta.word_limit}
            bodyWordCount={q.model_answer.body_word_count}
            metaTag="Full-mark model"
          />
        )}

        {rubric.length > 0 && (
          <div className="ev2-prac-card" style={{ gap: 10 }}>
            <div className="ev2-prac-draft-head" style={{ marginBottom: 0 }}>
              <span className="ev2-cell-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <Award size={14} style={{ color: 'var(--accent)' }} /> Mark yourself
              </span>
              <span className="ev2-mono" style={{ fontSize: 13, color: 'var(--ink)', fontWeight: 600 }}>
                {rubricScore}/{rubricTotal}
              </span>
            </div>
            {rubric.map((r, idx) => (
              <TickRow key={idx} checked={!!rubricTicks[idx]} onClick={() => setRubricTicks((p) => ({ ...p, [idx]: !p[idx] }))}>
                <strong style={{ color: 'var(--accent)', marginRight: 6 }}>
                  {r.part} ({r.marks})
                </strong>
                {r.check}
              </TickRow>
            ))}
            {rubric.every((_, i) => rubricTicks[i]) && (
              <div className="ev2-prac-feedback-head" style={{ fontSize: 13.5 }}>
                <CheckCircle2 size={15} /> Full marks on your own check. Well done.
              </div>
            )}
          </div>
        )}
      </Reveal>
    </div>
  );
}
