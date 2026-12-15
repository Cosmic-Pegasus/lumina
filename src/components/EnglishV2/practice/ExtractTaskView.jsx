import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import { Lightbulb, Check, ChevronDown } from 'lucide-react';
import ProsePoints from '../components/ProsePoints';
import { OptionList, AnswerFeedback, Reveal } from '../calm/CalmPractice';

function extractLeadingLetter(str) {
  const m = String(str || '').trim().match(/^([A-D])[.)]/i);
  return m ? m[1].toUpperCase() : null;
}

const SUBTYPE_LABEL = {
  mcq: 'Choose one',
  assertion_reason: 'Assertion & Reason',
  analogy: 'Analogy',
  bracket_choice: 'Choose the word',
  one_line_short: 'One-line answer',
  complete_sentence: 'Complete the sentence',
};

export function isSubDone(state) {
  return Boolean(state?.selected || state?.revealed);
}

/**
 * The passage stays put; the questions come one at a time.
 * subIdx is owned by the page so the bottom bar can move through parts.
 */
export default function ExtractTaskView({ task, savedExtractState, onUpdateExtractState, subIdx, onSubIdxChange }) {
  const reduceMotion = useReducedMotion();
  const ext = task.item;
  const subQuestions = ext.sub_questions || [];
  const [showHint, setShowHint] = useState(false);
  const [passageOpen, setPassageOpen] = useState(true);

  useEffect(() => {
    setShowHint(false);
  }, [subIdx, task.id]);

  useEffect(() => {
    setPassageOpen(true);
  }, [task.id]);

  const safeIdx = Math.min(subIdx, Math.max(0, subQuestions.length - 1));
  const currentSub = subQuestions[safeIdx];
  if (!currentSub) return null;

  const subKey = `${task.id}-${currentSub.sub_no}`;
  const subState = savedExtractState?.[subKey] || {};
  const hasOptions = Array.isArray(currentSub.options) && currentSub.options.length > 0;
  const correctLetter = extractLeadingLetter(currentSub.answer);
  const updateSub = (patch) => onUpdateExtractState(subKey, { ...subState, ...patch });

  return (
    <div className="ev2-extract-grid ev2-calm-extract">
      <section className="ev2-calm-extract-passage">
        <button
          type="button"
          className="ev2-calm-extract-toggle"
          onClick={() => setPassageOpen((o) => !o)}
          aria-expanded={passageOpen}
        >
          <span className="ev2-prac-model-label">The extract</span>
          {ext.pyq_ref && <span className="ev2-pill ev2-mono">{ext.pyq_ref}</span>}
          <ChevronDown size={15} className={`ev2-calm-extract-chevron ${passageOpen ? 'is-open' : ''}`} />
        </button>
        <AnimatePresence initial={false}>
          {passageOpen && (
            <motion.div
              initial={reduceMotion ? false : { height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={reduceMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              style={{ overflow: 'hidden' }}
            >
              <blockquote className="ev2-prac-passage">{ext.extract_text}</blockquote>
            </motion.div>
          )}
        </AnimatePresence>
      </section>

      <section className="ev2-prac-card ev2-calm-extract-q">
        <div className="ev2-prac-subq-nav" role="tablist" aria-label="Questions on this extract">
          {subQuestions.map((sq, idx) => {
            const done = isSubDone(savedExtractState?.[`${task.id}-${sq.sub_no}`]);
            return (
              <button
                key={sq.sub_no}
                type="button"
                role="tab"
                aria-selected={idx === safeIdx}
                onClick={() => onSubIdxChange(idx)}
                className={`ev2-prac-subq-pill ${idx === safeIdx ? 'is-active' : ''} ${done ? 'is-done' : ''}`}
              >
                {done && idx !== safeIdx ? <Check size={12} strokeWidth={3} /> : `(${sq.sub_no})`}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={subKey}
            className="ev2-prac-card"
            initial={reduceMotion ? { opacity: 0 } : { opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduceMotion ? { opacity: 0 } : { opacity: 0, x: -10 }}
            transition={{ duration: 0.25 }}
          >
            <div className="ev2-prac-chips">
              <span className="ev2-pill">{SUBTYPE_LABEL[currentSub.sub_type] || '1 mark'}</span>
              {currentSub.sub_type === 'assertion_reason' && <span className="ev2-pill is-warning">New format</span>}
            </div>

            <h3 className="ev2-prac-question" style={{ fontSize: 18 }}>
              {currentSub.prompt}
            </h3>

            {currentSub.hint && !isSubDone(subState) && (
              <div className="ev2-prac-assist">
                <button
                  type="button"
                  className={`ev2-mini-btn ${showHint ? 'is-active' : ''}`}
                  onClick={() => setShowHint((h) => !h)}
                >
                  <Lightbulb size={13} />
                  <span>{showHint ? 'Hide hint' : 'Need a hint?'}</span>
                </button>
              </div>
            )}
            <Reveal show={showHint && Boolean(currentSub.hint) && !isSubDone(subState)} className="ev2-prac-hint">
              {currentSub.hint}
            </Reveal>

            {hasOptions ? (
              <>
                <OptionList
                  label={currentSub.prompt}
                  options={currentSub.options}
                  selectedKey={subState.selected}
                  correctKey={correctLetter}
                  onSelect={(key, right) => updateSub({ selected: key, isCorrect: right })}
                />
                <AnswerFeedback
                  show={Boolean(subState.selected)}
                  isRight={subState.selected === correctLetter}
                  correctKey={correctLetter}
                >
                  {currentSub.explanation && <ProsePoints text={currentSub.explanation} style={{ fontSize: 14 }} />}
                </AnswerFeedback>
              </>
            ) : (
              <>
                <textarea
                  rows={2}
                  className="ev2-prac-textarea"
                  style={{ minHeight: 84 }}
                  value={subState.draft || ''}
                  onChange={(e) => updateSub({ draft: e.target.value })}
                  placeholder="Try it in one line (optional)…"
                />
                <Reveal show={Boolean(subState.revealed)} className="ev2-prac-model">
                  <div className="ev2-prac-model-head">
                    <span className="ev2-prac-model-label">Answer</span>
                  </div>
                  <p style={{ fontSize: 15, fontWeight: 500, lineHeight: 1.6, margin: 0 }}>{currentSub.answer}</p>
                  {currentSub.explanation && (
                    <div style={{ fontSize: 14, color: 'var(--muted)', borderTop: '1px solid var(--rule)', paddingTop: 10, marginTop: 10 }}>
                      <ProsePoints text={currentSub.explanation} />
                    </div>
                  )}
                </Reveal>
              </>
            )}
          </motion.div>
        </AnimatePresence>
      </section>
    </div>
  );
}
