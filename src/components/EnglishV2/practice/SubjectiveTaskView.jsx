import React, { useState, useEffect } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { Check, AlertTriangle, ShieldAlert, CheckCircle2 } from 'lucide-react';
import ProsePoints from '../components/ProsePoints';
import { Reveal, countWords } from '../calm/CalmPractice';

/**
 * Write (optionally) → reveal the model answer → tick the points you covered.
 * The reveal itself is driven by the page's bottom bar.
 */
export default function SubjectiveTaskView({ task, savedState, onUpdateState }) {
  const reduceMotion = useReducedMotion();
  const q = task.item;
  const [peekTrap, setPeekTrap] = useState(false);

  useEffect(() => {
    setPeekTrap(false);
  }, [task.id]);

  const draft = savedState?.draft || '';
  const revealed = Boolean(savedState?.revealed);
  const checkedPoints = Array.isArray(savedState?.checkedPoints) ? savedState.checkedPoints : [];
  const checklist = q.value_points_checklist || q.marking_checklist || q.value_points || q.marking_points || [];
  const words = countWords(draft);
  const [minW, maxW] = task.wordRange || [40, 50];
  const countClass = words > maxW ? 'is-over' : words >= minW ? 'is-ok' : '';

  const togglePoint = (idx) => {
    const next = checkedPoints.includes(idx) ? checkedPoints.filter((i) => i !== idx) : [...checkedPoints, idx];
    onUpdateState(task.id, { ...savedState, checkedPoints: next });
  };

  const isBlockAnswer =
    q.type === 'creative_format' ||
    /^(?:Saturday|Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Dear |Good morning|Good evening|Respected )/m.test(q.model_answer || '');

  return (
    <div className="ev2-prac-card">
      <div className="ev2-prac-chips">
        <span className="ev2-pill is-accent ev2-mono">
          {task.marks} marks · {minW}–{maxW} words
        </span>
        {q.pyq_ref && <span className="ev2-pill ev2-mono">{q.pyq_ref}</span>}
        {q.paired_chapter && <span className="ev2-pill is-warning">With {q.paired_chapter}</span>}
      </div>

      <h2 className="ev2-prac-question">{q.question}</h2>

      {q.common_mistake && !revealed && (
        <div className="ev2-prac-assist">
          <button type="button" className={`ev2-mini-btn ${peekTrap ? 'is-active' : ''}`} onClick={() => setPeekTrap((p) => !p)}>
            <ShieldAlert size={13} />
            <span>{peekTrap ? 'Hide the common mistake' : 'Common mistake?'}</span>
          </button>
        </div>
      )}
      <Reveal show={Boolean(q.common_mistake) && peekTrap && !revealed} className="ev2-prac-hint is-warn">
        {q.common_mistake}
      </Reveal>

      <div>
        <div className="ev2-prac-draft-head">
          <span className="ev2-cell-label">Your answer (optional)</span>
          <span className={`ev2-prac-wordcount ${countClass}`}>
            {words} / {minW}–{maxW} words
          </span>
        </div>
        <textarea
          rows={task.marks === 5 ? 7 : 4}
          className="ev2-prac-textarea"
          value={draft}
          onChange={(e) => onUpdateState(task.id, { ...savedState, draft: e.target.value })}
          placeholder={
            task.marks === 5 ? 'Jot three points, then write it out. No pressure…' : 'Write it in your own words. A rough try is fine…'
          }
        />
      </div>

      <Reveal show={revealed} className="ev2-prac-card">
        <div className="ev2-prac-model">
          <div className="ev2-prac-model-head">
            <span className="ev2-prac-model-label">Model answer</span>
            <span className="ev2-mono" style={{ fontSize: 11.5, color: 'var(--faint)' }}>
              {countWords(q.model_answer)} words
            </span>
          </div>
          <ProsePoints text={q.model_answer} preserveBlocks={isBlockAnswer} style={{ fontSize: 15 }} />
        </div>

        {checklist.length > 0 && (
          <div className="ev2-prac-card" style={{ gap: 10 }}>
            <div className="ev2-prac-draft-head" style={{ marginBottom: 0 }}>
              <span className="ev2-cell-label">Tick what your answer covered</span>
              <span className="ev2-mono" style={{ fontSize: 12, color: 'var(--muted)' }}>
                {checkedPoints.length}/{checklist.length}
              </span>
            </div>
            {checklist.map((point, idx) => {
              const checked = checkedPoints.includes(idx);
              return (
                <motion.button
                  key={idx}
                  type="button"
                  onClick={() => togglePoint(idx)}
                  className={`ev2-criterion ${checked ? 'is-checked' : ''}`}
                  aria-pressed={checked}
                  whileTap={reduceMotion ? undefined : { scale: 0.985 }}
                >
                  <span className="ev2-criterion-box">{checked && <Check size={12} strokeWidth={3} />}</span>
                  <span>{point}</span>
                </motion.button>
              );
            })}
            {checkedPoints.length === checklist.length && (
              <div className="ev2-prac-feedback-head" style={{ fontSize: 13.5 }}>
                <CheckCircle2 size={15} /> Every point covered. That is a full-mark answer.
              </div>
            )}
          </div>
        )}

        {q.common_mistake && (
          <div className="ev2-prac-hint is-warn">
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, marginBottom: 4, color: 'var(--negative)' }}>
              <AlertTriangle size={14} /> Avoid this
            </div>
            {q.common_mistake}
          </div>
        )}
      </Reveal>
    </div>
  );
}
