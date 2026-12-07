import React, { useState, useEffect } from 'react';
import { CheckCircle2, XCircle, Lightbulb, ChevronLeft, ChevronRight, Check, RotateCcw } from 'lucide-react';
import ProsePoints from '../components/ProsePoints';

function extractLeadingLetter(str) {
  const m = String(str || '').trim().match(/^([A-D])[\.\)]/i);
  return m ? m[1].toUpperCase() : null;
}

const SUBTYPE_LABEL = {
  mcq: 'MCQ',
  assertion_reason: 'Assertion & Reason',
  analogy: 'Analogy',
  bracket_choice: 'Bracket Choice',
  one_line_short: '1-Line Answer',
  complete_sentence: 'Complete the Sentence',
};

export default function ExtractTaskView({ task, savedExtractState, onUpdateExtractState }) {
  const ext = task.item;
  const subQuestions = ext.sub_questions || [];
  const [subIdx, setSubIdx] = useState(0);
  const [showHint, setShowHint] = useState(false);

  useEffect(() => {
    setSubIdx(0);
    setShowHint(false);
  }, [task.id]);

  useEffect(() => {
    setShowHint(false);
  }, [subIdx]);

  const currentSub = subQuestions[Math.min(subIdx, Math.max(0, subQuestions.length - 1))];
  if (!currentSub) return null;

  const subKey = `${task.id}-${currentSub.sub_no}`;
  const subState = savedExtractState?.[subKey] || {};
  const hasOptions = Array.isArray(currentSub.options) && currentSub.options.length > 0;
  const correctLetter = extractLeadingLetter(currentSub.answer);

  const updateSub = (patch) => {
    onUpdateExtractState(subKey, { ...subState, ...patch });
  };

  const answeredCount = subQuestions.filter((sq) => {
    const st = savedExtractState?.[`${task.id}-${sq.sub_no}`];
    return Boolean(st?.selected || st?.revealed);
  }).length;

  return (
    <div className="ev2-extract-grid">
      {/* Left: Pinned Extract Passage */}
      <section className="ev2-card ev2-extract-passage">
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap', marginBottom: 14 }}>
          <div style={{ display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
            <span className="ev2-pill is-accent ev2-mono">{ext.extract_id}</span>
            {ext.pyq_ref && <span className="ev2-pill ev2-mono">{ext.pyq_ref}</span>}
          </div>
          <span className="ev2-mono" style={{ fontSize: 12, color: 'var(--faint)' }}>
            {answeredCount} / {subQuestions.length} done
          </span>
        </div>

        <blockquote className="ev2-quote-block" style={{ fontSize: 16.5, lineHeight: 1.82, whiteSpace: 'pre-line' }}>
          {ext.extract_text}
        </blockquote>
      </section>

      {/* Right: One Sub-Question at a Time */}
      <section className="ev2-card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {/* Sub-question selector pills (i..iv or i..vi) */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
            {subQuestions.map((sq, idx) => {
              const st = savedExtractState?.[`${task.id}-${sq.sub_no}`];
              const done = Boolean(st?.selected || st?.revealed);
              const active = idx === subIdx;
              return (
                <button
                  key={sq.sub_no}
                  type="button"
                  onClick={() => setSubIdx(idx)}
                  className={`ev2-layer-pill ev2-mono ${active ? 'is-active' : ''}`}
                  style={{ height: 30, padding: '0 11px' }}
                >
                  <span>({sq.sub_no})</span>
                  {done && <Check size={12} style={{ color: 'var(--positive)' }} />}
                </button>
              );
            })}
          </div>

          <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
            {currentSub.sub_type === 'assertion_reason' && (
              <span className="ev2-pill is-warning">New Format</span>
            )}
            <span className="ev2-pill">
              {SUBTYPE_LABEL[currentSub.sub_type] || '1 Mark'}
            </span>
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: 17.5, fontWeight: 600, lineHeight: 1.55 }}>
            ({currentSub.sub_no}) {currentSub.prompt}
          </h3>
        </div>

        {/* Guided Hint (if available) */}
        {currentSub.hint && (
          <div>
            <button
              type="button"
              className={`ev2-ctrl-btn ${showHint ? 'is-active' : ''}`}
              onClick={() => setShowHint((h) => !h)}
            >
              <Lightbulb size={14} />
              <span>{showHint ? 'Hide Hint' : 'Need a Hint?'}</span>
            </button>
            {showHint && (
              <div className="ev2-well" style={{ marginTop: 10, borderColor: 'var(--accent-line)' }}>
                <p style={{ fontSize: 13.5, color: 'var(--ink)', lineHeight: 1.55 }}>{currentSub.hint}</p>
              </div>
            )}
          </div>
        )}

        {/* Interactive Answer Area */}
        {hasOptions ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {currentSub.options.map((opt, idx) => {
              const letter = extractLeadingLetter(opt) || opt;
              const selected = subState.selected;
              const isAnswered = Boolean(selected);
              const isThisSelected = selected === letter;
              const isThisCorrect = correctLetter ? letter === correctLetter : opt === currentSub.answer;

              let stateClass = '';
              if (isAnswered) {
                if (isThisCorrect) stateClass = 'is-correct';
                else if (isThisSelected && !isThisCorrect) stateClass = 'is-wrong';
              }

              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => updateSub({ selected: letter, isCorrect: isThisCorrect })}
                  className={`ev2-option-btn ${stateClass}`}
                >
                  <span style={{ flex: 1, textAlign: 'left' }}>{opt}</span>
                  {isAnswered && isThisCorrect && <CheckCircle2 size={16} style={{ color: 'var(--positive)', flexShrink: 0 }} />}
                  {isAnswered && isThisSelected && !isThisCorrect && <XCircle size={16} style={{ color: 'var(--negative)', flexShrink: 0 }} />}
                </button>
              );
            })}

            {subState.selected && currentSub.explanation && (
              <div className="ev2-well" style={{ marginTop: 6 }}>
                <div className="ev2-cell-label" style={{ marginBottom: 4 }}>Explanation</div>
                <ProsePoints text={currentSub.explanation} style={{ fontSize: 13.5 }} />
              </div>
            )}
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <label className="ev2-cell-label" style={{ display: 'block', marginBottom: 6 }}>
                Your Answer (Optional quick try)
              </label>
              <textarea
                rows={2}
                className="ev2-textarea"
                value={subState.draft || ''}
                onChange={(e) => updateSub({ draft: e.target.value })}
                placeholder="Type a 1-line answer or blank completion to test yourself…"
              />
            </div>

            {!subState.revealed ? (
              <button
                type="button"
                className="ev2-primary-btn"
                style={{ width: 'fit-content' }}
                onClick={() => updateSub({ revealed: true })}
              >
                <span>Check Official Answer</span>
              </button>
            ) : (
              <div className="ev2-well" style={{ borderColor: 'var(--accent-line)', display: 'flex', flexDirection: 'column', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="ev2-cell-label" style={{ color: 'var(--accent)' }}>Official 1-Mark Answer</span>
                  <button
                    type="button"
                    className="ev2-ctrl-btn"
                    style={{ height: 26, fontSize: 11.5 }}
                    onClick={() => updateSub({ revealed: false })}
                  >
                    <RotateCcw size={12} />
                    <span>Hide</span>
                  </button>
                </div>
                <p style={{ fontSize: 14.5, fontWeight: 500, lineHeight: 1.6 }}>{currentSub.answer}</p>
                {currentSub.explanation && (
                  <div style={{ fontSize: 13.5, color: 'var(--muted)', borderTop: '1px solid var(--rule)', paddingTop: 8 }}>
                    <ProsePoints text={currentSub.explanation} />
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* Sub-question Prev/Next */}
        <div className="ev2-deck-actions" style={{ paddingTop: 14, borderTop: '1px solid var(--rule)', marginTop: 'auto' }}>
          <button
            type="button"
            className="ev2-secondary-btn"
            disabled={subIdx === 0}
            onClick={() => setSubIdx((i) => Math.max(0, i - 1))}
          >
            <ChevronLeft size={15} />
            <span>Prev</span>
          </button>

          <span className="ev2-mono" style={{ fontSize: 12, color: 'var(--faint)' }}>
            ({currentSub.sub_no}) · {subIdx + 1} / {subQuestions.length}
          </span>

          <button
            type="button"
            className="ev2-secondary-btn"
            disabled={subIdx >= subQuestions.length - 1}
            onClick={() => setSubIdx((i) => Math.min(subQuestions.length - 1, i + 1))}
          >
            <span>Next</span>
            <ChevronRight size={15} />
          </button>
        </div>
      </section>
    </div>
  );
}

