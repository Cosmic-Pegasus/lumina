import React, { useState, useEffect } from 'react';
import { CheckSquare, Square, AlertTriangle, Eye, EyeOff, ShieldAlert } from 'lucide-react';
import ProsePoints from '../components/ProsePoints';

function countWords(text) {
  const trimmed = String(text || '').trim();
  if (!trimmed) return 0;
  return trimmed.split(/\s+/).length;
}

export default function SubjectiveTaskView({ task, savedState, onUpdateState }) {
  const q = task.item;
  const [peekTrap, setPeekTrap] = useState(false);

  useEffect(() => {
    setPeekTrap(false);
  }, [task.id]);

  const draft = savedState?.draft || '';
  const revealed = Boolean(savedState?.revealed);
  const checkedPoints = Array.isArray(savedState?.checkedPoints) ? savedState.checkedPoints : [];

  const checklist =
    q.value_points_checklist ||
    q.marking_checklist ||
    q.value_points ||
    q.marking_points ||
    [];
  const words = countWords(draft);
  const [minW, maxW] = task.wordRange || [40, 50];
  const overLimit = words > maxW;

  const togglePoint = (idx) => {
    const next = checkedPoints.includes(idx)
      ? checkedPoints.filter((i) => i !== idx)
      : [...checkedPoints, idx];
    onUpdateState(task.id, { ...savedState, checkedPoints: next });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
          <span className="ev2-pill is-accent ev2-mono">{task.marks} Marks · {minW}–{maxW} words</span>
          {q.pyq_ref && <span className="ev2-pill ev2-mono">{q.pyq_ref}</span>}
          {q.paired_chapter && <span className="ev2-pill is-warning">Compare with {q.paired_chapter}</span>}
        </div>
      </div>

      <div>
        <h2 style={{ fontSize: 19, fontWeight: 600, lineHeight: 1.5 }}>{q.question}</h2>
      </div>

      {/* Optional Practice Draft Box with Word Limit Counter */}
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
          <label className="ev2-cell-label">Practice Draft (Optional)</label>
          <span
            className="ev2-mono"
            style={{
              fontSize: 12,
              color: overLimit ? 'var(--warning)' : words >= minW ? 'var(--positive)' : 'var(--faint)',
            }}
          >
            {words} / {minW}–{maxW} words
          </span>
        </div>
        <textarea
          rows={task.marks === 5 ? 6 : 4}
          className="ev2-textarea"
          value={draft}
          onChange={(e) => onUpdateState(task.id, { ...savedState, draft: e.target.value })}
          placeholder={`Write your ${task.marks}-mark response here to check your word count and value points…`}
        />
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
        <button
          type="button"
          className={revealed ? 'ev2-secondary-btn' : 'ev2-primary-btn'}
          onClick={() => onUpdateState(task.id, { ...savedState, revealed: !revealed })}
        >
          {revealed ? <EyeOff size={15} /> : <Eye size={15} />}
          <span>{revealed ? 'Hide Model Answer' : 'Check Model Answer'}</span>
        </button>

        {q.common_mistake && !revealed && (
          <button
            type="button"
            className={`ev2-ctrl-btn ${peekTrap ? 'is-active' : ''}`}
            onClick={() => setPeekTrap((p) => !p)}
          >
            <ShieldAlert size={14} />
            <span>{peekTrap ? 'Hide Common Mistake' : 'See Common Mistake'}</span>
          </button>
        )}
      </div>

      {q.common_mistake && peekTrap && !revealed && (
        <div className="ev2-well" style={{ background: 'var(--negative-bg)', borderColor: 'transparent' }}>
          <div className="ev2-cell-label" style={{ color: 'var(--negative)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
            <AlertTriangle size={14} />
            <span>Trap Shield · Avoid This Before Writing</span>
          </div>
          <p style={{ fontSize: 13.5, lineHeight: 1.55 }}>{q.common_mistake}</p>
        </div>
      )}

      {revealed && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="ev2-well" style={{ borderColor: 'var(--accent-line)' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="ev2-cell-label" style={{ color: 'var(--accent)' }}>CBSE Model Answer</span>
              <span className="ev2-mono" style={{ fontSize: 11.5, color: 'var(--faint)' }}>
                {countWords(q.model_answer)} words
              </span>
            </div>
            <ProsePoints
              text={q.model_answer}
              preserveBlocks={
                q.type === 'creative_format' ||
                /^(?:Saturday|Sunday|Monday|Tuesday|Wednesday|Thursday|Friday|Dear |Good morning|Good evening|Respected )/m.test(q.model_answer || '')
              }
              style={{ fontSize: 14.5 }}
            />
          </div>

          {checklist.length > 0 && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="ev2-cell-label">Self-Check Marking Points</span>
                <span className="ev2-mono" style={{ fontSize: 12, color: 'var(--muted)' }}>
                  {checkedPoints.length} / {checklist.length} hit
                </span>
              </div>

              {checklist.map((point, idx) => {
                const checked = checkedPoints.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => togglePoint(idx)}
                    className="ev2-well"
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 10,
                      textAlign: 'left',
                      padding: '11px 14px',
                      borderColor: checked ? 'var(--accent-line)' : 'var(--rule)',
                    }}
                  >
                    {checked ? (
                      <CheckSquare size={16} style={{ color: 'var(--positive)', flexShrink: 0, marginTop: 2 }} />
                    ) : (
                      <Square size={16} style={{ color: 'var(--faint)', flexShrink: 0, marginTop: 2 }} />
                    )}
                    <span style={{ fontSize: 13.5, lineHeight: 1.55 }}>{point}</span>
                  </button>
                );
              })}
            </div>
          )}

          {q.common_mistake && (
            <div className="ev2-well" style={{ background: 'var(--negative-bg)', borderColor: 'transparent' }}>
              <div className="ev2-cell-label" style={{ color: 'var(--negative)', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                <AlertTriangle size={14} />
                <span>Common Mistake to Avoid</span>
              </div>
              <p style={{ fontSize: 13.5, lineHeight: 1.55 }}>{q.common_mistake}</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

